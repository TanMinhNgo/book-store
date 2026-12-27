import { z } from "zod";

export enum Role {
  CUSTOMER = "CUSTOMER",
  SALE = "SALE",
  MANAGER = "MANAGER",
  ADMIN = "ADMIN",
}

export enum OrderStatus {
  PENDING = "PENDING",
  CONFIRMED = "CONFIRMED",
  SHIPPED = "SHIPPED",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED",
}

export enum PaymentStatus {
  UNPAID = "UNPAID",
  PENDING = "PENDING",
  PAID = "PAID",
  FAILED = "FAILED",
  REFUNDED = "REFUNDED",
}

export const roleSchema = z.nativeEnum(Role);
export const orderStatusSchema = z.nativeEnum(OrderStatus);
export const paymentStatusSchema = z.nativeEnum(PaymentStatus);
export const healthSchema = z.object({ status: z.literal("ok") });
export type HealthResponse = z.infer<typeof healthSchema>;

export const readingLevelSchema = z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]);
const ids = z.array(z.string().trim().min(1)).min(1);
const price = z.number().int().nonnegative().max(2147483647);

export const surveyOptionCriteriaSchema = z.object({
  categoryIds: ids.optional(),
  tagIds: ids.optional(),
  priceMin: price.optional(),
  priceMax: price.optional(),
  readingLevel: readingLevelSchema.optional(),
  language: z.string().trim().min(1).optional(),
}).strict()
  .refine(value => Object.values(value).some(item => item !== undefined), "Missing criteria")
  .refine(({ priceMin, priceMax }) =>
    priceMin === undefined || priceMax === undefined || priceMin <= priceMax,
  "Invalid price range");

export type SurveyOptionCriteria = z.infer<typeof surveyOptionCriteriaSchema>;

/** Error body returned by the API: `{ error: { code, message, details } }`. */
export const apiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.unknown().optional(),
  }),
});
export type ApiErrorBody = z.infer<typeof apiErrorSchema>;
