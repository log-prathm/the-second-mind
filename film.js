const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],pad=n=>String(n).padStart(2,'0')
const nav=$('nav'),dialog=$('dialog'),player=$('audio')
let current=0,enabled=false,track=null,filter='All',saved=''
try{saved=localStorage.mindPlace}catch{}
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const colours=['','#181208','#071522','#131310','#250904','#021914','#231206']
for(const e of entries){
const {i,chapter:c,art:a,ref:r}=e
$('main').insertAdjacentHTML('beforeend',`<section id="${e.id}" class="scene ${a<0?'model':''}" style="--shade:${colours[c]}">
${a<0?'<div class="diagram"><div id="words"></div><svg viewBox="0 0 500 180"></svg><div id="weights"></div><output></output></div>':`<div class="art" style="background-position:${a%3*50}% ${Math.floor(a/3)*50}%"></div>`}
<article><small>${e.year} &nbsp; / &nbsp; ${e.type}</small><h2>${e.title}</h2><p>${e.lead}</p>
<div class="story"><small>${r===15||r===8?'Controlled simulation':r===6||r===9?'Developer account':r===2?'Published transcript':'Context'}</small><p>${e.people}</p><p>${e.body}</p><p>${e.note}</p><a target="_blank" rel="noopener" href="${refs[r]}">Source · ${new URL(refs[r]).hostname.replace('www.','')} ↗</a>${r===11?'<a target="_blank" rel="noopener" href="'+refs[13]+'">Stanford AI Index ↗</a>':''}${c===6?'<p>Edition 01 · Illustrations generated for this documentary. Artwork is illustrative. Audio is supplied locally by the visitor.</p>':''}</div>
</article></section>`)
}
const sections=all('section'),ch=i=>entries[i-1]?.chapter||0
function go(i,smooth=false){
all('dialog[open]').forEach(d=>d.close())
history.pushState(null,'','#'+sections[i].id)
sections[i].scrollIntoView({behavior:smooth&&!reduce?'smooth':'instant'})
}
chapters.forEach((title,c)=>{let b=document.createElement('button');b.setAttribute('aria-label',title);b.onclick=()=>go(sections.findIndex((_,i)=>ch(i)===c));nav.append(b)})
$('#home').onclick=()=>go(0)
$('#begin').onclick=()=>go(1,true)
const last=sections.findIndex(s=>s.id===saved)
if(last>0){$('#again').hidden=false;$('#again').onclick=()=>go(last)}
const prefs=$('#prefs'),music=$('#music'),songs=$('#songs'),volume=$('#volume')
$('#settings').onclick=()=>prefs.showModal()
try{
let options=JSON.parse(localStorage.mindAudio)
music.checked=options.music;songs.checked=options.songs;volume.value=options.volume
}catch{}
const tracks={bed:null,hero:null,world:null}
let bedTime=0,finished=-1,fade,delay
function level(){return volume.value/100*(track==='bed'?.65:1)}
function play(){
if(!track||!tracks[track])return
player.volume=level()
player.play().catch(e=>{if(e.name==='NotAllowedError')enabled=false})
}
function switchTo(next){
if(track==='bed')bedTime=player.currentTime
player.pause()
track=next
player.loop=next==='bed'
if(!next||!tracks[next]){player.removeAttribute('src');player.load();return}
player.src=tracks[next]
player.currentTime=next==='bed'?bedTime:0
play()
}
function cue(immediate=false){
clearInterval(fade);clearTimeout(delay)
if(!enabled||!music.checked){player.pause();return}
let c=ch(current),next=songs.checked&&finished!==c?({4:'hero',6:'world'}[c]||'bed'):'bed'
if(!tracks[next])next=tracks.bed?'bed':null
if(next===track){play();return}
if(immediate||player.paused){switchTo(next);return}
delay=setTimeout(()=>{
const initial=player.volume
let n=0
fade=setInterval(()=>{
player.volume=initial*Math.max(0,1-++n/12)
if(n>=12){clearInterval(fade);switchTo(next)}
},30)
},180)
}
player.onended=()=>{finished=ch(current);cue(true)}
function unlock(){
if(!enabled&&music.checked){enabled=true;cue(true)}
}
document.addEventListener('click',unlock)
document.addEventListener('touchend',unlock,{passive:true})
document.addEventListener('keydown',unlock)
for(const el of [music,songs,volume])el.oninput=()=>{
try{localStorage.mindAudio=JSON.stringify({music:music.checked,songs:songs.checked,volume:volume.value})}catch{}
enabled=music.checked;cue(true)
}
for(const field of all('input[data-track]'))field.onchange=()=>{
  const kind=field.dataset.track,file=field.files[0]
  if(!file)return
  clearInterval(fade);clearTimeout(delay)
  if(track===kind){player.pause();track=null}
  if(tracks[kind])URL.revokeObjectURL(tracks[kind])
  tracks[kind]=URL.createObjectURL(file)
  if(kind==='bed')bedTime=0
  enabled=music.checked
  cue(true)
}
let prev=-1
function update(){
let i=sections.reduce((k,s,j)=>s.getBoundingClientRect().top<=innerHeight*.45?j:k,0)
let progress=i===0?Math.min(1,scrollY/sections[0].offsetHeight):Math.max(0,Math.min(1,(innerHeight*.45-sections[i].getBoundingClientRect().top)/sections[i].offsetHeight))
let start=sections.findIndex((_,j)=>ch(j)===ch(i)),size=sections.filter((_,j)=>ch(j)===ch(i)).length
nav.style.setProperty('--position',100*(ch(i)+(i-start+progress)/size)/chapters.length+'%')
if(prev===i)return
if(ch(current)!==ch(i))finished=-1
document.body.style.setProperty('--tint',colours[ch(i)]||'#030303')
prev=current=i
sections.forEach((s,j)=>s.classList.toggle('current',i===j))
let b=nav.children[ch(i)]
for(let a of nav.children)a.classList.toggle('active',a===b)
b.setAttribute('aria-current','step');for(let a of nav.children)if(a!==b)a.removeAttribute('aria-current')
if(i)try{localStorage.mindPlace=sections[i].id}catch{}
if((i||location.hash)&&location.hash!=='#'+sections[i].id)history.replaceState(null,'','#'+sections[i].id)
cue()
}
onscroll=update
onresize=update
onload=()=>{let s=sections.find(s=>s.id===location.hash.slice(1));if(s)s.scrollIntoView();update()}
const input=$('input'),results=$('#results')
function search(){
let matches=entries.filter(e=>(filter==='All'||e.type===filter)&&[e.title,e.people,e.year,e.type,e.lead,e.body,e.note,chapters[e.chapter]].join(' ').toLowerCase().includes(input.value.trim().toLowerCase()))
results.innerHTML=matches.length?'':'No matching records. Try a different name or year.'
for(const e of matches){let b=document.createElement('button');b.innerHTML=`<span class="num">${e.year}<br>${chapters[e.chapter]}</span>${e.title}<i>${e.people}</i>`;b.onclick=()=>go(e.i);results.append(b)}
}
for(let f of ['All','Incident','History','Breakthrough','Society']){
let b=document.createElement('button');b.textContent=f;b.onclick=()=>{filter=f;all('#filters button').forEach(x=>x.classList.toggle('sel',x===b));search()};$('#filters').append(b)}
$('#filters button').click()
input.oninput=search
$('#archive').onclick=()=>{dialog.showModal();input.focus()}
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)dialog.close()}
let words='The cat drank its milk'.split(' ')
function draw(k){
let weights=[[50,30,10,5,5],[20,35,25,10,10],[5,30,25,10,30],[3,60,7,15,15],[5,10,35,20,30]][k]
$('.diagram svg').innerHTML=weights.map((w,j)=>`<path d="M${50+k*100} 5 Q${50+k*100} 100 ${50+j*100} 175" stroke="#ff824e" fill="none" opacity="${.3+w/90}" stroke-width="${w/4}"/>`).join('')
$('#weights').innerHTML=weights.map(w=>'<span style="display:inline-block;width:20%">'+w+'%</span>').join('')
all('#words button').forEach((b,j)=>b.classList.toggle('sel',j===k))
$('output').textContent='Illustrative attention weights for “'+words[k]+'”'
}
words.forEach((w,k)=>{let b=document.createElement('button');b.textContent=w;b.onclick=()=>draw(k);$('#words').append(b)})
draw(3)
