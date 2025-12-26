// Re-export schema from shared package
export * from '@devgrowth/db'

// Local database instance for client-side usage
import { drizzle } from 'drizzle-orm/better-sqlite3'
import * as schema from '@devgrowth/db/schema'

export const db = drizzle(process.env.DATABASE_URL!, { schema })
