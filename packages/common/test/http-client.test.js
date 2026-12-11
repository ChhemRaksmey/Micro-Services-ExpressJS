const assert = require("node:assert/strict");
const test = require("node:test");
const {
  getJson,
  HttpRequestError
} = require("../src/http-client");

test("getJson returns API response data", async () => {
  const server = require("node:http").createServer((request, response) => {
    assert.equal(request.method, "GET");
    assert.equal(request.headers.authorization, "Bearer test-token");
    response.setHeader("content-type", "application/json");
    response.end(JSON.stringify({ id: 1 }));
  });

  server.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));

  try {
    const address = server.address();
    const data = await getJson(
      `http://127.0.0.1:${address.port}/data`,
      {
        headers: {
          authorization: "Bearer test-token"
        }
      }
    );

    assert.deepEqual(data, { id: 1 });
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});

test("getJson throws HttpRequestError for unsuccessful responses", async () => {
  const server = require("node:http").createServer((_request, response) => {
    response.statusCode = 404;
    response.setHeader("content-type", "application/json");
    response.end(JSON.stringify({ error: "not found" }));
  });

  server.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));

  try {
    const address = server.address();
    await assert.rejects(
      getJson(`http://127.0.0.1:${address.port}/missing`),
      (error) => {
        assert.ok(error instanceof HttpRequestError);
        assert.equal(error.status, 404);
        assert.deepEqual(error.responseBody, { error: "not found" });
        return true;
      }
    );
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});
