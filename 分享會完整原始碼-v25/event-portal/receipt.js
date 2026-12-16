function showReceipt(kind,title,name,stamp,test){
const chars=Array.from(name.trim())
const who=chars.length<2?'○':chars[0]+'○'+(chars.length>=3?chars.at(-1):'')
const dt=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'})
const part=Object.fromEntries(dt.formatToParts(stamp).map(p=>[p.type,p.value]))
const time=part.hour+':'+part.minute+':'+part.second
const day=(Number(part.year)-1911)+' 年 '+part.month+' 月 '+part.day+' 日'
const heading=kind==='pmOut'?'下午簽退成功':title+'成功'
const subtitle=kind==='pmOut'?'已收到下午簽退資料及滿意度問卷。':'已收到本次簽到退資料，請保存這張回條。'
const desc=(test?'測試用，非正式紀錄。':'')+heading+'，'+who+'，'+day+' '+time+'（台灣時間）。'+subtitle
app.innerHTML='<div id="receipt"><div role="status"></div><a hidden download>下載回條圖片</a><p>若無法下載，請長按圖片儲存或截圖。離開前請先保存。</p><button>返回活動首頁</button></div>'
const area=app.querySelector('#receipt'),box=area.querySelector('div'),link=area.querySelector('a')
box.textContent=desc
let url
area.querySelector('button').onclick=()=>{if(url)URL.revokeObjectURL(url);page();window.scrollTo(0,0)}
window.scrollTo(0,0)
const c=document.createElement('canvas');c.width=1080;c.height=1560
const ctx=c.getContext('2d');ctx.scale(3,3)
const ink='#123e4a',gray='#526d73',green='#006762'
function label(s,x,y,size,color=ink,weight=400,align='left'){
 ctx.font=weight+' '+size+'px "Microsoft JhengHei","PingFang TC",sans-serif'
 ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(s,x,y,318)
}
function circle(x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill()}
ctx.fillStyle='#fff';ctx.fillRect(0,0,360,520)
const bg=ctx.createLinearGradient(0,0,360,150);bg.addColorStop(0,'#0b374d');bg.addColorStop(1,green)
ctx.fillStyle=bg;ctx.fillRect(0,0,360,152)
ctx.save();ctx.beginPath();ctx.rect(0,0,360,152);ctx.clip()
for(let i=0;i<5;i++)circle(397,160,136-i*16,'#6cc8bb28')
ctx.restore()
label('臺北市立萬芳醫院　教學部',20,32,13,'white')
label(test?'測試用':'電子回條',340,32,14,'#ffdd9d',700,'right')
label('115 年全人照護暨',20,74,21,'white',700)
label('教學創新分享會',20,104,21,'white',700)
circle(180,152,34,'white');circle(180,152,28,'#008275')
ctx.strokeStyle='white';ctx.lineCap='round';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(167,152);ctx.lineTo(176,161);ctx.lineTo(193,143);ctx.stroke()
label(heading,180,217,25,green,700,'center')
label(subtitle,180,244,14,gray,400,'center')
const lines=[['學員姓名',who],['送出日期',day],['成功時間（台灣）',time]]
lines.forEach(([k,v],i)=>{let y=265+i*49;ctx.fillStyle='#deebe9';ctx.fillRect(23,y,314,1);label(k,23,y+31,15,gray);label(v,337,y+31,16,ink,700,'right')})
ctx.fillStyle='#c7deda';for(let x=0;x<360;x+=9)ctx.fillRect(x,416,5,1)
label(test?'測試用回條，不列入正式出席紀錄。':'本回條僅確認本次送出成功。',180,447,14,green,700,'center')
label('積分認列須完成四次簽到退，並經主辦單位審核。',180,473,13,gray,400,'center')
label('時間依裝置收到成功回應時換算，紀錄以主辦方為準。',180,497,12,gray,400,'center')
c.toBlob(blob=>{
 if(!blob||!area.isConnected)return
 url=URL.createObjectURL(blob)
 const img=new Image();img.alt=desc;img.onload=()=>box.replaceChildren(img);img.src=url
 link.download=(test?'測試-':'')+'分享會-'+heading+'-'+part.year+part.month+part.day+'-'+time.replaceAll(':','')+'.png'
 link.href=url;link.hidden=false
},'image/png')
}