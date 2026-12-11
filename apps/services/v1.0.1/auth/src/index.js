const path = require("node:path");
const config = require("@app/config");
const { loadServiceConfig, startServer } = require("@app/common");
const {
  AuthUser,
  UserSession,
  connectDatabase,
  disconnectDatabase
} = require("@app/database");
const createAuthApp = require("./app");
const service = loadServiceConfig(
  path.join(__dirname, "../service.json"),
  undefined,
  config.ports
);

async function start() {
  await connectDatabase();
  const server = startServer(createAuthApp(AuthUser, UserSession), service.port, "v1.0.1/auth" );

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
  console.error("Unable to start auth service", error);
  process.exit(1);
});
