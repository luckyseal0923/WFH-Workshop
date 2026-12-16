import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'

import {rowFor,sheetsWriter} from './sheets.mjs'
const {GOOGLE_SHEET_ID,GOOGLE_SERVICE_ACCOUNT_JSON}=process.env
const append=GOOGLE_SHEET_ID && GOOGLE_SERVICE_ACCOUNT_JSON
  ? sheetsWriter(GOOGLE_SHEET_ID,JSON.parse(GOOGLE_SERVICE_ACCOUNT_JSON)) : null
const source = new URL('./分享會完整原始碼-v25/event-portal/index.html', import.meta.url)
const template = readFileSync(source, 'utf8')
const tasks=JSON.parse(template.match(/const TASKS=(.*?);/)[1].replaceAll("'",'"'))
const live=append ? '<script>'+readFileSync(new URL('receipt.js',source),'utf8')+'</script>' : '<div hidden id="preview-only"></div>'
const html = template.replace(/<!-- hosted-only -->[\s\S]*?<!-- \/hosted-only -->/, ()=>live)
if (html === template) throw new Error('Missing event portal template markers')

const server = createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.setHeader('X-Robots-Tag', 'noindex')
  res.setHeader('Content-Security-Policy', "default-src 'none'; connect-src 'self'; img-src blob: data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'")
  if (append && req.method==='POST' && req.url==='/api/responses') {
    if (req.headers['content-type']?.split(';')[0]!=='application/json') return res.writeHead(415).end()
    let row
    try {
      let body=''
      req.setEncoding('utf8')
      for await (const chunk of req) {
        body+=chunk
        if(body.length>16000) return res.writeHead(413).end()
      }
      row=rowFor(JSON.parse(body),tasks)
    } catch { return res.writeHead(400).end() }
    try { await append(row) }
    catch { return res.writeHead(502).end() }
    return res.writeHead(201).end()
  }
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
  console.log('Workshop listening on port', server.address().port)
  if (append && process.env.SHEETS_TEST_ON_START==='1') {
    const id=randomUUID()
    const sample={task:'amIn',name:'TEST-'+id,email:'test@example.invalid',org:'TEST',profession:'TEST'}
    const row=rowFor(sample,tasks,new Date('2026-12-18T10:20:00+08:00'))
    row[0]=new Date().toISOString()
    row[1]='TEST_SERVER'
    append(row,{test:true}).then(
      ()=>console.log('ReceiptTests confirmed',id),
      ()=>console.error('ReceiptTests write failed',id)
    )
  }
})
