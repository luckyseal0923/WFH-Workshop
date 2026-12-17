import {createHash, randomUUID} from 'node:crypto'

export function createBridge(deployment, request=fetch) {
  if (!/^AKfy[\w-]{30,200}$/.test(deployment)) throw Error('Invalid deployment ID')
  const url='https://script.google.com/macros/s/'+deployment+'/exec'
  const pending=new Set()
  function confirm(hash) {
    return pending.delete(hash)
  }
  async function append(row,{test=false}={}) {
    const id=randomUUID()
    const body=JSON.stringify({id,row,test})
    const digest=createHash('sha256').update(body).digest('hex')
    pending.add(digest)
    try {
      const res=await request(url,{method:'POST',body,signal:AbortSignal.timeout(45000),
        headers:{'Content-Type':'application/json; charset=utf-8'}})
      if (!res.ok) throw Error('Google unavailable')
      const ack=await res.json()
      if (ack.ok!==true || ack.id!==id || pending.has(digest)) throw Error('Write unconfirmed')
    } finally { pending.delete(digest) }
  }
  return {append,confirm}
}
