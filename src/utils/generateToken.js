const jwt = require("jsonwebtoken");
const config = require("../config/config");

const generateJwtToken = (id) => {
  return jwt.sign({ id }, config.JWT_TOKEN, {
    expiresIn: config.JWT_EXPIRES_IN,
  });
};

module.exports = generateJwtToken;
