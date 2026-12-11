const { createApp, errorHandler, notFoundHandler } = require("@app/common");
const ServiceController = require("./ServiceController");
const ServiceRoutes = require("./routes");

function serviceCreate(
  BckCbcEnquiryRepository,
  BckCbcEnquiryConsumersRepository,
  BckCbcResultRepository,
  sessionRepository
) {

  const app = createApp();
  const controller = new ServiceController(
    BckCbcEnquiryRepository,
    BckCbcEnquiryConsumersRepository,
    BckCbcResultRepository
  );
  const routes = new ServiceRoutes(controller, sessionRepository);

  app.use("/bck-cbc-enquiry", routes.router);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = serviceCreate;
