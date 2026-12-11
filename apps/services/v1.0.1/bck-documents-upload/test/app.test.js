const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const serviceCreate = require("../src/app");

test("uploads and downloads a document", async (context) => {
  const storageDir = fs.mkdtempSync(
    path.join(os.tmpdir(), "bck-documents-upload-")
  );
  context.after(() => fs.rmSync(storageDir, { recursive: true, force: true }));

  let persistedRecords;
  const documentsRepository = {
    createMany: async (records) => {
      persistedRecords = records;
      return records.map((record, index) => ({
        ...record,
        idDocument: `document-${index + 1}`
      }));
    }
  };
  const app = serviceCreate({
    storageDir,
    maxSizeBytes: 1024,
    documentsRepository
  });
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    const form = new FormData();
    form.append(
      "files",
      new Blob(["document contents"], { type: "text/plain" }),
      "document.txt"
    );

    const uploadResponse = await fetch(`${baseUrl}/bck-documents-upload`, {
      method: "POST",
      body: form
    });
    const uploadBody = await uploadResponse.json();

    assert.equal(uploadResponse.status, 201);
    assert.equal(uploadBody.files.length, 1);
    assert.equal(uploadBody.files[0].originalName, "document.txt");
    assert.equal(uploadBody.files[0].mimeType, "text/plain");
    assert.equal(uploadBody.files[0].idDocument, "document-1");
    assert.equal(
      uploadBody.files[0].url,
      `/bck-documents-upload/${uploadBody.files[0].filename}`
    );
    assert.deepEqual(persistedRecords, [{
      originalName: "document.txt",
      storedName: uploadBody.files[0].filename,
      mimeType: "text/plain",
      fileSize: 17,
      url: `/bck-documents-upload/${uploadBody.files[0].filename}`
    }]);

    const downloadResponse = await fetch(
      `${baseUrl}${uploadBody.files[0].url}`
    );

    assert.equal(downloadResponse.status, 200);
    assert.equal(await downloadResponse.text(), "document contents");
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});

test("rejects an upload without files", async (context) => {
  const storageDir = fs.mkdtempSync(
    path.join(os.tmpdir(), "bck-documents-upload-")
  );
  context.after(() => fs.rmSync(storageDir, { recursive: true, force: true }));

  const app = serviceCreate({
    storageDir,
    maxSizeBytes: 1024,
    documentsRepository: { createMany: async () => [] }
  });
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));

  try {
    const response = await fetch(
      `http://127.0.0.1:${server.address().port}/bck-documents-upload`,
      { method: "POST" }
    );

    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), {
      error: "At least one file is required in the files field"
    });
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});
