class ServiceController {
  constructor(sysUserRepository) {
    this.sysUserRepository = sysUserRepository;
  }

  async findUserById(id) {
    const user = await this.sysUserRepository.findByPk(id);

    if (!user) {
      const error = new Error("User not found");
      error.status = 404;
      throw error;
    }

    return user;
  }

  findAll = async (_req, res, next) => {
    try {
      const users = await this.sysUserRepository.findAll();
      return res.json(users);
    } catch (error) {
      return next(error);
    }
  };

  findById = async (req, res, next) => {
    try {
      const user = await this.findUserById(req.params.id);
      return res.json(user);
    } catch (error) {
      return next(error);
    }
  };

  create = async (req, res, next) => {
    try {
      const user = await this.sysUserRepository.create({
        signonName: req.body.signonName,
        fullName: req.body.fullName,
        password: req.body.password
      });
      return res.status(201).json(user);
    } catch (error) {
      error.status = error.code === "23505" ? 409 : error.status;
      return next(error);
    }
  };

  update = async (req, res, next) => {
    try {
      await this.findUserById(req.params.id);
      const user = await this.sysUserRepository.update(req.params.id, {
        signonName: req.body.signonName,
        fullName: req.body.fullName,
        password: req.body.password
      });
      return res.json(user);
    } catch (error) {
      error.status = error.code === "23505" ? 409 : error.status;
      return next(error);
    }
  };

  remove = async (req, res, next) => {
    try {
      await this.findUserById(req.params.id);
      await this.sysUserRepository.destroy(req.params.id);
      return res.status(204).send();
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = ServiceController;
