import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "databases/nierreinguide/prisma/schema.prisma",
  datasource: {
    url: env("NIERREINGUIDE_DATABASE_URL"),
  },
});
