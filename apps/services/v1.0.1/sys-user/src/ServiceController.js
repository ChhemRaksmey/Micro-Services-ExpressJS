const bcrypt = require("bcryptjs");

class ServiceController {

  constructor(SysUserRepository) {
    this.SysUserRepository = SysUserRepository;
  }

  async findRecordById(id) {
    const record = await this.SysUserRepository.findByPk(id);

    if (!record) {
      const error = new Error("record not found");
      error.status = 404;
      throw error;
    }

    return record;
  }

  findAll = async (_req, res, next) => {
    try {
      const records = await this.SysUserRepository.findAll();
      return res.json(records);
    } catch (error) {
      return next(error);
    }
  };

  getById = async (req, res, next) => {
    try {
      const record = await this.findRecordById(req.params.id);
      return res.json(record);
    } catch (error) {
      return next(error);
    }
  };

  create = async (req, res, next) => {
    try {
      
      if(req.body.body.userPassword ?? false) {
        req.body.body.userPassword = bcrypt.hashSync(req.body.body.userPassword, 12);
      }

      const record = await this.SysUserRepository.create({ ...req.body.body });
      return res.status(201).json(record);
    } catch (error) {
      error.status = error.code === "23505" ? 409 : error.status;
      return next(error);
    }
  };

  update = async (req, res, next) => {
    try {
      await this.findRecordById(req.params.id);

      if(req.body.body.userPassword ?? false) {
        req.body.body.userPassword = bcrypt.hashSync(req.body.body.userPassword, 12);
      }

      const record = await this.SysUserRepository.update(req.params.id, { ...req.body.body});
      return res.json(record);
    } catch (error) {
      error.status = error.code === "23505" ? 409 : error.status;
      return next(error);
    }
  };
}

module.exports = ServiceController;
