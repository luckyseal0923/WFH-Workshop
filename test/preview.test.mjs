import {spawn} from 'node:child_process'
import {once} from 'node:events'
import test from 'node:test'
import assert from 'node:assert/strict'
import {Script} from 'node:vm'

test('Coolify serves a read-only preview', {timeout:10000}, async t=>{
  const child=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:'0'}})
  t.after(()=>child.kill())
  const [message]=await once(child.stdout,'data')
  const base='http://127.0.0.1:'+message.toString().trim().split(' ').pop()
  const res=await fetch(base+'/?preview')
  assert.equal(res.status,200)
  const html=await res.text()
  assert.match(html,/id="preview-only"/)
  assert.match(html,/全人照護暨教學創新分享會/)
  assert.doesNotMatch(html,/<script src=/)
  assert.match(res.headers.get('content-security-policy'),/form-action 'none'/)
  new Script(html.split('<script>')[1].split('</script>')[0])
  assert.equal(await (await fetch(base+'/healthz')).text(),'ok')
  assert.equal((await fetch(base,{method:'POST'})).status,405)
  for(const path of ['/server.mjs','/admin','/.git/config','/package.json']){
    assert.equal((await fetch(base+path)).status,404)
  }
})
