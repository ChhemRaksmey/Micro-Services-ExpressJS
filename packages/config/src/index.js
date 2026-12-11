const fs = require("node:fs");
const { isIP } = require("node:net");
const path = require("node:path");
const { URL } = require("node:url");
const dotenv = require("dotenv");

dotenv.config({
  path: path.resolve(__dirname, "../../../.env")
});

const configPath = path.resolve(__dirname, "../config.json");

if (!fs.existsSync(configPath)) {
  throw new Error(
    "packages/config/config.json is required; copy config.example.json to config.json"
  );
}

const config = JSON.parse(fs.readFileSync(configPath, "utf8"));

function validatePort(name, value) {
  if (!Number.isInteger(value) || value < 1 || value > 65535) {
    throw new Error(`ports.${name} must be an integer between 1 and 65535`);
  }

  return value;
}

function validatePositiveInteger(name, value) {
  if (!Number.isInteger(value) || value < 1) {
    throw new Error(`${name} must be a positive integer`);
  }

  return value;
}

function validateHost(name, value) {
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`${name} must be a non-empty host`);
  }

  const host = value.trim();

  if (isIP(host)) {
    return host;
  }

  try {
    const url = new URL(`http://${host}`);

    if (
      url.username ||
      url.password ||
      url.pathname !== "/" ||
      url.port ||
      url.hostname === ""
    ) {
      throw new Error();
    }
  } catch {
    throw new Error(`${name} must be a hostname or IP address`);
  }

  return host;
}

function validateRemoteServices(remoteServices) {
  if (
    typeof remoteServices !== "object" ||
    remoteServices === null ||
    Array.isArray(remoteServices)
  ) {
    throw new Error("remoteServices must be an object");
  }

  for (const [name, service] of Object.entries(remoteServices)) {
    if (
      typeof service !== "object" ||
      service === null ||
      Array.isArray(service)
    ) {
      throw new Error(`remoteServices.${name} must be an object`);
    }

    validateHost(`remoteServices.${name}.host`, service.host);
    validatePort(`remoteServices.${name}.port`, service.port);

    if (
      typeof service.route !== "string" ||
      !service.route.startsWith("/") ||
      service.route === "/"
    ) {
      throw new Error(
        `remoteServices.${name}.route must be a valid path`
      );
    }
  }

  return remoteServices;
}

for (const [name, value] of Object.entries(config.ports)) {
  validatePort(name, value);
}

for (const [name, value] of Object.entries(config.hosts || {})) {
  config.hosts[name] = validateHost(`hosts.${name}`, value);
}

config.remoteServices = validateRemoteServices(config.remoteServices || {});

config.sessionTtlMinutes = validatePositiveInteger(
  "sessionTtlMinutes",
  config.sessionTtlMinutes
);
config.files.maxSizeBytes =
  validatePositiveInteger("files.maxSizeMB", config.files.maxSizeMB) *
  1024 *
  1024;
config.files.storageDir = path.resolve(
  __dirname,
  "../../../",
  config.files.storageDir
);

module.exports = {
  env: process.env.NODE_ENV || "development",
  logLevel: process.env.LOG_LEVEL || "info",
  database: config.database,
  sessionTtlMinutes: config.sessionTtlMinutes,
  ports: config.ports,
  hosts: config.hosts || {},
  remoteServices: config.remoteServices,
  files: config.files
};
