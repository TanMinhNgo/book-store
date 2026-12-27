import { expect, it } from "vitest";
import {
  Role, roleSchema, orderStatusSchema, paymentStatusSchema, apiErrorSchema,
} from "../src/index.js";

it("parses the API error body format", () => {
  const body = { error: { code: "NOT_FOUND", message: "Route not found", details: null } };
  expect(apiErrorSchema.parse(body)).toEqual(body);
  expect(apiErrorSchema.safeParse({ message: "oops" }).success).toBe(false);
});

it("accepts the four roles and distinguishes order and payment states", () => {
  expect(Object.values(Role)).toEqual(["CUSTOMER", "SALE", "MANAGER", "ADMIN"]);
  for (const role of Object.values(Role)) expect(roleSchema.parse(role)).toBe(role);
  expect(orderStatusSchema.safeParse("PAID").success).toBe(false);
  expect(paymentStatusSchema.safeParse("SHIPPED").success).toBe(false);
});
