const {
  buildInsert,
  buildUpdate
} = require("../query-builder");

const COLUMNS = [
  "id_currency",
  "full_name",
  "symbol",
  "buy_rate",
  "sell_rate",
  "middle_rate"
];

function toCamelCase(value) {
  return value.replace(/_([a-z])/g, (_match, letter) => letter.toUpperCase());
}

class SysCurrencyEntity {
  constructor(data) {
    for (const [key, value] of Object.entries(data)) {
      this[toCamelCase(key)] = value;
    }
  }
}

class SysCurrencyRepository {

  constructor(pool) {
    this.pool = pool;
  }

  async findAll() {
    const result = await this.pool.query("SELECT * FROM sys_currency ORDER BY full_name ASC");
    return result.rows.map((row) => new SysCurrencyEntity(row));
  }

  async findByPk(id) {
    const result = await this.pool.query("SELECT * FROM sys_currency WHERE id_currency = $1", [id]);
    return result.rows[0] ? new SysCurrencyEntity(result.rows[0]) : null;
  }

  async exists(idAcquisition, excludeId) {
    const result = await this.pool.query(
      `SELECT 1 FROM sys_currency
       WHERE id_currency = $1 AND ($2::VARCHAR IS NULL OR id_currency <> $2)
       LIMIT 1`,
      [idAcquisition, excludeId || null]
    );

    return result.rowCount > 0;
  }

  async create(data) {
    const query = buildInsert("sys_currency", data, "*", COLUMNS);
    const result = await this.pool.query(query.text, query.values);
    return new SysCurrencyEntity(result.rows[0]);
  }

  async update(id, data) {

    const record = await this.findByPk(id);
    if (!record) return null;

    const query = buildUpdate(
      "sys_currency",
      data,
      "id_currency",
      id,
      "*",
      COLUMNS
    );
    if (!query) return record;

    const result = await this.pool.query(query.text, query.values);
    return new SysCurrencyEntity(result.rows[0]);
  }
  
}

module.exports = SysCurrencyRepository;
