import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { eq, and, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { nanoid } from "nanoid";

import type { Env } from "../types/env";
import { authMiddleware, type AuthContext } from "../middleware/auth";
import {
  integrations,
  syncedMetrics,
  customerProfiles,
  revenueEvents,
} from "@devgrowth/db/schema";
import {
  ConnectIntegrationSchema,
  UpdateIntegrationSchema,
  MetricsQuerySchema,
  CustomersQuerySchema,
  IntegrationProvider,
  INTEGRATION_PROVIDERS_METADATA,
} from "@devgrowth/shared/schemas";

const app = new Hono<{ Bindings: Env; Variables: { auth: AuthContext } }>();

// Apply auth middleware to all routes
app.use("*", authMiddleware);

// ============================================
// Integration Management
// ============================================

/**
 * GET /api/integrations - List all integrations for user
 */
app.get("/", async (c) => {
  const userId = c.get("auth").user.id;
  const db = drizzle(c.env.DB);

  const userIntegrations = await db
    .select()
    .from(integrations)
    .where(eq(integrations.userId, userId))
    .orderBy(desc(integrations.createdAt));

  // Parse metadata JSON
  const parsed = userIntegrations.map((integration) => ({
    ...integration,
    metadata: integration.metadata ? JSON.parse(integration.metadata) : null,
  }));

  return c.json({
    success: true,
    data: {
      integrations: parsed,
      available: Object.entries(INTEGRATION_PROVIDERS_METADATA).map(
        ([provider, metadata]) => ({
          provider,
          ...metadata,
          connected: parsed.some(
            (i) => i.provider === provider && i.status === "connected"
          ),
        })
      ),
    },
  });
});

/**
 * GET /api/integrations/:id - Get single integration
 */
app.get("/:id", async (c) => {
  const userId = c.get("auth").user.id;
  const integrationId = c.req.param("id");
  const db = drizzle(c.env.DB);

  const [integration] = await db
    .select()
    .from(integrations)
    .where(
      and(eq(integrations.id, integrationId), eq(integrations.userId, userId))
    );

  if (!integration) {
    return c.json(
      { success: false, error: "Integration not found", code: "NOT_FOUND" },
      404
    );
  }

  return c.json({
    success: true,
    data: {
      ...integration,
      metadata: integration.metadata ? JSON.parse(integration.metadata) : null,
    },
  });
});

/**
 * POST /api/integrations/connect - Connect a new integration
 */
app.post(
  "/connect",
  zValidator("json", ConnectIntegrationSchema),
  async (c) => {
    const userId = c.get("auth").user.id;
    const body = c.req.valid("json");
    const db = drizzle(c.env.DB);

    // Check if already connected
    const [existing] = await db
      .select()
      .from(integrations)
      .where(
        and(
          eq(integrations.userId, userId),
          eq(integrations.provider, body.provider),
          body.projectId
            ? eq(integrations.projectId, body.projectId)
            : eq(integrations.projectId, "")
        )
      );

    if (existing && existing.status === "connected") {
      return c.json(
        {
          success: false,
          error: "Integration already connected",
          code: "ALREADY_CONNECTED",
        },
        400
      );
    }

    const integrationId = existing?.id || nanoid();

    const integrationData = {
      id: integrationId,
      userId,
      projectId: body.projectId || null,
      provider: body.provider,
      status: "connected" as const,
      accessToken: body.accessToken || body.apiKey || null,
      refreshToken: body.refreshToken || null,
      tokenExpiresAt: body.tokenExpiresAt
        ? new Date(body.tokenExpiresAt)
        : null,
      externalAccountId: body.externalAccountId || null,
      externalProjectId: body.externalProjectId || null,
      syncEnabled: true,
      syncFrequency: "hourly" as const,
      metadata: body.metadata ? JSON.stringify(body.metadata) : null,
    };

    if (existing) {
      await db
        .update(integrations)
        .set(integrationData)
        .where(eq(integrations.id, existing.id));
    } else {
      await db.insert(integrations).values(integrationData);
    }

    // Trigger initial sync
    await c.env.AI_QUEUE.send({
      type: "INTEGRATION_SYNC",
      integrationId,
      userId,
      provider: body.provider,
      fullSync: true,
    });

    return c.json({
      success: true,
      data: {
        id: integrationId,
        provider: body.provider,
        status: "connected",
        message: "Integration connected successfully. Initial sync started.",
      },
    });
  }
);

/**
 * PATCH /api/integrations/:id - Update integration settings
 */
app.patch("/:id", zValidator("json", UpdateIntegrationSchema), async (c) => {
  const userId = c.get("auth").user.id;
  const integrationId = c.req.param("id");
  const body = c.req.valid("json");
  const db = drizzle(c.env.DB);

  const [integration] = await db
    .select()
    .from(integrations)
    .where(
      and(eq(integrations.id, integrationId), eq(integrations.userId, userId))
    );

  if (!integration) {
    return c.json(
      { success: false, error: "Integration not found", code: "NOT_FOUND" },
      404
    );
  }

  await db
    .update(integrations)
    .set({
      syncEnabled: body.syncEnabled ?? integration.syncEnabled,
      syncFrequency: body.syncFrequency ?? integration.syncFrequency,
      externalProjectId:
        body.externalProjectId ?? integration.externalProjectId,
      metadata: body.metadata
        ? JSON.stringify(body.metadata)
        : integration.metadata,
      updatedAt: new Date(),
    })
    .where(eq(integrations.id, integrationId));

  return c.json({
    success: true,
    data: { message: "Integration updated successfully" },
  });
});

/**
 * DELETE /api/integrations/:id - Disconnect integration
 */
app.delete("/:id", async (c) => {
  const userId = c.get("auth").user.id;
  const integrationId = c.req.param("id");
  const db = drizzle(c.env.DB);

  const [integration] = await db
    .select()
    .from(integrations)
    .where(
      and(eq(integrations.id, integrationId), eq(integrations.userId, userId))
    );

  if (!integration) {
    return c.json(
      { success: false, error: "Integration not found", code: "NOT_FOUND" },
      404
    );
  }

  // Soft delete: mark as disconnected but keep data
  await db
    .update(integrations)
    .set({
      status: "disconnected",
      accessToken: null,
      refreshToken: null,
      syncEnabled: false,
      updatedAt: new Date(),
    })
    .where(eq(integrations.id, integrationId));

  return c.json({
    success: true,
    data: { message: "Integration disconnected successfully" },
  });
});

/**
 * POST /api/integrations/:id/sync - Trigger manual sync
 */
app.post("/:id/sync", async (c) => {
  const userId = c.get("auth").user.id;
  const integrationId = c.req.param("id");
  const db = drizzle(c.env.DB);

  const [integration] = await db
    .select()
    .from(integrations)
    .where(
      and(eq(integrations.id, integrationId), eq(integrations.userId, userId))
    );

  if (!integration) {
    return c.json(
      { success: false, error: "Integration not found", code: "NOT_FOUND" },
      404
    );
  }

  if (integration.status !== "connected") {
    return c.json(
      {
        success: false,
        error: "Integration is not connected",
        code: "NOT_CONNECTED",
      },
      400
    );
  }

  // Queue sync job
  await c.env.AI_QUEUE.send({
    type: "INTEGRATION_SYNC",
    integrationId,
    userId,
    provider: integration.provider,
    fullSync: false,
  });

  return c.json({
    success: true,
    data: { message: "Sync job queued successfully" },
  });
});

// ============================================
// Metrics Endpoints
// ============================================

/**
 * GET /api/integrations/metrics/unified - Get unified dashboard metrics
 */
app.get("/metrics/unified", async (c) => {
  const userId = c.get("auth").user.id;
  const projectId = c.req.query("projectId");
  const db = drizzle(c.env.DB);

  if (!projectId) {
    return c.json(
      { success: false, error: "Project ID required", code: "MISSING_PROJECT" },
      400
    );
  }

  // Get all metrics for the project grouped by type
  const metrics = await db
    .select()
    .from(syncedMetrics)
    .where(eq(syncedMetrics.projectId, projectId))
    .orderBy(desc(syncedMetrics.createdAt));

  // Group and format metrics
  const trafficMetrics = metrics.filter((m) =>
    [
      "visitors",
      "pageviews",
      "sessions",
      "bounce_rate",
      "avg_session_duration",
    ].includes(m.metricType)
  );
  const revenueMetrics = metrics.filter((m) =>
    ["mrr", "arr", "customers", "churn_rate", "ltv", "arpu"].includes(
      m.metricType
    )
  );
  const engagementMetrics = metrics.filter((m) =>
    ["dau", "wau", "mau", "retention_rate", "active_users"].includes(
      m.metricType
    )
  );
  const emailMetrics = metrics.filter((m) =>
    ["subscribers", "email_opens", "email_clicks"].includes(m.metricType)
  );

  // Build unified response
  const unified = {
    traffic:
      trafficMetrics.length > 0
        ? {
            visitors: Number(
              trafficMetrics.find((m) => m.metricType === "visitors")?.value ||
                0
            ),
            pageviews: Number(
              trafficMetrics.find((m) => m.metricType === "pageviews")?.value ||
                0
            ),
            bounceRate: Number(
              trafficMetrics.find((m) => m.metricType === "bounce_rate")
                ?.value || 0
            ),
            avgSessionDuration: Number(
              trafficMetrics.find(
                (m) => m.metricType === "avg_session_duration"
              )?.value || 0
            ),
            topSources: [], // Would be populated from detailed metrics
          }
        : null,
    revenue:
      revenueMetrics.length > 0
        ? {
            mrr: Number(
              revenueMetrics.find((m) => m.metricType === "mrr")?.value || 0
            ),
            arr: Number(
              revenueMetrics.find((m) => m.metricType === "arr")?.value || 0
            ),
            customers: Number(
              revenueMetrics.find((m) => m.metricType === "customers")?.value ||
                0
            ),
            churnRate: Number(
              revenueMetrics.find((m) => m.metricType === "churn_rate")
                ?.value || 0
            ),
            ltv: Number(
              revenueMetrics.find((m) => m.metricType === "ltv")?.value || 0
            ),
            recentTransactions: [], // Would come from revenueEvents table
          }
        : null,
    engagement:
      engagementMetrics.length > 0
        ? {
            dau: Number(
              engagementMetrics.find((m) => m.metricType === "dau")?.value || 0
            ),
            wau: Number(
              engagementMetrics.find((m) => m.metricType === "wau")?.value || 0
            ),
            mau: Number(
              engagementMetrics.find((m) => m.metricType === "mau")?.value || 0
            ),
            retentionRate: Number(
              engagementMetrics.find((m) => m.metricType === "retention_rate")
                ?.value || 0
            ),
            topFeatures: [], // Would be populated from PostHog data
          }
        : null,
    email:
      emailMetrics.length > 0
        ? {
            subscribers: Number(
              emailMetrics.find((m) => m.metricType === "subscribers")?.value ||
                0
            ),
            openRate: Number(
              emailMetrics.find((m) => m.metricType === "email_opens")?.value ||
                0
            ),
            clickRate: Number(
              emailMetrics.find((m) => m.metricType === "email_clicks")
                ?.value || 0
            ),
            recentCampaigns: [], // Would be populated from email provider
          }
        : null,
    funnel: null, // Computed from cross-referencing traffic + signups + revenue
  };

  return c.json({
    success: true,
    data: unified,
  });
});

/**
 * GET /api/integrations/metrics - Query specific metrics
 */
app.get(
  "/metrics",
  zValidator(
    "query",
    MetricsQuerySchema.omit({ projectId: true }).extend({
      projectId: z.string(),
    })
  ),
  async (c) => {
    const query = c.req.valid("query");
    const db = drizzle(c.env.DB);

    let dbQuery = db
      .select()
      .from(syncedMetrics)
      .where(eq(syncedMetrics.projectId, query.projectId))
      .orderBy(desc(syncedMetrics.createdAt))
      .limit(query.limit);

    const metrics = await dbQuery;

    return c.json({
      success: true,
      data: {
        metrics: metrics.map((m) => ({
          ...m,
          metadata: m.metadata ? JSON.parse(m.metadata) : null,
        })),
      },
    });
  }
);

// ============================================
// Customer Profiles Endpoints
// ============================================

/**
 * GET /api/integrations/customers - List customer profiles
 */
app.get(
  "/customers",
  zValidator(
    "query",
    CustomersQuerySchema.omit({ projectId: true }).extend({
      projectId: z.string(),
    })
  ),
  async (c) => {
    const query = c.req.valid("query");
    const db = drizzle(c.env.DB);

    const customers = await db
      .select()
      .from(customerProfiles)
      .where(eq(customerProfiles.projectId, query.projectId))
      .orderBy(desc(customerProfiles.lifetimeValue))
      .limit(query.limit)
      .offset(query.offset);

    return c.json({
      success: true,
      data: {
        customers: customers.map((customer) => ({
          ...customer,
          externalIds: JSON.parse(customer.externalIds),
          segments: customer.segments ? JSON.parse(customer.segments) : null,
          tags: customer.tags ? JSON.parse(customer.tags) : null,
          metadata: customer.metadata ? JSON.parse(customer.metadata) : null,
        })),
      },
    });
  }
);

/**
 * GET /api/integrations/customers/:id - Get single customer profile
 */
app.get("/customers/:id", async (c) => {
  const customerId = c.req.param("id");
  const db = drizzle(c.env.DB);

  const [customer] = await db
    .select()
    .from(customerProfiles)
    .where(eq(customerProfiles.id, customerId));

  if (!customer) {
    return c.json(
      { success: false, error: "Customer not found", code: "NOT_FOUND" },
      404
    );
  }

  // Get customer's revenue events
  const events = await db
    .select()
    .from(revenueEvents)
    .where(eq(revenueEvents.externalCustomerId, customer.email))
    .orderBy(desc(revenueEvents.occurredAt))
    .limit(50);

  return c.json({
    success: true,
    data: {
      customer: {
        ...customer,
        externalIds: JSON.parse(customer.externalIds),
        segments: customer.segments ? JSON.parse(customer.segments) : null,
        tags: customer.tags ? JSON.parse(customer.tags) : null,
        metadata: customer.metadata ? JSON.parse(customer.metadata) : null,
      },
      revenueHistory: events,
    },
  });
});

// ============================================
// OAuth Initiation Endpoints
// ============================================

/**
 * GET /api/integrations/oauth/:provider - Get OAuth URL for provider
 */
app.get("/oauth/:provider", async (c) => {
  const provider = c.req.param("provider") as IntegrationProvider;
  const projectId = c.req.query("projectId");
  const redirectUrl =
    c.req.query("redirectUrl") || `${c.env.APP_URL}/integrations/callback`;

  const providerMeta = INTEGRATION_PROVIDERS_METADATA[provider];
  if (!providerMeta) {
    return c.json(
      { success: false, error: "Unknown provider", code: "UNKNOWN_PROVIDER" },
      400
    );
  }

  if (providerMeta.authType === "api_key") {
    return c.json(
      {
        success: false,
        error: "This provider uses API key authentication",
        code: "USE_API_KEY",
      },
      400
    );
  }

  // Generate state token for CSRF protection
  const state = nanoid();

  // Store state in KV for validation
  // await c.env.KV.put(`oauth_state:${state}`, JSON.stringify({ provider, projectId }), { expirationTtl: 600 })

  // Build OAuth URL based on provider
  let authUrl = "";

  switch (provider) {
    case "google_analytics":
      authUrl =
        `https://accounts.google.com/o/oauth2/v2/auth?` +
        `client_id=${c.env.GOOGLE_CLIENT_ID}&` +
        `redirect_uri=${encodeURIComponent(redirectUrl)}&` +
        `response_type=code&` +
        `scope=${encodeURIComponent("https://www.googleapis.com/auth/analytics.readonly")}&` +
        `state=${state}&` +
        `access_type=offline&` +
        `prompt=consent`;
      break;
    case "github":
      authUrl =
        `https://github.com/login/oauth/authorize?` +
        `client_id=${c.env.GITHUB_CLIENT_ID}&` +
        `redirect_uri=${encodeURIComponent(redirectUrl)}&` +
        `scope=${encodeURIComponent("repo read:user")}&` +
        `state=${state}`;
      break;
    case "twitter":
      // Twitter OAuth 2.0 PKCE flow
      authUrl =
        `https://twitter.com/i/oauth2/authorize?` +
        `response_type=code&` +
        `client_id=${c.env.TWITTER_CLIENT_ID}&` +
        `redirect_uri=${encodeURIComponent(redirectUrl)}&` +
        `scope=${encodeURIComponent("tweet.read users.read offline.access")}&` +
        `state=${state}&` +
        `code_challenge=challenge&` +
        `code_challenge_method=plain`;
      break;
    default:
      return c.json(
        {
          success: false,
          error: "OAuth not implemented for this provider",
          code: "NOT_IMPLEMENTED",
        },
        501
      );
  }

  return c.json({
    success: true,
    data: {
      authUrl,
      state,
      provider,
    },
  });
});

// ============================================
// OAuth Callback Endpoints
// ============================================

/**
 * GET /api/integrations/callback/:provider - OAuth callback handler
 */
app.get("/callback/:provider", async (c) => {
  const userId = c.get("auth").user.id;
  const provider = c.req.param("provider") as IntegrationProvider;
  const code = c.req.query("code");
  const state = c.req.query("state");
  const error = c.req.query("error");
  const projectId = c.req.query("projectId");
  const db = drizzle(c.env.DB);

  if (error) {
    return c.json(
      { success: false, error: `OAuth error: ${error}`, code: "OAUTH_ERROR" },
      400
    );
  }

  if (!code) {
    return c.json(
      {
        success: false,
        error: "No authorization code received",
        code: "NO_CODE",
      },
      400
    );
  }

  // TODO: Validate state token from KV storage
  // const storedState = await c.env.KV.get(`oauth_state:${state}`)
  // if (!storedState) { return error }

  try {
    let tokens: {
      accessToken: string;
      refreshToken?: string;
      expiresIn?: number;
    };
    let externalAccountId: string | null = null;
    let metadata: Record<string, any> = {};

    const redirectUri = `${c.env.APP_URL}/integrations/callback`;

    switch (provider) {
      case "google_analytics": {
        // Exchange code for tokens
        const { GA4Service } = await import("../lib/integrations/ga4-service");
        const result = await GA4Service.exchangeCodeForTokens(
          code,
          c.env.GOOGLE_CLIENT_ID!,
          c.env.GOOGLE_CLIENT_SECRET!,
          redirectUri
        );
        tokens = {
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
          expiresIn: result.expiresIn,
        };

        // Get available properties
        const properties = await GA4Service.getProperties(result.accessToken);
        if (properties.length > 0) {
          // Use first property by default
          externalAccountId = properties[0].propertyId;
          metadata = {
            propertyId: properties[0].propertyId,
            propertyName: properties[0].displayName,
            availableProperties: properties,
          };
        }
        break;
      }

      case "github": {
        // Exchange code for access token
        const tokenResponse = await fetch(
          "https://github.com/login/oauth/access_token",
          {
            method: "POST",
            headers: {
              Accept: "application/json",
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              client_id: c.env.GITHUB_CLIENT_ID,
              client_secret: c.env.GITHUB_CLIENT_SECRET,
              code,
            }),
          }
        );
        const tokenData = (await tokenResponse.json()) as any;
        if (tokenData.error) {
          throw new Error(tokenData.error_description || tokenData.error);
        }
        tokens = { accessToken: tokenData.access_token };

        // Get user info
        const userResponse = await fetch("https://api.github.com/user", {
          headers: { Authorization: `Bearer ${tokenData.access_token}` },
        });
        const userData = (await userResponse.json()) as any;
        externalAccountId = userData.login;
        metadata = { username: userData.login, name: userData.name };
        break;
      }

      default:
        return c.json(
          {
            success: false,
            error: "OAuth not implemented for this provider",
            code: "NOT_IMPLEMENTED",
          },
          501
        );
    }

    // Save integration
    const integrationId = nanoid();
    await db.insert(integrations).values({
      id: integrationId,
      userId,
      projectId: projectId || null,
      provider,
      status: "connected",
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken || null,
      tokenExpiresAt: tokens.expiresIn
        ? new Date(Date.now() + tokens.expiresIn * 1000)
        : null,
      externalAccountId,
      syncEnabled: true,
      syncFrequency: "hourly",
      metadata:
        Object.keys(metadata).length > 0 ? JSON.stringify(metadata) : null,
    });

    // Trigger initial sync
    await c.env.AI_QUEUE.send({
      type: "INTEGRATION_SYNC",
      integrationId,
      userId,
      provider,
      fullSync: true,
    });

    // Redirect to integrations page with success indicator
    const redirectParams = new URLSearchParams({ connected: provider });
    if (projectId) redirectParams.set("projectId", projectId);
    return c.redirect(
      `${c.env.APP_URL}/integrations?${redirectParams.toString()}`
    );
  } catch (err) {
    console.error("OAuth callback error:", err);
    return c.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "OAuth failed",
        code: "OAUTH_FAILED",
      },
      500
    );
  }
});

