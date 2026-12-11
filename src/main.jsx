import React, { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import jobsData from './data/jobs.json'
import blogsData from './data/blogs.json'

const jobs = jobsData.localJobs || []
const featuredJobs = jobsData.partnerJobs || []
const blogPosts = blogsData.posts || []

const categories = [
  { label: 'Customer service', search: 'customer', icon: 'chat', count: '8,420 roles', color: 'mint' },
  { label: 'Warehouse & delivery', search: 'warehouse', icon: 'box', count: '6,180 roles', color: 'peach' },
  { label: 'Healthcare', search: 'healthcare', icon: 'heart', count: '5,920 roles', color: 'lavender' },
  { label: 'Retail', search: 'retail', icon: 'store', count: '4,760 roles', color: 'sand' },
  { label: 'Food & hospitality', search: 'food', icon: 'cup', count: '4,210 roles', color: 'bluewash' }
]

const featuredAdLinks = [
  'https://araplhn.org/4/658081cc69d4524fbc740f9144919b7f',
  'https://araplhn.org/4/658081cc69d4524fbc740f9144919b7f',
  'https://araplhn.org/4/658081cc69d4524fbc740f9144919b7f',
  'https://araplhn.org/4/658081cc69d4524fbc740f9144919b7f'
]
const featuredImageFallback = '/assets/banner/banner-01.png'
const partnerBenefitsNotice = 'Benefits, if offered, vary by employer and position. Check the full posting for health coverage, paid leave, retirement options, and other perks.'

function getPopularPartnerJobs(list) {
  const popular = list.filter((item) => item.popular)
  return popular.length ? popular : list.slice(0, 8)
}

function getPartnerSummary(job) {
  const description = job?.description || ''
  const summaryEnd = description.search(/[.!?](?:\s|$)/)
  return summaryEnd === -1 ? description : description.slice(0, summaryEnd + 1)
}

function buildBrowseJobs(list) {
  return getPopularPartnerJobs(list).map((offer, index) => ({
    ...offer,
    location: offer.location || 'United States',
    distance: offer.remote ? 'Remote' : (offer.country === 'GB' ? 'UK' : offer.country === 'CA' ? 'Canada' : 'Nationwide'),
    pay: offer.pay || 'Competitive pay',
    payValue: Number.parseFloat((offer.pay || '18').replace(/[^0-9.]/g, '')) || 18,
    schedule: offer.schedule || 'Full-time & Part-time',
    type: offer.type || 'Partner opportunity',
    posted: offer.posted || 'Hiring now',
    postedValue: index + 1,
    badge: offer.badge || 'Hiring now',
    remote: Boolean(offer.remote),
    logo: (offer.company || 'W').charAt(0),
    tags: (offer.benefits || []).slice(0, 2)
  }))
}

const cities = ['Austin, TX', 'London, UK', 'Toronto, ON', 'Chicago, IL', 'Phoenix, AZ', 'Remote — US/UK/CA']
const employers = ['Northstar Health', 'Harbor & Pine', 'Lumen Logistics', 'Brightline Software', 'Atlas Community Clinic', 'Cedar & Co. Coffee']

function Icon({ name, size = 20, stroke = 1.8 }) {
  const paths = {
    search: [['circle', 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z'], ['path', 'm21 21-4.3-4.3']],
    pin: [['path', 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z'], ['circle', 'M12 10a2.5 2.5 0 1 0 0 .01']],
    chevron: [['path', 'm9 18 6-6-6-6']],
    arrow: [['path', 'M5 12h14'], ['path', 'm13 6 6 6-6 6']],
    bookmark: [['path', 'M6 4.7A1.7 1.7 0 0 1 7.7 3h8.6A1.7 1.7 0 0 1 18 4.7V21l-6-3.6L6 21V4.7Z']],
    check: [['path', 'm5 12 4 4L19 6']],
    shield: [['path', 'M12 22s8-3.7 8-10V5l-8-3-8 3v7c0 6.3 8 10 8 10Z'], ['path', 'm9 12 2 2 4-4']],
    menu: [['path', 'M4 7h16'], ['path', 'M4 12h16'], ['path', 'M4 17h16']],
    close: [['path', 'm6 6 12 12'], ['path', 'm18 6-12 12']],
    arrowUp: [['path', 'm5 12 7-7 7 7'], ['path', 'M12 19V5']],
    briefcase: [['rect', 'M4 7h16v12H4z'], ['path', 'M9 7V5h6v2'], ['path', 'M4 12h16'], ['path', 'M10 12v2h4v-2']],
    spark: [['path', 'm12 2 1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2Z']],
    heart: [['path', 'M20.8 8.7c0 5.5-8.8 11.2-8.8 11.2S3.2 14.2 3.2 8.7A4.7 4.7 0 0 1 12 6a4.7 4.7 0 0 1 8.8 2.7Z']],
    chat: [['path', 'M20 11.2a7.7 7.7 0 0 1-8 7.5 8.3 8.3 0 0 1-3.6-.8L4 19l1.2-3.8A7.2 7.2 0 0 1 4 11.2a7.7 7.7 0 0 1 8-7.5 7.7 7.7 0 0 1 8 7.5Z']],
    box: [['path', 'm4 8 8-4 8 4-8 4-8-4Z'], ['path', 'M4 8v8l8 4 8-4V8'], ['path', 'M12 12v8']],
    store: [['path', 'M4 10v10h16V10'], ['path', 'M3 10l2-6h14l2 6'], ['path', 'M3 10a3 3 0 0 0 5 0 3 3 0 0 0 5 0 3 3 0 0 0 5 0 3 3 0 0 0 2 0']],
    cup: [['path', 'M5 8h11v6a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5V8Z'], ['path', 'M16 10h2a3 3 0 0 1 0 6h-2'], ['path', 'M8 4v2'], ['path', 'M12 3v3']],
    clock: [['circle', 'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0'], ['path', 'M12 7v5l3 2']],
    dollar: [['circle', 'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0'], ['path', 'M14.5 8.5c-.6-.5-1.4-.8-2.4-.8-1.4 0-2.4.7-2.4 1.8 0 2.8 5.2 1.2 5.2 4.1 0 1.2-1.1 1.9-2.7 1.9-1.1 0-2-.3-2.7-.9'], ['path', 'M12 6v12']],
    users: [['path', 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2'], ['circle', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z'], ['path', 'M22 21v-2a4 4 0 0 0-3-3.9'], ['path', 'M16 3.1a4 4 0 0 1 0 7.8']],
    target: [['circle', 'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0'], ['circle', 'M12 12m-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0'], ['circle', 'M12 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0-2 0']],
    plus: [['path', 'M12 5v14'], ['path', 'M5 12h14']],
    info: [['circle', 'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0'], ['path', 'M12 8h.01'], ['path', 'M11 12h1v4h1']],
    external: [['path', 'M14 3h7v7'], ['path', 'M10 14 21 3'], ['path', 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6']]
  }
  const shapes = paths[name] || paths.spark
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">{shapes.map(([tag, d], index) => tag === 'rect' ? <rect key={index} x="4" y="7" width="16" height="12" d={d} /> : <path key={index} d={d} />)}</svg>
}

function Logo({ light = false }) {
  return <button className={`logo ${light ? 'logo-light' : ''}`} onClick={() => navigate('/')} aria-label="Workly home"><span className="logo-mark"><span></span><span></span><i></i></span><span>workly</span></button>
}

function navigate(path) {
  window.history.pushState({}, '', path)
  window.dispatchEvent(new PopStateEvent('popstate'))
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function Header({ compact = false }) {
  const [menuOpen, setMenuOpen] = useState(false)
  return <header className={`site-header ${compact ? 'site-header-compact' : ''}`}>
    <div className="header-inner">
      <Logo />
      <nav className={`primary-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Primary navigation">
        <button onClick={() => { navigate('/jobs'); setMenuOpen(false) }}>Find jobs</button>
        <button onClick={() => { navigate('/blog'); setMenuOpen(false) }}>Career blog</button>
        <button onClick={() => { navigate('/safety-guide'); setMenuOpen(false) }}>Safety guide</button>
      </nav>
      <div className="header-actions">
        <button className="text-button" onClick={() => navigate('/signin')}>Sign in</button>
        <button className="button button-dark button-small" onClick={() => navigate('/create-profile')}>Create profile</button>
      </div>
      <button className="menu-toggle" aria-label="Toggle menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><Icon name={menuOpen ? 'close' : 'menu'} /></button>
    </div>
  </header>
}

function SearchBar({ initialQuery = '', initialLocation = '', large = false, onSearch }) {
  const [query, setQuery] = useState(initialQuery)
  const [location, setLocation] = useState(initialLocation)
  const submit = (event) => {
    event.preventDefault()
    onSearch({ query, location })
  }
  return <form className={`search-bar ${large ? 'search-bar-large' : ''}`} onSubmit={submit} role="search">
    <div className="search-field search-keyword"><Icon name="search" size={large ? 22 : 19} /><div><label htmlFor="job-query">What</label><input id="job-query" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Job title, skill, or company" /></div></div>
    <div className="search-divider"></div>
    <div className="search-field"><Icon name="pin" size={large ? 22 : 19} /><div><label htmlFor="job-location">Where</label><input id="job-location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City, country, or remote" /></div></div>
    <button className="button button-teal search-submit" type="submit"><span>Search jobs</span><Icon name="arrow" size={18} /></button>
  </form>
}

function EmployerMonogram({ job, large = false }) {
  return <div className={`employer-monogram monogram-${job.accent || 'teal'} ${large ? 'monogram-large' : ''}`} aria-hidden="true">{job.logo || (job.company || 'W').charAt(0)}</div>
}

function JobCard({ job, onSelect, onSave, saved }) {
  return <article className={`job-card ${job.image ? 'job-card-with-poster' : ''}`}>
    {job.image ? <img className="job-card-poster" src={job.image} alt={`${job.title} job poster`} loading="lazy" /> : null}
    <div className="job-card-top"><EmployerMonogram job={job} /><div className="job-card-meta"><span className="eyebrow">{job.company}</span><span className="job-age"><Icon name="clock" size={13} /> {job.posted}</span></div><button className={`save-button ${saved ? 'is-saved' : ''}`} onClick={() => onSave(job.id)} aria-label={saved ? `Unsave ${job.title}` : `Save ${job.title}`}><Icon name="bookmark" size={19} /></button></div>
    <button className="job-card-title" onClick={() => onSelect(job.id)}>{job.title}</button>
    <div className="job-card-pay"><strong>{job.pay}</strong><span className="verified"><Icon name="check" size={13} /> {job.badge}</span></div>
    <div className="job-card-location"><Icon name="pin" size={15} /> {job.location} <span>·</span> {job.distance}</div>
    <div className="job-card-tags">{(job.tags || []).slice(0, 2).map((tag) => <span key={tag}>{tag}</span>)}</div>
    <div className="job-card-bottom"><span className="schedule-tag">{job.schedule}</span><button className="arrow-link" onClick={() => onSelect(job.id)}>View job <Icon name="arrow" size={15} /></button></div>
  </article>
}

function CpaJobCard({ job, onDetails, resolveHref }) {
  const image = job.image || featuredImageFallback
  const applyHref = resolveHref ? resolveHref(job) : job.href
  return <article className={`cpa-job-card cpa-${job.accent}`} style={{ backgroundImage: `linear-gradient(180deg, rgba(16,36,43,.08), rgba(16,36,43,.88)), url("${image}")`, backgroundPosition: job.image ? 'left center' : 'center' }}>
    <div className="cpa-job-shade"></div>
    <div className="cpa-job-content"><span className="cpa-job-label">Featured opportunity</span><h3>{job.title}</h3><p className="cpa-job-note">{getPartnerSummary(job)}</p><div className="cpa-actions"><button className="button button-light cpa-apply" onClick={() => onDetails(job.id)}>View Details <Icon name="arrow" size={15} /></button><a className="cpa-direct-link" href={applyHref} target="_blank" rel="sponsored noopener noreferrer">Apply Now <Icon name="external" size={13} /></a></div></div>
  </article>
}

function useIsMobile(breakpoint = 767) {
  const [isMobile, setIsMobile] = useState(() => (typeof window !== 'undefined' ? window.innerWidth <= breakpoint : false))
  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${breakpoint}px)`)
    const update = () => setIsMobile(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [breakpoint])
  return isMobile
}

function AdsterraAd({ placement }) {
  const units = {
    leaderboard: { key: '1308ecb110819f45518a84cdc7e04558', width: 728, height: 90 },
    mobile: { key: '02bd90bd24bf6fb2a9a1d2e5324f48a7', width: 320, height: 50 },
    skyscraper: { key: 'ba1da624c50a02e962780cbf45f6a7a9', width: 160, height: 600 },
    rectangle: { key: 'f81da5920b0fc591c4afe1a715fdb7c8', width: 300, height: 250 }
  }
  const unit = units[placement] || units.leaderboard
  const options = JSON.stringify({ key: unit.key, format: 'iframe', height: unit.height, width: unit.width, params: {} })
  const srcDoc = `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>html,body{margin:0;width:100%;height:100%;overflow:hidden;display:flex;align-items:center;justify-content:center}iframe{border:0;max-width:100%}</style></head><body><script>window.atOptions=${options};<\/script><script data-cfasync="false" src="https://bauval.org/22/${unit.key}"><\/script></body></html>`
  return <iframe className="adsterra-ad-frame" title={`Advertisement ${unit.width} by ${unit.height}`} width={unit.width} height={unit.height} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" srcDoc={srcDoc} />
}

function NativeAdSlot() {
  const srcDoc = `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>html,body{margin:0;padding:0;width:100%;background:transparent;font-family:sans-serif;overflow-x:hidden}</style></head><body><script async fetchpriority="high" data-cfasync="false" src="https://bauval.org/21/4d8c339b70f9609229ded129287d27a9"><\/script><div id="container-4d8c339b70f9609229ded129287d27a9"></div></body></html>`
  return <div className="featured-ad-link native-ad-wrap"><span className="featured-ad-disclosure">Sponsored</span><div className="native-ad-slot"><iframe className="adsterra-ad-frame adsterra-native-frame" title="Sponsored recommendations" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" srcDoc={srcDoc} /></div></div>
}

function FeaturedAdSlot() {
  const isMobile = useIsMobile(767)
  return <div className="featured-ad-link"><span className="featured-ad-disclosure">Advertisement</span><div className={`featured-ad-slot ${isMobile ? 'is-mobile-banner' : ''}`}><AdsterraAd placement={isMobile ? 'mobile' : 'leaderboard'} /></div></div>
}

function BoxAdSlot() {
  return <div className="featured-ad-link box-ad-wrap"><span className="featured-ad-disclosure">Advertisement</span><div className="box-ad-slot"><AdsterraAd placement="rectangle" /></div></div>
}

function TallAdSlot() {
  return <div className="tall-ad-slot"><AdsterraAd placement="skyscraper" /></div>
}

function SignalArtwork() {
  return <div className="signal-art" aria-label="A visual pattern of connected opportunities" role="img"><div className="art-grid"></div><div className="art-orbit orbit-one"></div><div className="art-orbit orbit-two"></div><div className="art-line line-one"></div><div className="art-line line-two"></div><div className="art-node node-one"><Icon name="briefcase" size={19} /></div><div className="art-node node-two"><Icon name="spark" size={18} /></div><div className="art-node node-three"><Icon name="pin" size={18} /></div><div className="art-card floating-card"><div className="mini-avatar">N</div><div><strong>Great match</strong><span>Customer Success · Austin</span></div><Icon name="check" size={16} /></div><div className="art-card floating-card two"><span className="mini-pulse"></span><div><strong>4 new roles</strong><span>within 5 miles</span></div></div></div>
}

function HomePage({ onSearch, onSelect, resolveHref, geoInfo }) {
  const homeFeatured = featuredJobs.slice(0, 12)
  return <>
    <Header />
    <main>
      <section className="hero-section hero-banner-section" style={{ backgroundImage: `url(${featuredImageFallback})` }}>
        <div className="hero-inner page-width">
          <div className="hero-copy"><div className="status-kicker"><span className="live-dot"></span> The clearer way to find your next move</div><h1>Work that fits<br /><em>your real life.</em></h1><p className="hero-subtitle">Search opportunities with transparent pay, real employers, and the flexibility you actually need across the US, UK &amp; Canada.</p><SearchBar large onSearch={onSearch} /><div className="hero-trust"><span><Icon name="shield" size={16} /> Verified opportunities</span><span><Icon name="check" size={16} /> No guesswork</span><span><Icon name="users" size={16} /> 2.4M+ people hired</span></div></div><SignalArtwork /></div>
        <div className="hero-wave"></div>
      </section>

      <section className="stat-strip"><div className="page-width stat-grid"><div><strong>2.4M<span>+</span></strong><span>people connected to work</span></div><div><strong>86<span>%</span></strong><span>of roles show pay up front</span></div><div><strong>4.8<span>/5</span></strong><span>job seeker experience rating</span></div><div><strong>US · UK · CA</strong><span>and global remote roles</span></div></div></section>

      <section className="section page-width" id="how-it-works"><div className="section-heading"><div><span className="section-label">A better search, by design</span><h2>Start with what<br /><em>matters to you.</em></h2></div><p>Whether you want a fast start, a flexible schedule, or a place to grow, Workly keeps the important details in view.</p></div><div className="steps-grid"><div className="step-card"><span className="step-number">01</span><div className="step-icon mint-icon"><Icon name="target" size={24} /></div><h3>Tell us your kind of work</h3><p>Search by role, skill, company, or the life you want your schedule to support.</p><button className="text-arrow" onClick={() => navigate('/jobs')}>Explore roles <Icon name="arrow" size={15} /></button></div><div className="step-card featured-step"><span className="step-number">02</span><div className="step-icon navy-icon"><Icon name="spark" size={24} /></div><h3>See the full picture</h3><p>Transparent pay, schedule, distance, and benefits help you decide with confidence.</p><button className="text-arrow" onClick={() => navigate('/jobs')}>See how it works <Icon name="arrow" size={15} /></button></div><div className="step-card"><span className="step-number">03</span><div className="step-icon peach-icon"><Icon name="briefcase" size={24} /></div><h3>Make your next move</h3><p>Save the roles that feel right and apply when you’re ready—no pressure, no clutter.</p><button className="text-arrow" onClick={() => navigate('/create-profile')}>Create your profile <Icon name="arrow" size={15} /></button></div></div></section>

      <section className="section jobs-section"><div className="section-heading compact-heading"><div><span className="section-label">{geoInfo?.country ? `Featured opportunities · ${geoInfo.country}` : 'Featured JOB opportunities'}</span><h2>Jobs hiring <em>now.</em></h2></div><button className="outline-button" onClick={() => navigate('/jobs')}>Browse all jobs <Icon name="arrow" size={16} /></button></div><div className="cpa-jobs-grid">{homeFeatured.map((job, index) => <React.Fragment key={job.id}><CpaJobCard job={job} onDetails={(id) => navigate(`/jobs/partner/${id}`)} resolveHref={resolveHref} />{index % 3 === 2 ? <FeaturedAdSlot href={featuredAdLinks[Math.floor(index / 3)]} /> : null}</React.Fragment>)}</div><p className="featured-jobs-note">Featured opportunities are provided by external hiring partners. Select View Details to review the listing, then apply through the partner link.</p></section>

      <section className="section category-section"><div className="section-heading compact-heading"><div><span className="section-label">Find your lane</span><h2>Popular <em>right now.</em></h2></div><button className="text-arrow" onClick={() => navigate('/jobs')}>View all categories <Icon name="arrow" size={15} /></button></div><div className="category-scroller">{categories.map((category) => <button className={`category-card category-${category.color}`} key={category.label} onClick={() => onSearch({ query: category.search, location: '' })}><div className="category-icon"><Icon name={category.icon} size={22} /></div><span>{category.label}</span><small>{category.count}</small><Icon name="arrow" size={17} /></button>)}</div></section>

      <section className="section page-width home-blog-strip">
        <div className="section-heading compact-heading">
          <div><span className="section-label">Career guides &amp; pay insights</span><h2>Latest from the <em>blog.</em></h2></div>
          <button className="outline-button" onClick={() => navigate('/blog')}>Read all articles <Icon name="arrow" size={16} /></button>
        </div>
        <div className="blog-grid">
          {blogPosts.slice(0, 3).map((post) => <article className="blog-card" key={post.slug}>
            {post.image ? <img className="blog-card-image" src={post.image} alt={post.title} loading="lazy" /> : null}
            <div className="blog-card-body">
              <span className="blog-card-meta">{post.category} · {post.readTime}</span>
              <h3><button className="blog-card-title" onClick={() => navigate(`/blog/${post.slug}`)}>{post.title}</button></h3>
              <p>{post.excerpt}</p>
              <button className="arrow-link" onClick={() => navigate(`/blog/${post.slug}`)}>Read guide <Icon name="arrow" size={15} /></button>
            </div>
          </article>)}
        </div>
      </section>

      <section className="employer-band" id="employers"><div className="page-width employer-band-inner"><div className="employer-copy"><span className="section-label light-label">Built for the people doing the hiring, too</span><h2>Good teams deserve<br /><em>good people.</em></h2><p>Reach motivated candidates with job details that make the right fit easier to spot—before the first interview.</p><button className="button button-light" onClick={() => navigate('/about')}>Learn about Workly <Icon name="arrow" size={17} /></button></div><div className="employer-art"><div className="employer-art-circle"></div><div className="employer-art-card"><span className="mini-avatar dark">H</span><div><strong>Retail Team Lead</strong><span>Harbor &amp; Pine · Chicago</span></div><span className="match-score">92%<small>match</small></span></div><div className="employer-art-card second"><span className="mini-avatar purple">B</span><div><strong>Product Support</strong><span>Brightline · Remote</span></div><span className="match-score">88%<small>match</small></span></div></div></div></section>

      <section className="section browse-section page-width"><div className="section-heading compact-heading"><div><span className="section-label">Your next neighborhood</span><h2>Explore work<br /><em>near you.</em></h2></div><p>Local opportunity, with a wider view.</p></div><div className="browse-columns"><div className="browse-panel"><div className="browse-panel-head"><div className="panel-icon"><Icon name="pin" size={20} /></div><div><h3>Top cities &amp; hubs</h3><span>Roles people are exploring</span></div></div><div className="link-list">{cities.map((city, index) => <button key={city} onClick={() => onSearch({ query: '', location: city.split(',')[0] })}><span>{city}</span><small>{[1240, 980, 770, 650, 510, 1860][index]} jobs</small><Icon name="chevron" size={15} /></button>)}</div></div><div className="browse-panel"><div className="browse-panel-head"><div className="panel-icon peach-icon"><Icon name="briefcase" size={20} /></div><div><h3>Trusted employers</h3><span>Companies hiring on Workly</span></div></div><div className="link-list">{employers.map((company, index) => <button key={company} onClick={() => onSearch({ query: company, location: '' })}><span>{company}</span><small>{[32, 18, 26, 14, 21, 12][index]} open roles</small><Icon name="chevron" size={15} /></button>)}</div></div></div></section>

      <section className="safety-strip"><div className="page-width safety-inner"><div className="safety-icon"><Icon name="shield" size={25} /></div><div><strong>Your safety comes first.</strong><span>We flag suspicious listings and keep your personal information private. <button onClick={() => navigate('/safety-guide')}>Read our safety guide <Icon name="arrow" size={14} /></button></span></div><Icon name="check" size={20} /></div></section>
    </main>
    <Footer />
  </>
}

function getWeeklyPayEstimate(pay = '') {
  if (!pay || !pay.includes('/hr')) return ''
  const currency = pay.includes('£') ? '£' : pay.includes('CA$') ? 'CA$' : '$'
  const rangeMatch = pay.match(/(\d+(?:\.\d+)?)\s*[–-]\s*\$?£?CA\$?(\d+(?:\.\d+)?)/)
  if (rangeMatch) {
    const minW = Math.round(Number(rangeMatch[1]) * 40)
    const maxW = Math.round(Number(rangeMatch[2]) * 40)
    return `Est. ${currency}${minW.toLocaleString()}–${currency}${maxW.toLocaleString()}/wk (40h)`
  }
  const singleMatch = pay.match(/(\d+(?:\.\d+)?)/)
  if (singleMatch) {
    const wk = Math.round(Number(singleMatch[1]) * 40)
    return `Est. ~${currency}${wk.toLocaleString()}/wk (40h)`
  }
  return ''
}

function renderParagraphs(text = '') {
  return String(text).split(/\n\n+/).filter(Boolean).map((p, idx) => <p key={idx}>{p}</p>)
}

function JobFaqSection({ faqs = [] }) {
  const [openIdx, setOpenIdx] = useState(0)
  if (!faqs.length) return null
  return <section className="partner-detail-section job-faq-section">
    <h2>Frequently asked questions</h2>
    <div className="job-faq-list">
      {faqs.map((item, idx) => <div className={`job-faq-item ${openIdx === idx ? 'is-open' : ''}`} key={item.q}>
        <button type="button" className="job-faq-question" aria-expanded={openIdx === idx} onClick={() => setOpenIdx(openIdx === idx ? -1 : idx)}>
          <span>{item.q}</span>
          <Icon name="chevron" size={16} />
        </button>
        {openIdx === idx ? <p className="job-faq-answer">{item.a}</p> : null}
      </div>)}
    </div>
  </section>
}

function QuickAlertBox() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('')
  const submit = async (event) => {
    event.preventDefault()
    if (!email.trim()) return
    setStatus('sending')
    try {
      await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), source: 'jobs-alert-bar' })
      }).catch(() => {})
    } finally {
      setStatus('done')
      setEmail('')
    }
  }
  return <section className="job-alert-strip">
    <div>
      <span className="section-label">Daily job alerts</span>
      <h3>Get new US, UK &amp; Canada openings in your inbox.</h3>
      <p>Free daily digest of high-pay warehouse, delivery, retail, and remote roles.</p>
    </div>
    {status === 'done'
      ? <div className="job-alert-done"><Icon name="check" size={18} /> You’re subscribed to daily Workly job alerts!</div>
      : <form className="job-alert-form" onSubmit={submit}>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email address" aria-label="Email for job alerts" />
          <button className="button button-teal" type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Saving...' : 'Get Alerts'}</button>
        </form>}
  </section>
}

function JobsPage({ onSelect, onSave, saved, resolveHref, liveOffers }) {
  const params = new URLSearchParams(window.location.search)
  const [query, setQuery] = useState(params.get('query') || '')
  const [location, setLocation] = useState(params.get('location') || '')
  const [sort, setSort] = useState('Relevance')
  const [filters, setFilters] = useState({ fullTime: false, partTime: false, remote: false, verified: false, savedOnly: false })
  const [payRange, setPayRange] = useState('Any pay')
  const [distance, setDistance] = useState('Any distance')
  const [mobileFilters, setMobileFilters] = useState(false)
  const [queryDraft, setQueryDraft] = useState(query)
  const [locationDraft, setLocationDraft] = useState(location)
  const browseJobs = useMemo(() => buildBrowseJobs(featuredJobs), [])
  const popularPartnerJobs = useMemo(() => getPopularPartnerJobs(featuredJobs), [])
  const filteredJobs = useMemo(() => {
    const combined = [...browseJobs, ...jobs]
    let result = combined.filter((job) => {
      const haystack = `${job.title} ${job.company} ${job.type} ${job.location}`.toLowerCase()
      const matchesQuery = !query.trim() || haystack.includes(query.toLowerCase().trim())
      const matchesLocation = !location.trim() || job.location.toLowerCase().includes(location.toLowerCase().trim()) || (location.toLowerCase().includes('remote') && job.remote)
      const matchesType = (!filters.fullTime && !filters.partTime) || (filters.fullTime && job.schedule.toLowerCase().includes('full-time')) || (filters.partTime && job.schedule.toLowerCase().includes('part-time'))
      const matchesRemote = !filters.remote || job.remote
      const matchesVerified = !filters.verified || ['Verified pay', 'Benefits included', 'Top employer', 'Hiring now'].includes(job.badge)
      const matchesSaved = !filters.savedOnly || saved.includes(job.id)
      const matchesPay = payRange === 'Any pay' || (payRange === '$20+/hr' && job.payValue >= 20) || (payRange === '$30+/hr' && job.payValue >= 30)
      const miles = Number.parseFloat(job.distance)
      const matchesDistance = distance === 'Any distance' || (distance === 'Within 5 miles' && !job.remote && miles <= 5) || (distance === 'Remote only' && job.remote)
      return matchesQuery && matchesLocation && matchesType && matchesRemote && matchesVerified && matchesSaved && matchesPay && matchesDistance
    })
    if (sort === 'Newest') result.sort((a, b) => a.postedValue - b.postedValue)
    if (sort === 'Pay: high to low') result.sort((a, b) => b.payValue - a.payValue)
    return result
  }, [query, location, sort, filters, payRange, distance, browseJobs, saved])
  const applySearch = (event) => { event.preventDefault(); setQuery(queryDraft); setLocation(locationDraft); navigate(`/jobs?query=${encodeURIComponent(queryDraft)}&location=${encodeURIComponent(locationDraft)}`) }
  const toggle = (key) => setFilters((old) => ({ ...old, [key]: !old[key] }))
  const clearFilters = () => { setFilters({ fullTime: false, partTime: false, remote: false, verified: false, savedOnly: false }); setPayRange('Any pay'); setDistance('Any distance') }
  return <><Header compact /><main className="results-page"><div className="results-hero"><div className="page-width"><span className="section-label">Your next move starts here</span><h1>Find a role that<br /><em>fits your life.</em></h1><form className="results-search" onSubmit={applySearch}><div><Icon name="search" size={19} /><input aria-label="Search jobs" value={queryDraft} onChange={(e) => setQueryDraft(e.target.value)} placeholder="Job title, skill, or company" /></div><div><Icon name="pin" size={19} /><input aria-label="Search location" value={locationDraft} onChange={(e) => setLocationDraft(e.target.value)} placeholder="City, country, or remote" /></div><button className="button button-teal" type="submit">Update search</button></form></div></div><div className="page-width results-layout"><aside className={`filter-sidebar ${mobileFilters ? 'is-open' : ''}`}><div className="filter-head"><strong>Filter jobs</strong><button onClick={() => setMobileFilters(false)} aria-label="Close filters"><Icon name="close" size={18} /></button></div><div className="filter-group"><span>Schedule</span><label><input type="checkbox" checked={filters.fullTime} onChange={() => toggle('fullTime')} /> Full-time <small>2,840</small></label><label><input type="checkbox" checked={filters.partTime} onChange={() => toggle('partTime')} /> Part-time <small>1,190</small></label><label><input type="checkbox" checked={filters.remote} onChange={() => toggle('remote')} /> Remote <small>480</small></label></div><div className="filter-group"><span>Job details</span><label><input type="checkbox" checked={filters.verified} onChange={() => toggle('verified')} /> Verified pay <small>1,760</small></label><label><input type="checkbox" checked={filters.savedOnly} onChange={() => toggle('savedOnly')} /> Saved jobs <small>{saved.length}</small></label></div><div className="filter-group"><span>Pay &amp; distance</span><select className="filter-select" aria-label="Pay range" value={payRange} onChange={(e) => setPayRange(e.target.value)}><option>Any pay</option><option>$20+/hr</option><option>$30+/hr</option></select><select className="filter-select" aria-label="Distance" value={distance} onChange={(e) => setDistance(e.target.value)}><option>Any distance</option><option>Within 5 miles</option><option>Remote only</option></select></div><button className="clear-filters" onClick={clearFilters}>Clear all filters</button><TallAdSlot /><TallAdSlot /></aside><div className="results-content"><div className="results-toolbar"><div><button className="mobile-filter-button" onClick={() => setMobileFilters(true)}><Icon name="target" size={16} /> Filters</button><strong>{filteredJobs.length} jobs</strong><span>{query || location ? 'matching your search' : 'worth a look today'}</span></div><label className="sort-control">Sort by <select value={sort} onChange={(e) => setSort(e.target.value)}><option>Relevance</option><option>Newest</option><option>Pay: high to low</option></select></label></div>{filteredJobs.length ? <div className="results-list">{filteredJobs.map((job, index) => <React.Fragment key={job.id}><JobCard job={job} onSelect={onSelect} onSave={onSave} saved={saved.includes(job.id)} />{index % 2 === 1 && index < 6 ? <FeaturedAdSlot href={featuredAdLinks[Math.floor(index / 2)]} /> : null}</React.Fragment>)}</div> : <div className="empty-state"><div className="empty-icon"><Icon name="search" size={28} /></div><h2>No exact matches yet.</h2><p>Try a broader job title, nearby city, or remove a filter. There are new roles added every day.</p><button className="button button-teal" onClick={() => { setQuery(''); setLocation(''); setQueryDraft(''); setLocationDraft(''); clearFilters() }}>Show all jobs</button></div>}</div><aside className="results-ad-column"><FeaturedAdSlot href={featuredAdLinks[0]} /><TallAdSlot /><TallAdSlot /></aside></div><div className="page-width"><QuickAlertBox /></div>{liveOffers.length ? <section className="section partner-opportunities page-width"><div className="section-heading compact-heading"><div><span className="section-label">Matched to your location</span><h2>Local &amp; partner <em>openings.</em></h2></div><p>Active opportunities currently available in your region.</p></div><div className="cpa-jobs-grid partner-jobs-grid">{liveOffers.slice(0, 6).map((offer, idx) => <article key={offer.id || idx} className={`cpa-job-card cpa-${['teal', 'orange', 'navy', 'purple', 'coral', 'blue'][idx % 6]}`} style={{ backgroundImage: `linear-gradient(180deg, rgba(16,36,43,.18), rgba(16,36,43,.92)), url("${featuredImageFallback}")`, backgroundPosition: 'center' }}><div className="cpa-job-shade"></div><div className="cpa-job-content"><span className="cpa-job-label">Regional match</span><h3>{offer.title}</h3><p className="cpa-job-note">{offer.description || 'Verified local partner opening available in your area.'}</p><div className="cpa-actions"><a className="button button-light cpa-apply" href={offer.url} target="_blank" rel="sponsored noopener noreferrer">Apply Now <Icon name="external" size={15} /></a></div></div></article>)}</div></section> : null}<div className="page-width"><NativeAdSlot /></div><section className="section partner-opportunities page-width"><div className="section-heading compact-heading"><div><span className="section-label">More partner opportunities</span><h2>More jobs to <em>explore.</em></h2></div><p>Additional listings from Workly partners are available here.</p></div><div className="cpa-jobs-grid partner-jobs-grid">{popularPartnerJobs.map((job) => <CpaJobCard key={job.id} job={job} onDetails={(id) => navigate(`/jobs/partner/${id}`)} resolveHref={resolveHref} />)}</div></section><section className="jobs-footer-ad page-width"><FeaturedAdSlot href={featuredAdLinks[2]} /></section></main><Footer /></>
}

function JobDetail({ job, onSave, saved, onBack, resolveHref, onShare }) {
  const applyHref = resolveHref ? resolveHref(job) : (featuredJobs[0]?.href || '/jobs')
  const weeklyEst = getWeeklyPayEstimate(job.pay)
  return <><Header compact /><main className="detail-page"><div className="detail-top"><div className="page-width"><button className="back-link" onClick={onBack}><Icon name="arrow" size={16} /> Back to search</button><div className="detail-intro"><EmployerMonogram job={job} large /><div><span className="section-label">{job.company}</span><h1>{job.title}</h1><div className="detail-location"><Icon name="pin" size={17} /> {job.location} <span>·</span> Posted {job.posted}</div></div><div className="detail-intro-actions"><button className={`save-detail ${saved ? 'is-saved' : ''}`} onClick={() => onSave(job.id)}><Icon name="bookmark" size={18} /> {saved ? 'Saved' : 'Save job'}</button><button className="save-detail" onClick={onShare}><Icon name="external" size={16} /> Share</button></div></div></div></div><div className="page-width detail-layout"><article className="detail-main"><div className="detail-pay-card"><div><span>Pay range</span><strong>{job.pay}</strong>{weeklyEst ? <small className="weekly-est">{weeklyEst}</small> : null}</div><div><span>Schedule</span><strong>{job.schedule}</strong></div><div><span>Workplace</span><strong>{job.remote ? 'Remote' : 'On-site'}</strong></div><span className="verified large-verified"><Icon name="check" size={14} /> {job.badge}</span></div><section className="detail-section"><h2>About the role</h2><div className="rich-copy">{renderParagraphs(job.description)}</div></section>{job.shiftDetails ? <section className="detail-section"><h2>Shift &amp; schedule details</h2><p>{job.shiftDetails}</p></section> : null}<section className="detail-section"><h2>What you’ll do</h2><ul className="detail-list">{job.responsibilities.map((item) => <li key={item}><Icon name="check" size={17} /> {item}</li>)}</ul></section><section className="detail-section"><h2>What you’ll bring</h2><ul className="detail-list">{job.qualifications.map((item) => <li key={item}><Icon name="check" size={17} /> {item}</li>)}</ul></section><section className="detail-section"><h2>Benefits &amp; perks</h2><div className="benefit-chips">{job.benefits.map((item) => <span key={item}><Icon name="spark" size={14} /> {item}</span>)}</div></section>{job.hiringProcess?.length ? <section className="detail-section"><h2>How to apply &amp; hiring timeline</h2><ol className="hiring-steps">{job.hiringProcess.map((step) => <li key={step}>{step}</li>)}</ol></section> : null}<JobFaqSection faqs={job.faqs} /><div className="safety-note"><Icon name="shield" size={20} /><div><strong>Stay safe while you search</strong><p>Workly will never ask you to pay to apply or share sensitive financial information before an offer.</p></div></div></article><aside className="apply-card"><div className="apply-card-top"><span className="eyebrow">Ready when you are</span><h2>Make your move.</h2><p>Apply directly to {job.company} in a few simple steps.</p></div><a className="button button-teal apply-button" href={applyHref} target="_blank" rel="sponsored noopener noreferrer">Apply now <Icon name="external" size={16} /></a><span className="apply-note"><Icon name="shield" size={14} /> Your information stays private</span><div className="company-mini"><EmployerMonogram job={job} /><div><strong>{job.company}</strong><span>Hiring on Workly</span></div><Icon name="chevron" size={16} /></div><button className="report-link" onClick={() => navigate('/safety-guide')}>View safety guidelines</button></aside></div></main><Footer /></>
}

function PartnerJobDetail({ job, onBack, resolveHref, onSave, saved, onShare }) {
  const image = job.image || featuredImageFallback
  const applyHref = resolveHref ? resolveHref(job) : job.href
  const summary = getPartnerSummary(job)
  const responsibilities = job.responsibilities || []
  const qualifications = job.qualifications || []
  const benefits = job.benefits || []
  const weeklyEst = getWeeklyPayEstimate(job.pay)
  return <>
    <Header compact />
    <main className="partner-detail-page">
      <div className="page-width">
        <button className="back-link" onClick={onBack}><Icon name="arrow" size={16} /> Back to all jobs</button>
        <article className={`partner-detail-card cpa-${job.accent}`} style={{ backgroundImage: `linear-gradient(90deg, rgba(16,36,43,.95), rgba(16,36,43,.48)), url("${image}")` }}>
          <div>
            <span className="cpa-job-label">{job.company || 'Workly partner'} · {job.badge || 'Partner opportunity'}</span>
            <h1>{job.title}</h1>
            <p>{summary}</p>
            <span className="partner-detail-meta"><Icon name="pin" size={16} /> {job.location || 'United States'} <span>·</span> {job.schedule || 'Flexible'}</span>
            <div className="partner-hero-actions">
              <a className="button button-light partner-apply" href={applyHref} target="_blank" rel="sponsored noopener noreferrer">Apply Now <Icon name="external" size={16} /></a>
              <button className={`button button-outline-light ${saved ? 'is-saved' : ''}`} onClick={() => onSave(job.id)}><Icon name="bookmark" size={16} /> {saved ? 'Saved' : 'Save'}</button>
              <button className="button button-outline-light" onClick={onShare}><Icon name="external" size={15} /> Share</button>
            </div>
          </div>
        </article>
        <div className="partner-detail-layout">
          <article className="partner-copy">
            <div className="partner-summary">
              <div><span>Pay range</span><strong>{job.pay || 'Competitive pay'}</strong>{weeklyEst ? <small className="weekly-est">{weeklyEst}</small> : null}</div>
              <div><span>Schedule</span><strong>{job.schedule || 'Full-time & Part-time'}</strong></div>
              <div><span>Location</span><strong>{job.location || 'United States'}</strong></div>
            </div>
            <section className="partner-detail-section partner-overview">
              <span className="section-label">About this opportunity</span>
              <div className="rich-copy">{renderParagraphs(job.description)}</div>
            </section>
            {job.shiftDetails ? <section className="partner-detail-section">
              <h2>Shift &amp; schedule details</h2>
              <p>{job.shiftDetails}</p>
            </section> : null}
            {responsibilities.length ? <section className="partner-detail-section">
              <h2>What you’ll do</h2>
              <ul className="detail-list">{responsibilities.map((item) => <li key={item}><Icon name="check" size={17} /> {item}</li>)}</ul>
            </section> : null}
            {qualifications.length ? <section className="partner-detail-section">
              <h2>What you’ll bring</h2>
              <ul className="detail-list">{qualifications.map((item) => <li key={item}><Icon name="check" size={17} /> {item}</li>)}</ul>
            </section> : null}
            <section className="partner-detail-section">
              <h2>Benefits &amp; perks</h2>
              {benefits.length
                ? <div className="benefit-chips">{benefits.map((item) => <span key={item}><Icon name="spark" size={14} /> {item}</span>)}</div>
                : <p className="partner-detail-note">{partnerBenefitsNotice}</p>}
            </section>
            {job.hiringProcess?.length ? <section className="partner-detail-section">
              <h2>How to apply &amp; hiring timeline</h2>
              <ol className="hiring-steps">{job.hiringProcess.map((step) => <li key={step}>{step}</li>)}</ol>
            </section> : null}
            <JobFaqSection faqs={job.faqs} />
            <NativeAdSlot />
            <div className="safety-note"><Icon name="shield" size={20} /><div><strong>Stay safe while you search</strong><p>Verify the destination and never share financial information to apply.</p></div></div>
          </article>
          <aside className="partner-ad"><FeaturedAdSlot href={featuredAdLinks[1]} /><BoxAdSlot /><TallAdSlot /></aside>
        </div>
      </div>
    </main>
    <Footer />
  </>
}

function BlogListPage() {
  return <>
    <Header compact />
    <main className="blog-page">
      <div className="results-hero">
        <div className="page-width">
          <span className="section-label">Workly Career Guides</span>
          <h1>Practical advice for<br /><em>your next job move.</em></h1>
          <p className="hero-subtitle">Hourly pay breakdowns, remote work checklists, and hiring insights across the US, UK, and Canada.</p>
        </div>
      </div>
      <div className="page-width blog-list-shell">
        <div className="blog-grid">
          {blogPosts.map((post) => <article className="blog-card" key={post.slug}>
            {post.image ? <img className="blog-card-image" src={post.image} alt={post.title} loading="lazy" /> : null}
            <div className="blog-card-body">
              <span className="blog-card-meta">{post.category} · {post.datePosted} · {post.readTime}</span>
              <h2><button className="blog-card-title" onClick={() => navigate(`/blog/${post.slug}`)}>{post.title}</button></h2>
              <p>{post.excerpt}</p>
              <button className="arrow-link" onClick={() => navigate(`/blog/${post.slug}`)}>Read full guide <Icon name="arrow" size={15} /></button>
            </div>
          </article>)}
        </div>
        <div className="jobs-footer-ad"><FeaturedAdSlot href={featuredAdLinks[0]} /></div>
      </div>
    </main>
    <Footer />
  </>
}

function BlogDetailPage({ post, resolveHref }) {
  const related = (post.relatedJobIds || [])
    .map((id) => featuredJobs.find((item) => item.id === id) || jobs.find((item) => item.id === id))
    .filter(Boolean)
  return <>
    <Header compact />
    <main className="partner-detail-page">
      <div className="page-width">
        <button className="back-link" onClick={() => navigate('/blog')}><Icon name="arrow" size={16} /> Back to career blog</button>
        <div className="partner-detail-layout">
          <article className="partner-copy blog-article">
            <span className="section-label">{post.category} · {post.country}</span>
            <h1 className="blog-article-title">{post.title}</h1>
            <div className="blog-article-meta">Published {post.datePosted} <span>·</span> {post.readTime}</div>
            {post.image ? <img className="blog-hero-image" src={post.image} alt={post.title} /> : null}
            <p className="blog-lead">{post.excerpt}</p>
            {(post.sections || []).map((section) => <section className="partner-detail-section" key={section.heading}>
              <h2>{section.heading}</h2>
              {(section.paragraphs || []).map((p, idx) => <p key={idx}>{p}</p>)}
            </section>)}
            <NativeAdSlot />
            {related.length ? <section className="partner-detail-section">
              <span className="section-label">Hiring now</span>
              <h2>Related open roles</h2>
              <div className="cpa-jobs-grid blog-related-grid">
                {related.map((job) => <CpaJobCard key={job.id} job={job} onDetails={(id) => navigate(id.startsWith('partner-') ? `/jobs/partner/${id}` : `/jobs/${id}`)} resolveHref={resolveHref} />)}
              </div>
            </section> : null}
          </article>
          <aside className="partner-ad"><FeaturedAdSlot href={featuredAdLinks[1]} /><BoxAdSlot /><TallAdSlot /></aside>
        </div>
      </div>
    </main>
    <Footer />
  </>
}

function TrustPage({ kind }) {
  const pages = {
    privacy: {
      label: 'Trust & Privacy',
      title: 'Privacy Policy',
      updated: 'Updated December 2026',
      sections: [
        { h: 'Information we collect', p: 'When you create a Workly profile, we collect only the contact details you choose to submit (name, email address, and phone number) so we can share relevant job alerts. We do not sell your personal financial data.' },
        { h: 'External partner links & cookies', p: 'Workly connects job seekers with third-party hiring partners and sponsored job listings. When you click Apply Now, you are redirected to the partner destination, which has its own privacy policy.' },
        { h: 'Your choices', p: 'You may request removal of your job-alert profile at any time by contacting support or unsubscribing from job notifications.' }
      ]
    },
    terms: {
      label: 'Terms of Use',
      title: 'Terms of Service',
      updated: 'Updated December 2026',
      sections: [
        { h: 'Using Workly', p: 'Workly provides job discovery, career guides, and partner job referrals across the United States, United Kingdom, Canada, and international remote regions. Workly is not the direct employer for third-party partner listings.' },
        { h: 'Accuracy of listings', p: 'Pay ranges, schedules, and benefits are provided for informational clarity based on partner summaries. Always verify final compensation and shift terms on the employer application page.' }
      ]
    },
    safety: {
      label: 'Job Seeker Protection',
      title: 'Workly Safety Guide',
      updated: 'Updated December 2026',
      sections: [
        { h: 'Never pay to apply', p: 'Legitimate employers and verified hiring partners will never ask you to pay an application fee, purchase gift cards, or send money for training equipment upfront.' },
        { h: 'Verify the employer domain', p: 'Before sharing sensitive tax, SSN/NIN/SIN, or banking details, confirm you are on the official employer portal and review the role details carefully.' },
        { h: 'Protect your personal data', p: 'Be cautious of unsolicited messages promising guaranteed income without an interview or formal onboarding.' }
      ]
    },
    about: {
      label: 'About Workly',
      title: 'A clearer way to find trusted work.',
      updated: 'Serving US, UK, Canada & Remote',
      sections: [
        { h: 'Our mission', p: 'Workly helps everyday workers—across warehouse, delivery, retail, healthcare, hospitality, and remote customer support—discover clear hourly pay, real shift expectations, and verified hiring paths.' },
        { h: 'How we keep Workly free', p: 'Workly is 100% free for job seekers. We partner with verified employers, hiring networks, and advertising partners (clearly labeled as Sponsored or Advertisement) to keep listings accessible.' }
      ]
    }
  }
  const content = pages[kind] || pages.about
  return <>
    <Header compact />
    <main className="partner-detail-page">
      <div className="page-width trust-shell">
        <button className="back-link" onClick={() => navigate('/')}><Icon name="arrow" size={16} /> Back to home</button>
        <article className="partner-copy trust-card">
          <span className="section-label">{content.label}</span>
          <h1>{content.title}</h1>
          <p className="blog-article-meta">{content.updated}</p>
          {content.sections.map((s) => <section className="partner-detail-section" key={s.h}><h2>{s.h}</h2><p>{s.p}</p></section>)}
        </article>
      </div>
    </main>
    <Footer />
  </>
}

function AuthPage({ mode, onSuccess }) {
  const create = mode === 'create'
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const update = (key) => (event) => setForm((old) => ({ ...old, [key]: event.target.value }))
  const submit = async (event) => {
    event.preventDefault()
    if (create && form.password !== form.confirm) { setError('Passwords do not match. Please try again.'); return }
    if (!form.email || !form.password || (create && (!form.name || !form.phone))) { setError('Please complete all required fields.'); return }
    setError('')
    setSubmitting(true)
    try {
      if (create) {
        await fetch('/api/lead', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: form.name, email: form.email, phone: form.phone, source: 'create-profile' })
        }).catch(() => {})
      }
    } finally {
      setSubmitting(false)
    }
    onSuccess(create ? 'Profile created successfully — see jobs now' : 'Sign in successful — see jobs now')
  }
  return <><Header compact /><main className="auth-page"><div className="auth-shell page-width"><section className="auth-card"><span className="section-label">{create ? 'Your next move starts here' : 'Welcome back to Workly'}</span><h1>{create ? <>Create your<br /><em>Workly profile.</em></> : <>Sign in to<br /><em>find your fit.</em></>}</h1><p className="auth-lead">{create ? 'Save roles, get daily job alerts, and keep your job search in one clear place.' : 'Pick up where you left off and keep exploring roles that fit your life.'}</p><form className="auth-form" onSubmit={submit}>{create ? <><label>Full Name<input value={form.name} onChange={update('name')} placeholder="Your full name" autoComplete="name" /></label><label>Phone Number<input value={form.phone} onChange={update('phone')} placeholder="(555) 123-4567" autoComplete="tel" /></label></> : null}<label>Email<input type="email" value={form.email} onChange={update('email')} placeholder="you@example.com" autoComplete="email" /></label><label>Password<input type="password" value={form.password} onChange={update('password')} placeholder="Enter your password" autoComplete={create ? 'new-password' : 'current-password'} /></label>{create ? <label>Confirm Password<input type="password" value={form.confirm} onChange={update('confirm')} placeholder="Confirm your password" autoComplete="new-password" /></label> : null}{error ? <p className="form-error">{error}</p> : null}<button className="button button-teal auth-submit" type="submit" disabled={submitting}>{submitting ? 'Saving...' : create ? 'Create Now' : 'Sign In'} <Icon name="arrow" size={17} /></button></form><p className="auth-switch">{create ? 'Already have an account?' : 'Don’t have an account?'} <button onClick={() => navigate(create ? '/signin' : '/create-profile')}>{create ? 'Sign in' : 'Create profile'}</button></p></section><aside className="auth-aside"><div className="auth-aside-art profile-photo-art"><img src={create ? '/assets/logo/logo-2.webp' : '/assets/logo/logo-1.webp'} alt={create ? 'Professional woman holding a job offer' : 'Professional woman ready for her next move'} /></div><strong>{create ? 'A clearer way to move forward.' : 'Your next opportunity is closer.'}</strong><p>Transparent details, trusted destinations, and less noise in every step.</p></aside></div></main><Footer /></>
}

