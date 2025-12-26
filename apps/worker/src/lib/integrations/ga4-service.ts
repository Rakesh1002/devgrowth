/**
 * Google Analytics 4 Integration Service
 *
 * Fetches traffic and acquisition metrics from GA4:
 * - Visitors (users, new users)
 * - Page views
 * - Sessions
 * - Bounce rate
 * - Traffic sources
 * - Conversions
 */

export interface GA4Metrics {
  visitors: number;
  newUsers: number;
  pageviews: number;
  sessions: number;
  bounceRate: number;
  avgSessionDuration: number;
  trafficSources: Array<{
    source: string;
    medium: string;
    visitors: number;
    sessions: number;
    conversions: number;
    conversionRate: number;
  }>;
  topPages: Array<{
    path: string;
    pageviews: number;
    avgTimeOnPage: number;
  }>;
  countries: Array<{
    country: string;
    visitors: number;
  }>;
  devices: Array<{
    device: string;
    visitors: number;
    percentage: number;
  }>;
}

interface GA4Credentials {
  accessToken: string;
  refreshToken?: string;
  propertyId: string;
}

export class GA4Service {
  private accessToken: string;
  private propertyId: string;
  private baseUrl = "https://analyticsdata.googleapis.com/v1beta";

  constructor(credentials: GA4Credentials) {
    this.accessToken = credentials.accessToken;
    this.propertyId = credentials.propertyId;
  }

