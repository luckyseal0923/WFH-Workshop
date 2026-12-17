import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import fs from 'node:fs'
export async function check(url){
 const {chromium}=createRequire(import.meta.url)(process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
 const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'})
 try{
 const p=await b.newPage({viewport:{width:1280,height:860}})
 p.on('pageerror',e=>console.log(e.message))
 assert.equal((await fetch(new URL('/live',url))).status,403)
 await p.goto(url)
 const ready=async()=>{await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('已更新'),null,{timeout:18000});console.log(await p.locator('.stats').innerText())}
 await ready()
 assert.equal(await p.locator('#list .row').count(),13)
 await p.click('#test')
 await ready()
 await p.screenshot({path:'.local/vote-qa.png'})
 await p.selectOption('#rule','first')
 console.log('first',await p.locator('#used').innerText())
 await p.selectOption('#group','1')
 assert.equal(await p.locator('#list .row').count(),6)
 const d=p.waitForEvent('download')
 await p.click('#csv')
 assert(fs.statSync(await (await d).path()).size>100)
 await p.setViewportSize({width:390,height:844})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await p.click('#live')
 await ready()
 }finally{await b.close()}
}
