import { outreachConfig } from './config'

/** Send one email through Brevo's transactional API. */
export async function sendBrevoEmail(opts: {
  to: string
  toName?: string
  subject: string
  html: string
  text: string
  unsubscribeUrl: string
  tags?: string[]
}): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const c = outreachConfig()
  if (!c.brevoApiKey || !c.fromEmail) return { ok: false, error: 'Email sending is not configured' }
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': c.brevoApiKey, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      sender: { email: c.fromEmail, name: c.fromName },
      to: [{ email: opts.to, ...(opts.toName ? { name: opts.toName.slice(0, 70) } : {}) }],
      replyTo: { email: c.replyTo },
      subject: opts.subject,
      htmlContent: opts.html,
      textContent: opts.text,
      tags: opts.tags,
      headers: {
        'List-Unsubscribe': `<${opts.unsubscribeUrl}>, <mailto:${c.replyTo}?subject=unsubscribe>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      },
    }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) return { ok: false, error: `Brevo ${res.status}: ${data?.message ?? 'error'}` }
  return { ok: true, id: String(data.messageId ?? '') }
}
