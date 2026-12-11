const assert = require("node:assert/strict");
const test = require("node:test");
const ServiceController = require("../src/ServiceController");

test("create saves the fetched CBC report for the generated enquiry", async () => {
  let saved;
  const controller = new ServiceController(
    {
      create: async () => ({ idCbcEnquiry: "CBC000001" })
    },
    {
      create: async () => []
    },
    {
      create: async (idCbcEnquiry, report) => {
        saved = { idCbcEnquiry, report };
      }
    }
  );
  controller.cbc_portal_check = async () => ({
    RSP_REPORT: {
      ENQUIRY_NO: "664929418",
      CONSUMER: []
    }
  });

  const response = {
    statusCode: null,
    body: null,
    status(value) {
      this.statusCode = value;
      return this;
    },
    json(value) {
      this.body = value;
      return this;
    }
  };

  await controller.create(
    {
      body: {
        body: {
          idEnqType: "NA"
        }
      }
    },
    response,
    (error) => {
      throw error;
    }
  );

  assert.equal(response.statusCode, 201);
  assert.deepEqual(saved, {
    idCbcEnquiry: "CBC000001",
    report: {
      ENQUIRY_NO: "664929418",
      CONSUMER: []
    }
  });
});
