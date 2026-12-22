import { z } from "zod";

export const createCategoryValidationSchema = z
  .object({
    section: z.enum(["MENU", "KITCHEN_STORE"]).optional(),
    name: z
      .string()
      .trim()
      .min(2, "Category name must be at least 2 characters")
      .max(80, "Category name cannot exceed 80 characters")
      .refine(
        (name) => name.toLowerCase() !== "kitchen store",
        "Kitchen Store is a page. Choose a category name.",
      ),

    slug: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Invalid category slug")
      .optional(),

    description: z
      .string()
      .trim()
      .max(500, "Description cannot exceed 500 characters")
      .optional(),
  })
  .strict();

export const updateCategoryValidationSchema = z
  .object({
    section: z.enum(["MENU", "KITCHEN_STORE"]).optional(),
    name: z
      .string()
      .trim()
      .min(2, "Category name must be at least 2 characters")
      .max(80, "Category name cannot exceed 80 characters")
      .refine(
        (name) => name.toLowerCase() !== "kitchen store",
        "Kitchen Store is a page. Choose a category name.",
      )
      .optional(),

    slug: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Invalid category slug")
      .optional(),

    description: z
      .string()
      .trim()
      .max(500, "Description cannot exceed 500 characters")
      .nullable()
      .optional(),

    isActive: z.boolean().optional(),
  })
  .strict();
