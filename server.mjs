import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'

// Serve only the event preview. Omit the hosted SDK and receipt generator.
const source = new URL('./分享會完整原始碼-v25/event-portal/index.html', import.meta.url)
const template = readFileSync(source, 'utf8')
const html = template.replace(/<!-- hosted-only -->[\s\S]*?<!-- \/hosted-only -->/, '<div hidden id="preview-only"></div>')
if (html === template) throw new Error('Missing event portal template markers')

const server = createServer((req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.setHeader('X-Robots-Tag', 'noindex')
  res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'")
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }
  const path = req.url.split('?')[0]
  if (path === '/healthz') return res.writeHead(200, {'Content-Type': 'text/plain'}).end('ok')
  if (path !== '/' && path !== '/index.html') return res.writeHead(404).end()
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(html)
})
server.listen(Number(process.env.PORT || 3000), '0.0.0.0', () => {
  console.log('Workshop preview listening on port', server.address().port)
})
