const authService = require("./auth.service");

async function register(req, res, next) {
  try {
    const result = await authService.registerUser(req.body);

    return res.status(201).json({
      message: "Registration successful",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const result = await authService.loginUser(req.body);

    return res.status(200).json({
      message: "Login successful",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function refresh(req, res, next) {
  try {
    const result = await authService.refreshAccessToken(req.body);

    return res.status(200).json({
      message: "Access token refreshed",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function logout(req, res, next) {
  try {
    const result = await authService.logoutUser(req.body);

    return res.status(200).json({
      message: "Logout successful",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  register,
  login,
  refresh,
  logout,
};