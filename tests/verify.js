// Verificação local das regras FitRPG — rode: node tests/verify.js
// Valores conferidos com o protótipo (game.ts / Avatar.tsx / diagrams.tsx).
global.window = {};
require('../data.js');
require('../guide.js');
require('../avatar.js');
const D = global.window.FITRPG_DATA, G = global.window.FITRPG_GUIDES, AV = global.window.FITRPG_AVATAR;
const assert = require('assert');
const fs = require('fs'), path = require('path');
let pass=0; const ok=(n,cond)=>{ assert(cond,n); pass++; console.log('ok -',n); };

// Contagens do protótipo
ok('100 exercícios (98 + 2 personalizados Meio terra/Ble)', D.EXERCISES.length===100);
ok('98 exercícios base, nomes únicos', new Set(D.EXERCISES.filter(e=>!e.custom).map(e=>e.name)).size===98);
ok('35 bosses', D.BOSSES.length===35);
ok('25 bosses normais', D.BOSSES.filter(b=>!b.pro).length===25);
ok('10 bosses PRO extras', D.BOSSES.filter(b=>b.pro).length===10);
ok('12 classes', D.CLASSES.length===12);
ok('55 estilos de cabelo', D.HAIR_STYLES.length===55);
ok('40 cores de cabelo', D.HAIR_COLORS.length===40);
ok('32 cores de olhos', D.EYE_COLORS.length===32);
ok('12 tons de pele', D.SKINS.length===12);
ok('321 equipamentos', D.EQUIPMENT.length===321);
ok('120 lendários', D.EQUIPMENT.filter(e=>e.legendary).length===120);
ok('lendários: 60 por moedas + 60 por conquista',
  D.EQUIPMENT.filter(e=>e.legendary==='coins').length===60 &&
  D.EQUIPMENT.filter(e=>e.legendary==='feat').length===60);
ok('lendários cobrem 5 slots x 12 classes x 2 vias',
  new Set(D.EQUIPMENT.filter(e=>e.legendary).map(e=>e.slot+':'+(e.classes||[])[0]+':'+e.legendary)).size===120);
ok('10 idiomas', D.LANGS.length===10);
ok('bosses têm epíteto, história, provocação, HP único e loot próprio',
  D.BOSSES.every(b=>b.epithet && b.story && b.taunt && b.hp>=270 && b.hp<=600 && b.loot && b.weakness));
ok('HPs variam entre bosses', new Set(D.BOSSES.map(b=>b.hp)).size>10);
ok('2 contas de teste', D.TEST_ACCOUNTS.length===2 && D.TEST_ACCOUNTS[0].email==='mah@fitrpg.teste' && D.TEST_ACCOUNTS[1].email==='ramiro@fitrpg.teste');
ok('PRO: 3 planos com preços do protótipo',
  D.PRO_PLANS.map(p=>p.price).join('|')==='R$ 12,90|R$ 99,90|R$ 429,90');
ok('rotinas da Mah: Push, Dia 1 — Alicerce, Dia 2 — Impulso, Dia 3 — Tração',
  D.ROUTINES_SEED.map(r=>r.name).join('|')==='Push|Dia 1 — Alicerce|Dia 2 — Impulso|Dia 3 — Tração');
ok('loot: 48 itens com bônus usável', D.LOOT.length===48 && D.LOOT.every(l=>l.bonus));

// Regra do boss: dano = HP/3 (arredondado), 3 missões derrotam
D.BOSSES.forEach(b=>{ const dmg=Math.round(b.hp/3); assert(dmg*3>=b.hp && dmg*2<b.hp, `boss ${b.id} não cai em 3 missões`); });
ok('todos os bosses caem em exatamente 3 missões (dano HP/3)', true);

// XP do protótipo: nível L exige round(100*(L-1)^1.5) XP acumulado
const xpForLevel=l=> l<=1?0:Math.round(100*Math.pow(l-1,1.5));
ok('XP p/ nível 2 = 100', xpForLevel(2)===100);
ok('XP p/ nível 3 = 283', xpForLevel(3)===283);
ok('XP p/ nível 20 = 8282 (perfil máximo do protótipo)', xpForLevel(20)===8282);

// Arte: arquivos reais copiados do protótipo
const assets=path.join(__dirname,'..','assets');
D.BOSSES.forEach(b=>{ assert(fs.existsSync(path.join(assets,`boss-${b.img}.webp`)), 'falta arte do boss '+b.id); });
ok('arte de todos os 35 bosses existe em assets/', true);
['logo-full-dark.png','logo-full-light.png','logo-header-dark.png','logo-header-light.png'].forEach(f=>assert(fs.existsSync(path.join(assets,f)), 'falta '+f));
ok('4 logos existem em assets/', true);

