/**
 * WhatsApp Business Platform (Meta Cloud API) — template messages only.
 *
 * Business-initiated WhatsApp messages must use a template that Meta has
 * approved, and may only go to people who opted in. We therefore only ever
 * send to client users who switched WhatsApp on in their portal settings.
 *
 * Config (Admin → Integrations → "WhatsApp", or env fallbacks):
 *   accessToken, phoneNumberId, templateLanguage (default "en"),
 *   templateInvoiceReminder, templatePaymentReceived, templateMilestoneCompleted
 * Each template's body variables are filled in the order documented at the
 * call site ({{1}}, {{2}}, …).
 */
import { getSecret } from '@/lib/integrations'

export type WhatsAppTemplateKey = 'templateInvoiceReminder' | 'templatePaymentReceived' | 'templateMilestoneCompleted'

export async function whatsappConfigured(key: WhatsAppTemplateKey): Promise<boolean> {
  const [token, phoneId, template] = await Promise.all([
    getSecret('OTHER', 'whatsapp', 'accessToken'),
    getSecret('OTHER', 'whatsapp', 'phoneNumberId'),
    getSecret('OTHER', 'whatsapp', key),
  ])
  return !!(token && phoneId && template)
}

export async function sendWhatsAppTemplate(opts: {
  to: string // E.164, with or without +
  template: WhatsAppTemplateKey
  params: string[]
}): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const [token, phoneId, name, lang] = await Promise.all([
    getSecret('OTHER', 'whatsapp', 'accessToken'),
    getSecret('OTHER', 'whatsapp', 'phoneNumberId'),
    getSecret('OTHER', 'whatsapp', opts.template),
    getSecret('OTHER', 'whatsapp', 'templateLanguage'),
  ])
  if (!token || !phoneId || !name) return { ok: false, error: 'WhatsApp is not configured' }
  const res = await fetch(`https://graph.facebook.com/v21.0/${encodeURIComponent(phoneId)}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: opts.to.replace(/\D/g, ''),
      type: 'template',
      template: {
        name,
        language: { code: lang || 'en' },
        components: [
          { type: 'body', parameters: opts.params.map((text) => ({ type: 'text', text: text.slice(0, 1000) })) },
        ],
      },
    }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) return { ok: false, error: `WhatsApp ${res.status}: ${data?.error?.message ?? 'error'}` }
  return { ok: true, id: String(data?.messages?.[0]?.id ?? '') }
}
