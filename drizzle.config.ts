import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./drizzle/schema.ts",
  out: "./drizzle/migrations",
  dbCredentials: {
    // Postgres connection string for the new Supabase project
    // (https://yrudjtvuxdsomfjqbgep.supabase.co). Set SUPABASE_DB_URL in the
    // local environment; never commit a real connection string or password.
    url: process.env.SUPABASE_DB_URL ?? "",
  },
});
