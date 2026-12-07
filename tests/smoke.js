// Smoke test: renderiza todas as telas e modais no DOM mínimo (sem navegador).
const fs=require('fs'), vm=require('vm'), assert=require('assert');
class El{
  constructor(){ this.innerHTML=''; this.textContent=''; this.value=''; this.style={}; this.dataset={}; this.classList={add(){},remove(){},toggle(){}}; }
  getContext(){ return new Proxy({}, {get:()=>()=>{}}); }
  click(){}
}
const cache={}; const store=new Map(), sess=new Map();
const sandbox={ console, setInterval, clearInterval, setTimeout, requestAnimationFrame:()=>0, cancelAnimationFrame(){},
  window:{}, document:{ querySelector:s=>(cache[s] ||= new El()), querySelectorAll:()=>[], createElement:()=>new El(), documentElement:new El(), body:{contains:()=>true} },
  localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
  sessionStorage:{getItem:k=>sess.has(k)?sess.get(k):null,setItem:(k,v)=>sess.set(k,v),removeItem:k=>sess.delete(k)},
  navigator:{}, location:{reload(){}}, prompt:()=>'10', alert:()=>{}, URL:{createObjectURL:()=>'blob:x'}, Blob:function(){},
  performance:{now:()=>0}, matchMedia:()=>({matches:false}),
};
sandbox.window=sandbox; sandbox.globalThis=sandbox;
vm.createContext(sandbox);
const load=f=>vm.runInContext(fs.readFileSync(__dirname+'/'+f,'utf8'), sandbox);
load('../config.js'); load('../data.js'); load('../guide.js'); load('../avatar.js'); load('../app.js');
const S=sandbox; const el=sel=>sandbox.document.querySelector(sel);
const view=()=>cache['#view'].innerHTML;
const modal=()=>cache['#modalRoot'].innerHTML;
el('#email').value='mah@fitrpg.teste'; el('#password').value='fitrpg-mah-2026';
S.login();
const screens={};
for(const tab of ['home','treino','social','painel','historico','avatar','backpack','settings']){
  S.go(tab); screens[tab]=view();
  assert(view().length>200, tab+' renderizou vazio');
}
console.log('ok - 8 telas renderizam');
// Missão no formato do protótipo: linhas de série, botão fino de descanso,
// concluir bloqueado até marcar uma série, descartar com confirmação em linha
S.go('treino');
S.searchEx('');
assert(el('#exList').innerHTML.includes('Digite para buscar'), 'busca vazia mostra só a dica');
S.searchEx('supino');
assert(el('#exList').innerHTML.includes('Supino reto'), 'busca revela resultados ao digitar');
S.searchEx('');
S.startMission(0);
S.addSet(0);
assert(view().includes('setRow'), 'missão: linha de série com campos');
assert(view().includes('Descanso') && view().includes('padrão 1:30'), 'missão: botão fino de descanso');
assert(view().includes('Adicionar exercício ao treino'), 'missão: adicionar exercício durante o treino');
assert(view().includes('Concluir missão'), 'missão: botão Concluir missão');
assert(view().includes('Descartar treino'), 'missão: botão Descartar treino');
assert(view().includes('Marque pelo menos uma série'), 'missão: concluir bloqueado sem série feita');
// Tela cheia: abre ao iniciar, flechinha volta à lista sem perder, retomar
// mostra só o treino escolhido
assert(view().includes('missionFull') && view().includes('backArrow'), 'missão em tela cheia com a flechinha de voltar');
assert(!view().includes('Builds de batalha'), 'tela cheia sem a lista de builds atrás');
S.exitMissionFull();
assert(view().includes('Continuar missão') && view().includes('Builds de batalha'), 'flechinha volta à lista com o cartão de retomar');
S.resumeMission();
assert(view().includes('missionFull') && !view().includes('Builds de batalha'), 'retomar volta à tela cheia com só o treino');
S.toggleSetDone(0,0);
assert(modal().includes('Descanso') && modal().includes('+30s') && modal().includes('Pausar'), 'marcar série abre o pop-up de descanso');
S.closeModal();
S.openEquipDrawer('head','head-elmo-bronze','backpack');
assert(cache['#drawerRoot'].innerHTML.includes('Prévia no avatar'), 'gaveta de equipamento com prévia');
S.closeDrawer();
S.askDiscard();
assert(view().includes('Descartar sem XP?'), 'descartar pede confirmação em linha');
S.cancelDiscard();
assert(view().includes('Descartar treino'), 'cancelar o descarte volta à missão');
console.log('ok - missão no formato do protótipo (séries, descanso, concluir, descartar, gaveta)');
// Social: ranking + conjunto (convite pendente -> aceitar/recusar -> comparativo)
S.go('social');
assert(view().includes('Convites de treino conjunto'), 'social: área de convites de treino conjunto');
assert(view().includes('Treino conjunto'), 'social: treino conjunto');
cache['#jointFriend']={value:'ramiro@fitrpg.teste'}; cache['#jointRoutine']={value:'Push'};
S.createJoint();
assert(S.jointPendingOutgoing().length===1, 'convite de treino conjunto criado como pendente');
assert(view().includes('Aguardando aceite'), 'convite pendente mostra "Aguardando aceite"');
S.go('historico');
assert(view().includes('Treinos conjuntos'), 'histórico: seção de treinos conjuntos');
console.log('ok - social base + convite de treino conjunto pendente');
// Modais
S.bossModal('desmotivacao'); assert(modal().includes('assets/boss-desmotivacao.webp') || modal().includes('boss-desmotivacao'), 'modal do boss com arte'); console.log('ok - modal do boss com arte real');
S.closeModal();
S.guideModal('supino-reto'); assert(modal().includes('guideSvg') && modal().includes('Posição inicial'), 'guia com SVG animado e fases'); console.log('ok - guia do supino com SVG + fases');
S.closeModal();
S.guideModal('custom-meio-terra'); assert(modal().includes('sem guia'), 'exercício personalizado sem guia'); console.log('ok - Meio terra sem guia (texto apenas)');
S.closeModal();
S.pvpModal('ramiro@fitrpg.teste'); assert(modal().includes('Vencedor') || modal().includes('Empate'), 'PvP com vencedor ou empate'); console.log('ok - PvP com vencedor/empate');
S.closeModal();
S.miniProfile('ramiro@fitrpg.teste'); assert(modal().includes('Ramiro Jr'), 'mini-perfil'); console.log('ok - mini-perfil do Ramiro');
S.closeModal();
S.shopModal('weapon'); assert(modal().includes('Arma'), 'loja de armas'); console.log('ok - loja por slot');
S.closeModal();
S.missionPopup(); assert(modal().includes('Push'), 'pop-up de missão lista rotinas'); console.log('ok - pop-up Começar missão');
// Home contém avatar SVG + boss img + loot + semana clicável
assert(screens.home.includes('<svg') && screens.home.includes('boss-desmotivacao.webp'), 'home: avatar + boss');
assert(screens.home.includes('Loot do capítulo'), 'home: coluna de loot');
assert(screens.home.includes('Primeiro golpe da semana'), 'home: 4 missões da semana');
assert(screens.home.includes('Semana do capítulo'), 'home: faixa da semana');
assert(screens.treino.includes('Builds de batalha'), 'treino: builds de batalha');
assert(screens.painel.includes('Painel da guilda'), 'painel: menu com 7 tiles');
assert(screens.painel.includes('Crônica da jornada'), 'painel: tile calendário');
assert(screens.avatar.includes('55 estilos'), 'avatar: 55 estilos');
assert(screens.avatar.includes('Vitrine de medalhas'), 'avatar: vitrine');
assert(screens.avatar.includes('Grandes feitos'), 'avatar: grandes feitos');
assert(screens.backpack.includes('Itens de loot'), 'mochila: abas Loot/Equipamentos');
assert(screens.historico.includes('Bosses derrotados'), 'histórico: bosses derrotados');
assert(screens.historico.includes('Feitos e recordes pessoais'), 'histórico: recordes pessoais');
assert(screens.social.includes('Meu código de heroína'), 'social: código da heroína');
console.log('ok - conteúdos das telas conferidos');
console.log('\nSMOKE passou.');
process.exit(0);
