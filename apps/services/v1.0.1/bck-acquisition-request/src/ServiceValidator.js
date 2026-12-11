const { Validator } = require("@app/common");

class ServiceValidator {
  constructor(BckAcquisitionRequestRepository) {
    this.BckAcquisitionRequestRepository = BckAcquisitionRequestRepository;
  }

  validateCreate = async (req, res, next) => {
    const result = await Validator.validate(
      req.body.body,
      {
        // id_acquisition: "required|text|no_special_characters|unique:bck_acquisition,id_acquisition"
      },
      {
        // id_acquisition: [
        //   "id_acquisition is mandatory",
        //   "id_acquisition must be text",
        //   "id_acquisition contains unsupported special characters",
        //   "id_acquisition already exists"
        // ]
      },
      {
        // unique: ({ value, excludeValue }) =>
        //   this.BckAcquisitionRequestRepository.exists(
        //     value,
        //     excludeValue
        //   )
      }
    );

    return this.sendResult(result, res, next);
  };

  validateUpdate = async (req, res, next) => {
    const rules = {};
    const messages = {};

    // if (Object.hasOwn(req.body, "fullName")) {
    //   rules.fullName = "required|text|max:100";
    //   messages.fullName = [
    //     "fullName is mandatory",
    //     "fullName must be text",
    //     "fullName max length is 100 characters"
    //   ];
    // }

    const result = await Validator.validate(req.body, rules, messages, {
      excludeValue: req.params.id,
      unique: ({ value, excludeValue }) =>
        this.BckAcquisitionRequestRepository.existsByCurrencyCode(
          value,
          excludeValue
        )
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
