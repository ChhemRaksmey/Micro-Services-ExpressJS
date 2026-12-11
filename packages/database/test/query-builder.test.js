const assert = require("node:assert/strict");
const test = require("node:test");
const {
  buildInsert,
  buildUpdate
} = require("../src/query-builder");

test("insert builder skips null and undefined fields", () => {
  const query = buildInsert("bck_acquisition", {
    idAcquisition: "ACQ-1",
    fullName: "Ada",
    givingName: null,
    birthDate: undefined
  });

  assert.equal(
    query.text,
    "INSERT INTO bck_acquisition (id_acquisition, full_name)\n      VALUES ($1, $2)\n      RETURNING *"
  );
  assert.deepEqual(query.values, ["ACQ-1", "Ada"]);
});

test("update builder changes only provided fields", () => {
  const query = buildUpdate(
    "bck_acquisition",
    {
      fullName: "Ada Byron",
      givingName: null,
      occupation: undefined
    },
    "id_acquisition",
    "ACQ-1"
  );

  assert.equal(
    query.text,
    "UPDATE bck_acquisition\n      SET full_name = $1\n      WHERE id_acquisition = $2\n      RETURNING *"
  );
  assert.deepEqual(query.values, ["Ada Byron", "ACQ-1"]);
});
