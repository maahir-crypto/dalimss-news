import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";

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

// Static import so the Cloudflare Workers bundle can load the Neon adapter.
// The old eval("require") form throws "Dynamic require ... is not supported"
// on workerd. The pg adapter is intentionally not imported here: bundling it
// pulls in Node's tls module, which the Workers build cannot resolve.
// PRISMA_DRIVER=pg / hyperdrive is not used by the workers.dev preview.
function createPrismaClient(): PrismaClient {
  const driver = (process.env.PRISMA_DRIVER || "").trim().toLowerCase();

  if (driver === "neon") {
    const adapter = new PrismaNeon({ connectionString: connectionString() });
    return new PrismaClient({ adapter });
  }

  return new PrismaClient();
}

const prisma = global.prisma || createPrismaClient();

if (process.env.NODE_ENV !== "production") global.prisma = prisma;

export default prisma;
