import { z } from "zod";

// Accept a valid calendar date in YYYY-MM-DD format.
const reportDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must use YYYY-MM-DD format")
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);

    return (
      !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
    );
  }, "Please provide a valid date");

export const salesReportQueryValidationSchema = z
  .object({
    startDate: reportDateSchema,
    endDate: reportDateSchema,
  })
  .strict()
  .superRefine((value, context) => {
    const startTime = new Date(`${value.startDate}T00:00:00.000Z`).getTime();

    const endTime = new Date(`${value.endDate}T00:00:00.000Z`).getTime();

    if (endTime < startTime) {
      context.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "End date must be after or equal to start date",
      });

      return;
    }

    const totalDays = (endTime - startTime) / 86_400_000 + 1;

    if (totalDays > 366) {
      context.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "Report date range cannot exceed 366 days",
      });
    }
  });
