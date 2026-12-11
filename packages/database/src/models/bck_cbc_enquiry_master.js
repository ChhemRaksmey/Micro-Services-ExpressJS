const { buildInsert, buildUpdate } = require("../query-builder");
const { Entities } = require("../entity");

const COLUMNS = [
	"id_enq_type",
	"id_enq_product",
	"id_enq_act_type",
	"enq_no",
	"enq_reference",
	"no_of_application",
	"enq_amount",
	"id_currency",
	"id_acquisition_request",
  "id_enq_status",
];

class BckCbcEnquiryRepository {

  constructor(pool) {
    this.pool = pool;
  }

  async findAll() {
    const result = await this.pool.query("SELECT * FROM bck_cbc_enquiry_master ORDER BY enq_datetime DESC");
    return result.rows.map((row) => new Entities(row));
  }

  async findByPk(id) {
    const result = await this.pool.query("SELECT * FROM bck_cbc_enquiry_master WHERE id_cbc_enquiry = $1", [id]);
    return result.rows[0] ? new Entities(result.rows[0]) : null;
  }

  async create(data) {
    const query = buildInsert("bck_cbc_enquiry_master", data, "*", COLUMNS);
    const result = await this.pool.query(query.text, query.values);
    return new Entities(result.rows[0]);
  }
  
}

module.exports = BckCbcEnquiryRepository;
