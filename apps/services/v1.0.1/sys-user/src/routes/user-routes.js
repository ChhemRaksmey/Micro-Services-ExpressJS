const express = require("express");
const { createAuthenticationMiddleware } = require("@app/common");
const UserValidator = require("../validators/user-validator");

class ServiceRoutes {
  
  constructor(controller, sessionRepository) {
    this.router = express.Router();
    this.authenticate = createAuthenticationMiddleware(sessionRepository);
    this.controller = controller;
    this.validator = new UserValidator(controller.sysUserRepository);

    this.registerRoutes(controller);
  }

  registerRoutes(controller) {
    this.router.use(this.authenticate);
    this.router.get("/", controller.findAll);
    this.router.post("/", this.validator.validateCreate, controller.create);
    this.router.get("/:id", controller.findById);
    this.router.put("/:id", this.validator.validateUpdate, controller.update);
    this.router.delete("/:id", controller.remove);
  }

}

module.exports = ServiceRoutes;
