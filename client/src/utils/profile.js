export function prepareProfile(user, draft) {
  const firstName = draft.firstName.trim();
  const lastName = draft.lastName.trim();
  const errors = {};
  const changes = {};

  if (!firstName) errors.firstName = "Enter your first name.";
  else if (firstName.length > 80) errors.firstName = "Use 80 characters or fewer.";
  if (lastName.length > 80) errors.lastName = "Use 80 characters or fewer.";

  if (firstName !== user.firstName) changes.firstName = firstName;
  if (lastName !== user.lastName) changes.lastName = lastName;
  return { changes, errors };
}