function Footer() {
  return <footer className="site-footer"><div className="page-width footer-top"><div className="footer-brand"><Logo light /><p>Find work that fits your life—and employers you can trust.</p><div className="social-row"><button onClick={() => navigate('/about')} aria-label="About Workly">in</button><button onClick={() => navigate('/blog')} aria-label="Workly Blog">ig</button><button onClick={() => navigate('/jobs')} aria-label="Workly Jobs">x</button></div></div><div className="footer-links"><div><strong>For job seekers</strong><button onClick={() => navigate('/jobs')}>Find jobs</button><button onClick={() => navigate('/blog')}>Career blog</button><button onClick={() => navigate('/safety-guide')}>Safety guide</button></div><div><strong>For employers</strong><button onClick={() => navigate('/about')}>Why Workly</button><button onClick={() => navigate('/create-profile')}>Post a job</button><button onClick={() => navigate('/about')}>Talk to us</button></div><div><strong>About Workly</strong><button onClick={() => navigate('/about')}>Our story</button><button onClick={() => navigate('/privacy')}>Privacy policy</button><button onClick={() => navigate('/terms')}>Terms of use</button></div></div></div><div className="page-width footer-bottom"><span>© 2026 Workly, Inc.</span><div><button onClick={() => navigate('/privacy')}>Privacy</button><button onClick={() => navigate('/terms')}>Terms</button><button onClick={() => navigate('/safety-guide')}>Safety</button></div><span className="footer-status"><span className="live-dot"></span> Built for better work</span></div></footer>
}

