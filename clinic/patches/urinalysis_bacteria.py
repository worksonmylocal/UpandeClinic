"""Bacteria on the urinalysis (the Urinalysis test and the urine rows of the ANC Profile), after Yeast.

Also added to tests still waiting for results. Safe to run again.
"""

import frappe

BACTERIA = {"parameter": "Bacteria", "result_type": "Qualitative", "unit": "", "options": "Nil\n+\n++\n+++"}
TESTS = {"Urinalysis": None, "ANC Profile": "Urinalysis"}  # test type: the group its urine rows sit under
OPEN = ["Requested", "Sample Collected"]


def add_bacteria(rows, append, group):
	"""Insert Bacteria after Yeast (else after the last urine row, else last). Returns True when it was missing."""
	names = [(r.parameter or "").lower() for r in rows]
	if "bacteria" in names:
		return False
	if "yeast" in names:
		at = names.index("yeast") + 1
	else:
		urine = [i for i, r in enumerate(rows) if (r.param_group or None) == group]
		at = urine[-1] + 1 if group and urine else len(rows)
	row = append(dict(BACTERIA, param_group=group))
	rows.remove(row)
	rows.insert(at, row)
	for i, r in enumerate(rows, 1):
		r.idx = i
	return True


def execute():
	for test_type, group in TESTS.items():
		if not frappe.db.exists("Clinic Lab Test Type", test_type):
			continue
		doc = frappe.get_doc("Clinic Lab Test Type", test_type)
		if add_bacteria(doc.parameters, lambda d: doc.append("parameters", d), group):
			doc.save(ignore_permissions=True)
		for name in frappe.get_all("Clinic Lab Test", filters={"test_type": test_type, "status": ["in", OPEN]}, pluck="name"):
			test = frappe.get_doc("Clinic Lab Test", name)
			if add_bacteria(test.results, lambda d: test.append("results", d), group):
				test.save(ignore_permissions=True)
