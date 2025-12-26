import { Context, Next, MiddlewareHandler } from 'hono'
import { createAuth } from '../lib/auth'
import type { Env } from '../types/env'

/**
 * Authenticated user context
 */
export interface AuthContext {
  user: {
    id: string
    email: string
    name: string | null | undefined
    image: string | null | undefined
  }
  session: {
    id: string
    token: string
    expiresAt: Date
  }
}

/**
 * Extended Hono context with auth variables
 */
export type AuthenticatedContext = Context<{
  Bindings: Env
  Variables: {
    auth: AuthContext
  }
}>

/**
 * Authentication middleware
 * Validates the session and adds user info to context
 */
export const authMiddleware: MiddlewareHandler<{
  Bindings: Env
  Variables: { auth: AuthContext }
}> = async (c, next) => {
  const auth = createAuth(c.env)

  // Get session from request
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  })

  if (!session || !session.user) {
    return c.json(
      {
        success: false,
        error: 'Unauthorized - Please sign in',
        code: 'UNAUTHORIZED',
      },
      401
    )
  }

  // Add auth context to request
  c.set('auth', {
    user: {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      image: session.user.image,
    },
    session: {
      id: session.session.id,
      token: session.session.token,
      expiresAt: session.session.expiresAt,
    },
  })

  await next()
}

/**
 * Optional auth middleware - doesn't require authentication
 * but adds user info if available
 */
export const optionalAuthMiddleware: MiddlewareHandler<{
  Bindings: Env
  Variables: { auth: AuthContext | null }
}> = async (c, next) => {
  const auth = createAuth(c.env)

  try {
    const session = await auth.api.getSession({
      headers: c.req.raw.headers,
    })

    if (session && session.user) {
      c.set('auth', {
        user: {
          id: session.user.id,
          email: session.user.email,
          name: session.user.name,
          image: session.user.image,
        },
        session: {
          id: session.session.id,
          token: session.session.token,
          expiresAt: session.session.expiresAt,
        },
      })
    } else {
      c.set('auth', null)
    }
  } catch {
    c.set('auth', null)
  }

  await next()
}

/**
 * Helper to get authenticated user from context
 * Throws if not authenticated
 */
export function getAuthUser(c: AuthenticatedContext): AuthContext {
  const auth = c.get('auth')
  if (!auth) {
    throw new Error('User not authenticated')
  }
  return auth
}

