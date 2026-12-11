const fs = require("node:fs");
const path = require("node:path");

function loadServiceConfig(manifestPath, versionOverride, ports = {}) {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const serviceDirectory = path.dirname(manifestPath);
  const parentDirectory = path.dirname(serviceDirectory);
  const version = versionOverride !== undefined
    ? versionOverride
    : path.basename(parentDirectory);
  const serviceName = path.basename(serviceDirectory);
  const basePath = manifest.basePath || `/${serviceName}`;
  const port = Number(ports[manifest.portKey]);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`ports.${manifest.portKey} must be a valid port`);
  }

  return {
    ...manifest,
    version,
    serviceName,
    route: version ? `/${version}${basePath}` : basePath,
    routePrefix: version ? `/${version}` : null,
    target: `http://127.0.0.1:${port}`,
    port,
    directory: serviceDirectory,
    stripPrefix: Boolean(version)
  };
}

function discoverServices(servicesDirectory, ports = {}) {
  if (!fs.existsSync(servicesDirectory)) {
    return [];
  }

  const entries = fs.readdirSync(servicesDirectory, { withFileTypes: true });
  const directServices = entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join(servicesDirectory, entry.name, "service.json"))
    .filter(fs.existsSync)
    .map((manifestPath) => loadServiceConfig(manifestPath, null, ports));
  const versionedServices = entries
    .filter((entry) => entry.isDirectory())
    .flatMap((entry) => {
      const versionDirectory = path.join(servicesDirectory, entry.name);

      return fs.readdirSync(versionDirectory, { withFileTypes: true })
        .filter((serviceEntry) => serviceEntry.isDirectory())
        .map((serviceEntry) => path.join(
          versionDirectory,
          serviceEntry.name,
          "service.json"
        ))
        .filter(fs.existsSync)
        .map((manifestPath) => loadServiceConfig(manifestPath, undefined, ports));
    });

  return [...directServices, ...versionedServices]
    .sort((left, right) => left.route.localeCompare(right.route));
}

module.exports = {
  discoverServices,
  loadServiceConfig
};
