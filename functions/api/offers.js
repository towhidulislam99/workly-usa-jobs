const JOB_KEYWORDS = /job|work|career|hire|hiring|remote|delivery|driver|warehouse|nurse|medical|retail|cleaner|cleaning|survey|tester|gift|reward|cash|income|apply/i

function normalizeAdBlue(raw) {
  const list = Array.isArray(raw) ? raw : Array.isArray(raw?.offers) ? raw.offers : []
  return list
    .filter((item) => item?.url)
    .map((item, idx) => ({
      id: `abm-${item.id || idx}`,
      source: 'adbluemedia',
      title: String(item.anchor || item.name || item.title || 'Verified Local Opportunity').trim(),
      description: String(item.conversion || item.description || 'Complete the quick partner registration to review local availability.').trim(),
      url: item.url,
      payout: Number.parseFloat(item.payout || 0) || 0
    }))
}

function normalizeCpaGrip(raw) {
  const list = Array.isArray(raw?.offers) ? raw.offers : []
  return list
    .filter((item) => item?.offerlink)
    .map((item, idx) => ({
      id: `grip-${item.offerid || idx}`,
      source: 'cpagrip',
      title: String(item.title || 'Featured Partner Opportunity').trim(),
      description: String(item.description || 'Review eligibility and complete the partner application step.').trim(),
      url: String(item.offerlink).replace('www.cpagrip.com', 'motifiles.com'),
      payout: Number.parseFloat(item.payout || 0) || 0
    }))
}

function interleaveAndRank(abmOffers, gripOffers) {
  const score = (offer) => (JOB_KEYWORDS.test(`${offer.title} ${offer.description}`) ? 10 : 0) + Math.min(offer.payout, 5)
  const a = [...abmOffers].sort((x, y) => score(y) - score(x))
  const g = [...gripOffers].sort((x, y) => score(y) - score(x))
  const mixed = []
  const maxLen = Math.max(a.length, g.length)
  for (let i = 0; i < maxLen; i += 1) {
    if (i < a.length) mixed.push(a[i])
    if (i < g.length) mixed.push(g[i])
  }
  return mixed.slice(0, 20)
}

export async function onRequestGet(context) {
  const { request, env } = context
  const ip = request.headers.get('CF-Connecting-IP') || ''
  const country = request.cf?.country || request.headers.get('CF-IPCountry') || 'US'
  const ua = request.headers.get('User-Agent') || 'Mozilla/5.0'

  const tasks = []

  if (env.ADBLUEMEDIA_USER_ID && env.ADBLUEMEDIA_API_KEY) {
    const abmUrl = new URL('https://d3r33tlb373kwk.cloudfront.net/public/offers/feed.php')
    abmUrl.searchParams.set('user_id', env.ADBLUEMEDIA_USER_ID)
    abmUrl.searchParams.set('api_key', env.ADBLUEMEDIA_API_KEY)
    if (ip) abmUrl.searchParams.set('ip', ip)
    abmUrl.searchParams.set('user_agent', ua)
    abmUrl.searchParams.set('s1', `workly_${country}`)
    tasks.push(
      fetch(abmUrl.toString(), { headers: { Accept: 'application/json' } })
        .then((r) => (r.ok ? r.json() : []))
        .then(normalizeAdBlue)
        .catch(() => [])
    )
  } else {
    tasks.push(Promise.resolve([]))
  }

  if (env.CPAGRIP_USER_ID && env.CPAGRIP_PUBKEY) {
    const gripUrl = new URL('https://www.cpagrip.com/common/offer_feed_json.php')
    gripUrl.searchParams.set('user_id', env.CPAGRIP_USER_ID)
    gripUrl.searchParams.set('pubkey', env.CPAGRIP_PUBKEY)
    if (ip) gripUrl.searchParams.set('ip', ip)
    gripUrl.searchParams.set('ua', ua)
    gripUrl.searchParams.set('tracking_id', `workly_${country}`)
    tasks.push(
      fetch(gripUrl.toString(), { headers: { Accept: 'application/json' } })
        .then((r) => (r.ok ? r.json() : { offers: [] }))
        .then(normalizeCpaGrip)
        .catch(() => [])
    )
  } else {
    tasks.push(Promise.resolve([]))
  }

  const [abmOffers, gripOffers] = await Promise.all(tasks)
  const offers = interleaveAndRank(abmOffers, gripOffers)

  return new Response(
    JSON.stringify({
      country,
      count: offers.length,
      sources: { adbluemedia: abmOffers.length, cpagrip: gripOffers.length },
      offers
    }),
    {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'private, max-age=300'
      }
    }
  )
}
