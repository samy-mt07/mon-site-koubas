const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const validateUser = require("../middlewares/validateUser");
const passport = require("../config/passport");
const { register, login, logout, verifyEmail, resendCode, googleCallback } = authController;
const { loginLimiter, registerLimiter, codeLimiter } = require("../middlewares/rateLimit");



// POST /auth/register
router.post("/register", registerLimiter ,validateUser, register);

// POST /auth/login
router.post("/login", loginLimiter , login);

// POST /auth/logout
router.post("/logout", logout);

// POST /auth/verify-email
router.post("/verify-email", codeLimiter,verifyEmail);

// POST /auth/resend-code
router.post("/resend-code",codeLimiter ,resendCode);

// GET /auth/google
router.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"], session: false })
);

// GET /auth/google/callback
router.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: `${process.env.FRONTEND_URL}/?googleAuthError=1`,
  }),
  googleCallback
);

module.exports = router;
