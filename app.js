/* FitRPG pública de teste — lógica (modo local + Supabase).
   Regras e dados replicados do protótipo (game.ts): XP, bosses, loot,
   avatar pixel 56x76 (avatar.js), guias animados (guide.js).
   Sem cobrança, sem API paga. */
const D = window.FITRPG_DATA, CFG = window.FITRPG_CONFIG || {MODE:'local'};
const AV = window.FITRPG_AVATAR, GUIDES = window.FITRPG_GUIDES || {};
const $ = s => document.querySelector(s);
const LS_KEY='fitrpg-public-v1', SES_KEY='fitrpg-public-session';
let sb=null;
if(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY && window.supabase){ try{ sb=window.supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_ANON_KEY); }catch(e){ sb=null; } }
const MODE = sb ? 'supabase' : 'local';
function t(k){ const lang=(state.user&&state.user.lang)||'pt-BR'; return (D.I18N[lang]&&D.I18N[lang][k])||D.I18N['pt-BR'][k]||k; }
function heroWord(){ return state.user && state.user.avatar && state.user.avatar.bodyType==='masculino' ? t('hero') : t('heroine'); }
function fmtKg(v){ v=Math.round(v||0); if(v>=1000){ const k=v/1000; return (k%1?k.toFixed(1):k)+'k kg'; } return v+' kg'; }
// XP do protótipo: XP acumulado para ALCANÇAR o nível L = round(100*(L-1)^1.5); nível 1 = 0.
function xpForLevel(l){ if(l<=1) return 0; return Math.round(100*Math.pow(l-1,1.5)); }
function levelFromXp(xp){ let l=1; while(xpForLevel(l+1)<=xp) l++; return {level:l, into:xp-xpForLevel(l), need:xpForLevel(l+1)-xpForLevel(l)}; }
function bossDamage(b){ return Math.round(b.hp/3); } // 3 missões para derrotar, sempre
function shiftDateStr(ds,n){ const d=new Date(ds+'T00:00:00'); d.setDate(d.getDate()+n); return d.toISOString().slice(0,10); }
function weekStartOf(ds){ const d=new Date(ds+'T00:00:00'); const dow=(d.getDay()+6)%7; d.setDate(d.getDate()-dow); return d.toISOString().slice(0,10); }
function calcStreak(u){ const days=new Set(u.workouts.map(w=>w.date)); const today=new Date().toISOString().slice(0,10); let cursor=days.has(today)?today:shiftDateStr(today,-1), s=0; while(days.has(cursor)){ s++; cursor=shiftDateStr(cursor,-1); } return s; }
function monthFigures(u,ym){
  const ws=(u.workouts||[]).filter(w=>w.date.slice(0,7)===ym);
  const xp=ws.reduce((a,w)=>a+(w.xp||0),0);
  const dmg=ws.length*100 + (u.loot||[]).filter(l=>l.used && l.kind==='boss_damage' && l.usedMonth===ym).reduce((a,l)=>a+(l.value||0),0);
  return {xp:xp, bossDamage:dmg, workouts:ws.length};
}
function scoreRanking(entries){
  const maxXp=Math.max(1,...entries.map(e=>e.xp)), maxDmg=Math.max(1,...entries.map(e=>e.bossDamage)), maxFreq=Math.max(1,...entries.map(e=>e.workouts));
  return entries.map(e=>({...e, score:Math.round(((e.xp/maxXp + e.bossDamage/maxDmg + e.workouts/maxFreq)/3)*100)}))
    .sort((a,b)=>b.score-a.score || b.xp-a.xp || b.workouts-a.workouts)
    .map((e,i)=>({...e, place:i+1}));
}
function monthAgg(u,ym){
  const ws=(u.workouts||[]).filter(w=>w.date.slice(0,7)===ym);
  return {missions:ws.length, volume:ws.reduce((a,w)=>a+(w.volumeKg||0),0), reps:ws.reduce((a,w)=>a+(w.repsTotal||0),0)};
}
function featProgress(u){
  const ym=new Date().toISOString().slice(0,7);
  const cur=monthAgg(u,ym);
  const days=[...(new Set((u.workouts||[]).map(w=>w.date)))].sort();
  let best=0, run=0, prev=null;
  for(const d of days){ run=(prev!==null && shiftDateStr(prev,1)===d)?run+1:1; prev=d; if(run>best) best=run; }
  const weeks={}; (u.workouts||[]).forEach(w=>{ const k=weekStartOf(w.date); (weeks[k]=weeks[k]||new Set()).add(w.date); });
  const bossWeeks=Object.values(weeks).filter(s=>s.size>=3).length;
  const recCount=Object.values(u.records||{}).reduce((a,r)=>a+['weight','reps','volume','duration','distance'].filter(k=>(r[k]||0)>0).length,0);
  const prog={reps100:cur.reps,reps600:cur.reps,reps2000:cur.reps,vol15000:Math.round(cur.volume),vol60000:Math.round(cur.volume),missoes12:cur.missions,missoes20:cur.missions,boss4:bossWeeks,streak7:best,streak30:best,recordes10:recCount,total50:(u.workouts||[]).length,total150:(u.workouts||[]).length};
  return D.FEAT_DEFS.map(f=>({id:f.id,name:f.name,target:f.target,unit:f.unit,progress:Math.min(prog[f.id]||0,f.target),earned:(prog[f.id]||0)>=f.target}));
}
function medalName(id){
  if(id.startsWith('feat-')){ const f=D.FEAT_DEFS.find(x=>x.id===id.slice(5)); return f?f.name:id; }
  if(id.startsWith('boss-')){ const b=D.BOSSES.find(x=>x.id===id.slice(5)); return b?b.name:id; }
  const a=D.LEGENDARY_ACHIEVEMENTS.find(x=>x.id===id); if(a) return a.name;
  return id;
}
function freeLimitReached(){ return !isPro() && state.user.workouts.some(w=>w.date===new Date().toISOString().slice(0,10)); }
function limitModal(){
  showModal(`<h3>${ic('crown',20)} Limite diário atingido</h3><p>Plano grátis: 1 missão por dia — a de hoje já foi. Volte amanhã ou libere tudo com o PRO.</p><div class="row"><button class="goldBtn" onclick="closeModal();state.panelView='pro';go('painel')">Quero missões ilimitadas</button><button onclick="closeModal()">Voltar</button></div>`);
}
const ICONS={
 home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>',
 sword:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20 16 8"/><path d="M14 4l6 6"/><path d="M16 8l-2-2"/><path d="M4 20l-1 1"/><path d="M20 4l-1-1"/></svg>',
 users:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 15.5c2.8.3 4.8 1.9 5.5 4.5"/></svg>',
 grid:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/></svg>',
 scroll:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/></svg>',
 hero:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="7" r="3.5"/><path d="M12 11v5"/><path d="M5 21l7-5 7 5"/><path d="M7 21v-4"/></svg>',
 dumbbell:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 8v8M4 10v4M17 8v8M20 10v4M7 12h10"/></svg>',
 trophy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 5H4a3 3 0 0 0 3 4M17 5h3a3 3 0 0 1-3 4"/><path d="M12 14v4M8 21h8M10 18h4"/></svg>',
 gem:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M12 21L8 9l4-6 4 6z"/></svg>',
 calendar:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
 chart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
 ruler:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17 17 3l4 4L7 21z"/><path d="M8 16l1.5 1.5M11 13l1.5 1.5M14 10l1.5 1.5"/></svg>',
 report:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 12h6M9 16h6"/></svg>',
 sparkles:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 4.7L18.5 9l-4.7 1.8L12 15.5l-1.8-4.7L5.5 9l4.7-1.3z"/><path d="M18.5 15l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9z"/></svg>',
 crown:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8l4 3 5-6 5 6 4-3v9H3z"/><path d="M5 21h14"/></svg>',
 gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/></svg>',
 backpack:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0v3H6z"/><path d="M4 11h16v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M9 11V7"/></svg>',
 flame:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c1 3-2 5-2 8a4.5 4.5 0 0 0 9 0c0-2-1-3.5-2-5-.5 1.5-1.5 2-2.5 2C15 6 14 4 12 3z"/></svg>',
 coin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><path d="M12 7v10M15 9.5c-.7-1-1.8-1.5-3-1.5-1.9 0-3 1-3 2.3 0 3 6 1.4 6 4.4 0 1.3-1.2 2.3-3 2.3-1.3 0-2.4-.6-3-1.5"/></svg>',
 skull:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a8 8 0 0 0-8 8c0 3 1.5 5 3.5 6V20a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1v-3c2-1 3.5-3 3.5-6a8 8 0 0 0-8-8z"/><circle cx="9" cy="11" r="1.4" fill="currentColor"/><circle cx="15" cy="11" r="1.4" fill="currentColor"/></svg>',
 timer:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/></svg>',
 lock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
 search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>',
 plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>',
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>',
 trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>',
 chevR:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
 star:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8z"/></svg>',
 skip:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 5l9 7-9 7z"/><path d="M19 5v14"/></svg>',
 // --- Ícones do protótipo (components.tsx) que faltavam: usados pelos itens de loot/equipamento e pelas telas ---
 target:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
 chain:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
 potion:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v6.34L4.72 18.1A2 2 0 0 0 6.51 21h10.98a2 2 0 0 0 1.79-2.9L14 8.34V2"/><path d="M8.5 2h7"/><path d="M7.2 15h9.6"/></svg>',
 chest:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10a9 6.5 0 0 1 18 0"/><path d="M3 10v9a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-9"/><path d="M3 13h18"/><path d="M10 13v3a2 2 0 0 0 4 0v-3"/></svg>',
 key:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="4.5"/><path d="m11 12 9.5-9.5"/><path d="m16 7 3 3"/></svg>',
 feather:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><line x1="16" x2="2" y1="8" y2="22"/><line x1="17.5" x2="9" y1="15" y2="15"/></svg>',
 heart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
 shield:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/></svg>',
 bolt:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
 scale:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/></svg>',
 globe:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>',
 moon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
 sun:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>',
 pencil:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>',
 ring:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="15" r="5.5"/><path d="m8.8 10.8 3.2-5.3 3.2 5.3"/><path d="M9.5 5.5h5"/></svg>',
 bandage:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="10" x="4" y="7" rx="5" transform="rotate(-45 12 12)"/><path d="M12 10.5h.01"/><path d="M14.5 13h.01"/><path d="M9.5 11h.01"/><path d="M12 13.5h.01"/></svg>',
 book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>',
 helm:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 20v-6a7 7 0 0 1 14 0v6"/><path d="M3 20h18"/><path d="M12 7v7"/><path d="M9.5 20v-3.5h5V20"/></svg>',
 hood:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a8 8 0 0 1 8 8c0 3.2-1.1 5.4-2.3 7.3C15.9 16.7 14 16 12 16s-3.9.7-5.7 2.3C5.1 16.4 4 14.2 4 11a8 8 0 0 1 8-8z"/><circle cx="12" cy="11" r="3.2"/></svg>',
 hat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 6.5 14.5c1.8.8 3.6 1.2 5.5 1.2s3.7-.4 5.5-1.2L12 3Z"/><path d="M12 9.5a2.2 2.2 0 0 1 2.2 2.2"/><path d="M3 19.5c3-1.3 6-2 9-2s6 .7 9 2c-3 1.3-6 2-9 2s-6-.7-9-2z"/></svg>',
 diadem:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18c0-5 3.6-9 8-9s8 4 8 9"/><path d="M3 18h18"/><circle cx="12" cy="13.5" r="1.3"/><path d="M6.5 12.5h.01"/><path d="M17.5 12.5h.01"/></svg>',
 armor:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 3.5 4.8 8 7 11.5V21h10v-9.5L19.2 8 17.5 3.5A8.5 8.5 0 0 1 12 5a8.5 8.5 0 0 1-5.5-1.5z"/><path d="M7 15.5h10"/></svg>',
 robe:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 3h5V6l3.5 3.5-2 1.8V21H8v-9.7L6 9.5 9.5 6z"/><path d="M8 15h8"/></svg>',
 cape:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3.5h8l.8 2.7C18 10 18.7 15 18.8 20.5H5.2C5.3 15 6 10 7.2 6.2z"/><path d="M8 3.5a4 2.2 0 0 0 8 0"/></svg>',
 axe:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m14.5 12.5-8 8a2.12 2.12 0 1 1-3-3l8-8"/><path d="m16 16 6-6"/><path d="m8 8 6-6"/><path d="m9 7 8 8"/><path d="m21 11-8-8"/></svg>',
 bow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 3.5c5.5 4.5 5.5 12.5 0 17"/><path d="M5.5 3.5v17"/><path d="M5.5 12H19"/><path d="m15.5 8 4 4-4 4"/><path d="M19 12l2-1.5M19 12l2 1.5"/></svg>',
 dagger:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 19.5 5.6 14 16.5 3.1a2.05 2.05 0 0 1 2.9 0l1.5 1.5a2.05 2.05 0 0 1 0 2.9L10 18.4z"/><path d="m13 7 4 4"/><path d="M3 21l2.5-2.5"/></svg>',
 mace:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="15.5" cy="8.5" r="3.8"/><path d="M13 12.5 4.5 21"/><path d="M15.5 4.7V2.5"/><path d="M19.3 8.5h2.2"/><path d="m18.2 5.8 1.6-1.6"/><path d="m12.8 5.8-1.6-1.6"/></svg>',
 staff:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21 14.5 11.5"/><circle cx="17" cy="7" r="3.5"/><path d="M17 3.5v-1"/></svg>',
 wand:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 19 9.5-9.5"/><path d="M16.5 3.5l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9z"/><path d="M19.5 12.5h.01"/><path d="M12 19.5h.01"/></svg>',
 lute:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9.5" cy="14.5" r="5.5"/><circle cx="9.5" cy="14.5" r="1.6"/><path d="m13.3 10.7 6.2-6.2"/><path d="m17.5 2.5 4 4"/><path d="M21.5 2.5v4h-4"/></svg>',
 orb:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="10" r="6"/><path d="M9.5 15.2 8.5 21h7L14.5 15.2"/><path d="M7 21h10"/></svg>',
 amulet:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 3 12 10.5 16.5 3"/><circle cx="12" cy="15" r="4.5"/><circle cx="12" cy="15" r="1.2"/></svg>',
 barbell:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12h19"/><path d="M6.5 8v8"/><path d="M10 5.5v13"/><path d="M14 5.5v13"/><path d="M17.5 8v8"/></svg>',
 chevL:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>',
 info:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>',
 heartPulse:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.2 12h6.3l.5-1 2 4.5 2-7 1.5 3.5h5.3"/></svg>',
 routines:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/></svg>',
};
// Ícone em linha com tamanho fixo (estilo Lucide do protótipo, nunca emoji).
function ic(n,s){ const svg=ICONS[n]||''; return svg.replace('<svg ', '<svg width="'+(s||16)+'" height="'+(s||16)+'" '); }
// Cor da raridade do loot (mesma do protótipo, game.ts RARITY_COLOR).
const RARITY_COLOR={comum:'#a39c8d',raro:'#7fb069',epico:'#c9a86a',lendario:'#d06a4a'};
function applyTheme(){ const th=state.user?state.user.theme:'dark'; let eff=th; if(th==='system'){ try{ eff=window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'; }catch(e){ eff='dark'; } } document.documentElement.dataset.theme=eff; }
if(window.matchMedia){ try{ window.matchMedia('(prefers-color-scheme: light)').addEventListener('change',()=>{ if(state.user && state.user.theme==='system') applyTheme(); }); }catch(e){} }
function bossPool(){ return state.user && isPro() ? D.BOSSES : D.BOSSES.filter(b=>!b.pro); }
function currentBoss(){ return D.BOSSES.find(b=>b.id===state.user.bossId)||D.BOSSES[0]; }
function isPro(){ return state.user && (state.user.proTest || state.user.plan!=='free'); }
function exById(id){ return D.EXERCISES.find(x=>x.id===id) || D.CUSTOM_EXERCISES.find(x=>x.id===id) && {id:id, name:(D.CUSTOM_EXERCISES.find(x=>x.id===id)||{}).name, muscle:(D.CUSTOM_EXERCISES.find(x=>x.id===id)||{}).muscle, measure:'weight', guide:null, custom:true} || {id:id,name:id,muscle:'',measure:'weight',guide:null}; }
function esc(s){ return String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
function avatarSVG(u,size){ const cfg=AV.normalizeAvatar(u.avatar||{}); cfg.classId=u.classId||cfg.classId; return AV.avatarSVG(cfg, u.level||1, size||150); }
function avatarOf(u){ const cfg=AV.normalizeAvatar(u.avatar||{}); cfg.classId=u.classId||cfg.classId; return cfg; }

// ---------- Perfis ----------
function defaultAvatarFor(acc){
  if(acc.email.startsWith('mah')) return {classId:acc.cls, bodyType:'feminina', skin:'#e8b08a', hairStyle:'coque-trancado', hairColor:'#f2a7c3', eyeColor:'#8a5a2e', browStyle:'natural', eyeStyle:'grande', mouthStyle:'determinada', blushStyle:'nenhuma', outfitColor:'#8a7fb5'};
  return {classId:acc.cls, bodyType:'masculina', skin:'#e8b08a', hairStyle:'curto', hairColor:'#3b2a20', eyeColor:'#4a2f1d', browStyle:'natural', eyeStyle:'grande', mouthStyle:'suave', blushStyle:'leve', outfitColor:'#4a6a8a'};
}
function seedRoutines(){
  return D.ROUTINES_SEED.map(r=>({name:r.name, exercises:r.exercises.map(e=>({id:e.exerciseId, sets:e.sets||3, reps:e.reps||10, weight:e.weightKg||0}))}));
}
// TEST-ONLY: as duas contas de teste são totalmente desbloqueadas para
// testar tudo — nível máximo (20, 8282 XP), 5000 moedas, PRO vitalício e
// todos os equipamentos/lendárias. Vale SÓ para mah@fitrpg.teste e
// ramiro@fitrpg.teste: nenhum outro e-mail é desbloqueado e as regras
// grátis/PRO de usuários reais não mudam. O SQL equivalente vive em
// supabase/unlock-test-accounts.sql (não é executado aqui).
const TEST_EMAILS=['mah@fitrpg.teste','ramiro@fitrpg.teste'];
const TEST_MAX_XP=8282; // XP do nível 20 no protótipo: round(100*19^1.5)
function isTestAccount(email){ return TEST_EMAILS.includes((email||'').toLowerCase()); }
function applyTestUnlock(u){
  if(!u || !isTestAccount(u.email)) return u;
  u.level=20; u.totalXp=TEST_MAX_XP; u.coins=5000; u.plan='pro_lifetime'; u.proTest=true;
  u.achievements=D.LEGENDARY_ACHIEVEMENTS.map(a=>a.id);
  if(!u.avatar) u.avatar={};
  u.avatar.owned=D.EQUIPMENT.map(e=>e.id);
  return u;
}
function defaultProfile(acc){
  const p={email:acc.email,name:acc.name,heroName:acc.heroName,base:acc.base,classId:acc.cls,code:acc.code,
    level:1,totalXp:0,coins:0,streak:0,plan:'pro_lifetime',proTest:true,chapter:1,cycle:1,
    bossId:'desmotivacao',bossHp:300,lang:'pt-BR',units:'metric',theme:'dark',restSeconds:90,
    avatar:AV.normalizeAvatar(defaultAvatarFor(acc)),
    equipped:{},owned:[],loot:[],medals:[],showcase:[],achievements:[],workouts:[],routines:seedRoutines(),measurements:[],bossDefeats:[],customExercises:[{id:'custom-meio-terra',name:'Meio terra',muscle:'Costas'},{id:'custom-ble',name:'Ble',muscle:'Aquecimento'}],records:{},lootClaims:[],pendingXpBoost:0,bossDamageTotal:0};
  return applyTestUnlock(p);
}
function loadDB(){
  try{ const raw=localStorage.getItem(LS_KEY); if(raw){ const parsed=JSON.parse(raw); Object.values(parsed.users||{}).forEach(u=>{ if(u && u.avatar) u.avatar=AV.normalizeAvatar(u.avatar); applyTestUnlock(u); }); if(!parsed.friendRequests) parsed.friendRequests=[]; return parsed; } }catch(e){}
  const db={users:{},friendships:{},joint:[],manualFriends:{},friendRequests:[]};
  D.TEST_ACCOUNTS.forEach(a=>{ db.users[a.email]=defaultProfile(a); });
  db.friendships['mah@fitrpg.teste']=['ramiro@fitrpg.teste'];
  db.friendships['ramiro@fitrpg.teste']=['mah@fitrpg.teste'];
  localStorage.setItem(LS_KEY,JSON.stringify(db)); return db;
}
let db = MODE==='local' ? loadDB() : {users:{},friendships:{},joint:[],manualFriends:{},friendRequests:[]};
if(!db.manualFriends) db.manualFriends={};
function saveDB(){ if(MODE==='local') localStorage.setItem(LS_KEY,JSON.stringify(db)); }
const state={user:null,tab:'home',mission:null,missionFull:false,confirmDiscard:false,restTimer:null,restLeft:0,restTotal:0,restEndsAt:0,restPhase:'idle',restPaused:false,restDone:false,restShowSettings:false,restMsg:'',filter:'Loot',socialTab:'amigos',rankTab:'geral',graphFilter:'overview',overviewMetric:'volume',exRankSort:'volume',openRoutines:true,selectedLoot:null,selectedEquip:null,shopSlot:null,shopFilter:'all',shopColor:null,shopType:null,shopLevel:null,lootFilter:'all',panelView:'menu',panelMonth:null,panelDay:null,reportMonth:null,pvpFilter:'status',proTier:'annual',editingRoutine:null,editingRoutineIdx:-1,aiSel:null,guidePlaying:true,guideRaf:null,pendingIn:[],pendingOut:[],jointResultShown:false};

// ---------- Auth ----------
function quickLogin(who){ const a=D.TEST_ACCOUNTS.find(x=>x.email.startsWith(who)); $('#email').value=a.email; $('#password').value=a.password; login(); }
async function login(){
  const email=$('#email').value.trim().toLowerCase(), pw=$('#password').value;
  if(MODE==='supabase'){
    const {data,error}=await sb.auth.signInWithPassword({email,password:pw});
    if(error){ alert('Login Supabase falhou: '+error.message+' — crie o usuário em Authentication e rode seed.sql (ver DEPLOY-FREE.md).'); return; }
    const {data:prof}=await sb.from('profiles').select('*').eq('id',data.user.id).single();
    if(!prof){ alert('Perfil não encontrado no Supabase. Rode supabase/seed.sql com o UUID deste usuário.'); return; }
    state.user=mapSupabaseProfile(prof);
    try{ await loadSupabaseData(prof.id); }catch(e){ console.warn('Não foi possível carregar os dados salvos; entrando com o perfil.', e); }
    enterApp(); return;
  }
  const acc=D.TEST_ACCOUNTS.find(a=>a.email===email);
  if(!acc || acc.password!==pw){ alert('E-mail ou senha inválidos. Use as contas de teste da tela de login.'); return; }
  sessionStorage.setItem(SES_KEY,email);
  state.user=applyTestUnlock(db.users[email]); if(state.user.avatar) state.user.avatar=AV.normalizeAvatar(state.user.avatar); saveDB(); enterApp();
}
function mapSupabaseProfile(p){
  const base=defaultProfile({email:p.email,name:p.hero_name,heroName:p.hero_name,base:p.base,cls:p.class_id,code:p.code});
  const av=AV.migrateAvatar(p.avatar||{}, p.class_id);
  const u=Object.assign(base,{heroName:p.hero_name,name:p.hero_name,base:p.base,classId:p.class_id,code:p.code,level:p.level,totalXp:p.total_xp,coins:p.coins,streak:p.streak,plan:p.plan,proTest:p.pro_test,chapter:p.chapter,cycle:p.cycle,bossId:p.boss_id,bossHp:p.boss_hp,avatar:av,supabaseId:p.id});
  return applyTestUnlock(u); // TEST-ONLY: só mah@fitrpg.teste e ramiro@fitrpg.teste
}
function logout(){ sessionStorage.removeItem(SES_KEY); state.user=null; location.reload(); }

// ---------- Supabase: carregar e salvar dados (estas funções faltavam e o login travava sem erro) ----------
async function loadSupabaseData(id){
  if(!sb) return;
  const u=state.user;
  try{ const {data}=await sb.from('routines').select('*').eq('owner',id); if(data && data.length){ u.routines=data.map(r=>({name:r.name, exercises:(r.exercises||[]).map(e=> typeof e==='string'?{id:e,sets:3,reps:10,weight:0}:{id:e.exerciseId||e.id,sets:e.sets||3,reps:e.reps||10,weight:e.weightKg||e.weight||0})})); } }catch(e){ console.warn('loadSupabaseData routines falhou', e); }
  try{ const {data}=await sb.from('workouts').select('*').eq('owner',id).order('created_at',{ascending:false}); if(data){ u.workouts=data.map(w=>({routineName:w.routine_name,date:(w.date||'').slice(0,10),xp:w.xp||0,volumeKg:Number(w.volume_kg)||0,cardioMin:w.cardio_min||0,cardioKm:Number(w.cardio_km)||0,sets:w.sets||[],bossDamage:w.boss_damage||0,bossDefeated:!!w.boss_defeated,repsTotal:0})); } }catch(e){ console.warn('loadSupabaseData workouts falhou', e); }
  try{ const {data}=await sb.from('boss_defeats').select('*').eq('owner',id); if(data){ u.bossDefeats=data.map(d=>({bossId:d.boss_id,chapter:d.chapter,cycle:d.cycle,date:(d.defeated_at||'').slice(0,10)})); } }catch(e){ console.warn('loadSupabaseData boss_defeats falhou', e); }
  try{ const {data}=await sb.from('measurements').select('*').eq('owner',id).order('date',{ascending:false}); if(data){ u.measurements=data.map(m=>({date:m.date,weight:m.weight_kg!=null?Number(m.weight_kg):null,waist:m.waist_cm!=null?Number(m.waist_cm):null,chest:null,arm:null,thigh:null,hip:null})); } }catch(e){ console.warn('loadSupabaseData measurements falhou', e); }
  try{ const {data}=await sb.from('loot_items').select('*').eq('owner',id); if(data){ u.loot=data.map(l=>{ const def=D.LOOT.find(x=>x.id===l.loot_id); return {lootId:l.loot_id,name:def?def.name:l.loot_id,bonus:def?def.bonus:'',kind:def?def.kind:'',value:def?def.value:0,value2:def?def.value2:0,used:!!l.used}; }); } }catch(e){ console.warn('loadSupabaseData loot_items falhou', e); }
  try{ const {data}=await sb.from('medals').select('*').eq('owner',id); if(data){ u.medals=data.map(m=>({id:m.medal_id,month:m.month,showcase:!!m.showcase})); } }catch(e){ console.warn('loadSupabaseData medals falhou', e); }
  // Amizades: aceitas + pedidos pendentes, com o perfil REAL de cada amigo
  // (nível, XP, classe, avatar) e os dados de treino dele (treinos, medalhas,
  // bosses derrotados) — é isso que alimenta o mini-perfil, o PvP e o ranking.
  // Mah e Ramiro já nascem como amigos aceitos no seed (status 'accepted').
  try{
    const {data}=await sb.from('friendships').select('*').or(`user_id.eq.${id},friend_id.eq.${id}`);
    if(data){
      const acceptedIds=[], inReq=[], outReq=[];
      data.forEach(f=>{
        const other=f.user_id===id?f.friend_id:f.user_id;
        if(!f.status || f.status==='accepted') acceptedIds.push(other);
        else if(f.status==='pending'){ if(f.friend_id===id) inReq.push({id:f.id,fromId:f.user_id}); else outReq.push({id:f.id,toId:f.friend_id}); }
      });
      const allIds=[...new Set([...acceptedIds,...inReq.map(r=>r.fromId),...outReq.map(r=>r.toId)])];
      let profs=[];
      if(allIds.length){
        const {data:pr}=await sb.from('profiles').select('*').in('id',allIds); profs=pr||[];
        profs.forEach(p=>{ if(p.email!==u.email) db.users[p.email]=mapSupabaseProfile(p); });
        if(acceptedIds.length){
          const emailOfOwner=oid=>(profs.find(p=>p.id===oid)||{}).email;
          const {data:wks}=await sb.from('workouts').select('*').in('owner',acceptedIds);
          (wks||[]).forEach(w=>{ const fu=db.users[emailOfOwner(w.owner)]; if(fu){ (fu.workouts=fu.workouts||[]).push({routineName:w.routine_name,date:(w.date||'').slice(0,10),xp:w.xp||0,volumeKg:Number(w.volume_kg)||0,cardioMin:w.cardio_min||0,cardioKm:Number(w.cardio_km)||0,sets:w.sets||[],bossDamage:w.boss_damage||0,bossDefeated:!!w.boss_defeated,repsTotal:0}); } });
          const {data:mds}=await sb.from('medals').select('*').in('owner',acceptedIds);
          (mds||[]).forEach(m=>{ const fu=db.users[emailOfOwner(m.owner)]; if(fu){ (fu.medals=fu.medals||[]).push({id:m.medal_id,month:m.month,showcase:!!m.showcase}); } });
          const {data:bds}=await sb.from('boss_defeats').select('*').in('owner',acceptedIds);
          (bds||[]).forEach(d=>{ const fu=db.users[emailOfOwner(d.owner)]; if(fu){ (fu.bossDefeats=fu.bossDefeats||[]).push({bossId:d.boss_id,chapter:d.chapter,cycle:d.cycle,date:(d.defeated_at||'').slice(0,10)}); } });
        }
      }
      const emailOf=fid=>(profs.find(p=>p.id===fid)||{}).email;
      db.friendships[u.email]=acceptedIds.map(emailOf).filter(Boolean);
      state.pendingIn=inReq.map(r=>({id:r.id,from:emailOf(r.fromId)})).filter(r=>r.from);
      state.pendingOut=outReq.map(r=>({id:r.id,to:emailOf(r.toId)})).filter(r=>r.to);
    }
  }catch(e){ console.warn('loadSupabaseData friendships falhou', e); }
  // Treino conjunto: convites (pending), sessões ativas e resultados.
  // Precisa da migração supabase/joint-training.sql (status + finished/result
  // + policies de leitura das séries do parceiro); sem ela, o bloco cai no
  // catch e o login continua normal — só o treino conjunto fica local.
  try{
    const {data:jws}=await sb.from('joint_workouts').select('*').or(`host_id.eq.${id},guest_id.eq.${id}`).order('created_at',{ascending:false});
    if(jws && jws.length){
      const emailOf=oid=>{ const p=Object.values(db.users).find(x=>x.supabaseId===oid); return p?p.email:null; };
      const ids=jws.map(j=>j.id);
      const {data:sets}=await sb.from('joint_sets').select('*').in('joint_id',ids);
      db.joint=jws.map(r=>{
        const hostEmail=emailOf(r.host_id), guestEmail=emailOf(r.guest_id);
        const j={id:'j-'+r.id,supabaseId:r.id,host:hostEmail,hostName:(db.users[hostEmail]||{}).heroName||hostEmail,guest:guestEmail,guestName:(db.users[guestEmail]||{}).heroName||guestEmail,routineName:'Treino conjunto — '+r.routine_name,exercises:r.exercises||[],status:r.status||'active',createdAt:r.created_at,hostFinished:r.host_finished||null,guestFinished:r.guest_finished||null,result:r.result||null,resultSeen:[],sets:{}};
        (sets||[]).filter(s=>s.joint_id===r.id).forEach(s=>{
          const em=emailOf(s.user_id); if(!em) return;
          (j.sets[em]=j.sets[em]||[]).push({exercise:s.exercise_id,reps:s.reps||0,weight:Number(s.weight_kg)||0,seconds:s.duration_s||0,km:Number(s.distance_km)||0,min:s.duration_s?Math.round(s.duration_s/60):0,kind:s.duration_s?'duration':(s.distance_km?'distance':'weight')});
        });
        return j;
      });
    }
  }catch(e){ console.warn('loadSupabaseData joint_workouts falhou (rode supabase/joint-training.sql)', e); }
}
async function supabaseInsert(table,row){
  if(!sb) return null;
  try{ const {data,error}=await sb.from(table).insert(row).select().single(); if(error){ console.warn('Supabase insert falhou em '+table, error.message); return null; } return data; }
  catch(e){ console.warn('Supabase insert falhou em '+table, e); return null; }
}
async function syncProfileToSupabase(){
  if(MODE!=='supabase'||!sb||!state.user||!state.user.supabaseId) return;
  const u=state.user;
  try{ await sb.from('profiles').update({hero_name:u.heroName,base:u.base,class_id:u.classId,level:u.level,total_xp:u.totalXp,coins:u.coins,streak:u.streak,plan:u.plan,pro_test:u.proTest,chapter:u.chapter,cycle:u.cycle,boss_id:u.bossId,boss_hp:u.bossHp,avatar:u.avatar,equipped:u.equipped||{}}).eq('id',u.supabaseId); }
  catch(e){ console.warn('syncProfileToSupabase falhou', e); }
}
async function supabaseUpdate(table,row,id){
  if(!sb) return null;
  try{ const {data,error}=await sb.from(table).update(row).eq('id',id).select().single(); if(error){ console.warn('Supabase update falhou em '+table, error.message); return null; } return data; }
  catch(e){ console.warn('Supabase update falhou em '+table, e); return null; }
}
function enterApp(){ $('#splash').classList.add('hidden'); $('#main').classList.remove('hidden'); applyTheme(); renderTabs(); go('home'); maybeShowJointResult(); }

// ---------- Navegação ----------
const TABS=[['home','Início','home'],['treino','Treino','sword'],['social','Social','users'],['painel','Painel','grid'],['historico','Histórico','scroll'],['avatar','Avatar','hero']];
function renderTabs(){ $('#tabs').innerHTML=TABS.map(([id,l,ic])=>`<button class="${state.tab===id?'on':''}" onclick="go('${id}')">${ICONS[ic]||''}${id==='treino'&&state.mission?'<span class="dot"></span>':''}${id==='social'&&(pendingIncoming().length||jointPendingIncoming().length||jointUnseenResults().length)?'<span class="dot"></span>':''}${l}</button>`).join(''); updateHeaderBadge(); }
function goPanel(view){ state.panelView=view; go('painel'); }
function go(tab){ state.tab=tab; renderTabs(); setMissionFullClass(); const v=$('#view');
  if(tab==='home') v.innerHTML=viewHome();
  if(tab==='treino') v.innerHTML=viewTreino();
  if(tab==='social') v.innerHTML=viewSocial();
  if(tab==='painel') v.innerHTML=viewPainel();
  if(tab==='historico') v.innerHTML=viewHistorico();
  if(tab==='avatar') v.innerHTML=viewAvatar();
  if(tab==='backpack') v.innerHTML=viewBackpack();
  if(tab==='settings') v.innerHTML=viewSettings();
}
function showModal(html){ $('#modalRoot').innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="sheet">${html}</div></div>`; }
function closeModal(){ clearInterval(state.restTimer); if(state.guideRaf) cancelAnimationFrame(state.guideRaf); $('#modalRoot').innerHTML=''; }
// Missão em tela cheia: quando missionFull, o CSS esconde cabeçalho e abas
// (body.mission-full) e a aba Treino mostra SÓ a missão. A flechinha volta
// à lista normal sem descartar nada; o cartão "Continuar missão" retoma.
function setMissionFullClass(){
  try{ if(document.body && document.body.classList && document.body.classList.toggle) document.body.classList.toggle('mission-full', state.tab==='treino' && !!state.mission && !!state.missionFull); }catch(e){}
}
function scrollTop(){ try{ if(window.scrollTo) window.scrollTo(0,0); }catch(e){} }
function resumeMission(){ if(!state.mission) return; state.missionFull=true; scrollTop(); go('treino'); }
function exitMissionFull(){ state.missionFull=false; state.confirmDiscard=false; scrollTop(); go('treino'); }
function openBackpackFromMission(){ state.missionFull=false; go('backpack'); }
// Começar outra rotina com uma missão em andamento: só descartando a atual
// primeiro (a Mah escolheu descartar com aviso, não bloquear em silêncio).
function askReplaceMission(nextLabel,nextCall){
  showModal(`<h3>Já há uma missão em andamento</h3><p class="muted">Você está no meio de “${esc(state.mission.routineName)}”. Para ${esc(nextLabel)}, precisa descartar a missão atual (sem XP).</p>
  <div class="row"><button class="primary" onclick="closeModal();state.mission=null;state.confirmDiscard=false;state.missionFull=false;${nextCall}">Descartar e ${esc(nextLabel)}</button><button onclick="closeModal();resumeMission()">Voltar à missão em andamento</button></div>`);
}
function resumeCardHTML(){
  const m=state.mission;
  const total=m.exercises.reduce((a,ex)=>a+ex.sets.length,0);
  const done=m.exercises.reduce((a,ex)=>a+ex.sets.filter(s=>s.done).length,0);
  const pct=total?Math.round(done/total*100):0;
  return `<div class="card resumeCard"><p class="small" style="color:var(--sage);text-transform:uppercase;letter-spacing:.08em;font-weight:700;margin:0">Missão em andamento</p>
  <h3 style="margin:4px 0">${esc(m.routineName)}</h3>
  <p class="muted small" style="margin:0">${done} de ${total} séries concluídas · toque para voltar ao treino — nada será perdido</p>
  <div class="bar"><i style="width:${pct}%"></i></div>
  <button class="primary" style="width:100%;margin-top:10px" onclick="resumeMission()">▶ Continuar missão</button></div>`;
}
function missionFullView(){
  return `<div class="missionFull"><div class="missionTop"><button class="backArrow" onclick="exitMissionFull()" aria-label="Voltar para a tela de treino">${ic('chevL',20)}<span>Treino</span></button></div>${missionView()}</div>`;
}

// ---------- Boss ----------
function bossImg(b,cls){ return `<img src="assets/boss-${b.img||b.id}.webp" alt="${esc(b.name)}" class="${cls||''}" loading="lazy">`; }
function bossArt(b){ return `<div class="bossArt" onclick="bossModal('${b.id}')" style="cursor:pointer">${bossImg(b)}<p class="muted small" style="padding:4px 8px">Toque para ver a história</p></div>`; }
function bossModal(id){ const b=D.BOSSES.find(x=>x.id===id); if(!b) return;
  const loot=D.LOOT.find(l=>l.id===b.lootId);
  showModal(`<h3>${ic('skull',18)} ${esc(b.name)}</h3><div class="bossArt tall">${bossImg(b)}</div>
  <p class="muted"><i>${esc(b.epithet||'')}</i></p>
  <p>${esc(b.story)}</p>
  <p class="muted"><i>“${esc(b.taunt)}”</i></p>
  <div class="grid2"><div class="card"><b>${ic('target',16)} Fraqueza</b><br>${esc(b.weakness)}<br><span class="small muted">+40 de dano com 3+ séries · ${bossDamage(b)} de dano por missão</span></div>
  <div class="card"><b>${ic('chest',16)} Loot</b><br>${esc(b.loot)}<br><span class="small muted">${esc(b.lootBonus||'')}</span></div></div>
  <p class="small muted">HP ${b.hp} · ${b.pro?'Boss extra PRO':'Capítulo do ciclo'}</p>
  <button class="primary" onclick="closeModal()">Fechar</button>`);
}
function chapterLoot(u,slot,weekKey){
  const b=currentBoss();
  const it=chapterLootItems(u.chapter,b.lootId).find(x=>x.slot===slot).item;
  const item={lootId:it.id,name:it.name,bonus:it.bonus,kind:it.kind,value:it.value,value2:it.value2,used:false,chapter:u.chapter,slot:slot};
  u.loot.push(item); u.lootClaims.push(weekKey+'-'+slot); return item;
}
function defeatBoss(u,b){
  u.bossDefeats.push({bossId:b.id,chapter:u.chapter,cycle:u.cycle,date:new Date().toISOString().slice(0,10)});
  const drop=D.LOOT.find(l=>l.id===b.lootId);
  if(drop) u.loot.push({lootId:drop.id,name:drop.name,bonus:drop.bonus,kind:drop.kind,value:drop.value,value2:drop.value2,used:false,chapter:u.chapter,slot:'boss'});
  u.medals.push({id:'boss-'+b.id,month:new Date().toISOString().slice(0,7),showcase:false});
  const pool=bossPool();
  const idx=pool.findIndex(x=>x.id===b.id);
  if(idx>=pool.length-1){ u.chapter=1; u.cycle++; } else u.chapter++;
  const nb=pool[(u.chapter-1)%pool.length]; u.bossId=nb.id; u.bossHp=nb.hp;
  checkAchievements(u);
}
function checkAchievements(u){
  const add=(id)=>{ if(!u.achievements.includes(id)){ u.achievements.push(id); u.medals.push({id:id,month:new Date().toISOString().slice(0,7),showcase:false}); } };
  if(u.bossDefeats.length>=12) add('bosses-12');
  if(u.bossDefeats.length>=26) add('bosses-26');
  if(u.workouts.length>=300) add('missoes-300');
  if(u.streak>=30) add('streak-30');
  if(u.streak>=60) add('streak-60');
  const ym=new Date().toISOString().slice(0,7);
  const cur=monthAgg(u,ym);
  if(cur.reps>=2000) add('reps-mes-2000');
  if(cur.missions>=20) add('missoes-mes-20');
  if(cur.volume>=60000) add('volume-mes-60000');
  if(u.totalXp>=60000) add('xp-60000');
  const vol=u.workouts.reduce((a,w)=>a+(w.volumeKg||0),0);
  if(vol>=500000) add('volume-500k');
  const recCount=Object.values(u.records||{}).reduce((a,r)=>a+['weight','reps','volume','duration','distance'].filter(k=>(r[k]||0)>0).length,0);
  if(recCount>=40) add('recordes-40');
  if(new Set(u.workouts.map(w=>w.date)).size>=250) add('dias-250');
  const weeks={}; u.workouts.forEach(w=>{ const k=weekStartOf(w.date); (weeks[k]=weeks[k]||new Set()).add(w.date); });
  const goodWeeks=Object.values(weeks).filter(s=>s.size>=3).length;
  if(goodWeeks>=52) add('ano-constante');
  // Medalhas de grandes feitos entram na vitrine quando conquistadas.
  featProgress(u).forEach(f=>{ if(f.earned && !u.medals.some(m=>m.id==='feat-'+f.id)) u.medals.push({id:'feat-'+f.id,month:ym,showcase:false}); });
}
// ---------- Home ----------
function weekDays(){ const today=new Date(); const dow=(today.getDay()+6)%7; const mon=new Date(today); mon.setDate(today.getDate()-dow); return Array.from({length:7},(_,i)=>{ const d=new Date(mon); d.setDate(mon.getDate()+i); return d; }); }
function viewHome(){
  const u=state.user, b=currentBoss();
  const lv=levelFromXp(u.totalXp);
  const days=weekDays();
  const today=new Date().toISOString().slice(0,10);
  const wk=weekStartOf(today);
  const weekWorkouts=u.workouts.filter(w=>w.date>=wk);
  const weekDaysSet=new Set(weekWorkouts.map(w=>w.date));
  const doneDays=new Set(u.workouts.map(w=>w.date));
  const hitsDone=Math.min(3,Math.round((b.hp-u.bossHp)/bossDamage(b)));
  const lootSlots=chapterLootItems(u.chapter,b.lootId);
  const volTotal=u.workouts.reduce((a,w)=>a+(w.volumeKg||0),0);
  const recCount=Object.values(u.records||{}).reduce((a,r)=>a+['weight','reps','volume','duration','distance'].filter(k=>(r[k]||0)>0).length,0);
  const quests=[
    {name:'Primeiro golpe da semana',desc:'Conclua 1 missão',cur:Math.min(weekWorkouts.length,1),tot:1,unit:'',done:weekWorkouts.length>=1,icon:'sword',color:'var(--accent)'},
    {name:'Ritmo de batalha',desc:'Treine em 3 dias na semana',cur:Math.min(weekDaysSet.size,3),tot:3,unit:' dias',done:weekDaysSet.size>=3,icon:'calendar',color:'var(--gold)'},
    {name:'Não quebre a corrente',desc:'Alcance uma sequência de 2 dias seguidos',cur:Math.min(u.streak,2),tot:2,unit:' dias',done:u.streak>=2,icon:'chain',color:'var(--gold)'},
    {name:'Golpe final',desc:'Derrote o boss deste capítulo',cur:hitsDone,tot:3,unit:'',done:u.bossHp===0,icon:'skull',color:'var(--boss)'},
  ];
  return `
  <div class="card"><div class="row"><div class="avatarWrap">${avatarSVG(u,120)}</div>
  <div><span class="small muted">${esc((D.CLASSES.find(c=>c.id===u.classId)||{}).name||u.classId)} · Capítulo ${u.chapter} · Ciclo ${u.cycle}</span><br>
  <b style="font-family:Oswald;font-size:22px;text-transform:uppercase">${esc(u.heroName)}</b><br>
  <span class="sage"><b>Nível ${lv.level}</b></span> · <span>${lv.into} / ${lv.need} XP</span></div></div>
  <div class="bar" style="margin-top:8px"><i style="width:${lv.need?Math.min(100,lv.into/lv.need*100):100}%"></i></div>
  <p class="small muted">${u.totalXp} XP no total · faltam ${lv.need-lv.into} XP para o nível ${lv.level+1}</p>
  <div class="row"><span class="pill">${ic('coin',14)} ${u.coins} moedas</span><span class="pill sage">${ic('flame',14)} Ofensiva: ${u.streak} dia(s)</span><button onclick="go('avatar')">Personalizar</button></div>
  <div class="statGrid">
    <button onclick="go('historico')">${ICONS.sword}<b>${u.workouts.length}</b>Missões feitas</button>
    <button onclick="state.panelView='stats';state.graphFilter='muscle';go('painel')">${ICONS.dumbbell}<b>${fmtKg(volTotal)}</b>Volume total</button>
    <button onclick="state.panelView='stats';state.graphFilter='exercises';go('painel')">${ICONS.trophy}<b>${recCount}</b>Recordes</button>
    <button onclick="go('backpack')">${ICONS.gem}<b>${u.loot.filter(l=>!l.used).length}</b>Itens de loot</button>
  </div>
  <button class="primary" style="margin-top:10px;width:100%" onclick="missionPopup()">${state.mission?'▶ Continuar missão':'▶ Iniciar missão de hoje'}</button></div>
  <div class="bossLoot">
    <div class="card"><div class="row between"><b>Capítulo ${u.chapter} · Boss da semana</b></div>
    ${bossArt(b)}
    <p style="font-family:Oswald;font-size:20px;text-transform:uppercase;margin:6px 0 0">${esc(b.name)}</p>
    <p class="muted small"><i>${esc(b.epithet||'')}</i></p>
    <div class="row between"><span>${ic('heart',14)} HP ${u.bossHp} / ${b.hp}</span><span>${Math.round(u.bossHp/b.hp*100)}%</span></div>
    <div class="bar hp"><i style="width:${u.bossHp/b.hp*100}%"></i></div>
    <p class="small">${[0,1,2].map(i=>`<span class="hitSq ${i<hitsDone?'done':''}">${ic('sword',11)}</span>`).join('')} ${u.bossHp===0?'Boss derrotado! O próximo capítulo começa na semana que vem.':hitsDone+' de 3 golpes dados'}</p>
    <p class="small muted">Cada missão tira ${bossDamage(b)} de HP. Faltam ${Math.ceil(u.bossHp/bossDamage(b))} para derrubar este boss. Fraqueza: ${esc(b.weakness)} (+40 com 3+ séries).</p></div>
    <div class="card"><b>${ic('chest',16)} Loot do capítulo ${u.chapter}</b>
    ${lootSlots.map(s=>{ const claimed=s.slot==='boss'?false:u.lootClaims.includes(wk+'-'+s.slot); const req=s.slot==='first'?'Faça 1 missão na semana':s.slot==='days'?'Treine em 3 dias na semana':'Vença o boss: 3 missões'; const col=RARITY_COLOR[s.item.rarity]||'#a39c8d';
      return `<div class="lootName" onclick="toggleLootDetail('cl-${s.slot}')"><span style="display:flex;gap:8px;align-items:center"><span class="lootIcon" style="color:${claimed?col:'var(--muted)'}">${ic(s.item.icon||'gem',16)}</span><span>${esc(s.item.name)}<br><span class="small" style="color:${col};font-weight:700;text-transform:uppercase">${esc(s.item.rarity)}</span></span></span><span>${claimed?ic('check',14):ic('chevR',14)}</span></div>
      <div id="loot-cl-${s.slot}" class="small muted hidden">Bônus: ${esc(s.item.bonus)}<br><span class="pill ${claimed?'sage':''}">${claimed?'Na mochila':'Bloqueado'}</span> <span class="small">${esc(req)}</span></div>`; }).join('')}
    <p class="small muted">3 itens por capítulo — pegue na mochila.</p></div>
  </div>
  <div class="card"><div class="row between"><b>Semana do capítulo ${u.chapter}</b><span class="small muted">${weekDaysSet.size} dia(s) treinado(s)</span></div>
  <div class="weekCircles">${days.map((d,i)=>{ const ds=d.toISOString().slice(0,10); const isToday=ds===today; const ini=['S','T','Q','Q','S','S','D'][i]; const lbl=isToday?'Hoje':['seg','ter','qua','qui','sex','sáb','dom'][i];
    return `<div class="weekDay"><button class="circle ${doneDays.has(ds)?'done':''} ${isToday?'today':''}" onclick="state.panelView='calendar';state.panelDay='${ds}';go('painel')">${doneDays.has(ds)?ic('check',13):ini}</button><span class="lbl">${lbl}</span></div>`; }).join('')}</div>
  <p class="small muted">Toque num dia para abrir o calendário.</p></div>
  <div class="card"><b>Missões da semana</b><div class="carousel">${quests.map(q=>`<div class="missionCard"><span class="questIcon" style="color:${q.color}">${ic(q.icon,18)}</span><b>${esc(q.name)}</b><br><span class="small muted">${esc(q.desc)}</span><br><span class="small">${q.cur}/${q.tot}${q.unit}</span><div class="bar"><i style="width:${Math.round(q.cur/q.tot*100)}%"></i></div>${q.done?'<span class="pill sage">Feita</span>':''}</div>`).join('')}</div><p class="small muted">Deslize para o lado para ver todas.</p></div>
  <details class="collapse"><summary>Últimas batalhas</summary>${u.workouts.slice(-3).reverse().map(w=>`<div class="exRow"><span>${esc(w.routineName||'Treino')}</span><span>+${w.xp} XP · ${fmtKg(w.volumeKg||0)}</span></div>`).join('')||'<p class="muted">Nenhuma missão ainda.</p>'}</details>
  ${u.showcase&&u.showcase.length?`<div class="card"><b>Vitrine de medalhas</b><div class="medalRow">${u.showcase.map(id=>`<span class="medalChip">${ic('trophy',13)} ${esc(medalName(id))}</span>`).join('')}</div></div>`:''}
  ${!isPro()?`<div class="adBox"><p class="small muted">Publicidade</p><p><b>FitRPG PRO:</b> missões ilimitadas, personal trainer de IA e zero anúncios.</p><button onclick="state.panelView='pro';go('painel')">Conhecer o PRO</button></div>`:''}`;
}
function toggleLootDetail(id){ const el=document.getElementById('loot-'+id); if(el) el.classList.toggle('hidden'); }
function missionPopup(){
  if(freeLimitReached()){ limitModal(); return; }
  const u=state.user;
  showModal(`<h3>Como você quer começar?</h3><p class="muted">Use uma build salva para começar já montada, ou monte um treino novo do zero.</p>
  ${state.mission?`<div class="exRow" onclick="closeModal();resumeMission()" style="cursor:pointer"><span><b>▶ Continuar: ${esc(state.mission.routineName)}</b><br><span class="muted small">Missão em andamento — volta de onde parou, sem perder as séries.</span></span><span class="gold">›</span></div>`:''}
  <p class="small"><b>Começar de uma build de batalha</b></p>
  ${u.routines.length?u.routines.map((r,i)=>`<div class="exRow" onclick="closeModal();startMission(${i})" style="cursor:pointer"><span><b>${esc(r.name)}</b><br><span class="muted small">${r.exercises.length} exercícios · ${r.exercises.reduce((a,e)=>a+(e.sets||3),0)} séries no total</span></span><span class="gold">›</span></div>`).join(''):'<p class="muted small">Sem builds salvas ainda. Comece um treino novo ou crie uma build na aba Treino.</p>'}
  <p class="small"><b>Ou comece do zero</b></p>
  <div class="exRow" onclick="closeModal();newCustomMission()" style="cursor:pointer"><span><b>Novo treino personalizado</b><br><span class="muted small">Você monta os exercícios agora. Ao concluir, ele fica salvo no histórico — mas não vira build.</span></span><span class="gold">›</span></div>
  <button onclick="closeModal()">Cancelar</button>`);
}
function startMissionByName(name){ const i=state.user.routines.findIndex(r=>r.name===name); if(i>=0) startMission(i); else go('treino'); }
// ---------- Treino / missão ----------
function viewTreino(){
  const u=state.user;
  // Missão em andamento em tela cheia: toma conta da aba Treino — só o
  // treino escolhido, sem a lista de builds nem a busca atrás dele.
  if(state.mission && state.missionFull) return missionFullView();
  const arrow=state.openRoutines?'⌄':'›';
  return `${state.mission?resumeCardHTML():''}<div class="card"><div class="row between" onclick="state.openRoutines=!state.openRoutines;go('treino')" style="cursor:pointer"><h3>Builds de batalha</h3><span class="gold" style="font-size:20px">${arrow}</span></div>
  <p class="small muted">Toque no nome para começar a missão. A flecha expande os exercícios.</p>
  ${state.openRoutines?u.routines.map((r,i)=>`<div class="exRow"><span onclick="confirmStart(${i})" style="cursor:pointer"><b>${esc(r.name)}</b><br><span class="muted small">${r.exercises.map(e=>esc((exById(e.id)||{}).name||e.id)).join(' · ')}</span><br><span class="muted small">${r.exercises.reduce((a,e)=>a+(e.sets||3),0)} séries no total</span></span><span><button onclick="confirmStart(${i})">Começar</button> <button onclick="editRoutine(${i})">Editar</button></span></div>`).join(''):'<p class="muted">Nenhuma rotina ainda. Crie sua primeira build — por exemplo, “Treino A” com os exercícios que você já faz.</p>'}
  ${!isPro()&&u.routines.length>=4?'<p class="small gold">Plano grátis: até 4 builds salvas. O PRO libera builds ilimitadas.</p><button onclick="state.panelView=\'pro\';go(\'painel\')">Ver planos PRO</button>':''}
  <div class="row"><button onclick="newRoutine()">+ Nova build</button><button onclick="aiTrainer()">${ic('sparkles',16)} Treinador IA (teste)</button></div></div>
  <div class="card"><button class="primary" style="width:100%" onclick="newCustomMission()">+ Criar novo treino</button><p class="small muted">Ao concluir, este treino fica salvo no histórico — mas não entra nas builds de batalha.</p></div>
  <div class="card"><h3>Buscar exercício</h3><div class="searchBox">${ic('search',18)}<input placeholder="Buscar exercício pelo nome…" oninput="searchEx(this.value)"></div><div id="exList">${exerciseList('')}</div>
  <p class="small muted"><button class="linkBtn" onclick="toggleCreateEx('treino')">+ Criar exercício por nome</button> — exercícios criados por você não têm guia de execução.</p><div id="cexBox-treino"></div></div>`;
}
// A lista fica escondida até a busca: sem consulta, nenhuma linha (protótipo).
function exerciseList(q){
  q=(q||'').trim();
  if(!q) return `<p class="small muted">Digite para buscar — ${D.EXERCISES.length} exercícios no catálogo, sem rolar a lista.</p>`;
  const list=D.EXERCISES.filter(e=>e.name.toLowerCase().includes(q.toLowerCase())).slice(0,20);
  return list.map(e=>`<div class="exRow"><span onclick="guideModal('${e.id}')" style="cursor:pointer"><b>${esc(e.name)}</b><br><span class="muted small">${e.muscle} · ${e.level||''} · ${e.equip||'Peso do corpo'}</span></span><button onclick="addToMission('${e.id}')">+ Adicionar</button></div>`).join('')||'<p class="muted">Nenhum exercício com esse nome. Você pode criar um novo logo abaixo.</p>';
}
function searchEx(q){ const el=$('#exList'); if(el) el.innerHTML=exerciseList(q); }
function confirmStart(i){ const r=state.user.routines[i];
  const plan=r.exercises.map(e=>{ const ex=exById(e.id); const m=ex.measure||'weight';
    const s=m==='distance'?'1×'+(e.sets||1)+' · 20 min · 3 km':m==='duration'?(e.sets||3)+'×60s':m==='reps'?(e.sets||3)+'×'+(e.reps||12):(e.sets||3)+'×'+(e.reps||10)+' · '+(e.weight||0)+' kg';
    return esc(ex.name)+' — '+s; }).join('<br>');
  showModal(`<h3>Começar “${esc(r.name)}” agora?</h3><p class="muted">A missão abre já montada, com os exercícios salvos nesta build.</p><p class="small">${plan}</p>
  <div class="row"><button class="primary" onclick="closeModal();startMission(${i})">Sim, começar</button><button onclick="closeModal()">Não</button></div>`);
}
function startMission(i){
  if(freeLimitReached()){ limitModal(); return; }
  const r=state.user.routines[i];
  if(state.mission){ askReplaceMission('começar “'+r.name+'”','startMission('+i+')'); return; }
  state.mission={routineName:r.name,exercises:r.exercises.map(e=>({id:e.id,sets:[],defSets:e.sets||3,defReps:e.reps||10,defWeight:e.weight||0})),day:(new Date().getDay()+6)%7+1,startedAt:Date.now()}; state.missionFull=true; scrollTop(); go('treino');
}
function newCustomMission(){
  if(freeLimitReached()){ limitModal(); return; }
  if(state.mission){ askReplaceMission('começar um treino novo','newCustomMission()'); return; }
  state.mission={routineName:'Missão de '+['segunda','terça','quarta','quinta','sexta','sábado','domingo'][(new Date().getDay()+6)%7],exercises:[],day:(new Date().getDay()+6)%7+1,custom:true,startedAt:Date.now()}; state.missionFull=true; scrollTop(); go('treino');
}
function newRoutine(){
  if(!isPro() && state.user.routines.length>=4){ alert('Limite grátis: 4 rotinas. Ative o PRO de teste em Painel > PRO.'); return; }
  state.editingRoutine={name:'',exercises:[]}; state.editingRoutineIdx=-1;
  routineEditorModal(-1);
}
// Criar exercício por nome (formulário em linha, como no protótipo —
// exercícios criados por você não têm guia de execução).
function createExFormHTML(ctx){
  return `<div class="card" style="border-color:var(--gold)"><label class="small muted">Nome do exercício</label><input id="cexName-${ctx}" placeholder="Ex.: Meio terra"><label class="small muted">Grupo muscular</label><input id="cexMuscle-${ctx}" placeholder="Ex.: Costas" value="Costas"><div class="row"><button class="primary" onclick="submitCreateEx('${ctx}')">Criar exercício</button><button onclick="toggleCreateEx('${ctx}')">Cancelar</button></div><p class="small muted">Exercícios criados por você não têm guia de execução.</p></div>`;
}
function toggleCreateEx(ctx){ const box=$('#cexBox-'+ctx); if(!box) return; box.innerHTML=box.innerHTML?'':createExFormHTML(ctx); const inp=$('#cexName-'+ctx); if(inp) inp.focus(); }
function submitCreateEx(ctx){
  const name=(($('#cexName-'+ctx)||{}).value||'').trim();
  if(!name){ alert('Dê um nome ao exercício.'); return; }
  const muscle=(($('#cexMuscle-'+ctx)||{}).value||'').trim()||'Costas';
  const id='custom-'+Date.now();
  const ex={id:id,name:name,muscle:muscle};
  state.user.customExercises.push(ex); D.CUSTOM_EXERCISES.push(ex); saveDB();
  alert('Exercício criado: '+name+' — sem guia de execução, como no protótipo.');
  if(ctx==='mission' && state.mission){ addToMission(id); return; }
  go('treino');
}
function createCustomExercise(){ toggleCreateEx('treino'); }
function addToMission(id){ if(!state.mission){ state.mission={routineName:'Novo treino personalizado',exercises:[],day:1,custom:true,startedAt:Date.now()}; } state.mission.exercises.push({id:id,sets:[],defSets:3,defReps:10,defWeight:20}); state.missionFull=true; go('treino'); }
function missionView(){
  const m=state.mission;
  const total=m.exercises.reduce((a,ex)=>a+ex.sets.length,0);
  const done=m.exercises.reduce((a,ex)=>a+ex.sets.filter(s=>s.done).length,0);
  const ready=(state.user.loot||[]).filter(l=>!l.used).length;
  return `<div class="card">
  <p class="small" style="color:var(--sage);text-transform:uppercase;letter-spacing:.08em;font-weight:700;margin:0">Missão em andamento</p>
  <h2 style="font-family:Oswald;font-size:28px;text-transform:uppercase;margin:4px 0">${esc(m.routineName)}</h2>
  <p class="muted small" style="margin-top:0">${done} de ${total} séries concluídas · cada série feita vale XP</p>
  <button class="restBtn" onclick="openRest(false)">${ic('timer',20)}<span><b>Descanso</b> <span class="muted">· padrão ${fmtRestDur(state.user.restSeconds||90)}</span></span><span style="margin-left:auto;color:var(--muted)">${ic('chevR',16)}</span></button>
  <button class="backpackWide" onclick="openBackpackFromMission()">${ic('backpack',20)} Abrir mochila${ready?` <span class="pill">${ready}</span>`:''}</button>
  ${m.exercises.map((ex,ei)=>{ const e=exById(ex.id);
    return `<section style="margin-top:16px"><div class="row between"><h3 style="margin:0"><button class="exNameBtn" onclick="guideModal('${e.id}')">${esc(e.name)}</button></h3><span class="small muted">${esc(e.muscle)} · <button class="linkBtn" onclick="guideModal('${e.id}')">Ver execução</button></span></div>
    ${ex.sets.map((s,si)=>setRowHTML(ei,si,s,e)).join('')}
    <button class="addSetBtn" onclick="addSet(${ei})">${ic('plus',16)} Série</button></section>`; }).join('')||'<p class="muted">Adicione exercícios pela busca abaixo.</p>'}
  <div style="margin-top:18px"><p class="small" style="font-weight:700">Adicionar exercício ao treino</p>
  <div class="searchBox">${ic('search',18)}<input placeholder="Buscar exercício pelo nome…" oninput="missionSearchEx(this.value)"></div>
  <div id="missionExList"><p class="small muted">Digite para buscar</p></div>
  <button class="linkBtn" onclick="toggleCreateEx('mission')">Não achou o exercício? Criar um novo</button>
  <div id="cexBox-mission"></div></div>
  <button class="primary" style="width:100%;margin-top:18px;padding:14px;font-size:18px;font-family:Oswald;text-transform:uppercase;letter-spacing:.03em" ${done===0?'disabled':''} onclick="finishMission()">Concluir missão</button>
  ${done===0?'<p class="small muted" style="text-align:center">Marque pelo menos uma série como feita para concluir.</p>':''}
  <div style="text-align:center;margin-top:12px">${state.confirmDiscard?`<span class="small" style="color:var(--terra)">Descartar sem XP?</span> <button onclick="discardMission()">Sim, descartar</button> <button onclick="cancelDiscard()">Voltar</button>`:`<button class="linkBtn muted" onclick="askDiscard()">Descartar treino</button>`}</div>
  </div>`;
}
function setLabel(s){ if(s.kind==='distance') return (s.min||0)+' min · '+(s.km||0)+' km'; if(s.kind==='duration') return (s.seconds||0)+'s'; if(s.kind==='reps') return (s.reps||0)+' reps'; return (s.reps||0)+'×'+(s.weight||0)+' kg'; }
// Uma linha por série (protótipo SetRow): número, campos conforme a medida,
// botão de marcar feita (abre o descanso) e lixeira para remover a série.
function setRowHTML(ei,si,s,e){
  const m=e.measure||'weight';
  let inputs='';
  if(m==='distance'){
    inputs=`<label class="setField"><input id="distMin-${ei}-${si}" type="number" inputmode="numeric" min="0" value="${s.min||0}" onchange="setDistanceField(${ei},${si})" aria-label="Duração em minutos"></label><span class="unit">min</span>
    <label class="setField"><input id="distKm-${ei}-${si}" type="number" inputmode="decimal" min="0" step="0.1" value="${s.km||0}" onchange="setDistanceField(${ei},${si})" aria-label="Distância em km"></label><span class="unit">km</span>`;
  } else if(m==='duration'){
    inputs=`<label class="setField"><input id="durMin-${ei}-${si}" type="number" inputmode="numeric" min="0" value="${Math.floor((s.seconds||0)/60)}" onchange="setDurationField(${ei},${si})" aria-label="Duração em minutos"></label><span class="unit">min</span>
    <label class="setField"><input id="durSec-${ei}-${si}" type="number" inputmode="numeric" min="0" max="59" value="${(s.seconds||0)%60}" onchange="setDurationField(${ei},${si})" aria-label="Duração em segundos"></label><span class="unit">seg</span>`;
  } else if(m==='reps'){
    inputs=`<label class="setField"><input type="number" inputmode="numeric" min="0" value="${s.reps||0}" onchange="setField(${ei},${si},'reps',this.value)" aria-label="Repetições"></label><span class="unit">reps</span>`;
  } else {
    inputs=`<label class="setField"><input type="number" inputmode="numeric" min="0" value="${s.reps||0}" onchange="setField(${ei},${si},'reps',this.value)" aria-label="Repetições"></label><span class="unit">reps</span>
    <label class="setField"><input type="number" inputmode="decimal" min="0" step="0.5" value="${s.weight||0}" onchange="setField(${ei},${si},'weight',this.value)" aria-label="Carga em kg"></label><span class="unit">kg</span>`;
  }
  return `<div class="setRow ${s.done?'done':''}"><span class="num">${si+1}</span>${inputs}
  <button class="setCheck ${s.done?'done':''}" onclick="toggleSetDone(${ei},${si})" aria-label="${s.done?'Desmarcar série '+(si+1):'Marcar série '+(si+1)+' como feita'}" aria-pressed="${!!s.done}">${ic('check',20)}</button>
  <button class="setTrash" onclick="removeSet(${ei},${si})" aria-label="Remover série ${si+1}">${ic('trash',16)}</button></div>`;
}
function setField(ei,si,field,val){ const s=state.mission.exercises[ei].sets[si]; if(!s) return; s[field]=Math.max(0,parseFloat(val)||0); }
function setDurationField(ei,si){ const s=state.mission.exercises[ei].sets[si]; if(!s) return; const mn=Math.max(0,parseInt(($('#durMin-'+ei+'-'+si)||{}).value||'0',10)); const sc=Math.max(0,Math.min(59,parseInt(($('#durSec-'+ei+'-'+si)||{}).value||'0',10))); s.seconds=mn*60+sc; }
function setDistanceField(ei,si){ const s=state.mission.exercises[ei].sets[si]; if(!s) return; s.min=Math.max(0,parseInt(($('#distMin-'+ei+'-'+si)||{}).value||'0',10)); s.km=Math.max(0,parseFloat(($('#distKm-'+ei+'-'+si)||{}).value||'0')); }
// Valores iniciais de uma série nova (protótipo planItemDefaults): distância
// 20 min · 2 km; duração 60 s; só reps 12; força reps da rotina e carga da
// rotina (ou 20 kg quando a rotina não define carga).
function defaultSetFor(ex,e){
  const m=e.measure||'weight';
  if(m==='distance') return {kind:'distance',min:20,km:2,reps:0,weight:0,done:false};
  if(m==='duration') return {kind:'duration',seconds:60,reps:0,weight:0,done:false};
  if(m==='reps') return {kind:'reps',reps:12,weight:0,done:false};
  return {kind:'weight',reps:ex.defReps||10,weight:ex.defWeight||20,done:false};
}
function addSet(ei){
  const ex=state.mission.exercises[ei]; const e=exById(ex.id);
  const last=ex.sets[ex.sets.length-1];
  // "+ Série" copia a última série (protótipo); sem série anterior, usa o padrão.
  ex.sets.push(last?Object.assign({},last,{done:false}):defaultSetFor(ex,e));
  go('treino');
}
function toggleSetDone(ei,si){
  const s=state.mission.exercises[ei].sets[si]; if(!s) return;
  s.done=!s.done;
  if(s.done){ openRest(true); return; } // marcar feita abre o descanso sozinho
  go('treino');
}
function removeSet(ei,si){ const ex=state.mission.exercises[ei]; if(si==null){ ex.sets.pop(); } else { ex.sets.splice(si,1); } go('treino'); }
function askDiscard(){ state.confirmDiscard=true; go('treino'); }
function cancelDiscard(){ state.confirmDiscard=false; go('treino'); }
function discardMission(){ state.mission=null; state.missionFull=false; state.confirmDiscard=false; closeModal(); go('treino'); }
function missionSearchEx(q){
  const el=$('#missionExList'); if(!el) return;
  q=(q||'').trim();
  if(!q){ el.innerHTML='<p class="small muted">Digite para buscar</p>'; return; }
  const list=D.EXERCISES.filter(e=>e.name.toLowerCase().includes(q.toLowerCase())).slice(0,10);
  el.innerHTML=list.map(e=>`<div class="exRow"><span onclick="guideModal('${e.id}')" style="cursor:pointer"><b>${esc(e.name)}</b><br><span class="muted small">${e.muscle}</span></span><button onclick="addToMission('${e.id}')">+ Adicionar</button></div>`).join('')||'<p class="muted">Nenhum exercício com esse nome.</p>';
}
function fmtRest(s){ return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); }
function fmtRestDur(s){ if(s<60) return s+'s'; const m=Math.floor(s/60), r=s%60; return r===0?m+' min':m+':'+String(r).padStart(2,'0'); }
// Descanso (protótipo RestTimerPopup): o cronômetro NÃO fica sempre
// visível — vive num pop-up que abre sozinho ao marcar uma série como feita
// e pode ser aberto à mão pelo botão fino "Descanso". Ao zerar, vibra e
// notifica (mesmo com a tela bloqueada) e mostra "Vai!". A contagem usa o
// horário de término, então acorda certa mesmo após segundo plano.
const REST_PRESETS=[30,60,90,120,180,300];
const REST_CIRC=2*Math.PI*52;
function openRest(auto){
  const def=state.user.restSeconds||90;
  state.restShowSettings=false; state.restMsg='';
  if(auto){ startRestCountdown(def); return; }
  state.restPhase='idle'; state.restLeft=def; state.restTotal=def;
  renderRestModal();
}
function restRingHTML(){
  const done=state.restPhase==='done';
  const left=state.restPhase==='idle'?(state.user.restSeconds||90):state.restLeft;
  const prog=state.restTotal>0?Math.max(0,Math.min(1,left/state.restTotal)):1;
  return `<div style="display:flex;flex-direction:column;align-items:center;margin-top:8px"><div style="position:relative;width:132px;height:132px">
  <svg width="132" height="132" viewBox="0 0 132 132"><circle cx="66" cy="66" r="52" fill="none" stroke="var(--line)" stroke-width="8"/><circle id="restRingFg" cx="66" cy="66" r="52" fill="none" stroke="${done?'var(--gold)':'var(--sage)'}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${REST_CIRC.toFixed(1)}" stroke-dashoffset="${(REST_CIRC*(1-(state.restPhase==='idle'?1:prog))).toFixed(1)}" transform="rotate(-90 66 66)"/></svg>
  <span id="restClock" style="position:absolute;inset:0;display:grid;place-items:center;font-family:Oswald;font-size:34px;color:${done?'var(--gold)':'var(--text)'}">${done?'Vai!':fmtRest(left)}</span></div>
  ${state.restPhase==='idle'?'<p class="small muted" style="text-align:center" id="restHint">Começa sozinho ao concluir uma série — ou inicie agora:</p>':''}
  ${done?'<p class="small gold" style="text-align:center"><b>Descanso acabou! Hora da próxima série.</b></p>':''}</div>`;
}
function renderRestModal(){
  const def=state.user.restSeconds||90;
  const ph=state.restPhase;
  const counting=ph==='counting'||ph==='paused';
  const done=ph==='done';
  showModal(`<div class="row between"><p class="small muted" style="text-transform:uppercase;letter-spacing:.08em;font-weight:700;margin:0">Descanso · padrão ${fmtRestDur(def)}</p><button onclick="closeModal()" aria-label="Fechar" style="min-height:36px">×</button></div>
  ${restRingHTML()}
  ${ph==='idle'?`<div class="row" style="justify-content:center;margin-top:10px">${REST_PRESETS.map(p=>`<button onclick="startRest(${p})" style="${p===def?'background:var(--sage);color:var(--sage-ink);border-color:var(--sage);font-weight:700':''}">${fmtRestDur(p)}</button>`).join('')}</div>`:''}
  ${counting?`<div class="row" style="justify-content:center;margin-top:10px"><button onclick="restAdd()">+30s</button><button onclick="restPauseToggle()" id="restPauseBtn">${ph==='counting'?'Pausar':'Continuar'}</button><button class="primary" onclick="closeModal()">${ic('skip',16)} Pular</button></div>`:''}
  ${done?`<button class="goldBtn" style="width:100%;margin-top:10px;padding:12px;font-size:18px;font-family:Oswald;text-transform:uppercase" onclick="closeModal()">Vai!</button>`:''}
  ${!counting?`<div style="margin-top:14px;border-top:1px solid var(--line);padding-top:10px">
    <button onclick="toggleRestSettings()">${ic('gear',16)} Tempo padrão de descanso</button>
    ${state.restShowSettings?`<p class="small muted">É o tempo que o cronômetro usa ao concluir cada série.</p>
    <div class="row">${REST_PRESETS.map(p=>`<button onclick="saveRestPreset(${p})" style="${p===def?'background:var(--sage);color:var(--sage-ink);border-color:var(--sage);font-weight:700':''}">${fmtRestDur(p)}</button>`).join('')}</div>
    <div class="row" style="margin-top:8px"><input id="restCustom" type="number" min="10" max="3600" value="${def}" placeholder="Ex.: 75" style="width:120px"><button onclick="saveRestDefault()">Salvar</button></div>
    <p class="small muted">Tempo específico (segundos), de 10 a 3600.</p>
    ${state.restMsg?`<p class="small sage">${esc(state.restMsg)}</p>`:''}`:''}
  </div>`:''}
  <p class="small muted" style="text-align:center">Ao zerar, vibra e avisa — mesmo com a tela bloqueada.</p>`);
}
function toggleRestSettings(){ state.restShowSettings=!state.restShowSettings; state.restMsg=''; renderRestModal(); }
function startRestCountdown(sec){
  try{ if(typeof Notification!=='undefined' && Notification.permission==='default') Notification.requestPermission().catch(()=>{}); }catch(e){}
  state.restTotal=sec; state.restLeft=sec; state.restEndsAt=Date.now()+sec*1000;
  state.restPhase='counting'; state.restDone=false;
  renderRestModal(); startRestTimer();
}
function startRest(sec){ startRestCountdown(sec); }
function startRestTimer(){
  clearInterval(state.restTimer);
  state.restTimer=setInterval(()=>{
    if(state.restPhase!=='counting') return;
    const remain=Math.max(0,Math.ceil((state.restEndsAt-Date.now())/1000));
    state.restLeft=remain;
    const clock=$('#restClock'); if(clock) clock.textContent=fmtRest(remain);
    const fg=$('#restRingFg'); if(fg) fg.setAttribute('stroke-dashoffset',(REST_CIRC*(1-(state.restTotal>0?remain/state.restTotal:0))).toFixed(1));
    if(remain<=0){
      state.restPhase='done'; state.restDone=true; clearInterval(state.restTimer);
      try{ if(navigator.vibrate) navigator.vibrate([220,90,220]); }catch(e){}
      try{ if(typeof Notification!=='undefined' && Notification.permission==='granted') new Notification('Descanso acabou!',{body:'Hora da próxima série.',tag:'fitrpg-rest-timer'}); }catch(e){}
      renderRestModal();
    }
  },200);
}
function restAdd(){
  state.restLeft+=30; state.restTotal+=30;
  if(state.restPhase==='counting') state.restEndsAt+=30000;
  else if(state.restPhase==='done'){ state.restPhase='counting'; state.restEndsAt=Date.now()+state.restLeft*1000; startRestTimer(); }
  const clock=$('#restClock'); if(clock) clock.textContent=fmtRest(state.restLeft);
  const fg=$('#restRingFg'); if(fg) fg.setAttribute('stroke-dashoffset',(REST_CIRC*(1-(state.restTotal>0?state.restLeft/state.restTotal:0))).toFixed(1));
  if(state.restPhase==='done') renderRestModal();
}
function restPauseToggle(){
  if(state.restPhase==='counting'){ state.restPhase='paused'; clearInterval(state.restTimer); }
  else if(state.restPhase==='paused'){ state.restPhase='counting'; state.restEndsAt=Date.now()+state.restLeft*1000; startRestTimer(); }
  else return;
  renderRestModal();
}
function saveRestPreset(sec){ state.user.restSeconds=sec; saveDB(); syncProfileToSupabase(); state.restMsg='Padrão salvo: '+fmtRestDur(sec)+'.'; state.restLeft=sec; state.restTotal=sec; renderRestModal(); }
function saveRestDefault(){
  const v=parseInt((($('#restCustom')||{}).value||''),10);
  if(!v||v<10||v>3600){ state.restMsg='Escolha entre 10 e 3600 segundos.'; renderRestModal(); return; }
  state.user.restSeconds=v; saveDB(); syncProfileToSupabase();
  state.restMsg='Padrão salvo: '+fmtRestDur(v)+'.'; state.restLeft=v; state.restTotal=v; renderRestModal();
}
// Recompensa de uma missão (fórmula do servidor, actions.ts): +50 base; por
// série feita: distância: +10 + min + 5×km · duração: +10 + ceil(seg/30)×2 ·
// força/reps: +10 + reps. Cada recorde novo: +25. Impulso de loot: +pct% uma
// vez, teto 100%. Moedas: 20 + 2×séries + 10×recordes. Dano ao boss: HP/3
// (+40 com 3+ séries do grupo da fraqueza). Aplica tudo no perfil (XP,
// moedas, recordes, boss, loot do capítulo, conquistas) e devolve o resumo —
// usado tanto pela missão solo (finishMission) quanto pela conjunta
// (finishJointMission): cada um ganha o seu próprio XP/dano, como hoje.
function applyMissionRewards(m){
  const u=state.user, b=currentBoss();
  const today=new Date().toISOString().slice(0,10);
  const wk=weekStartOf(today);
  let xp=50, vol=0, cardioMin=0, cardioKm=0, repsTotal=0, setsByMuscle={}, prCount=0, doneSets=0;
  const newRecords=[];
  const bestNow={};
  const track=(exId,s)=>{ const cur=bestNow[exId]||(bestNow[exId]={weight:0,reps:0,volume:0,duration:0,distance:0});
    cur.weight=Math.max(cur.weight,s.weight||0); cur.reps=Math.max(cur.reps,s.reps||0);
    cur.volume=Math.max(cur.volume,(s.reps||0)*(s.weight||0)); cur.duration=Math.max(cur.duration,s.seconds||0); cur.distance=Math.max(cur.distance,s.km||0); };
  // Só séries marcadas como feitas contam (protótipo: finishWorkout usa
  // doneSets = sets.filter(s => s.done) para XP, moedas e recordes).
  const doneExercises=m.exercises.map(ex=>({id:ex.id,sets:ex.sets.filter(s=>s.done),defSets:ex.defSets,defReps:ex.defReps,defWeight:ex.defWeight}));
  doneExercises.forEach(ex=>{ const e=exById(ex.id); ex.sets.forEach(s=>{
    doneSets++;
    if((s.km||0)>0){ xp+=10+Math.round(s.min||0)+Math.round((s.km||0)*5); cardioMin+=(s.min||0); cardioKm+=(s.km||0); }
    else if((s.seconds||0)>0 && !s.reps && !s.weight){ xp+=10+Math.ceil((s.seconds||0)/30)*2; }
    else { xp+=10+(s.reps||0); vol+=(s.reps||0)*(s.weight||0); }
    repsTotal+=s.reps||0;
    if(e) setsByMuscle[e.muscle]=(setsByMuscle[e.muscle]||0)+1;
    track(ex.id,s);
  }); });
  for(const [exId,cur] of Object.entries(bestNow)){
    const prev=u.records[exId]||{weight:0,reps:0,volume:0,duration:0,distance:0};
    const kinds=[['weight','kg'],['reps','reps'],['volume','kg'],['duration','s'],['distance','km']];
    for(const [k,unit] of kinds){ if(cur[k]>prev[k] && cur[k]>0){ prCount++; xp+=25; const e=exById(exId); newRecords.push(esc(e.name)+' — novo recorde ('+k+'): '+cur[k]+' '+unit); } }
    u.records[exId]=cur;
  }
  const boostPct=Math.max(0,Math.min(100,u.pendingXpBoost||0));
  const boostBonus=boostPct>0?Math.round(xp*boostPct/100):0; xp+=boostBonus; u.pendingXpBoost=0;
  const coins=20+doneSets*2+prCount*10;
  let dmg=bossDamage(b); if((setsByMuscle[b.weakness]||0)>=3) dmg+=40;
  u.totalXp+=xp; u.coins+=coins;
  u.workouts.push({routineName:m.routineName,date:today,xp:xp,volumeKg:vol,cardioMin:Math.round(cardioMin*10)/10,cardioKm:Math.round(cardioKm*100)/100,day:m.day||1,repsTotal:repsTotal,sets:doneExercises,coins:coins,prCount:prCount});
  u.streak=calcStreak(u);
  const lv=levelFromXp(u.totalXp); const leveledUp=lv.level>u.level; u.level=lv.level;
  u.bossHp=Math.max(0,u.bossHp-dmg); u.bossDamageTotal=(u.bossDamageTotal||0)+dmg;
  const defeated=u.bossHp===0;
  const weekWorkouts=u.workouts.filter(w=>w.date>=wk).length;
  const weekDays=new Set(u.workouts.filter(w=>w.date>=wk).map(w=>w.date)).size;
  let lootMsg='';
  if(weekWorkouts>=1 && !u.lootClaims.includes(wk+'-first')){ const it=chapterLoot(u,'first',wk); lootMsg+='<br>Loot: '+esc(it.name)+' ('+esc(it.bonus)+')'; }
  if(weekDays>=3 && !u.lootClaims.includes(wk+'-days')){ const it=chapterLoot(u,'days',wk); lootMsg+='<br>Loot (3 dias na semana): '+esc(it.name); }
  if(defeated){ defeatBoss(u,b); lootMsg+='<br><b>'+t('bossDown')+'</b> '+esc(b.name)+' — loot: '+esc(b.loot); }
  checkAchievements(u);
  const durationMin=m.startedAt?Math.max(1,Math.round((Date.now()-m.startedAt)/60000)):0;
  return {xp:xp,vol:vol,cardioMin:cardioMin,cardioKm:cardioKm,repsTotal:repsTotal,doneSets:doneSets,prCount:prCount,coins:coins,dmg:dmg,defeated:defeated,leveledUp:leveledUp,newRecords:newRecords,lootMsg:lootMsg,boostPct:boostPct,boostBonus:boostBonus,doneExercises:doneExercises,durationMin:durationMin,date:today,bossId:b.id};
}
function recordWorkoutSupabase(m,s,u){
  if(MODE!=='supabase' || !state.user.supabaseId) return;
  supabaseInsert('workouts',{owner:state.user.supabaseId,routine_name:m.routineName,xp:s.xp,volume_kg:s.vol,cardio_min:s.cardioMin,cardio_km:s.cardioKm,sets:s.doneExercises,boss_damage:s.dmg,boss_defeated:s.defeated});
  if(s.defeated) supabaseInsert('boss_defeats',{owner:state.user.supabaseId,boss_id:s.bossId,chapter:u.chapter,cycle:u.cycle});
  syncProfileToSupabase();
}
function finishMission(){
  const m=state.mission, u=state.user;
  if(m.jointId){ finishJointMission(); return; }
  const s=applyMissionRewards(m);
  saveDB(); state.mission=null; state.missionFull=false; closeModal(); go('treino'); // volta à lista normal atrás do modal de resultado
  recordWorkoutSupabase(m,s,u);
  showModal(`<h3>${t('missionDone')}</h3><p style="font-size:34px;text-align:center" class="sage"><b>+${s.xp} XP</b></p>
  ${s.boostPct>0?`<p class="small gold" style="text-align:center">Impulso de loot (+${s.boostPct}%): +${s.boostBonus} XP extras</p>`:''}
  ${s.leveledUp?`<p class="sage" style="text-align:center"><b>Subiu para o nível ${u.level}!</b></p>`:''}
  ${s.defeated?`<p class="terra" style="text-align:center"><b>O boss caiu nesta semana!</b></p>`:''}
  <div class="grid2"><div class="card">${ic('coin',16)} Moedas<br><b>+${s.coins}</b></div><div class="card">${ic('trophy',16)} Recordes<br><b>${s.prCount}</b></div><div class="card">Volume<br><b>${fmtKg(s.vol)}</b></div><div class="card">Dano ao boss<br><b>${s.dmg}</b></div></div>
  ${s.cardioMin>0||s.cardioKm>0?`<p class="small muted">Cardio: ${s.cardioMin} min · ${s.cardioKm} km</p>`:''}
  ${s.newRecords.length?'<p class="small gold">'+s.newRecords.join('<br>')+'</p>':''}
  ${s.lootMsg?`<p class="small">${s.lootMsg}</p>`:''}
  <div class="row"><button class="primary" onclick="closeModal();go('home')">Voltar ao início</button><button onclick="closeModal();go('backpack')">Abrir mochila</button></div>`);
}
// Concluir a parte de UM dos dois no treino conjunto: o XP/dano ao boss é
// o da própria missão (applyMissionRewards, igual à solo) e as séries ficam
// guardadas por dono. Terminar primeiro NÃO encerra para o outro: quem
// termina vê "aguardando o parceiro"; quando o segundo termina, o resultado
// comparativo é montado e mostrado aos dois (ao segundo, na hora; ao
// primeiro, como notificação ao abrir o app / no Social e no Histórico).
function finishJointMission(){
  const m=state.mission, u=state.user;
  const j=db.joint.find(x=>x.id===m.jointId);
  const s=applyMissionRewards(m);
  saveDB(); state.mission=null; state.missionFull=false; closeModal();
  recordWorkoutSupabase(m,s,u);
  if(!j){ go('treino'); return; }
  const mySets=[];
  s.doneExercises.forEach(ex=>ex.sets.forEach(set=>mySets.push({exercise:ex.id,reps:set.reps||0,weight:set.weight||0,seconds:set.seconds||0,min:set.min||0,km:set.km||0,kind:set.kind||'weight'})));
  j.sets[u.email]=mySets;
  const fin={xp:s.xp,volumeKg:s.vol,repsTotal:s.repsTotal,sets:s.doneSets,cardioMin:Math.round(s.cardioMin*10)/10,cardioKm:Math.round(s.cardioKm*100)/100,durationMin:s.durationMin,coins:s.coins,prCount:s.prCount,date:s.date};
  const meIsHost=j.host===u.email;
  if(meIsHost) j.hostFinished=fin; else j.guestFinished=fin;
  const both=!!(j.hostFinished && j.guestFinished);
  if(both){ j.result=buildJointResult(j); j.status='done'; j.resultSeen=[u.email]; }
  saveDB();
  if(MODE==='supabase' && j.supabaseId){
    mySets.forEach(set=>supabaseInsert('joint_sets',{joint_id:j.supabaseId,user_id:state.user.supabaseId,exercise_id:set.exercise,reps:set.reps,weight_kg:set.weight,duration_s:(set.seconds||0)+(set.min?set.min*60:0),distance_km:set.km||0}));
    supabaseUpdate('joint_workouts',{status:j.status,host_finished:j.hostFinished,guest_finished:j.guestFinished,result:j.result,finished_at:both?new Date().toISOString():null},j.supabaseId);
  }
  if(both){ go('social'); showJointResult(j.id); return; }
  const otherName=meIsHost?j.guestName:j.hostName;
  go('social');
  showModal(`<h3>${t('missionDone')} — +${s.xp} XP</h3><p>Você terminou o treino conjunto <b>${esc(j.routineName)}</b>!</p><p class="muted">Volume: <b>${fmtKg(s.vol)}</b> · ${s.doneSets} séries · ${s.repsTotal} reps · ${s.durationMin} min</p><p><b>Aguardando ${esc(otherName)} terminar…</b></p><p class="small muted">Assim que os dois terminarem, vocês recebem o resultado comparativo do treino — e ele fica salvo no Histórico para rever quando quiser.</p><div class="row"><button class="primary" onclick="closeModal();go('social')">Ok</button><button onclick="closeModal();openJoint('${j.id}')">Ver o treino conjunto</button></div>`);
}

// ---------- Guia de exercício (bonequinho animado, protótipo diagrams.tsx) ----------
function guideTemplateFor(e){
  if(!e || !e.guide) return null;
  return GUIDES[e.guide] || null;
}
function guideModal(id){
  const e=exById(id); if(!e) return;
  if(e.custom){ showModal(`<h3>${esc(e.name)}</h3><p class="muted">Exercício criado por você — sem guia de execução.</p><button onclick="closeModal()">Fechar</button>`); return; }
  const tpl=guideTemplateFor(e);
  if(!tpl){ showModal(`<h3>${esc(e.name)}</h3><p class="muted">Guia em breve.</p><button onclick="closeModal()">Fechar</button>`); return; }
  const steps=(e.how||'').split('. ').filter(Boolean).map(s=>s.replace(/\.$/,''));
  state.guidePlaying=!window.matchMedia || !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  showModal(`<p class="small muted">Guia do exercício</p><h3>${esc(e.name)}</h3>
  <div class="row"><span class="pill">${esc(e.muscle)}</span><span class="pill">${esc(e.equip||'Peso do corpo')}</span><span class="pill">${esc(e.level||'')}</span></div>
  <div class="stickWrap"><svg id="guideSvg" class="stick" viewBox="0 0 170 190" style="height:220px"></svg>
  <div class="guideBtns"><button id="guidePlayBtn" onclick="toggleGuidePlay()">${state.guidePlaying?'❚❚ Pausar animação':'▶ Reproduzir animação'}</button></div>
  <div class="bar"><i id="guideBar" style="width:0%;background:#4a7c59"></i></div>
  <p class="guidePhase" id="guidePhase">1 · Posição inicial</p></div>
  <div class="card"><b>1 · Posição inicial</b><p class="small">${esc(tpl.capStart)}</p></div>
  <div class="card"><b>2 · Posição final</b><p class="small">${esc(tpl.capEnd)}</p></div>
  ${steps.length?`<div class="card"><b>Como executar</b><ol class="small">${steps.map(s=>`<li>${esc(s)}.</li>`).join('')}</ol></div>`:''}
  <div class="card" style="background:var(--sage-dim)"><b>Dica de execução</b><p class="small">${esc(D.PATTERN_CUES[e.pattern]||'Execute com controle, sentindo o grupo muscular trabalhar.')}</p></div>
  <p class="muted small">Desenhos de contorno animados a partir das poses reais de execução (base Free Exercise DB).</p>
  <button onclick="closeModal()">Fechar</button>`);
  startGuideAnim(tpl);
}
function toggleGuidePlay(){ state.guidePlaying=!state.guidePlaying; const b=$('#guidePlayBtn'); if(b) b.textContent=state.guidePlaying?'❚❚ Pausar':'▶ Reproduzir'; }
function smooth(x){ return x*x*(3-2*x); }
function cyclePhase(ct){ if(ct<0.36) return smooth(ct/0.36); if(ct<0.5) return 1; if(ct<0.86) return 1-smooth((ct-0.5)/0.36); return 0; }
function tri(x){ x=x-Math.floor(x); return x<0.5? x*2 : 2-x*2; }
function lpPt(a,b,t){ return [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t]; }
function startGuideAnim(tpl){
  const svg=$('#guideSvg'); if(!svg) return;
  const CYCLE=2600; let start=performance.now(); let frozenAt=null;
  const INK='#2b2721', EQUIP='#7d7462', FAINT='#9a917c';
  function draw(now){
    if(!document.body.contains(svg)){ return; }
    if(!state.guidePlaying){ if(frozenAt===null) frozenAt=now; }
    else if(frozenAt!==null){ start+=now-frozenAt; frozenAt=null; }
    const ct=((now-start)%CYCLE)/CYCLE;
    let t, pose, farPose=null;
    if(tpl.gait){
      t=ct;
      pose={}; Object.keys(tpl.start).forEach(k=>{ pose[k]=lpPt(tpl.start[k],tpl.end[k],tri(ct)); });
      farPose={}; Object.keys(tpl.start).forEach(k=>{ pose[k]=pose[k]; farPose[k]=lpPt(tpl.start[k],tpl.end[k],tri(ct+0.5)); });
      const bob=-1.8*(0.5-0.5*Math.cos(ct*Math.PI*4));
      Object.keys(pose).forEach(k=>{ pose[k]=[pose[k][0],pose[k][1]+bob]; farPose[k]=[farPose[k][0],farPose[k][1]+bob]; });
    } else {
      t=cyclePhase(ct);
      pose={}; Object.keys(tpl.start).forEach(k=>{ pose[k]=lpPt(tpl.start[k],tpl.end[k],t); });
    }
    const ground=tpl.ground||182;
    let s=`<rect width="170" height="190" fill="#f7f2e3"/><line x1="10" y1="${ground}" x2="160" y2="${ground}" stroke="${FAINT}" stroke-width="2"/>`;
    s+=equipBackSVG(tpl,pose,EQUIP);
    if(farPose) s+=figureSVG(farPose,tpl.view,INK,0.35);
    s+=figureSVG(pose,tpl.view,INK,1);
    s+=equipFrontSVG(tpl,pose,EQUIP);
    if(tpl.arrow && !tpl.gait) s+=`<path d="${tpl.arrow}" fill="none" stroke="${FAINT}" stroke-width="2" stroke-dasharray="4 3"/>`;
    svg.innerHTML=s;
    const bar=$('#guideBar'), ph=$('#guidePhase');
    if(bar) bar.style.width=Math.round((tpl.gait?ct:t)*100)+'%';
    if(ph) ph.textContent=(t>=0.5?'2 · Posição final':'1 · Posição inicial');
    state.guideRaf=requestAnimationFrame(draw);
  }
  state.guideRaf=requestAnimationFrame(draw);
}
function figureSVG(p,view,ink,op){
  const L=(a,b)=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  let s=`<g opacity="${op}">`;
  if(view==='front'){
    s+=`<circle cx="${p.head[0]}" cy="${p.head[1]}" r="10.5" fill="#f7f2e3" stroke="${ink}" stroke-width="4.5"/>`;
    s+=L(p.shL,p.hipL)+L(p.shR,p.hipR)+`<line x1="${p.shL[0]}" y1="${p.shL[1]}" x2="${p.shR[0]}" y2="${p.shR[1]}" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>`;
    s+=L(p.shL,p.elL)+L(p.elL,p.wrL)+L(p.shR,p.elR)+L(p.elR,p.wrR);
    s+=L(p.hipL,p.knL)+L(p.knL,p.anL)+L(p.hipR,p.knR)+L(p.knR,p.anR);
  } else {
    s+=`<circle cx="${p.head[0]}" cy="${p.head[1]}" r="10.5" fill="#f7f2e3" stroke="${ink}" stroke-width="4.5"/>`;
    s+=L(p.neck,p.hip)+L(p.sh,p.el)+L(p.el,p.wr)+L(p.hip,p.kn)+L(p.kn,p.an);
  }
  return s+'</g>';
}
function equipBackSVG(tpl,p,c){
  const g=tpl.ground||182; const e=tpl.equip; let s='';
  const line=(x1,y1,x2,y2,w)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w||3.5}" stroke-linecap="round"/>`;
  const rect=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${c}" stroke-width="3.5" rx="2"/>`;
  if(tpl.view==='front'){
    if(e==='barbell-shoulders'){ const y=(p.shL[1]+p.shR[1])/2-7; s+=line(6,y,164,y,4)+rect(14,y-17,9,34)+rect(147,y-17,9,34)+rect(25,y-12,6,24)+rect(139,y-12,6,24); }
    if(e==='cable-top-front'){ s+=line(8,4,p.wrL[0],p.wrL[1])+line(162,4,p.wrR[0],p.wrR[1])+`<circle cx="8" cy="4" r="4.5" fill="none" stroke="${c}" stroke-width="3.5"/><circle cx="162" cy="4" r="4.5" fill="none" stroke="${c}" stroke-width="3.5"/>`; }
    if(e==='pullup-bar'){ const y=Math.min(p.wrL[1],p.wrR[1]); s+=line(8,y,162,y,5); }
    if(e==='machine-frame'){ s+=rect(20,20,130,150)+line(85,20,85,60); }
    if(e==='rope'){ s+=`<ellipse cx="85" cy="120" rx="55" ry="55" fill="none" stroke="${c}" stroke-width="3" stroke-dasharray="6 4"/>`; }
  } else {
    if(e==='bench'||e==='bench-incline'){ s+=rect(20,120,130,10)+line(30,130,30,g)+line(140,130,140,g); }
    if(e==='bench-behind'){ s+=rect(20,120,130,10)+line(30,130,30,g)+line(140,130,140,g); }
    if(e==='bench-shoulders'){ s+=rect(20,120,130,10)+line(30,130,30,g)+line(140,130,140,g); }
    if(e==='legpress'){ s+=line(30,g,110,80,5)+rect(100,60,40,30); }
    if(e==='seat-machine'){ s+=rect(20,40,30,120)+line(50,60,120,60); }
    if(e==='machine-frame'){ s+=rect(20,20,130,150); }
    if(e==='treadmill'){ s+=line(20,g,150,g,5)+line(140,g,140,g-55,4)+rect(130,g-70,24,14); }
    if(e==='bike'){ s+=`<circle cx="55" cy="150" r="22" fill="none" stroke="${c}" stroke-width="3.5"/><circle cx="120" cy="150" r="22" fill="none" stroke="${c}" stroke-width="3.5"/>`+line(55,150,120,150)+line(85,120,55,150)+line(85,120,120,150); }
    if(e==='elliptical'){ s+=line(40,g,140,g,4)+`<ellipse cx="90" cy="150" rx="45" ry="12" fill="none" stroke="${c}" stroke-width="3"/>`; }
    if(e==='stairs'){ for(let i=0;i<4;i++) s+=rect(30+i*28,g-14-i*14,28,14); }
    if(e==='pool'){ for(let i=0;i<3;i++) s+=`<path d="M 10 ${150+i*10} q 20 -8 40 0 t 40 0 t 40 0" fill="none" stroke="${c}" stroke-width="3"/>`; }
    if(e==='roman-chair'){ s+=rect(110,90,30,60)+line(110,150,110,g); }
    if(e==='parallel-bars'){ s+=line(20,110,150,110,5)+line(30,110,30,g)+line(140,110,140,g); }
    if(e==='scott'){ s+=line(60,90,110,140,5)+rect(55,85,60,10); }
    if(e==='step'){ s+=rect(60,g-16,60,16); }
    if(e==='cable-top-side'){ s+=line(150,10,p.wr[0],p.wr[1])+`<circle cx="150" cy="10" r="4.5" fill="none" stroke="${c}" stroke-width="3.5"/>`; }
    if(e==='cable-low-side'){ s+=line(150,g,p.wr[0],p.wr[1])+`<circle cx="150" cy="${g}" r="4.5" fill="none" stroke="${c}" stroke-width="3.5"/>`; }
    if(e==='cable-ankle'){ s+=line(150,g,p.an[0],p.an[1]); }
  }
  return s;
}
function equipFrontSVG(tpl,p,c){
  const e=tpl.equip; let s='';
  const line=(x1,y1,x2,y2,w)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w||3.5}" stroke-linecap="round"/>`;
  if(tpl.view==='front'){
    if(e==='dumbbells-front'){ s+=`<rect x="${p.wrL[0]-6}" y="${p.wrL[1]-4}" width="12" height="8" fill="none" stroke="${c}" stroke-width="3"/>`+`<rect x="${p.wrR[0]-6}" y="${p.wrR[1]-4}" width="12" height="8" fill="none" stroke="${c}" stroke-width="3"/>`; }
    if(e==='barbell-hands-front'){ const y=(p.wrL[1]+p.wrR[1])/2; s+=line(10,y,160,y,4); }
    if(e==='dumbbell-side'){ s+=`<rect x="${p.wr[0]-6}" y="${p.wr[1]-4}" width="12" height="8" fill="none" stroke="${c}" stroke-width="3"/>`; }
  } else {
    if(e==='barbell-side'){ s+=line(p.wr[0]-40,p.wr[1],p.wr[0]+40,p.wr[1],4)+`<circle cx="${p.wr[0]-40}" cy="${p.wr[1]}" r="8" fill="none" stroke="${c}" stroke-width="3"/><circle cx="${p.wr[0]+40}" cy="${p.wr[1]}" r="8" fill="none" stroke="${c}" stroke-width="3"/>`; }
    if(e==='barbell-lying'){ s+=line(p.wr[0]-40,p.wr[1],p.wr[0]+40,p.wr[1],4); }
    if(e==='dumbbell-side'){ s+=`<rect x="${p.wr[0]-6}" y="${p.wr[1]-4}" width="12" height="8" fill="none" stroke="${c}" stroke-width="3"/>`; }
  }
  return s;
}

// ---------- Social / PvP / ranking / conjunto ----------
// Amigos = só amizades ACEITAS, com os dados vindos do perfil real do amigo
// (nível, XP, classe, avatar, treinos, medalhas). Mah e Ramiro já nascem
// aceitos no seed — nunca pendentes, nunca estranhos um para o outro.
function friends(){ return (db.friendships[state.user.email]||[]).map(em=>db.users[em]).filter(Boolean); }
function allUsers(){ return Object.values(db.users); }
// Pedidos pendentes: no Supabase vêm de loadSupabaseData (state.pendingIn/Out);
// no modo local ficam em db.friendRequests (mesmo fluxo, por conta).
function pendingIncoming(){ if(!state.user) return []; if(MODE==='supabase') return state.pendingIn||[]; return (db.friendRequests||[]).filter(r=>r.status==='pending'&&r.to===state.user.email); }
function pendingOutgoing(){ if(!state.user) return []; if(MODE==='supabase') return state.pendingOut||[]; return (db.friendRequests||[]).filter(r=>r.status==='pending'&&r.from===state.user.email); }
function viewSocial(){
  const fr=friends();
  const u=state.user, st=friendStats(u);
  const pin=pendingIncoming(), pout=pendingOutgoing();
  return `<div class="card"><h3>Guilda &amp; PvP</h3><p class="muted small">Adicione amigos só pelo código de heroína — sem formulário, sem digitar números. Os dados do amigo vêm do perfil real dele.</p></div>
  <details class="collapse" ${pin.length?'open':''}><summary>Pedidos de amizade ${pin.length?`(${pin.length} para responder)`:'(nenhum pendente)'}</summary>
    ${pin.map(r=>{ const f=db.users[r.from]; return `<div class="exRow"><span><b>${esc(f?f.heroName:r.from)}</b> · <span class="gold">${esc(f?f.code:'')}</span><br><span class="muted small">Quer entrar para a sua guilda</span></span><span><button class="primary" onclick="respondFriendRequest('${r.id}',true)">Aceitar</button> <button onclick="respondFriendRequest('${r.id}',false)">Recusar</button></span></div>`; }).join('')||'<p class="muted">Ninguém pediu para entrar na sua guilda.</p>'}
    ${pout.map(r=>{ const f=db.users[r.to]; return `<div class="exRow"><span><b>${esc(f?f.heroName:r.to)}</b> · <span class="gold">${esc(f?f.code:'')}</span><br><span class="muted small">Pedido enviado — aguardando a resposta</span></span><span><span class="pill">Pendente</span> <button onclick="cancelFriendRequest('${r.id}')">Cancelar</button></span></div>`; }).join('')}
  </details>
  <details class="collapse" ${jointPendingIncoming().length?'open':''}><summary>Convites de treino conjunto ${jointPendingIncoming().length?`(${jointPendingIncoming().length} para responder)`:'(nenhum pendente)'}</summary>
    <p class="small muted">Quando alguém te convida para treinar junto, o convite aparece aqui — aceite ou recuse. Mesmos exercícios para os dois, cada um com os próprios pesos e reps.</p>
    ${jointPendingIncoming().map(j=>`<div class="exRow"><span><b>${esc(j.hostName)}</b> te convidou<br><span class="muted small">${esc(j.routineName)} · ${j.exercises.length} exercícios</span></span><span><button class="primary" onclick="respondJointInvite('${j.id}',true)">Aceitar</button> <button onclick="respondJointInvite('${j.id}',false)">Recusar</button></span></div>`).join('')||'<p class="muted">Nenhum convite de treino conjunto pendente.</p>'}
    ${jointUnseenResults().map(j=>`<div class="exRow"><span><b>Resultado pronto!</b><br><span class="muted small">${esc(j.routineName)} com ${esc(jointOtherName(j))} — os dois terminaram</span></span><button class="primary" onclick="showJointResult('${j.id}')">Ver resultado</button></div>`).join('')}
  </details>
  <details class="collapse" open><summary>Meu código de heroína</summary>
    <p style="font-family:Oswald;font-size:26px;color:var(--gold);letter-spacing:.08em;text-align:center">${esc(u.code)}</p>
    <p class="small muted">Passe este código para um amigo te adicionar. O pedido aparece acima para você aceitar ou recusar.</p>
    <div class="grid2">
      <div class="card">Nível<br><b>${st.level}</b></div><div class="card">XP total<br><b>${st.totalXp}</b></div>
      <div class="card">Missões na semana<br><b>${st.weekWorkouts}</b></div><div class="card">Volume na semana<br><b>${fmtKg(st.weekVolume)}</b></div>
      <div class="card">Ofensiva<br><b>${st.streak} dia(s)</b></div>
    </div></details>
  <details class="collapse" open><summary>Rankings do mês</summary>
    <p class="small muted">Mensal · reinicia dia 1º · nota = média de XP, dano no boss e frequência · top 3 ganha a medalha do mês.</p>
    ${rankingView()}</details>
  <details class="collapse" open><summary>Treino conjunto</summary>${jointView()}</details>
  <details class="collapse" open><summary>Amigos da guilda</summary>
    <div class="row between"><input id="friendCodeInput" placeholder="Código do amigo (ex.: FRPG-RAM01)" style="flex:1;text-transform:uppercase" onkeydown="if(event.key==='Enter')searchFriendByCode()"><button class="primary" onclick="searchFriendByCode()">Buscar código</button></div>
    <div id="friendSearchResult"></div>
    <div id="friendList">${fr.map(f=>{ const s=friendStats(f); return `<div class="exRow"><span onclick="miniProfile('${esc(f.email)}')" style="cursor:pointer"><b>${esc(f.heroName)}</b> · <span class="gold">${esc(f.code)}</span><br><span class="muted small">${esc((D.CLASSES.find(c=>c.id===f.classId)||{}).name||'')} · Nível ${s.level} · ${s.totalXp} XP · ${s.weekWorkouts} missões na semana · ofensiva ${s.streak}</span></span><span><button onclick="pvpModal('${esc(f.email)}')">${ic('sword',15)} Duelar</button> <button onclick="miniProfile('${esc(f.email)}')">Perfil</button></span></div>`; }).join('')||'<p class="muted">Nenhum amigo na guilda ainda. Compartilhe seu código com quem também treina e adicione o código dela aqui para duelar.</p>'}</div></details>`;
}
// Busca SÓ por código: mostra só nome + código para confirmar, sem abrir
// nenhuma janela com os dados do amigo — o perfil dele só aparece depois
// que a amizade for aceita (mini-perfil, com os dados reais dele).
async function findUserByCode(code){
  code=(code||'').trim().toUpperCase(); if(!code) return null;
  if(MODE==='supabase' && sb){
    const {data}=await sb.from('profiles').select('id,email,hero_name,code').eq('code',code).maybeSingle();
    return data?{email:data.email,heroName:data.hero_name,code:data.code,supabaseId:data.id}:null;
  }
  const a=D.TEST_ACCOUNTS.find(x=>x.code===code);
  return a?{email:a.email,heroName:a.heroName,code:a.code}:null;
}
async function searchFriendByCode(){
  const code=($('#friendCodeInput').value||'').trim().toUpperCase();
  const box=$('#friendSearchResult'); if(!box) return;
  if(!code){ box.innerHTML='<p class="muted">Digite o código de heroína do amigo.</p>'; return; }
  if(code===state.user.code){ box.innerHTML='<p class="muted">Esse é o seu próprio código.</p>'; return; }
  const target=await findUserByCode(code);
  if(!target){ box.innerHTML='<p class="muted">Nenhum herói com esse código. Confira o código com seu amigo.</p>'; return; }
  if(friends().some(f=>f.email===target.email)){ box.innerHTML=`<p><b>${esc(target.heroName)}</b> · <span class="gold">${esc(target.code)}</span> — já é seu amigo na guilda.</p>`; return; }
  if(pendingOutgoing().some(r=>r.to===target.email)){ box.innerHTML=`<p><b>${esc(target.heroName)}</b> · <span class="gold">${esc(target.code)}</span> — pedido já enviado, aguardando a resposta.</p>`; return; }
  if(pendingIncoming().some(r=>r.from===target.email)){ box.innerHTML=`<p><b>${esc(target.heroName)}</b> · <span class="gold">${esc(target.code)}</span> — já te mandou um pedido! Responda em "Pedidos de amizade" acima.</p>`; return; }
  box.innerHTML=`<div class="exRow"><span><b>${esc(target.heroName)}</b> · <span class="gold">${esc(target.code)}</span></span><button class="primary" onclick="sendFriendRequest('${esc(target.code)}')">Enviar pedido</button></div>`;
}
async function sendFriendRequest(code){
  const target=await findUserByCode(code);
  if(!target){ alert('Nenhum herói com esse código.'); return; }
  if(target.email===state.user.email){ alert('Esse é o seu próprio código.'); return; }
  if(friends().some(f=>f.email===target.email)){ alert('Vocês já são amigos.'); return; }
  if(pendingOutgoing().some(r=>r.to===target.email)){ alert('Pedido já enviado — aguardando a resposta.'); return; }
  if(MODE==='supabase' && sb && state.user.supabaseId && target.supabaseId){
    const row=await supabaseInsert('friendships',{user_id:state.user.supabaseId,friend_id:target.supabaseId,status:'pending'});
    if(row) state.pendingOut.push({id:row.id,to:target.email});
    else { alert('Não foi possível enviar o pedido. Tente de novo.'); return; }
  } else {
    if(!db.friendRequests) db.friendRequests=[];
    db.friendRequests.push({id:'fr'+Date.now(),from:state.user.email,to:target.email,status:'pending',createdAt:new Date().toISOString()});
    saveDB();
  }
  alert('Pedido enviado! Assim que seu amigo aceitar, vocês aparecem um na guilda do outro.');
  go('social');
}
async function respondFriendRequest(id,accept){
  if(MODE==='supabase' && sb){
    const req=(state.pendingIn||[]).find(r=>String(r.id)===String(id)); if(!req) return;
    const {error}=await sb.from('friendships').update({status:accept?'accepted':'declined'}).eq('id',id);
    if(error){ alert('Não foi possível responder agora: '+error.message); return; }
    state.pendingIn=(state.pendingIn||[]).filter(r=>String(r.id)!==String(id));
    if(accept){
      const sender=db.users[req.from];
      let senderId=sender&&sender.supabaseId;
      if(!senderId){ const {data}=await sb.from('profiles').select('id').eq('email',req.from).maybeSingle(); senderId=data&&data.id; }
      if(senderId) await supabaseInsert('friendships',{user_id:state.user.supabaseId,friend_id:senderId,status:'accepted'});
      if(!sender){ const {data}=await sb.from('profiles').select('*').eq('email',req.from).maybeSingle(); if(data) db.users[req.from]=mapSupabaseProfile(data); }
      if(!(db.friendships[state.user.email]||[]).includes(req.from)) (db.friendships[state.user.email]=db.friendships[state.user.email]||[]).push(req.from);
    }
  } else {
    const req=(db.friendRequests||[]).find(r=>String(r.id)===String(id)); if(!req) return;
    req.status=accept?'accepted':'declined';
    if(accept){
      if(!(db.friendships[state.user.email]||[]).includes(req.from)) (db.friendships[state.user.email]=db.friendships[state.user.email]||[]).push(req.from);
      if(!(db.friendships[req.from]||[]).includes(state.user.email)) (db.friendships[req.from]=db.friendships[req.from]||[]).push(state.user.email);
    }
    saveDB();
  }
  alert(accept?'Amigo adicionado à guilda!':'Pedido recusado.');
  go('social');
}
async function cancelFriendRequest(id){
  if(MODE==='supabase' && sb){
    const {error}=await sb.from('friendships').update({status:'declined'}).eq('id',id);
    if(error){ alert('Não foi possível cancelar agora: '+error.message); return; }
    state.pendingOut=(state.pendingOut||[]).filter(r=>String(r.id)!==String(id));
  } else {
    const req=(db.friendRequests||[]).find(r=>String(r.id)===String(id)); if(req) req.status='declined';
    saveDB();
  }
  go('social');
}
function miniProfile(email){
  const f=findUserByKey(email); if(!f) return;
  const s=friendStats(f);
  const byMuscle={}; (f.workouts||[]).forEach(w=>{(w.sets||[]).forEach(ex=>{ const e=exById(ex.id); if(e) byMuscle[e.muscle]=(byMuscle[e.muscle]||0)+ex.sets.length; }); });
  const maxV=Math.max(1,...Object.values(byMuscle));
  const ranked=rankingEntries('geral');
  const best={xp:Math.max(1,...ranked.map(r=>r.xp)),dmg:Math.max(1,...ranked.map(r=>r.bossDamage)),freq:Math.max(1,...ranked.map(r=>r.workouts))};
  const me=ranked.find(r=>r.email===f.email);
  const monthChart=[['XP no mês',s.monthXp,best.xp],['Dano no boss',s.monthBossDamage,best.dmg],['Frequência',s.monthWorkouts,best.freq]];
  showModal(`<h3>${esc(f.heroName)}</h3><div class="avatarWrap">${avatarSVG(f,120)}</div>
  <p class="muted">${esc((D.CLASSES.find(c=>c.id===f.classId)||{}).name||'')} · Nível ${s.level} · Capítulo ${f.chapter||1}${me?' · '+me.place+'º — '+me.score+' Nota':''} · ${esc(f.code||'')}</p>
  <div class="grid2">
    <div class="card">XP total<br><b>${s.totalXp}</b></div><div class="card">Missões na semana<br><b>${s.weekWorkouts}</b></div>
    <div class="card">Volume na semana<br><b>${fmtKg(s.weekVolume)}</b></div><div class="card">XP no mês<br><b>${s.monthXp}</b></div>
    <div class="card">Dano nos bosses<br><b>${s.monthBossDamage}</b></div><div class="card">Treinos no mês<br><b>${s.monthWorkouts}</b></div>
  </div>
  <h4>Desempenho no mês</h4>${monthChart.map(([l,v,bv])=>`<div class="graphRow"><span>${l}</span><span>${v}</span></div><div class="bar"><i style="width:${Math.round(v/bv*100)}%;background:var(--gold)"></i></div>`).join('')}
  <h4>Por grupo muscular</h4>${Object.entries(byMuscle).map(([m,v])=>`<div class="graphRow"><span>${esc(m)}</span><span>${v} séries</span></div><div class="bar"><i style="width:${Math.round(v/maxV*100)}%"></i></div>`).join('')||'<p class="muted">Sem treinos ainda.</p>'}
  ${f.showcase&&f.showcase.length?`<h4>Vitrine de medalhas</h4><div class="medalRow">${f.showcase.map(id=>`<span class="medalChip">${ic('trophy',13)} ${esc(medalName(id))}</span>`).join('')}</div>`:''}
  <div class="row"><button onclick="pvpModal('${esc(f.email)}')">${ic('sword',15)} Duelar</button><button onclick="closeModal()">Fechar</button></div>`);
}
function pvpModal(email){
  const f=findUserByKey(email), u=state.user; if(!f) return;
  const a=friendStats(u), b=friendStats(f);
  const metrics=[
    {name:'Nível',a:a.level,b:b.level},
    {name:'XP total',a:a.totalXp,b:b.totalXp},
    {name:'Missões na semana',a:a.weekWorkouts,b:b.weekWorkouts},
    {name:'Volume na semana',a:a.weekVolume,b:b.weekVolume},
    {name:'Ofensiva',a:a.streak,b:b.streak},
  ];
  const filter=state.pvpFilter||'status';
  const shown=filter==='experiencia'?metrics.slice(0,2):filter==='volume'?metrics.slice(3,4):metrics;
  let winsA=0, winsB=0; metrics.forEach(m=>{ if(m.a>m.b) winsA++; else if(m.b>m.a) winsB++; });
  const winner=winsA>winsB?u:winsB>winsA?f:null;
  const bar=(x,y,fmt)=>{ const mx=Math.max(1,x,y); return `<div class="graphRow"><span>${fmt(x)}</span><span>${fmt(y)}</span></div><div class="bar"><i style="width:${Math.round(x/mx*100)}%"></i></div><div class="bar"><i style="width:${Math.round(y/mx*100)}%;background:var(--gold)"></i></div>`; };
  let body='';
  if(filter==='frequencia'){
    const weeks=[0,0,0,0,0,0,0,0]; const now=new Date();
    (u.workouts||[]).forEach(w=>{ const d=new Date(w.date); const diff=Math.floor((now-d)/86400000); if(diff>=0&&diff<56) weeks[7-Math.floor(diff/7)]++; });
    const max=Math.max(1,...weeks);
    body=`<h4>Sua frequência de treino</h4><p class="small muted">Missões concluídas por semana, nas últimas 8 semanas.</p>
    ${weeks.map((v,i)=>`<div class="graphRow"><span>Semana ${i+1}</span><span>${v} missões</span></div><div class="bar"><i style="width:${Math.round(v/max*100)}%"></i></div>`).join('')}
    <div class="grid2"><div class="card">Você · Missões<br><b>${a.weekWorkouts}</b></div><div class="card">${esc(f.heroName)} · Missões<br><b>${b.weekWorkouts}</b></div><div class="card">Você · Ofensiva<br><b>${a.streak} dia(s)</b></div><div class="card">${esc(f.heroName)} · Ofensiva<br><b>${b.streak} dia(s)</b></div></div>`;
  } else {
    body=shown.map(m=>`<p><b>${m.name}</b></p>${bar(m.a,m.b,v=>m.name==='Volume na semana'?fmtKg(v):String(v))}`).join('');
  }
  showModal(`<h3>PvP — Duelo de treinos</h3>
  <p>${esc(u.heroName)} ${winsA} × ${winsB} ${esc(f.heroName)}</p>
  <p class="gold" style="text-align:center"><b>${winner?'Vencedor(a): '+esc(winner.heroName):'Empate técnico — a próxima missão decide.'}</b></p>
  <p class="small muted">${winner===u?'Você está vencendo este duelo. Segure a ofensiva!':winner?'Seu amigo está na frente. Uma missão hoje vira o jogo!':'Empate — quem treinar primeiro leva.'}</p>
  <div class="row"><button class="${filter==='status'?'chip goldOn':''}" onclick="state.pvpFilter='status';pvpModal('${esc(f.email)}')">Status</button><button onclick="state.pvpFilter='experiencia';pvpModal('${esc(f.email)}')">Experiência</button><button onclick="state.pvpFilter='volume';pvpModal('${esc(f.email)}')">Volume</button><button onclick="state.pvpFilter='frequencia';pvpModal('${esc(f.email)}')">Frequência</button></div>
  <p class="small muted">Você (verde) × ${esc(f.heroName)} (dourado) — barras em % do maior.</p>
  ${body}
  <button onclick="closeModal()">Fechar</button>`);
}
function rankingView(){
  const pool=rankingEntries(state.rankTab||'geral');
  const top=pool.slice(0,10);
  const meIdx=pool.findIndex(u=>u.email===state.user.email);
  const ym=new Date().toISOString().slice(0,7);
  const theme=D.MONTH_THEMES[parseInt(ym.slice(5,7),10)-1];
  const border=i=>i===0?'#c9a86a':i===1?'#b9bec4':i===2?'#b07a4a':'transparent';
  const row=(u,i)=>{ const av=u.user?`<div class="rankAvatar" style="border-color:${border(i)}">${avatarSVG(u.user,44)}</div>`:`<div class="rankAvatar" style="border-color:${border(i)};display:flex;align-items:center;justify-content:center;color:var(--gold)">${ic('hero',26)}</div>`;
    return `<div class="exRow" onclick="miniProfile('${esc(u.email)}')" style="cursor:pointer;align-items:center"><span style="display:flex;gap:8px;align-items:center">${av}<span><b>${i+1}º ${esc(u.heroName)}</b> ${u.isMe?'<span class="pill sage">Você</span>':''}<br><span class="muted small">XP no mês: ${u.xp} · Dano no boss: ${u.bossDamage} · Treinos: ${u.workouts}</span></span></span><span style="text-align:right"><b style="color:${border(i)==='transparent'?'inherit':border(i)}">${u.score}</b><br><span class="small muted">Nota</span></span></div>`; };
  return `<div class="row"><button class="${(state.rankTab||'geral')==='geral'?'chip goldOn':''}" onclick="state.rankTab='geral';go('social')">Geral</button><button class="${state.rankTab==='guilda'?'chip goldOn':''}" onclick="state.rankTab='guilda';go('social')">Guilda</button></div>
  <p class="small muted">${ym} · medalha do mês: <span style="color:${theme.color}">●</span> ${theme.icon} · toque numa linha para ver o perfil.</p>
  ${top.length?top.map((u,i)=>row(u,i)).join(''):'<p class="muted">Sem pontos neste mês ainda — conclua uma missão para entrar no ranking.</p>'}
  ${meIdx>=10?`<p class="small muted">···</p>${row(pool[meIdx],meIdx)}`:''}`;
}
// ---------- Treino conjunto ----------
// Fluxo (a Mah pediu assim; o protótipo não tinha convite — lá o treino
// conjunto começava direto): convite -> o outro aceita ou recusa -> os dois
// treinam os MESMOS exercícios, cada um com os PRÓPRIOS dados (pesos/reps/
// séries/duração/km), na missão em tela cheia -> cada um conclui no seu
// tempo -> quando os DOIS terminam, os dois recebem o resultado comparativo
// (pop-up + salvo no Histórico). Quem termina primeiro vê "aguardando o
// parceiro", nunca o comparativo antes da hora.
// Status: 'pending' (convite), 'active' (aceito), 'declined' (recusado),
// 'done' (os dois terminaram, com result). Entradas antigas sem status
// (criadas antes do convite) valem como 'active'.
function jointStatus(j){ return j.status || (j.done?'done':'active'); }
function jointOther(j){ return j.host===state.user.email?j.guest:j.host; }
function jointOtherName(j){ return j.host===state.user.email?j.guestName:j.hostName; }
function jointMyFinish(j){ return j.host===state.user.email?j.hostFinished:j.guestFinished; }
function jointPartnerFinish(j){ return j.host===state.user.email?j.guestFinished:j.hostFinished; }
function jointPendingIncoming(){ if(!state.user) return []; return (db.joint||[]).filter(j=>jointStatus(j)==='pending' && j.guest===state.user.email); }
function jointPendingOutgoing(){ if(!state.user) return []; return (db.joint||[]).filter(j=>jointStatus(j)==='pending' && j.host===state.user.email); }
function jointUnseenResults(){ if(!state.user) return []; return (db.joint||[]).filter(j=>jointStatus(j)==='done' && j.result && !(j.resultSeen||[]).includes(state.user.email)); }
// Ao entrar no app, se há um resultado comparativo que esta pessoa ainda
// não viu, ele abre sozinho uma vez (é a notificação do "seu parceiro
// terminou — o resultado está pronto").
function maybeShowJointResult(){
  if(state.jointResultShown || !state.user) return;
  const j=jointUnseenResults()[0]; if(!j) return;
  state.jointResultShown=true;
  showJointResult(j.id);
}
function jointView(){
  const fr=friends();
  const mine=(db.joint||[]).filter(j=>j.host===state.user.email||j.guest===state.user.email);
  const row=j=>{
    const st=jointStatus(j);
    const hostSets=(j.sets[j.host]||[]).length, guestSets=(j.sets[j.guest]||[]).length;
    let badge='', btn='';
    if(st==='pending'){
      if(j.host===state.user.email){ badge='<span class="pill">Aguardando aceite</span>'; btn=`<button onclick="cancelJointInvite('${j.id}')">Cancelar convite</button>`; }
      else { badge='<span class="pill gold">Convite para você</span>'; btn=`<button class="primary" onclick="respondJointInvite('${j.id}',true)">Aceitar</button> <button onclick="respondJointInvite('${j.id}',false)">Recusar</button>`; }
    } else if(st==='declined'){
      if(j.host===state.user.email){ badge='<span class="pill">Recusado</span>'; btn=`<button onclick="dismissJoint('${j.id}')">Entendi</button>`; }
      else return '';
    } else if(st==='done'){
      const seen=!(j.resultSeen||[]).includes(state.user.email);
      badge=seen?'<span class="pill gold">Resultado pronto!</span>':'<span class="pill sage">Concluído</span>';
      btn=`<button class="primary" onclick="showJointResult('${j.id}')">Ver resultado</button>`;
    } else if(st==='active'){
      const meDone=!!jointMyFinish(j);
      badge=meDone?'<span class="pill">Você terminou — aguardando parceiro</span>':'<span class="pill sage">Em andamento</span>';
      btn=meDone?`<button onclick="openJoint('${j.id}')">Ver treino</button>`:`<button class="primary" onclick="startJointMission('${j.id}')">Treinar juntos</button>`;
    }
    return `<div class="exRow"><span><b>${esc(j.routineName)}</b><br><span class="muted small">${esc(j.hostName)}: ${hostSets} séries · ${esc(j.guestName)}: ${guestSets} séries</span></span><span>${badge} ${btn}</span></div>`;
  };
  return `<p class="small muted">Mesmos exercícios para os dois — cada um registra as próprias séries, reps e cargas. O convite precisa ser aceito antes de treinar.</p>
  ${mine.map(row).join('')||'<p class="muted">Nenhum treino conjunto ainda. Crie um e convide um amigo da guilda.</p>'}
  <div class="row"><select id="jointFriend">${fr.map(f=>`<option value="${esc(f.email)}">${esc(f.heroName)}</option>`).join('')}</select>
  <select id="jointRoutine">${state.user.routines.map(r=>`<option>${esc(r.name)}</option>`).join('')}</select>
  <button class="primary" onclick="createJoint()">+ Novo treino conjunto</button></div>`;
}
function createJoint(){
  const guest=$('#jointFriend').value, routine=$('#jointRoutine').value; if(!guest) return alert('Adicione um amigo primeiro.');
  const guestUser=findUserByKey(guest);
  const j={id:'j'+Date.now(),host:state.user.email,hostName:state.user.heroName,guest,guestName:(guestUser||{}).heroName||guest,routineName:'Treino conjunto — '+routine,exercises:(state.user.routines.find(r=>r.name===routine)||{exercises:[]}).exercises,sets:{},status:'pending',createdAt:new Date().toISOString(),hostFinished:null,guestFinished:null,result:null,resultSeen:[]};
  db.joint.push(j); saveDB();
  if(MODE==='supabase' && state.user.supabaseId && db.users[guest] && db.users[guest].supabaseId){
    supabaseInsert('joint_workouts',{host_id:state.user.supabaseId,guest_id:db.users[guest].supabaseId,routine_name:routine,exercises:j.exercises,status:'pending'}).then(r=>{ if(r){ j.supabaseId=r.id; saveDB(); } });
  }
  alert('Convite de treino conjunto enviado para '+j.guestName+'! Assim que aceitar, vocês treinam juntos — mesmos exercícios, dados individuais.');
  go('social');
}
async function respondJointInvite(id,accept){
  const j=db.joint.find(x=>x.id===id); if(!j) return;
  if(accept){
    j.status='active';
    if(MODE==='supabase' && j.supabaseId) await supabaseUpdate('joint_workouts',{status:'active'},j.supabaseId);
    saveDB();
    alert('Treino conjunto aceito! Bora treinar juntos — mesmos exercícios, cada um com os próprios pesos e reps.');
    startJointMission(id);
  } else {
    j.status='declined';
    if(MODE==='supabase' && j.supabaseId) await supabaseUpdate('joint_workouts',{status:'declined'},j.supabaseId);
    saveDB();
    alert('Convite recusado. Quem convidou vai saber que você não topou desta vez.');
    go('social');
  }
}
async function cancelJointInvite(id){
  const j=db.joint.find(x=>x.id===id); if(!j) return;
  db.joint=db.joint.filter(x=>x.id!==id); saveDB();
  if(MODE==='supabase' && j.supabaseId && sb){ try{ await sb.from('joint_workouts').delete().eq('id',j.supabaseId); }catch(e){ console.warn('cancelJointInvite supabase falhou', e); } }
  go('social');
}
function dismissJoint(id){ db.joint=db.joint.filter(x=>x.id!==id); saveDB(); go('social'); }
// Detalhe do treino conjunto: status, exercícios e as séries de cada um
// (lado a lado), sem campo de registro manual — as séries entram pela
// missão em tela cheia, com os dados de cada um.
function openJoint(id){
  const j=db.joint.find(x=>x.id===id); if(!j) return;
  const st=jointStatus(j);
  const setLine=s=>{ if((s.km||0)>0) return (s.min||0)+' min · '+s.km+' km'; if((s.seconds||0)>0) return s.seconds+'s'; if((s.weight||0)>0) return (s.reps||0)+'×'+s.weight+' kg'; return (s.reps||0)+' reps'; };
  const exIds=(j.exercises||[]).map(e=>typeof e==='string'?e:e.id);
  let action='';
  if(st==='pending' && j.guest===state.user.email) action=`<button class="primary" onclick="respondJointInvite('${id}',true)">Aceitar o convite</button> <button onclick="respondJointInvite('${id}',false)">Recusar</button>`;
  else if(st==='pending') action=`<p class="muted small">Aguardando ${esc(j.guestName)} aceitar o convite…</p><button onclick="cancelJointInvite('${id}')">Cancelar convite</button>`;
  else if(st==='declined') action=`<p class="muted">${esc(j.guestName)} recusou este treino conjunto.</p><button onclick="dismissJoint('${id}')">Entendi</button>`;
  else if(st==='done') action=`<button class="primary" onclick="showJointResult('${id}')">Ver resultado comparativo</button>`;
  else if(jointMyFinish(j)) action=`<p><b>Você já terminou!</b> Aguardando ${esc(jointOtherName(j))} terminar para o resultado comparativo aparecer.</p>`;
  else action=`<button class="primary" onclick="startJointMission('${id}')">Treinar juntos</button>`;
  showModal(`<h3>Treino conjunto — ${esc(j.routineName)}</h3><p class="muted">${esc(j.hostName)} + ${esc(j.guestName)} · mesmos exercícios, séries individuais</p>
  ${st==='active'&&jointMyFinish(j)?`<p class="pill sage">Você terminou — aguardando ${esc(jointOtherName(j))}</p>`:''}
  ${exIds.map(exId=>{ const e=exById(exId);
    const mine=(j.sets[state.user.email]||[]).filter(s=>s.exercise===exId);
    const theirs=(j.sets[jointOther(j)]||[]).filter(s=>s.exercise===exId);
    return `<div class="card"><b>${esc(e?e.name:exId)}</b>
    <p class="small sage"><b>Você</b>: ${mine.map(setLine).join(' · ')||'—'}</p>
    <p class="small gold"><b>${esc(jointOtherName(j))}</b>: ${theirs.map(setLine).join(' · ')||'—'}</p></div>`; }).join('')}
  <div class="row">${action}<button onclick="closeModal()">Fechar</button></div>`);
}
// Começar a parte de quem está logado no treino conjunto: a missão em tela
// cheia (a mesma da solo) com os exercícios do convite e os valores da
// rotina como sugestão inicial — cada um insere os PRÓPRIOS pesos/reps.
function startJointMission(id){
  const j=db.joint.find(x=>x.id===id); if(!j) return;
  if(jointStatus(j)!=='active'){ alert('Este treino conjunto ainda não foi aceito pelos dois.'); return; }
  if(jointMyFinish(j)){ alert('Você já terminou este treino conjunto — aguardando seu parceiro.'); openJoint(id); return; }
  if(state.mission){ askReplaceMission('começar o treino conjunto “'+j.routineName+'”','startJointMission(\''+id+'\')'); return; }
  const exs=(j.exercises||[]).map(e=>{
    if(typeof e==='string') return {id:e,sets:[],defSets:3,defReps:10,defWeight:20};
    return {id:e.id||e.exerciseId,sets:[],defSets:e.sets||3,defReps:e.reps||10,defWeight:e.weightKg||e.weight||0};
  });
  state.mission={routineName:j.routineName,exercises:exs,day:(new Date().getDay()+6)%7+1,startedAt:Date.now(),jointId:id};
  state.missionFull=true; scrollTop(); go('treino');
}
// --- Resultado comparativo ---
// Totais por pessoa, a partir das séries guardadas por dono (mesma base do
// XP/volume da missão solo). Por exercício: volume (kg) quando há carga,
// senão km, senão segundos, senão reps — a barra usa a mesma métrica dos dois.
function jointSideTotals(j,email){
  const sets=(j.sets[email]||[]);
  let volumeKg=0, reps=0, min=0, km=0, seconds=0;
  sets.forEach(s=>{ volumeKg+=(s.reps||0)*(s.weight||0); reps+=s.reps||0; min+=s.min||0; km+=s.km||0; seconds+=s.seconds||0; });
  return {volumeKg:volumeKg,reps:reps,sets:sets.length,min:min,km:km,seconds:seconds};
}
function buildJointResult(j){
  const h=j.hostFinished||{}, g=j.guestFinished||{};
  const perExercise=(j.exercises||[]).map(e=>{
    const exId=typeof e==='string'?e:e.id;
    const hs=jointSideTotals({sets:{[j.host]:(j.sets[j.host]||[]).filter(s=>s.exercise===exId)}} ,j.host);
    const gs=jointSideTotals({sets:{[j.guest]:(j.sets[j.guest]||[]).filter(s=>s.exercise===exId)}} ,j.guest);
    return {id:exId,name:(exById(exId)||{}).name||exId,host:hs,guest:gs};
  });
  const totals={
    volume:{host:h.volumeKg||0,guest:g.volumeKg||0},
    sets:{host:h.sets||0,guest:g.sets||0},
    reps:{host:h.repsTotal||0,guest:g.repsTotal||0},
    xp:{host:h.xp||0,guest:g.xp||0},
    duration:{host:h.durationMin||0,guest:g.durationMin||0},
  };
  const winners={};
  let hostWins=0, guestWins=0;
  Object.keys(totals).forEach(k=>{ const t=totals[k];
    winners[k]=t.host>t.guest?'host':t.guest>t.host?'guest':'tie';
    if(winners[k]==='host') hostWins++; else if(winners[k]==='guest') guestWins++;
  });
  return {date:new Date().toISOString().slice(0,10),host:{...h},guest:{...g},perExercise:perExercise,totals:totals,winners:winners,overall:hostWins>guestWins?'host':guestWins>hostWins?'guest':'tie',hostWins:hostWins,guestWins:guestWins};
}
function showJointResult(id){
  const j=db.joint.find(x=>x.id===id); if(!j || !j.result) return;
  const r=j.result;
  if(!(j.resultSeen||[]).includes(state.user.email)){ j.resultSeen.push(state.user.email); saveDB(); }
  const hostName=j.hostName, guestName=j.guestName;
  const meIsHost=j.host===state.user.email;
  const metricRows=[
    {key:'volume',label:'Volume total',fmt:v=>fmtKg(v)},
    {key:'sets',label:'Séries feitas',fmt:v=>String(v)},
    {key:'reps',label:'Repetições',fmt:v=>String(v)},
    {key:'xp',label:'XP ganho',fmt:v=>'+'+v+' XP'},
    {key:'duration',label:'Tempo de treino',fmt:v=>v+' min'},
  ];
  const metricLabel={volume:'Mais volume',sets:'Mais séries',reps:'Mais reps',xp:'Mais XP',duration:'Mais tempo de treino'};
  const winnerName=w=>w==='host'?hostName:w==='guest'?guestName:'Empate';
  const barRow=(label,hv,gv,fmt)=>{
    const mx=Math.max(1,hv,gv);
    return `<p style="margin:10px 0 2px"><b>${label}</b></p>
    <div class="graphRow"><span>${esc(hostName)} — ${fmt(hv)}</span><span>${esc(guestName)} — ${fmt(gv)}</span></div>
    <div class="bar"><i style="width:${Math.round(hv/mx*100)}%"></i></div>
    <div class="bar"><i style="width:${Math.round(gv/mx*100)}%;background:var(--gold)"></i></div>`;
  };
  const overallText=r.overall==='tie'
    ?'Empate — dupla imbatível! Os dois arrasaram no mesmo treino.'
    :(meIsHost===(r.overall==='host')?'Você levou o destaque deste treino!':'Destaque deste treino: '+winnerName(r.overall)+'!');
  showModal(`<h3>${ic('users',18)} Resultado do treino conjunto</h3>
  <p class="muted">${esc(j.routineName)} · ${r.date} · ${esc(hostName)} + ${esc(guestName)}</p>
  <p class="gold" style="text-align:center;font-size:18px"><b>${esc(overallText)}</b></p>
  <p class="small muted" style="text-align:center">${esc(hostName)} ${r.hostWins} × ${r.guestWins} ${esc(guestName)} · ${ic('sword',13)} você (verde) × ${esc(jointOtherName(j))} (dourado) — barras em % do maior.</p>
  <div class="grid2"><div class="card">${esc(hostName)}<br><b>${fmtKg(r.totals.volume.host)}</b> · ${r.totals.sets.host} séries · +${r.totals.xp.host} XP</div><div class="card">${esc(guestName)}<br><b>${fmtKg(r.totals.volume.guest)}</b> · ${r.totals.sets.guest} séries · +${r.totals.xp.guest} XP</div></div>
  <h4>Quem levou cada parte</h4>
  ${metricRows.map(m=>{ const t=r.totals[m.key]; const w=r.winners[m.key];
    return `<div class="exRow"><span>${m.label}</span><span>${w==='tie'?'Empate':esc(metricLabel[m.key])+': <b>'+esc(winnerName(w))+'</b>'}</span></div>`; }).join('')}
  <h4>Totais do treino</h4>
  ${metricRows.map(m=>barRow(m.label,r.totals[m.key].host,r.totals[m.key].guest,m.fmt)).join('')}
  <h4>Por exercício</h4>
  ${r.perExercise.map(pe=>{
    const hv=pe.host.volumeKg>0||pe.guest.volumeKg>0?pe.host.volumeKg:pe.host.km>0||pe.guest.km>0?pe.host.km:pe.host.seconds>0||pe.guest.seconds>0?pe.host.seconds:pe.host.reps;
    const gv=pe.host.volumeKg>0||pe.guest.volumeKg>0?pe.guest.volumeKg:pe.host.km>0||pe.guest.km>0?pe.guest.km:pe.host.seconds>0||pe.guest.seconds>0?pe.guest.seconds:pe.guest.reps;
    const unit=pe.host.volumeKg>0||pe.guest.volumeKg>0?'kg':pe.host.km>0||pe.guest.km>0?'km':pe.host.seconds>0||pe.guest.seconds>0?'s':'reps';
    const fmt=v=>unit==='kg'?fmtKg(v):v+' '+unit;
    return barRow(pe.name,hv,gv,fmt);
  }).join('')||'<p class="muted">Sem séries registradas.</p>'}
  <p class="small muted">Este resultado fica salvo no Histórico — toque no treino conjunto lá para rever este gráfico.</p>
  <div class="row"><button class="primary" onclick="closeModal();go('historico')">Ver no histórico</button><button onclick="closeModal()">Fechar</button></div>`);
}

// ---------- Painel ----------
function viewPainel(){
  const u=state.user;
  if(state.panelView && state.panelView!=='menu'){
    const titles={calendar:'Crônica da jornada',stats:'Habilidades',weight:'Peso e medidas',report:'Crônica mensal',trainer:'Personal trainer IA',pro:'FitRPG PRO'};
    return `<div class="card"><button onclick="state.panelView='menu';go('painel')">‹ ${esc(titles[state.panelView]||'Painel')}</button></div>
    ${state.panelView==='calendar'?panelCalendar():''}
    ${state.panelView==='stats'?panelStats():''}
    ${state.panelView==='weight'?panelWeight():''}
    ${state.panelView==='report'?panelReport():''}
    ${state.panelView==='trainer'?panelTrainer():''}
    ${state.panelView==='pro'?panelPro():''}`;
  }
  return `<div class="card"><h3>Painel da guilda</h3><p class="muted small">Fora da batalha: sua crônica, suas habilidades, seu corpo e seus ajustes.</p>
  <button class="primary" style="width:100%" onclick="go('backpack')">Abrir mochila</button></div>
  <button class="tile" onclick="state.panelView='calendar';go('painel')"><span style="color:var(--gold)">${ICONS.calendar}</span><span><b>Crônica da jornada</b><span>Seus dias de treino no mês</span></span></button>
  <button class="tile" onclick="state.panelView='stats';go('painel')"><span style="color:var(--sage)">${ICONS.chart}</span><span><b>Habilidades</b><span>Volume, missões e evolução como habilidades</span></span></button>
  <button class="tile" onclick="state.panelView='weight';go('painel')"><span style="color:#f0a35e">${ICONS.ruler}</span><span><b>Peso e medidas</b><span>Acompanhe seu corpo mudar</span></span></button>
  <button class="tile" onclick="state.panelView='report';go('painel')"><span style="color:var(--gold)">${ICONS.report}</span><span><b>Crônica mensal</b><span>O resumo do seu mês de batalha</span></span></button>
  <button class="tile" onclick="state.panelView='trainer';go('painel')"><span style="color:var(--gold)">${ICONS.sparkles}</span><span><b>Personal trainer IA</b><span>Treinos personalizados (PRO)</span></span></button>
  <button class="tile" onclick="state.panelView='pro';go('painel')"><span style="color:var(--gold)">${ICONS.crown}</span><span><b>FitRPG PRO</b><span>Missões ilimitadas, IA e sem anúncios</span></span></button>
  <button class="tile" onclick="go('settings')"><span style="color:var(--muted)">${ICONS.gear}</span><span><b>Configurações</b><span>Idioma, unidades e tema</span></span></button>`;
}
function graphData(){
  const u=state.user;
  const byMuscle={}; u.workouts.forEach(w=>{(w.sets||[]).forEach(ex=>{ const e=exById(ex.id); if(e) byMuscle[e.muscle]=(byMuscle[e.muscle]||0)+ex.sets.length; }); });
  const max=Math.max(1,...Object.values(byMuscle));
  return `<p class="small"><b>Séries por grupo muscular</b></p>`+Object.entries(byMuscle).sort((a,b)=>b[1]-a[1]).map(([m,v])=>`<div class="graphRow"><span>${esc(m)}</span><span>${v} séries</span></div><div class="bar"><i style="width:${Math.round(v/max*100)}%"></i></div>`).join('')||'<p class="muted">Sem dados ainda — complete uma missão.</p>';
}
function addMeasure(){
  const w=parseFloat(($('#wKg')||{}).value), c=parseFloat(($('#wWaist')||{}).value), ch=parseFloat(($('#wChest')||{}).value), a=parseFloat(($('#wArm')||{}).value), th=parseFloat(($('#wThigh')||{}).value), h=parseFloat(($('#wHip')||{}).value);
  const d=($('#mDate')||{}).value||new Date().toISOString().slice(0,10);
  if(!w && !c && !ch && !a && !th && !h){ alert('Preencha pelo menos o peso ou uma medida.'); return; }
  state.user.measurements.push({date:d,weight:w||null,waist:c||null,chest:ch||null,arm:a||null,thigh:th||null,hip:h||null}); saveDB(); alert('Registro salvo!'); go('painel');
}
// ---------- Histórico ----------
function viewHistorico(){
  const u=state.user;
  const recLabel=(r)=>{ const parts=[]; if(r.weight) parts.push('Peso máx '+r.weight+' kg'); if(r.reps) parts.push(r.reps+' reps'); if(r.volume) parts.push('melhor série '+r.volume+' kg de volume'); if(r.duration) parts.push('Maior tempo: '+r.duration+'s'); if(r.distance) parts.push('Maior distância: '+r.distance+' km'); return parts.join(' · ')||'—'; };
  return `<div class="card"><h3>Crônicas de batalha</h3>
  <div class="card"><h3>Feitos e recordes pessoais</h3>${Object.entries(u.records||{}).map(([id,r])=>{ const e=exById(id); return `<div class="exRow"><span onclick="guideModal('${id}')" style="cursor:pointer"><b>${esc(e.name)}</b><br><span class="muted small">${recLabel(r)}</span></span></div>`; }).join('')||'<p class="muted">Nenhum recorde ainda.</p>'}</div>
  <div class="card"><h3>Bosses derrotados</h3><div class="row">${u.bossDefeats.map(d=>{ const b=D.BOSSES.find(x=>x.id===d.bossId); return b?`<span style="position:relative"><img class="bossThumb defeated" src="assets/boss-${b.img}.webp" alt="${esc(b.name)}" title="${esc(b.name)} — cap. ${d.chapter}" onclick="defeatModal('${d.bossId}',${d.chapter},'${d.date}',${d.cycle||1})"><span class="pill" style="position:absolute;right:-4px;bottom:-4px">${d.chapter}</span></span>`:''; }).join('')||'<p class="muted">Nenhum boss derrotado ainda — vença o boss do capítulo para ele aparecer aqui.</p>'}</div></div>
  <div class="card"><h3>Treinos conjuntos</h3>${(db.joint||[]).filter(j=>jointStatus(j)==='done' && j.result && (j.host===u.email||j.guest===u.email)).map(j=>`<div class="exRow"><span><b>${esc(j.routineName)}</b><br><span class="muted small">${esc(j.hostName)} + ${esc(j.guestName)} · ${j.result.date} · ${esc(j.hostName)} ${j.result.hostWins} × ${j.result.guestWins} ${esc(j.guestName)}</span></span><button class="primary" onclick="showJointResult('${j.id}')">Ver resultado</button></div>`).join('')||'<p class="muted">Nenhum treino conjunto concluído ainda — quando os dois terminarem um treino conjunto, o resultado comparativo fica aqui para rever.</p>'}</div>
  <div class="card"><h3>Missões concluídas</h3>${u.workouts.slice().reverse().map(w=>`<details class="collapse"><summary>${esc(w.routineName)} · ${w.date} · +${w.xp} XP</summary><p class="small muted">${w.sets? w.sets.length+' exercícios':''} · ${fmtKg(w.volumeKg||0)}${w.cardioMin?` · ${w.cardioMin} min Cardio`:''}${w.cardioKm?` · ${w.cardioKm} km`:''}${w.prCount?` · ${w.prCount} recorde(s)`:''}</p>${(w.sets||[]).map(ex=>{ const e=exById(ex.id); return `<div class="exRow"><span>${esc(e?e.name:ex.id)}</span><span class="small">${ex.sets.map(s=>setLabel(s)).join(' · ')||'Nenhuma série marcada neste treino.'}</span></div>`; }).join('')}</details>`).join('')||'<p class="muted">Nenhuma batalha vencida ainda. Sua primeira missão concluída aparece aqui — junto com o XP que ela rendeu.</p>'}</div></div>`;
}
function toggleShowcase(id){ const u=state.user; u.showcase=u.showcase||[]; const i=u.showcase.indexOf(id); if(i>=0) u.showcase.splice(i,1); else { if(u.showcase.length>=5){ alert('Vitrine cheia — no máximo 5 medalhas.'); return; } u.showcase.push(id); } saveDB(); alert(t('showcaseSaved')); go('avatar'); }
function defeatModal(bossId,chapter,date,cycle){ const b=D.BOSSES.find(x=>x.id===bossId); if(!b) return; showModal(`<h3>${esc(b.name)}</h3><div class="bossArt tall">${bossImg(b)}</div><p>Capítulo ${chapter} · Ciclo ${cycle||1} · ${date}${b.pro?' · PRO':''}</p><p><i>${esc(b.epithet||'')}</i></p><p>${esc(b.story)}</p><p class="muted">♥ HP ${b.hp} · Boss derrotado</p><p class="muted">Loot: ${esc(b.loot)} · ${esc(b.lootBonus||'')}</p><button onclick="closeModal()">Fechar</button>`); }
// ---------- Avatar ----------
function viewAvatar(){
  const u=state.user, av=avatarOf(u);
  const cls=D.CLASSES.find(c=>c.id===u.classId);
  const hairIdx=D.HAIR_STYLES.findIndex(s=>s.id===av.hairStyle);
  const skinIdx=D.SKINS.indexOf(av.skin);
  const hairCIdx=D.HAIR_COLORS.indexOf(av.hairColor);
  const eyeCIdx=D.EYE_COLORS.indexOf(av.eyeColor);
  const outfitIdx=D.OUTFIT_COLORS.indexOf(av.outfitColor);
  const step=(k,d)=>`stepAvatar('${k}',${d})`;
  const feats=featProgress(u);
  const earned=feats.filter(f=>f.earned).length;
  return `<div class="card"><label class="small muted">Nome do ${heroWord()}</label><input value="${esc(u.heroName)}" onchange="state.user.heroName=this.value||state.user.heroName;saveDB()">
  <p class="small muted">Nível ${u.level} · ${esc(cls.name)} · Compre, equipe e veja na hora. <span class="pill">${ic('coin',14)} ${u.coins} moedas</span></p>
  <div class="avatarWrap" style="margin:10px 0">${avatarSVG(u,190)}<p class="muted small">${heroWord()} · ${esc(cls.name)} — ${esc(cls.title||'')}</p><p class="muted small">${esc(cls.description||'')}</p></div>
  <div class="row"><button onclick="randomAvatar()">${ic('sparkles',16)} Aleatório</button><span class="small muted">Cada flechinha muda e já salva.</span></div>
  <label class="small muted">Base</label><div class="row"><button onclick="setBase('feminina')">Feminina</button><button onclick="setBase('masculina')">Masculina</button></div>
  <label class="small muted">Classe</label><select onchange="changeClass(this.value)">${D.CLASSES.map(c=>`<option value="${c.id}" ${c.id===u.classId?'selected':''}>${c.name} — ${c.gear}</option>`).join('')}</select>
  <p class="small muted">${esc(cls.name)} · ${esc(cls.title||'')} — ${esc(cls.description||'')}</p>
  <p class="small muted">Quem usa roupão não veste armadura — e o contrário também. As peças continuam suas ao trocar de classe.</p>
  <div class="row between"><span>Cabelo</span><span><button onclick="${step('hairStyle',-1)}">‹</button> ${hairIdx+1} de ${D.HAIR_STYLES.length} <button onclick="${step('hairStyle',1)}">›</button></span></div>
  <div class="row between"><span>Cor do cabelo</span><span><button onclick="${step('hairColor',-1)}">‹</button> ${hairCIdx+1} de ${D.HAIR_COLORS.length} <button onclick="${step('hairColor',1)}">›</button></span></div>
  <div class="row between"><span>Cor dos olhos</span><span><button onclick="${step('eyeColor',-1)}">‹</button> ${eyeCIdx+1} de ${D.EYE_COLORS.length} <button onclick="${step('eyeColor',1)}">›</button></span></div>
  <div class="row between"><span>Pele</span><span><button onclick="${step('skin',-1)}">‹</button> ${skinIdx+1} de ${D.SKINS.length} <button onclick="${step('skin',1)}">›</button></span></div>
  <div class="row between"><span>Cor da roupa base</span><span><button onclick="${step('outfitColor',-1)}">‹</button> ${outfitIdx+1} de ${D.OUTFIT_COLORS.length} <button onclick="${step('outfitColor',1)}">›</button></span></div>
  ${[['eyeStyle','Olhos',D.EYE_STYLES],['browStyle','Sobrancelhas',D.BROW_STYLES],['mouthStyle','Boca',D.MOUTHS],['blushStyle','Bochechas',D.BLUSH_STYLES]].map(([k,l,arr])=>{ const idx=arr.findIndex(s=>s.id===av[k]); return `<div class="row between"><span>${l}</span><span><button onclick="${step(k,-1)}">‹</button> ${esc(arr[idx<0?0:idx].name)} <button onclick="${step(k,1)}">›</button></span></div>`; }).join('')}
  <p class="small muted">55 estilos de cabelo · 40 cores de cabelo · 32 cores de olhos · 12 tons de pele. O cabelo continua visível sob elmos/capuzes.</p>
  <button class="primary" style="width:100%" onclick="saveAppearance()">Salvar aparência</button></div>
  <div class="card"><h3>Equipamento</h3>${D.SLOTS.map(s=>{ const eq=u.avatar[s]&&D.EQUIPMENT.find(e=>e.id===u.avatar[s]); const isDefault=!eq||eq.id===D.SLOT_DEFAULTS[s]; const SLOT_ICON={head:'helm',torso:'armor',weapon:'sword',offhand:'shield',cape:'cape'}; return `<div class="exRow"><span style="display:flex;gap:8px;align-items:center"><span class="lootIcon" style="color:${isDefault?'var(--muted)':(eq.color&&eq.color!=='transparent'?eq.color:'var(--gold)')}">${ic((!isDefault&&eq.icon)||SLOT_ICON[s],16)}</span><span><b>${D.SLOT_LABEL[s]}</b><br><span class="muted small">${isDefault?'vazio':esc(eq.name)}</span></span></span><button onclick="shopModal('${s}')">Ver itens</button></div>`; }).join('')}</div>
  <div class="card"><h3>${ic('trophy',18)} Vitrine de medalhas</h3>
  <div class="medalRow">${(u.showcase||[]).map(id=>`<span class="medalChip">${ic('trophy',13)} ${esc(medalName(id))}</span>`).join('')||'<span class="muted small">Nenhuma medalha ainda — top 3 do mês ou um grande feito.</span>'}</div>
  <p class="small muted">Escolher medalhas · ${(u.showcase||[]).length}/5</p>
  <div>${u.medals.map(m=>`<button class="chip" onclick="toggleShowcase('${esc(m.id)}')">${(u.showcase||[]).includes(m.id)?'★':'☆'} ${esc(medalName(m.id))}</button>`).join('')||'<span class="muted small">Sem medalhas ainda.</span>'}</div>
  <details class="collapse"><summary>${ic('flame',16)} Grandes feitos (${earned}/${feats.length})</summary>
  ${feats.map(f=>`<div class="featRow ${f.earned?'earned':''}"><div class="row between"><span><b>${esc(f.name)}</b></span><span>${f.earned?'✓':f.progress+'/'+f.target+' '+(f.unit==='kg'?'kg':f.unit==='reps'?'reps':f.unit==='days'?'dias':f.unit==='bosses'?'bosses':f.unit==='records'?'recordes':'missões')}</span></div><div class="bar"><i style="width:${Math.round(f.progress/f.target*100)}%"></i></div></div>`).join('')}
  </details></div>`;
}
function setBase(b){ const u=state.user; u.avatar.bodyType=b==='masculina'?'masculino':'feminino'; u.base=b; if(u.heroName==='Heroína'||u.heroName==='Herói') u.heroName=b==='masculina'?'Herói':'Heroína'; saveDB(); syncProfileToSupabase(); go('avatar'); }
function changeClass(cid){ const u=state.user; u.classId=cid; u.avatar.classId=cid; u.avatar=AV.sanitizeEquipForClass(u.avatar); saveDB(); syncProfileToSupabase(); go('avatar'); }
function stepAvatar(k,d){
  const u=state.user, av=u.avatar;
  const lists={hairStyle:D.HAIR_STYLES,hairColor:D.HAIR_COLORS,eyeColor:D.EYE_COLORS,skin:D.SKINS,outfitColor:D.OUTFIT_COLORS,eyeStyle:D.EYE_STYLES,browStyle:D.BROW_STYLES,mouthStyle:D.MOUTHS,blushStyle:D.BLUSH_STYLES};
  const arr=lists[k]; if(!arr) return;
  const cur=arr.findIndex(x=> (typeof x==='string'? x===av[k] : x.id===av[k]));
  const idx=((cur<0?0:cur)+d)%arr.length; const next=arr[(idx+arr.length)%arr.length];
  av[k]=typeof next==='string'?next:next.id;
  saveDB(); syncProfileToSupabase(); go('avatar');
}
function itemsForSlotClass(slot,classId){ return D.EQUIPMENT.filter(e=>e.slot===slot && AV.itemUsableByClass(e,classId)); }
function resetShopFilters(){ state.shopFilter='all'; state.shopColor=null; state.shopType=null; state.shopLevel=null; }
function shopModal(slot,keepFilters){
  // Os filtros são por slot: ao abrir a loja de outro slot, volta tudo para "Todas".
  // Antes os filtros ficavam presos entre slots e a lista podia mostrar só 1 peça.
  if(!keepFilters && state.shopSlot!==slot){ resetShopFilters(); }
  state.shopSlot=slot;
  const u=state.user; const cls=D.CLASSES.find(c=>c.id===u.classId);
  const items=itemsForSlotClass(slot,u.classId);
  const filtersActive=state.shopFilter!=='all'||state.shopColor||state.shopType||state.shopLevel;
  const colors=[...new Set(items.map(e=>e.color).filter(c=>c&&c!=='transparent'))];
  let filtered=applyShopFilters(items);
  showModal(`<h3>${D.SLOT_LABEL[slot]} — ${esc(cls.name)}</h3>
  <p class="small muted">Só peças da classe ${esc(cls.name)} e universais · ${filtered.length} de ${items.length} itens${isPro()?' · Grátis no PRO':''}.</p>
  ${filtersActive?`<p class="small gold">Filtros ativos — <button onclick="resetShopFilters();shopModal('${slot}',true)">Limpar filtros</button></p>`:''}
  <div class="row"><button onclick="state.shopFilter='all';shopModal('${slot}',true)">Todas</button><button onclick="state.shopFilter='free';shopModal('${slot}',true)">Grátis</button><button onclick="state.shopFilter='premium';shopModal('${slot}',true)">Premium</button><button onclick="state.shopFilter='legendary';shopModal('${slot}',true)">Lendárias</button></div>
  <div class="row"><span class="small muted">Cor:</span><button onclick="state.shopColor=null;shopModal('${slot}',true)">Tudo</button>${colors.slice(0,8).map(c=>`<button onclick="state.shopColor='${c}';shopModal('${slot}',true)" style="background:${c};width:22px;height:22px;border-radius:50%;padding:0;border:2px solid ${state.shopColor===c?'var(--gold)':'var(--line)'}" title="${c}"></button>`).join('')}</div>
  <div class="row"><span class="small muted">Tipo:</span><button onclick="state.shopType=null;shopModal('${slot}',true)">Tudo</button><button onclick="state.shopType='armor';shopModal('${slot}',true)">Armadura</button><button onclick="state.shopType='robe';shopModal('${slot}',true)">Roupão</button><button onclick="state.shopType='light';shopModal('${slot}',true)">Traje leve</button><button onclick="state.shopType='outros';shopModal('${slot}',true)">Outros</button></div>
  <div class="row"><span class="small muted">Nível:</span><button onclick="state.shopLevel=null;shopModal('${slot}',true)">Tudo</button><button onclick="state.shopLevel='1-5';shopModal('${slot}',true)">Nv 1–5</button><button onclick="state.shopLevel='6-10';shopModal('${slot}',true)">Nv 6–10</button><button onclick="state.shopLevel='11-15';shopModal('${slot}',true)">Nv 11–15</button><button onclick="state.shopLevel='16-20';shopModal('${slot}',true)">Nv 16–20</button></div>
  <div style="max-height:50vh;overflow:auto">${filtered.map(e=>`<div class="exRow" onclick="equipPreview('${slot}','${e.id}')" style="cursor:pointer"><span style="display:flex;gap:8px;align-items:center"><span style="flex:none;width:34px;height:34px;display:grid;place-items:center;border:1px solid var(--line);border-radius:8px;background:var(--card2);color:${e.color&&e.color!=='transparent'?e.color:'var(--gold)'}">${ic(e.icon||'gem',18)}</span><span><b>${esc(e.name)}</b>${e.legendary?' '+ic('crown',13):''}${e.premium?' '+ic('sparkles',13):''}<br><span class="muted small">${esc(e.blurb)}${e.achievement?` · Conquista: ${esc((D.LEGENDARY_ACHIEVEMENTS.find(a=>a.id===e.achievement)||{}).name||e.achievement)}`:''} · Nv ${e.unlockLevel}</span></span></span><span>${e.price?e.price+' '+ic('coin',13):'Grátis'}</span></div>`).join('')||'<p class="muted">Nenhuma peça com esses filtros.</p>'}</div>
  <button onclick="closeModal();go(state.tab)">Fechar</button>`);
}
// ---------- Gaveta lateral (protótipo Backpack.tsx / App.tsx) ----------
// Painel fixo à direita (overlay + painel, largura total no celular):
// prévia do avatar com a peça aplicada, detalhes e a ação (Equipar /
// Comprar e equipar / Desequipar) fixa no rodapé da gaveta — sem precisar
// voltar ao topo para equipar cada item.
function openDrawer(html){ const r=$('#drawerRoot'); if(r) r.innerHTML=`<div class="drawerOverlay" onclick="closeDrawer()"></div><div class="drawer" role="dialog" aria-modal="true">${html}</div>`; }
function closeDrawer(){ const r=$('#drawerRoot'); if(r) r.innerHTML=''; }
function drawerHeadHTML(eyebrow,title){ return `<div class="drawerHead"><div style="min-width:0"><p class="small muted" style="text-transform:uppercase;letter-spacing:.08em;font-weight:700;margin:0">${eyebrow}</p><h3 style="font-family:Oswald;font-size:22px;text-transform:uppercase;margin:2px 0 0">${title}</h3></div><button onclick="closeDrawer()" aria-label="Fechar" style="min-height:36px">×</button></div>`; }
function applyShopFilters(items){
  let f=items;
  if(state.shopFilter==='legendary') f=f.filter(e=>e.legendary);
  if(state.shopFilter==='premium') f=f.filter(e=>e.premium);
  if(state.shopFilter==='free') f=f.filter(e=>e.price===0);
  if(state.shopColor) f=f.filter(e=>e.color===state.shopColor);
  if(state.shopType) f=f.filter(e=>(e.gear||'outros')===state.shopType);
  if(state.shopLevel){ const [a,b]=state.shopLevel.split('-').map(Number); f=f.filter(e=>e.unlockLevel>=a&&e.unlockLevel<=b); }
  return f;
}
function equipDrawerHTML(slot,id,ctx){
  const u=state.user; const e=D.EQUIPMENT.find(x=>x.id===id); if(!e) return '';
  const preview=Object.assign({}, u.avatar); preview[slot]=id;
  const featLocked=e.legendary==='feat' && !(u.achievements||[]).includes(e.achievement);
  const ach=D.LEGENDARY_ACHIEVEMENTS.find(a=>a.id===e.achievement);
  const levelLocked=u.level<e.unlockLevel;
  const equipped=u.avatar[slot]===id;
  const owned=(u.avatar.owned||[]).includes(id);
  const cantAfford=e.price>0 && !isPro() && !owned && u.coins<e.price;
  let action='';
  if(featLocked) action=`<span class="drawerLocked">${ic('lock',15)} Conquista</span>`;
  else if(levelLocked) action=`<span class="drawerLocked">${ic('lock',15)} Nv ${e.unlockLevel}</span>`;
  else if(equipped && e.price===0) action=`<span class="drawerLocked" style="color:var(--sage)">Equipado</span>`;
  else if(equipped) action=`<button onclick="drawerUnequip('${slot}','${ctx}')">Desequipar</button>`;
  else if(owned || isPro()) action=`<button class="primary" onclick="drawerEquip('${slot}','${e.id}','${ctx}')">Equipar${isPro()&&e.price?' (Grátis no PRO)':''}</button>`;
  else action=`<button class="goldBtn" onclick="drawerEquip('${slot}','${e.id}','${ctx}')">${ic('coin',15)} ${e.price} · Comprar e equipar</button>`;
  return `${drawerHeadHTML(esc(D.SLOT_LABEL[slot])+(e.legendary?' · Lendária':''), esc(e.name))}
  <div class="drawerBody">
    <div class="drawerPreview">${AV.avatarSVG(Object.assign({},preview,{classId:u.classId}),u.level,150)}<p class="small" style="color:var(--gold);text-transform:uppercase;letter-spacing:.08em;font-weight:700;margin:6px 0 0">Prévia no avatar</p></div>
    <div style="display:flex;gap:10px;margin-top:12px;align-items:flex-start">
      <span style="flex:none;width:48px;height:48px;display:grid;place-items:center;border:1px solid var(--line);border-radius:10px;background:var(--card2);color:${e.color&&e.color!=='transparent'?e.color:'var(--muted)'}">${ic(e.icon||'gem',26)}</span>
      <div style="min-width:0"><p class="small" style="margin:0">${esc(e.blurb)}</p>
      <p class="small" style="margin:6px 0 0">${e.gear?`<span class="pill" style="background:var(--card2);color:var(--gold);border:1px solid var(--line)">${esc(e.gear)}</span> `:''}${e.premium?`<span class="pill">Premium</span> `:''}${e.legendary?`<span class="pill">Lendária (${e.legendary==='feat'?'conquista':'moedas'})</span>`:''}</p></div>
    </div>
    ${e.achievement?`<p class="small" style="margin-top:10px"><b class="gold">Conquista: ${esc(ach?ach.name:e.achievement)}</b><br><span class="muted">${esc(ach?ach.desc:'')}</span><br><b class="${featLocked?'muted':'sage'}">${featLocked?'Ainda não conquistada':'Conquistada'}</b></p>`
    :`<p class="small gold" style="margin-top:10px"><b>${levelLocked?'Desbloqueia no nível '+e.unlockLevel+' (você está no '+u.level+')':owned?'Você já tem esta peça.':equipped?'Equipado agora no personagem.':isPro()?'Grátis no PRO':e.price===0?'Grátis':e.price+' moedas · você tem '+u.coins}</b></p>
    ${cantAfford?`<p class="small muted">Faltam ${e.price-u.coins} moedas — conclua missões para ganhar.</p>`:''}`}
  </div>
  <div class="drawerFoot">${action}<button onclick="closeDrawer()">Fechar</button></div>`;
}
function openEquipDrawer(slot,id,ctx){ openDrawer(equipDrawerHTML(slot,id,ctx||'backpack')); }
function equipPreview(slot,id){ openEquipDrawer(slot,id,'shop'); }
function drawerEquip(slot,id,ctx){
  const e=D.EQUIPMENT.find(x=>x.id===id); if(!e) return; const u=state.user;
  if(!AV.itemUsableByClass(e,u.classId)){ alert('Sua classe não pode usar esta peça.'); return; }
  if(e.legendary==='feat' && !(u.achievements||[]).includes(e.achievement)){ alert('Essa peça lendária só libera com a conquista.'); return; }
  if(u.level<e.unlockLevel){ alert('Requer nível '+e.unlockLevel+'.'); return; }
  if(e.price>0 && !isPro() && !(u.avatar.owned||[]).includes(id)){
    if(u.coins<e.price){ alert('Faltam '+(e.price-u.coins)+' moedas — conclua missões para ganhar.'); return; }
    u.coins-=e.price; u.avatar.owned.push(id);
  }
  u.avatar[e.slot]=id; if(!(u.avatar.owned||[]).includes(id)) u.avatar.owned.push(id);
  saveDB(); syncProfileToSupabase(); closeDrawer();
  // Re-renderiza a tela por trás para o avatar mudar na hora (antes a página
  // ficava com o sprite antigo até a usuária trocar de aba — parecia que nada tinha mudado).
  go(state.tab);
  if(ctx==='shop'){ shopModal(slot,true); return; }
}
function drawerUnequip(slot,ctx){ state.user.avatar[slot]=D.SLOT_DEFAULTS[slot]; saveDB(); syncProfileToSupabase(); closeDrawer(); go(state.tab); if(ctx==='shop'){ shopModal(slot,true); return; } }
function buyEquip(id){ const e=D.EQUIPMENT.find(x=>x.id===id); if(e) drawerEquip(e.slot,id,'shop'); }
// Ícone do item de loot (o ícone próprio do item, na cor da raridade) — usado na mochila e no loot do capítulo.
function lootItemIcon(l){ const def=D.LOOT.find(x=>x.id===l.lootId); const col=RARITY_COLOR[l.rarity||(def&&def.rarity)||'comum']||'#a39c8d'; return `<span class="lootIcon" style="color:${col}">${ic((def&&def.icon)||'gem',16)}</span>`; }
// Gaveta do loot: bônus à mostra e botão Usar/Equipar no rodapé.
function openLootDrawer(idx){
  const u=state.user, l=u.loot[idx]; if(!l) return;
  const def=D.LOOT.find(x=>x.id===l.lootId);
  const equipKind=l.kind==='xp_boost_next'||l.kind==='boss_damage';
  const col=RARITY_COLOR[l.rarity||'comum']||'#a39c8d';
  openDrawer(`${drawerHeadHTML('Loot · Capítulo '+(l.chapter||''), esc(l.name))}
  <div class="drawerBody">
    <div class="drawerPreview"><span style="color:${col}">${ic((def&&def.icon)||'gem',44)}</span><p class="small" style="color:var(--gold);text-transform:uppercase;letter-spacing:.08em;font-weight:700;margin:6px 0 0">Item de loot</p></div>
    <p class="small muted" style="margin-top:10px">Capítulo ${l.chapter||''} · <span style="color:${col};font-weight:700">${esc(l.rarity||'')}</span></p>
    <p>${esc(def?def.desc:(l.bonus||''))}</p>
    <p class="gold"><b>Bônus: ${esc(l.bonus||'')}</b></p>
    ${l.used?'<p><span class="pill">Usado</span></p>':''}
  </div>
  <div class="drawerFoot">${l.used?'<button disabled>Já usado</button>':`<button class="primary" onclick="useLootFromDrawer(${idx})">${equipKind?'Equipar':'Usar'}</button>`}<button onclick="closeDrawer()">Fechar</button></div>`);
}
function useLootFromDrawer(idx){ closeDrawer(); useLoot(idx); }
// ---------- Mochila ----------
function gearFilterBarHTML(onRefresh){
  const u=state.user;
  const allItems=D.SLOTS.flatMap(s=>itemsForSlotClass(s,u.classId));
  const colors=[...new Set(allItems.map(e=>e.color).filter(c=>c&&c!=='transparent'))];
  return `<div class="row"><button onclick="state.shopFilter='all';${onRefresh}">Todas</button><button onclick="state.shopFilter='free';${onRefresh}">Grátis</button><button onclick="state.shopFilter='premium';${onRefresh}">Premium</button><button onclick="state.shopFilter='legendary';${onRefresh}">Lendárias</button></div>
  <div class="row"><span class="small muted">Cor:</span><button onclick="state.shopColor=null;${onRefresh}">Tudo</button>${colors.slice(0,8).map(c=>`<button onclick="state.shopColor='${c}';${onRefresh}" style="background:${c};width:22px;height:22px;border-radius:50%;padding:0;border:2px solid ${state.shopColor===c?'var(--gold)':'var(--line)'}" title="${c}"></button>`).join('')}</div>
  <div class="row"><span class="small muted">Tipo:</span><button onclick="state.shopType=null;${onRefresh}">Tudo</button><button onclick="state.shopType='armor';${onRefresh}">Armadura</button><button onclick="state.shopType='robe';${onRefresh}">Roupão</button><button onclick="state.shopType='light';${onRefresh}">Traje leve</button><button onclick="state.shopType='outros';${onRefresh}">Outros</button></div>
  <div class="row"><span class="small muted">Nível:</span><button onclick="state.shopLevel=null;${onRefresh}">Tudo</button><button onclick="state.shopLevel='1-5';${onRefresh}">Nv 1–5</button><button onclick="state.shopLevel='6-10';${onRefresh}">Nv 6–10</button><button onclick="state.shopLevel='11-15';${onRefresh}">Nv 11–15</button><button onclick="state.shopLevel='16-20';${onRefresh}">Nv 16–20</button></div>`;
}
function viewBackpack(){
  const u=state.user;
  const ready=u.loot.filter(l=>!l.used).length;
  return `<div class="card"><h3>${ic('backpack',20)} Mochila</h3><div class="row"><button class="${state.filter==='Loot'?'chip goldOn':''}" onclick="state.filter='Loot';go('backpack')">Itens de loot (${ready})</button><button class="${state.filter==='Equipamentos'?'chip goldOn':''}" onclick="state.filter='Equipamentos';go('backpack')">Equipamentos (${(u.avatar.owned||[]).length})</button></div>
  <div class="avatarWrap">${avatarSVG(u,150)}<p class="muted small">${esc(u.heroName)} · Nível ${u.level} · ${ic('coin',13)} ${u.coins} · ${ic('star',13)} ${u.totalXp} XP</p></div>
  ${state.filter==='Loot'?`
    ${u.pendingXpBoost?`<p class="small gold">Equipado: Impulso ativo: próxima missão +${u.pendingXpBoost}% de XP</p>`:''}
    <p class="small muted">${ready} prontos para usar · ${u.loot.filter(l=>l.used).length} já usados</p>
    <div class="row"><button onclick="state.lootFilter='all';go('backpack')">Todos</button><button onclick="state.lootFilter='ready';go('backpack')">Prontos para usar</button><button onclick="state.lootFilter='used';go('backpack')">Já usados</button></div>
    ${u.loot.filter(l=>!state.lootFilter||state.lootFilter==='all'||(state.lootFilter==='ready'?!l.used:l.used)).map((l,i)=>`<div class="exRow"><span onclick="openLootDrawer(${u.loot.indexOf(l)})" style="cursor:pointer;display:flex;gap:8px;align-items:center">${lootItemIcon(l)}<span><b>${esc(l.name)}</b><br><span class="muted small">Capítulo ${l.chapter||''} · ${esc(l.rarity||'')} · Bônus: ${esc(l.bonus||'')}</span></span></span>${l.used?'<span class="pill">Usado</span>':`<button onclick="useLoot(${u.loot.indexOf(l)})">Usar</button>`}</div>`).join('')||'<p class="muted">Sua mochila está vazia. Complete missões e feitos do capítulo — os itens caem aqui, prontos para usar.</p>'}
    <p class="small muted">Toque num item para ver o bônus e usar/equipar na gaveta lateral.</p>`:`
    <p class="small muted">Toque numa peça para ver a prévia no avatar e equipar ou comprar — muda na hora.${isPro()?' Seu plano PRO libera todas as peças: equipe qualquer uma sem gastar moedas, enquanto o plano estiver ativo.':''}</p>
    ${gearFilterBarHTML("go('backpack')")}
    ${D.SLOTS.map(s=>{ const items=applyShopFilters(itemsForSlotClass(s,u.classId).slice().sort((a,b)=>a.unlockLevel-b.unlockLevel||a.price-b.price)); const eq=u.avatar[s];
      if(!items.length) return '';
      return `<h4>${D.SLOT_LABEL[s]} — Equipado: ${eq&&D.EQUIPMENT.find(e=>e.id===eq)?esc(D.EQUIPMENT.find(e=>e.id===eq).name):'vazio'}</h4>
      <div class="carousel">${items.map(e=>`<div class="missionCard" onclick="openEquipDrawer('${s}','${e.id}','backpack')" style="cursor:pointer"><span class="lootIcon" style="color:${e.color&&e.color!=='transparent'?e.color:'var(--gold)'}">${ic(e.icon||'gem',16)}</span><b>${esc(e.name)}</b>${e.legendary?' '+ic('crown',12):''}${e.premium?' '+ic('sparkles',12):''}<br><span class="small muted">${e.price?e.price+' '+ic('coin',12):'Grátis'}${u.avatar[s]===e.id?' · Equipado':''}${(u.avatar.owned||[]).includes(e.id)?' · Seu':''}</span></div>`).join('')}</div>`; }).join('')}
    <button onclick="go('avatar')">Ver guarda-roupa</button>`}
  </div>`;
}
function equipFromBackpack(id){ const e=D.EQUIPMENT.find(x=>x.id===id); if(e) drawerEquip(e.slot,id,'backpack'); }
function useLoot(i){ const u=state.user, l=u.loot[i]; if(!l||l.used) return; l.used=true; l.usedMonth=new Date().toISOString().slice(0,7);
  if(l.kind==='xp_flat'){ u.totalXp+=l.value||0; alert('+'+(l.value||0)+' XP aplicado!'); }
  else if(l.kind==='coins_flat'){ u.coins+=l.value||0; alert('+'+(l.value||0)+' moedas aplicadas!'); }
  else if(l.kind==='combo'){ u.totalXp+=l.value||0; u.coins+=l.value2||0; alert('+'+(l.value||0)+' XP e +'+(l.value2||0)+' moedas aplicados!'); }
  else if(l.kind==='xp_boost_next'){ u.pendingXpBoost=l.value||0; alert('Impulso armado: próxima missão +'+(l.value||0)+'% de XP!'); }
  else if(l.kind==='boss_damage'){ const b=currentBoss(); u.bossHp=Math.max(0,u.bossHp-(l.value||0)); if(u.bossHp===0){ defeatBoss(u,b); alert((l.value||0)+' de dano aplicados no boss desta semana! A '+b.name+' caiu nesta semana!'); } else alert((l.value||0)+' de dano aplicados no boss desta semana!'); }
  const lv=levelFromXp(u.totalXp); u.level=lv.level;
  saveDB(); syncProfileToSupabase(); go('backpack');
}
function unequip(s){ state.user.avatar[s]=D.SLOT_DEFAULTS[s]; saveDB(); syncProfileToSupabase(); closeDrawer(); go(state.tab==='avatar'?'avatar':'backpack'); }
// ---------- Configurações / IA ----------
function viewSettings(){
  const u=state.user;
  return `<div class="card"><h3>Configurações</h3>
  <p class="small muted">Plano atual: <b>${isPro()?'FitRPG PRO':'Gratuito'}</b> · <button onclick="state.panelView='pro';go('painel')">Ver planos PRO</button></p>
  <div class="card"><h3>Contas de teste</h3>
  <p class="small muted">Duas contas liberadas para testar tudo: Mah e Ramiro Jr. O progresso fica salvo separado, e os dois se enxergam na Social: treino conjunto, PvP e rankings com os números reais de cada um.</p>
  ${D.TEST_ACCOUNTS.map(a=>{ const acc=db.users[a.email]; return `<div class="exRow"><span><b>${esc(a.heroName)}</b> · ${esc(a.code)}<br><span class="muted small">Nível ${acc?acc.level:1} · ${acc?acc.totalXp:0} XP · ${acc?acc.coins:0} ${ic('coin',13)} · PRO</span></span>${a.email===u.email?'<span class="pill sage">Ativa agora</span>':`<button onclick="switchTestAccount('${a.email}')">Entrar nesta conta</button>`}</span></div>`; }).join('')}</div>
  <div class="card"><h3>Conta e sincronização</h3>
  <p class="small"><span style="color:var(--sage)">●</span> Perfil salvo ${MODE==='supabase'?'no Supabase (compartilhado)':'neste aparelho (modo local)'}</p>
  <p class="small muted">Progresso, avatar e treinos salvos na sua conta — continuam em qualquer dispositivo.</p>
  <p class="small muted">O login com Google, Facebook e Apple chega com o lançamento nas lojas (App Store e Google Play). Até lá, tudo fica salvo na sua conta.</p></div>
  <label class="small muted">Idioma</label><select onchange="state.user.lang=this.value;saveDB();go('settings')">${D.LANGS.map(l=>`<option ${l===u.lang?'selected':''}>${l}</option>`).join('')}</select>
  <label class="small muted">Unidades</label><select onchange="state.user.units=this.value;saveDB()"><option value="metric" ${u.units==='metric'?'selected':''}>Métrico (kg · cm)</option><option value="imperial" ${u.units==='imperial'?'selected':''}>Imperial (lb · pol)</option></select>
  <p class="small muted">Pesos e medidas são convertidos automaticamente em toda a interface.</p>
  <label class="small muted">Tema</label><select onchange="state.user.theme=this.value;applyTheme();saveDB()"><option value="dark" ${u.theme==='dark'?'selected':''}>Escuro</option><option value="light" ${u.theme==='light'?'selected':''}>Claro</option><option value="system" ${u.theme==='system'?'selected':''}>Sistema</option></select>
  <label class="small muted">Descanso padrão entre séries (segundos)</label><input type="number" min="10" max="3600" value="${u.restSeconds||90}" onchange="state.user.restSeconds=Math.max(10,Math.min(3600,parseInt(this.value)||90));saveDB()">
  <p class="small muted">Conta: ${esc(u.email)} · ${heroWord()} ${esc(u.heroName)} · Código ${esc(u.code)}</p>
  <div class="row"><button onclick="exportBackup()">Exportar backup (JSON)</button><button onclick="logout()">Sair / trocar de conta</button></div>
  <p class="small muted">Backup: exporte o JSON e guarde. Se desinstalar/apagar os dados sem backup, tudo se perde.</p></div>
  <div class="card"><h3>Lançamento nas lojas</h3>
  <p class="small"><b>Pronto no app</b></p>
  <p class="small muted">✓ Treinos, XP, níveis, avatar, bosses semanais, rankings e medalhas funcionando com os seus dados reais.<br>✓ 10 idiomas, temas claro e escuro, unidades métricas e imperiais.<br>✓ Preços do PRO definidos: Mensal R$ 12,90 · Anual R$ 99,90 · Vitalício R$ 429,90.</p>
  <p class="small"><b>Falta fora do app</b></p>
  <p class="small muted">Contas de desenvolvedora Apple Developer e Google Play no CPF; login real Google/Facebook/Apple; pagamentos reais pelas lojas — hoje simulação sem cobrança; servidor multi-jogadora + sync Apple Health / Health Connect no app publicado.</p></div>`;
}
function exportBackup(){
  const blob=new Blob([JSON.stringify({user:state.user,db:MODE==='local'?db:undefined},null,2)],{type:'application/json'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='fitrpg-backup-'+new Date().toISOString().slice(0,10)+'.json'; a.click();
}
function aiTrainer(){
  showModal(`<h3>${ic('sparkles',20)} Treinador IA — versão de teste</h3><p class="small muted">Nesta versão gratuita, o treino é gerado por regras locais (sem API paga). O serviço de IA real é um plug-in posterior.</p>
  <p><b>1 · Objetivo e foco</b></p>
  <label class="small muted">Seu objetivo</label><input id="aiGoal" placeholder="Ex.: ganhar massa muscular / perder gordura / força">
  <p class="small muted">Grupos musculares para priorizar (até 3)</p>
  <div class="row" id="aiMuscles">${['Peito','Costas','Pernas','Ombros','Bíceps','Tríceps','Abdômen','Glúteos'].map(m=>`<button class="chip" onclick="toggleAiMuscle(this,'${m}')">${m}</button>`).join('')}</div>
  <p><b>2 · Sua rotina</b></p>
  <p class="small muted">Dias por semana</p>
  <div class="row" id="aiDaysRow">${[2,3,4,5,6].map(d=>`<button class="chip ${d===3?'on':''}" onclick="setAiDays(this,${d})">${d}</button>`).join('')}</div>
  <p class="small muted">Tempo por treino</p>
  <div class="row" id="aiTimeRow">${[30,45,60,75,90].map(t=>`<button class="chip ${t===45?'on':''}" onclick="setAiTime(this,${t})">${t} min</button>`).join('')}</div>
  <p class="small muted">Divisão dos treinos</p>
  <div class="row" id="aiSplitRow">${['A IA escolhe a melhor','Corpo todo','Superior e inferior','Push · Pull · Pernas','Um grupo por dia'].map((s,i)=>`<button class="chip ${i===0?'on':''}" onclick="setAiChip(this,'aiSplitRow','${s}')">${s}</button>`).join('')}</div>
  <p><b>3 · Equipamentos e experiência</b></p>
  <p class="small muted">Equipamentos</p>
  <div class="row" id="aiEquipRow">${['Academia completa','Halteres em casa','Só peso do corpo','Máquinas e cabos'].map((s,i)=>`<button class="chip ${i===0?'on':''}" onclick="setAiChip(this,'aiEquipRow','${s}')">${s}</button>`).join('')}</div>
  <p class="small muted">Sua experiência</p>
  <div class="row" id="aiExpRow">${['Iniciante','Intermediário','Avançado'].map((s,i)=>`<button class="chip ${i===1?'on':''}" onclick="setAiChip(this,'aiExpRow','${s}')">${s}</button>`).join('')}</div>
  <p><b>4 · Cuidados e cardio</b></p>
  <label class="small muted">Dores, lesões ou exercícios que você evita</label><input id="aiLimit" placeholder="Ex.: joelho sensível; evito agachamento livre">
  <p class="small muted">Cardio</p>
  <div class="row" id="aiCardioRow">${['Sem cardio','Leve no fim do treino','HIIT curto no fim'].map((s,i)=>`<button class="chip ${i===0?'on':''}" onclick="setAiChip(this,'aiCardioRow','${s}')">${s}</button>`).join('')}</div>
  <button class="primary" id="aiGenBtn" onclick="generatePlan()">Gerar meu plano</button>
  <p class="small muted">Seu plano está sendo criado em segundo plano. Pode fechar o app: o plano continua e fica salvo aqui.</p>`);
  state.aiSel={muscles:[],days:3,time:45,split:'A IA escolhe a melhor',equip:'Academia completa',exp:'Intermediário',cardio:'Sem cardio'};
}
function generatePlan(){
  const goal=(($('#aiGoal')||{}).value||'').trim();
  if(!goal){ alert('Digite seu objetivo primeiro.'); return; }
  const s=state.aiSel||{muscles:[],days:3,time:45,split:'A IA escolhe a melhor',equip:'Academia completa',exp:'Intermediário',cardio:'Sem cardio'};
  const limit=(($('#aiLimit')||{}).value||'').toLowerCase();
  const btn=$('#aiGenBtn'); if(btn){ btn.disabled=true; btn.textContent='Seu plano está sendo criado…'; }
  setTimeout(()=>{
    const focusMuscles=s.muscles.length?s.muscles:['Peito','Costas','Pernas','Ombros','Bíceps','Tríceps','Abdômen','Glúteos'];
    const pool=D.EXERCISES.filter(e=>focusMuscles.includes(e.muscle)).filter(e=>!limit||!e.name.toLowerCase().includes(limit.split(' ')[0]));
    const perDay=Math.max(3,Math.round(s.time/12));
    const splits={'Corpo todo':focusMuscles,'Superior e inferior':null,'Push · Pull · Pernas':null,'Um grupo por dia':null};
    const plan=Array.from({length:s.days},(_,d)=>{
      let dayPool=pool;
      if(s.split==='Um grupo por dia'){ const m=focusMuscles[d%focusMuscles.length]; dayPool=pool.filter(e=>e.muscle===m); }
      if(s.split==='Push · Pull · Pernas'){ const pats=[['push'],['pull'],['squat','hinge','lunge','legmachine','glutes']][d%3]; dayPool=pool.filter(e=>pats.includes(e.pattern)); }
      if(s.split==='Superior e inferior'){ const up=['Peito','Costas','Ombros','Bíceps','Tríceps']; dayPool=pool.filter(e=>d%2===0?up.includes(e.muscle):!up.includes(e.muscle)); }
      const picked=dayPool.slice(0,perDay).length?dayPool.slice(0,perDay):pool.slice(0,perDay);
      return {day:d+1,title:(s.split==='Um grupo por dia'?focusMuscles[d%focusMuscles.length]:s.split==='Push · Pull · Pernas'?['Push','Pull','Pernas'][d%3]:s.split==='Superior e inferior'?(d%2===0?'Superior':'Inferior'):'Treino '+(d+1)),exercises:picked.map(e=>e.name),exerciseIds:picked.map(e=>e.id)};
    });
    if(s.cardio!=='Sem cardio') plan.forEach(p=>{ p.exercises.push('Esteira — caminhada'); p.exerciseIds.push('esteira'); });
    state.user.aiPlan=plan; saveDB(); closeModal();
    showModal(`<h3>${t('planReady')}</h3><p class="muted small">${esc(goal)} · ${s.days} dias/semana · ${s.time} min · ${esc(s.split)} · ${esc(s.equip)} · ${esc(s.exp)}</p>
    ${plan.map(p=>`<div class="card"><b>Dia ${p.day} — ${esc(p.title)}</b><p class="small">${p.exercises.join(' · ')}</p><button onclick="saveAiDayAsRoutine(${p.day})">Salvar dia como rotina</button></div>`).join('')}
    <button class="primary" onclick="closeModal()">OK</button>`);
  },1500);
}
function chapterLootItems(chapter,bossDropId){
  const comum=D.LOOT.find(l=>l.id===D.LOOT_COMUM[chapter % D.LOOT_COMUM.length]);
  const raro=D.LOOT.find(l=>l.id===D.LOOT_RARO[(chapter*2+1) % D.LOOT_RARO.length]);
  const finale=D.LOOT.find(l=>l.id===bossDropId)||D.LOOT.find(l=>l.id===D.LOOT_EPICO[chapter % D.LOOT_EPICO.length]);
  return [{item:comum,slot:'first'},{item:raro,slot:'days'},{item:finale,slot:'boss'}];
}
function editRoutine(i){ const r=state.user.routines[i]; state.editingRoutine={name:r.name,exercises:r.exercises.map(e=>({...e}))}; state.editingRoutineIdx=i; routineEditorModal(i); }
function routineEditorModal(idx){
  const ed=state.editingRoutine;
  showModal(`<h3>${idx>=0?'Editar build':'Nova build'}</h3>
  <label class="small muted">Nome da build</label><input id="edName" value="${esc(ed.name)}" placeholder="Ex.: Treino A — Peito e tríceps">
  <div id="edList">${ed.exercises.map((e,i)=>{ const ex=exById(e.id); return `<div class="exRow"><span><b>${esc(ex.name)}</b><br><span class="muted small">${e.sets||3} séries · ${e.reps||10} reps · ${e.weight||0} kg</span></span><button onclick="removeEdExercise(${i})">Remover</button></div>`; }).join('')||'<p class="muted small">Adicione pelo menos um exercício.</p>'}</div>
  <input id="edSearch" placeholder="Buscar exercício para adicionar…" oninput="edSearchEx(this.value)"><div id="edSearchRes"></div>
  <p class="small muted">Não achou o exercício? <button onclick="closeModal();createCustomExercise()">Criar um novo</button></p>
  <div class="row"><button class="primary" onclick="saveRoutine(${idx})">Forjar build</button><button onclick="closeModal()">Cancelar</button>${idx>=0?`<button onclick="deleteRoutine(${idx})">Excluir rotina</button>`:''}</div>`);
}
function edSearchEx(q){
  const el=$('#edSearchRes'); if(!el) return;
  q=(q||'').trim();
  if(!q){ el.innerHTML='<p class="small muted">Digite para buscar.</p>'; return; }
  const list=D.EXERCISES.filter(e=>e.name.toLowerCase().includes(q.toLowerCase())).slice(0,10);
  el.innerHTML=list.map(e=>`<div class="exRow"><span>${esc(e.name)}</span><button onclick="addEdExercise('${e.id}')">Adicionar</button></div>`).join('');
}
function addEdExercise(id){ state.editingRoutine.exercises.push({id:id,sets:3,reps:10,weight:20}); routineEditorModal(state.editingRoutineIdx??-1); }
function removeEdExercise(i){ state.editingRoutine.exercises.splice(i,1); routineEditorModal(state.editingRoutineIdx??-1); }
function saveRoutine(idx){
  const name=($('#edName')?$('#edName').value:'').trim();
  if(!name){ alert('Dê um nome para a rotina.'); return; }
  if(!state.editingRoutine.exercises.length){ alert('Adicione pelo menos um exercício.'); return; }
  const r={name:name,exercises:state.editingRoutine.exercises};
  if(idx>=0) state.user.routines[idx]=r; else state.user.routines.push(r);
  saveDB(); closeModal(); go('treino');
}
function deleteRoutine(idx){
  showModal(`<h3>Excluir esta rotina?</h3><div class="row"><button class="primary" onclick="state.user.routines.splice(${idx},1);saveDB();closeModal();go('treino')">Sim, excluir</button><button onclick="closeModal()">Voltar</button></div>`);
}
function findUserByKey(key){ return db.users[key] || null; }
function friendStats(u){
  const ym=new Date().toISOString().slice(0,7);
  const wk=weekStartOf(new Date().toISOString().slice(0,10));
  const weekW=(u.workouts||[]).filter(w=>w.date>=wk);
  const mf=monthFigures(u,ym);
  return {level:u.level,totalXp:u.totalXp,streak:u.streak||0,weekWorkouts:weekW.length,weekVolume:weekW.reduce((a,w)=>a+(w.volumeKg||0),0),monthXp:mf.xp,monthBossDamage:mf.bossDamage,monthWorkouts:mf.workouts,bossDefeats:(u.bossDefeats||[]).length,workouts:(u.workouts||[]).length,volume:(u.workouts||[]).reduce((a,w)=>a+(w.volumeKg||0),0)};
}
function rankingEntries(scope){
  const ym=new Date().toISOString().slice(0,7);
  const pool=scope==='geral'?[...allUsers()]:[state.user,...friends()];
  const entries=pool.map(u=>{
    const f=monthFigures(u,ym);
    return {email:u.email,heroName:u.heroName,classId:u.classId,isMe:u.email===state.user.email,level:u.level,xp:f.xp,bossDamage:f.bossDamage,workouts:f.workouts,user:u};
  });
  return scoreRanking(entries);
}
function removeJoint(id){
  showModal(`<h3>Remover este treino conjunto?</h3><div class="row"><button class="primary" onclick="db.joint=db.joint.filter(x=>x.id!=='${id}');saveDB();closeModal();go('social')">Sim, remover</button><button onclick="closeModal()">Voltar</button></div>`);
}
function panelCalendar(){
  const u=state.user;
  const base=state.panelMonth?new Date(state.panelMonth+'-01T00:00:00'):new Date();
  const y=base.getFullYear(), mo=base.getMonth();
  const ym=`${y}-${String(mo+1).padStart(2,'0')}`;
  const first=new Date(y,mo,1); const daysInMonth=new Date(y,mo+1,0).getDate();
  const startDow=(first.getDay()+6)%7;
  const sel=state.panelDay||new Date().toISOString().slice(0,10);
  const byDay={}; u.workouts.forEach(w=>{ byDay[w.date]=(byDay[w.date]||0)+1; });
  const monthCount=u.workouts.filter(w=>w.date.slice(0,7)===ym).length;
  const monthName=new Date(y,mo,1).toLocaleDateString('pt-BR',{month:'long',year:'numeric'});
  let cal=['seg','ter','qua','qui','sex','sáb','dom'].map(d=>`<span class="dayHead">${d}</span>`).join('');
  for(let i=0;i<startDow;i++) cal+='<span></span>';
  for(let d=1;d<=daysInMonth;d++){ const ds=`${ym}-${String(d).padStart(2,'0')}`; const n=byDay[ds]||0;
    cal+=`<span class="day ${n?'done':''} ${ds===new Date().toISOString().slice(0,10)?'today':''} ${ds===sel?'sel':''}" onclick="state.panelDay='${ds}';go('painel')">${d}${n>1?' ×'+n:''}</span>`; }
  const selWorkouts=u.workouts.filter(w=>w.date===sel);
  return `<div class="card"><h3>Crônica da jornada</h3>
  <div class="row between"><button onclick="shiftPanelMonth(-1)">‹</button><b style="text-transform:capitalize">${monthName}</b><button onclick="shiftPanelMonth(1)">›</button></div>
  <p class="small muted">${monthCount} missões no mês</p>
  <div class="calGrid">${cal}</div>
  <h4>Missões de ${sel}</h4>${selWorkouts.map(w=>`<div class="exRow"><span>${esc(w.routineName)}</span><span>${fmtKg(w.volumeKg||0)} · +${w.xp} XP</span></div>`).join('')||'<p class="muted">Nenhuma missão neste dia.</p>'}</div>`;
}
function shiftPanelMonth(d){ const base=state.panelMonth?new Date(state.panelMonth+'-01T00:00:00'):new Date(); base.setMonth(base.getMonth()+d); state.panelMonth=`${base.getFullYear()}-${String(base.getMonth()+1).padStart(2,'0')}`; go('painel'); }
function panelStats(){
  const u=state.user;
  if(!u.workouts.length) return `<div class="card"><h3>Habilidades</h3><p class="muted">Conclua sua primeira missão para ver as estatísticas.</p></div>`;
  const vol=u.workouts.reduce((a,w)=>a+(w.volumeKg||0),0);
  const reps=u.workouts.reduce((a,w)=>a+(w.repsTotal||0),0);
  const cardioMin=u.workouts.reduce((a,w)=>a+(w.cardioMin||0),0);
  const cardioKm=u.workouts.reduce((a,w)=>a+(w.cardioKm||0),0);
  const days=new Set(u.workouts.map(w=>w.date)).size;
  const f=state.graphFilter||'overview';
  const pills=[['overview','Visão geral'],['muscle','Grupo muscular'],['duration','Duração'],['exercises','Ranking de exercícios']];
  return `<div class="card"><h3>Habilidades</h3>
  <div class="row">${pills.map(([k,l])=>`<button class="${f===k?'chip goldOn':''}" onclick="state.graphFilter='${k}';go('painel')">${l}</button>`).join('')}</div>
  <div class="grid2">
    <div class="card">Missões feitas<br><b>${u.workouts.length}</b></div><div class="card">Volume total<br><b>${fmtKg(vol)}</b></div>
    <div class="card">Dias ativos<br><b>${days}</b></div><div class="card">Maior sequência<br><b>${u.streak} dia(s)</b></div>
    <div class="card">Repetições totais<br><b>${reps}</b></div><div class="card">XP de missões<br><b>${u.totalXp}</b></div>
    <div class="card">Tempo total de treino<br><b>${Math.round(u.workouts.reduce((a,w)=>a+(w.sets||[]).reduce((x,ex)=>x+ex.sets.length,0),0)*2)} min</b></div><div class="card">Tempo de cardio<br><b>${cardioMin} min · ${cardioKm} km</b></div>
  </div>
  ${f==='overview'?graphOverview():f==='duration'?graphDuration():f==='exercises'?graphExercises():graphData()}</div>`;
}
function graphOverview(){
  const u=state.user;
  const metric=state.overviewMetric||'volume';
  const weeks=Array.from({length:12},()=>({volume:0,missions:0,cardio:0}));
  const now=new Date();
  u.workouts.forEach(w=>{ const d=new Date(w.date); const diff=Math.floor((now-d)/86400000); if(diff>=0&&diff<84){ const wi=11-Math.floor(diff/7); weeks[wi].volume+=(w.volumeKg||0); weeks[wi].missions++; weeks[wi].cardio+=(w.cardioMin||0); } });
  const val=w=>metric==='volume'?w.volume:metric==='missions'?w.missions:w.cardio;
  const max=Math.max(1,...weeks.map(val));
  return `<p class="small"><b>Últimas 12 semanas</b></p>
  <div class="row"><button class="${metric==='volume'?'chip goldOn':''}" onclick="state.overviewMetric='volume';go('painel')">Volume</button><button class="${metric==='missions'?'chip goldOn':''}" onclick="state.overviewMetric='missions';go('painel')">Missões</button><button class="${metric==='cardio'?'chip goldOn':''}" onclick="state.overviewMetric='cardio';go('painel')">Cardio</button></div>
  ${weeks.map((w,i)=>{ const v=val(w); return `<div class="graphRow"><span>Sem ${i+1}</span><span>${metric==='volume'?fmtKg(v):metric==='cardio'?v+' min':v+' missões'}</span></div><div class="bar"><i style="width:${Math.round(v/max*100)}%"></i></div>`; }).join('')}`;
}
function graphDuration(){
  const u=state.user;
  const weeks=[0,0,0,0]; const now=new Date();
  u.workouts.forEach(w=>{ const d=new Date(w.date); const diff=Math.floor((now-d)/86400000); if(diff>=0&&diff<28) weeks[3-Math.floor(diff/7)]+=(w.cardioMin||0)+((w.sets||[]).reduce((a,ex)=>a+ex.sets.length,0)*2); });
  const max=Math.max(1,...weeks);
  const avg=Math.round(weeks.reduce((a,b)=>a+b,0)/Math.max(1,weeks.filter(v=>v>0).length));
  return `<p class="small"><b>Duração dos treinos por semana</b> · Sessão média: ${avg} min</p>
  ${weeks.map((v,i)=>`<div class="graphRow"><span>Semana ${i+1}</span><span>${v} min</span></div><div class="bar"><i style="width:${Math.round(v/max*100)}%;background:var(--gold)"></i></div>`).join('')}`;
}
function graphExercises(){
  const u=state.user;
  const sort=state.exRankSort||'volume';
  const agg={};
  u.workouts.forEach(w=>{(w.sets||[]).forEach(ex=>{ const e=exById(ex.id); const a=agg[ex.id]=agg[ex.id]||{name:e?e.name:ex.id,sets:0,volume:0,max:0,freq:0};
    a.sets+=ex.sets.length; a.freq++; ex.sets.forEach(s=>{ a.volume+=(s.reps||0)*(s.weight||0); a.max=Math.max(a.max,s.weight||0); }); }); });
  const rows=Object.values(agg).sort((x,y)=>sort==='volume'?y.volume-x.volume:sort==='freq'?y.freq-x.freq:y.max-x.max).slice(0,8);
  const max=Math.max(1,...rows.map(r=>sort==='volume'?r.volume:sort==='freq'?r.freq:r.max));
  return `<p class="small"><b>Ranking de exercícios</b></p>
  <div class="row"><button class="${sort==='volume'?'chip goldOn':''}" onclick="state.exRankSort='volume';go('painel')">Volume</button><button class="${sort==='freq'?'chip goldOn':''}" onclick="state.exRankSort='freq';go('painel')">Frequência</button><button class="${sort==='max'?'chip goldOn':''}" onclick="state.exRankSort='max';go('painel')">Maior carga</button></div>
  ${rows.map((r,i)=>{ const v=sort==='volume'?r.volume:sort==='freq'?r.freq:r.max; const lbl=sort==='volume'?fmtKg(v):sort==='freq'?v+'x no treino':'máx. '+v+' kg';
    return `<div class="graphRow"><span>${i+1}º ${esc(r.name)}</span><span>${lbl}</span></div><div class="bar"><i style="width:${Math.round(v/max*100)}%"></i></div>`; }).join('')||'<p class="muted">Sem dados ainda.</p>'}`;
}
function panelWeight(){
  const u=state.user;
  const ws=u.measurements.filter(m=>m.weight);
  const last=ws[ws.length-1], first=ws[0];
  const delta=ws.length>1?Math.round((last.weight-first.weight)*10)/10:0;
  return `<div class="card"><h3>Peso e medidas</h3>
  <div class="card"><b>Integração com apps de saúde</b><p class="small muted">Importa peso e cintura do app de saúde (últimos 90 dias), sem sobrescrever seus registros manuais. A sincronização é nativa — só existe no app das lojas, não nesta versão web de teste.</p></div>
  <label class="small muted">Data</label><input id="mDate" type="date" value="${new Date().toISOString().slice(0,10)}" max="${new Date().toISOString().slice(0,10)}">
  <div class="grid2">
    <div><label class="small muted">Peso (kg)</label><input id="wKg" type="number" step="0.1" placeholder="kg"></div>
    <div><label class="small muted">Cintura (cm)</label><input id="wWaist" type="number" placeholder="cm"></div>
    <div><label class="small muted">Peito (cm)</label><input id="wChest" type="number" placeholder="cm"></div>
    <div><label class="small muted">Braço (cm)</label><input id="wArm" type="number" placeholder="cm"></div>
    <div><label class="small muted">Coxa (cm)</label><input id="wThigh" type="number" placeholder="cm"></div>
    <div><label class="small muted">Quadril (cm)</label><input id="wHip" type="number" placeholder="cm"></div>
  </div>
  <button class="primary" onclick="addMeasure()">Salvar registro</button>
  ${ws.length>1?`<h4>Evolução do peso</h4><p class="small">Mais recente: ${last.weight} kg · Variação: <span style="color:${delta<=0?'var(--sage)':'var(--terra)'}">${delta>0?'+':''}${delta} kg</span></p>
  ${ws.slice(-8).map(m=>`<div class="graphRow"><span>${m.date}</span><span>${m.weight} kg</span></div><div class="bar"><i style="width:${Math.min(100,(m.weight/120)*100)}%"></i></div>`).join('')}`:''}
  <h4>Histórico do corpo</h4>${u.measurements.slice().reverse().map((m,i)=>{ const idx=u.measurements.length-1-i; return `<div class="exRow"><span>${m.date} — Peso: ${m.weight?m.weight+' kg':'—'}${m.waist?` · Cintura: ${m.waist} cm`:''}${m.chest?` · Peito: ${m.chest} cm`:''}${m.arm?` · Braço: ${m.arm} cm`:''}${m.thigh?` · Coxa: ${m.thigh} cm`:''}${m.hip?` · Quadril: ${m.hip} cm`:''}</span><button onclick="deleteMeasure(${idx})">Excluir</button></div>`; }).join('')||'<p class="muted">Nenhum registro ainda. Anote seu peso e medidas para acompanhar a evolução.</p>'}</div>`;
}
function deleteMeasure(idx){
  showModal(`<h3>Excluir este registro?</h3><div class="row"><button class="primary" onclick="state.user.measurements.splice(${idx},1);saveDB();closeModal();go('painel')">Sim, excluir</button><button onclick="closeModal()">Voltar</button></div>`);
}
function panelReport(){
  const u=state.user;
  const base=state.reportMonth?new Date(state.reportMonth+'-01T00:00:00'):new Date();
  const y=base.getFullYear(), mo=base.getMonth();
  const ym=`${y}-${String(mo+1).padStart(2,'0')}`;
  const prev=new Date(y,mo-1,1); const pym=`${prev.getFullYear()}-${String(prev.getMonth()+1).padStart(2,'0')}`;
  const cur=u.workouts.filter(w=>w.date.slice(0,7)===ym);
  const prv=u.workouts.filter(w=>w.date.slice(0,7)===pym);
  const stats=(ws)=>({missions:ws.length,days:new Set(ws.map(w=>w.date)).size,volume:ws.reduce((a,w)=>a+(w.volumeKg||0),0),xp:ws.reduce((a,w)=>a+(w.xp||0),0),coins:ws.reduce((a,w)=>a+(w.coins||0),0),records:ws.reduce((a,w)=>a+(w.prCount||0),0),cardioMin:ws.reduce((a,w)=>a+(w.cardioMin||0),0),cardioKm:ws.reduce((a,w)=>a+(w.cardioKm||0),0)});
  const c=stats(cur), p=stats(prv);
  const delta=(a,b,invert)=>{ if(!b) return '—'; const pct=Math.round((a-b)/b*100); const good=invert?pct<0:pct>0; return `<span style="color:${good?'var(--sage)':'var(--terra)'}">${pct>0?'▲':pct<0?'▼':'—'} ${Math.abs(pct)}%</span>`; };
  const monthName=new Date(y,mo,1).toLocaleDateString('pt-BR',{month:'long',year:'numeric'});
  const byDay={}; cur.forEach(w=>{ byDay[w.date]=(byDay[w.date]||0)+(w.volumeKg||0); });
  const bestDay=Object.entries(byDay).sort((a,b)=>b[1]-a[1])[0];
  const exCnt={}; cur.forEach(w=>{(w.sets||[]).forEach(ex=>{ const e=exById(ex.id); if(e) exCnt[e.name]=(exCnt[e.name]||0)+ex.sets.length; }); });
  const topEx=Object.entries(exCnt).sort((a,b)=>b[1]-a[1]).slice(0,3);
  const card=(l,v,d)=>`<div class="card">${l}<br><b>${v}</b><br><span class="small muted">vs. mês anterior ${d}</span></div>`;
  return `<div class="card"><h3>Crônica de ${monthName}</h3>
  <div class="row between"><button onclick="shiftReportMonth(-1)">‹</button><b style="text-transform:capitalize">${monthName}</b><button onclick="shiftReportMonth(1)">›</button></div>
  ${cur.length?`<div class="grid2">
    ${card('Missões feitas',c.missions,delta(c.missions,p.missions))}
    ${card('Dias de treino',c.days,delta(c.days,p.days))}
    ${card('Volume total',fmtKg(c.volume),delta(c.volume,p.volume))}
    ${card('XP',c.xp,delta(c.xp,p.xp))}
    ${card('Moedas',c.coins,delta(c.coins,p.coins))}
    ${card('Recordes',c.records,delta(c.records,p.records))}
    ${card('Tempo de cardio',c.cardioMin+' min',delta(c.cardioMin,p.cardioMin))}
    ${card('Distância de cardio',c.cardioKm+' km',delta(c.cardioKm,p.cardioKm))}
  </div>
  ${bestDay?`<div class="card"><b>Melhor dia</b><br>${new Date(bestDay[0]+'T00:00:00').toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'})} · ${fmtKg(bestDay[1])}</div>`:''}
  ${topEx.length?`<div class="card"><b>Exercícios em destaque</b>${topEx.map(([n,v])=>`<div class="exRow"><span>${esc(n)}</span><span>${v} séries</span></div>`).join('')}</div>`:''}`
  :'<p class="muted">Nenhuma missão concluída neste mês.</p>'}</div>`;
}
function shiftReportMonth(d){ const base=state.reportMonth?new Date(state.reportMonth+'-01T00:00:00'):new Date(); base.setMonth(base.getMonth()+d); state.reportMonth=`${base.getFullYear()}-${String(base.getMonth()+1).padStart(2,'0')}`; go('painel'); }
function panelTrainer(){
  const u=state.user;
  if(!isPro()) return `<div class="card"><h3>Personal trainer IA</h3><p>${ic('lock',16)} <b>Recurso PRO</b></p><p class="muted">O personal trainer de IA monta treinos personalizados para o seu objetivo, sua agenda e seus equipamentos.</p><button class="goldBtn" onclick="state.panelView='pro';go('painel')">FitRPG PRO</button></div>`;
  return `<div class="card"><h3>Personal trainer IA</h3><p class="muted">Monte seu plano em 4 passos. A geração roda em segundo plano — pode fechar o app, o plano fica salvo aqui.</p>
  <button class="primary" onclick="aiTrainer()">Criar meu plano</button>
  ${u.aiPlan?`<h4>Seu plano ficou pronto</h4>${u.aiPlan.map(p=>`<div class="card"><b>Dia ${p.day} — ${esc(p.title||'Treino')}</b><p class="small">${(p.exercises||[]).join(' · ')}</p><button onclick="saveAiDayAsRoutine(${p.day})">Salvar dia como rotina</button></div>`).join('')}`:'<p class="muted">Nenhum plano ainda.</p>'}</div>`;
}
function saveAiDayAsRoutine(day){
  const p=(state.user.aiPlan||[]).find(x=>x.day===day); if(!p) return;
  const exs=(p.exerciseIds||[]).map(id=>({id:id,sets:3,reps:10,weight:20}));
  state.user.routines.push({name:p.title||('Treino IA — Dia '+day),exercises:exs.length?exs:[{id:'supino-reto',sets:3,reps:10,weight:20}]});
  saveDB(); alert('Rotina salva!');
}
function panelPro(){
  const u=state.user;
  const tier=state.proTier||'annual';
  const feats=[
    ['Personal trainer de IA','Treinos personalizados para seu objetivo e sua rotina'],
    ['Missões ilimitadas','Mais de uma missão por dia, sem teto'],
    ['Zero anúncios','Nada entre você e a próxima série'],
    ['Grátis no PRO','Seu plano PRO libera todas as peças: equipe qualquer uma sem gastar moedas, enquanto o plano estiver ativo.'],
    ['Estatísticas completas','Todo o seu progresso, semana a semana'],
  ];
  if(isPro()) return `<div class="card"><h3>FitRPG PRO</h3><p class="sage"><b>PRO ativo</b></p><p>Plano ${u.plan} ativo. Missões ilimitadas, personal IA liberado e nenhum anúncio. Bom treino, ${heroWord()}!</p>
  <p class="small muted">Preços de referência (teste, sem cobrança): Mensal R$ 12,90 · Anual R$ 99,90 · Vitalício R$ 429,90.</p>
  <button onclick="cancelPro()">Voltar ao plano gratuito</button></div>`;
  return `<div class="card"><h3>FitRPG PRO</h3><p class="muted">A jornada completa, sem limites.</p>
  ${feats.map(([t,s])=>`<div class="exRow"><span><b>${t}</b><br><span class="muted small">${s}</span></span></div>`).join('')}
  <div class="row">${D.PRO_PLANS.map(p=>`<button class="${tier===p.id?'chip goldOn':''}" onclick="state.proTier='${p.id}';go('painel')"><b>${p.name}</b><br>${p.price}${p.id==='annual'?' <span class="pill">Economize 33%</span>':''}</button>`).join('')}</div>
  <p class="small muted">${tier==='monthly'?'Cobrado mensalmente':tier==='annual'?'Cobrado anualmente':'Pague uma vez'} · Protótipo: a ativação é imediata e nenhuma cobrança real é feita.</p>
  <button class="goldBtn" style="width:100%" onclick="subscribePro('${tier}')">Assinar o plano ${tier==='monthly'?'Mensal':tier==='annual'?'Anual':'Vitalício'}</button>
  <p class="small muted">Compre elmos, armaduras, armas e capas com moedas e equipe na hora.</p></div>`;
}
function subscribePro(tier){ const u=state.user; u.plan=tier==='monthly'?'pro_monthly':tier==='annual'?'pro_annual':'pro_lifetime'; u.proTest=true; saveDB(); alert('PRO ativado (teste, sem cobrança)!'); go('painel'); }
function cancelPro(){
  showModal(`<h3>Cancelar o PRO e voltar ao gratuito?</h3><div class="row"><button class="primary" onclick="state.user.plan='free';state.user.proTest=false;saveDB();closeModal();go('painel')">Sim, cancelar</button><button onclick="closeModal()">Voltar</button></div>`);
}
function randomAvatar(){
  const u=state.user, av=u.avatar;
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  av.hairStyle=pick(D.HAIR_STYLES).id; av.hairColor=pick(D.HAIR_COLORS); av.eyeColor=pick(D.EYE_COLORS); av.skin=pick(D.SKINS);
  av.eyeStyle=pick(D.EYE_STYLES).id; av.browStyle=pick(D.BROW_STYLES).id; av.mouthStyle=pick(D.MOUTHS).id; av.blushStyle=pick(D.BLUSH_STYLES).id; av.outfitColor=pick(D.OUTFIT_COLORS);
  saveDB(); syncProfileToSupabase(); go('avatar');
}
function saveAppearance(){ saveDB(); syncProfileToSupabase(); alert('Aparência salva! Sua '+heroWord()+' está pronta para a próxima missão.'); go('avatar'); }
function switchTestAccount(email){
  if(MODE==='supabase'){ alert('No modo Supabase, saia e entre com a outra conta na tela de login.'); return; }
  sessionStorage.setItem(SES_KEY,email); state.user=applyTestUnlock(db.users[email]); if(state.user.avatar) state.user.avatar=AV.normalizeAvatar(state.user.avatar); saveDB(); enterApp();
}
function toggleAiMuscle(btn,m){ const s=state.aiSel; const i=s.muscles.indexOf(m); if(i>=0){ s.muscles.splice(i,1); btn.classList.remove('on'); } else { if(s.muscles.length>=3){ alert('Escolha até 3 grupos musculares.'); return; } s.muscles.push(m); btn.classList.add('on'); } }
function setAiDays(btn,d){ state.aiSel.days=d; [...document.querySelectorAll('#aiDaysRow .chip')].forEach(b=>b.classList.remove('on')); btn.classList.add('on'); }
function setAiTime(btn,t){ state.aiSel.time=t; [...document.querySelectorAll('#aiTimeRow .chip')].forEach(b=>b.classList.remove('on')); btn.classList.add('on'); }
function setAiChip(btn,row,val){ const map={aiSplitRow:'split',aiEquipRow:'equip',aiExpRow:'exp',aiCardioRow:'cardio'}; state.aiSel[map[row]]=val; [...document.querySelectorAll('#'+row+' .chip')].forEach(b=>b.classList.remove('on')); btn.classList.add('on'); }
function updateHeaderBadge(){ const b=$('#backpackBtn'); if(!b||!state.user) return; const ready=(state.user.loot||[]).filter(l=>!l.used).length; b.innerHTML=`${ICONS.backpack} Mochila${ready?` <span class="pill">${ready}</span>`:''}`; }
// Restaurar sessão por aba
(function init(){ const ml=$('#modeLine'); if(ml) ml.textContent = MODE==='supabase' ? 'Modo: Supabase (compartilhado)' : 'Modo: local (neste navegador — configure o Supabase em config.js para sincronizar entre dispositivos)'; const s=sessionStorage.getItem(SES_KEY); if(s && db.users[s]){ state.user=db.users[s]; enterApp(); } })();
