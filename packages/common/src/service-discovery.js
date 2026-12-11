const fs = require("node:fs");
const path = require("node:path");

function formatHost(host) {
  return host.includes(":") && !host.startsWith("[")
    ? `[${host}]`
    : host;
}

function getRoutePrefix(route) {
  const lastSlash = route.lastIndexOf("/");

  return lastSlash > 0 ? route.slice(0, lastSlash) : null;
}

function loadRemoteServices(remoteServices = {}) {
  return Object.entries(remoteServices).map(([serviceName, service]) => {
    const route = service.route;
    const host = service.host;
    const port = Number(service.port);

    if (typeof route !== "string" || !route.startsWith("/") || route === "/") {
      throw new Error(`remoteServices.${serviceName}.route must be a path`);
    }

    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error(
        `remoteServices.${serviceName}.port must be a valid port`
      );
    }

    const routePrefix = service.routePrefix || getRoutePrefix(route);

    return {
      name: service.name || serviceName,
      serviceName,
      route,
      routePrefix,
      target: `http://${formatHost(host)}:${port}`,
      host,
      port,
      remote: true,
      stripPrefix: service.stripPrefix ?? Boolean(routePrefix)
    };
  });
}

function loadServiceConfig(
  manifestPath,
  versionOverride,
  ports = {},
  hosts = {}
) {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const serviceDirectory = path.dirname(manifestPath);
  const parentDirectory = path.dirname(serviceDirectory);
  const version = versionOverride !== undefined
    ? versionOverride
    : path.basename(parentDirectory);
  const serviceName = path.basename(serviceDirectory);
  const basePath = manifest.basePath || `/${serviceName}`;
  const port = Number(ports[manifest.portKey]);
  const host = hosts[manifest.portKey] || "127.0.0.1";

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`ports.${manifest.portKey} must be a valid port`);
  }

  return {
    ...manifest,
    version,
    serviceName,
    route: version ? `/${version}${basePath}` : basePath,
    routePrefix: version ? `/${version}` : null,
    target: `http://${formatHost(host)}:${port}`,
    host,
    port,
    directory: serviceDirectory,
    stripPrefix: Boolean(version)
  };
}

function discoverLocalServices(servicesDirectory, ports = {}, hosts = {}, remoteServices = {}) {
  if (!fs.existsSync(servicesDirectory)) {
    return [];
  }

  const entries = fs.readdirSync(servicesDirectory, { withFileTypes: true });
  const remoteServiceNames = new Set(Object.keys(remoteServices));
  const directServices = entries
    .filter((entry) => entry.isDirectory())
    .filter((entry) => !remoteServiceNames.has(entry.name))
    .map((entry) => path.join(servicesDirectory, entry.name, "service.json"))
    .filter(fs.existsSync)
    .map((manifestPath) => loadServiceConfig(
      manifestPath,
      null,
      ports,
      hosts
    ));
  const versionedServices = entries
    .filter((entry) => entry.isDirectory())
    .flatMap((entry) => {
      const versionDirectory = path.join(servicesDirectory, entry.name);

      return fs.readdirSync(versionDirectory, { withFileTypes: true })
        .filter((serviceEntry) => serviceEntry.isDirectory())
        .filter((serviceEntry) => !remoteServiceNames.has(serviceEntry.name))
        .map((serviceEntry) => path.join(
          versionDirectory,
          serviceEntry.name,
          "service.json"
        ))
        .filter(fs.existsSync)
        .map((manifestPath) => loadServiceConfig(
          manifestPath,
          undefined,
          ports,
          hosts
        ));
    });

  return [...directServices, ...versionedServices]
    .sort((left, right) => left.route.localeCompare(right.route));
}

function discoverServices(
  servicesDirectory,
  ports = {},
  hosts = {},
  remoteServices = {}
) {
  const localServices = discoverLocalServices(
    servicesDirectory,
    ports,
    hosts,
    remoteServices
  );
  const remote = loadRemoteServices(remoteServices);

  return [...localServices, ...remote]
    .sort((left, right) => left.route.localeCompare(right.route));
}

module.exports = {
  discoverServices,
  discoverLocalServices,
  loadRemoteServices,
  loadServiceConfig
};
