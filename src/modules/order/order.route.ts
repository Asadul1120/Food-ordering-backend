// import { Router } from "express";
// import { orderController } from "./order.controller.ts";
// import { OptionalAuth } from "../../middleware/OptionalAuth.ts";
// import {
//   createOrderValidationSchema,
//   updateOrderStatusValidationSchema,
// } from "./order.validation.ts";
// import { validateRequest } from "../../middleware/validateRequest.ts";
// import { UserRole } from "../../generated/prisma/enums.ts";
// import Auth from "../../middleware/Auth.ts";

// const router = Router();

// router.post(
//   "/",
//   OptionalAuth,
//   validateRequest(createOrderValidationSchema),
//   orderController.CreateOrder,
// );

// router.get(
//   "/",
//   Auth(UserRole.ADMIN, UserRole.STAFF),
//   orderController.GetAllOrders,
// );

// router.get("/my-orders", Auth(UserRole.CUSTOMER), orderController.GetMyOrders);
// router.get("/track/:orderNumber", orderController.GetOrderTracking);

// router.patch(
//   "/:id/status",
//   Auth(UserRole.ADMIN, UserRole.STAFF),
//   validateRequest(updateOrderStatusValidationSchema),
//   orderController.UpdateOrderStatus,
// );
// router.patch(
//   "/:id/cancel",
//   Auth(UserRole.ADMIN, UserRole.CUSTOMER),
//   orderController.CancelOrder,
// );

// router.get(
//   "/:id",
//   Auth(UserRole.ADMIN, UserRole.STAFF),
//   orderController.GetOrderById,
// );

// export const orderRoutes = router;

import { Router } from "express";

import { orderController } from "./order.controller.ts";

import { OptionalAuth } from "../../middleware/OptionalAuth.ts";

import {
  createOrderValidationSchema,
  updateOrderStatusValidationSchema,
} from "./order.validation.ts";

import { validateRequest } from "../../middleware/validateRequest.ts";

import { UserRole } from "../../generated/prisma/enums.ts";

import Auth from "../../middleware/Auth.ts";

const router = Router();

// Create order - Customer & Guest
router.post(
  "/",
  OptionalAuth,
  validateRequest(createOrderValidationSchema),
  orderController.CreateOrder,
);

// Get all orders - Admin & Staff & supervisor
router.get(
  "/",
  Auth(UserRole.ADMIN, UserRole.STAFF, UserRole.SUPERVISOR),
  orderController.GetAllOrders,
);

// Get my orders - Customer
router.get("/my-orders", Auth(UserRole.CUSTOMER), orderController.GetMyOrders);

// Get my order details - Customer
router.get(
  "/my-orders/:id",
  Auth(UserRole.CUSTOMER),
  orderController.GetMyOrderById,
);

// Public order tracking
router.get("/track/:orderNumber", orderController.GetOrderTracking);

// Update order status - Admin & Staff & supervisor
router.patch(
  "/:id/status",
  Auth(UserRole.ADMIN, UserRole.STAFF, UserRole.SUPERVISOR),
  validateRequest(updateOrderStatusValidationSchema),
  orderController.UpdateOrderStatus,
);

// Cancel order - Admin & Customer
router.patch(
  "/:id/cancel",
  Auth(UserRole.ADMIN, UserRole.CUSTOMER),
  orderController.CancelOrder,
);

// Get order details - Admin & Staff & Supervisor
router.get(
  "/:id",
  Auth(UserRole.ADMIN, UserRole.STAFF, UserRole.SUPERVISOR),
  orderController.GetOrderById,
);

// Delete order - Admin & Staff
router.delete(
  "/:id",
  Auth(UserRole.ADMIN, UserRole.STAFF),
  orderController.DeleteOrder,
);

export const orderRoutes = router;
