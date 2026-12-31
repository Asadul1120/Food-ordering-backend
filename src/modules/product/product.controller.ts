import type { RequestHandler } from "express";
import { catchAsync } from "../../utils/catchAsync.ts";
import apiResponse from "../../utils/apiResponse.ts";
import { productService } from "./product.service.ts";
import { AppError } from "../../utils/AppError.ts";
import {
  productCategoryQueryValidationSchema,
  productQueryValidationSchema,
} from "./product.validation.ts";
import { UserRole } from "../../generated/prisma/enums.ts";

const CreateProduct: RequestHandler = catchAsync(async (req, res) => {
  if (
    req.user?.role === UserRole.SUPERVISOR &&
    (req.body.isSliding || req.body.isTodaysAvailable)
  ) {
    throw new AppError(403, "Only admins can set homepage promotions");
  }
  const product = await productService.CreateProduct(req.body, req.file);

  apiResponse(res, {
    statusCode: 201,
    success: true,
    message: "Product created successfully",
    data: product,
  });
});

const GetAllProducts: RequestHandler = catchAsync(async (req, res) => {
  const result = productQueryValidationSchema.safeParse(req.query);

  if (!result.success) {
    throw new AppError(
      400,
      result.error.issues[0]?.message ?? "Invalid query parameters",
    );
  }

  const products = await productService.GetAllProducts(result.data);

  apiResponse(res, {
    statusCode: 200,
    success: true,
    message: "Products retrieved successfully",
    data: products,
  });
});

const GetAdminProducts: RequestHandler = catchAsync(async (req, res) => {
  const result = productQueryValidationSchema.safeParse(req.query);

  if (!result.success) {
    throw new AppError(
      400,
      result.error.issues[0]?.message ?? "Invalid query parameters",
    );
  }

  const products = await productService.GetAdminProducts(result.data);

  apiResponse(res, {
    statusCode: 200,
    success: true,
    message: "Admin products retrieved successfully",
    data: products,
  });
});

const GetProductById: RequestHandler = catchAsync(async (req, res) => {
  const { id } = req.params;

  const product = await productService.GetProductById(id as string);

  apiResponse(res, {
    statusCode: 200,
    success: true,
    message: "Product retrieved successfully",
    data: product,
  });
});

const GetFeaturedProducts: RequestHandler = catchAsync(async (_req, res) => {
  const products = await productService.GetFeaturedProducts();

  apiResponse(res, {
    statusCode: 200,
    success: true,
    message: "Featured products retrieved successfully",
    data: products,
  });
});

// Get Today's Available Products
const GetTodaysAvailableProducts: RequestHandler = catchAsync(
  async (_req, res) => {
    const products = await productService.GetTodaysAvailableProducts();

    apiResponse(res, {
      statusCode: 200,
      success: true,
      message: "Today's available products retrieved successfully",
      data: products,
    });
  },
);

// Get Sliding Products
const GetSlidingProducts: RequestHandler = catchAsync(async (_req, res) => {
  const products = await productService.GetSlidingProducts();

  apiResponse(res, {
    statusCode: 200,
    success: true,
    message: "Sliding products retrieved successfully",
    data: products,
  });
});

const GetProductsByCategory: RequestHandler = catchAsync(async (req, res) => {
  const { categoryId } = req.params;

  const result = productCategoryQueryValidationSchema.safeParse(req.query);

  if (!result.success) {
    throw new AppError(
      400,
      result.error.issues[0]?.message ?? "Invalid query parameters",
    );
  }

  const products = await productService.GetProductsByCategory(
    categoryId as string,
    result.data,
  );

  apiResponse(res, {
    statusCode: 200,
    success: true,
    message: "Category products retrieved successfully",
    data: products,
  });
});

const UpdateProduct: RequestHandler = catchAsync(async (req, res) => {
  const { id } = req.params;

  const product = await productService.UpdateProduct(
    id as string,
    req.body,
    req.file,
  );

  apiResponse(res, {
    statusCode: 200,
    success: true,
    message: "Product updated successfully",
    data: product,
  });
});

const UpdateProductAvailability: RequestHandler = catchAsync(
  async (req, res) => {
    const { id } = req.params;

    const product = await productService.UpdateProductAvailability(
      id as string,
      req.body,
    );

    apiResponse(res, {
      statusCode: 200,
      success: true,
      message: "Product availability updated successfully",
      data: product,
    });
  },
);

const UpdateProductFeatured: RequestHandler = catchAsync(async (req, res) => {
  const { id } = req.params;

  const product = await productService.UpdateProductFeatured(
    id as string,
    req.body,
  );

  apiResponse(res, {
    statusCode: 200,
    success: true,
    message: "Product featured status updated successfully",
    data: product,
  });
});

// Update Today's Available Status
const UpdateProductTodaysAvailable: RequestHandler = catchAsync(
  async (req, res) => {
    const product = await productService.UpdateProductTodaysAvailable(
      req.params.id as string,
      req.body,
    );

    apiResponse(res, {
      statusCode: 200,
      success: true,
      message: "Today's available status updated successfully",
      data: product,
    });
  },
);

// Update Sliding Status
const UpdateProductSliding: RequestHandler = catchAsync(async (req, res) => {
  const product = await productService.UpdateProductSliding(
    req.params.id as string,
    req.body,
  );

  apiResponse(res, {
    statusCode: 200,
    success: true,
    message: "Sliding status updated successfully",
    data: product,
  });
});

const DeleteProduct: RequestHandler = catchAsync(async (req, res) => {
  const { id } = req.params;

  const product = await productService.DeleteProduct(id as string);

  apiResponse(res, {
    statusCode: 200,
    success: true,
    message: "Product deleted successfully",
    data: product,
  });
});

export const productController = {
  CreateProduct,
  GetAllProducts,
  GetAdminProducts,
  GetProductById,
  GetFeaturedProducts,
  GetTodaysAvailableProducts,
  GetSlidingProducts,
  GetProductsByCategory,
  UpdateProduct,
  UpdateProductAvailability,
  UpdateProductFeatured,
  UpdateProductTodaysAvailable,
  UpdateProductSliding,
  DeleteProduct,
};
