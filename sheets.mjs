import {sign} from 'node:crypto'

const questions = Array.from({length:31}, (_,i)=>'q'+(i+1))
const votes = ['vote1','vote2','vote3']
export const columns = ['timestamp','task','name','email','org','profession','mode',...votes,...questions,'comment','nationalId']

export function rowFor(data, tasks, now = new Date(), {preserveCase=false,liveDrillUntil=0}={}) {
  const slot = tasks.find(([id])=>id===data?.task)
  const time = t => Date.parse('2026-12-18T'+t+':00+08:00')
  if (!slot || !Number.isFinite(now.getTime()) || (now>=liveDrillUntil && (now < time(slot[2]) || now >= time(slot[3])))) throw Error('closed')
  const row = {timestamp:now.toISOString(),task:data.task}
  function field(key, limit=200) {
    const value = data[key]
    if (typeof value !== 'string' || !value.trim() || value.length>limit) throw Error(key)
    row[key] = value.trim()
  }
  field('name')
  field('email')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) throw Error('email')
  if(!preserveCase) row.email = row.email.toLowerCase()
  if (data.task !== 'vote' && data.nationalId != null && data.nationalId !== '') {
    field('nationalId',10)
    if (!/^[A-Za-z][12][0-9]{8}$/.test(row.nationalId)) throw Error('nationalId')
    if(!preserveCase) row.nationalId = row.nationalId.toUpperCase()
  }
  if (['vote','pmOut'].includes(data.task)) {
    if (!['實體','線上'].includes(data.mode)) throw Error('mode')
    row.mode = data.mode
    const voting = data.task==='vote'
    for (const k of voting ? votes : questions) {
      if (!Number.isInteger(data[k]) || data[k]<1 || data[k]>(voting?13:5)) throw Error(k)
      row[k]=data[k]
    }
    if (voting && new Set(votes.map(k=>row[k])).size!==3) throw Error('duplicate')
    if (!voting && data.comment) field('comment',3000)
  } else {
    field('org')
    field('profession')
  }
  return columns.map(k=>row[k]??'')
}

export function sheetsWriter(id, credentials, request=fetch) {
  if (!/^[\w-]+$/.test(id) || !credentials.client_email || !credentials.private_key) throw Error('Invalid Sheets configuration')
  const endpoint='https://oauth2.googleapis.com/token'
  const encode=obj=>Buffer.from(JSON.stringify(obj)).toString('base64url')
  let token, expires=0, pending
  async function authorize() {
    const iat=Math.floor(Date.now()/1000)
    const claims={iss:credentials.client_email,scope:'https://www.googleapis.com/auth/spreadsheets',aud:endpoint,iat,exp:iat+3600}
    const body=encode({alg:'RS256',typ:'JWT'})+'.'+encode(claims)
    const assertion=body+'.'+sign('RSA-SHA256',Buffer.from(body),credentials.private_key).toString('base64url')
    const res=await request(endpoint,{method:'POST',signal:AbortSignal.timeout(8000),
      body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion})})
    if (!res.ok) throw Error('authorization failed')
    const result=await res.json()
    if (!result.access_token) throw Error('missing token')
    token=result.access_token
    expires=iat*1000+(result.expires_in-60)*1000
  }
  return async (row, {test=false}={})=>{
    if (!token || Date.now()>=expires) {
      pending ??= authorize().finally(()=>{pending=undefined})
      await pending
    }
    const tab=test?'ReceiptTests':'Responses'
    const url='https://sheets.googleapis.com/v4/spreadsheets/'+id+'/values/'+tab+'!A:AQ:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS'
    const res=await request(url,{method:'POST',signal:AbortSignal.timeout(15000),
      headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
      body:JSON.stringify({values:[row]})})
    if (res.status===401) expires=0
    if (!res.ok || (await res.json()).updates?.updatedRows!==1) throw Error('append unconfirmed')
  }
}
