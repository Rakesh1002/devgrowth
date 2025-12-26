/**
 * Integration Sync Worker
 *
 * Handles background syncing of data from third-party integrations:
 * - Stripe (revenue metrics)
 * - Google Analytics 4 (traffic metrics)
 * - PostHog (engagement metrics)
 */

import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { nanoid } from "nanoid";

import type { Env } from "../types/env";
import type { Database } from "../lib/db";
import {
  integrations,
  syncedMetrics,
  customerProfiles,
  revenueEvents,
} from "@devgrowth/db/schema";
import { createStripeService } from "../lib/integrations/stripe-service";
import { createPostHogService } from "../lib/integrations/posthog-service";
import { createGA4Service, GA4Service } from "../lib/integrations/ga4-service";

export interface IntegrationSyncMessage {
  type: "INTEGRATION_SYNC";
  integrationId: string;
  userId: string;
  provider: string;
  fullSync?: boolean;
}

export interface ProcessWebhookMessage {
  type: "PROCESS_WEBHOOK";
  provider: string;
  payload: any;
  receivedAt: string;
}

type SyncMessage = IntegrationSyncMessage | ProcessWebhookMessage;

/**
 * Process integration sync messages
 */
export async function processIntegrationSync(
  message: SyncMessage,
  env: Env,
  db: Database
): Promise<void> {
  if (message.type === "INTEGRATION_SYNC") {
    await handleIntegrationSync(message, env, db);
  } else if (message.type === "PROCESS_WEBHOOK") {
    await handleWebhookProcessing(message, env, db);
  }
}

/**
 * Handle integration sync job
 */
async function handleIntegrationSync(
  message: IntegrationSyncMessage,
  env: Env,
  db: Database
): Promise<void> {
  const { integrationId, provider } = message;

  console.log(`Starting sync for integration ${integrationId} (${provider})`);

  // Fetch integration details
  const [integration] = await db
    .select()
    .from(integrations)
    .where(eq(integrations.id, integrationId));

  if (!integration) {
    console.error(`Integration ${integrationId} not found`);
    return;
  }

  if (integration.status !== "connected") {
    console.log(`Integration ${integrationId} is not connected, skipping sync`);
    return;
  }

  try {
    switch (provider) {
      case "stripe":
        await syncStripe(integration, env, db);
        break;
      case "posthog":
        await syncPostHog(integration, env, db);
        break;
      case "google_analytics":
        await syncGA4(integration, env, db);
        break;
      default:
        console.log(`Unknown provider: ${provider}`);
    }

    // Update last sync time
    await db
      .update(integrations)
      .set({
        lastSyncAt: new Date(),
        errorMessage: null,
        status: "connected",
        updatedAt: new Date(),
      })
      .where(eq(integrations.id, integrationId));

    console.log(`Sync completed for integration ${integrationId}`);
  } catch (error) {
    console.error(`Sync failed for integration ${integrationId}:`, error);

    // Update with error
    await db
      .update(integrations)
      .set({
        errorMessage: error instanceof Error ? error.message : "Unknown error",
        status: "error",
        updatedAt: new Date(),
      })
      .where(eq(integrations.id, integrationId));
  }
}

/**
 * Sync Stripe data
 */