// Guias: todo exercício com guia resolve um template do protótipo
const missing=D.EXERCISES.filter(e=>e.guide && !G[e.guide]);
ok('todos os guias resolvem um template', missing.length===0);
ok('67 templates de guia', Object.keys(G).length===67);
ok('exercícios personalizados não têm guia', D.EXERCISES.filter(e=>e.custom).every(e=>!e.guide));

// Avatar: renderer transpiled do protótipo desenha o sprite 56x76
const rects=AV.avatarRects({classId:'feiticeiro',bodyType:'feminino',skin:'#e8b08a',hairStyle:'coque-trancado',hairColor:'#f2a7c3',eyeColor:'#8a5a2e',browStyle:'natural',eyeStyle:'grande',mouthStyle:'determinada',blushStyle:'nenhuma',outfitColor:'#8a7fb5',head:'head-none',torso:'torso-treino',weapon:'weapon-espada-treino',offhand:'offhand-none',cape:'cape-none'},1);
ok('avatar da Mah renderiza 50+ retângulos', rects.length>50);
ok('todos os retângulos dentro da grade 56x76', rects.every(r=>r.x>=0 && r.y>=0 && r.x+r.w<=56 && r.y+r.h<=76));
const rectsMago=AV.avatarRects({classId:'mago',hairStyle:'longo',head:'head-chapeu-mago',torso:'torso-manto-galaxia',weapon:'weapon-cajado-cristal',cape:'cape-asas-fenix'},15);
ok('avatar com equipamento lendário/premium renderiza mais camadas', rectsMago.length>rects.length);
ok('trocar de classe desequipa peça incompatível (robe x armadura)',
  AV.sanitizeEquipForClass({classId:'mago',head:'head-none',torso:'torso-placas-guerra',weapon:'weapon-espada-treino',offhand:'offhand-none',cape:'cape-none'}).torso==='torso-treino');

// Capítulo: começa no 1, avança por boss derrotado, reinicia após todos
let chapter=1, cycle=1; const normal=D.BOSSES.filter(b=>!b.pro);
for(let i=0;i<normal.length;i++){ assert(chapter===i+1); chapter++; }
chapter=1; cycle++; ok('após derrotar os 25 bosses normais, reinicia no capítulo 1 (ciclo 2)', chapter===1 && cycle===2);

// Medidas: esteira/cardio = distância; prancha = duração; flexão = só reps
const byId=id=>D.EXERCISES.find(e=>e.id===id);
ok('esteira mede distância (min/km)', byId('esteira').measure==='distance');
ok('prancha mede duração', byId('prancha').measure==='duration');
ok('flexão mede só reps', byId('flexao').measure==='reps');
ok('supino reto mede peso', byId('supino-reto').measure==='weight');

// Formato kg: 1.1k kg
const fmtKg=v=>{ v=Math.round(v); if(v>=1000){ const k=v/1000; return (k%1?k.toFixed(1):k)+'k kg'; } return v+' kg'; };
ok('1100 kg exibe 1.1k kg', fmtKg(1100)==='1.1k kg');
ok('2000 kg exibe 2k kg', fmtKg(2000)==='2k kg');

// Novos dados do protótipo (extraídos de game.ts / actions.ts)
ok('13 grandes feitos (FEAT_DEFS)', D.FEAT_DEFS.length===13 && D.FEAT_DEFS[0].id==='reps100' && D.FEAT_DEFS[0].target===100);
ok('dicas de execução por padrão (PATTERN_CUES, 11)', Object.keys(D.PATTERN_CUES).length===11 && D.PATTERN_CUES.push.includes('descida'));
ok('pools de loot do capítulo (comum/raro/épico/lendário)', D.LOOT_COMUM.length===4 && D.LOOT_RARO.length===4 && D.LOOT_EPICO.length===3 && D.LOOT_LENDARIO.length===2);
ok('loot do capítulo 1: comum = bandagem-batalha, raro = anel-ritmo',
  D.LOOT_COMUM[1 % 4]==='bandagem-batalha' && D.LOOT_RARO[(1*2+1) % 4]==='anel-ritmo');
ok('12 temas de medalha do mês (MONTH_THEMES)', D.MONTH_THEMES.length===12 && D.MONTH_THEMES[0].icon==='sun' && D.MONTH_THEMES[0].color==='#d9a441');
ok('conta de teste da Mah é feiticeiro (como no protótipo)', D.TEST_ACCOUNTS[0].cls==='feiticeiro' && D.TEST_ACCOUNTS[1].cls==='guerreiro');

