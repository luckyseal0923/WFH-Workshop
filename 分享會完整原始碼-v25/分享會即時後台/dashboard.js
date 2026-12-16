(()=>{
'use strict'
if(location.origin!=='https://platform.wanfangai.tw'||location.pathname!=='/my/event-portal')return
const host=document.createElement('div'),shadow=host.attachShadow({mode:'closed'})
shadow.innerHTML="<style>\n*{box-sizing:border-box}.shell{margin:0;color:#18364a;background:#f1f5f6;font:15px/1.6 'Microsoft JhengHei',sans-serif}header{background:#11344a;color:white;border-top:5px solid #2bc1aa}main,header>div{max-width:1340px;margin:auto;padding:20px 3%}header>div,nav,.flex,.line{display:flex;align-items:center;gap:12px;flex-wrap:wrap}header>div,.line{justify-content:space-between}h1,h2,h3,p{margin:0}h1{font-size:25px}h2{font-size:19px;margin-bottom:14px}small,.note{color:#546d7d;font-size:13px}header small{color:#9fe3dc;letter-spacing:2px}button,label,input,select{font:inherit;cursor:pointer;padding:9px 14px;border:1px solid #cedbe1;border-radius:8px;background:white;color:#194459}button:hover,label:hover{border-color:#0c9388}label,button.active{background:#00766b;color:white;border-color:#00766b}nav{gap:4px;margin-bottom:14px}nav button{border:none;background:transparent;font-weight:700}nav button:last-child{margin-left:auto}.box,article{background:white;border:1px solid #dfe8eb;padding:20px;border-radius:14px;min-width:0}.cards,.grid{display:grid;gap:14px;margin:16px 0;grid-template-columns:repeat(4,1fr)}.grid{grid-template-columns:1.4fr 1fr;align-items:start}strong{display:block;font-size:32px;line-height:1.4;font-variant-numeric:tabular-nums}article:first-child{background:#006d66;color:white}article:first-child small{color:#d2f7ef}.row{display:grid;grid-template-columns:32px minmax(0,1fr) 62px;align-items:center;gap:9px;margin:15px 0}.row>b{text-align:right}em{font-style:normal;background:#edf3f6;border-radius:9px;text-align:center;font-weight:700}em.gold{background:#ffe6ac;color:#774707}i,.stack{display:flex;background:#eff3f6;border-radius:6px;overflow:hidden;height:10px;margin-top:5px}u{background:#11988e;border-radius:5px}.gold+div u{background:#eda735}.stack{height:15px;margin:9px 0}.line{margin:10px 0}.note{margin-top:10px}#status{font-weight:bold;color:#006c62}.table{overflow:auto;max-height:65vh}table{width:100%;border-collapse:collapse;white-space:nowrap}th,td{text-align:left;padding:11px;border-bottom:1px solid #e5edef}th{position:sticky;top:0;background:#eaf2f4}td span{color:#00766b;font-weight:bold}.warn{color:#924500}summary{cursor:pointer;padding:12px 0;color:#006e66}details{border-bottom:1px solid #e0e9ed;overflow-wrap:anywhere}p{white-space:pre-wrap;overflow-wrap:anywhere}.score{padding:14px 0;border-bottom:1px solid #edf1f3}.empty{text-align:center;padding:65px 16px}.empty p{margin:10px auto 20px}.tag{font-size:13px;padding:4px 9px;border-radius:18px;background:#dcf3ee;color:#006660}input{max-width:100%}\n@media(max-width:800px){.grid{grid-template-columns:1fr}.cards{grid-template-columns:1fr 1fr}.box,article{padding:14px}h1{font-size:20px}button,label{padding:8px;font-size:14px}nav button:last-child{margin:0}.row{font-size:14px}strong{font-size:26px}}\n\n:host{all:initial!important}#open{position:fixed;bottom:22px;right:22px;z-index:2147483646;background:#006d65;color:white;font:bold 16px/1.6 \"Microsoft JhengHei\",sans-serif;border:2px solid white;box-shadow:0 4px 24px #0a29453d;border-radius:30px;padding:12px 20px}\ndialog{margin:0;padding:0;border:none;width:100vw;height:100vh;max-width:none;max-height:none;background:#f1f5f6}\n.shell{min-height:100%;text-align:left}.flex select{max-width:180px}#notice{color:#984200;font-weight:bold}#stamp{font-variant-numeric:tabular-nums}button:focus-visible{outline:3px solid #e9aa44}.flex button{font-size:14px}\n</style><button id=\"open\">分享會即時後台 ↗</button><dialog aria-label=\"分享會管理者後台\"><div class=\"shell\">\n<header><div><div><small>萬芳醫院　·　分享會管理者後台</small><h1>全人照護暨教學創新分享會</h1></div>\n<div class=\"flex\"><select id=\"env\" aria-label=\"資料環境\"></select><select id=\"freq\" aria-label=\"更新頻率\"><option value=\"120\">每 2 分鐘</option><option value=\"300\">每 5 分鐘</option><option value=\"600\">每 10 分鐘</option><option value=\"0\">手動更新</option></select><button id=\"sync\">立即更新</button><button id=\"exit\">關閉後台</button></div></div></header>\n<main><nav id=\"tabs\"></nav><div class=\"line\"><span id=\"status\"></span><small id=\"stamp\"></small></div><p id=\"notice\" role=\"status\"></p><div id=\"view\"></div><p class=\"note\">資料來源為醫智匯分享會工具。切離分頁時暫停更新並清除畫面，返回時重新讀取。關閉後台會清除這次載入的資料。</p></main></div></dialog>"
document.documentElement.append(host)
const Q=['授課準備充分、內容充實、合宜/The lecture is well prepared, the content is substantial, and appropriate','講師表達與說明清楚/The lecturer expresses and explains clearly'];
const OVERALL=['課程時間的安排/The schedule of the course','您對本次活動講者安排/The arrangements for the speakers of this event','您對本次活動整體課程設計/Overall curriculum design for this event','您對本次活動品質','我對本次活動之整體滿意程度/Overall Service Quality'];
const JOBS=['藥事','醫事放射','醫事檢驗','護理','營養','呼吸治療','物理治療','職能治療','臨床心理','語言治療','西醫','行政人員','其他'];
const TASKS=[['amIn','上午簽到','10:15','10:45'],['amOut','上午簽退','12:00','12:30'],['pmIn','下午簽到','12:55','13:30'],['vote','人氣獎投票','15:40','15:50'],['pmOut','下午簽退暨滿意度問卷','15:40','16:30']];


const by=id=>shadow.getElementById(id)
let topics=[],seq=0

const list=[
 {
  "id": 1,
  "name": "胡凱君",
  "title": "運用模擬教育思維，建構臨床照護的防護網"
 },
 {
  "id": 2,
  "name": "蔡賢龍",
  "title": "從看見到理解：那些值得重新思考的事"
 },
 {
  "id": 3,
  "name": "黃文成",
  "title": "領航與破框：醫學教育領導力與創新思維"
 },
 {
  "id": 4,
  "name": "黃俊凱",
  "title": "透過AI輔助建構全人韌性的自主學習課程"
 },
 {
  "id": 5,
  "name": "林步鴻＆劉怡均",
  "title": "護理職類數位互動情境教學創新成果與實務應用"
 },
 {
  "id": 6,
  "name": "賴昱宏",
  "title": "虛擬互動・臨床實踐：VIRTI病人輔助醫事放射實習生衛教訓練"
 },
 {
  "id": 7,
  "name": "張瑛真",
  "title": "從營養專業到韌性實踐：AI創新教材的應用"
 },
 {
  "id": 8,
  "name": "辜靖淳",
  "title": "在體制縫隙中點燈：臨床心理實習生的創新培育之路"
 },
 {
  "id": 9,
  "name": "蔡翰霆",
  "title": "生成式AI虛擬家長於職能治療臨床教學之應用：從情境模擬到能力評量"
 },
 {
  "id": 10,
  "name": "林宜仙",
  "title": "從體驗到同理：病人模擬體驗結合反思教學促進全人照護"
 },
 {
  "id": 11,
  "name": "張賢貞",
  "title": "全人照護，從流程走向對話：AI × PGY 跨團隊實踐"
 },
 {
  "id": 12,
  "name": "彭筠婷",
  "title": "從用藥評估到理解病人：藥學教育中的全人照護思維培養"
 },
 {
  "id": 13,
  "name": "謝孟穎",
  "title": "語言治療於新生兒之全人吞嚥照護：跨領域學習、教學帶領與自我精進"
 }
]


let running=false
const warn=s=>{throw Error(s)}
async function read(file){
if(file.size>40000000)warn('檔案超出 40 MB')
const buf=await file.arrayBuffer(),dv=new DataView(buf),u=i=>dv.getUint16(i,true),v=i=>dv.getUint32(i,true),dec=new TextDecoder(),bytes=(i,n)=>new Uint8Array(buf,i,n)
let end=buf.byteLength-22
while(end>=0&&v(end)!==0x06054b50)end--
if(end<0)warn('請選擇未加密的醫智匯 .xlsx 檔')
let pos=v(end+16),files=new Map()
for(let j=0;j<u(end+10);j++){
if(v(pos)!==0x02014b50)warn('檔案尚未下載完整')
const name=dec.decode(bytes(pos+46,u(pos+28))),offset=v(pos+42),start=offset+30+u(offset+26)+u(offset+28)
files.set(name,{start,size:v(pos+20),len:v(pos+24),method:u(pos+10)})
pos+=46+u(pos+28)+u(pos+30)+u(pos+32)
}
async function xml(name){
const rec=files.get(name)
if(!rec)warn('醫智匯回傳的 Excel 缺少工作表檔案，請稍後再試。')
if(rec.len>60000000)warn('單張工作表解壓縮後超過 60 MB。')
let raw=bytes(rec.start,rec.size)
if(rec.method===8)raw=await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()
if(raw.byteLength!==rec.len)warn('檔案未完成')
const doc=new DOMParser().parseFromString(dec.decode(raw),'application/xml')
if(doc.querySelector('parsererror'))warn('工作表格式錯誤')
return doc
}
const strings=files.has('xl/sharedStrings.xml')?Array.from((await xml('xl/sharedStrings.xml')).querySelectorAll('si'),x=>x.textContent):[]
const sheets=Array.from((await xml('xl/workbook.xml')).querySelectorAll('sheet'),x=>x.getAttribute('name'))
async function sheet(name){
const doc=await xml('xl/worksheets/sheet'+(1+sheets.indexOf(name))+'.xml')
return Array.from(doc.querySelectorAll('row'),r=>{
let row=[]
for(const cell of r.querySelectorAll('c')){
let n=0;for(const ch of cell.getAttribute('r').match(/^[A-Z]+/)[0])n=n*26+ch.charCodeAt(0)-64
const t=cell.getAttribute('t'),a=cell.querySelector('v')?.textContent
row[n-1]=String(t==='s'?strings[Number(a)]:t==='inlineStr'?cell.querySelector('is')?.textContent||'':a||'').trim()
}
return row})
}
if(!sheets.includes('說明'))warn('未取得醫智匯的說明表，無法確認資料來源。')
const meta=Object.fromEntries((await sheet('說明')).filter(r=>r[0]))
if(!meta['工具']?.includes('event-portal'))warn('請選擇分享會活動平台的匯出檔')
if(!sheets.includes('default'))warn('此版本尚未提供填答工作表，無法計票。若要查看演練資料，請選「測試版」。')
const [head,...rows]=await sheet('default'),test=meta['環境']==='測試版'
if(!['測試版','正式版','正式區','正式'].includes(meta['環境']))warn('無法辨識環境')
if(!rows.length)return {counts:list.map(()=>0),n:0,dup:0,bad:0,meta,items:[]}
const cols=['task','email','vote1','vote2','vote3'].map(k=>head.indexOf(k))
if(cols[0]<0)warn('缺少 task 欄位')
const counts=list.map(()=>0),seen=new Set()
let n=0,dup=0,bad=0
for(let r of rows){
const [task,email,...ids]=cols.map(i=>r[i]||'')
if(task!=='vote'&&!(test&&task==='test_vote'))continue
if(cols.includes(-1))warn('投票欄位不完整')
if(!email||!ids.every(i=>/^(?:[1-9]|1[0-3])$/.test(i))||new Set(ids).size!==3){bad++;continue}
let key=email.toLowerCase();if(seen.has(key))dup++;seen.add(key)
n++;for(let id of ids)counts[id-1]++
}
return {counts,n,dup,bad,meta,items:rows.map(r=>Object.fromEntries(head.map((k,i)=>[k,r[i]||'']).filter(Boolean)))}
}
const labels=Object.fromEntries(TASKS),type=r=>r.task?.replace(/^test_/,'')
const questions=[...list.flatMap(t=>Q.map(q=>t.name+'｜'+q.split('/')[0])),...OVERALL.map(q=>q.split('/')[0])]
let data=null,tab=0,query='',filter='',epoch=0
const types=['amIn','amOut','pmIn','pmOut'],names=['上午簽到','上午簽退','下午簽到','下午簽退'],colors=['#05786e','#52b9af','#e2bb5c','#e78960','#bd4c55']
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pct=(a,b)=>b?Math.round(a/b*100)+'%':'—'
const box=(title,body)=>'<section class="box"><h2>'+title+'</h2>'+body+'</section>'
const line=(a,b)=>'<div class="line"><span>'+a+'</span><b>'+b+'</b></div>'
const card=(a,b,c)=>'<article>'+a+'<strong>'+b+'</strong><small>'+c+'</small></article>'
const bar=v=>'<i><u style="width:'+v+'"></u></i>'
const table=(head,body)=>'<div class="table"><table><thead><tr>'+head.map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+body.join('')+'</tbody></table></div>'
function draw(){
const root=by('view'),tabs=by('tabs')
tabs.innerHTML=['活動總覽','人氣獎計票','簽到明細','滿意度分析','逐筆回覆'].map((t,i)=>'<button class="'+(i===tab?'active':'')+'">'+t+'</button>').join('')
;[...tabs.children].forEach((b,i)=>b.onclick=()=>{tab=i;query=filter='';draw()})
if(!data){root.replaceChildren();return}
const {items,counts,n,bad,dup,meta}=data
const rows=items.filter(r=>meta['環境']==='測試版'||!r.task?.startsWith('test_'))
const people=new Map(),surveys=rows.filter(r=>type(r)==='pmOut')
rows.forEach((r,i)=>{if(!types.includes(type(r)))return
const key=r.email?.trim().toLowerCase()||'#'+i
if(!people.has(key))people.set(key,{...r,logs:types.map(()=>[])})
let p=people.get(key);p.org ||= r.org;p.logs[types.indexOf(type(r))].push(r.created_at||'已填')})
const persons=[...people.values()],nums=types.map((_,i)=>persons.filter(p=>p.logs[i].length).length)
const scores=questions.map((q,i)=>{const a=surveys.map(r=>+r['q'+(i+1)]).filter(x=>Number.isInteger(x)&&x>=1&&x<=5)
return {q,i,a,avg:a.length?(a.reduce((x,y)=>x+y,0)/a.length).toFixed(2):'—',bins:colors.map((_,j)=>a.filter(v=>v===5-j).length)}})
const overall=scores[30],max=Math.max(...counts),rank=list.map((t,i)=>({...t,v:counts[i]})).sort((a,b)=>b.v-a.v)
function ranking(limit){return box('人氣獎排名　<span class="tag">同票並列</span>',rank.slice(0,limit).map(t=>'<div class="row"><em class="'+(t.v&&t.v===max?'gold':'')+'">'+(t.v?rank.findIndex(x=>x.v===t.v)+1:'–')+'</em><div><b>'+esc(t.name)+'</b> <small>'+esc(t.title)+'</small>'+bar(pct(t.v,max||1))+'</div><b>'+t.v+' 票</b></div>').join('')+'<p class="note">每份選 3 題，長條依最高票縮放。</p><p class="warn">格式異常排除 '+bad+' 份 · 同信箱重複 '+dup+' 份（未扣除）</p>')}
function score(s){return '<div class="score">'+line((s.i+1)+' · '+esc(s.q),s.avg+' 分')+'<div class="stack">'+s.bins.map((v,i)=>'<u style="background:'+colors[i]+';width:'+pct(v,s.a.length||1)+'"></u>').join('')+'<small>'+s.bins.map((v,i)=>(5-i)+' 分 '+v+' 人次').join('　')+'</small></div>'}
if(tab<2){
root.innerHTML='<div class="cards">'+card('有效投票份數',n,'含同信箱重複票')+(tab===0?card('出席紀錄人數',persons.length,'依信箱合併簽到退')+card('問卷回收',surveys.length,'下午簽退暨問卷')+card('整體滿意度',overall.avg,'第 31 題 · 滿分 5 分'):card('累計得票',n*3,'每份 3 票')+card('最高票',max,'共 13 個講題')+card('重複提交',dup,'請於公布前核對'))+'</div>'+(tab?ranking(13):'<div class="grid">'+ranking(5)+'<div>'+box('各時段簽到退',names.map((t,i)=>line(t,nums[i]+' 人')+bar(pct(nums[i],persons.length||1))).join('')+'<p class="note">長條以有簽到退紀錄的人數為基準。</p>')+'<br>'+box('整體滿意度',score(overall))+'</div></div>');return}
if(tab===3){root.innerHTML=box('滿意度分析 · '+surveys.length+' 份問卷','<p>5 分為非常滿意，1 分為非常不滿意。平均分數只計有效評分。</p>'+scores.slice(26).map(score).join(''))+'<br>'+box('講題評分',scores.slice(0,26).map(score).join(''))+'<br>'+box('其他建議',surveys.filter(r=>r.comment).map(r=>'<p>'+esc(r.comment)+'</p>').join('')||'尚無建議');return}
const att=tab===2
root.innerHTML=box(att?'簽到明細':'逐筆回覆','<div class="flex"><input id="search" placeholder="搜尋姓名、信箱、單位"><select id="filter"><option value="">全部</option></select><b id="num"></b></div><p class="note">'+(att?'相同信箱合併，缺少信箱者逐筆列出。時間依匯出檔顯示。':'點選紀錄查看完整填答。')+'</p><div id="results"></div>')
const sel=by('filter'),search=by('search')
if(att)names.forEach((t,i)=>sel.add(new Option('缺少'+t,i)));else Object.entries(labels).forEach(([k,v])=>sel.add(new Option(v,k)))
sel.value=filter;search.value=query
function show(){
query=search.value;filter=sel.value
const a=(att?persons:rows).filter(r=>(!filter||(att?!r.logs[+filter].length:type(r)===filter))&&[r.name,r.email,r.org].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
by('num').textContent=a.length+(att?' 人':' 筆')
let limit=100
function render(){
const part=a.slice(0,limit)
by('results').innerHTML=(att?table(['姓名 / 信箱','單位',...names],part.map(p=>'<tr><td>'+esc(p.name)+'<br><small>'+esc(p.email)+'</small></td><td>'+esc(p.org)+'</td>'+p.logs.map(g=>'<td>'+(g.length?'<span>'+g.map(esc).join('<br>')+'</span>':'—')+'</td>').join('')+'</tr>')):part.map(r=>'<details><summary>'+esc([labels[type(r)]||r.task,r.name,r.email,r.created_at].join('　'))+'</summary>'+Object.entries(r).filter(([k,v])=>v&&k!=='id'&&k!=='created_by').map(([k,v])=>'<p>'+esc(({org:'單位',name:'姓名',profession:'職類',comment:'建議',mode:'參與方式',email:'信箱',created_at:'時間',task:'任務'})[k]||(/^q\d+$/.test(k)?questions[+k.slice(1)-1]:k))+'　'+esc(/^vote[123]$/.test(k)?list[+v-1]?.name||v:v)+'</p>').join('')+'</details>').join(''))+(limit<a.length?'<button id="more">載入更多</button>':'')
if(by('more'))by('more').onclick=()=>{limit+=100;render()}
}render()
}search.oninput=sel.onchange=show;show()
}
const dialog=shadow.querySelector('dialog'),env=by('env'),sync=by('sync'),freq=by('freq')
let timer,request,previous='',lastOk='',failures=0
const now=()=>new Date().toLocaleTimeString('zh-TW',{hour12:false})
function sources(){
 const map=new Map()
 if(location.pathname!=='/my/event-portal'||location.hash!=='#data')return map
 for(const a of document.querySelectorAll('a[href]')){
  const url=new URL(a.href,location.href)
  if(url.origin!==location.origin||url.pathname!=='/api/v1/data/event-portal/export.xlsx'||url.username||url.password||url.hash||!a.getClientRects().length)continue
  const key=url.searchParams.get('environment')||'production'
  if(!['production','playground'].includes(key)||[...url.searchParams.keys()].some(k=>k!=='environment')||url.searchParams.getAll('environment').length>1)continue
  map.set(key,url.href)
 }
 return map
}
function reset(){
 epoch++;clearTimeout(timer);request?.abort();running=false;sync.disabled=false
 data=null;previous='';lastOk='';failures=0;query=filter=''
 by('notice').textContent=by('stamp').textContent=by('status').textContent=''
 draw()
}
function stop(){
 if(dialog.open)dialog.close()
 reset();tab=0;env.replaceChildren()
}
const waitKey='event-portal:nextRead:v1'
let deadline=0,limited=false,strikes=0
function remember(until,rate){
 deadline=until;limited=rate
 try{localStorage.setItem(waitKey,JSON.stringify({until,rate}))}catch{}
}
function cooling(){
 try{
  const shared=JSON.parse(localStorage.getItem(waitKey))
  if(Number.isFinite(shared?.until)&&shared.until>deadline){deadline=shared.until;limited=!!shared.rate}
 }catch{}
 const seconds=Math.ceil((deadline-Date.now())/1000)
 if(seconds<=0)return false
 clearTimeout(timer);sync.disabled=true
 const reason=limited?'醫智匯暫時限制讀取頻率。':'為避免頻繁讀取，'
 by('status').textContent=env.selectedOptions[0].text+(data?' · 顯示上次結果，尚未更新':' · 等待讀取')
 by('notice').textContent=reason+seconds+' 秒後'+(+freq.value?'自動重試。':'可按「立即更新」。')
 timer=setTimeout(()=>{
  if(!dialog.open||document.hidden||!env.value||cooling())return
  sync.disabled=false
  if(+freq.value)update()
  else{by('notice').textContent='等待結束，請按「立即更新」。';by('status').textContent=data?'顯示上次結果':'尚未讀取'}
 },1000)
 return true
}
function schedule(){
 clearTimeout(timer)
 if(!dialog.open||document.hidden||!env.value||running)return
 if(limited&&cooling())return
 if(+freq.value)
 timer=setTimeout(update,1000*Math.max(+freq.value,failures?Math.min(300,30*2**(failures-1)):0))
}
async function update(){
 if(running||!dialog.open||document.hidden)return
 const key=env.value,url=sources().get(key),id=epoch
 if(!key){by('status').textContent='請選擇資料環境';by('notice').textContent='演練請選「測試版」，活動正式開放後請選「正式版」。';sync.disabled=true;return}
 if(!url){stop();return}
 if(cooling())return
 clearTimeout(timer);running=true;sync.disabled=true
 const ctrl=request=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),30000)
 by('status').textContent=env.selectedOptions[0].text+' · 更新中…'
 try{
  const res=await fetch(url,{credentials:'same-origin',cache:'no-store',redirect:'manual',signal:ctrl.signal})
  if(id!==epoch)return
  if(res.status===429){
   const raw=res.headers.get('Retry-After')?.trim()
   const delay=raw&&/^\d+$/.test(raw)?Number(raw)*1000:Date.parse(raw)-Date.now()
   const fallback=Math.min(1800,300*2**strikes++)*1000
   remember(Date.now()+Math.max(60000,delay>0?delay:fallback),true)
   return
  }
  if([401,403,0].includes(res.status)||res.type==='opaqueredirect'||res.headers.get('content-type')?.includes('text/html'))throw Error('請關閉後台，重新登入醫智匯並確認資料權限。')
  if(!res.ok)throw Error(res.status===429?'平台要求降低讀取頻率。':'平台暫時無法提供資料（'+res.status+'）。')
  if(+res.headers.get('content-length')>40000000)throw Error('檔案超過 40 MB。')
  const file=await res.blob()
  if(id!==epoch)return
  const next=await read(file)
  if(id!==epoch)return
  if((next.meta['環境']==='測試版')!==(key==='playground'))throw Error('來源與資料環境不符，已停止顯示。')
  if(sources().get(key)!==url){stop();return}
  const fingerprint=JSON.stringify(next.items)
  const changed=!data||previous!==fingerprint
  strikes=0;remember(Date.now()+60000,false)
  data=next;previous=fingerprint;failures=0;lastOk=now()
  if(changed){
   const focused=shadow.activeElement?.id==='search',pos=by('search')?.selectionStart
   const sc=shadow.querySelector('.table'),top=sc?.scrollTop,left=sc?.scrollLeft
   draw()
   if(focused&&by('search')){by('search').focus({preventScroll:true});by('search').setSelectionRange(pos,pos)}
   const table=shadow.querySelector('.table');if(sc&&table){table.scrollTop=top;table.scrollLeft=left}
  }
  by('status').textContent=env.selectedOptions[0].text+' · 已連線 · '+next.items.length+' 筆紀錄'
  by('stamp').textContent='最後更新 '+lastOk+'　資料時間 '+(next.meta['匯出時間']||'未提供')
  by('notice').textContent=''
 }catch(e){
  if(id!==epoch)return
  data=null;previous='';failures++;draw()
  by('status').textContent='更新失敗 · 畫面已清除'
  by('stamp').textContent=lastOk?'上次成功 '+lastOk:'尚未取得資料'
  by('notice').textContent=e.name==='AbortError'?'讀取逾時，請稍後重試。':e.message
  if(/登入|不符/.test(e.message))freq.value='0'
 }finally{clearTimeout(timeout);if(id===epoch){running=false;sync.disabled=false;schedule()}}
}
by('open').onclick=()=>{
 const map=sources();if(!map.size)return
 env.replaceChildren()
 if(map.size>1){const prompt=new Option('選擇資料環境','',true,true);prompt.disabled=true;env.add(prompt)}
 for(const [k,label] of [['production','正式版'],['playground','測試版']])if(map.has(k))env.add(new Option(label,k))
 dialog.showModal();draw();update()
}
by('exit').onclick=stop
dialog.oncancel=e=>{e.preventDefault();stop()}
env.onchange=()=>{reset();update()}
sync.onclick=update;freq.onchange=()=>{if(!sync.disabled||limited)schedule();else if(!running&&env.value)cooling()}
document.addEventListener('visibilitychange',()=>{if(dialog.open){if(document.hidden){reset();by('status').textContent='已暫停'}else update()}})
window.addEventListener('pagehide',stop)
function check(){
 const map=sources()
 by('open').hidden=!map.size
 if(dialog.open&&(!map.size||(env.value&&!map.has(env.value))))stop()
}
check();window.addEventListener('hashchange',check)
new MutationObserver(check).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['href','hidden']})

})()
