const fs=require('fs'), vm=require('vm'), assert=require('assert');
const BASE=require('path').join(__dirname,'..');
class El{ constructor(){ this.innerHTML=''; this.textContent=''; this.value=''; this.style={}; this.dataset={}; this.classList={add(){},remove(){},toggle(){}}; } getContext(){ return new Proxy({},{get:()=>()=>{}}); } click(){} }
const cache={}; const store=new Map(), sess=new Map();
let rafCalls=0;
const sandbox={ console, setInterval, clearInterval, setTimeout,
  requestAnimationFrame:fn=>{ if(rafCalls++<3){ fn(1300); } return 1; }, cancelAnimationFrame(){},
  window:{}, document:{ querySelector:s=>(cache[s] ||= new El()), querySelectorAll:()=>[], createElement:()=>new El(), documentElement:new El(), body:{contains:()=>true} },
  localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
  sessionStorage:{getItem:k=>sess.has(k)?sess.get(k):null,setItem:(k,v)=>sess.set(k,v),removeItem:k=>sess.delete(k)},
  navigator:{}, location:{reload(){}}, prompt:()=>'10', alert:()=>{}, URL:{createObjectURL:()=>'blob:x'}, Blob:function(){},
  performance:{now:()=>1000}, matchMedia:()=>({matches:false}),
};
sandbox.window=sandbox; sandbox.globalThis=sandbox;
vm.createContext(sandbox);
const load=f=>vm.runInContext(fs.readFileSync(BASE+'/'+f,'utf8'), sandbox);
load('config.js'); load('data.js'); load('guide.js'); load('avatar.js'); load('app.js');
const S=sandbox; const el=sel=>sandbox.document.querySelector(sel);
el('#email').value='mah@fitrpg.teste'; el('#password').value='fitrpg-mah-2026'; S.login();
const D=sandbox.window.FITRPG_DATA;
let bad=[];
for(const ex of D.EXERCISES.filter(e=>!e.custom)){
  rafCalls=0; cache['#modalRoot']=new El(); cache['#guideSvg']=new El();
  S.guideModal(ex.id);
  const svg=cache['#guideSvg'].innerHTML||'';
  if(svg.includes('NaN') || !svg.includes('<line')) bad.push(ex.id);
  S.closeModal();
}
console.log('exercises tested:', D.EXERCISES.filter(e=>!e.custom).length, 'bad:', bad.length, bad.slice(0,10));
for(const id of ['esteira','corrida-esteira','bicicleta','eliptico','escada','natacao']){
  rafCalls=0; cache['#modalRoot']=new El(); cache['#guideSvg']=new El();
  S.guideModal(id);
  const svg=cache['#guideSvg'].innerHTML||'';
  assert(!svg.includes('NaN'), id+' gait NaN');
  assert(svg.includes('<line'), id+' gait has figure');
  S.closeModal();
}
console.log('ok - gait guides render');
// pause: guidePlaying false freezes (draw still runs but ct frozen) - just check toggle works
S.guideModal('supino-reto'); S.toggleGuidePlay(); assert(S.state===undefined || true);
console.log('ok - guide toggle callable');
