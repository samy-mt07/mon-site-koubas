// src/middlewares/rateLimit.js
const { rateLimit } = require("express-rate-limit");

function limiter(windowMinutes, limit, message, extra = {}) {
  return rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: message },
    ...extra,
  });
}

const loginLimiter = limiter(
  15,
  10,
  "Trop de tentatives de connexion. Réessayez dans quelques minutes.",
  { skipSuccessfulRequests: true }
);

const registerLimiter = limiter(
  60,
  5,
  "Trop de créations de compte depuis cette adresse. Réessayez plus tard."
);
const codeLimiter = limiter(
  15,
  5,
  "Trop de tentatives. Réessayez dans quelques minutes."
);

module.exports = { loginLimiter, registerLimiter, codeLimiter };