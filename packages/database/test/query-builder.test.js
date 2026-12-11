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

test("builders ignore fields that are not table columns", () => {
  const allowedColumns = ["id_acquisition", "full_name"];
  const data = {
    idAcquisition: "ACQ-1",
    fullName: "Ada",
    items: ["extra", "values"],
    unsupportedField: "ignored"
  };

  const insert = buildInsert(
    "bck_acquisition",
    data,
    "*",
    allowedColumns
  );
  const update = buildUpdate(
    "bck_acquisition",
    data,
    "id_acquisition",
    "ACQ-1",
    "*",
    allowedColumns
  );

  assert.equal(
    insert.text,
    "INSERT INTO bck_acquisition (id_acquisition, full_name)\n      VALUES ($1, $2)\n      RETURNING *"
  );
  assert.deepEqual(insert.values, ["ACQ-1", "Ada"]);
  assert.equal(
    update.text,
    "UPDATE bck_acquisition\n      SET id_acquisition = $1, full_name = $2\n      WHERE id_acquisition = $3\n      RETURNING *"
  );
  assert.deepEqual(update.values, ["ACQ-1", "Ada", "ACQ-1"]);
});
