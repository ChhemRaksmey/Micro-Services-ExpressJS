class ServiceController {

  constructor(BckAcquisitionRequestRepository) {
    this.BckAcquisitionRequestRepository = BckAcquisitionRequestRepository;
  }

  async findRecordById(id) {
    const record = await this.BckAcquisitionRequestRepository.findByPk(id);

    if (!record) {
      const error = new Error("record not found");
      error.status = 404;
      throw error;
    }

    return record;
  }

  findAll = async (_req, res, next) => {
    try {
      const records = await this.BckAcquisitionRequestRepository.findAll();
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
      const record = await this.BckAcquisitionRequestRepository.create({ ...req.body.body });
      return res.status(201).json(record);
    } catch (error) {
      error.status = error.code === "23505" ? 409 : error.status;
      return next(error);
    }
  };

  update = async (req, res, next) => {
    try {
      await this.findRecordById(req.params.id);
      const record = await this.BckAcquisitionRequestRepository.update(req.params.id, { ...req.body.body});
      return res.json(record);
    } catch (error) {
      error.status = error.code === "23505" ? 409 : error.status;
      return next(error);
    }
  };
}

module.exports = ServiceController;
