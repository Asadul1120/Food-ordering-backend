import { Router } from "express";
import { productController } from "./product.controller.ts";
import Auth from "../../middleware/Auth.ts";
import { UserRole } from "../../generated/prisma/enums.ts";
import { validateRequest } from "../../middleware/validateRequest.ts";
import {
  createProductValidationSchema,
  updateProductAvailabilityValidationSchema,
  updateProductFeaturedValidationSchema,
  updateProductSlidingValidationSchema,
  updateProductTodaysAvailableValidationSchema,
  updateProductValidationSchema,
} from "./product.validation.ts";
import { uploadProductImage } from "../../middleware/upload.ts";

const router = Router();

router.post(
  "/",
  Auth(UserRole.ADMIN, UserRole.SUPERVISOR),
  uploadProductImage,
  validateRequest(createProductValidationSchema),
  productController.CreateProduct,
);

router.get("/", productController.GetAllProducts);

router.get(
  "/admin",
  Auth(UserRole.ADMIN, UserRole.STAFF, UserRole.SUPERVISOR),
  productController.GetAdminProducts,
);

router.get("/featured", productController.GetFeaturedProducts);

router.get("/todays-available", productController.GetTodaysAvailableProducts);
router.get("/sliding", productController.GetSlidingProducts);

router.get("/category/:categoryId", productController.GetProductsByCategory);

router.patch(
  "/:id",
  Auth(UserRole.ADMIN, UserRole.SUPERVISOR),
  uploadProductImage,
  validateRequest(updateProductValidationSchema),
  productController.UpdateProduct,
);

router.get("/:id", productController.GetProductById);

router.patch(
  "/:id/availability",
  Auth(UserRole.ADMIN, UserRole.STAFF),
  validateRequest(updateProductAvailabilityValidationSchema),
  productController.UpdateProductAvailability,
);

router.patch(
  "/:id/featured",
  Auth(UserRole.ADMIN),
  validateRequest(updateProductFeaturedValidationSchema),
  productController.UpdateProductFeatured,
);

// Update Today's Available Status
router.patch(
  "/:id/today-available",
  Auth(UserRole.ADMIN),
  validateRequest(updateProductTodaysAvailableValidationSchema),
  productController.UpdateProductTodaysAvailable,
);

// Update Sliding Status
router.patch(
  "/:id/sliding",
  Auth(UserRole.ADMIN),
  validateRequest(updateProductSlidingValidationSchema),
  productController.UpdateProductSliding,
);

router.delete("/:id", Auth(UserRole.ADMIN), productController.DeleteProduct);

export const productRoutes = router;
