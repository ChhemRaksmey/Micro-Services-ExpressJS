const assert = require("node:assert/strict");
const test = require("node:test");
const BckCbcResultRepository = require("../src/models/bck_cbc_result");

test("CBC report repository writes every report section transactionally", async () => {
  const statements = [];
  const client = {
    query: async (text, values) => {
      statements.push({ text, values });

      if (text.startsWith("INSERT INTO bck_cbc_result_consumers")) {
        return { rows: [{ id: 10 }] };
      }

      if (text.startsWith("INSERT")) {
        return { rows: [{ id: 1 }] };
      }

      return { rows: [], rowCount: 1 };
    },
    release: () => {}
  };
  const repository = new BckCbcResultRepository({
    connect: async () => client
  });

  await repository.create("CBC000001", {
    ENQUIRY_TYPE: "NA",
    REPORT_DATE: "28/11/2024",
    ENQUIRY_NO: "664929418",
    PRODUCT_TYPE: "MTL",
    NO_OF_APPLICANTS: "1",
    ACCOUNT_TYPE: "S",
    ENQUIRY_REFERENCE: "033-2024-11-28-0007",
    AMOUNT: "850.00",
    CURRENCY: "USD",
    DISCLAIMER: "Test disclaimer",
    CONSUMER: [{
      CAPL: "P",
      CID: { CID1: "N", CID2: "011074690", CID3: "29/10/2025" },
      PROVIDED: {
        PCNAM: {
          PCNMFA: "Test",
          PCNM1A: "Consumer",
          PCNMFE: "TEST",
          PCNM1E: "CONSUMER"
        }
      },
      ADDITIONAL_IDS: [{ AID_CID1: "B", AID_CID2: "4279" }],
      ADDITIONAL_NAMES: [{ ANM_CNMFE: "CONSUMER" }],
      PREV_ENQUIRIES: [{ PE_DATE: "19/11/2024", PE_AMOUNT: "1200.00" }],
      ACC_DETAILS: [{ ACC_ACC_NO: "112001941303", ACC_LIMIT: "3000.00" }],
      ADDRESSES: [{ CA_LOAD_DT: "19/11/2024", CA_CADT: "RESID" }],
      EMPLOYERS: [{ EDLD: "28/11/2024", ETMS: "1690.00" }],
      SUMMARY: {
        CNT_PE: "18",
        TOT_LIMITS: [{ TOT_LIM_CURR: "USD", TOT_LIM: "13322.00" }]
      },
      SCORE: { SC_SCORE: "883", SC_BAD: "0.87" }
    }]
  });

  const insertedTables = statements
    .filter(({ text }) => text.startsWith("INSERT INTO"))
    .map(({ text }) => text.match(/INSERT INTO ([a-z_]+)/)[1]);

  assert.deepEqual(insertedTables, [
    "bck_cbc_result_master",
    "bck_cbc_result_consumers",
    "bck_cbc_result_additional_ids",
    "bck_cbc_result_additional_names",
    "bck_cbc_result_previous_enquiries",
    "bck_cbc_result_accounts",
    "bck_cbc_result_addresses",
    "bck_cbc_result_employers",
    "bck_cbc_result_summary",
    "bck_cbc_result_totals",
    "bck_cbc_result_score"
  ]);
  assert.equal(statements[0].text, "BEGIN");
  assert.equal(statements.at(-1).text, "COMMIT");
});
