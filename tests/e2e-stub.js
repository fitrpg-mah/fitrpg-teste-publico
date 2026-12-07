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
  console, assert, setInterval, clearInterval, setTimeout,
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

// 5. Treino conjunto Mah+Ramiro: convite -> aceitar -> mesmos exercícios,
// dados individuais -> um termina e espera -> o outro termina -> comparativo
S.go('social');
cache['#jointFriend']={value:'mah@fitrpg.teste'}; cache['#jointRoutine']={value:'Push'};
S.createJoint();
let joint=db().joint;
assert(joint.length===1 && joint[0].guest==='mah@fitrpg.teste' && joint[0].status==='pending', 'convite de treino conjunto criado como pendente');
assert(S.jointPendingOutgoing().length===1, 'Ramiro vê o convite como pendente');
S.startJointMission(joint[0].id);
assert(vm.runInContext('state',sandbox).mission===null, 'antes do aceite, ninguém pode treinar o conjunto');
// Mah entra e recebe o convite para aceitar ou recusar
S.logout(); el('#email').value='mah@fitrpg.teste'; el('#password').value='fitrpg-mah-2026'; S.login();
assert(S.jointPendingIncoming().length===1 && S.jointPendingIncoming()[0].host==='ramiro@fitrpg.teste', 'Mah recebe o convite do Ramiro');
S.go('social');
assert(view().includes('Convites de treino conjunto') && view().includes('Aceitar'), 'Social mostra o convite com Aceitar/Recusar');
const mahXpBefore=db().users['mah@fitrpg.teste'].totalXp;
S.respondJointInvite(joint[0].id,true);
assert(db().joint[0].status==='active', 'aceitar ativa o treino conjunto');
assert(vm.runInContext('state',sandbox).mission && vm.runInContext('state',sandbox).mission.jointId===joint[0].id, 'aceitar abre a missão em tela cheia com os exercícios do convite');
assert(vm.runInContext('state',sandbox).mission.exercises.map(e=>e.id).join(',')==='puxada-frente,puxada-supinada,custom-meio-terra', 'os dois recebem os MESMOS exercícios (Push)');
// Mah faz 2 séries de puxada (10 reps, 80 kg) e conclui primeiro: espera, sem comparativo
S.addSet(0); S.addSet(0); S.toggleSetDone(0,0); S.closeModal(); S.toggleSetDone(0,1); S.closeModal();
S.finishMission();
assert(cache['#modalRoot'].innerHTML.includes('Aguardando Ramiro Jr terminar'), 'quem termina primeiro vê "aguardando o parceiro", não o comparativo');
joint=db().joint;
assert(joint[0].status==='active' && !joint[0].result, 'com só um terminado, ainda não há resultado');
assert(joint[0].guestFinished && joint[0].guestFinished.sets===2 && joint[0].guestFinished.volumeKg===1600, 'séries da Mah guardadas por dona (2 séries, 1600 kg)');
assert(!joint[0].hostFinished, 'Ramiro ainda não terminou');
assert(db().users['mah@fitrpg.teste'].totalXp===mahXpBefore+90, 'Mah ganhou o XP da própria missão conjunta (+90)');
assert(db().users['mah@fitrpg.teste'].workouts.length===4, 'a missão conjunta conta no histórico da Mah');
// Ramiro treina os mesmos exercícios com os próprios dados (3 séries) e termina
S.logout(); el('#email').value='ramiro@fitrpg.teste'; el('#password').value='fitrpg-ramiro-2026'; S.login();
assert(S.jointUnseenResults().length===0, 'sem resultado pronto antes do segundo terminar');
S.startJointMission(joint[0].id);
S.addSet(0); S.addSet(0); S.addSet(0); S.toggleSetDone(0,0); S.closeModal(); S.toggleSetDone(0,1); S.closeModal(); S.toggleSetDone(0,2); S.closeModal();
S.finishMission();
assert(cache['#modalRoot'].innerHTML.includes('Resultado do treino conjunto'), 'quando os dois terminam, o segundo vê o comparativo na hora');
assert(cache['#modalRoot'].innerHTML.includes('Volume total') && cache['#modalRoot'].innerHTML.includes('Por exercício'), 'comparativo tem totais e gráfico por exercício');
joint=db().joint;
assert(joint[0].status==='done' && joint[0].result, 'treino conjunto concluído com resultado salvo');
assert(joint[0].result.totals.volume.host===2400 && joint[0].result.totals.volume.guest===1600, 'volume comparativo: Ramiro 2400 kg × Mah 1600 kg');
assert(joint[0].result.totals.sets.host===3 && joint[0].result.totals.sets.guest===2, 'séries comparativas: 3 × 2');
assert(joint[0].result.overall==='host' && joint[0].result.hostWins===4, 'Ramiro leva o destaque (4 métricas)');
assert(joint[0].resultSeen.includes('ramiro@fitrpg.teste'), 'quem terminou por último já viu o resultado');
assert(db().joint[0].sets['ramiro@fitrpg.teste'].length===3 && db().joint[0].sets['mah@fitrpg.teste'].length===2, 'séries de cada um guardadas separadas, por dono');
S.closeModal();
// Mah entra de novo: o resultado pronto aparece como notificação e fica no Histórico
S.logout(); el('#email').value='mah@fitrpg.teste'; el('#password').value='fitrpg-mah-2026'; S.login();
assert(cache['#modalRoot'].innerHTML.includes('Resultado do treino conjunto'), 'ao entrar, a Mah recebe o comparativo que ainda não tinha visto');
S.closeModal();
S.go('historico');
assert(view().includes('Treinos conjuntos') && view().includes('Ver resultado'), 'Histórico guarda o treino conjunto com o resultado');
S.showJointResult(joint[0].id);
assert(cache['#modalRoot'].innerHTML.includes('Resultado do treino conjunto') && cache['#modalRoot'].innerHTML.includes('Por exercício'), 'o resultado reabre do Histórico com o mesmo gráfico');
S.closeModal();
// Recusa: Mah convida o Ramiro para outro treino e ele recusa — nada começa
S.go('social');
cache['#jointFriend']={value:'ramiro@fitrpg.teste'}; cache['#jointRoutine']={value:'Dia 1 — Alicerce'};
S.createJoint();
let joint2=db().joint.find(j=>j.status==='pending');
assert(joint2 && joint2.guest==='ramiro@fitrpg.teste', 'segundo convite criado como pendente');
S.logout(); el('#email').value='ramiro@fitrpg.teste'; el('#password').value='fitrpg-ramiro-2026'; S.login();
S.respondJointInvite(joint2.id,false);
assert(db().joint.find(j=>j.id===joint2.id).status==='declined', 'recusar marca o convite como recusado');
S.logout(); el('#email').value='mah@fitrpg.teste'; el('#password').value='fitrpg-mah-2026'; S.login();
S.go('social');
assert(view().includes('Recusado'), 'quem convidou fica sabendo que foi recusado');
S.dismissJoint(joint2.id);
assert(db().joint.length===1, 'dispensar remove o convite recusado');
console.log('ok - treino conjunto: convite pendente -> aceitar -> mesmos exercícios, dados individuais -> espera -> comparativo para os dois -> Histórico -> recusa avisada');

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
// 10. Traje, ícones e pedidos de amizade (2026-12-07)
const D=S.FITRPG_DATA, AV=S.FITRPG_AVATAR;
const st=()=>vm.runInContext('state',sandbox); // state é const no app.js: não vira S.state
assert(st().user.classId==='feiticeiro', 'Mah é feiticeiro no app (não guerreiro)');
const torsoUsable=D.EQUIPMENT.filter(e=>e.slot==='torso'&&AV.itemUsableByClass(e,'feiticeiro'));
assert(torsoUsable.length>1, 'mais de 1 traje para a Mah: '+torsoUsable.length);
const robe=torsoUsable.find(e=>e.gear==='robe');
const avBefore=S.avatarSVG(st().user,150);
S.drawerEquip('torso',robe.id,'backpack');
assert(st().user.avatar.torso===robe.id, 'traje equipado no avatar');
assert(S.avatarSVG(st().user,150)!==avBefore, 'avatar muda ao equipar o traje');
S.drawerUnequip('torso','backpack');
assert(st().user.avatar.torso===AV.SLOT_DEFAULTS.torso, 'desequipar remove o traje');
// Filtro da loja não fica preso entre slots (era o "só aparece UM traje")
st().shopColor='#3f4a7a'; st().shopType='robe';
S.shopModal('head'); S.shopModal('torso');
assert(st().shopColor===null && st().shopType===null, 'trocar de slot na loja limpa os filtros');
S.closeModal();
// Ícones desenhados (SVG) nas telas dos prints: boss, loot do capítulo, missões
S.go('home');
assert(view().includes('questIcon'), 'missões da semana têm ícone desenhado');
assert(view().includes('lootIcon'), 'loot do capítulo tem ícone desenhado');
assert(view().includes('hitSq'), 'boss tem os 3 quadrados de golpe');
S.bossModal('desmotivacao');
assert(cache['#modalRoot'].innerHTML.includes('<svg'), 'modal do boss tem ícones desenhados');
S.closeModal();
// Social: só código, sem formulário manual com números
S.go('social');
assert(view().includes('Pedidos de amizade'), 'Social tem a área de pedidos de amizade');
assert(view().includes('Buscar código'), 'adicionar amigo é só por código');
assert(!view().includes('showFriendForm') && !view().includes('+ Adicionar amigo'), 'sem formulário manual de amigo com números');
console.log('ok - traje equipa/desequipa e muda o avatar; filtros da loja resetam; ícones nas telas; Social só por código');

