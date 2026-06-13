import 'dotenv/config'
import path from 'node:path'
import { Pool } from 'pg'
import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'

// Standalone migration runner. Intentionally decoupled from lib/env.ts so it
// only requires DATABASE_URL — it must run before (and independently of) the
// app's Clerk configuration.
const connectionString = process.env.DATABASE_URL
if (!connectionString) {
  console.error('DATABASE_URL is required to run migrations')
  process.exit(1)
}

// SQL files + meta/ are copied next to this bundle at build time.
const migrationsFolder = path.join(import.meta.dirname, 'migrations')

const pool = new Pool({ connectionString })
const db = drizzle(pool)

try {
  await migrate(db, { migrationsFolder })
  console.log('migrations applied')
} catch (err) {
  console.error('migration failed:', err)
  process.exitCode = 1
} finally {
  await pool.end()
}
