export async function onRequestPost(context) {
  const { request, env } = context
  let body
  try {
    body = await request.json()
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid JSON' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    })
  }

  const name = String(body?.name || '').trim()
  const email = String(body?.email || '').trim()
  const phone = String(body?.phone || '').trim()
  const source = String(body?.source || 'create-profile').trim()
  const country = request.cf?.country || request.headers.get('CF-IPCountry') || 'Unknown'

  if (!email) {
    return new Response(JSON.stringify({ ok: false, error: 'Email is required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    })
  }

  const deliveries = []

  if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
    const text = `New Workly Lead (${country})\nName: ${name || 'N/A'}\nEmail: ${email}\nPhone: ${phone || 'N/A'}\nSource: ${source}`
    deliveries.push(
      fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text })
      }).catch(() => null)
    )
  }

  if (env.WEB3FORMS_ACCESS_KEY) {
    deliveries.push(
      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          access_key: env.WEB3FORMS_ACCESS_KEY,
          subject: `New Workly Job Seeker Lead (${country})`,
          name,
          email,
          phone,
          country,
          source
        })
      }).catch(() => null)
    )
  }

  if (env.LEAD_WEBHOOK_URL) {
    deliveries.push(
      fetch(env.LEAD_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, country, source, timestamp: new Date().toISOString() })
      }).catch(() => null)
    )
  }

  await Promise.all(deliveries)

  return new Response(JSON.stringify({ ok: true }), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' }
  })
}
