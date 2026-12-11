const fs = require("node:fs");
const path = require("node:path");
const { Pool } = require("pg");
const config = require("@app/config");

const pool = new Pool({
  host: config.database.host,
  port: config.database.port,
  database: config.database.name,
  user: config.database.username,
  password: config.database.password,
  ssl: config.database.ssl
    ? { rejectUnauthorized: false }
    : false
});

function toPascalCase(fileName) {
  return fileName
    .replace(/\.js$/, "")
    .split(/[-_]/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

function loadRepositories() {
  const modelsDirectory = path.join(__dirname, "models");

  return fs.readdirSync(modelsDirectory)
    .filter((fileName) => fileName.endsWith(".js"))
    .reduce((repositories, fileName) => {
      const Repository = require(path.join(modelsDirectory, fileName));
      const repositoryName = toPascalCase(fileName);

      repositories[repositoryName] = new Repository(
        pool,
        config.sessionTtlMinutes
      );

      return repositories;
    }, {});
}

const repositories = loadRepositories();

async function connectDatabase() {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    await client.query(
      "SELECT pg_advisory_xact_lock(714327458671942103)"
    );
    await client.query("SELECT 1");
    await client.query(`
      CREATE TABLE IF NOT EXISTS bck_documents_upload (
        id_document UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        original_name CHARACTER VARYING(255) NOT NULL,
        stored_name CHARACTER VARYING(255) NOT NULL UNIQUE,
        mime_type CHARACTER VARYING(100) NOT NULL,
        file_size BIGINT NOT NULL,
        url TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS user_session (
        id_session UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        id_user CHARACTER VARYING(35) NOT NULL
          REFERENCES sys_user(id_user) ON DELETE CASCADE,
        token_hash CHARACTER(64) NOT NULL UNIQUE,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        expires_at TIMESTAMPTZ NOT NULL
      )
    `);
    await client.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS user_session_one_active_per_user
      ON user_session(id_user)
      WHERE is_active = TRUE
    `);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function disconnectDatabase() {
  await pool.end();
}

module.exports = {
  pool,
  ...repositories,
  repositories,
  connectDatabase,
  disconnectDatabase
};
