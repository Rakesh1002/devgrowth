import type { Context, Next } from "hono";
import type { Env } from "../types/env";
import type { AuthContext } from "./auth";

type AppContext = Context<{
  Bindings: Env;
  Variables: { auth?: AuthContext | null };
}>;

/**
 * Rate limiting configuration
 */
interface RateLimitConfig {
  /** Maximum number of requests allowed */
  limit: number;
  /** Time window in seconds */
  windowSecs: number;
  /** Identifier function - returns a unique key for the client */
  keyFn?: (c: Context<{ Bindings: Env }>) => string;
}

/**
 * Default rate limit configurations by endpoint type
 */
export const RATE_LIMITS = {
  /** Free tools - generous for lead generation but prevents abuse */
  FREE_TOOL: {
    limit: 10,
    windowSecs: 60, // 10 requests per minute
  },
  /** AI-heavy tools - more restrictive due to cost */
  AI_GENERATION: {
    limit: 5,
    windowSecs: 60, // 5 requests per minute
  },
  /** Standard API endpoints */
  STANDARD: {
    limit: 30,
    windowSecs: 60, // 30 requests per minute
  },
  /** Very restrictive for expensive operations */
  EXPENSIVE: {
    limit: 3,
    windowSecs: 60, // 3 requests per minute
  },
} as const;

/**
 * Get client identifier from request
 * Uses CF-Connecting-IP, X-Forwarded-For, or falls back to a hash
 */
function getClientIdentifier(c: Context<{ Bindings: Env }>): string {
  // Cloudflare provides the real client IP
  const cfIp = c.req.header("CF-Connecting-IP");
  if (cfIp) return cfIp;

  // Fallback to X-Forwarded-For
  const forwarded = c.req.header("X-Forwarded-For");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }

  // Fallback to X-Real-IP
  const realIp = c.req.header("X-Real-IP");
  if (realIp) return realIp;

  // Last resort - use a combination of user agent and accept headers
  const ua = c.req.header("User-Agent") || "unknown";
  const accept = c.req.header("Accept") || "unknown";
  return `anon:${ua.slice(0, 50)}:${accept.slice(0, 50)}`;
}

/**
 * In-memory rate limit store
 * Note: In production with multiple Workers, you should use Durable Objects or KV
 * For now, this provides basic protection per-Worker instance
 */
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

/**
 * Clean up expired entries (called on each request)
 */
function cleanupStore() {
  const now = Date.now();
  // Only clean up if store has grown large
  if (rateLimitStore.size > 1000) {
    for (const [key, value] of rateLimitStore.entries()) {
      if (value.resetAt < now) {
        rateLimitStore.delete(key);
      }
    }
  }
}

/**
 * Rate limiting middleware factory
 *
 * @example
 * ```ts
 * app.use('/tools/*', rateLimit(RATE_LIMITS.FREE_TOOL))
 * ```
 */
export function rateLimit(config: RateLimitConfig) {
  return async (c: Context<{ Bindings: Env }>, next: Next) => {
    // Clean up expired entries periodically
    cleanupStore();

    const keyFn = config.keyFn || getClientIdentifier;
    const clientKey = keyFn(c);
    const endpoint = new URL(c.req.url).pathname;
    const rateLimitKey = `${clientKey}:${endpoint}`;

    const now = Date.now();
    const windowMs = config.windowSecs * 1000;
    const resetAt = now + windowMs;

    // Get or create rate limit entry
    let entry = rateLimitStore.get(rateLimitKey);

    if (!entry || entry.resetAt < now) {
      // Start new window
      entry = { count: 1, resetAt };
      rateLimitStore.set(rateLimitKey, entry);
    } else {
      // Increment count in existing window
      entry.count++;
    }

    // Set rate limit headers
    const remaining = Math.max(0, config.limit - entry.count);
    const reset = Math.ceil(entry.resetAt / 1000);

    c.header("X-RateLimit-Limit", String(config.limit));
    c.header("X-RateLimit-Remaining", String(remaining));
    c.header("X-RateLimit-Reset", String(reset));

    // Check if limit exceeded
    if (entry.count > config.limit) {
      c.header("Retry-After", String(Math.ceil((entry.resetAt - now) / 1000)));

      return c.json(
        {
          success: false,
          error: "Rate limit exceeded. Please try again later.",
          code: "RATE_LIMIT_EXCEEDED",
          retryAfter: Math.ceil((entry.resetAt - now) / 1000),
        },
        429
      );
    }

    await next();
  };
}

/**
 * Rate limiting middleware specifically for free tools
 * Includes logging and analytics hooks
 */
export function freeToolRateLimit() {
  return rateLimit({
    ...RATE_LIMITS.FREE_TOOL,
    keyFn: (c) => {
      // For free tools, be more generous with identified users
      const clientId = getClientIdentifier(c);

      // Log tool usage for analytics (non-blocking)
      const toolPath = new URL(c.req.url).pathname;
      console.log(`[FREE_TOOL] ${toolPath} from ${clientId.slice(0, 20)}...`);

      return clientId;
    },
  });
}

/**
 * Rate limiting middleware for AI generation endpoints
 */
export function aiGenerationRateLimit() {
  return rateLimit(RATE_LIMITS.AI_GENERATION);
}

/**
 * Stricter rate limit for authenticated users
 * Uses user ID if available
 */
export function authenticatedRateLimit(
  config: RateLimitConfig = RATE_LIMITS.STANDARD
) {
  return rateLimit({
    ...config,
    keyFn: (c) => {
      // Try to get user ID from context (set by auth middleware)
      const auth = (c as unknown as AppContext).get("auth");
      if (auth?.user?.id) {
        return `user:${auth.user.id}`;
      }
      // Fall back to IP-based limiting
      return getClientIdentifier(c);
    },
  });
}

/**
 * Create a composite rate limiter that applies different limits
 * based on whether the user is authenticated
 */
export function adaptiveRateLimit(
  authenticatedLimit: RateLimitConfig = RATE_LIMITS.STANDARD,
  anonymousLimit: RateLimitConfig = RATE_LIMITS.FREE_TOOL
) {
  return async (c: Context<{ Bindings: Env }>, next: Next) => {
    const auth = (c as unknown as AppContext).get("auth");

    if (auth?.user?.id) {
      return authenticatedRateLimit(authenticatedLimit)(c, next);
    } else {
      return rateLimit(anonymousLimit)(c, next);
    }
  };
}
