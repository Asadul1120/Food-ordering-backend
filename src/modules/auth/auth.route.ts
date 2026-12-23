import { Router } from "express";
import { validateRequest } from "../../middleware/validateRequest.ts";
import { authController } from "./auth.controller.ts";
import {
  forgotPasswordValidationSchema,
  loginValidationSchema,
  registerValidationSchema,
  resetPasswordValidationSchema,
  verifyOtpValidationSchema,
} from "./auth.validation.ts";
import Auth from "../../middleware/Auth.ts";
import {
  authRateLimiter,
  registerRateLimiter,
  otpRateLimiter,
  passwordResetRateLimiter,
} from "../../middleware/rate-limit.ts";

const router = Router();

router.post(
  "/register",
  registerRateLimiter,
  validateRequest(registerValidationSchema),
  authController.Register,
);

router.post(
  "/login",
  authRateLimiter,
  validateRequest(loginValidationSchema),
  authController.Login,
);

router.post(
  "/verify-login-otp",
  otpRateLimiter,
  validateRequest(verifyOtpValidationSchema),
  authController.verifyLoginOtp,
);

// Request Password Reset OTP
router.post(
  "/forgot-password",
  passwordResetRateLimiter,
  validateRequest(forgotPasswordValidationSchema),
  authController.ForgotPassword,
);

// Reset Password
router.post(
  "/reset-password",
  passwordResetRateLimiter,
  validateRequest(resetPasswordValidationSchema),
  authController.ResetPassword,
);

router.get("/me", Auth(), authController.getMe);

router.post("/logout", authController.Logout);

router.post("/refresh-token", authController.refreshToken);

export const authRoutes = router;
