/**
 * Stripe Integration Service
 * 
 * Fetches revenue metrics from Stripe API:
 * - MRR/ARR
 * - Active subscriptions
 * - Churn rate
 * - LTV
 * - Recent transactions
 */

import type { Env } from '../../types/env'

export interface StripeMetrics {
  mrr: number // in cents
  arr: number // in cents
  activeSubscriptions: number
  totalCustomers: number
  churnRate: number // percentage
  ltv: number // in cents
  arpu: number // in cents
  trialConversions: {
    started: number
    converted: number
    rate: number
  }
  revenueByPlan: Array<{
    planId: string
    planName: string
    mrr: number
    customers: number
  }>
  recentTransactions: Array<{
    id: string
    amount: number
    currency: string
    email: string
    type: 'payment' | 'refund' | 'subscription'
    status: string
    createdAt: Date
  }>
}

export interface StripeCustomer {
  id: string
  email: string
  name: string | null
  subscriptionStatus: string | null
  currentMrr: number
  ltv: number
  createdAt: Date
  metadata: Record<string, string>
}

export class StripeService {
  private apiKey: string
  private baseUrl = 'https://api.stripe.com/v1'

  constructor(apiKey: string) {
    this.apiKey = apiKey
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
        ...options.headers,
      },
    })

    if (!response.ok) {
      const errorData = (await response.json().catch(() => ({ message: 'Unknown error' }))) as { error?: { message?: string }; message?: string }
      throw new Error(`Stripe API error: ${errorData.error?.message || errorData.message}`)
    }

    return response.json()
  }

  /**
   * Fetch all active subscriptions
   */
  async getSubscriptions(limit = 100): Promise<any[]> {
    const subscriptions: any[] = []
    let hasMore = true
    let startingAfter: string | undefined

    while (hasMore && subscriptions.length < 1000) {
      const params = new URLSearchParams({
        status: 'active',
        limit: String(Math.min(limit, 100)),
        expand: ['data.customer', 'data.plan.product'].join(','),
      })
      if (startingAfter) {
        params.set('starting_after', startingAfter)
      }

      const response = await this.request<{ data: any[]; has_more: boolean }>(
        `/subscriptions?${params.toString()}`
      )

      subscriptions.push(...response.data)
      hasMore = response.has_more

      if (response.data.length > 0) {
        startingAfter = response.data[response.data.length - 1].id
      }
    }

    return subscriptions
  }

  /**
   * Fetch customers
   */
  async getCustomers(limit = 100): Promise<any[]> {
    const customers: any[] = []
    let hasMore = true
    let startingAfter: string | undefined

    while (hasMore && customers.length < 1000) {
      const params = new URLSearchParams({
        limit: String(Math.min(limit, 100)),
      })
      if (startingAfter) {
        params.set('starting_after', startingAfter)
      }

      const response = await this.request<{ data: any[]; has_more: boolean }>(
        `/customers?${params.toString()}`
      )

      customers.push(...response.data)
      hasMore = response.has_more

      if (response.data.length > 0) {
        startingAfter = response.data[response.data.length - 1].id
      }
    }

    return customers
  }

  /**
   * Fetch recent charges/payments
   */
  async getRecentCharges(days = 30): Promise<any[]> {
    const since = Math.floor(Date.now() / 1000) - days * 24 * 60 * 60
    
    const params = new URLSearchParams({
      limit: '100',
      'created[gte]': String(since),
    })

    const response = await this.request<{ data: any[] }>(
      `/charges?${params.toString()}`
    )

    return response.data
  }

  /**
   * Fetch cancelled subscriptions for churn calculation
   */
  async getCancelledSubscriptions(days = 30): Promise<any[]> {
    const since = Math.floor(Date.now() / 1000) - days * 24 * 60 * 60
    
    const params = new URLSearchParams({
      status: 'canceled',
      limit: '100',
      'created[gte]': String(since),
    })

    const response = await this.request<{ data: any[] }>(
      `/subscriptions?${params.toString()}`
    )

    return response.data
  }

  /**
   * Fetch and calculate all metrics
   */
  async fetchMetrics(): Promise<StripeMetrics> {
    // Fetch all required data in parallel
    const [activeSubscriptions, customers, recentCharges, cancelledSubs] = await Promise.all([
      this.getSubscriptions(),
      this.getCustomers(),
      this.getRecentCharges(30),
      this.getCancelledSubscriptions(30),
    ])

    // Calculate MRR
    let mrr = 0
    const planBreakdown: Record<string, { mrr: number; customers: number; name: string }> = {}

    for (const sub of activeSubscriptions) {
      const planMrr = this.calculateMRR(sub)
      mrr += planMrr

      const planId = sub.plan?.id || 'unknown'
      const planName = sub.plan?.nickname || sub.plan?.product?.name || 'Unknown Plan'
      
      if (!planBreakdown[planId]) {
        planBreakdown[planId] = { mrr: 0, customers: 0, name: planName }
      }
      planBreakdown[planId].mrr += planMrr
      planBreakdown[planId].customers += 1
    }

    // Calculate ARR
    const arr = mrr * 12

    // Calculate LTV (simple: MRR * avg customer lifespan)
    // Using 24 months as a default lifespan estimate
    const avgMonthsRetained = 24
    const ltv = Math.round(mrr / Math.max(activeSubscriptions.length, 1) * avgMonthsRetained)

    // Calculate ARPU
    const arpu = Math.round(mrr / Math.max(activeSubscriptions.length, 1))

    // Calculate churn rate
    const activeAtStartOfMonth = activeSubscriptions.length + cancelledSubs.length
    const churnRate = activeAtStartOfMonth > 0
      ? (cancelledSubs.length / activeAtStartOfMonth) * 100
      : 0

    // Trial conversions (simplified - would need more data)
    const trialsStarted = activeSubscriptions.filter((s) => s.trial_start).length
    const trialsConverted = activeSubscriptions.filter(
      (s) => s.trial_start && s.status === 'active'
    ).length

    // Recent transactions
    const recentTransactions: StripeMetrics['recentTransactions'] = recentCharges
      .slice(0, 20)
      .map((charge) => ({
        id: charge.id as string,
        amount: charge.amount as number,
        currency: charge.currency as string,
        email: (charge.billing_details?.email || charge.receipt_email || 'unknown') as string,
        type: (charge.refunded ? 'refund' : 'payment') as 'refund' | 'payment' | 'subscription',
        status: charge.status as string,
        createdAt: new Date(charge.created * 1000),
      }))

    // Revenue by plan
    const revenueByPlan = Object.entries(planBreakdown).map(([planId, data]) => ({
      planId,
      planName: data.name,
      mrr: data.mrr,
      customers: data.customers,
    }))

    return {
      mrr,
      arr,
      activeSubscriptions: activeSubscriptions.length,
      totalCustomers: customers.length,
      churnRate: Math.round(churnRate * 100) / 100,
      ltv,
      arpu,
      trialConversions: {
        started: trialsStarted,
        converted: trialsConverted,
        rate: trialsStarted > 0 ? (trialsConverted / trialsStarted) * 100 : 0,
      },
      revenueByPlan,
      recentTransactions,
    }
  }

  /**
   * Calculate MRR for a subscription
   */
  private calculateMRR(subscription: any): number {
    const amount = subscription.plan?.amount || 0
    const interval = subscription.plan?.interval || 'month'
    const intervalCount = subscription.plan?.interval_count || 1
    const quantity = subscription.quantity || 1

    let monthlyAmount = amount * quantity

    // Normalize to monthly
    switch (interval) {
      case 'year':
        monthlyAmount = monthlyAmount / (12 * intervalCount)
        break
      case 'week':
        monthlyAmount = (monthlyAmount * 52) / (12 * intervalCount)
        break
      case 'day':
        monthlyAmount = (monthlyAmount * 365) / (12 * intervalCount)
        break
      case 'month':
      default:
        monthlyAmount = monthlyAmount / intervalCount
    }

    return Math.round(monthlyAmount)
  }

  /**
   * Fetch customer profiles for CDP
   */
  async fetchCustomerProfiles(): Promise<StripeCustomer[]> {
    const [customers, subscriptions, charges] = await Promise.all([
      this.getCustomers(),
      this.getSubscriptions(),
      this.getRecentCharges(365), // Last year
    ])

    // Map subscriptions by customer
    const subsByCustomer = new Map<string, any[]>()
    for (const sub of subscriptions) {
      const customerId = typeof sub.customer === 'string' ? sub.customer : sub.customer?.id
      if (!subsByCustomer.has(customerId)) {
        subsByCustomer.set(customerId, [])
      }
      subsByCustomer.get(customerId)!.push(sub)
    }

    // Calculate LTV by customer
    const ltvByCustomer = new Map<string, number>()
    for (const charge of charges) {
      if (charge.status !== 'succeeded') continue
      const customerId = typeof charge.customer === 'string' ? charge.customer : charge.customer?.id
      if (!customerId) continue
      ltvByCustomer.set(customerId, (ltvByCustomer.get(customerId) || 0) + charge.amount)
    }

    return customers.map((customer) => {
      const subs = subsByCustomer.get(customer.id) || []
      const activeSub = subs.find((s) => s.status === 'active')
      
      let currentMrr = 0
      if (activeSub) {
        currentMrr = this.calculateMRR(activeSub)
      }

      return {
        id: customer.id,
        email: customer.email,
        name: customer.name,
        subscriptionStatus: activeSub?.status || 'none',
        currentMrr,
        ltv: ltvByCustomer.get(customer.id) || 0,
        createdAt: new Date(customer.created * 1000),
        metadata: customer.metadata || {},
      }
    })
  }

  /**
   * Verify API key is valid
   */
  async verifyConnection(): Promise<boolean> {
    try {
      await this.request('/balance')
      return true
    } catch {
      return false
    }
  }
}

export function createStripeService(apiKey: string): StripeService {
  return new StripeService(apiKey)
}

