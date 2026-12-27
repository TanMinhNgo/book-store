import { expect, it } from "vitest";
import { Role, roleSchema, orderStatusSchema, paymentStatusSchema } from "../src/index.js";

it("accepts the four roles and distinguishes order and payment states", () => {
  expect(Object.values(Role)).toEqual(["CUSTOMER", "SALE", "MANAGER", "ADMIN"]);
  for (const role of Object.values(Role)) expect(roleSchema.parse(role)).toBe(role);
  expect(orderStatusSchema.safeParse("PAID").success).toBe(false);
  expect(paymentStatusSchema.safeParse("SHIPPED").success).toBe(false);
});
