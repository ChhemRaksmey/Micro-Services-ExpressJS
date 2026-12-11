const {
  createApp,
  errorHandler,
  notFoundHandler
} = require("@app/common");
const ServiceController = require("./ServiceController");
const ServiceRoutes = require("./routes");

function serviceCreate(BckAcquisitionRepository, sessionRepository) {
  const app = createApp();
  const controller = new ServiceController(BckAcquisitionRepository);
  const routes = new ServiceRoutes(controller, sessionRepository);

  app.use("/bck-acquisition", routes.router);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = serviceCreate;
