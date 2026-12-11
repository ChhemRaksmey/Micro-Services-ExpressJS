const { spawn } = require("node:child_process");
const path = require("node:path");
const config = require("@app/config");
const { discoverLocalServices } = require("@app/common");

const command = process.argv[2];

if (!["dev", "start"].includes(command)) {
  throw new Error("Usage: node scripts/run-services.js <dev|start>");
}

const rootDirectory = path.resolve(__dirname, "..");
const servicesDirectory = path.join(rootDirectory, "apps", "services");
const services = discoverLocalServices(
  servicesDirectory,
  config.ports,
  config.hosts,
  config.remoteServices
);
const isWindows = process.platform === "win32";
const npmCommand = isWindows ? "npm.cmd" : "npm";
const processes = [
  { name: "@app/gateway", directory: path.join(rootDirectory, "apps", "gateway") },
  ...services
];

for (const service of processes) {
  const workspace = service.name;
  const child = spawn(
    isWindows ? process.env.ComSpec || "cmd.exe" : npmCommand,
    isWindows
      ? ["/d", "/s", "/c", npmCommand, "run", command, "--workspace", workspace]
      : ["run", command, "--workspace", workspace],
    {
      cwd: rootDirectory,
      stdio: "inherit",
      env: process.env
    }
  );

  child.on("exit", (code, signal) => {
    if (signal || code !== 0) {
      process.exitCode = code || 1;
    }
  });
}
