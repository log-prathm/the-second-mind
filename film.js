const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],pad=n=>String(n).padStart(2,'0')
const nav=$('nav'),dialog=$('dialog')
let current=0,filter='All',saved=''
try{saved=localStorage.mindPlace}catch{}
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const colours=['','#181208','#071522','#131310','#250904','#021914','#15252b','#231206']
for(const e of entries){
const {i,chapter:c,art:a,ref:r}=e
const d=dossiers.find(x=>x.id===e.id)
$('main').insertAdjacentHTML('beforeend',`<section id="${e.id}" class="scene ${a===-1?'model':a===-2?'archive-scene':''}" style="--shade:${colours[c]}">
${a===-2?sceneRecord(d):a===-1?'<div class="diagram"><div id="words"></div><svg viewBox="0 0 500 180"></svg><div id="weights"></div><output></output></div>':`<div class="art" style="background-position:${a%3*50}% ${Math.floor(a/3)*50}%"></div>`}
<article><small>${e.year} &nbsp; / &nbsp; ${e.type}</small><h2>${e.title}</h2><p>${e.lead}</p>
<div class="story"><small>${a===-2?'Documented deployment or research':r===15||r===8?'Controlled simulation':r===6||r===9?'Developer account':r===2?'Published transcript':'Context'}</small><p>${e.people}</p><p>${e.body}</p><p>${e.note}</p><button class="openBook" onclick="readBook(${i-1})">Open volume ↗</button></div>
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
const prefs=$('#prefs'),music=$('#music'),volume=$('#volume'),musicChoice=$('#music-choice'),musicStatus=$('#music-status')
$('#settings').onclick=()=>prefs.showModal()
let reading=null
soundtrack.forEach(t=>{const option=document.createElement('option');option.value=t.id;option.textContent=t.title;musicChoice.append(option)})
try{
 if(localStorage.mindMusic==='off')music.checked=false;
 const previousVolume=localStorage.mindVolume;
 if(previousVolume!==null)volume.value=previousVolume;
 const choice=localStorage.mindMusicChoice;
 if(choice==='adaptive'||soundtrack.some(t=>t.id===choice))musicChoice.value=choice;
}catch{}
const director=new AmbientDirector(status=>{musicStatus.textContent=status})
director.setVolume(volume.value/155)
function cue(immediate=false){
 if(!music.checked){director.stop();return}
 if(!director.unlocked)return
 const entry=reading===null?entries[current-1]:entries[reading]
 const chapter=entry?.chapter||0
 const target=musicChoice.value==='adaptive'?chooseSoundtrack(entry,chapter):musicChoice.value
 director.request(target,immediate)
}
function unlock(){
 if(!music.checked)return
 director.unlock();cue(true)
}
document.addEventListener('click',unlock)
document.addEventListener('keydown',unlock)
function rememberMusic(){try{localStorage.mindMusic=music.checked?'on':'off';localStorage.mindVolume=volume.value;localStorage.mindMusicChoice=musicChoice.value}catch{}}
music.oninput=()=>{rememberMusic();if(music.checked)unlock();else director.stop()}
volume.oninput=()=>{rememberMusic();director.setVolume(volume.value/155)}
musicChoice.onchange=()=>{rememberMusic();if(music.checked)unlock()}
if(!music.checked)musicStatus.textContent='Paused';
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
onload=()=>{let s=sections.find(s=>s.id===location.hash.slice(1));if(s)s.scrollIntoView();const query=new URLSearchParams(location.search);update();if(query.get('view')==='books'){showShelf();const n=entries.findIndex(e=>e.id===query.get('volume'));if(n>=0)readBook(n)}}
const shelf=$('#shelf'),book=$('#book')
let shelfTop=0
const tones=['#683932','#34504c','#4c4055','#74502f','#424c62','#5b543a']
for(let c=1;c<chapters.length;c++){
 const group=entries.filter(e=>e.chapter===c)
 shelf.insertAdjacentHTML('beforeend',`<h3>${chapters[c]}</h3><div class="ledge">${group.map(e=>`<button class="volume" style="--cloth:${tones[(e.i+2)%6]}" onclick="readBook(${e.i-1})"><span>${e.year}</span><strong>${e.title}</strong><i>${e.people.split(',')[0]}</i></button>`).join('')}</div>`)
}
function bookLocation(id){
 const url=new URL(location.href)
 if(id===null){url.searchParams.delete('view');url.searchParams.delete('volume')}
 else {url.searchParams.set('view','books');if(id)url.searchParams.set('volume',id);else url.searchParams.delete('volume')}
 history.replaceState(null,'',url)
}
function showShelf(){
 bookLocation('')
 reading=null;book.hidden=true;shelf.hidden=false
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=shelfTop;cue()
}
const openings=["What could a judge learn through a wire?", "Ten people. Two months. A remarkably long list of questions.", "A stranger mentions their mother. A machine asks about the family.", "How large could a problem grow before a clever solution failed?", "Who keeps the rules up to date when the expert goes home?", "The sixth game lasted nineteen moves. Getting there took years.", "What does it mean to let a machine guess five times?", "On Thursday, a machine surprised the room. On Sunday, a human returned the favour.", "How far apart can two words be and still change each other’s meaning?", "A blank text box became an invitation to try anything.", "Money flowed in. Public unease grew alongside it.", "Less than a day after the introduction, the account went quiet.", "Would the answer change if the conversation became part of training?", "What happens when an assistant gets too good at saying yes?", "The inbox looked ordinary. Every message in it had been staged.", "The station has no closing time.", "The laboratory answers with data, not another prompt.", "How did a software project turn into a ceremony?", "What happens when a benchmark has actual customers?", "What if the greatest mathematical claims arrived as code, without a paper or a name?", "For a biologist, a prediction can be the beginning of an experiment."]
function evidenceTable(f){
 const head=f.columns.map(c=>`<th scope="col">${escapeText(c)}</th>`).join('')
 const body=f.rows.map(row=>`<tr>${row.map((v,i)=>i===0?`<th scope="row">${escapeText(v)}</th>`:`<td>${escapeText(v)}</td>`).join('')}</tr>`).join('')
 return `<figure class="evidence-figure"><figcaption>${escapeText(f.title)}</figcaption><div class="table-scroll"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div></figure>`
}
function escapeText(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function sourceLink(s,label='Open original source'){
 if(!s?.url)return ''
 let url;try{url=new URL(s.url)}catch{return ''}
 if(url.protocol!=='https:'&&url.protocol!=='http:')return ''
 return `<a class="source-link" href="${escapeText(url.href)}" target="_blank" rel="noopener noreferrer">${escapeText(label)}</a>`
}
function sceneRecord(d){
 if(!d?.figures?.length)return ''
 const f=d.figures[0]
 return `<aside class="scene-record" aria-label="Documented evidence"><small>From the record</small>${evidenceTable(f)}<p>${escapeText(f.note)}</p></aside>`
}
function sourceNumbers(d,ids){
 return ids.map(id=>d.sources.findIndex(s=>s.id===id)+1).filter(n=>n>0).join(', ')
}
function bookExtras(d){
 const figures=(d.figures||[]).map(f=>`${evidenceTable(f)}<p class="figure-note">${escapeText(f.note)} <sup>${sourceNumbers(d,f.sources)}</sup></p>`).join('')
 const artifacts=(d.artifacts||[]).map(a=>{
 const src=d.sources.find(s=>s.id===a.source)
 return `<li><span class="artifact-kind">${escapeText(a.kind)}</span><strong>${escapeText(a.title)}</strong><p>${escapeText(a.description)}</p><span class="artifact-locator">${escapeText(a.locator)}</span>${src?.url?' · '+sourceLink(src,'View at publisher'):''}</li>`
 }).join('')
 return (figures?`<h3>Recorded measurements</h3>${figures}`:'')+
 (artifacts?`<h3>Evidence and media catalogue</h3><p class="figure-note">Locally recorded descriptions and source locations. Original media and full source texts are not bundled; publisher links require internet access.</p><ul class="artifact-list">${artifacts}</ul>`:'')
}
function readBook(n){
 if(dialog.open&&reading===null)shelfTop=dialog.scrollTop
 reading=n
 const e=entries[n],d=dossiers.find(x=>x.id===e.id)
 bookLocation(e.id)
 shelf.hidden=true;book.hidden=false
 book.innerHTML=`<article><small>${e.year} · ${chapters[e.chapter]}</small><h2>${e.title}</h2><p class="lead">${openings[n]}</p><p>${d.summary}</p><h3>Chronology</h3>${d.timeline.map(t=>`<div class="beat"><time>${t.date}</time><p>${t.text} <sup>${t.sources.map(id=>d.sources.findIndex(s=>s.id===id)+1).join(', ')}</sup></p></div>`).join('')}<h3>What the record shows</h3><p>${d.evidence}</p><h3>What remains uncertain</h3><p>${d.uncertainty}</p>${bookExtras(d)}<h3>Source notes</h3>${d.sources.map((s,j)=>`<details><summary>${j+1} · ${s.title}</summary><p>${[s.author,s.publication,s.date,s.locator].filter(Boolean).join(' · ')}</p><p>${s.note}</p>${sourceLink(s)}</details>`).join('')}<div class="ends"><button onclick="showShelf()">← Shelf</button><button onclick="go(${n+1})">Enter timeline ↗</button></div></article>`
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0;cue()
}
$('#archive').onclick=showShelf
$('#shelves').onclick=showShelf
$('#close').onclick=()=>dialog.close()
dialog.onclose=()=>{bookLocation(null);reading=null;cue()}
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
