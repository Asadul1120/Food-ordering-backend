
import { Router } from "express";

import Auth from "../../middleware/Auth.ts";

import {
  UserRole,
} from "../../generated/prisma/enums.ts";

import { reportController } from "./report.controller.ts";

const router = Router();

// Reports are available to Admin only.
router.get(
  "/sales",
  Auth(UserRole.ADMIN),
  reportController.GetSalesReport,
);

export const reportRoutes = router;
