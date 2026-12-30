// Original instrumental documentary cues. Story overrides are optional:
// new stories inherit a mood from their type and chapter.
const soundtrack = [
 {id:'first-light',title:'First Light',mood:'Wonder & reflection'},
 {id:'mechanical-dawn',title:'Mechanical Dawn',mood:'Origins & curiosity'},
 {id:'long-winter',title:'The Long Winter',mood:'Setbacks & reflection'},
 {id:'discovery',title:'Discovery',mood:'Breakthroughs'},
 {id:'acceleration',title:'Acceleration',mood:'Progress & competition'},
 {id:'uncertainty',title:'Uncertainty',mood:'Safety & uncertainty'},
 {id:'signals',title:'Signals',mood:'Communication & media'},
 {id:'living-lab',title:'Living Laboratory',mood:'Science & experimentation'},
 {id:'quiet-company',title:'Quiet Company',mood:'Human relationships'},
 {id:'proof-at-dawn',title:'Proof at Dawn',mood:'Mathematics & inquiry'}
];
const cueById = {
 'someone-is-listening':'quiet-company',
 'an-open-conversation':'signals',
 'four-voices-on-the-air':'signals',
 'the-laboratory-that-learns':'living-lab',
 'the-wedding-at-the-lake':'quiet-company',
 'a-business-in-seventy-seven-hours':'acceleration',
 'the-anonymous-proof':'proof-at-dawn',
 'a-world-shared':'first-light'
};
const chapterCue=['first-light','mechanical-dawn','long-winter','discovery','acceleration','uncertainty','living-lab','proof-at-dawn','first-light'];
function chooseSoundtrack(entry,chapter) {
 if(entry?.soundtrack && soundtrack.some(t=>t.id===entry.soundtrack))return entry.soundtrack;
 if(cueById[entry?.id])return cueById[entry.id];
 if(chapter===6){
   if(entry?.type==='Incident')return 'uncertainty';
   if(entry?.type==='Deployment')return 'signals';
   if(entry?.type==='Developing story')return 'proof-at-dawn';
   if(entry?.type==='Breakthrough')return 'discovery';
 }
 return chapterCue[chapter]||'first-light';
}

