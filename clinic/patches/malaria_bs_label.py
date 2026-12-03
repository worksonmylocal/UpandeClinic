"""BS for MPs: the result row is called "BS" (it was "Malaria Parasites"), on the test type and on tests still
waiting for results. Results already given keep the old name; the lab statistics and the species / density rule
read both. Safe to run again.
"""

import frappe

TEST = "Malaria Test (BS for MPs)"
OLD, NEW = "Malaria Parasites", "BS"


def execute():
	if not frappe.db.exists("Clinic Lab Test Type", TEST):
		return
	doc = frappe.get_doc("Clinic Lab Test Type", TEST)
	rows = [p for p in doc.parameters if p.parameter == OLD]
	for p in rows:
		p.parameter = NEW
	if rows:
		doc.save(ignore_permissions=True)
	for name in frappe.get_all("Clinic Lab Test", filters={"test_type": TEST, "status": ["in", ["Requested", "Sample Collected"]]}, pluck="name"):
		frappe.db.set_value("Clinic Lab Test Result Item", {"parent": name, "parameter": OLD}, "parameter", NEW, update_modified=False)
