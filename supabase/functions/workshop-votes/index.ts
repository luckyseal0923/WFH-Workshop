// The Windows and mobile viewers have separate read-only credentials.
Deno.serve(async req=>{
  const fail=(status:number)=>new Response(null,{status,headers:{'Cache-Control':'no-store'}})
  if(req.method!=='POST')return fail(405)
  const token=req.headers.get('x-workshop-viewer')||''
  if(!/^[a-f0-9]{64}$/.test(token))return fail(401)
  const bytes=Uint8Array.from(token.match(/../g)!,x=>parseInt(x,16))
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
  const expected='9aaec416bb38f2a33a00117a49672243429194d6bd3a71f1f1052bb9c910be93'
  let mismatch=0
  hash.forEach((v,i)=>{mismatch|=v^parseInt(expected.slice(i*2,i*2+2),16)})
  const mobile='5bf171ba8f96e22999c04bed8907f571183f34f180965fafbb5ed8da8a9e3d59'
  let mobileMismatch=0
  hash.forEach((v,i)=>{mobileMismatch|=v^parseInt(mobile.slice(i*2,i*2+2),16)})
  if(mismatch && mobileMismatch)return fail(403)
  const src=new URL(req.url).searchParams.get('source')
  if(src!=='live'&&src!=='test')return fail(400)
  try{
    const key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const r=await fetch(Deno.env.get('SUPABASE_URL')+'/rest/v1/rpc/workshop_vote_summary',{
      method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},
      body:JSON.stringify({use_tests:src==='test'}),redirect:'error',signal:AbortSignal.timeout(9000)
    })
    if(!r.ok)return fail(502)
    return Response.json(await r.json(),{headers:{'Cache-Control':'no-store'}})
  }catch{return fail(503)}
})
