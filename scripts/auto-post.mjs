import fs from 'node:fs'
import path from 'node:path'

const ORIGIN = 'https://workly-jobs.pages.dev'
const INDEXNOW_KEY = 'workly2026indexnow'

const GEMINI_API_KEY = process.env.GEMINI_API_KEY
const ADBLUEMEDIA_USER_ID = process.env.ADBLUEMEDIA_USER_ID
const ADBLUEMEDIA_API_KEY = process.env.ADBLUEMEDIA_API_KEY
const CPAGRIP_USER_ID = process.env.CPAGRIP_USER_ID
const CPAGRIP_PUBKEY = process.env.CPAGRIP_PUBKEY
const CLOUDFLARE_ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID
const CLOUDFLARE_API_TOKEN = process.env.CLOUDFLARE_API_TOKEN

const JOBS_PATH = path.resolve('src/data/jobs.json')
const BLOGS_PATH = path.resolve('src/data/blogs.json')

const jobsData = JSON.parse(fs.readFileSync(JOBS_PATH, 'utf8'))
const blogsData = JSON.parse(fs.readFileSync(BLOGS_PATH, 'utf8'))

const now = new Date()
const utcHour = now.getUTCHours()
const today = now.toISOString().slice(0, 10)
const validUntilDate = new Date(Date.now() + 45 * 86400000).toISOString().slice(0, 10)

// Rotate across US (3/day), GB (2/day), CA (2/day) across the 7 scheduled slots
const COUNTRY_BY_HOUR = {
  12: 'US',
  14: 'GB',
  16: 'US',
  18: 'CA',
  20: 'US',
  22: 'GB',
  0: 'CA'
}
const targetCountry = COUNTRY_BY_HOUR[utcHour] || COUNTRY_BY_HOUR[(utcHour + 23) % 24] || 'US'
const isManualRun = process.env.GITHUB_EVENT_NAME === 'workflow_dispatch'
const blogsTodayCount = (blogsData.posts || []).filter((p) => p.datePosted === today).length
const shouldPostBlog = isManualRun || (utcHour >= 12 && utcHour <= 15 && blogsTodayCount < 1) || (utcHour >= 20 && utcHour <= 23 && blogsTodayCount < 2)

const POSTER_IMAGES = [
  '/assets/job-poster/Amazon Warehouse Jobs - (US).webp',
  '/assets/job-poster/StartACareerToday - Work From Home - (US).webp',
  '/assets/job-poster/JobsListings - Driver Jobs - (US).webp',
  '/assets/job-poster/DailyJobs - Part Time Jobs - (US).webp',
  '/assets/job-poster/JobsListings - Medical Jobs - (US).webp',
  '/assets/job-poster/StartACareerToday - FedEx Jobs - (US).webp',
  '/assets/job-poster/JobsListings - Construction Jobs - (US).webp',
  '/assets/job-poster/StartACareerToday-Walmart-US.webp'
]

const ACCENTS = ['teal', 'orange', 'navy', 'purple', 'coral', 'blue']

async function fetchFallbackOfferUrls() {
  const urls = []
  if (ADBLUEMEDIA_USER_ID && ADBLUEMEDIA_API_KEY) {
    try {
      const res = await fetch(`https://d3r33tlb373kwk.cloudfront.net/public/offers/feed.php?user_id=${encodeURIComponent(ADBLUEMEDIA_USER_ID)}&api_key=${encodeURIComponent(ADBLUEMEDIA_API_KEY)}&s1=workly_autopost`)
      const data = await res.json()
      const list = Array.isArray(data) ? data : Array.isArray(data?.offers) ? data.offers : []
      for (const o of list) if (o?.url) urls.push(o.url)
    } catch {}
  }
  if (CPAGRIP_USER_ID && CPAGRIP_PUBKEY) {
    try {
      const res = await fetch(`https://www.cpagrip.com/common/offer_feed_json.php?user_id=${encodeURIComponent(CPAGRIP_USER_ID)}&pubkey=${encodeURIComponent(CPAGRIP_PUBKEY)}&tracking_id=workly_autopost`)
      const data = await res.json()
      for (const o of data?.offers || []) {
        if (o?.offerlink) urls.push(String(o.offerlink).replace('www.cpagrip.com', 'motifiles.com'))
      }
    } catch {}
  }
  if (!urls.length) {
    for (const j of jobsData.partnerJobs || []) if (j?.href) urls.push(j.href)
  }
  return urls
}

