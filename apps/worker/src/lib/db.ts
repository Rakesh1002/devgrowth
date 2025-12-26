import { drizzle, DrizzleD1Database } from 'drizzle-orm/d1'
import * as schema from '@devgrowth/db/schema'
import type { Env } from '../types/env'

/**
 * Create a Drizzle D1 database instance
 */
export function createDb(env: Env): DrizzleD1Database<typeof schema> {
  return drizzle(env.DB, { schema })
}

export type Database = ReturnType<typeof createDb>

