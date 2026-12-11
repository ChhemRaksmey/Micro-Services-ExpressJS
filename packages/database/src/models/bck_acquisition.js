const {
  buildInsert,
  buildUpdate
} = require("../query-builder");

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

class BckAcquisitionRepository {

  constructor(pool) {
    this.pool = pool;
  }

  async findAll() {
    const result = await this.pool.query("SELECT * FROM bck_acquisition ORDER BY short_name ASC");
    return result.rows.map((row) => new BckAcquisitionEntity(row));
  }

  async findByPk(id) {
    const result = await this.pool.query("SELECT * FROM bck_acquisition WHERE id_acquisition = $1", [id]);
    return result.rows[0] ? new BckAcquisitionEntity(result.rows[0]) : null;
  }

  async exists(idAcquisition, excludeId) {
    const result = await this.pool.query(
      `SELECT 1 FROM bck_acquisition
       WHERE id_acquisition = $1 AND ($2::VARCHAR IS NULL OR id_acquisition <> $2)
       LIMIT 1`,
      [idAcquisition, excludeId || null]
    );

    return result.rowCount > 0;
  }

  async create(data) {
    const query = buildInsert("bck_acquisition", data);
    const result = await this.pool.query(query.text, query.values);
    return new BckAcquisitionEntity(result.rows[0]);
  }

  async update(id, data) {

    const record = await this.findByPk(id);
    if (!record) return null;

    const query = buildUpdate("bck_acquisition", data, "id_acquisition", id );
    if (!query) return record;

    const result = await this.pool.query(query.text, query.values);
    return new BckAcquisitionEntity(result.rows[0]);
  }
  
}

module.exports = BckAcquisitionRepository;
