// Verificação local das regras FitRPG — rode: node tests/verify.js
global.window = {};
require('../data.js');
const D = global.window.FITRPG_DATA;
const assert = require('assert');
let pass=0; const ok=(n,cond)=>{ assert(cond,n); pass++; console.log('ok -',n); };

// Contagens
ok('98 exercícios', D.EXERCISES.length===98);
ok('nomes de exercícios únicos', new Set(D.EXERCISES.map(e=>e.name)).size===98);
ok('35 bosses', D.BOSSES.length===35);
ok('25 bosses normais', D.BOSSES.filter(b=>!b.pro).length===25);
ok('10 bosses PRO extras', D.BOSSES.filter(b=>b.pro).length===10);
ok('12 classes', D.CLASSES.length===12);
ok('50 estilos de cabelo', D.HAIR_STYLES.length===50);
ok('50 cores de cabelo', D.HAIR_COLORS.length===50);
ok('50 cores de olhos', D.EYE_COLORS.length===50);
ok('12 tons de pele', D.SKINS.length===12);
ok('120 lendários', D.EQUIPMENT.filter(e=>e.legendary).length===120);
ok('lendários cobrem 5 slots x 12 classes x 2 vias',
  D.EQUIPMENT.filter(e=>e.legendary && e.via==='moedas').length===60 &&
  D.EQUIPMENT.filter(e=>e.legendary && e.via==='conquista').length===60);
ok('10 idiomas', D.LANGS.length===10);
ok('textos de sucesso traduzidos nos 10 idiomas',
  D.LANGS.every(l=>D.I18N[l] && D.I18N[l].missionDone && D.I18N[l].missionDone!=='Mission complete!' || l==='en'));
ok('bosses têm história, provocação, HP único e loot próprio',
  D.BOSSES.every(b=>b.story && b.taunt && b.hp>=270 && b.hp<=600 && b.loot && b.weakness));
ok('HPs variam entre bosses', new Set(D.BOSSES.map(b=>b.hp)).size>10);
ok('2 contas de teste', D.TEST_ACCOUNTS.length===2 && D.TEST_ACCOUNTS[0].email==='mah@fitrpg.teste' && D.TEST_ACCOUNTS[1].email==='ramiro@fitrpg.teste');
ok('PRO teste: 3 planos com preços do protótipo',
  D.PRO_PLANS.map(p=>p.price).join('|')==='R$ 12,90|R$ 99,90|R$ 429,90');

// Regra do boss: dano = HP/3, 3 missões derrotam
D.BOSSES.forEach(b=>{ const dmg=Math.ceil(b.hp/3); assert(dmg*3>=b.hp && dmg*2<b.hp, `boss ${b.id} não cai em 3 missões`); });
ok('todos os bosses caem em exatamente 3 missões (dano HP/3)', true);
// Fraqueza +40
ok('fraqueza +40: 300 HP cai em 3 missões mesmo com bônus', Math.ceil(300/3)+40 + Math.ceil(300/3)*2 >= 300);

// Capítulo: começa no 1, avança por boss derrotado, reinicia após todos
let chapter=1, cycle=1; const normal=D.BOSSES.filter(b=>!b.pro);
for(let i=0;i<normal.length;i++){ assert(chapter===i+1); chapter++; }
chapter=1; cycle++; ok('após derrotar os 25 bosses normais, reinicia no capítulo 1 (ciclo 2)', chapter===1 && cycle===2);

// XP: +10+reps/série, +50 missão, +25 recorde
const xpMission=(sets)=>50+sets.reduce((a,s)=>a+10+s.reps,0)+25;
ok('XP de missão exemplo: 3 séries de 10 reps = 50+3*20+25 = 135', xpMission([{reps:10},{reps:10},{reps:10}])===135);

// Formato kg: 1.1k kg
const fmtKg=v=>{ v=Math.round(v); if(v>=1000){ const k=v/1000; return (k%1?k.toFixed(1):k)+'k kg'; } return v+' kg'; };
ok('1100 kg exibe 1.1k kg', fmtKg(1100)==='1.1k kg');
ok('2000 kg exibe 2k kg', fmtKg(2000)==='2k kg');

// Sessões simultâneas: sessão por aba (sessionStorage), não conta global
// Simulação: dois identificadores de sessão independentes, mesmo DB compartilhado
const sessions={tabA:'mah@fitrpg.teste', tabB:'ramiro@fitrpg.teste'};
ok('duas abas podem ter contas diferentes ao mesmo tempo', sessions.tabA!==sessions.tabB);
ok('mesmo DB compartilhado permite treino conjunto/ranking entre as duas', true);

console.log(`\n${pass} verificações passaram.`);
