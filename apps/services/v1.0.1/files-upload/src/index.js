const path = require("node:path");
const config = require("@app/config");
const { loadServiceConfig, startServer } = require("@app/common");
const createFileApp = require("./app");
const service = loadServiceConfig(
  path.join(__dirname, "../service.json"),
  undefined,
  config.ports
);

const app = createFileApp({
  storageDir: config.files.storageDir,
  maxSizeBytes: config.files.maxSizeBytes
});

startServer(app, service.port, "v1.0.1/files-upload");