async function syncStripe(
  integration: typeof integrations.$inferSelect,
  env: Env,
  db: Database
): Promise<void> {
  if (!integration.accessToken) {
    throw new Error("No API key configured for Stripe");
  }

  const stripe = createStripeService(integration.accessToken);

  // Fetch metrics
  const metrics = await stripe.fetchMetrics();

  // Store metrics
  const projectId = integration.projectId;
  if (!projectId) {
    console.log(
      "No project associated with integration, skipping metrics storage"
    );
    return;
  }

  const now = new Date();
  const periodStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );

  // Save revenue metrics
  const metricsToStore = [
    { type: "mrr", value: String(metrics.mrr), valueType: "currency" as const },
    { type: "arr", value: String(metrics.arr), valueType: "currency" as const },
    {
      type: "customers",
      value: String(metrics.activeSubscriptions),
      valueType: "number" as const,
    },
    {
      type: "churn_rate",
      value: String(metrics.churnRate),
      valueType: "percentage" as const,
    },
    { type: "ltv", value: String(metrics.ltv), valueType: "currency" as const },
    {
      type: "arpu",
      value: String(metrics.arpu),
      valueType: "currency" as const,
    },
  ];

  for (const metric of metricsToStore) {
    // Check if metric already exists for today
    const [existing] = await db
      .select()
      .from(syncedMetrics)
      .where(
        and(
          eq(syncedMetrics.projectId, projectId),
          eq(syncedMetrics.integrationId, integration.id),
          eq(syncedMetrics.metricType, metric.type as any),
          eq(syncedMetrics.period, "daily")
        )
      );

    if (existing) {
      // Update existing
      await db
        .update(syncedMetrics)
        .set({
          value: metric.value,
          createdAt: now,
        })
        .where(eq(syncedMetrics.id, existing.id));
    } else {
      // Insert new
      await db.insert(syncedMetrics).values({
        id: nanoid(),
        projectId,
        integrationId: integration.id,
        metricType: metric.type as any,
        value: metric.value,
        valueType: metric.valueType,
        currency: "usd",
        period: "daily",
        periodStart,
      });
    }
  }

  // Store recent transactions as revenue events
  for (const tx of metrics.recentTransactions.slice(0, 50)) {
    const [existing] = await db
      .select()
      .from(revenueEvents)
      .where(eq(revenueEvents.externalEventId, tx.id));

    if (!existing) {
      await db.insert(revenueEvents).values({
        id: nanoid(),
        projectId,
        integrationId: integration.id,
        eventType: tx.type === "refund" ? "refund" : "payment_succeeded",
        externalCustomerId: tx.email,
        customerEmail: tx.email,
        amount: tx.amount,
        currency: tx.currency,
        isRecurring: true,
        externalEventId: tx.id,
        occurredAt: tx.createdAt,
      });
    }
  }

  // Sync customer profiles
  const customers = await stripe.fetchCustomerProfiles();

  for (const customer of customers.slice(0, 100)) {
    const [existing] = await db
      .select()
      .from(customerProfiles)
      .where(
        and(
          eq(customerProfiles.projectId, projectId),
          eq(customerProfiles.email, customer.email)
        )
      );

    const externalIds = existing ? JSON.parse(existing.externalIds) : {};
    externalIds.stripe = customer.id;

    const status =
      customer.subscriptionStatus === "active"
        ? "active"
        : customer.subscriptionStatus === "canceled"
          ? "churned"
          : "lead";

    if (existing) {
      await db
        .update(customerProfiles)
        .set({
          externalIds: JSON.stringify(externalIds),
          status: status as any,
          currentMrr: customer.currentMrr,
          lifetimeValue: customer.ltv,
          updatedAt: new Date(),
        })
        .where(eq(customerProfiles.id, existing.id));
    } else {
      await db.insert(customerProfiles).values({
        id: nanoid(),
        projectId,
        email: customer.email,
        name: customer.name,
        externalIds: JSON.stringify(externalIds),
        status: status as any,
        firstSeenAt: customer.createdAt,
        currentMrr: customer.currentMrr,
        lifetimeValue: customer.ltv,
        currency: "usd",
        totalPayments: 0,
        totalSessions: 0,
      });
    }
  }

  console.log(
    `Stripe sync complete: ${metricsToStore.length} metrics, ${customers.length} customers`
  );
}

/**
 * Sync PostHog data
 */
