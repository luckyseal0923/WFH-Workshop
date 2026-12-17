import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { randomUUID, createHash } from 'node:crypto'
import {createBridge} from './bridge.mjs'
import {database} from './database.mjs'

import {rowFor,sheetsWriter} from './sheets.mjs'
const {GOOGLE_SHEET_ID,GOOGLE_SERVICE_ACCOUNT_JSON}=process.env
const bridge=process.env.WORKSHOP_SCRIPT_ID ? createBridge(process.env.WORKSHOP_SCRIPT_ID) : null
const copy=bridge?.append ?? (GOOGLE_SHEET_ID && GOOGLE_SERVICE_ACCOUNT_JSON
  ? sheetsWriter(GOOGLE_SHEET_ID,JSON.parse(GOOGLE_SERVICE_ACCOUNT_JSON)) : null)
const db=process.env.WORKSHOP_SUPABASE_PROJECT && copy ? database(process.env.WORKSHOP_SUPABASE_PROJECT,copy) : null
const append=db?.append ?? copy
const probeHash='4c8a40b78340d8c06840b857d22a78b35c7dfdb346fcf62a6b8be968970c3c71'
let probeUsed=false
const source = new URL('./分享會完整原始碼-v25/event-portal/index.html', import.meta.url)
const template = readFileSync(source, 'utf8')
const viewer=readFileSync(new URL('./viewer/index.html',import.meta.url),'utf8')
  .replace('/*AGENDA*/',()=>template.match(/const GROUPS=.*?const TOPICS=.*?\];/s)[0])
const tasks=JSON.parse(template.match(/const TASKS=(.*?);/)[1].replaceAll("'",'"'))
const practiceOpen=()=>!!bridge && Date.now()<Date.parse('2026-12-18T09:00:00+08:00')
const practiceKey=req=>practiceOpen() && createHash('sha256').update(req.headers['x-practice']||'').digest('hex')==='c53c9157193df80eec19cb310709d275db40f1f0a8a6c14afdd4453b422bf5ee'
const live=append ? '<script>'+readFileSync(new URL('receipt.js',source),'utf8')+'</script>' : '<div hidden id="preview-only"></div>'
const html = template.replace(/<!-- hosted-only -->[\s\S]*?<!-- \/hosted-only -->/, ()=>live)
if (html === template) throw new Error('Missing event portal template markers')

const server = createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.setHeader('X-Robots-Tag', 'noindex')
  res.setHeader('Content-Security-Policy', "default-src 'none'; connect-src 'self'; img-src blob: data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'")
  const verifier=req.url==='/api/confirm-db'?db:req.url==='/api/confirm-write'?bridge:null
  if (verifier && req.method==='POST') {
    let hash=''
    try {
      for await (const part of req) {
        hash+=part
        if(hash.length>64) return res.writeHead(400).end()
      }
    } catch { return res.writeHead(400).end() }
    return res.writeHead(verifier.confirm(hash)?204:403).end()
  }
  const practice=req.url==='/api/practice'||(req.url==='/api/responses'&&req.headers['x-practice']!==undefined)
  if(practice && !practiceKey(req)) return res.writeHead(403).end()
  if(practice && req.method==='GET') return res.writeHead(204).end()
  if (append && req.method==='POST' && (practice||req.url==='/api/responses')) {
    if (req.headers['content-type']?.split(';')[0]!=='application/json') return res.writeHead(415).end()
    let row, test=false
    try {
      let body=''
      req.setEncoding('utf8')
      for await (const chunk of req) {
        body+=chunk
        if(body.length>16000) return res.writeHead(413).end()
      }
      const data=JSON.parse(body)
      if(data?.practice===true && !practice)return res.writeHead(403).end()
      if(practice){
        const slot=tasks.find(t=>t[0]===data.task)
        row=rowFor(data,tasks,new Date('2026-12-18T'+slot[2]+':00+08:00'),{preserveCase:true})
        row[0]=new Date().toISOString()
        row[1]='TEST_'+data.task
        test=true
      } else if (data?.task==='TEST_SERVER') {
        if(probeUsed || Date.now()>=Date.parse('2026-12-18T10:15:00+08:00') ||
           createHash('sha256').update(req.headers['x-workshop-test']||'').digest('hex')!==probeHash)
          return res.writeHead(403).end()
        probeUsed=true
        test=true
        row=rowFor({task:'amIn',name:'TEST-'+randomUUID(),email:'test@example.invalid',org:'收件測試',profession:'測試'},
          tasks,new Date('2026-12-18T10:20:00+08:00'))
        row[0]=new Date().toISOString()
        row[1]='TEST_SERVER'
      } else {
        const now=new Date()
        row=rowFor(data,tasks,now)
      }
    } catch { return res.writeHead(400).end() }
    let receiptId
    try { receiptId=await append(row,{test}) }
    catch { if(test) probeUsed=false; return res.writeHead(502).end() }
    if(test) return res.writeHead(201,{'Content-Type':'application/json'}).end(JSON.stringify({id:practice?(receiptId||randomUUID()):row[2]}))
    return res.writeHead(201).end()
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }
  const path = req.url.split('?')[0]
  if(path==='/admin/votes' && process.env.WORKSHOP_SUPABASE_PROJECT){
    return res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(viewer)
  }
  if(path==='/admin/votes/live'||path==='/admin/votes/test'){
    const key=req.headers['x-viewer']||''
    if(!/^[a-f0-9]{64}$/.test(key)||createHash('sha256').update(Buffer.from(key,'hex')).digest('hex')!=='5bf171ba8f96e22999c04bed8907f571183f34f180965fafbb5ed8da8a9e3d59')
      return res.writeHead(403).end()
    try{
      const url='https://'+process.env.WORKSHOP_SUPABASE_PROJECT+'.supabase.co/functions/v1/workshop-votes?source='+path.split('/').pop()
      const r=await fetch(url,{method:'POST',headers:{'x-workshop-viewer':key},redirect:'error',signal:AbortSignal.timeout(12000)})
      if(!r.ok)return res.writeHead(r.status===403?403:503).end()
      return res.writeHead(200,{'Content-Type':'application/json'}).end(await r.text())
    }catch{return res.writeHead(503).end()}
  }
  if(path==='/practice'){
    res.setHeader('Content-Type','text/html; charset=utf-8')
    if(!practiceOpen())return res.writeHead(410).end('演練已結束，請回正式首頁。')
    return res.end(html)
  }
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
