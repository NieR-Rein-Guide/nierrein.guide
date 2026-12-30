import "server-only";
import { PrismaClient as PrismaDump } from "@generated/prisma-dump/client";
import { PrismaClient as PrismaDumpJp } from "@generated/prisma-dump-jp/client";
import { PrismaClient as PrismaNRG } from "@generated/prisma-nrg/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { env } from "../env";

type PrismaClients = {
  dump: PrismaDump;
  nrg: PrismaNRG;
  dumpJp?: PrismaDumpJp;
};

const prisma: PrismaClients = {
  dump: new PrismaDump({
    adapter: new PrismaPg({
      connectionString: env.DATABASE_URL,
    }),
    log: ["info"],
  }),
  nrg: new PrismaNRG({
    adapter: new PrismaPg({
      connectionString: env.NIERREINGUIDE_DATABASE_URL,
    }),
    log: ["info"],
  }),
  ...(env.DATABASE_URL_JP
    ? {
        dumpJp: new PrismaDumpJp({
          adapter: new PrismaPg({
            connectionString: env.DATABASE_URL_JP,
          }),
          log: ["info"],
        }),
      }
    : {}),
};

Object.freeze(prisma);

export default prisma;
