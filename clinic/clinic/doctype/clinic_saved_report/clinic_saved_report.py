import frappe
from frappe.model.document import Document


class ClinicSavedReport(Document):
	def validate(self):
		frappe.parse_json(self.config or "{}")  # must be valid JSON
