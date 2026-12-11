const path = require("node:path");
const config = require("@app/config");
const { loadServiceConfig, startServer } = require("@app/common");
const {
  connectDatabase,
  disconnectDatabase,
  UserSession,
  SysBranch
} = require("@app/database");
const createUserApp = require("./app");
const service = loadServiceConfig(
  path.join(__dirname, "../service.json"),
  undefined,
  config.ports
);

async function start() {
  await connectDatabase();
  const server = startServer(
    createUserApp(SysBranch, UserSession),
    service.port,
    "v1.0.1/sys-branch"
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
  console.error("Unable to start sys-branch service", error);
  process.exit(1);
});
