/**
 * PostHog Integration Service
 *
 * Fetches user behavior metrics from PostHog API:
 * - DAU/WAU/MAU
 * - Feature usage
 * - Retention rates
 * - Funnel conversions
 * - Recent events
 */

export interface PostHogMetrics {
  dau: number;
  wau: number;
  mau: number;
  activeUsers: number;
  totalUsers: number;
  retentionRate: number;
  avgSessionDuration: number;
  topFeatures: Array<{
    feature: string;
    usage: number;
    uniqueUsers: number;
  }>;
  funnels: Array<{
    name: string;
    steps: string[];
    conversionRate: number;
  }>;
  recentEvents: Array<{
    event: string;
    distinctId: string;
    timestamp: Date;
    properties: Record<string, any>;
  }>;
}

export interface PostHogUser {
  distinctId: string;
  email?: string;
  name?: string;
  firstSeen: Date;
  lastSeen: Date;
  totalEvents: number;
  properties: Record<string, any>;
}

export class PostHogService {
  private apiKey: string;
  private projectId: string;
  private host: string;

  constructor(
    apiKey: string,
    projectId: string,
    host = "https://app.posthog.com"
  ) {
    this.apiKey = apiKey;
    this.projectId = projectId;
    this.host = host;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.host}/api/projects/${this.projectId}${endpoint}`;

    const response = await fetch(url, {
      ...options,
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorData = (await response
        .json()
        .catch(() => ({ detail: "Unknown error" }))) as { detail?: string; message?: string };
      throw new Error(
        `PostHog API error: ${errorData.detail || errorData.message || "Unknown"}`
      );
    }

    return response.json();
  }

  /**
   * Get insights/trends data
   */
  async getTrends(
    events: string[],
    dateFrom: string = "-30d",
    dateTo: string = "now"
  ): Promise<any> {
    const response = await this.request<any>("/insights/trend/", {
      method: "POST",
      body: JSON.stringify({
        events: events.map((event) => ({
          id: event,
          name: event,
          type: "events",
          math: "dau",
        })),
        date_from: dateFrom,
        date_to: dateTo,
        interval: "day",
      }),
    });

    return response;
  }

  /**
   * Get active users (DAU/WAU/MAU)
   */
  async getActiveUsers(): Promise<{ dau: number; wau: number; mau: number }> {
    // Get unique users for different time periods
    const [daily, weekly, monthly] = await Promise.all([
      this.getUniqueUsers("-1d", "now"),
      this.getUniqueUsers("-7d", "now"),
      this.getUniqueUsers("-30d", "now"),
    ]);

    return {
      dau: daily,
      wau: weekly,
      mau: monthly,
    };
  }

  private async getUniqueUsers(
    dateFrom: string,
    dateTo: string
  ): Promise<number> {
    try {
      const response = await this.request<any>("/insights/trend/", {
        method: "POST",
        body: JSON.stringify({
          events: [
            {
              id: "$pageview",
              name: "$pageview",
              type: "events",
              math: "dau",
            },
          ],
          date_from: dateFrom,
          date_to: dateTo,
          interval: "day",
        }),
      });

      // Sum unique users across all days
      const data = response.result?.[0]?.data || [];
      return data.reduce((sum: number, count: number) => sum + count, 0);
    } catch {
      return 0;
    }
  }

  /**
   * Get feature usage
   */
  async getFeatureUsage(
    features: string[] = []
  ): Promise<PostHogMetrics["topFeatures"]> {
    // Get event definitions first if no features specified
    if (features.length === 0) {
      try {
        const events = await this.request<{ results: any[] }>(
          "/event_definitions/"
        );
        features = events.results
          .filter((e) => !e.name.startsWith("$"))
          .slice(0, 20)
          .map((e) => e.name);
      } catch {
        features = [];
      }
    }

    if (features.length === 0) {
      return [];
    }

    try {
      const response = await this.request<any>("/insights/trend/", {
        method: "POST",
        body: JSON.stringify({
          events: features.map((feature) => ({
            id: feature,
            name: feature,
            type: "events",
            math: "total",
          })),
          date_from: "-30d",
          date_to: "now",
          interval: "month",
        }),
      });

      return (response.result || []).map((result: any) => ({
        feature: result.label,
        usage: result.aggregated_value || 0,
        uniqueUsers: result.count || 0,
      }));
    } catch {
      return [];
    }
  }

  /**
   * Get retention data
   */
  async getRetention(): Promise<number> {
    try {
      const response = await this.request<any>("/insights/", {
        method: "POST",
        body: JSON.stringify({
          insight: "RETENTION",
          date_from: "-30d",
          date_to: "now",
          target_entity: {
            id: "$pageview",
            type: "events",
          },
          returning_entity: {
            id: "$pageview",
            type: "events",
          },
          retention_type: "retention_first_time",
        }),
      });

      // Get week 1 retention
      const data = response.result?.data?.[0] || [];
      if (data.length > 1) {
        const initial = data[0]?.count || 1;
        const retained = data[1]?.count || 0;
        return Math.round((retained / initial) * 100);
      }
      return 0;
    } catch {
      return 0;
    }
  }

  /**
   * Get recent events
   */
  async getRecentEvents(limit = 100): Promise<PostHogMetrics["recentEvents"]> {
    try {
      const response = await this.request<{ results: any[] }>(
        `/events/?limit=${limit}`
      );

      return response.results.map((event) => ({
        event: event.event,
        distinctId: event.distinct_id,
        timestamp: new Date(event.timestamp),
        properties: event.properties || {},
      }));
    } catch {
      return [];
    }
  }

  /**
   * Get persons (users)
   */
  async getPersons(limit = 100): Promise<PostHogUser[]> {
    try {
      const response = await this.request<{ results: any[] }>(
        `/persons/?limit=${limit}`
      );

      return response.results.map((person) => ({
        distinctId: person.distinct_ids?.[0] || person.id,
        email: person.properties?.email,
        name: person.properties?.name,
        firstSeen: new Date(person.created_at),
        lastSeen: new Date(person.properties?.$last_seen || person.created_at),
        totalEvents: 0, // Would need additional query
        properties: person.properties || {},
      }));
    } catch {
      return [];
    }
  }

  /**
   * Fetch all metrics
   */
  async fetchMetrics(): Promise<PostHogMetrics> {
    const [activeUsers, topFeatures, retentionRate, recentEvents] =
      await Promise.all([
        this.getActiveUsers(),
        this.getFeatureUsage(),
        this.getRetention(),
        this.getRecentEvents(50),
      ]);

    return {
      dau: activeUsers.dau,
      wau: activeUsers.wau,
      mau: activeUsers.mau,
      activeUsers: activeUsers.mau,
      totalUsers: activeUsers.mau, // Would need total count query
      retentionRate,
      avgSessionDuration: 0, // Would need session recording data
      topFeatures,
      funnels: [], // Would need funnel definitions
      recentEvents,
    };
  }

  /**
   * Verify API key is valid
   */
  async verifyConnection(): Promise<boolean> {
    try {
      await this.request("/event_definitions/?limit=1");
      return true;
    } catch {
      return false;
    }
  }
}

export function createPostHogService(
  apiKey: string,
  projectId: string,
  host?: string
): PostHogService {
  return new PostHogService(apiKey, projectId, host);
}
