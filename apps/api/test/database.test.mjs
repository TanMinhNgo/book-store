import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { randomUUID } from "node:crypto";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "pg";
import { compare } from "bcryptjs";
import { expect, test } from "vitest";
import { Role, surveyOptionCriteriaSchema } from "@app/shared";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const requireFromApi = createRequire(import.meta.url);

test("survey options reject invalid filters", () => {
  for (const input of [{}, { tagIds: [1] }, { priceMin: 10, priceMax: 5 },
    { readingLevel: "unknown" }, { language: "" }, { priceMax: -1 }, { typo: true }]) {
    expect(surveyOptionCriteriaSchema.safeParse(input).success).toBe(false);
  }
});

test("PostgreSQL migration matches Prisma and demo seed is repeatable", async () => {
  const name = "be02_" + randomUUID().replaceAll("-", "");
  let url = process.env.TEST_DATABASE_URL || "postgresql://postgres:postgres@127.0.0.1:5432/app_db";
  let server;
  let admin = new Client({ connectionString: url, connectionTimeoutMillis: 3000 });
  let created = false;
  let db;
  try {
    try {
      await admin.connect();
    } catch (error) {
      if (process.env.TEST_DATABASE_URL) throw error;
      const { default: EmbeddedPostgres } = await import("embedded-postgres");
      const port = 20000 + Math.floor(Math.random() * 20000);
      server = new EmbeddedPostgres({
        databaseDir: join(tmpdir(), name), port, user: "postgres", password: name,
        persistent: false,
      });
      await server.initialise();
      await server.start();
      url = `postgresql://postgres:${name}@127.0.0.1:${port}/postgres`;
      admin = new Client({ connectionString: url });
      await admin.connect();
    }
    // Windows can default to WIN1252. template0 allows changing encoding and locale.
    await admin.query(`CREATE DATABASE "${name}" TEMPLATE template0
      ENCODING 'UTF8' LC_COLLATE 'C' LC_CTYPE 'C'`);
    created = true;
    const target = new URL(url);
    target.pathname = "/" + name;
    const run = (...args) => execFileSync(process.execPath, args, {
      cwd: root, env: { ...process.env, DATABASE_URL: target.href }, timeout: 90000,
    });
    const manifest = requireFromApi.resolve("prisma/package.json");
    const prisma = join(dirname(manifest), requireFromApi(manifest).bin.prisma);
    try {
      run(prisma, "migrate", "dev", "--skip-generate", "--skip-seed");
    } catch (error) {
      // Prisma CLI may require a TTY in CI. Still verify the committed SQL and schema.
      if (!String(error.stderr).includes("non-interactive")) throw error;
      run(prisma, "migrate", "deploy");
    }
    const schema = "apps/api/prisma/schema.prisma";
    run(prisma, "migrate", "diff", "--from-schema-datasource", schema,
      "--to-schema-datamodel", schema, "--exit-code");
    run(process.env.npm_execpath, "run", "db:seed");
    run(process.env.npm_execpath, "run", "db:seed");

    const { PrismaClient } = requireFromApi("@prisma/client");
    db = new PrismaClient({ datasourceUrl: target.href });
    const users = await db.user.findMany();
    expect(users.map(u => u.role).sort()).toEqual(Object.values(Role).sort());
    for (const user of users) {
      expect(await compare("BookDemo!2026", user.passwordHash)).toBe(true);
    }
    expect(await db.category.count()).toBe(10);
    expect(await db.tag.findUnique({ where: { name: "Nhập môn" } }))
      .toMatchObject({ name: "Nhập môn" });
    const books = await db.book.findMany({ include: { tags: true, authors: true } });
    expect(books).toHaveLength(60);
    expect(books.every(book => book.tags.length && book.authors.length)).toBe(true);
    expect(new Set(books.map(book => book.price)).size).toBeGreaterThan(10);
    expect(await db.survey.count()).toBe(1);
    const options = await db.surveyOption.findMany();
    expect(options).toHaveLength(23);
    for (const option of options) surveyOptionCriteriaSchema.parse(option.criteria);
    expect(await db.recommendationConfig.count()).toBe(1);
    expect(await db.recommendationConfig.findFirst()).toMatchObject({ version: 1, isActive: true });

    const duplicate = { code: "P2002" };
    const { email, passwordHash, id } = users[0];
    await expect(db.user.create({ data: { email, passwordHash, name: "Test" } })).rejects.toMatchObject(duplicate);
    const order = { userId: id, code: "BS100", total: 99000 };
    const saved = await db.order.create({ data: order });
    await expect(db.order.create({ data: order })).rejects.toMatchObject(duplicate);
    const payment = { orderId: saved.id, amount: order.total, expiresAt: new Date(), transactionId: "tx1" };
    expect(await db.payment.create({ data: payment })).toMatchObject({ provider: "SEPAY" });
    await expect(db.payment.create({ data: payment })).rejects.toMatchObject(duplicate);
  } finally {
    try {
      await db?.$disconnect();
      if (created) await admin.query(`DROP DATABASE "${name}" WITH (FORCE)`);
    } finally {
      await admin.end();
      await server?.stop();
    }
  }
}, 240000);
