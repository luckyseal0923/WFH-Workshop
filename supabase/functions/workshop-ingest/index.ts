// Only the workshop server can confirm an in-flight request. Never return participant data.
Deno.serve(async req => {
  const fail = (status:number) => new Response(null, {status})
  if (req.method !== 'POST') return fail(405)
  if (Number(req.headers.get('content-length') || 0)>64000) return fail(413)
  try {
    const body=await req.text()
    if(body.length>32000) return fail(413)
    const {id,row,test,action,sync,nonce}=JSON.parse(body)
    if(typeof test!=='boolean'|| !/^[a-f0-9-]{36}$/.test(id)|| !/^[a-f0-9-]{36}$/.test(nonce)) return fail(400)
    const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(body))
    const hash=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('')
    const check=await fetch('https://115conference.wfhai.org/api/confirm-db',{
      method:'POST',body:hash,redirect:'error',signal:AbortSignal.timeout(8000)
    })
    if(check.status!==204)return fail(403)
    const table=test?'workshop_tests':'workshop_responses'
    const key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const url=Deno.env.get('SUPABASE_URL')+'/rest/v1/'+table
    const headers={apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',Prefer:'return=representation'}
    const insert=action==='insert'
    if(!insert && !['confirmed','unconfirmed'].includes(action))return fail(400)
    if(insert && (!Array.isArray(row)||row.length!==43))return fail(400)
    const names=['submitted_at','task','name','email','org','profession','mode','vote1','vote2','vote3',
      ...Array.from({length:31},(_,i)=>'q'+(i+1)),'comment','national_id']
    const values=insert?{id,...Object.fromEntries(names.map((k,i)=>[k,row[i]===''?null:row[i]])),sheets_status:sync?'pending':'off'}:{sheets_status:action}
    const res=await fetch(url+'?select=id'+(insert?'':'&id=eq.'+id+'&sheets_status=eq.pending'),{
      method:insert?'POST':'PATCH',headers,body:JSON.stringify(values),redirect:'error'
    })
    if(!res.ok || (await res.json())[0]?.id!==id)return fail(502)
    return Response.json({ok:true,id})
  } catch {return fail(500)}
})