async function callGeminiModel(modelName, prompt) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.85 }
    })
  })
  if (res.ok) {
    const data = await res.json()
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}'
    const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim()
    return { ok: true, data: JSON.parse(cleaned) }
  }
  const errBody = await res.text().catch(() => '')
  return { ok: false, error: `${modelName} HTTP ${res.status}: ${errBody.slice(0, 300)}` }
}

async function generateWithGemini(prompt) {
  if (!GEMINI_API_KEY) throw new Error('GEMINI_API_KEY secret is missing in GitHub repository secrets')
  const candidateModels = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash-latest', 'gemini-1.5-flash']
  let lastError = ''

  for (const model of candidateModels) {
    const attempt = await callGeminiModel(model, prompt)
    if (attempt.ok) return attempt.data
    lastError = attempt.error
    console.warn(lastError)
  }

  // Fallback: dynamically list models enabled for this API key
  try {
    const listRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(GEMINI_API_KEY)}`)
    if (listRes.ok) {
      const listData = await listRes.json()
      const available = (listData.models || [])
        .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
        .map((m) => m.name.replace(/^models\//, ''))
        .filter((name) => name.includes('gemini'))
      for (const model of available.slice(0, 4)) {
        const attempt = await callGeminiModel(model, prompt)
        if (attempt.ok) return attempt.data
        lastError = attempt.error
      }
    }
  } catch {}

  throw new Error(`Gemini API failed: ${lastError}`)
}

async function generateWebpImage(imagePrompt, fileSlug, fallbackImage) {
  if (!CLOUDFLARE_ACCOUNT_ID || !CLOUDFLARE_API_TOKEN || !imagePrompt) return fallbackImage
  try {
    const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(CLOUDFLARE_ACCOUNT_ID)}/ai/run/@cf/black-forest-labs/flux-1-schnell`
    const cleanPrompt = `${imagePrompt}. Ultra-clean realistic editorial photography, bright natural lighting, sharp focus, no text, no logos, no watermarks, no signs.`
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${CLOUDFLARE_API_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ prompt: cleanPrompt, steps: 4 })
    })
    if (!res.ok) {
      console.warn(`Cloudflare AI image HTTP ${res.status}`)
      return fallbackImage
    }
    const json = await res.json()
    const base64 = json?.result?.image
    if (!base64) return fallbackImage

    const rawBuffer = Buffer.from(base64, 'base64')
    const outDir = path.resolve('public/assets/generated')
    fs.mkdirSync(outDir, { recursive: true })

    try {
      const { default: sharp } = await import('sharp')
      const outPath = path.join(outDir, `${fileSlug}.webp`)
      await sharp(rawBuffer)
        .resize({ width: 960, withoutEnlargement: true })
        .webp({ quality: 82, effort: 6 })
        .toFile(outPath)
      console.log(`Generated WebP image: /assets/generated/${fileSlug}.webp`)
      return `/assets/generated/${fileSlug}.webp`
    } catch {
      const outPath = path.join(outDir, `${fileSlug}.png`)
      fs.writeFileSync(outPath, rawBuffer)
      return `/assets/generated/${fileSlug}.png`
    }
  } catch (err) {
    console.warn('Image generation skipped:', err?.message || err)
    return fallbackImage
  }
}

async function pingIndexNow(urlList) {
  if (!urlList.length) return
  try {
    await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        host: 'workly-jobs.pages.dev',
        key: INDEXNOW_KEY,
        keyLocation: `${ORIGIN}/${INDEXNOW_KEY}.txt`,
        urlList
      })
    })
    console.log(`IndexNow pinged for ${urlList.length} URLs`)
  } catch (err) {
    console.warn('IndexNow ping skipped:', err?.message || err)
  }
}

