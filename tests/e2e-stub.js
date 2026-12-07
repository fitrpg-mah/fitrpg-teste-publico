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

// 1. Login Mah — conta de teste totalmente desbloqueada (TEST-ONLY)
el('#email').value='mah@fitrpg.teste'; el('#password').value='fitrpg-mah-2026';
S.login();
assert(view().includes('Mah'), 'home mostra Mah após login');
assert(view().includes('Capítulo 1'), 'capítulo começa no 1');
assert(view().includes('assets/boss-desmotivacao.webp'), 'home mostra a arte real do boss (não emoji)');
assert(view().includes('<svg'), 'home mostra o avatar pixel (SVG 56x76)');
assert(view().includes('Primeiro golpe da semana'), 'home mostra as 4 missões da semana do protótipo');
assert(view().includes('Missões feitas'), 'home tem a grade de 4 estatísticas');
let mah0=db().users['mah@fitrpg.teste'];
assert(mah0.level===20 && mah0.totalXp===8282, 'TEST-ONLY: Mah nível 20 com 8282 XP');
assert(mah0.coins===5000 && mah0.plan==='pro_lifetime' && mah0.proTest===true, 'TEST-ONLY: Mah com 5000 moedas e PRO vitalício');
assert(mah0.avatar.owned.length===321, 'TEST-ONLY: Mah com os 321 equipamentos, foram '+mah0.avatar.owned.length);
assert(mah0.achievements.length===13, 'TEST-ONLY: Mah com as 13 conquistas lendárias');
S.missionPopup();
assert(cache['#modalRoot'].innerHTML.includes('Dia 1 — Alicerce'), 'pop-up de missão lista as rotinas da Mah');
S.closeModal();
console.log('ok - login Mah, capítulo 1, conta de teste desbloqueada (nv 20, 8282 XP, 5000 moedas, 321 itens)');

// 1b. Busca de exercício escondida até buscar; cabeçalho com SVG (sem emoji)
S.go('treino');
S.searchEx('');
assert(el('#exList').innerHTML.includes('Digite para buscar'), 'busca vazia mostra só a dica, sem linhas');
assert(!el('#exList').innerHTML.includes('Supino reto'), 'busca vazia não lista exercícios');
S.searchEx('supino');
assert(el('#exList').innerHTML.includes('Supino reto'), 'digitando "supino" revela os resultados');
S.searchEx('');
assert(el('#backpackBtn').innerHTML.includes('<svg') && el('#backpackBtn').innerHTML.includes('Mochila'), 'botão da mochila usa SVG + "Mochila"');
assert(!el('#backpackBtn').innerHTML.includes('🎒'), 'sem emoji de mochila no cabeçalho');
console.log('ok - busca escondida até digitar; botão da mochila com SVG');

// 2. Missão: 3 séries de puxada (10 reps, 80 kg da rotina) marcadas como feitas
// Fórmula do servidor: base 50 + 3×(10+10) + 3 recordes×25 (peso/reps/volume) = 185 XP; moedas 20+3×2+3×10=56; dano 100
function doMission(){
  S.startMission(0);
  S.addSet(0); S.addSet(0); S.addSet(0);
  assert(view().includes('setRow'), 'missão mostra linhas de série com campos');
  assert(view().includes('Descanso') && view().includes('padrão 1:30'), 'missão tem o botão fino "Descanso · padrão 1:30"');
  assert(view().includes('Concluir missão') && view().includes('Descartar treino'), 'missão tem Concluir/Descartar');
  S.toggleSetDone(0,0); S.toggleSetDone(0,1); S.toggleSetDone(0,2);
  assert(cache['#modalRoot'].innerHTML.includes('Descanso') && cache['#modalRoot'].innerHTML.includes('+30s'), 'marcar série abre o pop-up de descanso (+30s)');
  S.closeModal(); S.finishMission();
}
doMission();
let mah=db().users['mah@fitrpg.teste'];
assert(mah.totalXp===8282+185, 'XP após 1ª missão = 8282 + 185, foi '+mah.totalXp);
assert(mah.coins===5000+56, 'moedas após 1ª missão = 5000 + 56, foram '+mah.coins);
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
assert(ram.chapter===1 && ram.totalXp===8282, 'perfil do Ramiro desbloqueado (nv 20, 8282 XP) e separado');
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

// 8. Gaveta lateral: equipamento (prévia + Equipar no rodapé) e loot (Usar)
S.go('backpack');
S.openEquipDrawer('head','head-elmo-bronze','backpack');
let drawer=cache['#drawerRoot'].innerHTML;
assert(drawer.includes('Prévia no avatar'), 'gaveta de equipamento mostra a prévia no avatar');
assert(drawer.includes('Equipar'), 'gaveta de equipamento tem Equipar no rodapé');
assert(drawer.includes('Fechar'), 'gaveta tem botão Fechar');
S.closeDrawer();
assert(cache['#drawerRoot'].innerHTML==='', 'gaveta fecha');
// Loot ganho nas 3 missões da Mah: a gaveta mostra o bônus e o botão Usar/Equipar
S.switchTestAccount('mah@fitrpg.teste');
S.go('backpack');
const mahLoot=db().users['mah@fitrpg.teste'].loot;
assert(mahLoot.length>0, 'Mah ganhou loot nas missões');
S.openLootDrawer(0);
drawer=cache['#drawerRoot'].innerHTML;
assert(drawer.includes('Bônus:'), 'gaveta de loot mostra o bônus');
assert(drawer.includes('Usar') || drawer.includes('Equipar'), 'gaveta de loot tem botão Usar/Equipar');
S.closeDrawer();
console.log('ok - gaveta lateral de equipamento e de loot');

// 9. Arquivos estáticos: logo do cabeçalho navega p/ home, sem emoji, CSS da gaveta/logo
const html=fs.readFileSync(__dirname+'/../index.html','utf8');
assert(html.includes('logoBtn') && html.includes("onclick=\"go('home')\""), 'logo do cabeçalho é um botão que vai para o início');
assert(!html.includes('width="620" height="230"') || (html.match(/width="620"/g)||[]).length===2, 'logo do cabeçalho sem width/height gigantes (só o splash mantém)');
assert(!html.includes('🎒') && !html.includes('⚙️'), 'index.html sem emoji de mochila/engrenagem');
const css=fs.readFileSync(__dirname+'/../app.css','utf8');
assert(css.includes('.logoHeader{height:36px'), 'logo do cabeçalho com 36px (protótipo h-9)');
assert(css.includes('.drawer{') && css.includes('.drawerOverlay'), 'CSS da gaveta lateral existe');
const sql=fs.readFileSync(__dirname+'/../supabase/unlock-test-accounts.sql','utf8');
assert(sql.includes("level = 20") && sql.includes('total_xp = 8282') && sql.includes('coins = 5000') && sql.includes("plan = 'pro_lifetime'") && sql.includes('pro_test = true'), 'unlock-test-accounts.sql com os valores certos');
assert(sql.includes("where email in ('mah@fitrpg.teste', 'ramiro@fitrpg.teste')"), 'SQL só afeta as duas contas de teste');
console.log('ok - index.html (logo -> home, SVG), app.css (gaveta, logo 36px), unlock-test-accounts.sql');
console.log('\nE2E passou: login, missão, dano ao boss, capítulo, loot, perfis separados e treino conjunto.');
process.exit(0);
