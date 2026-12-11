const path = require("node:path");
const config = require("@app/config");
const {
  discoverServices,
  startServer
} = require("@app/common");
const { createGatewayApp } = require("./app");

const services = discoverServices(
  path.resolve(__dirname, "../../services"),
  config.ports,
  config.hosts,
  config.remoteServices
);
const app = createGatewayApp({ services });

startServer(app, config.ports.gateway, "micro-service getway");