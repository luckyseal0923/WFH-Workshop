import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {database} from '../database.mjs'
const row=Array(43).fill('')
row[1]='TEST_amIn'
test('no Sheets copy when primary write is unconfirmed or routed to live by mistake',async()=>{
  let copies=0
  const d=database('a'.repeat(20),async()=>{copies++},async()=>new Response(null,{status:503}))
  await assert.rejects(d.append(row))
  await assert.rejects(d.append(row,{test:true}))
  assert.equal(copies,0)
})
for(const fail of [false,true])test('Supabase first, record Sheets result '+fail,async()=>{
  const events=[]
  const d=database('a'.repeat(20),async(_,opts)=>{
    events.push(opts.test?'copy':'wrong')
    if(fail)throw Error()
  },async(_,{body})=>{
    const {action,id,test}=JSON.parse(body)
    assert.equal(test,true)
    assert(d.confirm(createHash('sha256').update(body).digest('hex')))
    events.push(action)
    return Response.json({id,ok:true})
  })
  await d.append(row,{test:true})
  await new Promise(resolve=>setImmediate(resolve))
  assert.deepEqual(events,['insert','copy',fail?'unconfirmed':'confirmed'])
})
