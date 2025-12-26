import type {
  D1Database,
  R2Bucket,
  Queue,
  Ai,
} from "@cloudflare/workers-types";

/**
 * Cloudflare Worker Environment bindings
 */
export interface Env {
  // D1 Database binding
  DB: D1Database;

  // R2 Storage bucket for assets
  ASSETS: R2Bucket;

  // Queue for AI job processing
  QUEUE: Queue;
  AI_QUEUE: Queue;

  // Workers AI binding
  AI: Ai;

  // Environment variables
  ENVIRONMENT: string;
  APP_URL: string;

  // Auth
  BETTER_AUTH_SECRET?: string;

  // Stripe
  STRIPE_SECRET_KEY?: string;
  STRIPE_WEBHOOK_SECRET?: string;

  // OAuth - Google
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;

  // OAuth - GitHub
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;

  // OAuth - Twitter
  TWITTER_CLIENT_ID?: string;
  TWITTER_CLIENT_SECRET?: string;

  // API Keys for integrations
  POSTHOG_API_KEY?: string;
  CONVERTKIT_API_SECRET?: string;
  PLAUSIBLE_API_KEY?: string;
}

// Re-export QueueMessage from queue.ts for backwards compatibility
export type { QueueMessage } from "./queue";
