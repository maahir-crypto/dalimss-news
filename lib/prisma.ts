import { PrismaClient } from "@prisma/client";
import { PrismaNeonHTTP } from "@prisma/adapter-neon";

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
// on workerd. PrismaNeon uses a WebSocket pool, and Workers reject I/O created
// by one request when a later request reuses it ("Cannot perform I/O on behalf
// of a different request"), which intermittently returned 500 / error 1101.
// PrismaNeonHTTP sends each query over fetch, which is safe across requests.
// The pg adapter is intentionally not imported: bundling it pulls in Node's
// tls module, which the Workers build cannot resolve.
function createPrismaClient(): PrismaClient {
  const driver = (process.env.PRISMA_DRIVER || "").trim().toLowerCase();

  if (driver === "neon") {
    const adapter = new PrismaNeonHTTP(connectionString(), {});
    return new PrismaClient({ adapter });
  }

  return new PrismaClient();
}

const prisma = global.prisma || createPrismaClient();

if (process.env.NODE_ENV !== "production") global.prisma = prisma;

export default prisma;
