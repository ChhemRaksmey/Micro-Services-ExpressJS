class Validator {
  static async validate(data, rules, messages = {}, context = {}) {
    const errors = [];

    for (const [field, ruleString] of Object.entries(rules)) {
      const value = data[field];
      const ruleList = ruleString.split("|").map((rule) => rule.trim());
      const customMessages = Array.isArray(messages[field])
        ? messages[field]
        : [];

      if (ruleList.includes("nullable") && (value === null || value === undefined)) {
        continue;
      }

      for (let index = 0; index < ruleList.length; index += 1) {
        const rule = ruleList[index];
        const [name, parameterString = ""] = rule.split(":");
        const parameters = parameterString
          ? parameterString.split(",").map((item) => item.trim())
          : [];
        const result = await Validator.runRule({
          field,
          value,
          data,
          name,
          parameters,
          context
        });

        if (result.valid) {
          continue;
        }

        errors.push({
          field,
          rule: name,
          message: customMessages[index] || result.message
        });

        if (name === "required" || name === "not_null") {
          break;
        }
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  static async runRule({ field, value, data, name, parameters, context }) {
    const fail = (message) => ({ valid: false, message });
    const pass = () => ({ valid: true });

    if (name === "required") {
      return value === undefined || value === null || value === ""
        ? fail(`${field} is required`)
        : pass();
    }

    if (name === "not_null") {
      return value === null
        ? fail(`${field} cannot be null`)
        : pass();
    }

    if (name === "nullable") {
      return pass();
    }

    if (value === undefined || value === null || value === "") {
      return pass();
    }

    if (name === "text") {
      return typeof value === "string"
        ? pass()
        : fail(`${field} must be text`);
    }

    if (name === "min") {
      const minimum = Number(parameters[0]);
      const valid = typeof value === "string"
        ? value.length >= minimum
        : typeof value === "number" && value >= minimum;

      return valid
        ? pass()
        : fail(`${field} must be at least ${minimum}`);
    }

    if (name === "max") {
      const maximum = Number(parameters[0]);
      const valid = typeof value === "string"
        ? value.length <= maximum
        : typeof value === "number" && value <= maximum;

      return valid
        ? pass()
        : fail(`${field} must not exceed ${maximum}`);
    }

    if (name === "number") {
      return typeof value === "number" && Number.isFinite(value)
        ? pass()
        : fail(`${field} must be a number`);
    }

    if (name === "integer") {
      return Number.isInteger(value)
        ? pass()
        : fail(`${field} must be an integer`);
    }

    if (name === "decimal") {
      return typeof value === "number" && Number.isFinite(value)
        ? pass()
        : fail(`${field} must be a decimal`);
    }

    if (name === "email") {
      return typeof value === "string" &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
        ? pass()
        : fail(`${field} must be a valid email`);
    }

    if (name === "date") {
      const match = typeof value === "string"
        ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
        : null;
      const parsedDate = match
        ? new Date(Date.UTC(
          Number(match[1]),
          Number(match[2]) - 1,
          Number(match[3])
        ))
        : null;
      const valid = parsedDate &&
        parsedDate.getUTCFullYear() === Number(match[1]) &&
        parsedDate.getUTCMonth() === Number(match[2]) - 1 &&
        parsedDate.getUTCDate() === Number(match[3]);

      return valid
        ? pass()
        : fail(`${field} must be a valid date in YYYY-MM-DD format`);
    }

    if (name === "no_special_characters") {
      const allowSpaces = parameters.includes("spaces");
      const pattern = allowSpaces
        ? /^[A-Za-z0-9 _-]+$/
        : /^[A-Za-z0-9_-]+$/;

      return typeof value === "string" && pattern.test(value)
        ? pass()
        : fail(`${field} contains unsupported special characters`);
    }

    if (name === "confirmed") {
      return value === data[`${field}_confirmation`]
        ? pass()
        : fail(`${field} confirmation does not match`);
    }

    if (name === "unique") {
      if (!context.unique) {
        throw new Error("unique rule requires a unique callback");
      }

      const [table, column = field] = parameters;
      const exists = await context.unique({
        table,
        column,
        value,
        excludeValue: context.excludeValue
      });

      return exists
        ? fail(`${field} already exists`)
        : pass();
    }

    throw new Error(`Unknown validation rule: ${name}`);
  }
}

module.exports = Validator;
