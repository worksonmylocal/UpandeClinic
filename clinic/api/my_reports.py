"""Reports the clinic builds for itself: pick lab tests and parameters, count the results, split them how you like.

A saved report is a Clinic Saved Report whose config is
	{"lines": [{"test": "Urinalysis", "parameter": "Bacteria"}, {"test": "Malaria RDT", "parameter": ""}], "by": "sex"}
An empty parameter counts the test's overall result. The dates, patient type and age come from the download filters.
"""

import frappe
from frappe import _

from clinic.api.common import require

DOCTYPE = "Clinic Saved Report"
OVERALL = ""  # parameter value meaning "the test's overall result"
NOT_RECORDED = "Not recorded"

# how the counts can be split into columns: key -> (label, the column a test falls in)
AGE_BANDS = (("Under 5", 0, 5), ("5-59", 5, 60), ("60+", 60, 999))


def _age(t):
	if t.get("age_years") in (None, ""):
		return NOT_RECORDED
	return next(label for label, lo, hi in AGE_BANDS if lo <= float(t["age_years"]) < hi)


SPLITS = {
	"": ("No split", lambda t: None),
	"sex": ("Sex", lambda t: t.get("sex") or NOT_RECORDED),
	"age": ("Age group", _age),
	"patient_type": ("Patient type", lambda t: t.get("patient_type") or NOT_RECORDED),
	"month": ("Month", lambda t: str(t.get("resulted_on") or "")[:7] or NOT_RECORDED),
}
SPLIT_ORDER = {"sex": ["Female", "Male"], "age": [b[0] for b in AGE_BANDS], "patient_type": ["Employee", "Community Member"]}


def _result(item, result_type):
	"""What a result row is counted as: the flag for a number, else the value as written (blank = not recorded)."""
	if result_type == "Numeric":
		return item.get("flag") or ("Normal" if (item.get("value") or "").strip() else NOT_RECORDED)
	return (item.get("value") or "").strip() or NOT_RECORDED


def count(tests, items, lines, by=""):
	"""The report rows. tests: dicts with name, test_type, interpretation, sex, age_years, patient_type, resulted_on.
	items: {test name: [result rows with parameter, value, flag, result_type]}. Pure, so it can be checked without a site."""
	split = SPLITS.get(by or "", SPLITS[""])[1]
	cols = []
	if by:
		seen = {split(t) for t in tests}
		order = SPLIT_ORDER.get(by, [])
		cols = [c for c in order if c in seen] + sorted(c for c in seen if c not in order)
	rows = []
	for line in lines:
		test, param = line.get("test"), (line.get("parameter") or OVERALL)
		done = [t for t in tests if t["test_type"] == test]
		label = f"{test} · {param}" if param else f"{test} · overall result"
		tally, spelling = {}, {}  # result (case-folded) -> {column: n}; first spelling seen
		for t in done:
			if param == OVERALL:
				results = [(t.get("interpretation") or "").strip() or NOT_RECORDED]
			else:
				rows_ = [i for i in items.get(t["name"], []) if (i.get("parameter") or "").strip().lower() == param.lower()]
				results = [_result(i, i.get("result_type")) for i in rows_] or [NOT_RECORDED]
			for r in results:
				key = r.lower()
				spelling.setdefault(key, r)
				cell = tally.setdefault(key, {})
				for c in (None, split(t)) if by else (None,):
					cell[c] = cell.get(c, 0) + 1
		rows.append(_row(label, "Tests done", {None: len(done), **({c: sum(1 for t in done if split(t) == c) for c in cols})}, cols, bold=True))
		for key in sorted(tally, key=lambda k: (k == NOT_RECORDED.lower(), -tally[k][None], k)):
			rows.append(_row("", spelling[key], tally[key], cols))
	return cols, rows


def _row(section, measure, cell, cols, bold=False):
	r = {"section": section, "measure": measure, "total": cell.get(None, 0)}
	for i, c in enumerate(cols):
		r[f"c{i}"] = cell.get(c, 0)
	if bold:
		r["bold"] = 1
	return r


