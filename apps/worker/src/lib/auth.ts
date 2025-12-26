import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { createDb } from './db'
import type { Env } from '../types/env'
import {
  authUser,
  authSession,
  authAccount,
  authVerification,
} from '@devgrowth/db/schema'

/**
 * Create Better-Auth instance configured for D1
 */
export function createAuth(env: Env) {
  const db = createDb(env)

  return betterAuth({
    database: drizzleAdapter(db, {
      provider: 'sqlite',
      schema: {
        user: authUser,
        session: authSession,
        account: authAccount,
        verification: authVerification,
      },
    }),
    secret: env.BETTER_AUTH_SECRET || 'development-secret-change-in-production',
    emailAndPassword: {
      enabled: true,
      autoSignIn: true,
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7, // 7 days
      updateAge: 60 * 60 * 24, // 1 day
    },
  })
}

export type Auth = ReturnType<typeof createAuth>

