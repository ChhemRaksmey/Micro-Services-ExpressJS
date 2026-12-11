const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { discoverServices } = require("../src/service-discovery");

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
