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
load('../config.js'); load('../data.js'); load('../guide.js'); load('../avatar.js'); load('../app.js');
const S=sandbox;
const el=sel=>sandbox.document.querySelector(sel);
const view=()=>cache['#view'].innerHTML;
const db=()=>JSON.parse(store.get('fitrpg-public-v1'));

// 1. Login Mah
el('#email').value='mah@fitrpg.teste'; el('#password').value='fitrpg-mah-2026';
S.login();
assert(view().includes('Mah'), 'home mostra Mah após login');
assert(view().includes('Capítulo 1'), 'capítulo começa no 1');
assert(view().includes('assets/boss-desmotivacao.webp'), 'home mostra a arte real do boss (não emoji)');
assert(view().includes('<svg'), 'home mostra o avatar pixel (SVG 56x76)');
assert(view().includes('Primeiro golpe da semana'), 'home mostra as 4 missões da semana do protótipo');
assert(view().includes('Missões feitas'), 'home tem a grade de 4 estatísticas');
S.missionPopup();
assert(cache['#modalRoot'].innerHTML.includes('Dia 1 — Alicerce'), 'pop-up de missão lista as rotinas da Mah');
S.closeModal();
console.log('ok - login Mah, capítulo 1, perfil limpo');

// 2. Missão: 3 séries de puxada (10 reps, 20 kg)
// Fórmula do servidor: base 50 + 3×(10+10) + 3 recordes×25 (peso/reps/volume) = 185 XP; moedas 20+3×2+3×10=56; dano 100
function doMission(){
  S.startMission(0);
  promptQueue=['10','20','10','20','10','20'];
  S.addSet(0,'forca'); S.addSet(0,'forca'); S.addSet(0,'forca');
  S.closeModal(); S.finishMission();
}
doMission();
let mah=db().users['mah@fitrpg.teste'];
assert(mah.totalXp===185, 'XP após 1ª missão = 185 (50 + 60 séries + 75 recordes), foi '+mah.totalXp);
assert(mah.coins===56, 'moedas após 1ª missão = 56 (20 + 6 + 30), foram '+mah.coins);
assert(mah.bossHp===200, 'boss 300 -> 200 HP após 1 missão (dano HP/3=100)');
assert(mah.workouts.length===1, '1 missão no histórico');
console.log('ok - missão 1: +185 XP, +56 moedas, boss 300->200 HP');

// 3. Mais 2 missões -> boss derrotado, capítulo 2, loot e registro
doMission(); doMission();
mah=db().users['mah@fitrpg.teste'];
assert(mah.bossDefeats.length===1, 'boss derrotado registrado');
assert(mah.chapter===2, 'capítulo avançou para 2, foi '+mah.chapter);
assert(mah.bossId==='legday', 'próximo boss é Brutus, o Terror do Leg Day (legday), foi '+mah.bossId);
assert(mah.bossHp===330, 'HP do Brutus = 330');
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
cache['#jointFriend']={value:'mah@fitrpg.teste'}; cache['#jointRoutine']={value:'Push'};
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

// 7. Painel: menu + PRO com preços certos; Avatar: troca de cabelo muda o sprite
S.goPanel('pro');
assert(view().includes('R$ 12,90') && view().includes('R$ 99,90') && view().includes('R$ 429,90'), 'PRO mostra R$ 12,90 / R$ 99,90 / R$ 429,90');
assert(!view().includes('R$ 29,90') && !view().includes('R$ 89,90'), 'sem preços errados R$ 29,90 / R$ 89,90');
S.goPanel('menu');
assert(view().includes('Painel da guilda') && view().includes('Crônica da jornada'), 'Painel tem menu com 7 tiles');
S.go('avatar');
assert(view().includes('55 estilos de cabelo'), 'avatar anuncia 55 estilos de cabelo');
console.log('ok - Painel PRO com preços certos; Avatar com 55 estilos');
console.log('\nE2E passou: login, missão, dano ao boss, capítulo, loot, perfis separados e treino conjunto.');
process.exit(0);
