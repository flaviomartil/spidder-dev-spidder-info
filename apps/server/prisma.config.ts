import { defineConfig, env } from "prisma/config";

// Prisma 7 no longer reads .env on its own. Node can.
try {
  process.loadEnvFile(".env");
} catch {
  // No .env file: rely on the real environment (CI, production).
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: env("DATABASE_URL") },
});
