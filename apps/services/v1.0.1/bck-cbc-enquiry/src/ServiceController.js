const { getJson, HttpRequestError } = require("@app/common");

class ServiceController {

  constructor(
    BckCbcEnquiryRepository,
    BckCbcEnquiryConsumersRepository,
    BckCbcResultRepository
  ) {
    this.BckCbcEnquiryRepository = BckCbcEnquiryRepository;
    this.BckCbcEnquiryConsumersRepository = BckCbcEnquiryConsumersRepository;
    this.BckCbcResultRepository = BckCbcResultRepository;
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

      const response = await this.cbc_portal_check("http://127.0.0.1:3000/v1.0.1/files/033-2024-11-28-0007.json");
      const report = response.RSP_REPORT ?? response.body?.RSP_REPORT ?? response;
      await this.BckCbcResultRepository.create( record1.idCbcEnquiry, report );

      return res.status(201).json({ header: {}, body: { ...record1, consumers } });
    } catch (error) {
      error.status = error.code === "23505" ? 409 : error.status;
      return next(error);
    }
  };

  cbc_portal_check = async (url) => {
    try {
      return await getJson(url, {
        headers: {
          accept: "application/json"
        },
        timeoutMs: 10_000
      });
    } catch (error) {
      if (error instanceof HttpRequestError) {
        console.error({
          message: error.message,
          status: error.status,
          url: error.url,
          responseBody: error.responseBody
        });
      }

      throw error;
    }
  }
}

module.exports = ServiceController;
