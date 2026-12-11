const crypto = require("node:crypto");

class SysBranchEntity {
  constructor(data) {
    this.idBranch = data.id_branch;
    this.shortName = data.short_name;
    this.fullName = data.full_name;
  }
}

class SysBranchRepository {

  constructor(pool) {
    this.pool = pool;
  }

  async findAll() {
    const result = await this.pool.query(`SELECT * FROM sys_branch ORDER BY id_branch ASC`);
    return result.rows.map((row) => new SysBranchEntity(row));
  }

  async findByPk(id) {
    const result = await this.pool.query(
      `SELECT * FROM sys_branch WHERE id_branch = $1`,
      [id]
    );

    return result.rows[0] ? new SysBranchEntity(result.rows[0]) : null;
  }

  async existsByShortName(shortName, excludeId) {
    const result = await this.pool.query(
      `SELECT 1 FROM sys_branch
       WHERE short_name = $1
         AND ($2::VARCHAR IS NULL OR id_branch <> $2)
       LIMIT 1`,
      [shortName, excludeId || null]
    );

    return result.rowCount > 0;
  }

  async create(data) {
    const result = await this.pool.query(
      `INSERT INTO sys_branch (id_branch, short_name, full_name)
       VALUES ($1, $2, $3)
       RETURNING id_branch, short_name, full_name`,
      [
        "KH001" + crypto.randomBytes(5).toString("hex"),
        data.shortName.trim(),
        data.fullName.trim()
      ]
    );

    return new SysBranchEntity(result.rows[0]);
  }

  async update(id, data) {
    const currentBranch = await this.findByPk(id);

    if (!currentBranch) {
      return null;
    }

    const values = {
      shortName: data.shortName ?? currentBranch.shortName,
      fullName: data.fullName ?? currentBranch.fullName
    };
    const result = await this.pool.query(
      `UPDATE sys_branch
       SET
         short_name = $1,
         full_name = $2
       WHERE id_branch = $3
       RETURNING id_branch, short_name, full_name`,
      [
        values.shortName.trim(),
        values.fullName.trim(),
        id
      ]
    );

    return new SysBranchEntity(result.rows[0]);
  }

  async destroy(id) {
    const result = await this.pool.query(
      "DELETE FROM sys_branch WHERE id_branch = $1",
      [id]
    );

    return result.rowCount;
  }
}

module.exports = SysBranchRepository;
