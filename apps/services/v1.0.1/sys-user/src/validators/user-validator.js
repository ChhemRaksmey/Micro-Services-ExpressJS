const { Validator } = require("@app/common");

class UserValidator {
  constructor(userRepository) {
    this.userRepository = userRepository;
  }

  validateCreate = async (req, res, next) => {
    const result = await Validator.validate(
      req.body,
      {
        signonName: "required|text|max:50|no_special_characters|unique:sys_user,signon_name",
        fullName: "required|text|max:50",
        password: "required|text|min:8|max:255"
      },
      {
        signonName: [
          "signonName is mandatory",
          "signonName must be text",
          "signonName max length is 50 characters",
          "signonName contains unsupported special characters",
          "signonName already exists"
        ],
        fullName: [
          "fullName is mandatory",
          "fullName must be text",
          "fullName max length is 50 characters"
        ],
        password: [
          "password is mandatory",
          "password must be text",
          "password min length is 8 characters",
          "password max length is 255 characters"
        ]
      },
      {
        unique: ({ value, excludeValue }) =>
          this.userRepository.existsBySignonName(value, excludeValue)
      }
    );

    return this.sendResult(result, res, next);
  };

  validateUpdate = async (req, res, next) => {
    const rules = {};
    const messages = {};

    if (Object.hasOwn(req.body, "signonName")) {
      rules.signonName = "required|text|max:50|no_special_characters|unique:sys_user,signon_name";
      messages.signonName = [
        "signonName is mandatory",
        "signonName must be text",
        "signonName max length is 50 characters",
        "signonName contains unsupported special characters",
        "signonName already exists"
      ];
    }

    if (Object.hasOwn(req.body, "fullName")) {
      rules.fullName = "required|text|max:50";
      messages.fullName = [
        "fullName is mandatory",
        "fullName must be text",
        "fullName max length is 50 characters"
      ];
    }

    if (Object.hasOwn(req.body, "password")) {
      rules.password = "required|text|min:8|max:255";
      messages.password = [
        "password is mandatory",
        "password must be text",
        "password min length is 8 characters",
        "password max length is 255 characters"
      ];
    }

    const result = await Validator.validate(req.body, rules, messages, {
      excludeValue: req.params.id,
      unique: ({ value, excludeValue }) =>
        this.userRepository.existsBySignonName(value, excludeValue)
    });

    return this.sendResult(result, res, next);
  };

  sendResult(result, res, next) {
    if (!result.valid) {
      return res.status(400).json({
        error: "Validation failed",
        errors: result.errors
      });
    }

    return next();
  }
}

module.exports = UserValidator;