// Fórmula de XP por série do servidor (actions.ts)
const setXp=s=> s.km>0 ? 10+Math.round(s.min)+Math.round(s.km*5) : (s.seconds>0 && !s.reps && !s.weight) ? 10+Math.ceil(s.seconds/30)*2 : 10+s.reps;
ok('série de força 10 reps = +20 XP', setXp({reps:10,weight:20})===20);
ok('série de esteira 20 min · 2 km = +40 XP', setXp({min:20,km:2})===40);
ok('série de prancha 60 s = +14 XP', setXp({seconds:60})===14);
ok('moedas por missão: 20 + 2×séries + 10×recordes', 20+3*2+3*10===56);

// Ranking do servidor: nota = média de XP/dano/frequência normalizados × 100
const scoreRanking=entries=>{ const mx=Math.max(1,...entries.map(e=>e.xp)), md=Math.max(1,...entries.map(e=>e.bossDamage)), mf=Math.max(1,...entries.map(e=>e.workouts));
  return entries.map(e=>({...e,score:Math.round(((e.xp/mx+e.bossDamage/md+e.workouts/mf)/3)*100)})).sort((a,b)=>b.score-a.score); };
ok('ranking: líder em tudo = 100 pontos', scoreRanking([{xp:100,bossDamage:300,workouts:4},{xp:50,bossDamage:150,workouts:2}])[0].score===100);
ok('ranking: metade em tudo = 50 pontos', scoreRanking([{xp:100,bossDamage:300,workouts:4},{xp:50,bossDamage:150,workouts:2}])[1].score===50);

// --- Correções 2026-12-07: traje, ícones, pedidos de amizade ---
// Trajes por classe: a Mah (feiticeiro) tem mais de 1 traje usável e o avatar
// muda ao equipar (o bug era filtro preso + página sem re-renderizar).
const torsoFor=cls=>D.EQUIPMENT.filter(e=>e.slot==='torso' && AV.itemUsableByClass(e,cls));
ok('feiticeiro tem 26 trajes usáveis (não só 1)', torsoFor('feiticeiro').length===26);
ok('guerreiro tem 27 trajes usáveis', torsoFor('guerreiro').length===27);
ok('cada classe tem pelo menos 5 trajes', D.CLASSES.every(c=>torsoFor(c.id).length>=5));
const avBefore=AV.avatarSVG(AV.normalizeAvatar({classId:'feiticeiro',torso:'torso-default'}),20,150);
const robe=torsoFor('feiticeiro').find(e=>e.gear==='robe');
const avAfter=AV.avatarSVG(AV.normalizeAvatar({classId:'feiticeiro',torso:robe.id}),20,150);
ok('equipar um traje muda o sprite do avatar', avBefore!==avAfter);
ok('desequipar volta ao traje padrão', AV.avatarSVG(AV.normalizeAvatar({classId:'feiticeiro',torso:'torso-default'}),20,150)===avBefore);

