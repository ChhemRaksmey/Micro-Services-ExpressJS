const express = require("express");
const { createAuthenticationMiddleware } = require("@app/common");
const ServiceValidator = require("./ServiceValidator");

class ServiceRoutes {
  constructor(controller, sessionRepository) {
    this.router = express.Router();
    this.authenticate = createAuthenticationMiddleware(sessionRepository);
    this.controller = controller;
    this.validator = new ServiceValidator(controller.BckAcquisitionRepository);

    this.registerRoutes(controller);
  }

  registerRoutes(controller) {
    this.router.use(this.authenticate);
    this.router.get("/", controller.findAll);
    this.router.post("/", this.validator.validateCreate, controller.create);
    this.router.get("/:id", controller.getById);
    this.router.put("/:id", this.validator.validateUpdate, controller.update);
  }

}

module.exports = ServiceRoutes;