async function syncPostHog(
  integration: typeof integrations.$inferSelect,
  env: Env,
  db: Database
): Promise<void> {
  if (!integration.accessToken) {
    throw new Error("No API key configured for PostHog");
  }

  const metadata = integration.metadata ? JSON.parse(integration.metadata) : {};
  const projectId = metadata.posthogProjectId || integration.externalProjectId;

  if (!projectId) {
    throw new Error("PostHog project ID not configured");
  }

  const posthog = createPostHogService(
    integration.accessToken,
    projectId,
    metadata.host || "https://app.posthog.com"
  );

  // Fetch metrics
  const metrics = await posthog.fetchMetrics();

  const projectDbId = integration.projectId;
  if (!projectDbId) {
    console.log(
      "No project associated with integration, skipping metrics storage"
    );
    return;
  }

  const now = new Date();
  const periodStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );

  // Save engagement metrics
  const metricsToStore = [
    { type: "dau", value: String(metrics.dau), valueType: "number" as const },
    { type: "wau", value: String(metrics.wau), valueType: "number" as const },
    { type: "mau", value: String(metrics.mau), valueType: "number" as const },
    {
      type: "active_users",
      value: String(metrics.activeUsers),
      valueType: "number" as const,
    },
    {
      type: "retention_rate",
      value: String(metrics.retentionRate),
      valueType: "percentage" as const,
    },
  ];

  for (const metric of metricsToStore) {
    const [existing] = await db
      .select()
      .from(syncedMetrics)
      .where(
        and(
          eq(syncedMetrics.projectId, projectDbId),
          eq(syncedMetrics.integrationId, integration.id),
          eq(syncedMetrics.metricType, metric.type as any),
          eq(syncedMetrics.period, "daily")
        )
      );

    if (existing) {
      await db
        .update(syncedMetrics)
        .set({
          value: metric.value,
          createdAt: now,
        })
        .where(eq(syncedMetrics.id, existing.id));
    } else {
      await db.insert(syncedMetrics).values({
        id: nanoid(),
        projectId: projectDbId,
        integrationId: integration.id,
        metricType: metric.type as any,
        value: metric.value,
        valueType: metric.valueType,
        period: "daily",
        periodStart,
      });
    }
  }

  // Store top features as JSON metric
  if (metrics.topFeatures.length > 0) {
    await db.insert(syncedMetrics).values({
      id: nanoid(),
      projectId: projectDbId,
      integrationId: integration.id,
      metricType: "feature_usage",
      value: JSON.stringify(metrics.topFeatures),
      valueType: "json",
      period: "daily",
      periodStart,
    });
  }

  console.log(`PostHog sync complete: ${metricsToStore.length} metrics`);
}

/**
 * Sync Google Analytics 4 data
 */
