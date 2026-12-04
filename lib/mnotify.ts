import { getProvider } from '@/lib/integrations'

const MNOTIFY_BASE_URL = 'https://apps.mnotify.net/smsapi'

interface SMSOptions {
  to: string | string[]
  message: string
  senderId?: string
}

interface SMSResponse {
  status: string
  code: string
  message: string
  balance?: number
}

async function smsConfig() {
  const p = await getProvider('SMS', 'mnotify')
  const cfg = p?.config ?? {}
  const str = (v: unknown) => (typeof v === 'string' ? v : '')
  return {
    apiKey: str(cfg.apiKey) || process.env.MNOTIFY_API_KEY || '',
    senderId: str(cfg.senderId) || process.env.MNOTIFY_SENDER_ID || 'McAforo',
    baseUrl: str(cfg.baseUrl) || MNOTIFY_BASE_URL,
  }
}

export async function sendSMS(options: SMSOptions): Promise<SMSResponse> {
  const recipients = Array.isArray(options.to) ? options.to : [options.to]
  const cfg = await smsConfig()

  if (process.env.NODE_ENV === 'development') {
    console.log('SMS would be sent:', {
      to: recipients,
      message: options.message,
      senderId: options.senderId || cfg.senderId,
    })
    return {
      status: 'success',
      code: '1000',
      message: 'SMS sent (development mode)',
    }
  }

  if (!cfg.apiKey) {
    return { status: 'error', code: 'NO_KEY', message: 'SMS provider is not configured' }
  }

  const params = new URLSearchParams({
    key: cfg.apiKey,
    to: recipients.join(','),
    msg: options.message,
    sender_id: options.senderId || cfg.senderId,
  })

  const response = await fetch(`${cfg.baseUrl}?${params.toString()}`)
  const data = await response.json()

  return data
}

export async function sendOTP(phone: string, code: string): Promise<SMSResponse> {
  return sendSMS({
    to: phone,
    message: `Your McAforo verification code is: ${code}. This code expires in 10 minutes.`,
  })
}

export async function sendPaymentNotification(
  phone: string,
  amount: number,
  currency: string,
  invoiceId: string
): Promise<SMSResponse> {
  return sendSMS({
    to: phone,
    message: `McAforo: Payment of ${currency} ${amount.toFixed(2)} received for invoice ${invoiceId}. Thank you for your business!`,
  })
}

export async function sendTicketNotification(
  phone: string,
  ticketId: string,
  status: string
): Promise<SMSResponse> {
  return sendSMS({
    to: phone,
    message: `McAforo: Your support ticket ${ticketId} has been updated to: ${status}. Log in to view details.`,
  })
}
