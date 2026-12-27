import { expect, it } from "vitest";
import { Role, OrderStatus, PaymentStatus, healthSchema } from "../src/contracts.js";

it("loads API contracts in the web workspace", () => {
  expect([Role.CUSTOMER, OrderStatus.CONFIRMED, PaymentStatus.PAID])
    .toEqual(["CUSTOMER", "CONFIRMED", "PAID"]);
  expect(healthSchema.parse({ status: "ok" })).toEqual({ status: "ok" });
});
