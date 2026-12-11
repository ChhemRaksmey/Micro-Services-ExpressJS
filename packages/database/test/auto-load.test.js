const assert = require("node:assert/strict");
const test = require("node:test");
const database = require("../src");

test("database package auto-loads repository models", () => {
  
  assert.ok(database.User);
  assert.ok(database.SysBranch);
  assert.ok(database.SysCurrency);
  
  assert.ok(database.BckAcquisition);

  assert.ok(database.AuthUser);
  assert.ok(database.UserSession);
  assert.equal(database.repositories.SysBranch, database.SysBranch);
});
