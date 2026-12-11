const { createApp, errorHandler, notFoundHandler } = require("@app/common");
const ServiceController = require("./controller");
const ServiceRoutes = require("./routes");

function serviceCreate({ storageDir, maxSizeBytes, documentsRepository }) {
  const app = createApp();
  const controller = new ServiceController(storageDir, documentsRepository);
  const routes = new ServiceRoutes(controller, maxSizeBytes);

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", service: "bck-documents-upload" });
  });

  app.use("/bck-documents-upload", routes.router);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = serviceCreate;