def columns(cols):
	return [
		{"label": _("Test"), "fieldname": "section", "fieldtype": "Data"},
		{"label": _("Result"), "fieldname": "measure", "fieldtype": "Data"},
		{"label": _("Total"), "fieldname": "total", "fieldtype": "Int"},
	] + [{"label": c, "fieldname": f"c{i}", "fieldtype": "Int"} for i, c in enumerate(cols)]


def run(config, filters):
	"""Columns and rows for a config over the download filters (from_date, to_date, patient_type, age_group)."""
	from clinic.utils import age_group_sql

	config = frappe.parse_json(config) if isinstance(config, str) else config
	lines = [l for l in (config.get("lines") or []) if l.get("test")]
	f = {"from_date": filters.get("from_date") or "2000-01-01", "to_date": filters.get("to_date") or "2999-12-31",
		"types": [l["test"] for l in lines] or [""]}
	cond = " AND t.patient_type = %(patient_type)s" if filters.get("patient_type") else ""
	f["patient_type"] = filters.get("patient_type")
	cond += age_group_sql(filters.get("age_group"), "t.age_years")
	tests = frappe.db.sql(
		f"""SELECT t.name, t.test_type, t.interpretation, t.sex, t.age_years, t.patient_type, DATE(t.resulted_on) AS resulted_on
		FROM `tabClinic Lab Test` t WHERE t.status = 'Resulted' AND t.test_type IN %(types)s
		AND DATE(t.resulted_on) BETWEEN %(from_date)s AND %(to_date)s {cond}""",
		f, as_dict=True,
	)
	items = {}
	if tests:
		for r in frappe.db.sql(
			"SELECT parent, parameter, value, flag, result_type FROM `tabClinic Lab Test Result Item` WHERE parent IN %(p)s",
			{"p": [t.name for t in tests]}, as_dict=True,
		):
			items.setdefault(r.parent, []).append(r)
	cols, rows = count(tests, items, lines, config.get("by") or "")
	return columns(cols), rows


# ---------------------------------------------------------------- the builder's API


@frappe.whitelist()
def options():
	"""Every lab test with its parameters, and the ways to split, for the builder."""
	require("reports")
	tests = frappe.get_all("Clinic Lab Test Type", fields=["name"], order_by="name")
	params = {}
	for p in frappe.get_all("Clinic Lab Test Type Parameter", fields=["parent", "parameter"], filters={"parenttype": "Clinic Lab Test Type"}, order_by="idx"):
		params.setdefault(p.parent, []).append(p.parameter)
	return {
		"tests": [{"test": t.name, "parameters": params.get(t.name, [])} for t in tests],
		"splits": [{"key": k, "label": v[0]} for k, v in SPLITS.items()],
		"can_save": frappe.has_permission(DOCTYPE, "create"),
	}


@frappe.whitelist()
def get(name):
	require("reports")
	doc = frappe.get_doc(DOCTYPE, name)
	return {"name": doc.name, "title": doc.title, "description": doc.description, "config": frappe.parse_json(doc.config)}


@frappe.whitelist()
def preview(config, filters=None):
	require("reports")
	cols, rows = run(config, frappe.parse_json(filters or "{}"))
	return {"columns": cols, "rows": rows}


@frappe.whitelist()
def save(title, config, description=None, name=None):
	"""Create or update a saved report (the doctype's own roles decide who may)."""
	require("reports")
	config = frappe.parse_json(config) if isinstance(config, str) else config
	if not [l for l in (config.get("lines") or []) if l.get("test")]:
		frappe.throw(_("Add at least one test to count."))
	if config.get("by") not in SPLITS:
		frappe.throw(_("Unknown split"))
	doc = frappe.get_doc(DOCTYPE, name) if name else frappe.new_doc(DOCTYPE)
	doc.update({"description": description, "config": frappe.as_json(config)})
	if not name:
		doc.title = title
		doc.insert()
	else:
		doc.save()
		if title and title != doc.name:
			doc.name = frappe.rename_doc(DOCTYPE, doc.name, title)
			frappe.db.set_value(DOCTYPE, doc.name, "title", title)
	return doc.name


@frappe.whitelist()
def delete(name):
	require("reports")
	frappe.delete_doc(DOCTYPE, name)
