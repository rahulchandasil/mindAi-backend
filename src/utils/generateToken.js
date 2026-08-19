const jwt = require("jsonwebtoken");
const config = require("../config/config");

const generateJwtToken = (id) => {
    return jwt.sign(
        { id },
        config.JWT_TOKEN,
        {
            expiresIn: "7d",
        }
    );
};

module.exports = generateJwtToken;