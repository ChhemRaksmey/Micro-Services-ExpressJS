const path = require("node:path");
const config = require("@app/config");
const { loadServiceConfig, startServer } = require("@app/common");
const {
  connectDatabase,
  disconnectDatabase,
  UserSession,
  BckCbcEnquiryMaster,
  BckCbcEnquiryConsumers,
  BckCbcResult
} = require("@app/database");
const serviceCreate = require("./app");
const service = loadServiceConfig(
  path.join(__dirname, "../service.json"),
  undefined,
  config.ports
);

async function start() {
  await connectDatabase();
  const server = startServer(
    serviceCreate(
      BckCbcEnquiryMaster,
      BckCbcEnquiryConsumers,
      BckCbcResult,
      UserSession
    ),
    service.port,
    "v1.0.1/bck-cbc-enquiry"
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
  console.error("Unable to start bck-cbc-enquiry service", error);
  process.exit(1);
});
