import type { RequestHandler } from "express";

import { catchAsync } from "../../utils/catchAsync.ts";
import apiResponse from "../../utils/apiResponse.ts";
import { AppError } from "../../utils/AppError.ts";

import { reportService } from "./report.service.ts";

import { salesReportQueryValidationSchema } from "./report.validation.ts";

// Get sales and order reports.
const GetSalesReport: RequestHandler = catchAsync(async (req, res) => {
  const result = salesReportQueryValidationSchema.safeParse(req.query);

  if (!result.success) {
    throw new AppError(
      400,
      result.error.issues[0]?.message ?? "Invalid report date range",
    );
  }

  const report = await reportService.GetSalesReport(result.data);

  apiResponse(res, {
    statusCode: 200,
    success: true,
    message: "Sales report retrieved successfully",
    data: report,
  });
});

export const reportController = {
  GetSalesReport,
};
