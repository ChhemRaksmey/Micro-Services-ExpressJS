class SysCurrencyEntity {
  constructor(data) {
    this.idCurrency = data.id_currency;
    this.fullName = data.full_name;
  }
}

class SysCurrencyRepository {
  constructor(pool) {
    this.pool = pool;
  }

  async findAll() {
    const result = await this.pool.query(
      "SELECT id_currency, full_name FROM sys_currency ORDER BY full_name ASC"
    );

    return result.rows.map((row) => new SysCurrencyEntity(row));
  }

  async findByPk(id) {
    const result = await this.pool.query(
      `SELECT id_currency, full_name
       FROM sys_currency
       WHERE id_currency = $1`,
      [id]
    );

    return result.rows[0] ? new SysCurrencyEntity(result.rows[0]) : null;
  }

  async existsByCurrencyCode(currencyCode, excludeId) {
    const result = await this.pool.query(
      `SELECT 1
       FROM sys_currency
       WHERE id_currency = $1
         AND ($2::VARCHAR IS NULL OR id_currency <> $2)
       LIMIT 1`,
      [currencyCode, excludeId || null]
    );

    return result.rowCount > 0;
  }

  async create(data) {
    const result = await this.pool.query(
      `INSERT INTO sys_currency (id_currency, full_name)
       VALUES ($1, $2)
       RETURNING id_currency, full_name`,
      [
        data.idCurrency.trim(),
        data.fullName.trim()
      ]
    );

    return new SysCurrencyEntity(result.rows[0]);
  }

  async update(id, data) {
    const currentCurrency = await this.findByPk(id);

    if (!currentCurrency) {
      return null;
    }

    const result = await this.pool.query(
      `UPDATE sys_currency
       SET full_name = $1
       WHERE id_currency = $2
       RETURNING id_currency, full_name`,
      [
        data.fullName.trim(),
        id
      ]
    );

    return new SysCurrencyEntity(result.rows[0]);
  }
}

module.exports = SysCurrencyRepository;