// 11. Missão em tela cheia (2026-12-07): abre em tela cheia ao iniciar,
// flechinha volta à lista sem perder a missão, retomar mostra só o treino.
S.go('treino');
assert(!view().includes('missionFull'), 'sem missão, o treino mostra a lista normal');
S.startMission(0);
assert(st().missionFull===true, 'iniciar a missão abre em tela cheia');
assert(view().includes('missionFull') && view().includes('backArrow'), 'tela cheia com a flechinha de voltar');
assert(view().includes('Push'), 'tela cheia mostra o treino escolhido (Push)');
assert(!view().includes('Builds de batalha'), 'tela cheia não mostra a lista de builds atrás');
assert(!view().includes('<h3>Buscar exercício</h3>'), 'tela cheia não mostra a busca da lista');
S.addSet(0);
assert(st().mission.exercises[0].sets.length===1, 'série adicionada na missão em tela cheia');
S.exitMissionFull();
assert(st().missionFull===false && st().mission, 'a flechinha volta à lista sem descartar a missão');
assert(view().includes('Continuar missão') && view().includes('Builds de batalha'), 'a lista mostra o cartão "Continuar missão"');
assert(st().mission.exercises[0].sets.length===1, 'a série continua lá após voltar à lista');
S.resumeMission();
assert(st().missionFull===true, 'retomar volta à tela cheia');
assert(view().includes('missionFull') && !view().includes('Builds de batalha'), 'retomar mostra SÓ o treino escolhido');
assert(st().mission.exercises[0].sets.length===1, 'retomar preserva as séries');
// Começar outra rotina com uma missão em andamento pede para descartar antes
S.startMission(1);
assert(cache['#modalRoot'].innerHTML.includes('Já há uma missão em andamento'), 'outra rotina pede para descartar a atual primeiro');
assert(st().mission.routineName!=='Dia 1 — Alicerce', 'a missão atual não foi trocada sem confirmação');
S.closeModal(); S.resumeMission();
// Descartar encerra a tela cheia; concluir também (finishMission zera missionFull)
S.askDiscard(); S.discardMission();
assert(!st().mission && !st().missionFull, 'descartar encerra a missão e a tela cheia');
assert(view().includes('Builds de batalha') && !view().includes('Continuar missão'), 'após descartar, o treino volta à lista normal');
console.log('ok - missão em tela cheia: iniciar, flechinha, retomar, troca pede descarte, descartar encerra');

