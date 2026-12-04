import crypto from 'crypto'

import { getProvider } from '@/lib/integrations'

/**
 * theTeller.net standard checkout.
 * Docs: https://www.theteller.net/documentation
 *
 * - POST {checkoutBase}/initiate with HTTP Basic (apiuser:apiKey) returns a
 *   hosted `checkout_url` the customer is redirected to.
 * - GET {apiBase}/v1.1/users/transactions/{transaction_id}/status (header
 *   Merchant-Id) returns the final status; success code is '000' / 'approved'.
 *
 * Credentials come from Admin → Integrations → theTeller, with THETELLER_*
 * env vars as fallback.
 */

const str = (v: unknown) => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '')

export interface ThetellerConfig {
  merchantId: string
  apiUser: string
  apiKey: string
  environment: 'test' | 'live'
  apiBase: string
  checkoutBase: string
}

export async function thetellerConfig(): Promise<ThetellerConfig> {
  const p = await getProvider('PAYMENT', 'theteller')
  const cfg = p?.config ?? {}
  const env = (str(cfg.environment) || process.env.THETELLER_ENV || 'test').toLowerCase()
  const environment = env === 'live' ? 'live' : 'test'
  const apiKey =
    str(cfg.apiKey) ||
    (environment === 'test'
      ? process.env.THETELLER_TEST_API_KEY || process.env.THETELLER_API_KEY || ''
      : process.env.THETELLER_API_KEY || '')
  return {
    merchantId: str(cfg.merchantId) || process.env.THETELLER_MERCHANT_ID || '',
    apiUser: str(cfg.apiUser) || process.env.THETELLER_API_USER || '',
    apiKey,
    environment,
    apiBase:
      str(cfg.apiBase) ||
      process.env.THETELLER_API_BASE ||
      (environment === 'live' ? 'https://prod.theteller.net' : 'https://test.theteller.net'),
    checkoutBase:
      str(cfg.checkoutBase) ||
      process.env.THETELLER_CHECKOUT_BASE ||
      (environment === 'live' ? 'https://checkout.theteller.net' : 'https://checkout-test.theteller.net'),
  }
}

export function thetellerReady(c: ThetellerConfig): { ok: boolean; reason?: string } {
  if (!c.merchantId || !c.apiUser || !c.apiKey) {
    return { ok: false, reason: 'theTeller is not configured (merchant ID, API username and API key required)' }
  }
  return { ok: true }
}

/** theTeller requires a unique 12-digit numeric transaction id. */
export function generateTransactionId(): string {
  // 12 digits: 8-digit epoch-seconds-ish prefix + 4 random digits keeps it
  // numeric, unique enough for checkout references, and sortable.
  const ts = String(Date.now()).slice(-8)
  const rand = String(crypto.randomInt(0, 10000)).padStart(4, '0')
  return `${ts}${rand}`
}

export async function initializeCheckout(opts: {
  amount: number
  email: string
  description: string
  redirectUrl: string
  transactionId?: string
}): Promise<{ paymentLink: string; transactionId: string }> {
  const c = await thetellerConfig()
  const ready = thetellerReady(c)
  if (!ready.ok) throw new Error(ready.reason)

  const transactionId = opts.transactionId ?? generateTransactionId()
  const res = await fetch(`${c.checkoutBase}/initiate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Basic ${Buffer.from(`${c.apiUser}:${c.apiKey}`).toString('base64')}`,
      'Cache-Control': 'no-cache',
    },
    body: JSON.stringify({
      merchant_id: c.merchantId,
      transaction_id: transactionId,
      desc: opts.description.slice(0, 100),
      amount: opts.amount.toFixed(2),
      redirect_url: opts.redirectUrl,
      email: opts.email,
    }),
  })

  const data = await res.json().catch(() => ({}))
  const checkoutUrl = data?.checkout_url ?? data?.data?.checkout_url ?? data?.payment_link
  if (!res.ok || data?.status !== 'success' || !checkoutUrl) {
    throw new Error(`theTeller initiate failed: ${data?.reason ?? data?.message ?? `HTTP ${res.status}`}`)
  }
  return { paymentLink: checkoutUrl, transactionId }
}

export interface ThetellerStatus {
  status: 'successful' | 'failed' | 'pending'
  raw: Record<string, unknown>
}

/** Poll the transaction status endpoint until the result is final. */
export async function verifyTransactionStatus(transactionId: string): Promise<ThetellerStatus> {
  const c = await thetellerConfig()
  const ready = thetellerReady(c)
  if (!ready.ok) throw new Error(ready.reason)

  const res = await fetch(`${c.apiBase}/v1.1/users/transactions/${transactionId}/status`, {
    headers: {
      'Content-Type': 'application/json',
      'Merchant-Id': c.merchantId,
      Authorization: `Basic ${Buffer.from(`${c.apiUser}:${c.apiKey}`).toString('base64')}`,
      'Cache-Control': 'no-cache',
    },
    cache: 'no-store',
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(`theTeller status check failed: HTTP ${res.status}`)
  }

  const payload = (data?.data ?? data) as Record<string, unknown>
  const code = String(payload?.code ?? payload?.response_code ?? '')
  const status = String(payload?.status ?? '').toLowerCase()
  const approved = code === '000' || status === 'approved' || status === 'successful' || status === 'success'
  const failed = ['failed', 'cancelled', 'canceled', 'declined', 'reversed'].includes(status) || ['001', '002', '006'].includes(code)

  return {
    status: approved ? 'successful' : failed ? 'failed' : 'pending',
    raw: data,
  }
}
