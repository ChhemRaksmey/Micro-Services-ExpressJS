const express = require("express");
const { createUploadMiddleware } = require("@app/common");

class FileRoutes {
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
    this.router.post(
      "/upload",
      this.upload,
      controller.upload
    );
    this.router.get("/:filename", controller.download);
  }
}

module.exports = FileRoutes;
