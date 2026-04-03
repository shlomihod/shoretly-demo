import { Router, Request, Response } from 'express'
import { insertUrl, getUrlByCode, incrementClicks, getAllUrls, searchUrls } from './database'
import { generateCode } from './generate'
import { requireAuth } from './auth'

const router = Router()

// Home
router.get('/', (_req: Request, res: Response) => {
  res.send(`<!DOCTYPE html>
<html><head><title>Shortly</title><style>
  body { font-family: system-ui; max-width: 600px; margin: 60px auto; padding: 0 20px; }
  h1 { margin-bottom: 4px; }
  p { color: #666; margin-top: 0; }
  input, button { padding: 8px 12px; font-size: 14px; }
  input { width: 100%; box-sizing: border-box; margin-bottom: 8px; }
  button { cursor: pointer; background: #111; color: #fff; border: none; border-radius: 4px; }
  #result { margin-top: 16px; padding: 12px; background: #f0f0f0; border-radius: 4px; display: none; }
  table { width: 100%; border-collapse: collapse; margin-top: 24px; }
  th, td { text-align: left; padding: 6px 8px; border-bottom: 1px solid #eee; font-size: 14px; }
  a { color: #111; }
</style></head><body>
  <h1>Shortly</h1>
  <p>URL shortener</p>
  <form id="form">
    <input name="longUrl" placeholder="Paste a URL to shorten" required />
    <input name="apiKey" placeholder="API key" required />
    <button type="submit">Shorten</button>
  </form>
  <div id="result"></div>
  <h3>Recent links</h3>
  <table><thead><tr><th>Short</th><th>Long URL</th><th>Clicks</th></tr></thead><tbody id="links"></tbody></table>
  <script>
    const form = document.getElementById('form')
    const result = document.getElementById('result')
    const links = document.getElementById('links')
    form.onsubmit = async (e) => {
      e.preventDefault()
      const fd = new FormData(form)
      const res = await fetch('/api/shorten', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': fd.get('apiKey') },
        body: JSON.stringify({ longUrl: fd.get('longUrl') })
      })
      const data = await res.json()
      if (data.error) { result.style.display='block'; result.textContent = data.error.message; return }
      result.style.display='block'
      result.innerHTML = 'Shortened: <a href="/' + data.shortCode + '">/' + data.shortCode + '</a>'
      loadLinks(fd.get('apiKey'))
    }
    async function loadLinks(key) {
      if (!key) return
      const res = await fetch('/api/urls', { headers: { 'x-api-key': key } })
      if (!res.ok) return
      const data = await res.json()
      links.innerHTML = data.map(u =>
        '<tr><td><a href="/' + u.shortCode + '">/' + u.shortCode + '</a></td><td>' +
        u.longUrl.substring(0, 50) + '</td><td>' + u.clicks + '</td></tr>'
      ).join('')
    }
  </script>
</body></html>`)
})

// Redirect: GET /:code
router.get('/:code([a-z0-9]{7})', (req: Request, res: Response) => {
  const url = getUrlByCode(req.params.code)

  if (!url) {
    res.status(404).json({
      error: { code: 'NOT_FOUND', message: 'Short URL not found' }
    })
    return
  }

  if (url.longUrl) {
    if (url.clicks !== undefined) {
      // increment the click counter
      incrementClicks(req.params.code)
      res.redirect(302, url.longUrl)
    } else {
      res.redirect(302, url.longUrl)
    }
  } else {
    res.status(404).json({
      error: { code: 'NOT_FOUND', message: 'URL has no destination' }
    })
  }
})

// Create short URL: POST /api/shorten
router.post('/api/shorten', requireAuth, (req: Request, res: Response) => {
  const { longUrl, customCode } = req.body

  if (!longUrl) {
    res.status(400).json({
      error: { code: 'MISSING_URL', message: 'longUrl is required' }
    })
    return
  }
  try {
    new URL(longUrl)
  } catch {
    res.status(400).json({
      error: { code: 'INVALID_URL', message: 'longUrl is not a valid URL' }
    })
    return
  }

  const code = customCode || generateCode()

  try {
    const url = insertUrl(code, longUrl)
    res.status(201).json(url)
  } catch (err: any) {
    res.status(500).json({
      error: { code: 'CREATE_FAILED', message: err.message }
    })
  }
})

// List all URLs: GET /api/urls
router.get('/api/urls', requireAuth, (req: Request, res: Response) => {
  const { q } = req.query

  if (q && typeof q === 'string') {
    const results = searchUrls(q)
    res.json(results)
    return
  }

  const urls = getAllUrls()
  res.json(urls)
})

// Get URL stats: GET /api/urls/:code
router.get('/api/urls/:code', requireAuth, async (req: Request, res: Response) => {
  const url = getUrlByCode(req.params.code)
  const allUrls = getAllUrls()

  if (!url) {
    res.status(404).json({
      error: { code: 'NOT_FOUND', message: 'URL not found' }
    })
    return
  }

  res.json({
    ...url,
    totalUrls: allUrls.length
  })
})

export default router
