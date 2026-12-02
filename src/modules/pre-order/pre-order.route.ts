
import { Router } from "express";

import { preOrderController } from "./pre-order.controller.ts";

import Auth from "../../middleware/Auth.ts";
import { OptionalAuth } from "../../middleware/OptionalAuth.ts";

import { UserRole } from "../../generated/prisma/enums.ts";

import { validateRequest } from "../../middleware/validateRequest.ts";

import {
  createPreOrderEventValidationSchema,
  updatePreOrderEventValidationSchema,
  updatePreOrderEventStatusValidationSchema,
  createPreOrderReservationValidationSchema,
} from "./pre-order.validation.ts";

const router = Router();

// Admin - Create Event
router.post(
  "/",
  Auth(UserRole.ADMIN),
  validateRequest(createPreOrderEventValidationSchema),
  preOrderController.CreatePreOrderEvent,
);

// Admin - Get All Events
// This route must be before /:id
router.get(
  "/admin",
  Auth(UserRole.ADMIN),
  preOrderController.GetAdminPreOrderEvents,
);

// Customer - Get My Reservations
router.get(
  "/my-reservations",
  Auth(UserRole.CUSTOMER),
  preOrderController.GetMyReservations,
);

// Admin & Staff - Get Event Reservations
router.get(
  "/:id/reservations",
  Auth(UserRole.ADMIN, UserRole.STAFF),
  preOrderController.GetEventReservations,
);

// Customer & Guest - Create Reservation
router.post(
  "/:id/reserve",
  OptionalAuth,
  validateRequest(createPreOrderReservationValidationSchema),
  preOrderController.CreatePreOrderReservation,
);

// Public - Get All Active Events
router.get(
  "/",
  preOrderController.GetAllPreOrderEvents,
);

// Public - Get Event Details
router.get(
  "/:id",
  preOrderController.GetPreOrderEventById,
);

// Admin - Update Event
router.patch(
  "/:id",
  Auth(UserRole.ADMIN),
  validateRequest(updatePreOrderEventValidationSchema),
  preOrderController.UpdatePreOrderEvent,
);

// Admin - Update Event Status
router.patch(
  "/:id/status",
  Auth(UserRole.ADMIN),
  validateRequest(updatePreOrderEventStatusValidationSchema),
  preOrderController.UpdatePreOrderEventStatus,
);

// Admin - Delete Event
router.delete(
  "/:id",
  Auth(UserRole.ADMIN),
  preOrderController.DeletePreOrderEvent,
);

export const preOrderRoutes = router;
