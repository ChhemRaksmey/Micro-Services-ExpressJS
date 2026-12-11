const {
  buildInsert,
  buildUpdate
} = require("../query-builder");

const COLUMNS = [
  "id_acquisition_request",
  "id_branch",
  "id_dealer",
  "id_officer",
  "id_product",
  "id_collat_type",
  "collat_full_name",
  "collat_issue_no",
  "collat_issue_date",
  "collat_market_value",
  "collat_currency",
  "collat_remark",
  "req_amount",
  "req_down_payment",
  "req_currency",
  "req_term",
  "req_remark"
];

function toCamelCase(value) {
  return value.replace(/_([a-z])/g, (_match, letter) => letter.toUpperCase());
}

class BckAcquisitionEntity {
  constructor(data) {
    for (const [key, value] of Object.entries(data)) {
      this[toCamelCase(key)] = value;
    }
  }
}

class BckAcquisitionRequestRepository {

  constructor(pool) {
    this.pool = pool;
  }

  async findAll() {
    const result = await this.pool.query("SELECT * FROM bck_acquisition_request ORDER BY id_acquisition_request DESC");
    return result.rows.map((row) => new BckAcquisitionEntity(row));
  }

  async findByPk(id) {
    const result = await this.pool.query("SELECT * FROM bck_acquisition_request WHERE id_acquisition_request = $1", [id]);
    return result.rows[0] ? new BckAcquisitionEntity(result.rows[0]) : null;
  }

  async exists(idAcquisition, excludeId) {
    const result = await this.pool.query(
      `SELECT 1 FROM bck_acquisition_request
       WHERE id_acquisition_request = $1 AND ($2::VARCHAR IS NULL OR id_acquisition_request <> $2)
       LIMIT 1`,
      [idAcquisition, excludeId || null]
    );

    return result.rowCount > 0;
  }

  async create(data) {
    const query = buildInsert(
      "bck_acquisition_request",
      data,
      "*",
      COLUMNS
    );
    const result = await this.pool.query(query.text, query.values);
    return new BckAcquisitionEntity(result.rows[0]);
  }

  async update(id, data) {

    const record = await this.findByPk(id);
    if (!record) return null;

    const query = buildUpdate(
      "bck_acquisition_request",
      data,
      "id_acquisition_request",
      id,
      "*",
      COLUMNS
    );
    if (!query) return record;

    const result = await this.pool.query(query.text, query.values);
    return new BckAcquisitionEntity(result.rows[0]);
  }
  
}

module.exports = BckAcquisitionRequestRepository;
