class AuthUserRepository {
  constructor(pool) {
    this.pool = pool;
  }

  async findBySignonName(signonName) {
    const result = await this.pool.query(
      `SELECT id_user, signon_name, full_name, user_password
       FROM sys_user
       WHERE signon_name = $1`,
      [signonName]
    );

    return result.rows[0] || null;
  }

  async updatePasswordHash(idUser, passwordHash) {
    await this.pool.query(
      `UPDATE sys_user
       SET user_password = $1
       WHERE id_user = $2`,
      [passwordHash, idUser]
    );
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
        data.idUser,
        data.signonName,
        data.fullName,
        data.passwordHash
      ]
    );

    return result.rows[0];
  }
}

module.exports = AuthUserRepository;
