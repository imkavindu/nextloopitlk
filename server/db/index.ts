import dns from 'node:dns';
import net from 'node:net';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.js';

dns.setDefaultResultOrder('ipv4first');
net.setDefaultAutoSelectFamily?.(false);

export class DatabaseUnavailableError extends Error {
  readonly status = 503;
  constructor(message = 'Database service is not configured or temporarily unavailable.') {
    super(message);
    this.name = 'DatabaseUnavailableError';
  }
}

export type AppDatabase = NodePgDatabase<typeof schema>;

let poolInstance: Pool | null = null;
let dbInstance: AppDatabase | null = null;

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

/**
 * Returns the shared PostgreSQL + Drizzle instance.
 * Never falls back to mock data when DATABASE_URL is absent.
 */
export function getDb(): AppDatabase {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new DatabaseUnavailableError('DATABASE_URL environment variable is not configured.');
  }

  if (!poolInstance || !dbInstance) {
    poolInstance = new Pool({
      connectionString: url,
      max: process.env.VERCEL ? 3 : 10,
      idleTimeoutMillis: 15000,
      connectionTimeoutMillis: process.env.VERCEL ? 12000 : 25000,
      keepAlive: true,
    });
    dbInstance = drizzle(poolInstance, { schema });
  }

  return dbInstance;
}

export async function closeDb(): Promise<void> {
  if (poolInstance) {
    await poolInstance.end();
    poolInstance = null;
    dbInstance = null;
  }
}

export { schema };
