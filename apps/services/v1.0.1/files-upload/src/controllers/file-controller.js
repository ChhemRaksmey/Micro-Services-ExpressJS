const fs = require("node:fs");
const path = require("node:path");

class FileController {
  constructor(storageDir) {
    this.storageDir = storageDir;
  }

  upload = (req, res) => {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        error: "At least one file is required in the files field"
      });
    }

    return res.status(201).json({
      files: req.files.map((file) => ({
        filename: file.filename,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        url: `/files/${encodeURIComponent(file.filename)}`
      }))
    });
  };

  download = (req, res, next) => {
    const filename = path.basename(req.params.filename);
    const filePath = path.join(this.storageDir, filename);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: "File not found" });
    }

    return res.sendFile(filePath, (error) => {
      if (error) {
        return next(error);
      }

      return undefined;
    });
  };
}

module.exports = FileController;