const SEO_ORIGIN = 'https://workly-jobs.pages.dev'
const SEO_IMAGE = `${SEO_ORIGIN}/assets/banner/banner-01.png`
const SEO_ORGANIZATION = { '@type': 'Organization', '@id': `${SEO_ORIGIN}/#organization`, name: 'Workly', url: `${SEO_ORIGIN}/`, logo: SEO_IMAGE, description: 'A clearer way to find trusted work opportunities across the US, UK, Canada, and beyond.' }
const SEO_WEBSITE = { '@type': 'WebSite', '@id': `${SEO_ORIGIN}/#website`, url: `${SEO_ORIGIN}/`, name: 'Workly', publisher: { '@id': `${SEO_ORIGIN}/#organization` }, inLanguage: 'en-US' }

function upsertMeta(attribute, key, content) {
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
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
  const salary = salaryMatch ? { '@type': 'MonetaryAmount', currency, value: { '@type': 'QuantitativeValue', minValue: Number(salaryMatch[1]), maxValue: Number(salaryMatch[2]), unitText: (job.pay || '').includes('/yr') ? 'YEAR' : 'HOUR' } } : undefined
  const responsibilitiesText = (job.responsibilities || []).length ? ` Responsibilities: ${job.responsibilities.join('; ')}.` : ''
  const qualificationsText = (job.qualifications || []).length ? ` Qualifications: ${job.qualifications.join('; ')}.` : ''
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
    description: `${job.description}${responsibilitiesText}${qualificationsText}`,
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

function buildBlogPostingSchema(post, canonical) {
  if (!post) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.datePosted,
    dateModified: post.datePosted,
    author: { '@type': 'Organization', name: 'Workly Editorial Team' },
    publisher: { '@id': `${SEO_ORIGIN}/#organization` },
    image: post.image ? `${SEO_ORIGIN}${post.image}` : SEO_IMAGE,
    mainEntityOfPage: canonical
  }
}

