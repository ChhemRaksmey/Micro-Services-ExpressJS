const {
  createApp,
  errorHandler,
  notFoundHandler
} = require("@app/common");
const ServiceController = require("./ServiceController");
const ServiceRoutes = require("./routes");

function createUserApp(sysBranchRepository, sessionRepository) {
  const app = createApp();
  const controller = new ServiceController(sysBranchRepository);
  const routes = new ServiceRoutes(controller, sessionRepository);

  app.use("/sys-branch", routes.router);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = createUserApp;
