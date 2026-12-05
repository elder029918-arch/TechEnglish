import "dotenv/config";
import { defineConfig } from "prisma/config";

// La CLI (migraciones) usa la conexión directa; la app usa DATABASE_URL (pooler).
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: process.env["DIRECT_URL"] ?? process.env["DATABASE_URL"] },
});
