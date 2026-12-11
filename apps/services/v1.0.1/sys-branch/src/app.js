const {
  createApp,
  errorHandler,
  notFoundHandler
} = require("@app/common");
const ServiceController = require("./ServiceController");
const ServiceRoutes = require("./routes");

function serviceCreate(SysBranchRepository, sessionRepository) {
  const app = createApp();
  const controller = new ServiceController(SysBranchRepository);
  const routes = new ServiceRoutes(controller, sessionRepository);

  app.use("/sys-branch", routes.router);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = serviceCreate;
