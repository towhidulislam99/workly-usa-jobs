export default {
  async scheduled(event, env) {
    const res = await fetch(
      'https://api.github.com/repos/towhidulislam99/workly-usa-jobs/actions/workflows/auto-post.yml/dispatches',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.GITHUB_PAT}`,
          Accept: 'application/vnd.github+json',
          'User-Agent': 'Workly-Cron-Trigger',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ref: 'main',
          inputs: { mode: 'scheduled' }
        })
      }
    )
    if (!res.ok) {
      const text = await res.text().catch(() => '')
      throw new Error(`GitHub dispatch failed (${res.status}): ${text}`)
    }
    console.log(`Triggered auto-post.yml at ${new Date().toISOString()}`)
  }
}
