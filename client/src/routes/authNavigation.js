// Accept only known Oakly paths. Keep the original filter query and fragment intact.
const destination = /^\/(?:admin(?:\/products(?:\/new|\/[a-z0-9]+(?:-[a-z0-9]+)*\/edit)?|\/inventory|\/orders(?:\/[a-f0-9]{24})?)?|account(?:\/profile|\/orders(?:\/[a-z0-9_-]+)?)?|shop(?:\/[a-z0-9-]+)?|products\/[a-z0-9-]+|collections(?:\/[a-z0-9-]+)?|cart|checkout(?:\/success\/[a-f0-9]{24})?|wishlist|search|about)?\/?$/i;

export function safeReturnTo(value) {
  if (typeof value !== "string" || value.startsWith("//") || /[\s\\]/u.test(value)) {
    return "/account";
  }
  const path = value.split(/[?#]/, 1)[0];
  return destination.test(path) ? value : "/account";
}

export function routeAccess(status, guestOnly) {
  if (status === "unavailable") return "retry";
  if (status === "authenticated") return guestOnly ? "return" : "allow";
  if (status === "guest") return guestOnly ? "allow" : "login";
  return "wait";
}


