function toSnakeCase(value) {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .toLowerCase();
}

function assertIdentifier(identifier) {
  if (!/^[a-z_][a-z0-9_]*$/i.test(identifier)) {
    throw new Error(`Invalid SQL identifier: ${identifier}`);
  }

  return identifier;
}

function getWritableFields(data, allowedColumns) {
  const allowedColumnSet = allowedColumns
    ? new Set(allowedColumns.map(assertIdentifier))
    : null;

  return Object.entries(data)
    .filter(([, value]) => value !== undefined && value !== null)
    .map(([key, value]) => ({
      column: toSnakeCase(key),
      value
    }))
    .filter(({ column }) => !allowedColumnSet || allowedColumnSet.has(column));
}

function buildInsert(table, data, returning = "*", allowedColumns) {
  assertIdentifier(table);
  const fields = getWritableFields(data, allowedColumns);

  if (fields.length === 0) {
    throw new Error("No fields provided for insert");
  }

  const columns = fields.map((field) => field.column);
  const placeholders = fields.map((_field, index) => `$${index + 1}`);

  return {
    text: `INSERT INTO ${table} (${columns.join(", ")})
      VALUES (${placeholders.join(", ")})
      RETURNING ${returning}`,
    values: fields.map((field) => field.value)
  };
}

function buildUpdate(
  table,
  data,
  whereColumn,
  whereValue,
  returning = "*",
  allowedColumns
) {
  assertIdentifier(table);
  assertIdentifier(whereColumn);
  const fields = getWritableFields(data, allowedColumns);

  if (fields.length === 0) {
    return null;
  }

  const assignments = fields.map(
    (field, index) => `${field.column} = $${index + 1}`
  );
  const wherePlaceholder = `$${fields.length + 1}`;

  return {
    text: `UPDATE ${table}
      SET ${assignments.join(", ")}
      WHERE ${whereColumn} = ${wherePlaceholder}
      RETURNING ${returning}`,
    values: [...fields.map((field) => field.value), whereValue]
  };
}

module.exports = {
  buildInsert,
  buildUpdate,
  toSnakeCase
};
