const assert = require("node:assert/strict");
const test = require("node:test");
const SysCurrencyRepository = require("../src/models/sys_currency");

test("sys-currency repository updates full_name", async () => {
  const queries = [];
  const pool = {
    async query(sql, values) {
      queries.push({ sql, values });

      if (sql.includes("WHERE id_currency = $1")) {
        return {
          rows: [{
            id_currency: "KHR",
            full_name: "KHMER RIEL"
          }]
        };
      }

      return {
        rows: [{
          id_currency: "KHR",
          full_name: "KHMER REIL"
        }]
      };
    }
  };
  const repository = new SysCurrencyRepository(pool);

  const result = await repository.update("KHR", {
    fullName: "KHMER REIL",
    items: ["not", "a", "column"],
    unexpectedField: "ignored"
  });

  assert.equal(result.fullName, "KHMER REIL");
  assert.match(queries[1].sql, /SET full_name = \$1/);
  assert.equal(queries[1].values[0], "KHMER REIL");
});
