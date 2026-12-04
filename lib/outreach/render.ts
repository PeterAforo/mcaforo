import { outreachConfig } from './config'

export interface MergeFields {
  business_name: string
  city?: string | null
  business_type?: string | null
}

export function fillPlaceholders(text: string, f: MergeFields): string {
  return text
    .replace(/\{\{\s*business_name\s*\}\}/g, f.business_name)
    .replace(/\{\{\s*city\s*\}\}/g, f.city || 'your area')
    .replace(/\{\{\s*business_type\s*\}\}/g, f.business_type || 'business')
}

function esc(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

export function responseUrl(token: string, action?: string) {
  const { siteUrl } = outreachConfig()
  return `${siteUrl}/r/${token}${action ? `?a=${action}` : ''}`
}

export function unsubscribeUrl(token: string) {
  return `${outreachConfig().siteUrl}/api/outreach/unsubscribe/${token}`
}

export function whatsappUrl(text: string) {
  const { whatsappNumber } = outreachConfig()
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`
}

/** Why the person is getting this message (Data Protection Act: say where we got their details). */
function sourceLine(f: MergeFields, hasWebsite: boolean) {
  return `You're receiving this because ${f.business_name} is publicly listed on Google Maps${
    hasWebsite ? ' and its contact details appear on its own website' : ''
  }.`
}

export function renderEmail(opts: {
  subject: string
  body: string
  fields: MergeFields
  token: string
  hasWebsite: boolean
  offerTitle: string
}) {
  const c = outreachConfig()
  const subject = fillPlaceholders(opts.subject, opts.fields)
  const body = fillPlaceholders(opts.body, opts.fields).trim()
  const wa = whatsappUrl(`Hi McAforo, I got your message about ${opts.offerTitle} for ${opts.fields.business_name}.`)
  const interested = responseUrl(opts.token, 'interested')
  const notNow = responseUrl(opts.token, 'not_now')
  const unsub = responseUrl(opts.token, 'unsubscribe')
  const why = sourceLine(opts.fields, opts.hasWebsite)

  const paragraphs = body
    .split(/\n{2,}/)
    .map((p) => `<p style="margin:0 0 16px;line-height:1.6">${esc(p).replace(/\n/g, '<br>')}</p>`)
    .join('')

  const btn = (href: string, label: string, primary = false) =>
    `<a href="${href}" style="display:inline-block;margin:0 8px 8px 0;padding:11px 18px;border-radius:8px;font-weight:600;font-size:14px;text-decoration:none;${
      primary ? 'background:#1a1814;color:#faf7f0;' : 'background:#ffffff;color:#1a1814;border:1px solid #d9d2c3;'
    }">${label}</a>`

  const html = `<!DOCTYPE html><html><body style="margin:0;padding:0;background:#faf7f0">
<div style="max-width:560px;margin:0 auto;padding:32px 24px;font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#1a1814">
${paragraphs}
<div style="margin:24px 0 8px">
${btn(interested, 'Yes, I&#39;m interested', true)}${btn(wa, 'Chat on WhatsApp')}${btn(notNow, 'Not right now')}
</div>
<hr style="border:none;border-top:1px solid #e6dfcf;margin:28px 0 16px">
<p style="margin:0 0 6px;font-size:12px;line-height:1.5;color:#6b655a">${esc(why)}</p>
<p style="margin:0;font-size:12px;line-height:1.5;color:#6b655a">McAforo · ${esc(c.address)} · ${esc(c.phone)}<br>
Don't want to hear from us? <a href="${unsub}" style="color:#6b655a">Unsubscribe</a> and we'll never contact you again.</p>
</div></body></html>`

  const text = `${body}

Yes, I'm interested: ${interested}
Chat on WhatsApp: ${wa}
Not right now: ${notNow}

--
${why}
McAforo · ${c.address} · ${c.phone}
Unsubscribe: ${unsub}`

  return { subject, html, text }
}

export function renderSms(body: string, fields: MergeFields, token: string) {
  const text = fillPlaceholders(body, fields).trim()
  return `${text}\nReply or opt out: ${responseUrl(token)}`
}