async function syncGA4(
  integration: typeof integrations.$inferSelect,
  env: Env,
  db: Database
): Promise<void> {
  if (!integration.accessToken) {
    throw new Error("No access token configured for GA4");
  }

  const metadata = integration.metadata ? JSON.parse(integration.metadata) : {};
  const propertyId = metadata.propertyId || integration.externalProjectId;

  if (!propertyId) {
    throw new Error("GA4 property ID not configured");
  }

  // Check if token needs refresh
  let accessToken = integration.accessToken;
  if (
    integration.tokenExpiresAt &&
    new Date(integration.tokenExpiresAt) < new Date()
  ) {
    if (
      integration.refreshToken &&
      env.GOOGLE_CLIENT_ID &&
      env.GOOGLE_CLIENT_SECRET
    ) {
      const refreshed = await GA4Service.refreshAccessToken(
        integration.refreshToken,
        env.GOOGLE_CLIENT_ID,
        env.GOOGLE_CLIENT_SECRET
      );
      accessToken = refreshed.accessToken;

      // Update stored token
      await db
        .update(integrations)
        .set({
          accessToken: refreshed.accessToken,
          tokenExpiresAt: new Date(Date.now() + refreshed.expiresIn * 1000),
          updatedAt: new Date(),
        })
        .where(eq(integrations.id, integration.id));
    } else {
      throw new Error("GA4 token expired and cannot be refreshed");
    }
  }

  const ga4 = createGA4Service({
    accessToken,
    propertyId,
  });

  // Fetch metrics
  const metrics = await ga4.fetchMetrics();

  const projectId = integration.projectId;
  if (!projectId) {
    console.log(
      "No project associated with integration, skipping metrics storage"
    );
    return;
  }

  const now = new Date();
  const periodStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );

  // Save traffic metrics
  const metricsToStore = [
    {
      type: "visitors",
      value: String(metrics.visitors),
      valueType: "number" as const,
    },
    {
      type: "pageviews",
      value: String(metrics.pageviews),
      valueType: "number" as const,
    },
    {
      type: "sessions",
      value: String(metrics.sessions),
      valueType: "number" as const,
    },
    {
      type: "bounce_rate",
      value: String(metrics.bounceRate),
      valueType: "percentage" as const,
    },
    {
      type: "avg_session_duration",
      value: String(metrics.avgSessionDuration),
      valueType: "duration" as const,
    },
  ];

  for (const metric of metricsToStore) {
    const [existing] = await db
      .select()
      .from(syncedMetrics)
      .where(
        and(
          eq(syncedMetrics.projectId, projectId),
          eq(syncedMetrics.integrationId, integration.id),
          eq(syncedMetrics.metricType, metric.type as any),
          eq(syncedMetrics.period, "daily")
        )
      );

    if (existing) {
      await db
        .update(syncedMetrics)
        .set({
          value: metric.value,
          createdAt: now,
        })
        .where(eq(syncedMetrics.id, existing.id));
    } else {
      await db.insert(syncedMetrics).values({
        id: nanoid(),
        projectId,
        integrationId: integration.id,
        metricType: metric.type as any,
        value: metric.value,
        valueType: metric.valueType,
        period: "daily",
        periodStart,
      });
    }
  }

  // Store traffic sources as JSON
  if (metrics.trafficSources.length > 0) {
    const [existing] = await db
      .select()
      .from(syncedMetrics)
      .where(
        and(
          eq(syncedMetrics.projectId, projectId),
          eq(syncedMetrics.integrationId, integration.id),
          eq(syncedMetrics.metricType, "custom"),
          eq(syncedMetrics.period, "daily")
        )
      );

    const value = JSON.stringify({
      trafficSources: metrics.trafficSources,
      topPages: metrics.topPages,
      devices: metrics.devices,
    });

    if (existing) {
      await db
        .update(syncedMetrics)
        .set({
          value,
          createdAt: now,
        })
        .where(eq(syncedMetrics.id, existing.id));
    } else {
      await db.insert(syncedMetrics).values({
        id: nanoid(),
        projectId,
        integrationId: integration.id,
        metricType: "custom",
        value,
        valueType: "json",
        period: "daily",
        periodStart,
        metadata: JSON.stringify({ dataType: "ga4_breakdown" }),
      });
    }
  }

  console.log(`GA4 sync complete: ${metricsToStore.length} metrics`);
}

/**
 * Handle webhook processing
 */
async function handleWebhookProcessing(
  message: ProcessWebhookMessage,
  env: Env,
  db: Database
): Promise<void> {
  const { provider, payload } = message;

  console.log(`Processing webhook from ${provider}`);

  switch (provider) {
    case "stripe":
      await processStripeWebhook(payload, env, db);
      break;
    default:
      console.log(`No webhook processor for provider: ${provider}`);
  }
}

/**
 * Process Stripe webhook events
 */
async function processStripeWebhook(
  payload: any,
  env: Env,
  db: Database
): Promise<void> {
  const event = payload;
  const eventType = event.type;

  // Find integration by looking at the data
  // In production, you'd verify the webhook signature and match to integration

  switch (eventType) {
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
      // Update customer profile
      console.log(`Processing subscription event: ${eventType}`);
      break;

    case "invoice.paid":
    case "invoice.payment_succeeded":
      console.log(`Processing payment event: ${eventType}`);
      break;

    case "customer.created":
      console.log(`Processing new customer event`);
      break;

    default:
      console.log(`Unhandled Stripe event: ${eventType}`);
  }
}
