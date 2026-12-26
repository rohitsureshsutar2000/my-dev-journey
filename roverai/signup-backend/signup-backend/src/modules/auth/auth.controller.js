const authService = require("./auth.service");
const ApiResponse = require("../../utils/ApiResponse");
exports.checkUsername = async (req, res, next) => {
  try {
    const available = await authService.checkAvailability(
      "username",
      req.body.username,
    );
    res
      .status(200)
      .json(
        new ApiResponse(
          true,
          available ? "Username is available" : "Username is already taken",
          { available },
        ),
      );
  } catch (e) {
    next(e);
  }
};
exports.checkEmail = async (req, res, next) => {
  try {
    const available = await authService.checkAvailability(
      "email",
      req.body.email,
    );
    res
      .status(200)
      .json(
        new ApiResponse(
          true,
          available ? "Email is available" : "Email is already registered",
          { available },
        ),
      );
  } catch (e) {
    next(e);
  }
};
exports.signup = async (req, res, next) => {
  try {
    const data = await authService.signup(req.body);
    res
      .status(201)
      .json(new ApiResponse(true, "Registration successful", data));
  } catch (e) {
    next(e);
  }
};
