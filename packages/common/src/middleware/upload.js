const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const multer = require("multer");

function createUploadMiddleware({
  storageDir,
  maxSizeBytes,
  fieldName = "files",
  maxFiles = 10,
  allowedMimeTypes = []
}) {
  fs.mkdirSync(storageDir, { recursive: true });

  const storage = multer.diskStorage({
    destination: storageDir,
    filename(_req, file, callback) {
      const extension = path.extname(file.originalname).toLowerCase();
      callback(null, `${crypto.randomUUID()}${extension}`);
    }
  });

  const upload = multer({
    storage,
    limits: {
      fileSize: maxSizeBytes,
      files: maxFiles
    },
    fileFilter(_req, file, callback) {
      if (
        allowedMimeTypes.length > 0 &&
        !allowedMimeTypes.includes(file.mimetype)
      ) {
        return callback(new Error(`Unsupported file type: ${file.mimetype}`));
      }

      return callback(null, true);
    }
  });

  return (req, res, next) => {
    upload.array(fieldName, maxFiles)(req, res, (error) => {
      if (error) {
        error.status = 400;
        return next(error);
      }

      return next();
    });
  };
}

module.exports = createUploadMiddleware;
