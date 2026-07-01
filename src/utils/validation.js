export function validateRequired(value, fieldName) {
  if (value === null || value === undefined) {
    return `${fieldName} is required.`;
  }
  if (typeof value === "string" && value.trim() === "") {
    return `${fieldName} is required.`;
  }
  return "";
}

export function validateNumber(value, fieldName, { min, max } = {}) {
  const required = validateRequired(value, fieldName);
  if (required) return required;

  const num = Number(value);
  if (Number.isNaN(num)) return `${fieldName} must be a valid number.`;
  if (min !== undefined && num < min) return `${fieldName} must be at least ${min}.`;
  if (max !== undefined && num > max) return `${fieldName} must be at most ${max}.`;
  return "";
}

export function validatePhone(phone) {
  const required = validateRequired(phone, "Phone number");
  if (required) return required;
  if (!/^[\d\s\-+()]{7,20}$/.test(phone.trim())) {
    return "Please enter a valid phone number.";
  }
  return "";
}

export function validateDateTime(value, fieldName) {
  const required = validateRequired(value, fieldName);
  if (required) return required;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return `${fieldName} must be a valid date.`;
  return "";
}

export function collectErrors(validations) {
  const errors = {};
  for (const [key, message] of Object.entries(validations)) {
    if (message) errors[key] = message;
  }
  return errors;
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}
