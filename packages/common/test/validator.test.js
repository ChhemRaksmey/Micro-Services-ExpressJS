const assert = require("node:assert/strict");
const test = require("node:test");
const Validator = require("../src/validator");

test("validator applies declarative rules and custom messages", async () => {
  const result = await Validator.validate(
    {
      name: "",
      email: "invalid",
      password: "short"
    },
    {
      name: "required|max:255",
      email: "required|email|unique:users,email",
      password: "required|min:8|confirmed"
    },
    {
      name: ["name is mandatory", "name max length 255 characters"],
      email: [
        "email is mandatory",
        "email is not a valid email",
        "email already exists"
      ],
      password: [
        "password is mandatory",
        "password min length is 8 characters",
        "password confirmation does not match"
      ]
    },
    {
      unique: async () => true
    }
  );

  assert.equal(result.valid, false);
  assert.deepEqual(result.errors.map((error) => error.message), [
    "name is mandatory",
    "email is not a valid email",
    "email already exists",
    "password min length is 8 characters",
    "password confirmation does not match"
  ]);
});

test("validator supports nullable, decimal, date and special characters", async () => {
  const result = await Validator.validate(
    {
      description: null,
      amount: 12.5,
      createdAt: "2026-12-11",
      code: "USER_1"
    },
    {
      description: "nullable|text",
      amount: "required|decimal",
      createdAt: "required|date",
      code: "required|no_special_characters"
    }
  );

  assert.deepEqual(result, { valid: true, errors: [] });
});
