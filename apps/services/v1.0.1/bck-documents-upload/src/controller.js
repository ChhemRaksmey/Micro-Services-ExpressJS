const fs = require("node:fs");
const path = require("node:path");

class ServiceController {

  constructor(storageDir, documentsRepository) {
    this.storageDir = storageDir;
    this.documentsRepository = documentsRepository;
  }

  upload = async (req, res, next) => {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: "At least one file is required in the files field" });
    }

    const files = req.files.map((file) => ({
      filename: file.filename,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      url: `/bck-documents-upload/${encodeURIComponent(file.filename)}`
    }));

    try {
      const records = await this.documentsRepository.createMany(
        files.map((file) => ({
          id_document: file.filename,
          category_name: req.body.category_name ?? "",
          linked_id: req.body.linked_id ?? "",
          application_id: req.body.linked_id ?? "",
          origin_file_name: file.originalName,
          origin_file_size: file.size,
          origin_extension: file.mimeType,
        }))
      );

      return res.status(201).json({
        files: files.map((file, index) => ({ ...file, idDocument: records[index].idDocument }))
      });
    } catch (error) {
      for (const file of files) {
        fs.unlinkSync(path.join(this.storageDir, file.filename));
      }

      return next(error);
    }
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

module.exports = ServiceController;
