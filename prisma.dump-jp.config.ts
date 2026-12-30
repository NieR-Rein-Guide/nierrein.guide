import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "databases/dump-jp/prisma/schema.prisma",
  datasource: {
    url: env("DATABASE_URL_JP"),
  },
});
