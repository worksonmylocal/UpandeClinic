"""Sick leave from the clinic to HR.

The doctor chooses the sick leave type (Full Pay or Half Pay) and the From and To dates on the
consultation. When the consultation is closed, those dates are filed as one submitted (Approved)
Leave Application for the patient's Employee record, approved by the employee's leave approver.

* Only patients who are farm employees with an Employee record (the farm's HR) get leave filed;
  other farms' staff still get the dates on their sick sheet.
* Closing is refused when the leave cannot be filed (no type chosen, not enough balance, no leave
  approver, or HR rejects it, e.g. overlapping leave), so the doctor can fix it there and then.

HRMS may be missing on some sites, so everything here degrades quietly when it is not installed.
"""
import frappe
from frappe import _
from frappe.utils import cint, date_diff, flt, getdate

FULL, HALF = "Sick Leave (Full Pay)", "Sick Leave (Half Pay)"
LEAVE_TYPES = (FULL, HALF)


def hr_ready():
	return bool(frappe.db.exists("DocType", "Leave Application")) and bool(frappe.db.exists("DocType", "Employee"))


def employee_for(patient):
	"""The Employee record behind a clinic patient, or None when the patient is not on the farm's HR."""
	p = frappe.db.get_value("Clinic Patient", patient, ["patient_type", "employee", "is_dependant"], as_dict=True)
	if not p or p.patient_type != "Employee" or p.is_dependant or not p.employee or not hr_ready():
		return None
	if not frappe.db.exists("Employee", p.employee):
		return None
	return p.employee


def _remaining(employee, on_date):
	"""Sick-leave days left per type, after approved leave and applications waiting for approval."""
	from hrms.hr.doctype.leave_application.leave_application import get_leave_details

	rows = (get_leave_details(employee, on_date) or {}).get("leave_allocation", {})
	out = {}
	for leave_type in LEAVE_TYPES:
		r = rows.get(leave_type) or {}
		out[leave_type] = max(0.0, flt(r.get("remaining_leaves")) - flt(r.get("leaves_pending_approval")))
	return out


def balances(patient, on_date=None):
	"""For the consultation screen: None when the patient is not a farm employee."""
	employee = employee_for(patient)
	if not employee:
		return None
	try:
		left = _remaining(employee, getdate(on_date))
	except Exception:
		frappe.clear_last_message()
		return None
	return {"employee": employee, "full": left[FULL], "half": left[HALF]}


def leave_days(patient, leave_type, from_date, to_date):
	"""Days of leave between two dates, counted the way HR counts them (holidays per the leave type)."""
	from_date, to_date = getdate(from_date), getdate(to_date)
	calendar_days = date_diff(to_date, from_date) + 1
	employee = employee_for(patient)
	if not employee or leave_type not in LEAVE_TYPES:
		return calendar_days
	try:
		from hrms.hr.doctype.leave_application.leave_application import get_number_of_leave_days

		return flt(get_number_of_leave_days(employee, leave_type, from_date, to_date))
	except Exception:
		frappe.clear_last_message()
		return calendar_days


def _approver(employee):
	user = frappe.db.get_value("Employee", employee, "leave_approver")
	if user:
		return user
	dept = frappe.db.get_value("Employee", employee, "department")
	if dept:
		return frappe.db.get_value("Department Approver", {"parent": dept, "parentfield": "leave_approvers"}, "approver")
	return None


def validate_before_close(doc):
	"""Refuse to close a consultation whose sick leave cannot be filed in HR."""
	if doc.get("hr_leave_applications"):
		return
	if bool(doc.sick_leave_from) != bool(doc.sick_leave_to):
		frappe.throw(_("Enter both the From and To dates of the sick leave, or clear them"))
	if not doc.sick_leave_from:
		return
	employee = employee_for(doc.patient)
	if not employee:
		return  # another farm's employee: the dates go on the sick sheet only
	if doc.sick_leave_type not in LEAVE_TYPES:
		frappe.throw(_("Choose the sick leave type (Full Pay or Half Pay)"))
	if not _approver(employee):
		frappe.throw(_("No leave approver is set for employee {0} in HR, so the sick leave cannot be filed. Ask HR to set one.").format(employee))
	days = flt(doc.sick_leave_days)
	left = _remaining(employee, getdate(doc.sick_leave_from))[doc.sick_leave_type]
	if days > left:
		frappe.throw(
			_("{0} has only {1} day(s) of {2} left, but the sick leave is {3} day(s). Shorten the dates or choose the other type.").format(
				doc.patient_name, f"{left:g}", doc.sick_leave_type, f"{days:g}"
			)
		)


def file_for_consultation(doc):
	"""File the sick leave as a submitted Leave Application. Errors stop the consultation from closing."""
	if doc.get("hr_leave_applications") or not (doc.sick_leave_from and doc.sick_leave_to):
		return
	employee = employee_for(doc.patient)
	if not employee:
		return
	validate_before_close(doc)
	user = frappe.session.user
	frappe.set_user("Administrator")  # doctors have no HR permissions; the encounter is the authority
	try:
		la = frappe.get_doc(
			{
				"doctype": "Leave Application",
				"employee": employee,
				"company": frappe.db.get_value("Employee", employee, "company"),
				"leave_type": doc.sick_leave_type,
				"from_date": doc.sick_leave_from,
				"to_date": doc.sick_leave_to,
				"posting_date": getdate(),
				"status": "Approved",
				"leave_approver": _approver(employee),
				"description": _("Sick off from clinic consultation {0} ({1}){2}").format(
					doc.name, doc.patient_name, _(" - work related") if cint(doc.work_related) else ""
				),
			}
		)
		la.insert(ignore_permissions=True)
		la.submit()
	finally:
		frappe.set_user(user)
	line = f"{la.name}: {la.leave_type} {flt(la.total_leave_days):g} day(s) {la.from_date} to {la.to_date}, approved"
	doc.db_set("hr_leave_applications", line, update_modified=False)
	return la.name
