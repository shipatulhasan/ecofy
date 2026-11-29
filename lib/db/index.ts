import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "@/lib/generated/prisma/client";
import { isTransientDbError } from "./transient";
import { pgConnectionString } from "./url";

// Runtime uses the pooled DATABASE_URL (Neon "-pooler" host). Migrations use
// DIRECT_URL via prisma.config.ts. Not validated at import time so `next build`
// works without a database; the first query fails clearly if it is missing.

/**
 * The server is long-lived (Render), so the pool outlives Neon's idle connections
 * (closed when the compute suspends or the pooler recycles them). Handing one of
 * those out used to fail the render ("Something went wrong", fine after a reload).
 * So: close our idle connections quickly, keep sockets alive so dead ones are
 * noticed, give a waking Neon compute time to answer, and retry a single query once
 * when its connection was dropped. `pool.query` takes a fresh connection per call;
 * interactive transactions use `pool.connect()` and are never retried.
 */
class ResilientPool extends Pool {
  // pg's overloads are callback- and promise-based; Prisma's adapter only uses the
  // promise form (config object), which is all this wraps.
  override query = (async (...args: unknown[]) => {
    const run = () => (Pool.prototype.query as (...a: unknown[]) => unknown).apply(this, args);
    if (typeof args[args.length - 1] === "function") return run();
    try {
      return await run();
    } catch (error) {
      if (!isTransientDbError(error)) throw error;
      console.warn("[db] retrying a query after a dropped connection:", (error as Error).message);
      return await run();
    }
  }) as Pool["query"];
}

function createClient() {
  const pool = new ResilientPool({
    connectionString: pgConnectionString(process.env.DATABASE_URL),
    max: 10,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 15_000,
    keepAlive: true,
  });
  pool.on("error", (err) => console.warn("[db] idle connection error:", err.message));
  return new PrismaClient({ adapter: new PrismaPg(pool) });
}

// Reuse one client across hot reloads in dev. The cache is keyed on the
// generated PrismaClient class: after `prisma generate` (schema change, migrate,
// pnpm install) the module is new, so a client built from the old schema is
// dropped instead of failing every query on new fields ("Unknown argument …").
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient; prismaClass?: typeof PrismaClient };

const cached = globalForPrisma.prismaClass === PrismaClient ? globalForPrisma.prisma : undefined;
if (!cached && globalForPrisma.prisma) void globalForPrisma.prisma.$disconnect().catch(() => {});

export const prisma = cached ?? createClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
  globalForPrisma.prismaClass = PrismaClient;
}
