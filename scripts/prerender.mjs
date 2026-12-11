import fs from 'node:fs'
import path from 'node:path'

const ORIGIN = 'https://workly-jobs.pages.dev'
const DIST_DIR = path.resolve('dist')
const TEMPLATE_PATH = path.join(DIST_DIR, 'index.html')

const jobsData = JSON.parse(fs.readFileSync(path.resolve('src/data/jobs.json'), 'utf8'))
const blogsData = JSON.parse(fs.readFileSync(path.resolve('src/data/blogs.json'), 'utf8'))

const localJobs = jobsData.localJobs || []
const partnerJobs = jobsData.partnerJobs || []
const blogPosts = blogsData.posts || []

const template = fs.readFileSync(TEMPLATE_PATH, 'utf8')

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function buildJobPostingSchema(job, canonical) {
  if (!job || job.excludeJobSchema) return null
  const scheduleLower = (job.schedule || '').toLowerCase()
  const employmentType = scheduleLower.includes('full-time') && scheduleLower.includes('part-time')
    ? ['FULL_TIME', 'PART_TIME']
    : scheduleLower.includes('part-time')
      ? 'PART_TIME'
      : 'FULL_TIME'
  const salaryMatch = (job.pay || '').match(/(\d+(?:\.\d+)?)\s*[–-]\s*\$?£?CA\$?(\d+(?:\.\d+)?)/)
  const currency = (job.pay || '').includes('£') ? 'GBP' : (job.pay || '').includes('CA$') ? 'CAD' : 'USD'
  const salary = salaryMatch
    ? {
        '@type': 'MonetaryAmount',
        currency,
        value: {
          '@type': 'QuantitativeValue',
          minValue: Number(salaryMatch[1]),
          maxValue: Number(salaryMatch[2]),
          unitText: (job.pay || '').includes('/yr') ? 'YEAR' : 'HOUR'
        }
      }
    : undefined
  const locParts = String(job.location || '').split(',').map((s) => s.trim())
  const address = {
    '@type': 'PostalAddress',
    addressCountry: job.country || 'US',
    ...(locParts[0] && !locParts[0].toLowerCase().includes('united states') && !locParts[0].toLowerCase().includes('remote') ? { addressLocality: locParts[0] } : {}),
    ...(locParts[1] ? { addressRegion: locParts[1] } : {})
  }
  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: job.description,
    datePosted: job.datePosted || '2026-12-10',
    validThrough: job.validThrough || '2027-01-31',
    employmentType,
    hiringOrganization: { '@type': 'Organization', name: job.company || 'Workly Hiring Partner' },
    jobLocation: { '@type': 'Place', address },
    ...(salary ? { baseSalary: salary } : {}),
    identifier: { '@type': 'PropertyValue', name: job.company || 'Workly', value: job.id },
    url: canonical,
    directApply: false
  }
}

