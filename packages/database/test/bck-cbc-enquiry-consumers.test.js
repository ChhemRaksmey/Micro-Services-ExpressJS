const assert = require("node:assert/strict");
const test = require("node:test");
const BckCbcEnquiryConsumersRepository = require("../src/models/bck_cbc_enquiry_consumers");

test("consumer repository links each row to the enquiry", async () => {
  const queries = [];
  const client = {
    query: async (text, values) => {
      queries.push({ text, values });

      if (text.startsWith("INSERT")) {
        return {
          rows: [{
            id: 1,
            id_cbc_enquiry: values[1],
            id_acquisition: values[0]
          }]
        };
      }

      return { rows: [], rowCount: 1 };
    },
    release: () => {}
  };
  const repository = new BckCbcEnquiryConsumersRepository({
    connect: async () => client
  });

  const records = await repository.create({
    idCbcEnquiry: "CBC000001",
    consumers: [{
      idAcquisition: "CAQ26345000001",
      consFamilyName: "Test"
    }]
  });

  const insert = queries.find(({ text }) => text.startsWith("INSERT"));
  const columns = insert.text
    .match(/INSERT INTO bck_cbc_enquiry_consumers \(([^)]+)\)/)[1]
    .split(", ");
  const acquisitionIndex = columns.indexOf("id_acquisition");
  const enquiryIndex = columns.indexOf("id_cbc_enquiry");

  assert.equal(insert.values[acquisitionIndex], "CAQ26345000001");
  assert.equal(insert.values[enquiryIndex], "CBC000001");
  assert.equal(records[0].id, undefined);
  assert.equal(records[0].idCbcEnquiry, undefined);
  assert.equal(records[0].idAcquisition, "CAQ26345000001");
  assert.deepEqual(
    queries.map(({ text }) => text),
    [
      "BEGIN",
      insert.text,
      "COMMIT"
    ]
  );
});
