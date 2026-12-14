import dns from 'node:dns';
import net from 'node:net';
import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

dns.setDefaultResultOrder('ipv4first');
net.setDefaultAutoSelectFamily?.(false);

export default defineConfig({
  schema: './server/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL || '',
  },
});
