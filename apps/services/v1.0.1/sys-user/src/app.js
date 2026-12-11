const {
  createApp,
  errorHandler,
  notFoundHandler
} = require("@app/common");
const UserController = require("./controllers/user-controller");
const UserRoutes = require("./routes/user-routes");

function createUserApp(userRepository, sessionRepository) {
  const app = createApp();
  const controller = new UserController(userRepository);
  const routes = new UserRoutes(controller, sessionRepository);

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", service: "user" });
  });

  app.use("/sys-user", routes.router);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = createUserApp;
