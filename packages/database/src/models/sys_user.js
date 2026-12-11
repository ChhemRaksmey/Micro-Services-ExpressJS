const {
  buildInsert,
  buildUpdate
} = require("../query-builder");

const COLUMNS = [
  "id_user",
  "signon_name",
  "full_name",
  "user_password",
];

function toCamelCase(value) {
  return value.replace(/_([a-z])/g, (_match, letter) => letter.toUpperCase());
}

class SysUserEntity {
  constructor(data) {
    for (const [key, value] of Object.entries(data)) {
      this[toCamelCase(key)] = value;
    }
  }
}

class SysUserRepository {

  constructor(pool) {
    this.pool = pool;
  }

  async findAll() {
    const result = await this.pool.query("SELECT * FROM sys_user ORDER BY full_name ASC");
    return result.rows.map((row) => new SysUserEntity(row));
  }

  async findByPk(id) {
    const result = await this.pool.query("SELECT * FROM sys_user WHERE id_user = $1", [id]);
    return result.rows[0] ? new SysUserEntity(result.rows[0]) : null;
  }

  async exists(idAcquisition, excludeId) {
    const result = await this.pool.query(
      `SELECT 1 FROM sys_user
       WHERE id_user = $1 AND ($2::VARCHAR IS NULL OR id_user <> $2)
       LIMIT 1`,
      [idAcquisition, excludeId || null]
    );

    return result.rowCount > 0;
  }

  async create(data) {
    const query = buildInsert("sys_user", data, "*", COLUMNS);
    const result = await this.pool.query(query.text, query.values);
    return new SysUserEntity(result.rows[0]);
  }

  async update(id, data) {

    const record = await this.findByPk(id);
    if (!record) return null;

    const query = buildUpdate("sys_user", data, "id_user", id, "*", COLUMNS );
    if (!query) return record;

    const result = await this.pool.query(query.text, query.values);
    return new SysUserEntity(result.rows[0]);
  }
  
}

module.exports = SysUserRepository;
