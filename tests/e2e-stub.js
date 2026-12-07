// E2E da lógica real de app.js com um DOM mínimo (sem navegador).
// Rode: node tests/e2e-stub.js
const fs=require('fs'), vm=require('vm'), assert=require('assert');
class El{
  constructor(){ this.innerHTML=''; this.textContent=''; this.value=''; this.style={}; this.dataset={}; this.classList={add(){},remove(){}}; }
  getContext(){ return new Proxy({}, {get:()=>()=>{}}); }
  click(){}
}
const cache={};
const store=new Map(), sess=new Map();
const sandbox={
  console, setInterval, clearInterval, setTimeout,
  window:{}, document:{
    querySelector:s=>(cache[s] ||= new El()),
    querySelectorAll:()=>[],
    createElement:()=>new El(),
    documentElement:new El(),
  },
  localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
  sessionStorage:{getItem:k=>sess.has(k)?sess.get(k):null,setItem:(k,v)=>sess.set(k,v),removeItem:k=>sess.delete(k)},
  navigator:{}, location:{reload(){}},
  prompt:()=>promptQueue.shift(), alert:m=>{ alerts.push(m); },
  URL:{createObjectURL:()=>'blob:x'},
  Blob:function(){},
};
sandbox.window=sandbox; sandbox.globalThis=sandbox;
let promptQueue=[], alerts=[];
vm.createContext(sandbox);
const load=f=>vm.runInContext(fs.readFileSync(__dirname+'/'+f,'utf8'), sandbox);
load('../config.js'); load('../data.js'); load('../app.js');
const S=sandbox;
const el=sel=>sandbox.document.querySelector(sel);
const view=()=>cache['#view'].innerHTML;
const db=()=>JSON.parse(store.get('fitrpg-public-v1'));

// 1. Login Mah
el('#email').value='mah@fitrpg.teste'; el('#password').value='fitrpg-mah-2026';
S.login();
assert(view().includes('Mah'), 'home mostra Mah após login');
assert(view().includes('Capítulo 1'), 'capítulo começa no 1');
console.log('ok - login Mah, capítulo 1, perfil limpo');

// 2. Missão: 3 séries de supino (10 reps, 20 kg) -> XP 50+3*20+25=135, dano 100
function doMission(){
  S.startMission(0);
  promptQueue=['10','20','10','20','10','20'];
  S.addSet(0,'forca'); S.addSet(0,'forca'); S.addSet(0,'forca');
  S.closeModal(); S.finishMission();
}
doMission();
let mah=db().users['mah@fitrpg.teste'];
assert(mah.totalXp===135, 'XP após 1ª missão = 135, foi '+mah.totalXp);
assert(mah.bossHp===200, 'boss 300 -> 200 HP após 1 missão (dano HP/3=100)');
assert(mah.workouts.length===1, '1 missão no histórico');
console.log('ok - missão 1: +135 XP, boss 300->200 HP');

// 3. Mais 2 missões -> boss derrotado, capítulo 2, loot e registro
doMission(); doMission();
mah=db().users['mah@fitrpg.teste'];
assert(mah.bossDefeats.length===1, 'boss derrotado registrado');
assert(mah.chapter===2, 'capítulo avançou para 2, foi '+mah.chapter);
assert(mah.bossId==='brutus', 'próximo boss é Brutus, foi '+mah.bossId);
assert(mah.bossHp===390, 'HP do Brutus = 390');
assert(mah.loot.some(l=>l.name==='Coração da Névoa'), 'loot assinatura da Desmotivação ganho');
console.log('ok - 3 missões derrotam o boss, capítulo 2, loot Coração da Névoa');

// 4. Login Ramiro (outra sessão) — perfil próprio, capítulo 1 intacto
el('#email').value='ramiro@fitrpg.teste'; el('#password').value='fitrpg-ramiro-2026';
S.login();
assert(view().includes('Ramiro Jr'), 'home mostra Ramiro Jr');
let ram=db().users['ramiro@fitrpg.teste'];
assert(ram.chapter===1 && ram.totalXp===0, 'perfil do Ramiro limpo e separado');
assert(db().users['mah@fitrpg.teste'].chapter===2, 'progresso da Mah intacto após atividade do Ramiro');
console.log('ok - Ramiro: perfil próprio capítulo 1; Mah intacta no capítulo 2');

// 5. Treino conjunto Mah+Ramiro
S.go('social');
cache['#jointFriend']={value:'mah@fitrpg.teste'}; cache['#jointRoutine']={value:'Push — Dia 1'};
S.createJoint();
let joint=db().joint;
assert(joint.length===1 && joint[0].guest==='mah@fitrpg.teste', 'treino conjunto criado entre Ramiro e Mah');
promptQueue=['12'];
S.logJointSet(joint[0].id, 'supino-reto');
assert(db().joint[0].sets['ramiro@fitrpg.teste'].length===1, 'série individual do Ramiro registrada no treino conjunto');
console.log('ok - treino conjunto criado, série individual registrada');

// 6. Amizade mútua já semeada
assert(db().friendships['mah@fitrpg.teste'].includes('ramiro@fitrpg.teste'), 'Mah vê Ramiro como amigo');
console.log('ok - amizade Mah <-> Ramiro Jr semeada');
console.log('\nE2E passou: login, missão, dano ao boss, capítulo, loot, perfis separados e treino conjunto.');
process.exit(0);
