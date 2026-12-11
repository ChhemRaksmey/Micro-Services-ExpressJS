const { Validator } = require("@app/common");

class ServiceValidator {

  constructor(sysBranchRepository) {
    this.sysBranchRepository = sysBranchRepository;
  }

  validateCreate = async (req, res, next) => {
    const result = await Validator.validate(
      req.body,
      {
        shortName: "required|text|max:50|no_special_characters|unique:sys_branch,short_name",
        fullName: "required|text|max:50"
      },
      {
        shortName: [
          "shortName is mandatory",
          "shortName must be text",
          "shortName max length is 50 characters",
          "shortName contains unsupported special characters",
          "shortName already exists"
        ],
        fullName: [
          "fullName is mandatory",
          "fullName must be text",
          "fullName max length is 50 characters"
        ],
      },
      {
        unique: ({ value, excludeValue }) =>
          this.sysBranchRepository.existsByShortName(value, excludeValue)
      }
    );

    return this.sendResult(result, res, next);
  };

  validateUpdate = async (req, res, next) => {
    const rules = {};
    const messages = {};

    if (Object.hasOwn(req.body, "shortName")) {
      rules.shortName = "required|text|max:50|no_special_characters|unique:sys_branch,short_name";
      messages.shortName = [
        "shortName is mandatory",
        "shortName must be text",
        "shortName max length is 50 characters",
        "shortName contains unsupported special characters",
        "shortName already exists"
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

    const result = await Validator.validate(req.body, rules, messages, {
      excludeValue: req.params.id,
      unique: ({ value, excludeValue }) =>
        this.sysBranchRepository.existsByShortName(value, excludeValue)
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

module.exports = ServiceValidator;
