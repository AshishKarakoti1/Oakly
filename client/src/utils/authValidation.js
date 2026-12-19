// Match Oakly's registration and login rules. The API validates again on submit.
function validEmail(email) {
  if (email.length > 254) return false;
  const parts = email.split("@");
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  const labels = domain.split(".");
  const suffix = labels.pop();
  return local.split(".").every((word) => /^[a-z0-9_'+-]+$/.test(word)) &&
    !local.endsWith("'") && labels.length > 0 &&
    labels.every((label) => /^[a-z0-9][a-z0-9-]*$/.test(label)) &&
    /^[a-z]{2,}$/.test(suffix);
}

export function validateAuth(mode, fields) {
  const errors = {};
  const email = fields.email.trim().toLowerCase();
  // Preserve whitespace in passwords, including leading and trailing spaces.
  const values = { email, password: fields.password };
  if (mode === "register") {
    values.firstName = fields.firstName.trim();
    values.lastName = fields.lastName?.trim() ?? "";
    if (!values.firstName) errors.firstName = "Enter your first name.";
    else if (values.firstName.length > 80) errors.firstName = "Use 80 characters or fewer.";
    if (values.lastName.length > 80) errors.lastName = "Use 80 characters or fewer.";
  }
  if (!validEmail(email)) errors.email = "Enter a valid email address.";

  const password = values.password;
  if (!password) errors.password = "Enter your password.";
  else if (password.isWellFormed?.() === false) errors.password = "Check for invalid characters.";
  else if ([...password].length < 15) errors.password = "Use at least 15 characters.";
  else if (new TextEncoder().encode(password).length > 72) {
    errors.password = "Use at most 72 UTF-8 bytes. Some characters use more than one byte.";
  }
  return { values, errors };
}
