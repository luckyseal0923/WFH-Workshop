import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {createBridge} from '../bridge.mjs'

const deployment='AKfy'+'x'.repeat(40)
test('only a matching confirmation can acknowledge each pending request once',async()=>{
  const bridge=createBridge(deployment,async(url,{body})=>{
    const data=JSON.parse(body)
    assert.equal(data.test,true)
    const hash=value=>createHash('sha256').update(value).digest('hex')
    assert.equal(bridge.confirm(hash(body+' ')),false)
    assert.equal(bridge.confirm(hash(body)),true)
    assert.equal(bridge.confirm(hash(body)),false)
    return Response.json({id:data.id,ok:true})
  })
  await bridge.append(Array(43).fill('模擬資料'),{test:true})
})
test('reject missing confirmation and expire abandoned requests',async()=>{
  let digest
  const bridge=createBridge(deployment,async(url,{body})=>{
    digest=createHash('sha256').update(body).digest('hex')
    return Response.json({id:JSON.parse(body).id,ok:true})
  })
  await assert.rejects(bridge.append([]))
  assert.equal(bridge.confirm(digest),false)
})
