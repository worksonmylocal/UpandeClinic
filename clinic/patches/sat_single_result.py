"""Salmonella Antigen Test: one result, Negative / Positive, in place of the four antigen rows (S. Typhi O / H,
S. Paratyphi AH / BH). Also on tests still waiting for results; results already given keep their rows.
Safe to run again.
"""

import frappe

TEST = "Salmonella Antigen Test"
SAT = {"parameter": "SAT", "result_type": "Qualitative", "unit": "", "options": "Negative\nPositive"}
OPEN = ["Requested", "Sample Collected"]


def to_single(doc, table):
	rows = doc.get(table)
	if [r.parameter for r in rows] == ["SAT"]:
		return False
	doc.set(table, [])
	doc.append(table, SAT)
	return True


def execute():
	if not frappe.db.exists("Clinic Lab Test Type", TEST):
		return
	doc = frappe.get_doc("Clinic Lab Test Type", TEST)
	if to_single(doc, "parameters"):
		doc.save(ignore_permissions=True)
	for name in frappe.get_all("Clinic Lab Test", filters={"test_type": TEST, "status": ["in", OPEN]}, pluck="name"):
		test = frappe.get_doc("Clinic Lab Test", name)
		if to_single(test, "results"):
			test.save(ignore_permissions=True)
