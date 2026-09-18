// Prisma 7 reads its CLI configuration from this file (prisma7.config.ts).
// `dotenv/config` is required: Prisma no longer loads `.env` on its own.
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // The CLI (migrate/db push/studio) needs Neon's direct, unpooled connection.
    url: process.env["DATABASE_URL_UNPOOLED"] ?? process.env["DATABASE_URL"],
  },
});
