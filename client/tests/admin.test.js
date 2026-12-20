import test from "node:test";
import assert from "node:assert/strict";
import { sections, canOpenAdmin } from "../src/routes/admin.js";
import { safeReturnTo } from "../src/routes/authNavigation.js";

test("only administrators can open the layout", () => {
  for (const role of ["customer", "Admin", undefined, ""]) {
    assert.equal(canOpenAdmin({ role }), false);
  }
  assert.equal(canOpenAdmin(null), false);
  assert.equal(canOpenAdmin({ role: "admin" }), true);
});

test("all admin destinations survive login with search and fragment", () => {
  for (const { path } of sections) {
    const url = (path ? "/admin/" + path : "/admin") + "?page=2#list";
    assert.equal(safeReturnTo(url), url);
  }
});

test("unknown and external admin destinations fail closed", () => {
  for (const url of ["//admin", "/admin/unknown", "/admin/../account", "https://example.org/admin"]) {
    assert.equal(safeReturnTo(url), "/account");
  }
});
