class ServiceController {

  constructor(BckCbcEnquiryRepository, BckCbcEnquiryConsumersRepository) {
    this.BckCbcEnquiryRepository = BckCbcEnquiryRepository;
    this.BckCbcEnquiryConsumersRepository = BckCbcEnquiryConsumersRepository;
  }

  async findRecordById(id) {
    const record = await this.BckCbcEnquiryRepository.findByPk(id);

    if (!record) {
      const error = new Error("record not found");
      error.status = 404;
      throw error;
    }

    return record;
  }

  async findRecordConsumers(id) {
    const record = await this.BckCbcEnquiryConsumersRepository.findAll(id);
    if (!record) return []; return record;
  }

  findAll = async (_req, res, next) => {
    try {
      const records = await this.BckCbcEnquiryRepository.findAll();
      return res.json(records);
    } catch (error) {
      return next(error);
    }
  };

  getById = async (req, res, next) => {
    try {
      const record = await this.findRecordById(req.params.id);
      const consumers = await this.findRecordConsumers(record.idCbcEnquiry);
      return res.json({
        header: {},
        body: { ...record, consumers }
      });
    } catch (error) {
      return next(error);
    }
  };

  create = async (req, res, next) => {
    try {
      const record1 = await this.BckCbcEnquiryRepository.create({ ...req.body.body });
      const consumers = await this.BckCbcEnquiryConsumersRepository.create({
        idCbcEnquiry: record1.idCbcEnquiry ?? "",
        consumers: req.body.body.consumers ?? []
      });
      return res.status(201).json({
        header: {},
        body: { ...record1, consumers }
      });
    } catch (error) {
      error.status = error.code === "23505" ? 409 : error.status;
      return next(error);
    }
  };
}

module.exports = ServiceController;
