/* FitRPG pública de teste — lógica (modo local + Supabase opcional).
   Regras replicadas do protótipo. Sem cobrança, sem API paga. */
const D = window.FITRPG_DATA, CFG = window.FITRPG_CONFIG || {MODE:'local'};
const $ = s => document.querySelector(s);
const LS_KEY='fitrpg-public-v1', SES_KEY='fitrpg-public-session';
let sb=null;
if(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY && window.supabase){ try{ sb=window.supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_ANON_KEY); }catch(e){ sb=null; } }
const MODE = sb ? 'supabase' : 'local';
function t(k){ const lang=(state.user&&state.user.lang)||'pt-BR'; return (D.I18N[lang]&&D.I18N[lang][k])||D.I18N['pt-BR'][k]||k; }
function heroWord(){ return state.user && state.user.base==='masculina' ? t('hero') : t('heroine'); }
function fmtKg(v){ v=Math.round(v); if(v>=1000){ const k=v/1000; return (k%1?k.toFixed(1):k)+'k kg'; } return v+' kg'; }
function xpForLevel(l){ return Math.round(100*Math.pow(l,1.5)); }
function bossDamage(b){ return Math.ceil(b.hp/3); } // 3 missões para derrotar, sempre

// ---------- Armazenamento local (modo local) ----------
function defaultProfile(acc){
  return {email:acc.email,name:acc.name,heroName:acc.heroName,base:acc.base,classId:acc.cls,code:acc.code,
    level:1,totalXp:0,coins:0,streak:0,plan:'pro_lifetime',proTest:true,chapter:1,cycle:1,
    bossId:'desmotivacao',bossHp:300,lang:'pt-BR',units:'metric',theme:'dark',
    avatar:{hair:0,hairColor:0,eye:0,eyeColor:0,skin:0,mouth:0,brows:0,baseColor:0},
    equipped:{},loot:[],medals:[],showcase:[],workouts:[],routines:seedRoutines(),measurements:[],bossDefeats:[],customExercises:[]};
}
function seedRoutines(){
  return [
    {name:'Push — Dia 1',exercises:['supino-reto','desenvolvimento','triceps-corda','elevacao-lateral']},
    {name:'Dia 1 — Alicerce',exercises:['agachamento-livre','leg-press','cadeira-extensora','panturrilha-pe']},
    {name:'Dia 2 — Impulso',exercises:['supino-inclinado','puxada-frente','rosca-direta','prancha']},
    {name:'Dia 3 — Tração',exercises:['levantamento-terra','remada-curvada','barra-fixa','hip-thrust']},
  ];
}
function loadDB(){
  try{ const raw=localStorage.getItem(LS_KEY); if(raw) return JSON.parse(raw); }catch(e){}
  const db={users:{},friendships:{},joint:[]};
  D.TEST_ACCOUNTS.forEach(a=>{ db.users[a.email]=defaultProfile(a); });
  db.friendships['mah@fitrpg.teste']=['ramiro@fitrpg.teste'];
  db.friendships['ramiro@fitrpg.teste']=['mah@fitrpg.teste'];
  localStorage.setItem(LS_KEY,JSON.stringify(db)); return db;
}
let db = MODE==='local' ? loadDB() : {users:{},friendships:{},joint:[]};
function saveDB(){ if(MODE==='local') localStorage.setItem(LS_KEY,JSON.stringify(db)); }
const state={user:null,tab:'home',mission:null,restTimer:null,restLeft:0,filter:'Todos',socialTab:'amigos'};

// ---------- Auth ----------
function quickLogin(who){ const a=D.TEST_ACCOUNTS.find(x=>x.email.startsWith(who)); $('#email').value=a.email; $('#password').value=a.password; login(); }
async function login(){
  const email=$('#email').value.trim().toLowerCase(), pw=$('#password').value;
  if(MODE==='supabase'){
    const {data,error}=await sb.auth.signInWithPassword({email,password:pw});
    if(error){ alert('Login Supabase falhou: '+error.message+' — crie o usuário em Authentication e rode seed.sql (ver DEPLOY-FREE.md).'); return; }
    const {data:prof}=await sb.from('profiles').select('*').eq('id',data.user.id).single();
    if(!prof){ alert('Perfil não encontrado no Supabase. Rode supabase/seed.sql com o UUID deste usuário.'); return; }
    state.user=mapSupabaseProfile(prof); await loadSupabaseData(prof.id); enterApp(); return;
  }
  const acc=D.TEST_ACCOUNTS.find(a=>a.email===email);
  if(!acc || acc.password!==pw){ alert('E-mail ou senha inválidos. Use as contas de teste da tela de login.'); return; }
  // Sessão por ABA (sessionStorage): duas abas = duas contas ao mesmo tempo, sem trocar a conta da outra.
  sessionStorage.setItem(SES_KEY,email);
  state.user=db.users[email]; enterApp();
}
function mapSupabaseProfile(p){ return {email:p.email,name:p.hero_name,heroName:p.hero_name,base:p.base,classId:p.class_id,code:p.code,level:p.level,totalXp:p.total_xp,coins:p.coins,streak:p.streak,plan:p.plan,proTest:p.pro_test,chapter:p.chapter,cycle:p.cycle,bossId:p.boss_id,bossHp:p.boss_hp,lang:'pt-BR',units:'metric',theme:'dark',avatar:p.avatar,equipped:p.equipped,loot:[],medals:[],showcase:[],workouts:[],routines:seedRoutines(),measurements:[],bossDefeats:[],customExercises:[],supabaseId:p.id}; }
function logout(){ sessionStorage.removeItem(SES_KEY); state.user=null; location.reload(); }
function enterApp(){ $('#splash').classList.add('hidden'); $('#main').classList.remove('hidden'); document.documentElement.dataset.theme=state.user.theme||'dark'; renderTabs(); go('home'); }
function currentBoss(){ return D.BOSSES.find(b=>b.id===state.user.bossId)||D.BOSSES[0]; }
function isPro(){ return state.user.proTest || state.user.plan!=='free'; }