function updateSeo(path) {
  const cleanPath = path.split('?')[0] || '/'
  const partnerId = cleanPath.match(/^\/jobs\/partner\/([^/]+)$/)?.[1]
  const localId = !partnerId ? cleanPath.match(/^\/jobs\/([^/]+)$/)?.[1] : null
  const blogSlug = cleanPath.match(/^\/blog\/([^/]+)$/)?.[1]
  const partner = partnerId ? featuredJobs.find((item) => item.id === partnerId) : null
  const localJob = localId ? jobs.find((item) => item.id === localId) : null
  const blogPost = blogSlug ? blogPosts.find((item) => item.slug === blogSlug) : null
  const activeJob = partner || localJob
  const isAuth = cleanPath === '/signin' || cleanPath === '/create-profile'

  const seo = activeJob
    ? { title: `${activeJob.title} | Jobs | Workly`, description: `${activeJob.description} See pay, schedule, and benefits.`.slice(0, 158), keywords: `${activeJob.title}, ${activeJob.company}, remote jobs, warehouse jobs, Workly`, type: 'article' }
    : blogPost
      ? { title: `${blogPost.title} | Workly Blog`, description: blogPost.excerpt.slice(0, 158), keywords: `${blogPost.category}, career advice, USA UK Canada jobs, Workly`, type: 'article' }
      : cleanPath === '/blog'
        ? { title: 'Career Blog, Pay Guides & Job Tips | Workly', description: 'Read practical career guides, hourly pay breakdowns, and remote job tips for the US, UK, and Canada.', keywords: 'career blog, hourly pay guide, remote job tips, warehouse jobs guide', type: 'website' }
        : cleanPath === '/jobs'
          ? { title: 'Browse USA, UK & Canada Jobs, Remote & Part-Time | Workly', description: 'Browse trusted jobs with clear pay, schedules, benefits, remote work, warehouse, healthcare, delivery, and flexible opportunities.', keywords: 'browse jobs, remote jobs, part-time jobs, warehouse jobs, healthcare jobs', type: 'website' }
          : cleanPath === '/privacy'
            ? { title: 'Privacy Policy | Workly', description: 'Learn how Workly protects your privacy and handles job seeker profile details.', keywords: 'Workly privacy policy', type: 'website' }
            : cleanPath === '/terms'
              ? { title: 'Terms of Use | Workly', description: 'Read the Workly Terms of Service for job seekers and partner job listings.', keywords: 'Workly terms of use', type: 'website' }
              : cleanPath === '/safety-guide'
                ? { title: 'Job Seeker Safety Guide | Workly', description: 'Stay safe while searching for jobs online with Workly safety tips.', keywords: 'job search safety, avoid job scams', type: 'website' }
                : cleanPath === '/about'
                  ? { title: 'About Workly | Trusted Job Discovery', description: 'Discover how Workly connects job seekers with transparent pay and verified opportunities.', keywords: 'about Workly, job portal', type: 'website' }
                  : cleanPath === '/create-profile'
                    ? { title: 'Create Your Job Search Profile | Workly', description: 'Create a free Workly profile to save jobs and receive daily job alerts.', keywords: 'create job profile, Workly account', type: 'website' }
                    : cleanPath === '/signin'
                      ? { title: 'Sign In | Workly', description: 'Sign in to your Workly account to continue exploring trusted job opportunities.', keywords: 'Workly sign in', type: 'website' }
                      : { title: 'Trusted Jobs & Remote Work Opportunities | Workly', description: 'Find trusted USA, UK, and Canada jobs, remote work, part-time roles, warehouse opportunities, healthcare careers, and flexible work with Workly.', keywords: 'USA jobs, UK jobs, Canada jobs, remote jobs, part-time jobs, warehouse jobs', type: 'website' }

  const canonical = `${SEO_ORIGIN}${cleanPath === '/' ? '/' : cleanPath}`
  document.title = seo.title
  document.documentElement.lang = 'en-US'
  upsertMeta('name', 'description', seo.description)
  upsertMeta('name', 'keywords', seo.keywords)
  upsertMeta('name', 'robots', isAuth ? 'noindex, follow' : 'index, follow, max-image-preview:large')
  upsertMeta('property', 'og:type', seo.type)
  upsertMeta('property', 'og:title', seo.title)
  upsertMeta('property', 'og:description', seo.description)
  upsertMeta('property', 'og:url', canonical)
  upsertMeta('property', 'og:image', activeJob?.image || blogPost?.image ? `${SEO_ORIGIN}${activeJob?.image || blogPost?.image}` : SEO_IMAGE)
  upsertMeta('name', 'twitter:title', seo.title)
  upsertMeta('name', 'twitter:description', seo.description)
  upsertMeta('name', 'twitter:url', canonical)
  let canonicalLink = document.head.querySelector('link[rel="canonical"]')
  if (!canonicalLink) { canonicalLink = document.createElement('link'); canonicalLink.rel = 'canonical'; document.head.appendChild(canonicalLink) }
  canonicalLink.href = canonical

  const jobPosting = buildJobPostingSchema(activeJob, canonical)
  const blogPosting = buildBlogPostingSchema(blogPost, canonical)
  const pageEntity = { '@type': 'WebPage', name: seo.title, description: seo.description, url: canonical, isPartOf: { '@id': `${SEO_ORIGIN}/#website` }, inLanguage: 'en-US' }
  const graph = [pageEntity, SEO_WEBSITE, SEO_ORGANIZATION]
  if (jobPosting) {
    graph.unshift(jobPosting, { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Workly', item: `${SEO_ORIGIN}/` }, { '@type': 'ListItem', position: 2, name: 'Jobs', item: `${SEO_ORIGIN}/jobs` }, { '@type': 'ListItem', position: 3, name: activeJob.title, item: canonical }] })
    if (activeJob?.faqs?.length) {
      graph.push({ '@type': 'FAQPage', mainEntity: activeJob.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) })
    }
  } else if (blogPosting) {
    graph.unshift(blogPosting, { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Workly', item: `${SEO_ORIGIN}/` }, { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SEO_ORIGIN}/blog` }, { '@type': 'ListItem', position: 3, name: blogPost.title, item: canonical }] })
  }
  const structuredScript = document.getElementById('workly-structured-data')
  if (structuredScript) structuredScript.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })
}

function App() {
  const [path, setPath] = useState(window.location.pathname)
  const [saved, setSaved] = useState(() => {
    try {
      const raw = localStorage.getItem('workly_saved_jobs')
      return raw ? JSON.parse(raw) : []
    } catch { return [] }
  })
  const [toast, setToast] = useState('')
  const [geoOffers, setGeoOffers] = useState([])
  const [geoInfo, setGeoInfo] = useState(null)

  useEffect(() => { updateSeo(path) }, [path])
  useEffect(() => { const handlePop = () => setPath(window.location.pathname); window.addEventListener('popstate', handlePop); return () => window.removeEventListener('popstate', handlePop) }, [])
  useEffect(() => {
    fetch('/api/offers')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.offers?.length) setGeoOffers(data.offers)
        if (data?.country) setGeoInfo({ country: data.country })
      })
      .catch(() => {})
  }, [])

  const resolveHref = (job) => {
    if (!geoOffers.length) return job?.href || '#'
    const index = featuredJobs.findIndex((item) => item.id === job?.id)
    const slot = index >= 0 ? index % geoOffers.length : 0
    return geoOffers[slot]?.url || job?.href || '#'
  }

  const onSearch = ({ query = '', location = '' }) => navigate(`/jobs?query=${encodeURIComponent(query)}&location=${encodeURIComponent(location)}`)
  const onSelect = (id) => navigate(id.startsWith('partner-') ? `/jobs/partner/${id}` : `/jobs/${id}`)
  const onSave = (id) => setSaved((old) => {
    const next = old.includes(id) ? old.filter((savedId) => savedId !== id) : [...old, id]
    try { localStorage.setItem('workly_saved_jobs', JSON.stringify(next)) } catch {}
    return next
  })
  const onShare = () => {
    if (navigator.clipboard) navigator.clipboard.writeText(window.location.href).catch(() => {})
    setToast('Job link copied — ready to share')
    window.setTimeout(() => setToast(''), 3200)
  }
  const showSuccess = (message) => { setToast(message); window.setTimeout(() => setToast(''), 4200); navigate('/jobs') }

  let page
  if (path === '/create-profile') page = <AuthPage mode="create" onSuccess={showSuccess} />
  else if (path === '/signin') page = <AuthPage mode="signin" onSuccess={showSuccess} />
  else if (path === '/privacy') page = <TrustPage kind="privacy" />
  else if (path === '/terms') page = <TrustPage kind="terms" />
  else if (path === '/safety-guide') page = <TrustPage kind="safety" />
  else if (path === '/about') page = <TrustPage kind="about" />
  else if (path === '/blog') page = <BlogListPage />
  else if (path.startsWith('/blog/')) {
    const slug = path.split('/')[2]
    const post = blogPosts.find((item) => item.slug === slug) || blogPosts[0]
    page = <BlogDetailPage post={post} resolveHref={resolveHref} />
  } else if (path.startsWith('/jobs/partner/')) {
    const job = featuredJobs.find((item) => item.id === path.split('/')[3]) || featuredJobs[0]
    page = <PartnerJobDetail job={job} onBack={() => navigate('/jobs')} resolveHref={resolveHref} onSave={onSave} saved={saved.includes(job.id)} onShare={onShare} />
  } else if (path.startsWith('/jobs/')) {
    const job = jobs.find((item) => item.id === path.split('/')[2]) || jobs[0]
    page = <JobDetail job={job} onSave={onSave} saved={saved.includes(job.id)} onBack={() => navigate('/jobs')} resolveHref={resolveHref} onShare={onShare} />
  } else if (path === '/jobs') page = <JobsPage onSelect={onSelect} onSave={onSave} saved={saved} resolveHref={resolveHref} liveOffers={geoOffers} />
  else page = <HomePage onSearch={onSearch} onSelect={onSelect} resolveHref={resolveHref} geoInfo={geoInfo} />

  return <><div>{page}</div>{toast ? <div className="toast-message" role="status"><Icon name="check" size={17} /> {toast}</div> : null}</>
}

createRoot(document.getElementById('root')).render(<App />)