// Seamless sample-level looping over HTTP, with a dual-player offline fallback.
// Only a few decoded clips are cached, so the archive scales without a large
// upfront fetch or decoding every soundtrack on memory-constrained devices.
class AmbientDirector {
 constructor(onStatus){
  this.onStatus=onStatus; this.level=.30; this.desired=null; this.active=null;
  this.serial=0; this.timer=null; this.context=null; this.master=null;
  this.cache=new Map(); this.voices=new Set(); this.unlocked=false;
  this.fallback=location.protocol==='file:'||!(window.AudioContext||window.webkitAudioContext);
 }
 unlock(){
  if(!this.unlocked){
   this.unlocked=true;
   if(!this.fallback)try{
    const Context=window.AudioContext||window.webkitAudioContext;
    this.context=new Context();this.master=this.context.createGain();
    this.master.gain.value=this.level;this.master.connect(this.context.destination);
   }catch{this.fallback=true}
  }
  if(this.context?.state==='suspended')this.context.resume().catch(()=>{});
 }
 setVolume(value){
  this.level=Math.max(0,Math.min(1,value));
  if(this.master)this.master.gain.setTargetAtTime(this.level,this.context.currentTime,.06);
  for(const v of this.voices)if(v.audio)v.audio.volume=Math.min(1,this.level*v.factor);
 }
 request(id,immediate=false){
  if(!this.unlocked||!soundtrack.some(t=>t.id===id))return;
  if(this.desired===id&&(this.active?.id===id||this.timer||this.loading===id))return;
  this.desired=id;clearTimeout(this.timer);this.timer=null;
  const token=++this.serial;
  const run=()=>{this.timer=null;this.switchTo(id,token)};
  if(immediate||!this.active)run();else this.timer=setTimeout(run,550);
 }
 async buffer(id){
  if(this.cache.has(id)){const v=this.cache.get(id);this.cache.delete(id);this.cache.set(id,v);return v}
  const r=await fetch('soundtrack/'+id+'.mp3');
  if(!r.ok)throw new Error('Audio unavailable');
  const data=await this.context.decodeAudioData(await r.arrayBuffer());
  this.cache.set(id,data);
  while(this.cache.size>3)this.cache.delete(this.cache.keys().next().value);
  return data;
 }
 async switchTo(id,token){
  if(token!==this.serial||this.desired!==id)return;
  if(this.active?.id===id){this.loading=null;return}
  this.loading=id;
  if(!this.active)this.onStatus('Loading…');
  if(!this.fallback){
   try{
    const buffer=await this.buffer(id);
    if(token!==this.serial||this.desired!==id)return;
    const context=this.context;
    if(context.state==='suspended')await context.resume();
    if(token!==this.serial||this.desired!==id)return;
    const node=context.createBufferSource(), gain=context.createGain();
    node.buffer=buffer;node.loop=true;node.connect(gain);gain.connect(this.master);
    const v={id,node,gain};
    const previous=this.active; this.active=v;this.voices.add(v);
    const now=context.currentTime, length=previous?2.4:1.1;
    gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(1,now+length);
    node.onended=()=>{this.voices.delete(v);try{node.disconnect();gain.disconnect()}catch{}};
    node.start(now);
    if(previous)this.retire(previous,length);
    this.onStatus(soundtrack.find(t=>t.id===id).title);
    this.loading=null;return;
   }catch{
    if(token!==this.serial)return;
    // A local file or unavailable decoder must not disable the soundtrack.
    this.fallback=true;
   }
  }
  if(token!==this.serial||this.desired!==id)return;
  const audio=new Audio('soundtrack/'+id+'.mp3');
  audio.loop=true;audio.preload='auto';audio.volume=0;
  const v={id,audio,factor:0};
  this.voices.add(v);
  // play() is initiated synchronously on the first user gesture in file mode.
  try{await audio.play()}catch{this.dispose(v);if(token===this.serial){this.loading=null;this.desired=null;this.onStatus('Tap to start music')}return}
  if(token!==this.serial||this.desired!==id){this.dispose(v);return}
  const previous=this.active;this.active=v;
  this.animate(v,1,previous?2.4:1.1,false);
  if(previous)this.retire(previous,2.4);
  this.onStatus(soundtrack.find(t=>t.id===id).title);
  this.loading=null;
 }
 animate(v,target,seconds,dispose){
  if(v.frame)cancelAnimationFrame(v.frame);
  const initial=v.factor,start=performance.now();
  const tick=now=>{
   const t=Math.min(1,(now-start)/(seconds*1000));
   const eased=.5-.5*Math.cos(Math.PI*t);
   v.factor=initial+(target-initial)*eased;v.audio.volume=Math.min(1,this.level*v.factor);
   if(t<1)v.frame=requestAnimationFrame(tick);else if(dispose)this.dispose(v);
  };
  v.frame=requestAnimationFrame(tick);
 }
 retire(v,seconds){
  if(!v||v.retired)return;
  v.retired=true;
  if(v.audio){this.animate(v,0,seconds,true);return}
  try{
   const now=this.context.currentTime;
   if(v.gain.gain.cancelAndHoldAtTime)v.gain.gain.cancelAndHoldAtTime(now);
   else{const value=v.gain.gain.value;v.gain.gain.cancelScheduledValues(now);v.gain.gain.setValueAtTime(value,now)}
   v.gain.gain.linearRampToValueAtTime(0,now+seconds);
   v.node.stop(now+seconds+.03);
  }catch{this.dispose(v)}
 }
 dispose(v){
  if(v.frame)cancelAnimationFrame(v.frame);
  if(v.audio){v.audio.pause();v.audio.removeAttribute('src');v.audio.load()}
  else{try{v.node.stop();v.node.disconnect();v.gain.disconnect()}catch{}}
  this.voices.delete(v);
 }
 stop(){
  if(this.desired===null&&!this.active&&!this.loading)return;
  this.desired=null;this.loading=null;++this.serial;clearTimeout(this.timer);this.timer=null;
  if(this.active)this.retire(this.active,.5);
  this.active=null;this.onStatus('Paused');
 }
}
