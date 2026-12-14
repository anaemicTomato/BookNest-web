// Old accounts only have a full name. Split it for the edit form: first word = first name,
// last word = last name, anything in between = middle name.
export function splitFullName(fullName = "") {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: "", middleName: "", lastName: "" };
  if (parts.length === 1) return { firstName: parts[0], middleName: "", lastName: "" };
  return { firstName: parts[0], middleName: parts.slice(1, -1).join(" "), lastName: parts[parts.length - 1] };
}

// The name parts an account already has, or a guess made from its full name
export function nameParts(person) {
  if (person?.firstName || person?.lastName) {
    return { firstName: person.firstName ?? "", middleName: person.middleName ?? "", lastName: person.lastName ?? "" };
  }
  return splitFullName(person?.fullName ?? "");
}

export const ID_PATTERN = /^\d{4}-\d{4}$/;

// Keeps only digits and puts the dash in by itself: "20240336" -> "2024-0336"
export function formatIdNumber(raw) {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  return digits.length > 4 ? `${digits.slice(0, 4)}-${digits.slice(4)}` : digits;
}