function renderRouteHtml({ routePath, title, description, image, type = 'website', jsonLdGraph, bodyFallback }) {
  const canonical = `${ORIGIN}${routePath === '/' ? '/' : routePath}`
  const imgUrl = image ? `${ORIGIN}${image}` : `${ORIGIN}/assets/banner/banner-01.png`
  const fullGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      ...(jsonLdGraph || []),
      { '@type': 'WebPage', name: title, description, url: canonical, inLanguage: 'en-US' },
      { '@type': 'Organization', '@id': `${ORIGIN}/#organization`, name: 'Workly', url: `${ORIGIN}/`, logo: `${ORIGIN}/assets/banner/banner-01.png` }
    ]
  }

  let html = template
  html = html.replace(/<title>.*?<\/title>/s, `<title>${escapeHtml(title)}</title>`)
  html = html.replace(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${escapeHtml(description)}" />`)
  html = html.replace(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${escapeHtml(canonical)}" />`)
  html = html.replace(/<meta property="og:type" content="[^"]*"\s*\/>/, `<meta property="og:type" content="${escapeHtml(type)}" />`)
  html = html.replace(/<meta property="og:title" content="[^"]*"\s*\/>/, `<meta property="og:title" content="${escapeHtml(title)}" />`)
  html = html.replace(/<meta property="og:description" content="[^"]*"\s*\/>/, `<meta property="og:description" content="${escapeHtml(description)}" />`)
  html = html.replace(/<meta property="og:url" content="[^"]*"\s*\/>/, `<meta property="og:url" content="${escapeHtml(canonical)}" />`)
  html = html.replace(/<meta property="og:image" content="[^"]*"\s*\/>/, `<meta property="og:image" content="${escapeHtml(imgUrl)}" />`)
  html = html.replace(/<meta name="twitter:title" content="[^"]*"\s*\/>/, `<meta name="twitter:title" content="${escapeHtml(title)}" />`)
  html = html.replace(/<meta name="twitter:description" content="[^"]*"\s*\/>/, `<meta name="twitter:description" content="${escapeHtml(description)}" />`)
  html = html.replace(/<meta name="twitter:url" content="[^"]*"\s*\/>/, `<meta name="twitter:url" content="${escapeHtml(canonical)}" />`)
  html = html.replace(/<meta name="twitter:image" content="[^"]*"\s*\/>/, `<meta name="twitter:image" content="${escapeHtml(imgUrl)}" />`)
  html = html.replace(
    /<script type="application\/ld\+json" id="workly-structured-data">[\s\S]*?<\/script>/,
    `<script type="application/ld+json" id="workly-structured-data">${JSON.stringify(fullGraph)}</script>`
  )
  if (bodyFallback) {
    html = html.replace(/<noscript>[\s\S]*?<\/noscript>/, `<noscript><main>${bodyFallback}</main></noscript>`)
  }
  return html
}

function writeRoute(routePath, html) {
  const clean = routePath.replace(/^\/+/, '')
  const targetDir = clean ? path.join(DIST_DIR, clean) : DIST_DIR
  fs.mkdirSync(targetDir, { recursive: true })
  fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8')
}

const sitemapUrls = [
  { loc: `${ORIGIN}/`, priority: '1.0', changefreq: 'daily' },
  { loc: `${ORIGIN}/jobs`, priority: '0.9', changefreq: 'daily' },
  { loc: `${ORIGIN}/blog`, priority: '0.9', changefreq: 'daily' },
  { loc: `${ORIGIN}/about`, priority: '0.5', changefreq: 'monthly' },
  { loc: `${ORIGIN}/safety-guide`, priority: '0.6', changefreq: 'monthly' },
  { loc: `${ORIGIN}/privacy`, priority: '0.4', changefreq: 'yearly' },
  { loc: `${ORIGIN}/terms`, priority: '0.4', changefreq: 'yearly' }
]

const staticPages = [
  { path: '/jobs', title: 'Browse USA, UK & Canada Jobs, Remote & Part-Time | Workly', desc: 'Browse trusted jobs with clear pay, schedules, benefits, remote work, warehouse, healthcare, delivery, and flexible opportunities.' },
  { path: '/blog', title: 'Career Blog, Pay Guides & Job Tips | Workly', desc: 'Read practical career guides, hourly pay breakdowns, and remote job tips for the US, UK, and Canada.' },
  { path: '/about', title: 'About Workly | Trusted Job Discovery', desc: 'Discover how Workly connects job seekers with transparent pay and verified opportunities.' },
  { path: '/safety-guide', title: 'Job Seeker Safety Guide | Workly', desc: 'Stay safe while searching for jobs online with Workly safety tips.' },
  { path: '/privacy', title: 'Privacy Policy | Workly', desc: 'Learn how Workly protects your privacy and handles job seeker profile details.' },
  { path: '/terms', title: 'Terms of Use | Workly', desc: 'Read the Workly Terms of Service for job seekers and partner job listings.' }
]

for (const page of staticPages) {
  writeRoute(page.path, renderRouteHtml({ routePath: page.path, title: page.title, description: page.desc, bodyFallback: `<h1>${escapeHtml(page.title)}</h1><p>${escapeHtml(page.desc)}</p>` }))
}

for (const job of partnerJobs) {
  const routePath = `/jobs/partner/${job.id}`
  const canonical = `${ORIGIN}${routePath}`
  const schema = buildJobPostingSchema(job, canonical)
  const faqSchema = job.faqs?.length
    ? { '@type': 'FAQPage', mainEntity: job.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }
    : null
  const graph = [schema, faqSchema].filter(Boolean)
  const desc = `${job.description.replace(/\s+/g, ' ').slice(0, 140)} Pay: ${job.pay}.`.slice(0, 158)
  const bodyParas = String(job.description || '').split(/\n\n+/).map((p) => `<p>${escapeHtml(p)}</p>`).join('')
  const faqHtml = (job.faqs || []).map((f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`).join('')
  writeRoute(
    routePath,
    renderRouteHtml({
      routePath,
      title: `${job.title} | Jobs | Workly`,
      description: desc,
      image: job.image,
      type: 'article',
      jsonLdGraph: graph,
      bodyFallback: `<h1>${escapeHtml(job.title)}</h1>${bodyParas}${faqHtml}`
    })
  )
  sitemapUrls.push({ loc: canonical, priority: '0.8', changefreq: 'weekly' })
}

for (const job of localJobs) {
  const routePath = `/jobs/${job.id}`
  const canonical = `${ORIGIN}${routePath}`
  const schema = buildJobPostingSchema(job, canonical)
  const faqSchema = job.faqs?.length
    ? { '@type': 'FAQPage', mainEntity: job.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }
    : null
  const graph = [schema, faqSchema].filter(Boolean)
  const desc = `${job.description.replace(/\s+/g, ' ').slice(0, 140)} Pay: ${job.pay}.`.slice(0, 158)
  const bodyParas = String(job.description || '').split(/\n\n+/).map((p) => `<p>${escapeHtml(p)}</p>`).join('')
  const faqHtml = (job.faqs || []).map((f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`).join('')
  writeRoute(
    routePath,
    renderRouteHtml({
      routePath,
      title: `${job.title} | Jobs | Workly`,
      description: desc,
      type: 'article',
      jsonLdGraph: graph,
      bodyFallback: `<h1>${escapeHtml(job.title)}</h1>${bodyParas}${faqHtml}`
    })
  )
  sitemapUrls.push({ loc: canonical, priority: '0.8', changefreq: 'weekly' })
}

for (const post of blogPosts) {
  const routePath = `/blog/${post.slug}`
  const canonical = `${ORIGIN}${routePath}`
  const schema = {
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.datePosted,
    dateModified: post.datePosted,
    author: { '@type': 'Organization', name: 'Workly Editorial Team' },
    mainEntityOfPage: canonical
  }
  const paragraphs = (post.sections || []).flatMap((s) => [`<h2>${escapeHtml(s.heading)}</h2>`, ...(s.paragraphs || []).map((p) => `<p>${escapeHtml(p)}</p>`)]).join('')
  writeRoute(
    routePath,
    renderRouteHtml({
      routePath,
      title: `${post.title} | Workly Blog`,
      description: post.excerpt.slice(0, 158),
      image: post.image,
      type: 'article',
      jsonLdGraph: [schema],
      bodyFallback: `<h1>${escapeHtml(post.title)}</h1><p>${escapeHtml(post.excerpt)}</p>${paragraphs}`
    })
  )
  sitemapUrls.push({ loc: canonical, priority: '0.8', changefreq: 'weekly' })
}

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls
  .map((u) => `  <url><loc>${u.loc}</loc><priority>${u.priority}</priority><changefreq>${u.changefreq}</changefreq></url>`)
  .join('\n')}\n</urlset>\n`

fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8')
fs.writeFileSync(path.resolve('public/sitemap.xml'), sitemapXml, 'utf8')

console.log(`Prerendered ${sitemapUrls.length} routes and updated sitemap.xml`)
