const assert = require("node:assert/strict");
const test = require("node:test");
const serviceCreate = require("../src/app");

test("bck-cbc-enquiry exposes repository records", async () => {
  const repository = {
    findAll: async () => [{ idCbcEnquiry: "enquiry-1" }]
  };
  const consumersRepository = {
    create: async () => []
  };
  const sessionRepository = {
    findActiveByToken: async () => ({ idUser: "user-1" })
  };
  const app = serviceCreate(
    repository,
    consumersRepository,
    sessionRepository
  );
  const server = app.listen(0);

  try {
    await new Promise((resolve) => server.once("listening", resolve));
    const address = server.address();
    const response = await fetch(
      `http://127.0.0.1:${address.port}/bck-cbc-enquiry`,
      {
        headers: {
          authorization: "Bearer test-token"
        }
      }
    );

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), [
      { idCbcEnquiry: "enquiry-1" }
    ]);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});

test("bck-cbc-enquiry creates consumers for the generated enquiry", async () => {
  let consumerInput;
  const repository = {
    create: async () => ({ idCbcEnquiry: "CBC000001" })
  };
  const consumersRepository = {
    create: async (data) => {
      consumerInput = data;
      return [{ idAcquisition: "CAQ26345000001" }];
    }
  };
  const sessionRepository = {
    findActiveByToken: async () => ({ idUser: "user-1" })
  };
  const app = serviceCreate(
    repository,
    consumersRepository,
    sessionRepository
  );
  const server = app.listen(0);

  try {
    await new Promise((resolve) => server.once("listening", resolve));
    const address = server.address();
    const response = await fetch(
      `http://127.0.0.1:${address.port}/bck-cbc-enquiry`,
      {
        method: "POST",
        headers: {
          authorization: "Bearer test-token",
          "content-type": "application/json"
        },
        body: JSON.stringify({
          body: {
            idEnqType: "NA",
            consumers: [{ idAcquisition: "CAQ26345000001" }]
          }
        })
      }
    );

    assert.equal(response.status, 201);
    assert.deepEqual(await response.json(), {
      header: {},
      body: {
        idCbcEnquiry: "CBC000001",
        consumers: [{ idAcquisition: "CAQ26345000001" }]
      }
    });
    assert.deepEqual(consumerInput, {
      idCbcEnquiry: "CBC000001",
      consumers: [{ idAcquisition: "CAQ26345000001" }]
    });
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});
