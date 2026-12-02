
import { z } from "zod";

import {
  PreOrderEventStatus,
} from "../../generated/prisma/enums.ts";

// Create Event Validation
export const createPreOrderEventValidationSchema = z
  .object({
    productId: z.string().min(1, "Product is required"),

    title: z
      .string()
      .trim()
      .min(2, "Title must be at least 2 characters")
      .max(120),

    description: z
      .string()
      .trim()
      .max(1000)
      .optional(),

    price: z.preprocess(
      (value) => String(value ?? "").trim(),
      z
        .string()
        .regex(/^\d+(\.\d{1,2})?$/, "Invalid price")
        .refine(
          (value) => Number(value) > 0,
          "Price must be greater than 0",
        ),
    ),

    servesCount: z
      .number()
      .int()
      .min(1)
      .max(100),

    includedItems: z
      .array(z.string().trim().min(1).max(100))
      .min(1)
      .max(20),

    bookingOpensAt: z.coerce.date(),

    bookingClosesAt: z.coerce.date(),

    cookingDate: z.coerce.date(),

    maxQuantity: z
      .number()
      .int()
      .min(1)
      .max(10000),
  })
  .strict();

// Update Event Validation
export const updatePreOrderEventValidationSchema =
  createPreOrderEventValidationSchema
    .partial()
    .strict();

// Update Event Status
export const updatePreOrderEventStatusValidationSchema = z
  .object({
    status: z.nativeEnum(PreOrderEventStatus),
  })
  .strict();

// Create Reservation Validation
export const createPreOrderReservationValidationSchema = z
  .object({
    customerName: z
      .string()
      .trim()
      .min(2)
      .max(80),

    customerPhone: z
      .string()
      .trim()
      .regex(/^\+?[0-9]{8,15}$/),

    deliveryAddress: z
      .string()
      .trim()
      .min(8)
      .max(500),

    quantity: z
      .number()
      .int()
      .min(1)
      .max(99),

    orderNote: z
      .string()
      .trim()
      .max(500)
      .optional(),

    paymentMethod: z.enum([
      "CASH_ON_DELIVERY",
      "BKASH",
    ]),
  })
  .strict();
