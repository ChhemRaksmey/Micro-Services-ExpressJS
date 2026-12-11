const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const express = require("express");
const createUploadMiddleware = require("../src/middleware/upload");

test("shared upload middleware stores an allowed file", async (context) => {
  const storageDir = fs.mkdtempSync(path.join(os.tmpdir(), "upload-middleware-"));
  context.after(() => fs.rmSync(storageDir, { recursive: true, force: true }));

  const app = express();
  app.post(
    "/upload",
    createUploadMiddleware({
      storageDir,
      maxSizeBytes: 1024,
      allowedMimeTypes: ["text/plain"]
    }),
    (req, res) => {
      res.json({
        count: req.files.length,
        filename: req.files[0].filename
      });
    }
  );
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));

  try {
    const form = new FormData();
    form.append("files", new Blob(["hello"], { type: "text/plain" }), "hello.txt");
    const response = await fetch(
      `http://127.0.0.1:${server.address().port}/upload`,
      { method: "POST", body: form }
    );
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.count, 1);
    assert.match(body.filename, /\.txt$/);
  } finally {
    server.close();
  }
});
