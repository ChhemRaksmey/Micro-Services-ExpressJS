const crypto = require("node:crypto");

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

class UserSessionRepository {
  constructor(pool, ttlMinutes) {
    this.pool = pool;
    this.ttlMinutes = ttlMinutes;
  }

  async create(idUser) {
    const token = crypto.randomBytes(32).toString("base64url");
    const tokenHash = hashToken(token);
    const client = await this.pool.connect();

    try {
      await client.query("BEGIN");
      await client.query(
        `SELECT id_user
         FROM sys_user
         WHERE id_user = $1
         FOR UPDATE`,
        [idUser]
      );
      await client.query(
        `UPDATE user_session
         SET is_active = FALSE
         WHERE id_user = $1 AND is_active = TRUE`,
        [idUser]
      );
      const result = await client.query(
        `INSERT INTO user_session (
           id_user,
           token_hash,
           expires_at
         )
         VALUES ($1, $2, NOW() + ($3 * INTERVAL '1 minute'))
         RETURNING id_session, expires_at`,
        [idUser, tokenHash, this.ttlMinutes]
      );
      await client.query("COMMIT");

      return {
        accessToken: token,
        expiresAt: result.rows[0].expires_at
      };
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async findActiveByToken(token) {
    const result = await this.pool.query(
      `SELECT u.id_user, u.signon_name, u.full_name, s.expires_at
       FROM user_session s
       JOIN sys_user u ON u.id_user = s.id_user
       WHERE s.token_hash = $1
         AND s.is_active = TRUE
         AND s.expires_at > NOW()`,
      [hashToken(token)]
    );

    return result.rows[0] || null;
  }

  async deactivateByToken(token) {
    const result = await this.pool.query(
      `UPDATE user_session
       SET is_active = FALSE
       WHERE token_hash = $1 AND is_active = TRUE`,
      [hashToken(token)]
    );

    return result.rowCount;
  }
}

module.exports = UserSessionRepository;
