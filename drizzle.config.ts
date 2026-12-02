import { loadEnvConfig } from "@next/env";
import { defineConfig } from "drizzle-kit";

// baca .env.local / .env sama seperti Next.js
loadEnvConfig(process.cwd());

export default defineConfig({
  schema: "./backend/db/schema.ts",
  out: "./backend/db/migrations",
  dialect: "postgresql",
  dbCredentials: { url: process.env.DATABASE_URL! },
});
