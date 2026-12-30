/* Run with Node 20+ from the repository root. SVGs are self-contained for GitHub. */
import {readFileSync, writeFileSync} from 'node:fs'
const read = path => JSON.parse(readFileSync(path,'utf8'))
const copy = read('profile.json')
const chart = read('scripts/calendar.json')
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const art = (name,x,y,w,h,attr='') => `<image x="${x}" y="${y}" width="${w}" height="${h}" ${attr} href="data:image/webp;base64,${readFileSync('art/'+name+'.webp').toString('base64')}"/>`
const out = (name,w,h,title,body) => writeFileSync('assets/'+name+'.svg',
`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img">
<title>${esc(title)}</title>
<style>
text{font-family:"Trebuchet MS","PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif;fill:#442642}
.ink{fill:#8f295c}.line{stroke:#f2aec3}.paper{fill:#fffaf1;stroke:#dc92a3}
@media(prefers-color-scheme:dark){text{fill:#fff3fc}.ink{fill:#ffb6d9}.line{stroke:#96648d}.paper{fill:#29233f;stroke:#b28bba}}
@keyframes float{50%{transform:translateY(-6px)}}
@keyframes glow{0%,100%{opacity:.2}50%{opacity:1}}
.bob{animation:float 4s ease-in-out infinite}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
${body}
</svg>\n`)
const txt=(x,y,size,s,extra='')=>`<text x="${x}" y="${y}" font-size="${size}" ${extra}>${esc(s)}</text>`
const group=(x,y,scale,body)=>`<g transform="translate(${x} ${y}) scale(${scale})">${body}</g>`
// Tiny hand-drawn bitmap alphabet for the wordmark.
const alphabet={
 M:'10001 11011 10101 10101 10001 10001 10001',i:'1 0 1 1 1 1 1',l:'10 10 10 10 10 10 01',
 k:'1000 1000 1001 1010 1100 1010 1001',t:'0100 0100 1111 0100 0100 0101 0010',
 e:'0000 0000 0110 1001 1111 1000 0111',a:'0000 0000 1110 0001 0111 1001 0111',
 D:'11110 10001 10001 10001 10001 10001 11110',o:'0000 0000 0110 1001 1001 1001 0110',
 H:'10001 10001 10001 11111 10001 10001 10001',',':'00 00 00 00 00 01 01 10',' ':'00',
 I:'111 010 010 010 010 010 111','’':'01 01 10',m:'00000 00000 11010 10101 10101 10101 10101','!':'1 1 1 1 1 0 1'
}
function pixel(s,x,y,width,logo=false){
 if([...s].some(c=>!alphabet[c])) return txt(x,y+width/8,width/10,s,'class="ink" font-weight="bold"')
 let d='',offset=0
 for(let c of s){
  const rows=alphabet[c].split(' ')
  rows.forEach((r,j)=>[...r].forEach((b,i)=>{if(b==='1')d+='M'+(offset+i)+' '+j+'h1v1h-1z'}))
  offset+=rows[0].length+1.55
 }
 return group(x,y,width/(offset-1.55),`<defs><path id="letters" d="${d}"/></defs>
 ${logo?'<use href="#letters" y=".65" fill="#e281b2" stroke="#e281b2" stroke-width="1.25"/><use href="#letters" fill="#fff8fb" stroke="#fff8fb" stroke-width="1.12"/>':''}
 <use href="#letters" ${logo?'fill="#552250" stroke="#552250"':'class="ink" stroke="none"'} stroke-width=".27"/>`)
}
const heart='<path d="M1 1h3v1h1V1h3v1h1v3H8v1H7v1H6v1H5v1H4V8H3V7H2V6H1V5H0V2h1z" fill="#ff79aa" stroke="#b7447e" stroke-width=".45"/><path d="M1 2h2v1H2v1H1z" fill="white"/>'
const petal='<path d="M0 4h2V2h2V0h6v4H8v2H6v2H0z" fill="#ffd8eb" stroke="#f17eaa" stroke-width="1.2"/>'
// One clip and caret per phrase so the cursor follows both Latin and CJK lettering.
function typewriter(){
 const period=5, duration=copy.banner.length*period, end=100/copy.banner.length
 const frames=copy.banner.map((phrase,i)=>{
  const n=[...phrase].length
  const latin=/^[\x00-\x7f]+$/.test(phrase)
  const width=Math.min(388,Math.round(n*(latin?15:26)))
  const timing=`${duration}s linear ${i*period-1.3}s infinite`
  return `<g class="phrase" style="animation:show ${timing};--advance:${width}px;--letters:${n}">
   <rect width="${width+47}" height="45" rx="8" fill="#fffbff" opacity=".91"/>
   <clipPath id="type${i}"><rect x="12" width="${width+4}" height="45" style="animation:typing ${timing}"/></clipPath>
   <g clip-path="url(#type${i})">${txt(14,32,latin?25:26,phrase,`class="${latin?'type':'type cn'}" textLength="${width}" lengthAdjust="spacingAndGlyphs"`)}</g>
   <g style="animation:caret ${timing};transform:translateX(${width}px)"><path d="M18 33h15" stroke="#ce5084" stroke-width="4" style="animation:glow .95s infinite"/></g>
  </g>`
 })
 return `<style>
 .phrase{opacity:0}.phrase:first-of-type{opacity:1}
 .type{fill:#471b4a;font-weight:700;font-family:monospace}
 .type.cn{font-family:"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif}
 @keyframes show{0%,${end-.01}%{opacity:1}${end}%,100%{opacity:0}}
 @keyframes typing{
   0%{width:0;animation-timing-function:steps(var(--letters))}
   ${end*.23}%,${end*.86}%{width:calc(var(--advance) + 4px);animation-timing-function:steps(var(--letters))}
   ${end}%,100%{width:0}}
 @keyframes caret{
   0%{transform:translateX(0);animation-timing-function:steps(var(--letters))}
   ${end*.23}%,${end*.86}%{transform:translateX(var(--advance));animation-timing-function:steps(var(--letters))}
   ${end}%,100%{transform:translateX(0)}}
 </style>${frames.join('\n')}`
}
function banner(m){
 const h=m?415:320, w=960
 const sky=i=>art('sky'+i,0,0,w,h,'preserveAspectRatio="xMidYMid slice" class="sky'+i+'"')
 const x=m?36:110,y=m?134:109,sz=m?516:450
 const flowers=Array.from({length:17},(_,i)=>group((i*139+30)%940,0,1,
 `<g style="animation:fall ${8+i%5}s linear -${i*2.7}s infinite">${group(0,0,0.85+i%4*.32,petal)}</g>`)).join('')
 const title='MilkteaDoll'
 out(m?'room-small':'room',w,h,title,`<style>
 .sky1{display:none}@media(prefers-color-scheme:dark){.sky0{display:none}.sky1{display:inline}}
 @keyframes fall{0%{transform:translate(0,-24px)}45%{transform:translate(-72px,${h/2}px) rotate(100deg)}100%{transform:translate(-25px,${h+30}px) rotate(265deg)}}
 </style>
 <clipPath id="edge"><rect width="960" height="${h}" rx="10"/></clipPath>
 <g clip-path="url(#edge)">${sky(0)}${sky(1)}${flowers}
 ${pixel(title,x,y,sz,true)}
 ${group(x,y+sz*.197,m?1.24:1,typewriter())}
 ${[ [95,83],[489,61],[910,223],[630,103],[471,244]].map(([a,b],i)=>group(a,b,1,`<path d="M0 -12L2 -2L10 0L2 2L0 12L-2 2L-10 0L-2 -2Z" fill="white" style="animation:glow 2.6s -${i*.4}s infinite"/>`)).join('')}
 </g>`)
}
const leaf='<path fill="#ff977e" stroke="#b44a55" stroke-width="1.3" d="M12 0l3 6 3-2-1 8 5-4v4l2 1-5 5 1 2-7-1-1 5-1-5-7 1 1-2-5-5 3-1V8l5 4-1-8 3 2z"/>'
const tea='<path fill="#ffc691" stroke="#6d4169" stroke-width="1.7" d="M5 7l2 16h11l2-16zm8 0 3-7M3 7h19"/><path stroke="#fff" stroke-width="2" d="M8 10h9"/><path stroke="#694461" stroke-width="2.7" d="M9 19h2m1-4h2m0 4h2"/>'
const pad='<path fill="#cdc0ff" stroke="#694571" stroke-width="1.6" d="M1 18V9h2V6h2V4h5v2h5V4h5v2h2v3h2v9h-2v2h-3l-4-4h-5l-4 4H3v-2z"/><path stroke="#583b67" stroke-width="2" d="M5 11h6m-3-3v6m8-2h2m1-3h2"/>'
function tape(x,y,angle,blue){
 return `<g transform="translate(${x} ${y}) rotate(${angle})"><rect width="110" height="33" fill="${blue?'#8fb6f9':'#ff98ba'}" opacity=".94"/>
 ${blue?Array.from({length:12},(_,i)=>`<circle cx="${7+i%6*17+Math.floor(i/6)*5}" cy="${9+Math.floor(i/6)*15}" r="3.6" fill="#ecf9ff"/>`).join(''):'<path stroke="white" stroke-width="7" opacity=".52" d="M0 8h110M0 24h110M6 0v33m16 0V0m16 0v33m16 0V0m16 0v33m16 0V0m16 0v33"/>'}</g>`
}
const bug='<g stroke="#824570" stroke-width="1.7" stroke-linecap="round"><path fill="none" d="M9 6 6 2m9 4 3-4M2 8l5 3m10 0 5-3M1 14h22M2 21l5-4m10 0 5 4"/><rect x="7" y="4" width="10" height="10" rx="4" fill="#945d89"/><rect x="5" y="9" width="14" height="13" rx="6" fill="#ffa8bd"/><path d="M12 10v11M8 14h1m6 3h1"/></g>'
const plain = line=>line.replace(/~~(.+?)~~/g,'')
const {name,level,world,guild}=copy.character
const noteAlt = [copy.greeting,...copy.lines.map(plain),`${name} Lv.${level}`,`区服 ${world}`,`公会 ${guild}`].join(' · ')
const projectAlt = ['msbao', copy.status, copy.project.join('')].join(' · ')
function noteLine(line,y,size){
 const marked=line.split('~~')
 // Use the CJK character grid to draw a pink pen stroke across just the marked text.
 if(marked.length===3 && /^[\p{Script=Han}]+$/u.test(marked.join(''))){
  const x=87+[...marked[0]].length*size
  const w=[...marked[1]].length*size
  return txt(87,y,size,marked.join(''),'font-weight="500"')+
   `<path d="M${x-1} ${y-size*.33} q${w*.45} -3 ${w+2} -2" fill="none" stroke="#f05487" stroke-width="3.7" stroke-linecap="round"/>`
 }
 const parts=marked.map((s,i)=>i%2
   ? `<tspan style="text-decoration:line-through;text-decoration-color:#e44b88;text-decoration-thickness:3px">${esc(s)}</tspan>`
   : esc(s))
 return `<text x="87" y="${y}" font-size="${size}" font-weight="500">${parts.join('')}</text>`
}
// Static portrait from the supplied character record. Keep the original pixels
// in both notes and use only the fields intended for the public profile.
function characterCard(m){
 const portrait=readFileSync('art/character.png')
 if(portrait.length<33 || portrait.toString('hex',0,8)!=='89504e470d0a1a0a'){
  throw new Error('请上传 PNG 格式的 art/character.png')
 }
 const png=portrait.toString('base64')
 const width=portrait.readUInt32BE(16), height=portrait.readUInt32BE(20)
 if(!width || !height) throw new Error('角色图片尺寸无效')
 // Fit the visible sprite above the grass, accounting for transparent export margins.
 const [crown,feet]=width===112 && height===240 ? [30,218] : width===96 && height===96 ? [3,88] : [0,height]
 const scale=Math.min(140/width,132/(feet-crown))
 const ground=190
 const top=Math.round(ground-feet*scale)
 const pin='<path fill="#ff90ac" stroke="#ab4672" stroke-width="1.5" d="M8 1h8v2h4v4h2v7h-3v3h-3v3h-2v3h-4v-3H8v-3H5v-3H2V7h2V3h4z"/><path fill="#fff6e6" d="M9 7h6v6H9z"/>'
 const crest='<path fill="#b0a3ee" stroke="#695697" stroke-width="1.5" d="M12 1L22 5v9h-2v3h-3v3l-5 3-5-3v-3H4v-3H2V5z"/><path fill="#fff5bd" d="m12 5 2 4 5 1-4 3 .8 4.5-3.8-2.3-4 2.3 1-4.5-4-3 5-1z"/>'
 const meadow=group(11,ground-5,2,`
  <path fill="#8a5977" d="M0 4h4V1h61v3h5v6h-6v3H54v2H43v4H30v-2H15v-3H8v-3H0z"/>
  <path fill="#de9c99" d="M4 7h61v2h-3v2H52v2H41v4H31v-2H17v-3H9v-2H4z"/>
  <path fill="#715e71" d="M22 11h4v2h-4zm13 3h3v2h-3zm12-5h4v2h-4z"/>
  <path fill="#5e9c7d" d="M0 4h4V1h61v3h5v4H58v2H46V8H31v3h-8V8H0z"/>
  <path fill="#bfe18e" d="M2 4h5V2h56v2h5v2H50V5H35v2H14V6H2z"/>
  <path fill="#ff92b7" stroke="#af5375" stroke-width=".65" d="M6 0h2v-2h2v2h2v2h-2v2H8V2H6zm51-1h2v-2h2v2h2v2h-2v2h-2V1h-2z"/>
  <path fill="#fff6a5" d="M8 0h2v2H8zm51-1h2v2h-2z"/>`)
 const stars=[[13,94],[145,130],[130,70],[25,142]].map(([x,y],i)=>group(x,y,i%2?.8:1,
  `<path d="M-2 -8h4v6h6v4H2v6h-4V2h-6v-4h6z" fill="#efac53" style="animation:glow 3s -${i*.67}s infinite"/>`)).join('')
 return group(m?87:562,m?237:37,m?1.15:0.97,`
  ${stars}${group(17,164,1.5,petal)}${group(139,99,1.3,petal)}
  ${meadow}
  <image x="10" y="${top}" width="140" height="${height*scale}" preserveAspectRatio="xMidYMax meet" style="image-rendering:pixelated" href="data:image/png;base64,${png}"/>
  <g transform="translate(169 0)">
   ${txt(0,100,35,name,'class="ink" font-weight="bold"')}
   <rect x="86" y="69" width="102" height="38" rx="11" fill="#fbdcec" stroke="#eb94b7" stroke-width="1.5"/>
   ${txt(137,96,22,'Lv.'+level,'text-anchor="middle" font-weight="700" style="fill:#88385e"')}
   <path d="M0 126h185" class="line" stroke-width="2" stroke-dasharray="4 5"/>
   ${group(0,147,1.15,pin)}${txt(43,171,27,world,'font-weight="500"')}
   ${group(0,197,1.15,crest)}${txt(43,221,27,guild,'font-weight="500"')}
  </g>`)
}
function note(m){
 const w=m?600:960,h=m?532:336
 const first=m?138:139, gap=m?48:51
 const head=m?401:388
 const stickers=[leaf,tea,pad,bug]
 out(m?'note-small':'note',w,h,noteAlt,`
 <rect x="8" y="31" width="${w-14}" height="${h-36}" rx="21" fill="#f998bd" opacity=".38"/>
 <rect x="4" y="23" width="${w-12}" height="${h-36}" rx="19" class="paper" stroke-width="2"/>
 ${copy.lines.map((line,i)=>`<path class="line" stroke-width="1.6" stroke-dasharray="3 5" d="M25 ${first+12+gap*i}h${m?w-55:540}"/>`).join('')}
 ${tape(4,34,-17,false)}${tape(w-111,1,17,true)}
 ${pixel(copy.greeting,60,57,head)}${group(head+81,54,3.6,heart)}
 ${copy.lines.map((line,i)=>group(38,first-24+i*gap,1.19,stickers[i]??heart)+noteLine(line,first+1+i*gap,m?27:25)).join('\n')}
 ${characterCard(m)}`)
}
function statusBadge(){
 const sleep=[0,1,2].map(i=>txt(12+i*10,31-i*6,15+i*2,'z',`font-weight="bold" style="fill:#795395;animation:glow 2.8s -${2.8-i*.4}s infinite"`)).join('')
 return group(222,31,1,`<rect x="0" y="2" width="162" height="43" rx="11" fill="#c299ce"/>
 <rect width="162" height="41" rx="10" fill="#f5e5ff" stroke="#d5aadf" stroke-width="1.5"/>
 ${sleep}${txt(54,29,23,copy.status,'font-weight="bold" style="fill:#724782"')}`)
}
function project(m){
 const h=m?252:248,w=m?614:960
 out(m?'maple-small':'maple',w,h,projectAlt,`
 <style>.card{fill:#fffafd;stroke:#e6c9da}.link{fill:#3368af}
 @media(prefers-color-scheme:dark){.card{fill:#202139;stroke:#715378}.link{fill:#a9cdff}}</style>
 <rect class="card" x="2" y="14" width="${w-4}" height="${h-36}" rx="16" stroke-width="2"/>
 ${group(33,41,1.32,leaf)}${txt(82,68,37,'msbao','class="link" font-weight="bold"')}
 ${statusBadge()}
 ${txt(34,111,m?26:24,copy.project[0])}
 ${txt(34,149,m?25:24,copy.project[1])}
 <circle cx="44" cy="${h-49}" r="8" fill="#3178c6"/>${txt(63,h-42,m?22:19,'TypeScript')}
 ${m?'':txt(212,h-42,19,'·    Koishi')}
 <g class="bob">${art('tree',...(m?[447,4,155,109]:[598,4,333,234]))}</g>`)
}
// Each path is a short continuous route across the public contribution grid.
function calendar(){
 const day=86400000
 const offset=new Date(chart.start).getUTCDay()
 const count=(Date.parse(chart.end)-Date.parse(chart.start))/day+1
 const values=Array.from({length:count},(_,i)=>chart.days[new Date(Date.parse(chart.start)+i*day).toISOString().slice(0,10)]||0)
 const sum=values.reduce((a,b)=>a+b,0)
 const cols=Math.ceil((count+offset)/7)
 const cell=i=>[18*Math.floor((i+offset)/7)+9,18*((i+offset)%7)+9]
 const blocks=values.map((v,i)=>{
  let [a,b]=cell(i)
  return `<rect x="${a-7.5}" y="${b-7.5}" width="15" height="15" rx="3" ${v?'fill="'+(v>=10?'#de4283':v>=4?'#fa7bae':v>1?'#ad8ce6':'#7bb7f4')+'"':'class="tile"'}/>`
 }).join('')
 let points=[[-18,9]],row=9
 for(let i=0;i<count;i++)if(values[i]){
  let [x,y]=cell(i),lastX=points.at(-1)[0]
  while(x-lastX>100){
   lastX+=72
   row=row<60?99:27
   points.push([lastX-18,points.at(-1)[1]],[lastX-18,row])
  }
  points.push([x,points.at(-1)[1]],[x,y])
 }
 points.push([cols*18+16,points.at(-1)[1]])
 const route='M'+points.map(p=>p.join(' ')).join('L')
 const trail=Array.from({length:12},(_,i)=>`<g><rect x="-7" y="-7" width="14" height="14" rx="5" fill="${i%2?'#ff94be':'#f976ad'}"/>${i===11?'<rect x="-10" y="-10" width="20" height="20" rx="7" fill="#ff80b4" stroke="#ab3d74" stroke-width="2"/><path stroke="#542947" stroke-width="4" d="M3 -6v4m0 4v4"/><path stroke="#cf396d" stroke-width="2" fill="none" d="M10 0h7l4 -3m-4 3 4 3"/>':''}
 <animateMotion path="${route}" begin="-${9+i*.148}s" dur="21s" repeatCount="indefinite" rotate="auto"/></g>`).join('')
 const title=`${chart.start} – ${chart.end} · ${sum} contributions`
 out('garden',cols*18,130,title,`<style>.tile{fill:#edf0f6}@media(prefers-color-scheme:dark){.tile{fill:#292f47}}@media(prefers-reduced-motion:reduce){.snake{display:none}}</style>
 ${blocks}<g class="snake">${trail}</g>`)
 return title
}
function footer(){
 const corner='<path fill="#ffd5eb" d="M0 18h32v8h13v10h22v10h27V36h30v12h24v14h39v9h39v9H0z"/><path fill="#f5a5c7" d="M0 48h25v-8h15v20h37v8h30v-9h30v14h40v7H0z"/>'+group(55,13,1,petal)+group(154,31,1.2,petal)
 out('footer',960,80,copy.signature,corner+'<g transform="translate(960) scale(-1 1)">'+corner+'</g>'+txt(465,51,24,copy.signature,'class="ink" font-weight="bold" text-anchor="middle"')+group(670,30,2.5,heart))
}
const tools=[
 ['TypeScript','#dceeff','<rect fill="#2673c6" width="24" height="24" rx="3"/>'+txt(4,20,14,'TS','style="fill:white;font-weight:800"')],
 ['Node.js','#e5f5dc','<path fill="none" stroke="#4e903d" stroke-width="2" d="M12 1 22 6V18L12 23 2 18V6Z"/>'+txt(5,16,11,'JS','style="fill:#438135;font-weight:bold"')],
 ['Koishi','#f1e6ff','<path fill="#9558da" d="M3 3Q7 5 9 7H15L21 3V10Q29 24 12 24Q-4 24 3 10Z"/><ellipse cx="12" cy="16" rx="8" ry="5" fill="#fff"/><path stroke="#985fcf" stroke-width="2" d="M9 14v3M15 14v3"/>'],
 ['Docker','#dbf3ff','<path fill="#1888d1" d="M1 12h17v-1l1-5 2 3h4l-4 4q-7 15-20 3zM2 8h3v3H2zm4 0h3v3H6zm4 0h3v3h-3zm4 0h3v3h-3zM6 4h3v3H6zm4 0h3v3h-3zm0-4h3v3h-3z"/>'],
 ['Git','#ffe9e4','<rect x="3.5" y="3.5" width="17" height="17" rx="2" fill="#f45937" transform="rotate(45 12 12)"/><path d="M7 4L17 14M11 8V17" stroke="white" stroke-width="2"/><g fill="white"><circle cx="11" cy="8" r="2"/><circle cx="17" cy="14" r="2"/><circle cx="11" cy="17" r="2"/></g>'],
 ['VS Code','#e3ebff','<path fill="#358ada" d="M1 6l3-2 14 11V0l5 3v18l-5 3L1 9zm0 12v-3L18 0v7L4 20z"/>']
]
for(const [label,bg,icon] of tools){
 const w=56+label.length*9.2
 out(label.toLowerCase().replaceAll(/[ .]/g,''),w,42,label,`<rect width="100%" height="42" rx="8" fill="${bg}"/>${group(10,9,1,icon)}${txt(41,27,16,label,'style="fill:#302537;font-weight:bold"')}`)
}
for(const m of [false,true]){banner(m);note(m);project(m)}
footer()
const caption=calendar()
const pic=(id,title)=>`<picture>
  <source media="(max-width: 700px)" srcset="./assets/${id}-small.svg">
  <img src="./assets/${id}.svg" width="100%" alt="${esc(title)}">
</picture>`
const badge=t=>`<img src="./assets/${t.toLowerCase().replaceAll(/[ .]/g,'')}.svg" height="36" alt="${t}">`
writeFileSync('README.md',`<!-- 编辑 profile.json 或替换 art/character.png 后，GitHub Actions 会在同一分支自动生成本文件和 SVG。详见 EDITING.md。 -->
${pic('room','MilkteaDoll · '+copy.banner[0])}

${pic('note',noteAlt)}

## 🎮 Tech Stack

${tools.map(([t])=>badge(t)).join(' ')}

## 🍁 Featured Project

<a href="https://github.com/MilkteaDoll/msbao">
${pic('maple',projectAlt)}
</a>

## 🌸 Contributions

<img src="./assets/garden.svg" width="100%" alt="${caption}">

<sub>${caption}</sub>

<details>
<summary>🐾 访客足迹 · Visitors</summary>

<img src="https://count.getloli.com/@MilkteaDoll?name=MilkteaDoll&amp;theme=booru-touhoulat&amp;padding=7&amp;offset=0&amp;align=center&amp;scale=1&amp;pixelated=1&amp;darkmode=0" alt="访客计数">

</details>

<img src="./assets/footer.svg" width="100%" alt="${esc(copy.signature)} ♡">
`)
