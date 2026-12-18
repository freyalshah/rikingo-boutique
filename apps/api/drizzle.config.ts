import { defineConfig } from "drizzle-kit";

// drizzle-kit runs outside the Nest app (no ConfigModule), so load .env.local ourselves.
try {
  process.loadEnvFile(".env.local");
} catch {
  // no .env.local: rely on DATABASE_URL already being in the environment
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle", // generated SQL migrations, commit these
  dbCredentials: { url: process.env.DATABASE_URL! },
});