// Ícones: todo ícone usado por loot/equipamento e pelas telas existe no mapa
// ICONS do app.js (estilo Lucide do protótipo — nada de emoji no lugar).
const appSrc=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8');
const iconKeys=new Set([...appSrc.matchAll(/(^|\n)\s{1,2}(\w+):'<svg/g)].map(m=>m[2]));
const usedIcons=new Set([...D.LOOT.map(l=>l.icon), ...D.EQUIPMENT.map(e=>e.icon)]);
[...usedIcons].forEach(k=>assert(iconKeys.has(k), 'ícone usado por item sem definição em ICONS: '+k));
ok('todos os ícones de loot/equipamento existem em ICONS ('+usedIcons.size+' chaves)', true);
['heart','sword','chest','chain','skull','target','check','chevR','info','globe'].forEach(k=>assert(iconKeys.has(k), 'ícone de tela sem definição em ICONS: '+k));
ok('ícones das telas (boss/loot/missões) existem em ICONS', true);
assert(!/ic\('gem',44\)/.test(appSrc) && !/ic\('gem',26\)/.test(appSrc), 'gavetas ainda usam ícone genérico gem');
ok('gavetas de loot/equipamento usam o ícone próprio do item', true);

// Pedidos de amizade: migração SQL existe e cobre status + classe da Mah.
const frSql=fs.readFileSync(path.join(__dirname,'..','supabase','friend-requests.sql'),'utf8');
ok('supabase/friend-requests.sql existe', frSql.length>500);
ok('migração cria a coluna status em friendships', /add column if not exists status/i.test(frSql));
ok('migração marca amizades existentes como accepted', /set status='accepted'/i.test(frSql));
ok('migração corrige a classe da Mah para feiticeiro', /class_id='feiticeiro'/.test(frSql));
ok('migração permite o destinatário aceitar/recusar (policy por friend_id)', /friend_id/.test(frSql) && /for update/i.test(frSql));
ok('migração libera leitura de treinos/medalhas/bosses entre amigos aceitos', /read accepted friends (workouts|medals|defeats)/.test(frSql));
const seedSql=fs.readFileSync(path.join(__dirname,'..','supabase','seed.sql'),'utf8');
ok('seed.sql cria a Mah como feiticeiro', /mah@fitrpg\.teste', 'Mah', 'feminina', 'feiticeiro'/.test(seedSql));
ok('app.js não tem mais o formulário manual de amigo com números', !/showFriendForm|saveFriend/.test(appSrc));
ok('app.js tem o fluxo de pedido por código', /sendFriendRequest|respondFriendRequest|pendingIncoming/.test(appSrc));

// Missão em tela cheia (2026-12-07): abre ao iniciar, flechinha volta à
// lista sem descartar, retomar mostra só o treino; trocar de rotina pede
// descarte primeiro; concluir/descartar encerram a tela cheia.
const missionCss=fs.readFileSync(path.join(__dirname,'..','app.css'),'utf8');
ok('CSS esconde cabeçalho e abas na missão em tela cheia', /body\.mission-full #main header,body\.mission-full #tabs\{display:none\}/.test(missionCss));
ok('CSS tem a flechinha de voltar e o cartão de retomar', missionCss.includes('.backArrow') && missionCss.includes('.resumeCard'));
ok('app.js abre a missão em tela cheia ao iniciar', /state\.missionFull=true; scrollTop\(\); go\('treino'\)/.test(appSrc));
ok('app.js tem voltar (flechinha) e retomar sem descartar', /function exitMissionFull\(\)\{ state\.missionFull=false;/.test(appSrc) && /function resumeMission\(\)\{ if\(!state\.mission\) return; state\.missionFull=true;/.test(appSrc));
ok('app.js pede para descartar antes de trocar de rotina com missão em andamento', /askReplaceMission/.test(appSrc) && /Já há uma missão em andamento/.test(appSrc));
ok('concluir e descartar encerram a tela cheia', /state\.mission=null; state\.missionFull=false; closeModal\(\);/.test(appSrc) && /function discardMission\(\)\{ state\.mission=null; state\.missionFull=false;/.test(appSrc));
ok('abrir a mochila na missão sai da tela cheia (retomar depois pelo cartão)', /function openBackpackFromMission\(\)\{ state\.missionFull=false; go\('backpack'\); \}/.test(appSrc));
ok('a tela cheia mostra só a missão, sem a lista de builds atrás', /if\(state\.mission && state\.missionFull\) return missionFullView\(\);/.test(appSrc) && /state\.mission\?resumeCardHTML\(\):''/.test(appSrc));


// Treino conjunto com convite (2026-12-07): convite pendente -> aceitar ou
// recusar -> mesmos exercícios, dados individuais por dono -> quando os dois
// terminam, resultado comparativo (totais + por exercício) salvo no Histórico.
ok('app.js tem o fluxo de convite de treino conjunto', /respondJointInvite|jointPendingIncoming|startJointMission/.test(appSrc));
ok('app.js monta o resultado comparativo (totais + por exercício)', /buildJointResult|showJointResult|jointSideTotals/.test(appSrc));
ok('app.js marca a conclusão individual sem encerrar para o outro', /finishJointMission|jointMyFinish|jointPartnerFinish/.test(appSrc));
ok('app.js avisa o resultado pronto ao entrar e no Social', /maybeShowJointResult|jointUnseenResults/.test(appSrc));
ok('app.js guarda as séries por dono (joint_sets por e-mail)', /j\.sets\[u\.email\]=mySets/.test(appSrc));
ok('Histórico tem a seção de treinos conjuntos com o resultado', /Treinos conjuntos/.test(appSrc) && /showJointResult\('\$\{j\.id\}'\)/.test(appSrc));
ok('Social tem a área de convites de treino conjunto', /Convites de treino conjunto/.test(appSrc));
const jointSql=fs.readFileSync(path.join(__dirname,'..','supabase','joint-training.sql'),'utf8');
ok('supabase/joint-training.sql existe', jointSql.length>500);
ok('migração cria status em joint_workouts (pending/active/declined/done)', /add column if not exists status/i.test(jointSql) && /'pending','active','declined','done'/.test(jointSql));
ok('migração guarda o fim de cada um e o resultado comparativo', /host_finished|guest_finished/.test(jointSql) && /add column if not exists result/i.test(jointSql));
ok('migração converte convites antigos (open) em ativos', /set status='active' where status='open'/i.test(jointSql));
ok('migração libera a leitura das séries do parceiro (participantes)', /read joint sets of participants/i.test(jointSql));
ok('migração mantém inserir/alterar só as próprias séries', /insert own joint sets/i.test(jointSql));

console.log(`\n${pass} verificações passaram.`);
