const express = require("express");
const { createUploadMiddleware } = require("@app/common");

class ServiceRoutes {
  constructor(controller, maxSizeBytes) {
    this.router = express.Router();

    this.upload = createUploadMiddleware({
      storageDir: controller.storageDir,
      maxSizeBytes,
      allowedMimeTypes: [
        "application/pdf",
        "image/jpeg",
        "image/png",
        "text/plain"
      ]
    });

    this.registerRoutes(controller);
  }

  registerRoutes(controller) {
    this.router.post("/", this.upload, controller.upload);
    this.router.get("/file/:filename", controller.download);
  }
}

module.exports = ServiceRoutes;
