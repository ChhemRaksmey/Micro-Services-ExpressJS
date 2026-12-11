const {
  createApp,
  errorHandler,
  notFoundHandler
} = require("@app/common");
const FileController = require("./controllers/file-controller");
const FileRoutes = require("./routes/file-routes");

function createFileApp({ storageDir, maxSizeBytes }) {
  const app = createApp();
  const controller = new FileController(storageDir);
  const routes = new FileRoutes(controller, maxSizeBytes);

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", service: "file" });
  });

  app.use("/files", routes.router);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = createFileApp;
