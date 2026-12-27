import { z } from "zod";

const environment = z.object({
  PORT: z.string().regex(/^\d+$/, "Expected a numeric port")
    .transform(Number).pipe(z.number().int().min(1).max(65535)),
  CORS_ORIGIN: z.string().refine(value => {
    try {
      const url = new URL(value);
      return ["http:", "https:"].includes(url.protocol) && url.origin === value;
    } catch {
      return false;
    }
  }, "Expected an HTTP(S) origin such as http://localhost:5173"),
});

export function loadConfig(env: NodeJS.ProcessEnv = process.env) {
  const result = environment.safeParse(env);
  if (!result.success) {
    const errors = result.error.issues.map(i => i.path.join(".") + ": " + i.message);
    throw new Error("Invalid environment variables: " + errors.join(", "));
  }
  return result.data;
}
