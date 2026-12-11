const crypto = require("node:crypto");
const bcrypt = require("bcryptjs");

class SysUserEntity {
  constructor(data) {
    this.idUser = data.id_user;
    this.signonName = data.signon_name;
    this.fullName = data.full_name;
  }

}

class SysUserRepository {
  constructor(pool) {
    this.pool = pool;
  }

  async findAll() {
    const result = await this.pool.query(`
      SELECT id_user, signon_name, full_name
      FROM sys_user
      ORDER BY signon_name ASC
    `);

    return result.rows.map((row) => new SysUserEntity(row));
  }

  async findByPk(id) {
    const result = await this.pool.query(
      `SELECT id_user, signon_name, full_name
       FROM sys_user
       WHERE id_user = $1`,
      [id]
    );

    return result.rows[0] ? new SysUserEntity(result.rows[0]) : null;
  }

  async existsBySignonName(signonName, excludeId) {
    const result = await this.pool.query(
      `SELECT 1
       FROM sys_user
       WHERE signon_name = $1
         AND ($2::VARCHAR IS NULL OR id_user <> $2)
       LIMIT 1`,
      [signonName, excludeId || null]
    );

    return result.rowCount > 0;
  }

  async create(data) {
    const result = await this.pool.query(
      `INSERT INTO sys_user (
         id_user,
         signon_name,
         full_name,
         user_password
       )
       VALUES ($1, $2, $3, $4)
       RETURNING id_user, signon_name, full_name`,
      [
        crypto.randomBytes(16).toString("hex"),
        data.signonName.trim(),
        data.fullName.trim(),
        bcrypt.hashSync(data.password, 12)
      ]
    );

    return new SysUserEntity(result.rows[0]);
  }

  async update(id, data) {
    const currentUser = await this.findByPk(id);

    if (!currentUser) {
      return null;
    }

    const values = {
      signonName: data.signonName ?? currentUser.signonName,
      fullName: data.fullName ?? currentUser.fullName,
      password: data.password
    };
    const result = await this.pool.query(
      `UPDATE sys_user
       SET signon_name = $1,
           full_name = $2,
           user_password = COALESCE($3, user_password)
       WHERE id_user = $4
       RETURNING id_user, signon_name, full_name`,
      [
        values.signonName.trim(),
        values.fullName.trim(),
        data.password ? bcrypt.hashSync(data.password, 12) : null,
        id
      ]
    );

    return new SysUserEntity(result.rows[0]);
  }

  async destroy(id) {
    const result = await this.pool.query(
      "DELETE FROM sys_user WHERE id_user = $1",
      [id]
    );

    return result.rowCount;
  }
}

module.exports = SysUserRepository;
