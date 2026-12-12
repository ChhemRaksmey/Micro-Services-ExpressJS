const { Buffer } = require("node:buffer");
const fs = require("node:fs/promises");
const path = require("node:path");
const { URL } = require("node:url");
const express = require("express");
const {
  createApp,
  errorHandler,
  notFoundHandler
} = require("@app/common");

function createProxy(targetUrl, routePrefix, stripPrefix = true) {
  return async (req, res, next) => {
    const servicePath = stripPrefix && routePrefix
      ? req.originalUrl.slice(routePrefix.length) || "/"
      : req.originalUrl;
    const url = new URL(servicePath, targetUrl);
    const method = req.method;
    const contentType = req.get("content-type");
    const headers = {
      accept: req.get("accept") || "application/json",
      "content-type": contentType,
      authentication: req.get("authentication"),
      authorization: req.get("authorization")
    };
    const isMultipart = contentType?.startsWith("multipart/form-data");
    const body = ["GET", "HEAD"].includes(method)
      ? undefined
      : isMultipart
        ? req
        : JSON.stringify(req.body);

    if (isMultipart && req.get("content-length")) {
      headers["content-length"] = req.get("content-length");
    }

    try {
      const response = await fetch(url, {
        method,
        headers,
        body,
        duplex: isMultipart ? "half" : undefined
      });
      const responseContentType = response.headers.get("content-type") || "";
      const responseBody = responseContentType.includes("application/json")
        ? await response.text()
        : Buffer.from(await response.arrayBuffer());

      res.status(response.status);
      res.set("content-type", responseContentType || "application/octet-stream");
      res.send(responseBody);
    } catch (error) {
      error.status = 502;
      next(error);
    }
  };
}

function createGatewayApp({ services }) {
  const app = createApp();
  const swaggerDirectory = path.resolve(__dirname, "../../../swagger");
  const endpointsDirectory = path.join(swaggerDirectory, "endpoints");

  app.get("/api-documents/endpoints/index.json", async (_req, res, next) => {
    try {
      const files = await fs.readdir(endpointsDirectory);
      const endpointFiles = files
        .filter((file) => file.endsWith(".json"))
        .sort();

      res.json(endpointFiles);
    } catch (error) {
      next(error);
    }
  });

  app.use(
    "/api-documents",
    express.static(swaggerDirectory)
  );

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", service: "gateway" });
  });

  for (const service of services) {
    app.use(
      service.route,
      createProxy(
        service.target,
        service.routePrefix || service.route,
        service.stripPrefix
      )
    );
  }
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = {
  createGatewayApp,
  createProxy
};
