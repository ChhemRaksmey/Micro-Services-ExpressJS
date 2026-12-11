const assert = require("node:assert/strict");
const test = require("node:test");
const UserSessionRepository = require("../src/models/user-session");

test("creating a session invalidates the previous active session", async () => {
  const queries = [];
  const client = {
    async query(sql, values) {
      queries.push({ sql: sql.replace(/\s+/g, " ").trim(), values });

      if (sql.includes("INSERT INTO user_session")) {
        return {
          rows: [{
            id_session: "session-2",
            expires_at: "2026-12-11T12:00:00.000Z"
          }]
        };
      }

      return { rows: [], rowCount: 1 };
    },
    release() {}
  };
  const pool = {
    async connect() {
      return client;
    }
  };
  const repository = new UserSessionRepository(pool, 5);

  const session = await repository.create("user-1");

  assert.equal(session.accessToken.length, 43);
  assert.equal(
    queries.findIndex((query) => query.sql.includes("UPDATE user_session")),
    2
  );
  assert.equal(
    queries.findIndex((query) => query.sql.includes("INSERT INTO user_session")),
    3
  );
  assert.equal(queries[4].sql, "COMMIT");
});
