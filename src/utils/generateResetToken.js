const crypto = require("crypto");

const generateResetToken = () => {
    // Token sent to user
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Hashed token stored in database
    const hashedToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");

    // Token expires in 15 minutes
    const expires = Date.now() + 15 * 60 * 1000;

    return {
        resetToken,
        hashedToken,
        expires,
    };
};

module.exports = generateResetToken;