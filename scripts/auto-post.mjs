import fs from 'node:fs'
import path from 'node:path'

const ORIGIN = 'https://workly-jobs.pages.dev'
const INDEXNOW_KEY = 'workly2026indexnow'

const GEMINI_API_KEY = process.env.GEMINI_API_KEY
const ADBLUEMEDIA_USER_ID = process.env.ADBLUEMEDIA_USER_ID
const ADBLUEMEDIA_API_KEY = process.env.ADBLUEMEDIA_API_KEY
const CPAGRIP_USER_ID = process.env.CPAGRIP_USER_ID
const CPAGRIP_PUBKEY = process.env.CPAGRIP_PUBKEY

const JOBS_PATH = path.resolve('src/data/jobs.json')
const BLOGS_PATH = path.resolve('src/data/blogs.json')

const jobsData = JSON.parse(fs.readFileSync(JOBS_PATH, 'utf8'))
const blogsData = JSON.parse(fs.readFileSync(BLOGS_PATH, 'utf8'))

const today = new Date().toISOString().slice(0, 10)
const validUntilDate = new Date(Date.now() + 45 * 86400000).toISOString().slice(0, 10)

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

async function generateWithGemini(prompt) {
  if (!GEMINI_API_KEY) throw new Error('GEMINI_API_KEY is not set')
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.85 }
    })
  })
  if (!res.ok) throw new Error(`Gemini API error: ${res.status}`)
  const data = await res.json()
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}'
  const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim()
  return JSON.parse(cleaned)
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

  const MASTER_PROMPT = `You are a Principal HR Talent Specialist, Career Editor, and Tier-1 SEO Strategist writing for Workly (workly-jobs.pages.dev), serving job seekers in the United States, United Kingdom, and Canada.
Today's date is ${today}.

PART 1 — REALISTIC JOB POSTINGS (EXACTLY 7 JOBS):
Create 7 authentic, human-written, realistic job listings distributed across US (3 jobs), UK/GB (2 jobs), and Canada/CA (2 jobs), mixing on-site, hybrid, and remote roles across high-demand sectors (Warehouse & Fulfillment, Delivery & Fleet, Remote Customer Support, Retail & Grocery, Healthcare Support, Skilled Trades/Construction, Hospitality/Cleaning).
Strict rules for every job:
- Title: Clean, real-world job title (e.g., "Night Shift Warehouse Order Picker — Dallas", "Remote Member Support Specialist (UK)", "Local Parcel Delivery Driver — Toronto"). NEVER use spammy prefixes like "StartACareerToday", "OnlyGreatJobs", "DailyJobs", or "(US)".
- Company: Realistic hiring team or partner employer name (e.g., "Metro Fulfillment Partners", "Thames Logistics Group", "Maple Leaf Care Services").
- Location: Real city + state/region (e.g., "Dallas, TX", "Manchester, UK", "Toronto, ON", or "Remote · United States").
- Pay: Realistic local hourly/annual range with proper currency ("$19–$25/hr" for US, "£13–£17/hr" for GB, "CA$21–CA$28/hr" for CA).
- Description: 350–450 words split into 3–4 natural paragraphs separated by \\n\\n covering: (1) Why this role matters & team environment, (2) Typical shift flow & daily expectations, (3) Pay transparency, schedule options, and growth path, (4) Clear, honest application steps. Sound like a real HR manager, never robotic or repetitive.
- Shift details: A concise 1-line summary of shift options (e.g., "Full-time & Part-time · Morning, evening, and weekend shifts · Weekly pay").
- Hiring process: 3 clear numbered steps (e.g., ["1. Submit 3-minute online application.", "2. Confirm shift availability & location.", "3. Complete onboarding and start."]).
- FAQs: 3 helpful job-specific Q&As ({ "q": "...", "a": "..." }) addressing experience, pay/schedule, and start timeline.
- Responsibilities: 4–5 specific, practical bullet points.
- Qualifications: 3–4 realistic bullet points (mentioning entry-level friendliness where appropriate).
- Benefits: 3 concise benefit chips (e.g., "Weekly direct deposit", "Paid training", "Flexible shift blocks").
- Do NOT repeat any of these recent job titles: ${existingTitles}.

PART 2 — SEO CAREER BLOG POSTS (EXACTLY 2 BLOG POSTS):
Create 2 distinct, helpful, high-E-E-A-T career articles (750–950 words each, 4 structured sections per article) tailored to Tier-1 job seekers searching on Google:
- Article 1: Focus on hourly pay comparisons, shift differentials, or fast-hiring local industries in the US/UK/Canada.
- Article 2: Focus on remote work readiness, interview tips, resume/application checklists, or avoiding job scams.
- Do NOT repeat any of these recent blog titles: ${existingBlogs}.

Return STRICT JSON matching this exact structure:
{
  "jobs": [
    {
      "title": "string",
      "company": "string",
      "location": "City, ST",
      "country": "US | GB | CA",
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
      "benefits": ["string"]
    }
  ],
  "blogs": [
    {
      "slug": "unique-kebab-case-slug-${today}-1",
      "title": "string",
      "excerpt": "140-155 character SEO meta summary",
      "category": "Salary & Hiring Guides | Remote Work Tips | Flexible Schedules | Career Advice",
      "country": "US · UK · Canada",
      "readTime": "5 min read",
      "sections": [
        { "heading": "string", "paragraphs": ["string", "string"] }
      ]
    }
  ]
}`

  const generated = await generateWithGemini(MASTER_PROMPT)
  const newJobs = Array.isArray(generated.jobs) ? generated.jobs.slice(0, 7) : []
  const newBlogs = Array.isArray(generated.blogs) ? generated.blogs.slice(0, 2) : []

  const existingIds = new Set((jobsData.partnerJobs || []).map((j) => j.id))
  const addedUrls = []

  newJobs.forEach((job, idx) => {
    const id = `partner-${today.replace(/-/g, '')}-${idx}`
    if (existingIds.has(id)) return
    const href = offerUrls[idx % Math.max(offerUrls.length, 1)] || `${ORIGIN}/jobs`
    jobsData.partnerJobs.unshift({
      id,
      title: job.title,
      company: job.company || 'Verified Hiring Partner',
      location: job.location || 'United States',
      country: ['US', 'GB', 'CA'].includes(job.country) ? job.country : 'US',
      pay: job.pay || '$18–$26/hr',
      schedule: job.schedule || 'Full-time & Part-time',
      badge: job.badge || 'Hiring now',
      accent: ACCENTS[idx % ACCENTS.length],
      featured: true,
      popular: idx < 4,
      remote: Boolean(job.remote),
      datePosted: today,
      validThrough: validUntilDate,
      image: POSTER_IMAGES[idx % POSTER_IMAGES.length],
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
  })

  jobsData.partnerJobs = jobsData.partnerJobs.slice(0, 140)

  const existingSlugs = new Set((blogsData.posts || []).map((p) => p.slug))
  newBlogs.forEach((blog, idx) => {
    if (!blog?.slug || !blog?.title || existingSlugs.has(blog.slug)) return
    existingSlugs.add(blog.slug)
    blogsData.posts.unshift({
      slug: blog.slug,
      title: blog.title,
      excerpt: blog.excerpt,
      category: blog.category || 'Career Guides',
      country: blog.country || 'US · UK · Canada',
      datePosted: today,
      readTime: blog.readTime || '5 min read',
      image: POSTER_IMAGES[(idx + 2) % POSTER_IMAGES.length],
      relatedJobIds: jobsData.partnerJobs.slice(0, 3).map((j) => j.id),
      sections: blog.sections || []
    })
    addedUrls.push(`${ORIGIN}/blog/${blog.slug}`)
  })

  blogsData.posts = blogsData.posts.slice(0, 100)

  fs.writeFileSync(JOBS_PATH, JSON.stringify(jobsData, null, 2) + '\n', 'utf8')
  fs.writeFileSync(BLOGS_PATH, JSON.stringify(blogsData, null, 2) + '\n', 'utf8')

  await pingIndexNow(addedUrls)
  console.log(`Auto-post added ${newJobs.length} jobs and ${newBlogs.length} blog posts for ${today}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
