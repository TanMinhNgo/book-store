import cors from "cors";
import express, { type ErrorRequestHandler, type RequestHandler } from "express";
import type { ZodTypeAny } from "zod";
import type { HealthResponse } from "@app/shared";

class HttpError extends Error {
  constructor(readonly status: number, readonly code: string, message: string,
    readonly details: unknown = null) {
    super(message);
  }
}

export function validateBody(schema: ZodTypeAny): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return next(new HttpError(400, "INVALID_BODY", "Invalid request body", result.error.flatten()));
    }
    req.body = result.data;
    next();
  };
}

function normalizeError(error: unknown): HttpError {
  if (error instanceof HttpError) return error;
  if (error instanceof Error && "type" in error) {
    switch (error.type) {
      case "entity.parse.failed": return new HttpError(400, "INVALID_JSON", "Malformed JSON");
      case "entity.too.large": return new HttpError(413, "BODY_TOO_LARGE", "Request body too large");
      case "charset.unsupported":
      case "encoding.unsupported": return new HttpError(415, "UNSUPPORTED_ENCODING", "Unsupported encoding");
    }
  }
  console.error("Unhandled request error", error);
  return new HttpError(500, "INTERNAL_ERROR", "Internal server error");
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) return next(err);
  const { status, code, message, details } = normalizeError(err);
  res.status(status).json({ error: { code, message, details } });
};

export function createApp(origin: string) {
  const app = express();
  app.disable("x-powered-by");
  app.use((req, res, next) => {
    const start = Date.now();
    res.once("finish", () => console.info({
      method: req.method, path: req.path, status: res.statusCode, durationMs: Date.now() - start,
    }));
    next();
  });
  app.use(cors({ origin: [origin] }));
  app.use(express.json({ limit: "100kb" }));
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" } satisfies HealthResponse);
  });
  app.use((_req, _res, next) => next(new HttpError(404, "NOT_FOUND", "Route not found")));
  app.use(errorHandler);
  return app;
}