// O fluxo de pedido usa funções async; promises criadas no contexto vm só
// resolvem no próximo tick do event loop — por isso o teste roda DENTRO do
// sandbox (await no mesmo realm) e o processo espera um sinal de conclusão.
const friendFlowSrc = `
(async()=>{
  try{
    // Simula dois estranhos: limpa a amizade semeada e os pedidos
    db.friendships['mah@fitrpg.teste']=[]; db.friendships['ramiro@fitrpg.teste']=[]; db.friendRequests=[]; saveDB();
    assert(friends().length===0, 'sem amizade antes do pedido');
    await sendFriendRequest('FRPG-RAM01');
    const stored=JSON.parse(localStorage.getItem('fitrpg-public-v1'));
    assert(stored.friendRequests.length===1 && stored.friendRequests[0].status==='pending', 'pedido criado como pendente');
    assert(pendingOutgoing().length===1, 'Mah vê o pedido como pendente');
    assert(friends().length===0, 'ainda não são amigos antes do aceite');
    await sendFriendRequest('FRPG-RAM01');
    assert(JSON.parse(localStorage.getItem('fitrpg-public-v1')).friendRequests.length===1, 'enviar de novo não duplica o pedido');
    // Ramiro entra e vê a notificação/pedido para aceitar ou recusar
    logout(); document.querySelector('#email').value='ramiro@fitrpg.teste'; document.querySelector('#password').value='fitrpg-ramiro-2026'; login();
    assert(pendingIncoming().length===1 && pendingIncoming()[0].from==='mah@fitrpg.teste', 'Ramiro recebe o pedido da Mah');
    go('social');
    const socialHtml=document.querySelector('#view').innerHTML;
    assert(socialHtml.includes('Pedidos de amizade') && socialHtml.includes('Aceitar'), 'Ramiro vê o pedido com Aceitar/Recusar');
    await respondFriendRequest(pendingIncoming()[0].id,true);
    assert(JSON.parse(localStorage.getItem('fitrpg-public-v1')).friendRequests[0].status==='accepted', 'pedido marcado como aceito');
    assert(friends().some(f=>f.email==='mah@fitrpg.teste'), 'Ramiro vê Mah como amiga após aceitar');
    assert(JSON.parse(localStorage.getItem('fitrpg-public-v1')).friendships['mah@fitrpg.teste'].includes('ramiro@fitrpg.teste'), 'amizade mútua após o aceite');
    // Mini-perfil com os dados REAIS do perfil da Mah (nível, XP, classe, avatar)
    miniProfile('mah@fitrpg.teste');
    const modalHtml=document.querySelector('#modalRoot').innerHTML;
    assert(modalHtml.includes('Mah') && modalHtml.includes('Nível 20') && modalHtml.includes('Feiticeiro'), 'mini-perfil da Mah com os dados reais dela');
    closeModal();
    // De volta como Mah: Ramiro é amigo, e enviar pedido de novo é bloqueado
    logout(); document.querySelector('#email').value='mah@fitrpg.teste'; document.querySelector('#password').value='fitrpg-mah-2026'; login();
    assert(friends().some(f=>f.email==='ramiro@fitrpg.teste'), 'Mah vê Ramiro como amigo após o aceite');
    await sendFriendRequest('FRPG-RAM01');
    assert(JSON.parse(localStorage.getItem('fitrpg-public-v1')).friendRequests.length===1, 'pedido para quem já é amigo não é criado');
    globalThis.__friendFlowDone='ok';
  }catch(e){ globalThis.__friendFlowDone='erro: '+(e&&e.stack||e); }
})();
`;
vm.runInContext(friendFlowSrc, sandbox);
const poll=setInterval(()=>{
  if(!sandbox.__friendFlowDone) return;
  clearInterval(poll);
  if(sandbox.__friendFlowDone!=='ok'){ console.error('E2E falhou na seção 10 (pedido de amizade):', sandbox.__friendFlowDone); process.exit(1); }
  console.log('ok - pedido por código: pendente -> notificação -> aceitar -> amigos com dados reais do perfil');
  console.log('\nE2E passou: login, missão, dano ao boss, capítulo, loot, perfis separados, treino conjunto, traje, ícones e pedidos de amizade.');
}, 5);
