"""Lab result wording the clinic asked for (Dec 2026), on the test types and on tests still waiting for results:
  * ANC Profile: HIV rapid test (Non-reactive / Reactive) again, straight after HBsAg
  * BAT: Brucella Abortus and Melitensis read Non-reactive / Reactive
  * BS for MPs: Malaria Parasites reads No MPs seen / MPs seen (species and density only when MPs are seen)
  * SAT reads Negative / Positive; ASOT and RF read Non-reactive / Reactive; the HBsAg test reads Negative / Positive

Safe to run again.
"""

import frappe

HIV = {"parameter": "HIV Rapid Test", "result_type": "Qualitative", "unit": "", "options": "Non-reactive\nReactive"}
ANC_INSTRUCTIONS = "Antenatal profile: Hb, blood group, VDRL, HBsAg, HIV, blood sugar and a full urinalysis."
OPTIONS = {
	"BAT (Brucella Agglutination Test)": {"Brucella Abortus": "Non-reactive\nReactive", "Brucella Melitensis": "Non-reactive\nReactive"},
	"Malaria Test (BS for MPs)": {"Malaria Parasites": "No MPs seen\nMPs seen"},
	"Salmonella Antigen Test": {p: "Negative\nPositive" for p in ("S. Typhi O", "S. Typhi H", "S. Paratyphi AH", "S. Paratyphi BH")},
	"ASOT": {"ASOT": "Non-reactive\nReactive"},
	"Rheumatoid Factor (RF)": {"RF": "Non-reactive\nReactive"},
	"Hepatitis B (HBsAg)": {"HBsAg": "Negative\nPositive"},
}
OPEN = ["Requested", "Sample Collected"]


def _set_options(rows, options):
	changed = False
	for r in rows:
		want = options.get(r.parameter)
		if want and (r.options != want or r.result_type != "Qualitative"):
			r.options, r.result_type = want, "Qualitative"  # SAT was typed free text; now a pick list
			changed = True
	return changed


def _add_hiv(rows, append):
	"""Insert the HIV row after HBsAg (else last). Returns True when it was missing."""
	names = [(r.parameter or "").lower() for r in rows]
	if "hiv rapid test" in names:
		return False
	row = append(dict(HIV))
	rows.remove(row)
	rows.insert(names.index("hbsag") + 1 if "hbsag" in names else len(rows), row)
	for i, r in enumerate(rows, 1):
		r.idx = i
	return True


def execute():
	for test_type, options in OPTIONS.items():
		if frappe.db.exists("Clinic Lab Test Type", test_type):
			doc = frappe.get_doc("Clinic Lab Test Type", test_type)
			if _set_options(doc.parameters, options):
				doc.save(ignore_permissions=True)
		for name in frappe.get_all("Clinic Lab Test", filters={"test_type": test_type, "status": ["in", OPEN]}, pluck="name"):
			test = frappe.get_doc("Clinic Lab Test", name)
			for r in test.results:  # a result typed in the old wording would no longer be allowed
				if r.parameter in options and r.value and r.value.lower() not in options[r.parameter].lower().split("\n"):
					r.value = ""
			if _set_options(test.results, options):
				test.save(ignore_permissions=True)

	if frappe.db.exists("Clinic Lab Test Type", "ANC Profile"):
		doc = frappe.get_doc("Clinic Lab Test Type", "ANC Profile")
		added = _add_hiv(doc.parameters, lambda d: doc.append("parameters", d))
		if added or doc.instructions != ANC_INSTRUCTIONS:
			doc.instructions = ANC_INSTRUCTIONS
			doc.save(ignore_permissions=True)
		for name in frappe.get_all("Clinic Lab Test", filters={"test_type": "ANC Profile", "status": ["in", OPEN]}, pluck="name"):
			test = frappe.get_doc("Clinic Lab Test", name)
			if _add_hiv(test.results, lambda d: test.append("results", d)):
				test.save(ignore_permissions=True)
