import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import * as schema from './schema.js'

type Database = ReturnType<typeof drizzle>
let database: Database | undefined

function getDatabase(): Database {
  if (database) return database

  const databaseUrl = process.env.DATABASE_URL || process.env.NETLIFY_DATABASE_URL
  if (!databaseUrl) {
    throw new Error('Set DATABASE_URL in Vercel, using the existing Netlify DB connection string to preserve registrations.')
  }

  database = drizzle({ client: neon(databaseUrl), schema })
  return database
}

// Defer connection setup until a request actually queries the database.
// This lets Vercel build the app before production secrets are configured.
export const db = new Proxy({} as Database, {
  get(_target, property) {
    const client = getDatabase()
    const value = Reflect.get(client, property, client)
    return typeof value === 'function' ? value.bind(client) : value
  },
})