// ============================================
// API Key Validation Endpoints
// ============================================

/**
 * POST /api/integrations/validate-key - Validate API key before connecting
 */
app.post(
  "/validate-key",
  zValidator(
    "json",
    z.object({
      provider: z.enum([
        "stripe",
        "posthog",
        "plausible",
        "convertkit",
        "beehiiv",
        "resend",
        "lemonsqueezy",
        "paddle",
        "crisp",
      ]),
      apiKey: z.string().min(1),
      projectId: z.string().optional(),
      // Provider-specific config
      posthogProjectId: z.string().optional(),
      posthogHost: z.string().optional(),
    })
  ),
  async (c) => {
    const { provider, apiKey, posthogProjectId, posthogHost } =
      c.req.valid("json");

    try {
      let isValid = false;
      let accountInfo: Record<string, any> = {};

      switch (provider) {
        case "stripe": {
          const { createStripeService } =
            await import("../lib/integrations/stripe-service");
          const stripe = createStripeService(apiKey);
          isValid = await stripe.verifyConnection();
          if (isValid) {
            accountInfo = { verified: true };
          }
          break;
        }

        case "posthog": {
          if (!posthogProjectId) {
            return c.json(
              {
                success: false,
                error: "PostHog project ID is required",
                code: "MISSING_PROJECT_ID",
              },
              400
            );
          }
          const { createPostHogService } =
            await import("../lib/integrations/posthog-service");
          const posthog = createPostHogService(
            apiKey,
            posthogProjectId,
            posthogHost
          );
          isValid = await posthog.verifyConnection();
          if (isValid) {
            accountInfo = { projectId: posthogProjectId };
          }
          break;
        }

        case "plausible": {
          // Plausible uses simple API key validation
          const response = await fetch(
            "https://plausible.io/api/v1/stats/aggregate?site_id=test&period=day&metrics=visitors",
            {
              headers: { Authorization: `Bearer ${apiKey}` },
            }
          );
          isValid = response.status !== 401;
          break;
        }

        case "convertkit": {
          const response = await fetch(
            `https://api.convertkit.com/v3/account?api_secret=${apiKey}`
          );
          isValid = response.ok;
          if (isValid) {
            const data = (await response.json()) as any;
            accountInfo = {
              name: data.name,
              primaryEmail: data.primary_email_address,
            };
          }
          break;
        }

        default:
          // For other providers, assume valid if key format looks correct
          isValid = apiKey.length > 10;
      }

      return c.json({
        success: true,
        data: {
          valid: isValid,
          provider,
          accountInfo: isValid ? accountInfo : null,
        },
      });
    } catch (err) {
      return c.json({
        success: true,
        data: {
          valid: false,
          provider,
          error: err instanceof Error ? err.message : "Validation failed",
        },
      });
    }
  }
);

// ============================================
// Webhook Endpoints (for receiving provider webhooks)
// ============================================

/**
 * POST /api/integrations/webhooks/:provider - Receive provider webhooks
 */
app.post("/webhooks/:provider", async (c) => {
  const provider = c.req.param("provider");
  const payload = await c.req.json();

  // Verify webhook signature based on provider
  // This would be implemented per-provider

  // Queue webhook processing
  await c.env.AI_QUEUE.send({
    type: "PROCESS_WEBHOOK",
    provider,
    payload,
    receivedAt: new Date().toISOString(),
  });

  return c.json({ received: true });
});

export default app;
