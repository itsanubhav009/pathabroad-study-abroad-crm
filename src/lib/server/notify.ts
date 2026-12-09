import "server-only"

/**
 * Adapters, each off until its env vars are set.
 *  - RESEND_API_KEY + RESEND_FROM + TEAM_EMAIL: email the counselling team each new lead
 *  - CRM_WEBHOOK_URL (+ CRM_WEBHOOK_SECRET): POST each lead to a real CRM, Zapier or n8n
 *  - WHATSAPP_TOKEN + WHATSAPP_PHONE_NUMBER_ID: send the first-contact template
 */
export async function sendEmail(to: string[], subject: string, text: string, replyTo?: string): Promise<boolean | null> {
  const { RESEND_API_KEY, RESEND_FROM } = process.env
  if (!RESEND_API_KEY || !RESEND_FROM) return null
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: RESEND_FROM, to, subject, text, ...(replyTo ? { reply_to: replyTo } : {}) }),
  })
  return res.ok
}

export async function postWebhook(event: string, data: unknown): Promise<boolean | null> {
  const { CRM_WEBHOOK_URL, CRM_WEBHOOK_SECRET } = process.env
  if (!CRM_WEBHOOK_URL) return null
  const res = await fetch(CRM_WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(CRM_WEBHOOK_SECRET ? { Authorization: `Bearer ${CRM_WEBHOOK_SECRET}` } : {}) },
    body: JSON.stringify({ event, data, source: "pathabroad-site" }),
  })
  return res.ok
}

/** WhatsApp Cloud API template send. Templates must be approved in the Meta console first. */
export async function sendWhatsApp(to: string, template: string, params: string[]): Promise<boolean | null> {
  const { WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID } = process.env
  if (!WHATSAPP_TOKEN || !WHATSAPP_PHONE_NUMBER_ID) return null
  const res = await fetch(`https://graph.facebook.com/v21.0/${WHATSAPP_PHONE_NUMBER_ID}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${WHATSAPP_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp", to, type: "template",
      template: { name: template, language: { code: "en" }, components: [{ type: "body", parameters: params.map((text) => ({ type: "text", text })) }] },
    }),
  })
  return res.ok
}

export async function captureLead(data: { name: string; email: string; phone: string; summary: string }) {
  const results: (boolean | null)[] = [await postWebhook("lead.created", data)]
  const to = process.env.TEAM_EMAIL
  if (to) results.push(await sendEmail([to], `New lead: ${data.name}`, data.summary, data.email))
  const attempted = results.filter((r) => r !== null)
  return attempted.length === 0 ? ("demo" as const) : attempted.every(Boolean) ? ("live" as const) : ("partial" as const)
}
