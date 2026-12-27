import express from "express";
import request from "supertest";
import { expect, it } from "vitest";
import { z } from "zod";
import { roleSchema, Role } from "@app/shared";
import { createApp, errorHandler, validateBody } from "../src/app.js";
import { loadConfig } from "../src/config.js";

const origin = "http://localhost:5173";
const app = createApp(origin);

it("returns health and permits the configured origin", async () => {
  await request(app).get("/api/health").set("Origin", origin)
    .expect("Access-Control-Allow-Origin", origin).expect(200, { status: "ok" });
});

it("does not grant CORS to other origins", async () => {
  const response = await request(app).get("/api/health").set("Origin", "https://example.org");
  expect(response.headers["access-control-allow-origin"]).toBeUndefined();
});

it("reports missing or invalid configuration before listening", () => {
  expect(() => loadConfig({})).toThrow(/PORT.*CORS_ORIGIN/);
  expect(() => loadConfig({ PORT: "65536", CORS_ORIGIN: origin })).toThrow(/PORT/);
  expect(() => loadConfig({ PORT: "3000", CORS_ORIGIN: "*" })).toThrow(/CORS_ORIGIN/);
  expect(loadConfig({ PORT: "3000", CORS_ORIGIN: origin }).PORT).toBe(3000);
});

it("formats parser and routing errors consistently", async () => {
  await request(app).post("/missing").type("json").send("{").expect(400, {
    error: { code: "INVALID_JSON", message: "Malformed JSON", details: null },
  });
  await request(app).get("/missing").expect(404, {
    error: { code: "NOT_FOUND", message: "Route not found", details: null },
  });
});

it("passes only parsed fields and rejects invalid roles", async () => {
  const fixture = express();
  fixture.use(express.json());
  fixture.post("/", validateBody(z.object({ role: roleSchema })), (req, res) => {
    res.json(req.body);
  });
  fixture.use(errorHandler);
  await request(fixture).post("/").send({ role: Role.SALE, extra: true }).expect(200, { role: "SALE" });
  const response = await request(fixture).post("/").send({ role: "unknown" }).expect(400);
  expect(response.body.error).toMatchObject({
    code: "INVALID_BODY", message: "Invalid request body",
    details: { fieldErrors: { role: expect.any(Array) } },
  });
});
