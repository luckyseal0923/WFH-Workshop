import {createServer} from 'node:http'
import {randomBytes} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
const root=fileURLToPath(new URL('../',import.meta.url))
const ps=cmd=>execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',cmd],{cwd:root,encoding:'utf8',windowsHide:true}).trim()
const token=ps(`$ErrorActionPreference='Stop'; Add-Type -AssemblyName System.Security
$b=[Convert]::FromBase64String((Get-Content -Raw -LiteralPath .local/votes.dpapi))
[BitConverter]::ToString([Security.Cryptography.ProtectedData]::Unprotect($b,$null,[Security.Cryptography.DataProtectionScope]::CurrentUser)).Replace('-','').ToLower()`)
if(!/^[a-f0-9]{64}$/.test(token)) throw Error('Windows viewer credential unavailable')
const text=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const portal=text('../分享會完整原始碼-v25/event-portal/index.html')
const html=text('index.html').replace('/*AGENDA*/',()=>portal.match(/const GROUPS=.*?const TOPICS=.*?\];/s)[0])
const session=randomBytes(32).toString('hex')
const api='https://xwpwqsktyrrilaazhevq.supabase.co/functions/v1/workshop-votes'
let active=Date.now()
const server=createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'")
  const deny=()=>res.writeHead(403).end()
  if(req.headers.host!=='127.0.0.1:'+server.address().port||req.method!=='GET')return deny()
  if(req.url==='/')return res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html)
  if(req.headers['x-viewer']!==session||!['/live','/test'].includes(req.url))return deny()
  active=Date.now()
  try{
    const r=await fetch(api+'?source='+req.url.slice(1),{method:'POST',headers:{'x-workshop-viewer':token},redirect:'error',signal:AbortSignal.timeout(12000)})
    if(!r.ok) throw Error('Unavailable')
    const data=await r.json()
    res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify(data))
  }catch{res.writeHead(503).end()}
})
server.listen(0,'127.0.0.1',()=>{
  const url='http://127.0.0.1:'+server.address().port+'/#'+session
  if(process.argv.includes('--check')) {
    import('./check.mjs').then(m=>m.check(url)).finally(()=>server.close())
  } else ps("Start-Process -FilePath '"+url+"'")
})
setInterval(()=>{if(Date.now()-active>30*60*1000)server.close()},60000).unref()