async function main() {
  const offerUrls = await fetchFallbackOfferUrls()
  const existingTitles = (jobsData.partnerJobs || []).slice(0, 25).map((j) => j.title).join(', ')
  const existingBlogs = (blogsData.posts || []).slice(0, 15).map((b) => b.title).join(', ')
  const countryLabel = targetCountry === 'GB' ? 'United Kingdom (GB)' : targetCountry === 'CA' ? 'Canada (CA)' : 'United States (US)'
  const currencyExample = targetCountry === 'GB' ? '£13–£18/hr' : targetCountry === 'CA' ? 'CA$21–CA$29/hr' : '$19–$26/hr'

  const blogInstruction = shouldPostBlog
    ? `PART 2 — SEO CAREER BLOG POST (EXACTLY 1 BLOG POST):
Create 1 distinct, helpful, high-E-E-A-T career article (750–950 words across 4 structured sections) tailored to Tier-1 job seekers searching on Google (focus on hourly pay comparisons, shift differentials, remote work readiness, or fast-hiring industries in US/UK/Canada).
Do NOT repeat any of these recent blog titles: ${existingBlogs}.`
    : `PART 2 — BLOG POST:
Skip blog generation for this run and return "blog": null.`

  const MASTER_PROMPT = `You are a Principal HR Talent Specialist, Career Editor, and Tier-1 SEO Strategist writing for Workly (workly-jobs.pages.dev), serving job seekers in the United States, United Kingdom, and Canada.
Today's date is ${today} (UTC hour ${utcHour}).

PART 1 — REALISTIC JOB POSTING (EXACTLY 1 JOB FOR ${countryLabel}):
Create 1 authentic, human-written, realistic job listing in ${countryLabel} across a high-demand sector (Warehouse & Fulfillment, Delivery & Fleet, Remote Customer Support, Retail & Grocery, Healthcare Support, Skilled Trades/Construction, or Hospitality/Cleaning).
Strict rules:
- Title: Clean, real-world job title (e.g., "Night Shift Warehouse Order Picker — Dallas", "Remote Member Support Specialist", "Local Parcel Delivery Driver — Toronto"). NEVER use spammy prefixes like "StartACareerToday", "OnlyGreatJobs", "DailyJobs", or "(US)".
- Company: Realistic hiring team or partner employer name (e.g., "Metro Fulfillment Partners", "Thames Logistics Group", "Maple Leaf Care Services").
- Location: Real city + state/region in ${countryLabel} (or "Remote · ${countryLabel}").
- Pay: Realistic local hourly/annual range with proper currency (example: "${currencyExample}").
- Description: 350–450 words split into 3–4 natural paragraphs separated by \\n\\n covering: (1) Why this role matters & team environment, (2) Typical shift flow & daily expectations, (3) Pay transparency, schedule options, and growth path, (4) Clear, honest application steps. Sound like a real HR manager, never robotic or repetitive.
- Shift details: A concise 1-line summary of shift options.
- Hiring process: 3 clear numbered steps.
- FAQs: 3 helpful job-specific Q&As ({ "q": "...", "a": "..." }) addressing experience, pay/schedule, and start timeline.
- Responsibilities: 4–5 specific, practical bullet points.
- Qualifications: 3–4 realistic bullet points.
- Benefits: 3 concise benefit chips.
- Image prompt: A 15-25 word realistic photography scene description for this job (e.g., "Friendly delivery driver in casual uniform holding parcel near a sunny modern home, candid editorial photo"). No text or signs.
- Do NOT repeat any of these recent job titles: ${existingTitles}.

${blogInstruction}

Return STRICT JSON matching this exact structure:
{
  "job": {
    "title": "string",
    "company": "string",
    "location": "City, ST",
    "country": "${targetCountry}",
    "pay": "string",
    "schedule": "Full-time | Part-time | Full-time & Part-time | Flexible",
    "badge": "Hiring now | Verified pay | Remote | Flexible work | Benefits included",
    "remote": false,
    "description": "string",
    "shiftDetails": "string",
    "hiringProcess": ["string", "string", "string"],
    "faqs": [{ "q": "string", "a": "string" }],
    "responsibilities": ["string"],
    "qualifications": ["string"],
    "benefits": ["string"],
    "imagePrompt": "string"
  },
  "blog": ${shouldPostBlog ? `{
    "slug": "unique-kebab-case-slug-${today}-${utcHour}",
    "title": "string",
    "excerpt": "140-155 character SEO meta summary",
    "category": "Salary & Hiring Guides | Remote Work Tips | Flexible Schedules | Career Advice",
    "country": "US · UK · Canada",
    "readTime": "5 min read",
    "imagePrompt": "15-25 word realistic editorial photography scene matching this article, no text",
    "sections": [
      { "heading": "string", "paragraphs": ["string", "string"] }
    ]
  }` : 'null'}
}`

  const generated = await generateWithGemini(MASTER_PROMPT)
  const job = generated.job
  const blog = generated.blog

  const existingIds = new Set((jobsData.partnerJobs || []).map((j) => j.id))
  const addedUrls = []
  let addedJobs = 0
  let addedBlogs = 0

  if (job?.title) {
    let id = `partner-${today.replace(/-/g, '')}-${utcHour}`
    if (existingIds.has(id)) id = `${id}-${Date.now().toString().slice(-4)}`
    const slotIdx = (jobsData.partnerJobs?.length || 0) + utcHour
    const href = offerUrls[slotIdx % Math.max(offerUrls.length, 1)] || `${ORIGIN}/jobs`
    const fallbackImg = POSTER_IMAGES[slotIdx % POSTER_IMAGES.length]
    const jobImage = await generateWebpImage(job.imagePrompt || `Professional ${job.title} at work, modern bright environment`, id, fallbackImg)
    jobsData.partnerJobs.unshift({
      id,
      title: job.title,
      company: job.company || 'Verified Hiring Partner',
      location: job.location || countryLabel,
      country: ['US', 'GB', 'CA'].includes(job.country) ? job.country : targetCountry,
      pay: job.pay || currencyExample,
      schedule: job.schedule || 'Full-time & Part-time',
      badge: job.badge || 'Hiring now',
      accent: ACCENTS[slotIdx % ACCENTS.length],
      featured: true,
      popular: true,
      remote: Boolean(job.remote),
      datePosted: today,
      validThrough: validUntilDate,
      image: jobImage,
      href,
      description: job.description,
      shiftDetails: job.shiftDetails || '',
      hiringProcess: job.hiringProcess || [],
      faqs: job.faqs || [],
      responsibilities: job.responsibilities || [],
      qualifications: job.qualifications || [],
      benefits: job.benefits || []
    })
    addedUrls.push(`${ORIGIN}/jobs/partner/${id}`)
    addedJobs = 1
  }

  jobsData.partnerJobs = jobsData.partnerJobs.slice(0, 160)

  const existingSlugs = new Set((blogsData.posts || []).map((p) => p.slug))
  if (blog?.slug && blog?.title && !existingSlugs.has(blog.slug)) {
    const fallbackBlogImg = POSTER_IMAGES[(utcHour + 2) % POSTER_IMAGES.length]
    const blogImage = await generateWebpImage(blog.imagePrompt || `Modern career planning and workplace photo for ${blog.title}`, `blog-${today.replace(/-/g, '')}-${utcHour}`, fallbackBlogImg)
    blogsData.posts.unshift({
      slug: blog.slug,
      title: blog.title,
      excerpt: blog.excerpt,
      category: blog.category || 'Career Guides',
      country: blog.country || 'US · UK · Canada',
      datePosted: today,
      readTime: blog.readTime || '5 min read',
      image: blogImage,
      relatedJobIds: jobsData.partnerJobs.slice(0, 3).map((j) => j.id),
      sections: blog.sections || []
    })
    addedUrls.push(`${ORIGIN}/blog/${blog.slug}`)
    addedBlogs = 1
  }

  blogsData.posts = blogsData.posts.slice(0, 120)

  fs.writeFileSync(JOBS_PATH, JSON.stringify(jobsData, null, 2) + '\n', 'utf8')
  fs.writeFileSync(BLOGS_PATH, JSON.stringify(blogsData, null, 2) + '\n', 'utf8')

  await pingIndexNow(addedUrls)
  console.log(`Staggered auto-post (${targetCountry}, UTC ${utcHour}): added ${addedJobs} job and ${addedBlogs} blog post`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
