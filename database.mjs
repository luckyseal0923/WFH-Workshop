import {createHash,randomUUID} from 'node:crypto'

export function database(project,copy,request=fetch){
  if(!/^[a-z0-9]{20}$/.test(project)) throw Error('Invalid Supabase project')
  const url='https://'+project+'.supabase.co/functions/v1/workshop-ingest'
  const pending=new Set()
  async function write(id,test,action,row){
    const body=JSON.stringify({id,test,action,row,sync:true,nonce:randomUUID()})
    const hash=createHash('sha256').update(body).digest('hex')
    pending.add(hash)
    try{
      const response=await request(url,{method:'POST',redirect:'error',body,
        headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(25000)})
      if(!response.ok)throw Error('Supabase HTTP '+response.status)
      const ack=await response.json()
      if(pending.has(hash)||ack.ok!==true||ack.id!==id)throw Error('Unconfirmed database write')
    }finally{pending.delete(hash)}
  }
  const queue=[]
  let active=0
  async function next(){
    if(!queue.length||active>=5)return
    const {id,test,row}=queue.shift()
    active++
    try{
      let status='confirmed'
      try{await copy(row,{test})}
      catch{status='unconfirmed';console.error('Verify Sheets copy',id)}
      await write(id,test,status)
    }catch{console.error('Check pending copy',id)}
    finally{active--;void next()}
  }
  return {
    confirm:hash=>pending.delete(hash),
    async append(row,{test=false}={}){
      if(row.length!==43||test!==row[1].startsWith('TEST_'))throw Error('Invalid destination')
      const id=randomUUID()
      await write(id,test,'insert',row)
      queue.push({id,test,row})
      void next()
      return id
    }
  }
}
