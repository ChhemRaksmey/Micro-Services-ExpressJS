const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const {
  discoverLocalServices,
  discoverServices
} = require("../src/service-discovery");

test("service discovery derives routes from folder names", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "service-discovery-"));
  const serviceDirectory = path.join(root, "v1.0.1", "user");

  fs.mkdirSync(serviceDirectory, { recursive: true });
  fs.writeFileSync(
    path.join(serviceDirectory, "service.json"),
    JSON.stringify({
      name: "@app/v1.0.1-user",
      basePath: "/users",
      portKey: "user"
    })
  );

  try {
    const services = discoverServices(root, { user: 3002 });

    assert.equal(services.length, 1);
    assert.equal(services[0].route, "/v1.0.1/users");
    assert.equal(services[0].routePrefix, "/v1.0.1");
    assert.equal(services[0].target, "http://127.0.0.1:3002");
    assert.equal(services[0].name, "@app/v1.0.1-user");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("service discovery supports services without a version folder", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "service-discovery-"));
  const serviceDirectory = path.join(root, "auth");

  fs.mkdirSync(serviceDirectory, { recursive: true });
  fs.writeFileSync(
    path.join(serviceDirectory, "service.json"),
    JSON.stringify({
      name: "@app/auth",
      portKey: "auth"
    })
  );

  try {
    const services = discoverServices(root, { auth: 3001 });

    assert.equal(services.length, 1);
    assert.equal(services[0].route, "/auth");
    assert.equal(services[0].version, null);
    assert.equal(services[0].stripPrefix, false);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("service discovery uses a configured host for each service", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "service-discovery-"));
  const serviceDirectory = path.join(root, "v1.0.1", "user");

  fs.mkdirSync(serviceDirectory, { recursive: true });
  fs.writeFileSync(
    path.join(serviceDirectory, "service.json"),
    JSON.stringify({
      name: "@app/v1.0.1-user",
      basePath: "/users",
      portKey: "user"
    })
  );

  try {
    const services = discoverServices(
      root,
      { user: 3002 },
      { user: "10.0.0.25" }
    );

    assert.equal(services[0].host, "10.0.0.25");
    assert.equal(services[0].target, "http://10.0.0.25:3002");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("remote services are routed without starting a local service", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "service-discovery-"));
  const serviceDirectory = path.join(root, "v1.0.1", "sys-user");

  fs.mkdirSync(serviceDirectory, { recursive: true });
  fs.writeFileSync(
    path.join(serviceDirectory, "service.json"),
    JSON.stringify({
      name: "@app/v1.0.1-sys-user",
      basePath: "/sys-user",
      portKey: "sys-user"
    })
  );

  const remoteServices = {
    "sys-user": {
      name: "@app/v1.0.1-sys-user",
      route: "/v1.0.1/sys-user",
      host: "10.0.0.25",
      port: 9001
    }
  };

  try {
    const localServices = discoverLocalServices(
      root,
      { "sys-user": 9001 },
      {},
      remoteServices
    );
    const services = discoverServices(
      root,
      { "sys-user": 9001 },
      {},
      remoteServices
    );

    assert.equal(localServices.length, 0);
    assert.equal(services.length, 1);
    assert.equal(services[0].route, "/v1.0.1/sys-user");
    assert.equal(services[0].routePrefix, "/v1.0.1");
    assert.equal(services[0].target, "http://10.0.0.25:9001");
    assert.equal(services[0].remote, true);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
