import type { RequestHandler } from "express";

import { catchAsync } from "../../utils/catchAsync.ts";
import apiResponse from "../../utils/apiResponse.ts";

import { contentPageService } from "./content-page.service.ts";

// Public page.
const GetPublicPage: RequestHandler = catchAsync(async (req, res) => {
  const page = await contentPageService.GetPublicPage(
    req.params.slug as string,
  );

  apiResponse(res, {
    statusCode: 200,
    success: true,
    message: "Page retrieved successfully",
    data: page,
  });
});

// Admin page.
const GetAdminPage: RequestHandler = catchAsync(async (req, res) => {
  const page = await contentPageService.GetAdminPage(req.params.slug as string);

  apiResponse(res, {
    statusCode: 200,
    success: true,
    message: "Admin page retrieved successfully",
    data: page,
  });
});

// Update page.
const UpdateContentPage: RequestHandler = catchAsync(async (req, res) => {
  const page = await contentPageService.UpdateContentPage(
    req.params.slug as string,
    req.body,
  );

  apiResponse(res, {
    statusCode: 200,
    success: true,
    message: "Page content saved successfully",
    data: page,
  });
});

export const contentPageController = {
  GetPublicPage,
  GetAdminPage,
  UpdateContentPage,
};
