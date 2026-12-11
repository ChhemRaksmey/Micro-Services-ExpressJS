const {
  createApp,
  errorHandler,
  notFoundHandler
} = require("@app/common");
const ServiceController = require("./ServiceController");
const ServiceRoutes = require("./routes");

function serviceCreate(SysUserRepository, sessionRepository) {
  const app = createApp();
  const controller = new ServiceController(SysUserRepository);
  const routes = new ServiceRoutes(controller, sessionRepository);

  app.use("/sys-user", routes.router);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = serviceCreate;
