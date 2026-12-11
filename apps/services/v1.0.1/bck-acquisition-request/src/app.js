const {
  createApp,
  errorHandler,
  notFoundHandler
} = require("@app/common");
const ServiceController = require("./ServiceController");
const ServiceRoutes = require("./routes");

function serviceCreate(BckAcquisitionRequestRepository, sessionRepository) {
  const app = createApp();
  const controller = new ServiceController(BckAcquisitionRequestRepository);
  const routes = new ServiceRoutes(controller, sessionRepository);

  app.use("/bck-acquisition-request", routes.router);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = serviceCreate;
