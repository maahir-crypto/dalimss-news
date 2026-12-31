import { PrismaClient } from "@prisma/client";

declare global {
  // allow global `var` declarations
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

function connectionString(): string {
  return (
    process.env.HYPERDRIVE_CONNECTION_STRING ||
    process.env.DATABASE_URL ||
    ""
  );
}

function nodeRequire(id: string): unknown {
  // Keep adapter packages out of the Next.js webpack graph. Vercel uses the
  // default Prisma engine. Workers set PRISMA_DRIVER and load the adapter.
  // eslint-disable-next-line no-eval
  const req = eval("require") as NodeRequire;
  return req(id);
}

function createPrismaClient(): PrismaClient {
  const driver = (process.env.PRISMA_DRIVER || "").trim().toLowerCase();

  if (driver === "neon") {
    const { PrismaNeon } = nodeRequire("@prisma/adapter-neon") as typeof import("@prisma/adapter-neon");
    const adapter = new PrismaNeon({ connectionString: connectionString() });
    return new PrismaClient({ adapter });
  }

  if (driver === "pg" || driver === "hyperdrive") {
    const { PrismaPg } = nodeRequire("@prisma/adapter-pg") as typeof import("@prisma/adapter-pg");
    const adapter = new PrismaPg({ connectionString: connectionString() });
    return new PrismaClient({ adapter });
  }

  return new PrismaClient();
}

const prisma = global.prisma || createPrismaClient();

if (process.env.NODE_ENV !== "production") global.prisma = prisma;

export default prisma;
