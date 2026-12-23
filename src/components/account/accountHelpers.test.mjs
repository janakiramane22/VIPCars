import assert from "node:assert/strict";
import test from "node:test";
import {
  formatAccountField,
  getAccountInitials,
  hasVerifiedSession,
} from "./accountHelpers.js";

test("formatAccountField returns fallback for missing values and preserves English and Tamil text", () => {
  assert.equal(formatAccountField(undefined), "Not available");
  assert.equal(formatAccountField(null), "Not available");
  assert.equal(formatAccountField(""), "Not available");
  assert.equal(formatAccountField("   "), "Not available");
  assert.equal(formatAccountField("கார்த்திக் ராஜா"), "கார்த்திக் ராஜா");
  assert.equal(
    formatAccountField("very.long.dealership.staff.email@vipcars-coimbatore.example.com"),
    "very.long.dealership.staff.email@vipcars-coimbatore.example.com"
  );
});

test("getAccountInitials extracts initials safely for single, multi-word, and empty names", () => {
  assert.equal(getAccountInitials("Arun Kumar"), "AK");
  assert.equal(getAccountInitials("Karthik"), "KA");
  assert.equal(getAccountInitials("  "), "");
  assert.equal(getAccountInitials(null), "");
});

test("hasVerifiedSession is strictly fail-closed", () => {
  assert.equal(hasVerifiedSession(true), true);
  assert.equal(hasVerifiedSession(false), false);
  assert.equal(hasVerifiedSession(undefined), false);
  assert.equal(hasVerifiedSession(null), false);
  assert.equal(hasVerifiedSession("true"), false);
  assert.equal(hasVerifiedSession(1), false);
  assert.equal(hasVerifiedSession({ user: "admin" }), false);
});