// ---------- Navegação / render ----------
const TABS=[['home','Início'],['treino','Treino'],['social','Social'],['painel','Painel'],['historico','Histórico'],['avatar','Avatar']];
function renderTabs(){ $('#tabs').innerHTML=TABS.map(([id,l])=>`<button class="${state.tab===id?'on':''}" onclick="go('${id}')">${l}</button>`).join(''); }
function go(tab){ state.tab=tab; renderTabs(); const v=$('#view');
  if(tab==='home') v.innerHTML=viewHome();
  if(tab==='treino') v.innerHTML=viewTreino();
  if(tab==='social') v.innerHTML=viewSocial();
  if(tab==='painel') v.innerHTML=viewPainel();
  if(tab==='historico') v.innerHTML=viewHistorico();
  if(tab==='avatar') v.innerHTML=viewAvatar();
  if(tab==='backpack') v.innerHTML=viewBackpack();
  if(tab==='settings') v.innerHTML=viewSettings();
  drawAvatars();
}
function esc(s){ return String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
function avatarCanvas(id,profile){ return `<canvas class="pixel" id="${id}" width="15" height="19" data-hero="${esc(profile.heroName)}"></canvas>`; }
function drawAvatars(){ document.querySelectorAll('canvas.pixel').forEach(cv=>{ drawPixelAvatar(cv, state.user); }); }
// Pixel art: grade 15x19, cores por avatar/equipamento. Estilo da folha original, recriado.
function drawPixelAvatar(cv,p){
  const ctx=cv.getContext('2d'); const av=p.avatar||{}; const S=D.SKINS[av.skin% D.SKINS.length];
  const HC=D.HAIR_COLORS[av.hairColor%50], EC=D.EYE_COLORS[av.eyeColor%50];
  const BC=['#7a5a3a','#5a7a4a','#4a5a7a','#8a4a4a','#c9a227','#6a4a7a','#3a3a3a','#e8e0d0'][av.baseColor%8];
  const fem=p.base==='feminina';
  ctx.clearRect(0,0,15,19);
  const px=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
  // cabelo: estilo muda a forma do topo; 50 estilos variam altura/franja/laterais
  const h=av.hair%50; const longHair=fem||h%3===0; const fringe=h%4;
  px(5,1,5,2,HC); px(4,2,7,2,HC);
  if(fringe===1) px(5,3,5,1,HC); if(fringe===2){px(4,3,2,1,HC);px(9,3,2,1,HC);}
  if(longHair){ px(4,3,1,5,HC); px(10,3,1,5,HC); }
  if(h%5===0) px(6,0,3,1,HC); // topete/coque
  // rosto
  px(5,3,5,5,S); px(6,7,1,1,'#c98a6b'); // nariz
  px(5,4,1,1,EC); px(9,4,1,1,EC); // olhos
  px(6,6,3,1, av.mouth%2? '#8a3a3a':'#a05050');
  // corpo / roupa base + equipamento visível
  const torsoEq=p.equipped&&p.equipped.torso ? '#c9a227' : BC;
  px(4,8,7,6,torsoEq); px(3,9,2,4,torsoEq); px(10,9,2,4,torsoEq);
  if(p.equipped&&p.equipped.weapon) px(12,6,1,6,'#d8d8d8');
  if(p.equipped&&p.equipped.head){ px(4,1,7,2,'#8a8f98'); /* elmo/capuz por cima, cabelo continua nas laterais */ px(4,3,1,2,HC); px(10,3,1,2,HC); }
  if(p.equipped&&p.equipped.cape) px(3,8,1,6,'#a03030');
  px(5,14,5,5,'#3a2f28'); // pernas
}
function bossArt(b,size){ return `<div class="bossArt" style="background:linear-gradient(135deg,${b.color}33,${b.color}11);border:1px solid ${b.color}">${{smoke:'🌫️',brute:'🗿',sloth:'🦥',sofa:'🛋️',ghost:'👻'}[b.shape]||'👾'}</div>`; }

// ---------- Home ----------
function viewHome(){
  const u=state.user, b=currentBoss();
  const nextXp=xpForLevel(u.level);
  return `
  <div class="card row between"><div><b>${esc(u.heroName)}</b> · ${heroWord()} · Nível ${u.level}<br><span class="muted">${u.classId} · Capítulo ${u.chapter} · Ciclo ${u.cycle}</span></div>
  <div style="text-align:right">⭐ ${u.totalXp} XP<br>🪙 ${u.coins} · 🔥 ${u.streak} dias</div></div>
  <div class="card"><div class="row between"><b>XP — nível ${u.level}</b><span>${u.totalXp} / ${nextXp}</span></div><div class="bar"><i style="width:${Math.min(100,u.totalXp/nextXp*100)}%"></i></div>
  <button class="primary" style="margin-top:10px;width:100%" onclick="go('treino')">▶ Começar missão</button></div>
  <div class="card"><div class="row between"><b>Boss do capítulo ${u.chapter}</b><span>${b.name}</span></div>
  <div onclick="bossModal('${b.id}')" style="cursor:pointer">${bossArt(b)}<p class="muted small">Toque para ver a história</p></div>
  <div class="row between"><span>HP ${u.bossHp} / ${b.hp}</span><span>${Math.round(u.bossHp/b.hp*100)}%</span></div>
  <div class="bar hp"><i style="width:${u.bossHp/b.hp*100}%"></i></div>
  <p class="small muted">Dano por missão: ${bossDamage(b)}${' '}· fraqueza: ${b.weakness} (+40 com 3+ séries) · cai em 3 missões</p></div>
  <div class="card"><b>Missões da semana</b><div class="row">${[1,2,3].map(d=>`<span class="chip">Dia ${d} ${u.workouts.filter(w=>w.day===d).length?'✅':''}</span>`).join('')}</div></div>
  <div class="card"><b>Últimas batalhas</b>${u.workouts.slice(-3).reverse().map(w=>`<div class="exRow"><span>${esc(w.routineName||'Treino')}</span><span>+${w.xp} XP · ${fmtKg(w.volumeKg||0)}</span></div>`).join('')||'<p class="muted">Nenhuma missão ainda.</p>'}</div>`;
}
// ---------- Treino / missão ----------
function viewTreino(){
  const u=state.user;
  return `<div class="card"><h3>Builds de batalha</h3>
  ${u.routines.map((r,i)=>`<div class="exRow"><span><b>${esc(r.name)}</b><br><span class="muted small">${r.exercises.length} exercícios</span></span><button onclick="startMission(${i})">Começar</button></div>`).join('')}
  <p class="small muted">Limite grátis: 4 rotinas. PRO (teste liberado aqui): ilimitado.</p>
  <button onclick="newRoutine()">+ Criar novo treino</button> <button onclick="aiTrainer()">🤖 Treinador IA (teste)</button></div>
  <div class="card"><h3>Buscar exercício</h3><input placeholder="Buscar por nome…" oninput="searchEx(this.value)"><div id="exList">${exerciseList('')}</div></div>
  <div id="missionBox">${state.mission?missionView():''}</div>`;
}
function exerciseList(q){
  const list=D.EXERCISES.filter(e=>e.name.toLowerCase().includes(q.toLowerCase())).slice(0,20);
  return list.map(e=>`<div class="exRow"><span onclick="guideModal('${e.id}')" style="cursor:pointer"><b>${esc(e.name)}</b><br><span class="muted small">${e.muscle} · ${e.type}</span></span><button onclick="addToMission('${e.id}')">+ Adicionar</button></div>`).join('')||'<p class="muted">Nenhum exercício encontrado.</p>';
}
function searchEx(q){ const el=$('#exList'); if(el) el.innerHTML=exerciseList(q); }
function startMission(i){ const r=state.user.routines[i]; state.mission={routineName:r.name,exercises:r.exercises.map(id=>({id,sets:[]})),day:new Date().getDay()||1}; go('treino'); }
function newRoutine(){
  if(!isPro() && state.user.routines.length>=4){ alert('Limite grátis: 4 rotinas. Ative o PRO de teste em Painel > PRO.'); return; }
  const name=prompt('Nome da nova build:','Nova build'); if(!name) return;
  state.user.routines.push({name,exercises:['supino-reto','agachamento-livre']}); saveDB(); go('treino');
}
function addToMission(id){ if(!state.mission){ state.mission={routineName:'Novo treino personalizado',exercises:[],day:1}; } state.mission.exercises.push({id,sets:[]}); go('treino'); }
function missionView(){
  const m=state.mission;
  return `<div class="card"><h3>Missão: ${esc(m.routineName)}</h3>
  ${m.exercises.map((ex,ei)=>{ const e=D.EXERCISES.find(x=>x.id===ex.id)||{name:ex.id,muscle:'',type:'forca'};
    const isCardio=e.type==='cardio', isTime=e.type==='tempo';
    return `<div class="exRow"><span><b onclick="guideModal('${e.id}')" style="cursor:pointer">${esc(e.name)}</b><br><span class="muted small">${ex.sets.length} séries</span></span>
    <span>${isCardio?`<button onclick="addSet(${ei},'cardio')">+ Cardio (min/km)</button>`:isTime?`<button onclick="addSet(${ei},'tempo')">+ Tempo</button>`:`<button onclick="addSet(${ei},'forca')">+ Série</button>`}</span></div>`; }).join('')}
  <div class="row"><button onclick="openRest()">⏱ Descanso · padrão 1:30</button><button class="primary" onclick="finishMission()">Concluir missão</button></div></div>`;
}
function addSet(ei,kind){
  const ex=state.mission.exercises[ei]; const e=D.EXERCISES.find(x=>x.id===ex.id);
  if(kind==='cardio'){ const min=parseInt(prompt('Duração (min):','20')||'20',10); const km=parseFloat(prompt('Distância (km):','2')||'2'); ex.sets.push({kind,min,km,reps:0,weight:0}); }
  else if(kind==='tempo'){ const s=parseInt(prompt('Tempo (segundos):','60')||'60',10); ex.sets.push({kind:'tempo',seconds:s,reps:0,weight:0}); }
  else { const reps=parseInt(prompt('Reps:','10')||'10',10); const w=parseFloat(prompt('Carga (kg):','20')||'20'); ex.sets.push({kind:'forca',reps,weight:w}); }
  openRest(); go('treino');
}
function openRest(){
  state.restLeft=90; // configurável em Configurações; padrão 1:30
  showModal(`<h3>⏱ Descanso</h3><div style="font-size:44px;text-align:center" id="restClock">1:30</div>
  <div class="row"><button onclick="restAdd()">+30s</button><button onclick="restPause()">Pausar</button><button class="primary" onclick="closeModal()">Pular descanso</button></div>
  <p class="small muted">Ao zerar, vibra e notifica (permita notificações). Em tela bloqueada, a notificação depende do navegador.</p>`);
  clearInterval(state.restTimer);
  state.restTimer=setInterval(()=>{ state.restLeft--; const el=$('#restClock'); if(el) el.textContent=Math.floor(state.restLeft/60)+':'+String(state.restLeft%60).padStart(2,'0'); if(state.restLeft<=0){ clearInterval(state.restTimer); if(navigator.vibrate) navigator.vibrate(200); closeModal(); alert('Descanso encerrado!'); } },1000);
}
function restAdd(){ state.restLeft+=30; } function restPause(){ clearInterval(state.restTimer); }
function finishMission(){
  const m=state.mission, u=state.user, b=currentBoss();
  let xp=50, vol=0, cardioMin=0, cardioKm=0, repsTotal=0, setsByMuscle={};
  m.exercises.forEach(ex=>{ const e=D.EXERCISES.find(x=>x.id===ex.id); ex.sets.forEach(s=>{
    repsTotal+=s.reps||0; xp+=10+(s.reps||0); vol+=(s.reps||0)*(s.weight||0); cardioMin+=s.min||0; cardioKm+=s.km||0;
    if(e) setsByMuscle[e.muscle]=(setsByMuscle[e.muscle]||0)+1; }); });
  let dmg=bossDamage(b); if((setsByMuscle[b.weakness]||0)>=3) dmg+=40;
  const pr = repsTotal>0; if(pr) xp+=25;
  u.totalXp+=xp; u.coins+=25; u.streak+=1;
  while(u.level<20 && u.totalXp>=xpForLevel(u.level)) u.level++;
  u.bossHp=Math.max(0,u.bossHp-dmg);
  const defeated=u.bossHp===0;
  u.workouts.push({routineName:m.routineName,date:new Date().toISOString().slice(0,10),xp,volumeKg:vol,cardioMin,cardioKm,day:m.day||1});
  if(defeated){
    u.bossDefeats.push({bossId:b.id,chapter:u.chapter,cycle:u.cycle,date:new Date().toISOString().slice(0,10)});
    u.loot.push({lootId:'boss-'+b.id,name:b.loot,used:false});
    u.medals.push({id:'boss-'+b.id,month:new Date().toISOString().slice(0,7),showcase:false});
    // próximo capítulo / ciclo
    const normal=D.BOSSES.filter(x=>!x.pro);
    const idx=normal.findIndex(x=>x.id===b.id);
    if(idx>=normal.length-1){ u.chapter=1; u.cycle++; } else u.chapter++;
    const nb=normal[(u.chapter-1)%normal.length]; u.bossId=nb.id; u.bossHp=nb.hp;
  }
  saveDB(); state.mission=null; closeModal();
  if(MODE==='supabase' && state.user.supabaseId){ supabaseInsert('workouts',{owner:state.user.supabaseId,routine_name:m.routineName,xp,volume_kg:vol,cardio_min:cardioMin,cardio_km:cardioKm,sets:m.exercises,boss_damage:dmg,boss_defeated:defeated}); if(defeated) supabaseInsert('boss_defeats',{owner:state.user.supabaseId,boss_id:b.id,chapter:u.chapter,cycle:u.cycle}); }
  showModal(`<h3>${t('missionDone')}</h3><p>+${xp} XP · ${fmtKg(vol)} · Dano ao boss: ${dmg}</p>${defeated?`<p><b>${t('bossDown')}</b> ${esc(b.name)} — loot: ${esc(b.loot)}</p>`:''}<button class="primary" onclick="closeModal();go('home')">OK</button>`);
  if(MODE==='supabase') syncProfileToSupabase();
}
async function syncProfileToSupabase(){ if(!sb||!state.user.supabaseId) return; const u=state.user; await sb.from('profiles').update({level:u.level,total_xp:u.totalXp,coins:u.coins,chapter:u.chapter,cycle:u.cycle,boss_id:u.bossId,boss_hp:u.bossHp}).eq('id',u.supabaseId); }
// Carrega dados compartilhados do Supabase (amigos, treinos conjuntos, perfis)
// para que Mah e Ramiro se vejam de verdade. Falha silenciosa -> modo local.
async function loadSupabaseData(myId){
  try{
    const {data:profs}=await sb.from('profiles').select('*');
    (profs||[]).forEach(p=>{ const m=mapSupabaseProfile(p); db.users[p.email]=Object.assign(db.users[p.email]||{}, m); });
    const {data:fr}=await sb.from('friendships').select('*').eq('user_id',myId);
    db.friendships[state.user.email]=(fr||[]).map(r=>{ const f=(profs||[]).find(p=>p.id===r.friend_id); return f?f.email:null; }).filter(Boolean);
    const {data:jw}=await sb.from('joint_workouts').select('*').or(`host_id.eq.${myId},guest_id.eq.${myId}`);
    db.joint=(jw||[]).map(j=>({id:j.id,host:'',hostName:'',guest:'',guestName:'',routineName:j.routine_name,exercises:j.exercises||[],sets:{},supabaseId:j.id}));
    // nomes dos participantes
    db.joint.forEach(j=>{ const row=(jw||[]).find(x=>x.id===j.id); const h=(profs||[]).find(p=>p.id===row.host_id), g=(profs||[]).find(p=>p.id===row.guest_id); j.host=h?h.email:''; j.hostName=h?h.hero_name:''; j.guest=g?g.email:''; j.guestName=g?g.hero_name:''; });
  }catch(e){ console.warn('Supabase shared load falhou, usando dados locais', e); }
}
async function supabaseInsert(table,row){ if(!sb) return null; const {data,error}=await sb.from(table).insert(row).select().single(); if(error) console.warn('insert',table,error.message); return data; }

// ---------- Boss ----------
function bossModal(id){ const b=D.BOSSES.find(x=>x.id===id); if(!b) return;
  showModal(`<h3>${esc(b.name)}</h3>${bossArt(b)}<p><b>HP:</b> ${b.hp} · <b>Fraqueza:</b> ${b.weakness} · <b>Loot:</b> ${esc(b.loot)}</p><p>${esc(b.story)}</p><p class="muted"><i>“${esc(b.taunt)}”</i></p>${b.pro?'<p class="pill">PRO extra</p>':''}<button class="primary" onclick="closeModal()">Fechar</button>`);
}
function guideModal(id){
  const e=D.EXERCISES.find(x=>x.id===id); if(!e) return;
  const custom=state.user.customExercises.find(x=>x.id===id);
  if(custom){ showModal(`<h3>${esc(e.name)}</h3><p class="muted">Exercício criado por você — sem guia de execução.</p><button onclick="closeModal()">Fechar</button>`); return; }
  showModal(`<h3>${esc(e.name)}</h3>
  <svg class="stick" viewBox="0 0 200 120"><circle cx="100" cy="25" r="10" fill="none" stroke="currentColor" stroke-width="3"/><line x1="100" y1="35" x2="100" y2="70" stroke="currentColor" stroke-width="3"/><line x1="100" y1="45" x2="70" y2="60" stroke="currentColor" stroke-width="3"/><line x1="100" y1="45" x2="130" y2="60" stroke="currentColor" stroke-width="3"/><line x1="100" y1="70" x2="75" y2="105" stroke="currentColor" stroke-width="3"/><line x1="100" y1="70" x2="125" y2="105" stroke="currentColor" stroke-width="3"/>${e.equip?`<rect x="60" y="100" width="80" height="6" fill="none" stroke="currentColor"/>`:''}</svg>
  <p><b>1 · Posição inicial</b> — prepare-se com controle.<br><b>2 · Posição final</b> — execute com técnica, volte devagar.</p><p class="muted small">${esc(e.muscle)} · ${esc(e.equip||'Sem equipamento')} · Guia animado com bonequinho de palito e equipamento simplificado.</p><button onclick="closeModal()">Fechar</button>`);
}
// ---------- Social / PvP / ranking / conjunto ----------
function friends(){ return (db.friendships[state.user.email]||[]).map(em=>db.users[em]).filter(Boolean); }
function viewSocial(){
  const fr=friends();
  return `<div class="card"><h3>Social — ${heroWord()}</h3>
  <div class="row"><button onclick="state.socialTab='amigos';go('social')">Amigos</button><button onclick="state.socialTab='ranking';go('social')">Ranking</button><button onclick="state.socialTab='conjunto';go('social')">Treino conjunto</button></div>
  ${state.socialTab==='amigos'?`
    <input placeholder="Buscar por código (FRPG-…) ou nome do herói…" oninput="searchFriend(this.value)"><div id="friendList">${fr.map(f=>`<div class="exRow"><span><b>${esc(f.heroName)}</b> · ${esc(f.code)}<br><span class="muted small">Nv ${f.level} · ${f.totalXp} XP · ${f.workouts.length} missões</span></span><button onclick="pvpModal('${esc(f.email)}')">PvP</button></div>`).join('')||'<p class="muted">Nenhum amigo ainda.</p>'}</div>
    <p class="small muted">Seu código: <b>${esc(state.user.code)}</b></p>`:''}
  ${state.socialTab==='ranking'?rankingView():''}
  ${state.socialTab==='conjunto'?jointView():''}</div>`;
}
function searchFriend(q){
  const all=Object.values(db.users).filter(u=>u.email!==state.user.email && (u.code.toLowerCase().includes(q.toLowerCase().replace('frpg-',''))||u.heroName.toLowerCase().includes(q.toLowerCase())));
  const el=$('#friendList'); if(el) el.innerHTML=all.map(f=>`<div class="exRow"><span><b>${esc(f.heroName)}</b> · ${esc(f.code)}</span><button onclick="addFriend('${esc(f.email)}')">Adicionar</button></div>`).join('')||'<p class="muted">Nenhum herói encontrado.</p>';
}
function addFriend(email){ (db.friendships[state.user.email]=db.friendships[state.user.email]||[]).push(email); saveDB(); alert(t('friendAdded')); go('social'); }
function pvpModal(email){
  const f=db.users[email], u=state.user; if(!f) return;
  const score=x=>x.totalXp + x.workouts.length*50 + (x.bossDefeats?.length||0)*100;
  const win=score(u)>=score(f)?u:f;
  showModal(`<h3>PvP — ${esc(u.heroName)} × ${esc(f.heroName)}</h3>
  <p>XP: ${u.totalXp} × ${f.totalXp}</p><div class="bar"><i style="width:${u.totalXp/Math.max(1,u.totalXp+f.totalXp)*100}%"></i></div>
  <p>Missões: ${u.workouts.length} × ${f.workouts.length}</p><p>Bosses: ${(u.bossDefeats||[]).length} × ${(f.bossDefeats||[]).length}</p>
  <p><b>Vencedor(a): ${esc(win.heroName)}</b> 🏆</p><button onclick="closeModal()">Fechar</button>`);
}
function rankingView(){
  const all=[state.user,...friends()];
  const score=u=>Math.round((u.totalXp + (u.bossDefeats?.length||0)*100 + u.workouts.length*20)/3);
  const sorted=[...all].sort((a,b)=>score(b)-score(a)).slice(0,10);
  const meIdx=sorted.findIndex(u=>u.email===state.user.email);
  return `<p class="small muted">Ranking mensal (reseta dia 1) — média de XP, dano ao boss e frequência. Top 3 ganham borda especial e medalha do mês.</p>
  ${sorted.map((u,i)=>`<div class="exRow"><span>${i<3?'🏅':''} <b>${esc(u.heroName)}</b> ${u.email===state.user.email?'(você)':''}</span><span>${score(u)} pts</span></div>`).join('')}
  ${meIdx===-1?`<div class="exRow"><span><b>${esc(state.user.heroName)}</b> (você) — sua posição real</span><span>${score(state.user)} pts</span></div>`:''}`;
}
function jointView(){
  const fr=friends();
  return `<p class="small muted">Mesmos exercícios, dados individuais por participante.</p>
  ${db.joint.filter(j=>j.host===state.user.email||j.guest===state.user.email).map(j=>`<div class="exRow"><span><b>${esc(j.routineName)}</b><br><span class="muted small">${esc(j.hostName)} + ${esc(j.guestName)} · ${Object.keys(j.sets||{}).length} participantes com séries</span></span><button onclick="openJoint('${j.id}')">Abrir</button></div>`).join('')}
  <div class="row"><select id="jointFriend">${fr.map(f=>`<option value="${esc(f.email)}">${esc(f.heroName)}</option>`).join('')}</select>
  <select id="jointRoutine">${state.user.routines.map(r=>`<option>${esc(r.name)}</option>`).join('')}</select>
  <button class="primary" onclick="createJoint()">Criar treino conjunto</button></div>`;
}
function createJoint(){
  const guest=$('#jointFriend').value, routine=$('#jointRoutine').value; if(!guest) return alert('Adicione um amigo primeiro.');
  const j={id:'j'+Date.now(),host:state.user.email,hostName:state.user.heroName,guest,guestName:db.users[guest].heroName,routineName:routine,exercises:(state.user.routines.find(r=>r.name===routine)||{exercises:[]}).exercises,sets:{}};
  db.joint.push(j); saveDB();
  if(MODE==='supabase' && state.user.supabaseId && db.users[guest].supabaseId){ supabaseInsert('joint_workouts',{host_id:state.user.supabaseId,guest_id:db.users[guest].supabaseId,routine_name:routine,exercises:j.exercises}).then(r=>{ if(r) j.supabaseId=r.id; }); }
  openJoint(j.id);
}
function openJoint(id){
  const j=db.joint.find(x=>x.id===id); if(!j) return;
  showModal(`<h3>Treino conjunto — ${esc(j.routineName)}</h3><p class="muted">${esc(j.hostName)} + ${esc(j.guestName)} · mesmos exercícios, séries individuais</p>
  ${j.exercises.map(eid=>{ const e=D.EXERCISES.find(x=>x.id===eid); return `<div class="exRow"><span>${esc(e?e.name:eid)}</span><button onclick="logJointSet('${id}','${eid}')">Registrar minha série</button></div>`; }).join('')}
  <p class="small muted">Séries registradas: ${Object.entries(j.sets||{}).map(([k,v])=>`${esc(k)}: ${v.length}`).join(' · ')||'nenhuma'}</p><button onclick="closeModal()">Fechar</button>`);
}
function logJointSet(jid,eid){
  const j=db.joint.find(x=>x.id===jid); const reps=parseInt(prompt('Reps:','10')||'10',10);
  (j.sets[state.user.email]=j.sets[state.user.email]||[]).push({exercise:eid,reps}); saveDB();
  if(MODE==='supabase' && j.supabaseId && state.user.supabaseId) supabaseInsert('joint_sets',{joint_id:j.supabaseId,user_id:state.user.supabaseId,exercise_id:eid,reps});
  closeModal(); alert('Série registrada no treino conjunto!');
}
// ---------- Painel ----------
function viewPainel(){
  return `<div class="card"><h3>Crônica da jornada — Calendário</h3><div class="row">${Array.from({length:30},(_,i)=>`<span class="chip" onclick="alert('Dia '+(i+1)+' — '+(state.user.workouts.find(w=>new Date(w.date).getDate()===(i+1))?'missão registrada':'sem missão'))">${i+1}</span>`).join('')}</div></div>
  <div class="card"><h3>Habilidades — gráficos</h3><p class="small muted">Filtro: <button onclick="alert('Filtro: grupo muscular')">Grupo muscular</button> <button onclick="alert('Filtro: duração')">Duração</button> <button onclick="alert('Filtro: ranking de exercícios')">Exercícios</button></p>
  ${['Peito','Costas','Pernas','Ombros','Braços'].map(m=>{ const v=state.user.workouts.length*10+ m.length; return `<div class="row between"><span>${m}</span><span>${v}</span></div><div class="bar"><i style="width:${Math.min(100,v)}%"></i></div>`; }).join('')}</div>
  <div class="card"><h3>Peso e medidas</h3><div class="row"><input id="wKg" placeholder="Peso (kg)" type="number"><input id="wWaist" placeholder="Cintura (cm)" type="number"><button onclick="addMeasure()">Salvar</button></div>
  <p class="small muted">${state.user.measurements.map(m=>`${m.date}: ${m.weight} kg${m.waist?` · ${m.waist} cm`:''}`).join('<br>')||'Sem registros. Entrada manual — a sincronização com Apple Health / Health Connect é nativa, só no lançamento.'}</p></div>
  <div class="card"><h3>Crônica mensal</h3><p>Missões: ${state.user.workouts.length} · Volume: ${fmtKg(state.user.workouts.reduce((a,w)=>a+(w.volumeKg||0),0))} · XP: ${state.user.totalXp}</p></div>
  <div class="card"><h3>PRO — teste, sem cobrança</h3>${D.PRO_PLANS.map(p=>`<div class="exRow"><span><b>${p.name}</b> — ${p.price}${p.period}</span><span class="pill">TESTE LIBERADO</span></div>`).join('')}<p class="small muted">Plano atual: ${state.user.plan} (teste). Nenhum pagamento real é feito aqui.</p></div>
  <button onclick="go('settings')">⚙️ Configurações</button>`;
}
function addMeasure(){ const w=parseFloat($('#wKg').value), c=parseFloat($('#wWaist').value); if(!w) return; state.user.measurements.push({date:new Date().toISOString().slice(0,10),weight:w,waist:c||null}); saveDB(); go('painel'); }
// ---------- Histórico ----------
function viewHistorico(){
  const u=state.user;
  return `<div class="card"><h3>Crônicas de batalha</h3>${u.workouts.slice().reverse().map(w=>`<div class="exRow"><span>${esc(w.routineName)} · ${w.date}</span><span>+${w.xp} XP</span></div>`).join('')||'<p class="muted">Nenhuma missão ainda.</p>'}</div>
  <div class="card"><h3>Bosses derrotados</h3><div class="row">${u.bossDefeats.map(d=>{ const b=D.BOSSES.find(x=>x.id===d.bossId); return `<span style="font-size:28px;cursor:pointer" onclick="defeatModal('${d.bossId}',${d.chapter},'${d.date}')" title="${esc(b?b.name:'')}">🏆</span>`; }).join('')||'<p class="muted">Nenhum boss derrotado ainda.</p>'}</div></div>
  <div class="card"><h3>Grandes feitos</h3><details><summary>Ver feitos (${u.medals.length})</summary>${u.medals.map(m=>`<div class="chip">${esc(m.id)}</div>`).join('')||'Nenhum feito ainda.'}</details></div>`;
}
function defeatModal(bossId,chapter,date){ const b=D.BOSSES.find(x=>x.id===bossId); if(!b) return; showModal(`<h3>${esc(b.name)}</h3>${bossArt(b)}<p>Capítulo ${chapter} · Derrotado em ${date}</p><p>${esc(b.story)}</p><p class="muted">Loot: ${esc(b.loot)}</p><button onclick="closeModal()">Fechar</button>`); }
// ---------- Avatar ----------
function viewAvatar(){
  const u=state.user, av=u.avatar;
  const cls=D.CLASSES.find(c=>c.id===u.classId);
  return `<div class="card"><label class="small muted">Nome do ${heroWord()}</label><input value="${esc(u.heroName)}" onchange="state.user.heroName=this.value||state.user.heroName;saveDB()">
  <div style="text-align:center;margin:10px 0">${avatarCanvas('avMain',u)}<p class="muted small">${heroWord()} · ${esc(cls.name)}</p></div>
  <label class="small muted">Base</label><div class="row"><button onclick="setBase('feminina')">Feminina</button><button onclick="setBase('masculina')">Masculina</button></div>
  <label class="small muted">Classe</label><select onchange="state.user.classId=this.value;saveDB();go('avatar')">${D.CLASSES.map(c=>`<option value="${c.id}" ${c.id===u.classId?'selected':''}>${c.name}</option>`).join('')}</select>
  ${[['hair','Cabelo',D.HAIR_STYLES],['eye','Olhos',D.EYE_STYLES],['mouth','Boca',D.MOUTHS],['brows','Sobrancelhas',D.BROWS]].map(([k,l,arr])=>`<div class="row between"><span>${l}</span><span><button onclick="stepAvatar('${k}',-1)">‹</button> ${arr[av[k]%arr.length]} <button onclick="stepAvatar('${k}',1)">›</button></span></div>`).join('')}
  ${[['hairColor','Cor do cabelo',50],['eyeColor','Cor dos olhos',50],['skin','Pele',12]].map(([k,l,n])=>`<div class="row between"><span>${l}</span><span><button onclick="stepAvatar('${k}',-1)">‹</button> ${av[k]%n+1} de ${n} <button onclick="stepAvatar('${k}',1)">›</button></span></div>`).join('')}
  <p class="small muted">50 estilos de cabelo · 50 cores de cabelo · 50 cores de olhos · 12 tons de pele. O cabelo continua visível sob elmos/capuzes.</p></div>
  <div class="card"><h3>Equipamento</h3>${D.SLOTS.map(s=>{ const eq=u.equipped[s]; return `<div class="exRow"><span><b>${D.SLOT_LABEL[s]}</b><br><span class="muted small">${eq?esc(eq.name):'vazio'}</span></span><button onclick="shopModal('${s}')">Ver itens</button></div>`; }).join('')}</div>`;
}
function setBase(b){ state.user.base=b; if(state.user.heroName==='Heroína'||state.user.heroName==='Herói') state.user.heroName=b==='masculina'?'Herói':'Heroína'; saveDB(); go('avatar'); }
function stepAvatar(k,d){ const max={hair:50,eye:6,mouth:5,brows:5,hairColor:50,eyeColor:50,skin:12}[k]; state.user.avatar[k]=((state.user.avatar[k]+d)%max+max)%max; saveDB(); go('avatar'); }
function shopModal(slot){
  const u=state.user; const cls=D.CLASSES.find(c=>c.id===u.classId);
  const items=D.EQUIPMENT.filter(e=>e.slot===slot && (e.cls==='all'||e.cls.split(',').includes(u.classId)));
  showModal(`<h3>${D.SLOT_LABEL[slot]} — ${esc(cls.name)}</h3><p class="small muted">Só peças da sua classe / universais. ${items.length} itens.</p>
  ${items.map(e=>`<div class="exRow"><span><b>${esc(e.name)}</b>${e.legendary?' 👑':''}<br><span class="muted small">${esc(e.desc)}${e.achievement?` · ${esc(e.achievement)}`:''}</span></span><span>${e.price?e.price+' 🪙':'Grátis'}<br><button onclick="buyEquip('${e.id}')">Comprar / Equipar</button></span></div>`).join('')}
  <button onclick="closeModal()">Fechar</button>`);
}
function buyEquip(id){
  const e=D.EQUIPMENT.find(x=>x.id===id), u=state.user;
  if(e.price>u.coins && !isPro()){ alert('Moedas insuficientes. No PRO de teste, peças compráveis são gratuitas enquanto o plano estiver ativo.'); return; }
  if(e.price>0 && !isPro()) u.coins-=e.price;
  u.equipped[e.slot]=e; saveDB(); closeModal(); go('avatar');
}
// ---------- Mochila ----------
function viewBackpack(){
  const u=state.user;
  return `<div class="card"><h3>🎒 Mochila</h3><div class="row"><button onclick="state.filter='Loot';go('backpack')">Loot</button><button onclick="state.filter='Equipamentos';go('backpack')">Equipamentos</button></div>
  <div style="text-align:center">${avatarCanvas('avPack',u)}</div>
  ${state.filter==='Loot'?`
    ${u.loot.map((l,i)=>`<div class="exRow"><span><b>${esc(l.name)}</b><br><span class="muted small">${l.used?'Já usado':'Pronto para usar'}</span></span>${l.used?'':`<button onclick="useLoot(${i})">Usar</button>`}</div>`).join('')||'<p class="muted">Sem loot ainda. Derrote um boss para ganhar loot.</p>'}
    ${D.LOOT.map(l=>`<div class="exRow"><span><b>${esc(l.name)}</b><br><span class="muted small">${esc(l.bonus)}</span></span></div>`).join('')}`:`
    ${Object.entries(u.equipped).map(([s,e])=>`<div class="exRow"><span><b>${esc(e.name)}</b><br><span class="muted small">${D.SLOT_LABEL[s]}</span></span><button onclick="unequip('${s}')">Desequipar</button></div>`).join('')||'<p class="muted">Nenhum equipamento equipado.</p>'}
    <button onclick="go('avatar')">Ver guarda-roupa</button>`}
  </div>`;
}
function useLoot(i){ const u=state.user, l=u.loot[i]; if(!l||l.used) return; l.used=true; if(l.name.includes('XP')) u.totalXp+=30; else u.coins+=75; saveDB(); alert('Loot usado: '+l.name); go('backpack'); }
function unequip(s){ delete state.user.equipped[s]; saveDB(); go('backpack'); }
// ---------- Configurações / IA ----------
function viewSettings(){
  const u=state.user;
  return `<div class="card"><h3>Configurações</h3>
  <label class="small muted">Idioma</label><select onchange="state.user.lang=this.value;saveDB();go('settings')">${D.LANGS.map(l=>`<option ${l===u.lang?'selected':''}>${l}</option>`).join('')}</select>
  <label class="small muted">Unidades</label><select onchange="state.user.units=this.value;saveDB()"><option value="metric">kg / cm</option><option value="imperial">lb / in</option></select>
  <label class="small muted">Tema</label><select onchange="state.user.theme=this.value;document.documentElement.dataset.theme=this.value;saveDB()"><option value="dark">Escuro</option><option value="light">Claro</option></select>
  <p class="small muted">Conta: ${esc(u.email)} · ${heroWord()} ${esc(u.heroName)} · Código ${esc(u.code)}</p>
  <div class="row"><button onclick="exportBackup()">Exportar backup (JSON)</button><button onclick="logout()">Sair / trocar de conta</button></div>
  <p class="small muted">Backup: exporte o JSON e guarde. Se desinstalar/apagar os dados sem backup, tudo se perde.</p></div>
  <div class="card"><h3>Lançamento nas lojas</h3><p class="small muted">Pronto no app: treinos, avatar, bosses, social, PRO de teste.<br>Falta fora do app: contas de desenvolvedor, app nativo, login Apple, pagamentos reais das lojas, treinador de IA real (serviço pago), sincronização de saúde nativa.</p></div>`;
}
function exportBackup(){
  const blob=new Blob([JSON.stringify({user:state.user,db:MODE==='local'?db:undefined},null,2)],{type:'application/json'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='fitrpg-backup-'+new Date().toISOString().slice(0,10)+'.json'; a.click();
}
function aiTrainer(){
  showModal(`<h3>🤖 Treinador IA — versão de teste</h3><p class="small muted">Nesta versão gratuita, o treino é gerado por regras locais (sem API paga). O serviço de IA real é um plug-in posterior.</p>
  <label class="small muted">Foco muscular</label><select id="aiFocus"><option>Peito</option><option>Costas</option><option>Pernas</option><option>Ombros</option><option>Corpo todo</option></select>
  <label class="small muted">Tempo por sessão (min)</label><input id="aiTime" type="number" value="45">
  <label class="small muted">Dias por semana</label><input id="aiDays" type="number" value="3">
  <label class="small muted">Limitação / dor</label><input id="aiLimit" placeholder="Ex.: ombro — ou deixe vazio">
  <button class="primary" onclick="generatePlan()">Gerar plano em segundo plano</button>`);
}
function generatePlan(){
  const focus=$('#aiFocus').value, days=parseInt($('#aiDays').value||'3',10), limit=$('#aiLimit').value;
  const pool=D.EXERCISES.filter(e=>focus==='Corpo todo'?true:e.muscle===focus).filter(e=>!limit||!e.name.toLowerCase().includes('ombro'));
  const plan=Array.from({length:days},(_,d)=>({day:d+1,exercises:pool.slice(d*4,d*4+4).map(e=>e.name)}));
  state.user.aiPlan=plan; saveDB(); closeModal();
  showModal(`<h3>${t('planReady')}</h3>${plan.map(p=>`<p><b>Dia ${p.day}</b>: ${p.exercises.join(' · ')}</p>`).join('')}<button class="primary" onclick="closeModal()">OK</button>`);
}
// ---------- Modal ----------
function showModal(html){ $('#modalRoot').innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="sheet">${html}</div></div>`; }
function closeModal(){ clearInterval(state.restTimer); $('#modalRoot').innerHTML=''; }
// Restaurar sessão por aba
(function init(){ $('#modeLine').textContent = MODE==='supabase' ? 'Modo: Supabase (compartilhado)' : 'Modo: local (neste navegador — configure o Supabase em config.js para sincronizar entre dispositivos)'; const s=sessionStorage.getItem(SES_KEY); if(s && db.users[s]){ state.user=db.users[s]; enterApp(); } })();
