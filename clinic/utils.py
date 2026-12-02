import frappe
from frappe.utils import cint, getdate, now_datetime

PATIENT_TYPES = ("Employee", "Community Member")


def age_in_years(date_of_birth, on=None):
	if not date_of_birth:
		return None
	dob = getdate(date_of_birth)
	on = getdate(on) if on else getdate()
	years = on.year - dob.year - ((on.month, on.day) < (dob.month, dob.day))
	return max(years, 0)


def age_in_months(date_of_birth, on=None):
	"""Completed months of age (0 for a newborn)."""
	if not date_of_birth:
		return None
	dob = getdate(date_of_birth)
	on = getdate(on) if on else getdate()
	months = (on.year - dob.year) * 12 + on.month - dob.month - (on.day < dob.day)
	return max(months, 0)


def age_text(date_of_birth, on=None):
	"""Human readable age: '3 yrs', '8 months' or '12 days'."""
	if not date_of_birth:
		return ""
	dob = getdate(date_of_birth)
	on = getdate(on) if on else getdate()
	years = age_in_years(dob, on)
	if years:
		return f"{years} yr" + ("s" if years != 1 else "")
	months = (on.year - dob.year) * 12 + on.month - dob.month - (on.day < dob.day)
	if months > 0:
		return f"{months} month" + ("s" if months != 1 else "")
	days = (on - dob).days
	return f"{max(days, 0)} day" + ("s" if days != 1 else "")


# the age groups the clinic reports outpatients by (MOH 705A is under 5, 705B is 5 and over)
AGE_GROUPS = {"Under 5 years": ("<", 5), "5 years and over": (">=", 5), "60 years and over": (">=", 60)}


def age_group_sql(group, column="v.age_years"):
	"""' AND <column> <op> <years>' for one of AGE_GROUPS, or '' for all ages."""
	if group not in AGE_GROUPS:
		return ""
	op, years = AGE_GROUPS[group]
	return f" AND {column} {op} {years}"