  private async request<T>(endpoint: string, body: any): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorData = (await response
        .json()
        .catch(() => ({ error: { message: "Unknown error" } }))) as { error?: { message?: string } };
      throw new Error(`GA4 API error: ${errorData.error?.message || "Unknown"}`);
    }

    return response.json();
  }

  /**
   * Run a report query
   */
  async runReport(config: {
    metrics: string[];
    dimensions?: string[];
    dateRange?: { startDate: string; endDate: string };
    limit?: number;
  }): Promise<any> {
    const { metrics, dimensions = [], dateRange, limit = 1000 } = config;

    const response = await this.request<any>(
      `/properties/${this.propertyId}:runReport`,
      {
        metrics: metrics.map((name) => ({ name })),
        dimensions: dimensions.map((name) => ({ name })),
        dateRanges: [
          dateRange || {
            startDate: "30daysAgo",
            endDate: "today",
          },
        ],
        limit,
      }
    );

    return this.parseReportResponse(response, metrics, dimensions);
  }

  private parseReportResponse(
    response: any,
    metrics: string[],
    dimensions: string[]
  ): any[] {
    if (!response.rows) return [];

    return response.rows.map((row: any) => {
      const result: Record<string, any> = {};

      // Parse dimensions
      dimensions.forEach((dim, index) => {
        result[dim] = row.dimensionValues?.[index]?.value;
      });

      // Parse metrics
      metrics.forEach((metric, index) => {
        const value = row.metricValues?.[index]?.value;
        result[metric] = isNaN(Number(value)) ? value : Number(value);
      });

      return result;
    });
  }

  /**
   * Get overview metrics
   */
  async getOverviewMetrics(): Promise<{
    visitors: number;
    newUsers: number;
    pageviews: number;
    sessions: number;
    bounceRate: number;
    avgSessionDuration: number;
  }> {
    const response = await this.runReport({
      metrics: [
        "activeUsers",
        "newUsers",
        "screenPageViews",
        "sessions",
        "bounceRate",
        "averageSessionDuration",
      ],
    });

    const data = response[0] || {};

    return {
      visitors: data.activeUsers || 0,
      newUsers: data.newUsers || 0,
      pageviews: data.screenPageViews || 0,
      sessions: data.sessions || 0,
      bounceRate: (data.bounceRate || 0) * 100,
      avgSessionDuration: data.averageSessionDuration || 0,
    };
  }

  /**
   * Get traffic sources
   */
  async getTrafficSources(): Promise<GA4Metrics["trafficSources"]> {
    const response = await this.runReport({
      metrics: ["activeUsers", "sessions", "conversions"],
      dimensions: ["sessionSource", "sessionMedium"],
      limit: 20,
    });

    return response.map((row: any) => ({
      source: row.sessionSource || "(direct)",
      medium: row.sessionMedium || "(none)",
      visitors: row.activeUsers || 0,
      sessions: row.sessions || 0,
      conversions: row.conversions || 0,
      conversionRate:
        row.sessions > 0 ? ((row.conversions || 0) / row.sessions) * 100 : 0,
    }));
  }

  /**
   * Get top pages
   */
  async getTopPages(): Promise<GA4Metrics["topPages"]> {
    const response = await this.runReport({
      metrics: ["screenPageViews", "averageSessionDuration"],
      dimensions: ["pagePath"],
      limit: 20,
    });

    return response.map((row: any) => ({
      path: row.pagePath || "/",
      pageviews: row.screenPageViews || 0,
      avgTimeOnPage: row.averageSessionDuration || 0,
    }));
  }

  /**
   * Get countries
   */
  async getCountries(): Promise<GA4Metrics["countries"]> {
    const response = await this.runReport({
      metrics: ["activeUsers"],
      dimensions: ["country"],
      limit: 20,
    });

    return response.map((row: any) => ({
      country: row.country || "Unknown",
      visitors: row.activeUsers || 0,
    }));
  }

  /**
   * Get devices
   */
  async getDevices(): Promise<GA4Metrics["devices"]> {
    const response = await this.runReport({
      metrics: ["activeUsers"],
      dimensions: ["deviceCategory"],
    });

    const total = response.reduce(
      (sum: number, row: any) => sum + (row.activeUsers || 0),
      0
    );

    return response.map((row: any) => ({
      device: row.deviceCategory || "Unknown",
      visitors: row.activeUsers || 0,
      percentage: total > 0 ? ((row.activeUsers || 0) / total) * 100 : 0,
    }));
  }

  /**
   * Fetch all metrics
   */
  async fetchMetrics(): Promise<GA4Metrics> {
    const [overview, trafficSources, topPages, countries, devices] =
      await Promise.all([
        this.getOverviewMetrics(),
        this.getTrafficSources(),
        this.getTopPages(),
        this.getCountries(),
        this.getDevices(),
      ]);

    return {
      ...overview,
      trafficSources,
      topPages,
      countries,
      devices,
    };
  }

  /**
   * Verify credentials are valid
   */
  async verifyConnection(): Promise<boolean> {
    try {
      await this.runReport({
        metrics: ["activeUsers"],
        dateRange: { startDate: "1daysAgo", endDate: "today" },
      });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Refresh access token using refresh token
   */
  static async refreshAccessToken(
    refreshToken: string,
    clientId: string,
    clientSecret: string
  ): Promise<{ accessToken: string; expiresIn: number }> {
    const response = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: refreshToken,
        client_id: clientId,
        client_secret: clientSecret,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to refresh GA4 access token");
    }

    const data = (await response.json()) as { access_token: string; expires_in: number };

    return {
      accessToken: data.access_token,
      expiresIn: data.expires_in,
    };
  }

  /**
   * Exchange auth code for tokens
   */
  static async exchangeCodeForTokens(
    code: string,
    clientId: string,
    clientSecret: string,
    redirectUri: string
  ): Promise<{
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
  }> {
    const response = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to exchange code for tokens");
    }

    const data = (await response.json()) as { access_token: string; refresh_token: string; expires_in: number };

    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresIn: data.expires_in,
    };
  }

  /**
   * Get available GA4 properties
   */
  static async getProperties(
    accessToken: string
  ): Promise<Array<{ name: string; displayName: string; propertyId: string }>> {
    const response = await fetch(
      "https://analyticsadmin.googleapis.com/v1beta/accounts/-/properties",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch GA4 properties");
    }

    const data = (await response.json()) as { properties?: Array<{ name: string; displayName: string }> };

    return (data.properties || []).map((prop) => ({
      name: prop.name,
      displayName: prop.displayName,
      propertyId: prop.name.replace("properties/", ""),
    }));
  }
}

export function createGA4Service(credentials: GA4Credentials): GA4Service {
  return new GA4Service(credentials);
}
