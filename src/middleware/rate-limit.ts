
import rateLimit from "express-rate-limit";

// ========================================
// Authentication Rate Limiter
// ========================================

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: 7,

  standardHeaders: true,

  legacyHeaders: false,

  message: {
    success: false,
    message:
      "Too many requests. Please try again after 15 minutes.",
  },
});

// ========================================
// Registration Rate Limiter
// ========================================

export const registerRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: 5,

  standardHeaders: true,

  legacyHeaders: false,

  message: {
    success: false,
    message:
      "Too many registration attempts. Please try again later.",
  },
});

// ========================================
// OTP Rate Limiter
// ========================================

export const otpRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: 5,

  standardHeaders: true,

  legacyHeaders: false,

  message: {
    success: false,
    message:
      "Too many OTP requests. Please try again later.",
  },
});

// ========================================
// Password Reset Rate Limiter
// ========================================

export const passwordResetRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: 5,

  standardHeaders: true,

  legacyHeaders: false,

  message: {
    success: false,
    message:
      "Too many password reset attempts. Please try again later.",
  },
});
