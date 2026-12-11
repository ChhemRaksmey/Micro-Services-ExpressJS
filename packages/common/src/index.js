const express = require("express");
const createAuthenticationMiddleware = require("./middleware/authentication");
const createUploadMiddleware = require("./middleware/upload");
const Validator = require("./validator");
const {
  getJson,
  HttpRequestError
} = require("./http-client");
const {
  discoverLocalServices,
  discoverServices,
  loadServiceConfig
} = require("./service-discovery");

function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.use(express.json({ limit: "1mb" }));

  return app;
}

function notFoundHandler(req, res) {
  res.status(404).json({
    error: "Not found",
    path: req.originalUrl
  });
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const status = error.status || 500;
  const payload = {
    error: status >= 500 ? "Internal server error" : error.message
  };

  if (error.errors) {
    payload.errors = error.errors;
  }

  if (process.env.NODE_ENV !== "production") {
    payload.details = error.message;
  }

  console.error({
    method: req.method,
    path: req.originalUrl,
    status,
    message: error.message,
    stack: error.stack
  });

  return res.status(status).json(payload);
}

function startServer(app, port, serviceName) {
  return app.listen(port, () => {
    console.log(`http://127.0.0.1:${port} => ${serviceName}`);
  });
}

module.exports = {
  createAuthenticationMiddleware,
  createUploadMiddleware,
  createApp,
  discoverLocalServices,
  discoverServices,
  errorHandler,
  getJson,
  HttpRequestError,
  notFoundHandler,
  loadServiceConfig,
  startServer,
  Validator
};
