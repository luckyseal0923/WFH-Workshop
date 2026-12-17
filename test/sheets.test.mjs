import test from 'node:test'
import assert from 'node:assert/strict'
import {generateKeyPairSync} from 'node:crypto'
import {rowFor, sheetsWriter, columns} from '../sheets.mjs'

const tasks=[['vote','','15:40','15:50'],['pmOut','','15:40','16:30']]
const now=new Date('2026-12-18T15:41:00+08:00')
const vote={task:'vote',mode:'線上',name:'=test',email:'A@example.org',vote1:1,vote2:3,vote3:13}
test('reject duplicate votes, closed slots and incomplete surveys',()=>{
  assert.throws(()=>rowFor({...vote,vote3:1},tasks,now))
  assert.throws(()=>rowFor(vote,tasks,new Date('2026-12-18T15:50:00+08:00')))
  const survey={...vote,task:'pmOut'}
  assert.throws(()=>rowFor(survey,tasks,now))
  for(let i=1;i<=31;i++) survey['q'+i]=5
  assert.deepEqual(rowFor(survey,tasks,now).slice(7,11),['','','',5])
})
test('append raw values and verify one row was accepted',async()=>{
  const {privateKey}=generateKeyPairSync('rsa',{modulusLength:2048})
  let count=1, expected='Responses'
  const write=sheetsWriter('sample',{client_email:'test@example.org',private_key:privateKey},async(url,opts)=>{
    if(url.includes('oauth2.'))return Response.json({access_token:'mock',expires_in:3600})
    assert.ok(url.includes('/values/'+expected+'!A:AQ:append?valueInputOption=RAW'))
    assert.equal(opts.headers.Authorization,'Bearer mock')
    const [row]=JSON.parse(opts.body).values
    assert.equal(row.length,43)
    assert.equal(columns.length,43)
    assert.equal(row[2],'=test')
    return Response.json({updates:{updatedRows:count}})
  })
  await write(rowFor(vote,tasks,now))
  expected='ReceiptTests'
  await write(rowFor(vote,tasks,now),{test:true})
  expected='Responses'
  count=0
  await assert.rejects(write(rowFor(vote,tasks,now)))
})

test('optional national ID on attendance only',()=>{
  const sample='a1'+'0'.repeat(8)
  for(const task of ['amIn','amOut','pmIn','pmOut']){
    const slots=[[task,'','15:40','16:30']]
    const data={task,name:'Test',email:'test@example.org',org:'Test',profession:'Test',mode:'線上'}
    for(let i=1;i<=31;i++) data['q'+i]=5
    assert.equal(rowFor(data,slots,now).at(-1),'')
    assert.throws(()=>rowFor({...data,nationalId:'bad'},slots,now))
    assert.equal(rowFor({...data,nationalId:sample},slots,now).at(-1),sample.toUpperCase())
  }
  assert.equal(rowFor({...vote,nationalId:sample},tasks,now).at(-1),'')
})

test('practice keeps entered fields and separates voting from attendance',()=>{
  const input={...vote,name:'演練甲',email:'Example@example.invalid',nationalId:'a1'+'0'.repeat(8),org:'演練單位',profession:'藥事',comment:'演練回饋'}
  for(let i=1;i<=31;i++) input['q'+i]=4
  const make=task=>rowFor({...input,task},[[task,'','15:40','16:30']],now,{preserveCase:true})
  assert.deepEqual(make('amIn').slice(2,6),[input.name,input.email,input.org,input.profession])
  assert.deepEqual(make('pmOut').slice(-2),[input.comment,input.nationalId])
  assert.equal(make('vote').at(-1),'')
})

test('homepage drill only opens known tasks until the cutoff, using real timestamps',()=>{
  const liveDrillUntil=Date.parse('2026-12-18T09:00:00+08:00')
  const before=new Date(liveDrillUntil-1)
  const row=rowFor(vote,tasks,before,{liveDrillUntil})
  assert.equal(row[0],before.toISOString())
  assert.equal(row[1],'vote')
  assert.throws(()=>rowFor(vote,tasks,new Date(liveDrillUntil),{liveDrillUntil}))
  assert.throws(()=>rowFor({...vote,task:'other'},tasks,before,{liveDrillUntil}))
  assert.throws(()=>rowFor({...vote,vote1:3},tasks,before,{liveDrillUntil}))
  assert.equal(rowFor(vote,tasks,now,{liveDrillUntil})[1],'vote')
})
