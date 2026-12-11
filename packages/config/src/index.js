const fs = require("node:fs");
const path = require("node:path");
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

for (const [name, value] of Object.entries(config.ports)) {
  validatePort(name, value);
}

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
  files: config.files
};
