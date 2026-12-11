const path = require("node:path");
const config = require("@app/config");
const { loadServiceConfig, startServer } = require("@app/common");
const {
  BckDocumentsUpload,
  connectDatabase,
  disconnectDatabase
} = require("@app/database");
const serviceCreate = require("./app");
const service = loadServiceConfig(
  path.join(__dirname, "../service.json"),
  undefined,
  config.ports
);

async function start() {
  await connectDatabase();
  const app = serviceCreate({
    storageDir: config.files.storageDir,
    maxSizeBytes: config.files.maxSizeBytes,
    documentsRepository: BckDocumentsUpload
  });
  const server = startServer(
    app,
    service.port,
    "v1.0.1/bck-documents-upload"
  );

  const shutdown = async () => {
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}

start().catch((error) => {
  console.error("Unable to start bck-documents-upload service", error);
  process.exit(1);
});
