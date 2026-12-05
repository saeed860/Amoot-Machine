import test from "node:test";
import assert from "node:assert/strict";
import { serialMatchType } from "../../supabase/functions/store-api/serial-match.js";

test("matches exact Cat serials", () => {
  assert.equal(serialMatchType("REH10281", "REH10281"), "EXACT");
  assert.equal(serialMatchType("REH-10281", "REH10281"), "EXACT");
});

test("matches alphanumeric-prefix open ranges such as C9A246-UP", () => {
  assert.equal(serialMatchType("C9A246-UP", "C9A246"), "RANGE");
  assert.equal(serialMatchType("C9A246-UP", "C9A300"), "RANGE");
  assert.equal(serialMatchType("C9A246-UP", "C9A245"), null);
});

test("matches alphanumeric-prefix closed ranges such as C9A1-245", () => {
  assert.equal(serialMatchType("C9A1-245", "C9A1"), "RANGE");
  assert.equal(serialMatchType("C9A1-245", "C9A245"), "RANGE");
  assert.equal(serialMatchType("C9A1-245", "C9A300"), null);
});

test("supports explicit upper prefixes and multiple semicolon-separated ranges", () => {
  assert.equal(serialMatchType("C9A1-C9A245; C9A246-UP", "C9A245"), "RANGE");
  assert.equal(serialMatchType("C9A1-C9A245; C9A246-UP", "C9A300"), "RANGE");
});

test("does not match a different alphanumeric prefix", () => {
  assert.equal(serialMatchType("C9A1-245", "C9B100"), null);
  assert.equal(serialMatchType("REH10000-UP", "C9A100"), null);
});
