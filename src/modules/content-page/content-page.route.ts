import { Router } from "express";

import { UserRole } from "../../generated/prisma/enums.ts";

import Auth from "../../middleware/Auth.ts";
import { validateRequest } from "../../middleware/validateRequest.ts";

import { contentPageController } from "./content-page.controller.ts";

import { updateContentPageSchema } from "./content-page.validation.ts";

const router = Router();

// Admin: Get one page.
router.get(
  "/admin/:slug",
  Auth(UserRole.ADMIN),
  contentPageController.GetAdminPage,
);

// Admin: Update one page.
router.put(
  "/admin/:slug",
  Auth(UserRole.ADMIN),
  validateRequest(updateContentPageSchema),
  contentPageController.UpdateContentPage,
);

// Public: Get published page.
router.get("/:slug", contentPageController.GetPublicPage);

export const contentPageRoutes = router;
