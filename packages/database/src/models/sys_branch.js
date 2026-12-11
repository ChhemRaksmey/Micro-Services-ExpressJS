const {
  buildInsert,
  buildUpdate
} = require("../query-builder");

const COLUMNS = [
  "id_branch",
  "short_name",
  "full_name",
];

function toCamelCase(value) {
  return value.replace(/_([a-z])/g, (_match, letter) => letter.toUpperCase());
}

class SysBranchEntity {
  constructor(data) {
    for (const [key, value] of Object.entries(data)) {
      this[toCamelCase(key)] = value;
    }
  }
}

class SysBranchRepository {

  constructor(pool) {
    this.pool = pool;
  }

  async findAll() {
    const result = await this.pool.query("SELECT * FROM sys_branch ORDER BY full_name ASC");
    return result.rows.map((row) => new SysBranchEntity(row));
  }

  async findByPk(id) {
    const result = await this.pool.query("SELECT * FROM sys_branch WHERE id_branch = $1", [id]);
    return result.rows[0] ? new SysBranchEntity(result.rows[0]) : null;
  }

  async exists(idAcquisition, excludeId) {
    const result = await this.pool.query(
      `SELECT 1 FROM sys_branch
       WHERE id_branch = $1 AND ($2::VARCHAR IS NULL OR id_branch <> $2)
       LIMIT 1`,
      [idAcquisition, excludeId || null]
    );

    return result.rowCount > 0;
  }

  async create(data) {
    const query = buildInsert("sys_branch", data, "*", COLUMNS);
    const result = await this.pool.query(query.text, query.values);
    return new SysBranchEntity(result.rows[0]);
  }

  async update(id, data) {

    const record = await this.findByPk(id);
    if (!record) return null;

    const query = buildUpdate("sys_branch", data, "id_branch", id, "*", COLUMNS );
    if (!query) return record;

    const result = await this.pool.query(query.text, query.values);
    return new SysBranchEntity(result.rows[0]);
  }
  
}

module.exports = SysBranchRepository;
