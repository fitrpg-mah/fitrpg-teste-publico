/* FitRPG — avatar pixel 56x76, transpilado do protótipo (Avatar.tsx).
   O sprite é uma lista de retângulos (grade 56x76) desenhada camada por
   camada: capa/asas, cabelo de trás, pernas/botas, braços, tronco, mão
   secundária, arma, rosto, cabelo da frente, elmo e brilhos premium.
   Equipar/desequipar aparece na hora porque cada peça é uma camada. */
(function(){
"use strict";
const D = window.FITRPG_DATA;
function shade(hex, f){
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex||"").trim());
  if(!m) return hex;
  const n = parseInt(m[1], 16);
  const r = Math.min(255, Math.round(((n >> 16) & 255) * f));
  const g = Math.min(255, Math.round(((n >> 8) & 255) * f));
  const b = Math.min(255, Math.round((n & 255) * f));
  return "rgb(" + r + "," + g + "," + b + ")";
}
function px(list, x, y, w, h, c, o){ list.push({x:x, y:y, w:w, h:h, c:c, o:o}); }
const ROBE_TORSOS = new Set(["torso-robe-mago", "torso-vestes-clerigo", "torso-manto-druida", "torso-manto-estrelado", "torso-manto-sombrio", "torso-robe-simples", "torso-manto-galaxia", "torso-robe-areia", "torso-robe-violeta", "torso-vestes-azuis", "torso-robe-cinza", "torso-vestes-douradas", "torso-robe-esmeralda", "torso-robe-celeste", "torso-veste-fenix", "leg-mago-torso-ouro", "leg-mago-torso-feito", "leg-feiticeiro-torso-ouro", "leg-feiticeiro-torso-feito", "leg-bruxo-torso-ouro", "leg-bruxo-torso-feito", "leg-clerigo-torso-ouro", "leg-clerigo-torso-feito", "leg-druida-torso-ouro", "leg-druida-torso-feito"]);
const ARMOR_TORSOS = new Set(["torso-couro", "torso-bronze", "torso-prata", "torso-ouro", "torso-placas-guerra", "torso-pele-lobo", "torso-armadura-sagrada", "torso-couro-sombrio", "torso-patrulha", "torso-couro-reforcado", "torso-placas-obsidiana", "torso-armadura-cristal", "torso-cota-malha", "torso-peitoral-ferro", "torso-armadura-aurora", "torso-armadura-dragao", "torso-armadura-eclipse", "leg-guerreiro-torso-ouro", "leg-guerreiro-torso-feito", "leg-paladino-torso-ouro", "leg-paladino-torso-feito"]);
const HELM_HAIR_HIDERS = new Set([
  "head-elmo-bronze",
  "head-elmo-prata",
  "head-elmo-aco",
  "head-capuz",
  "head-chapeu-mago",
  "head-elmo-crista",
  "head-elmo-alado",
  "head-elmo-dragao",
  "head-chifres",
  "head-mitra",
  "head-chapeu-bardo",
  "head-elmo-ferro",
  "head-elmo-dourado",
  "head-capuz-cinza",
  "head-capuz-vento",
  "head-elmo-couro",
  "head-elmo-vigia",
  "head-chapeu-couro",
  "leg-guerreiro-head-ouro", "leg-guerreiro-head-feito",
  "leg-barbaro-head-ouro", "leg-barbaro-head-feito",
  "leg-paladino-head-ouro", "leg-paladino-head-feito",
  "leg-ladino-head-ouro", "leg-ranger-head-ouro", "leg-ranger-head-feito",
  "leg-mago-head-ouro", "leg-clerigo-head-ouro", "leg-clerigo-head-feito",
  "leg-bardo-head-ouro", "leg-bardo-head-feito",
]);
const TIER_METALS = ["", "#b0793f", "#c0c6ce", "#c9a86a", "#c9a86a"];
const STEEL = "#d7dce2";
const STEEL_D = "#9aa3ad";
const GOLD = "#c9a86a";
const WOOD = "#7a4a21";
const WOOD_D = "#4a3220";

function armorTier(level){ if(level>=20) return 4; if(level>=14) return 3; if(level>=9) return 2; if(level>=5) return 1; return 0; }
function classById(id){
  const mapped = ({guerreira:"guerreiro",arqueira:"ranger",maga:"mago",paladina:"paladino"})[id] || id;
  return D.CLASSES.find(c=>c.id===mapped) || D.CLASSES[0];
}
function equipById(id){ return D.EQUIPMENT.find(i=>i.id===id); }
function isRobeClass(classId){ return !!classById(classId).robe; }
function itemUsableByClass(item, classId){
  if(!item) return false;
  if(item.classes && !item.classes.includes(classId)) return false;
  if(item.gear==="armor" && isRobeClass(classId)) return false;
  if(item.gear==="robe" && !isRobeClass(classId)) return false;
  return true;
}
const SLOT_DEFAULTS = {head:"head-none", torso:"torso-treino", weapon:"weapon-espada-treino", offhand:"offhand-none", cape:"cape-none"};
function sanitizeEquipForClass(cfg){
  const next = Object.assign({}, cfg);
  ["head","torso","weapon","offhand","cape"].forEach(slot=>{
    const item = equipById(next[slot]);
    if(item && !itemUsableByClass(item, next.classId)) next[slot] = SLOT_DEFAULTS[slot];
  });
  return next;
}
const DEFAULT_AVATAR = {classId:"guerreiro", bodyType:"feminino", skin:"#e8b08a", hairStyle:"longo",
  hairColor:"#3b2a20", eyeColor:"#4a2f1d", browStyle:"natural", eyeStyle:"grande",
  mouthStyle:"suave", blushStyle:"leve", outfitColor:"#7fb069", accessory:"nenhum",
  head:"head-none", torso:"torso-treino", weapon:"weapon-espada-treino",
  offhand:"offhand-none", cape:"cape-none", owned:[]};
function normalizeAvatar(raw){
  const base = Object.assign({}, DEFAULT_AVATAR, raw || {});
  base.classId = ({guerreira:"guerreiro",arqueira:"ranger",maga:"mago",paladina:"paladino"})[base.classId] || base.classId;
  if(!D.CLASSES.some(c=>c.id===base.classId)) base.classId = "guerreiro";
  if(base.bodyType !== "masculino") base.bodyType = "feminino";
  if(!base.eyeColor) base.eyeColor = DEFAULT_AVATAR.eyeColor;
  const has = (list, id)=>list.some(s=>s.id===id);
  if(!has(D.BROW_STYLES, base.browStyle)) base.browStyle = DEFAULT_AVATAR.browStyle;
  if(!has(D.EYE_STYLES, base.eyeStyle)) base.eyeStyle = DEFAULT_AVATAR.eyeStyle;
  if(!has(D.MOUTH_STYLES, base.mouthStyle)) base.mouthStyle = DEFAULT_AVATAR.mouthStyle;
  if(!has(D.BLUSH_STYLES, base.blushStyle)) base.blushStyle = DEFAULT_AVATAR.blushStyle;
  const s = sanitizeEquipForClass(base);
  const owned = new Set([...D.EQUIPMENT.filter(i=>i.price===0).map(i=>i.id), ...(Array.isArray(base.owned)?base.owned:[])]);
  [s.head, s.torso, s.weapon, s.offhand, s.cape].forEach(id=>owned.add(id));
  s.owned = [...owned];
  return s;
}
/* Migra o avatar numérico antigo (índices) para a configuração do protótipo. */
function migrateAvatar(old, classId){
  if(!old) return normalizeAvatar({classId:classId||"guerreiro"});
  if(typeof old.hairStyle === "string") return normalizeAvatar(Object.assign({classId:classId||"guerreiro"}, old));
  const pick = (list, i)=>list[((i||0)%list.length+list.length)%list.length];
  const hair = pick(D.HAIR_STYLES, old.hair);
  const skin = pick(D.SKINS, old.skin);
  return normalizeAvatar({classId:classId||"guerreiro",
    bodyType: old.base === "masculina" ? "masculino" : "feminino",
    skin: skin, hairStyle: hair.id, hairColor: pick(D.HAIR_COLORS, old.hairColor),
    eyeColor: pick(D.EYE_COLORS, old.eyeColor),
    eyeStyle: pick(D.EYE_STYLES, old.eye).id, mouthStyle: pick(D.MOUTH_STYLES, old.mouth).id,
    browStyle: pick(D.BROW_STYLES, old.brows).id,
    outfitColor: pick(D.OUTFIT_COLORS, old.baseColor)});
}

function avatarRects(config, level){
  const cfg = normalizeAvatar(config);
  const tier = armorTier(level || 1);
  const cls = classById(cfg.classId);
  const fem = cfg.bodyType !== "masculino";
  const skin = cfg.skin === "transparent" ? "#e8b08a" : cfg.skin;
  const skinD = shade(skin, 0.85);
  const hair = cfg.hairColor;
  const hairD = shade(hair, 0.7);
  const hairL = shade(hair, 1.3);
  const outfit = cfg.outfitColor;
  const outfitD = shade(outfit, 0.72);
  const head = equipById(cfg.head);
  const torso = equipById(cfg.torso);
  const weapon = equipById(cfg.weapon);
  const offhand = equipById(cfg.offhand);
  const cape = equipById(cfg.cape);
  const isTreino = !torso || torso.id === "torso-treino";
  const torsoColor = isTreino ? outfit : torso.color;
  const torsoD = shade(torsoColor, 0.7);
  const torsoL = shade(torsoColor, 1.22);
  const robe = (torso ? ROBE_TORSOS.has(torso.id) : false) || (isTreino && cls.robe);
  const armor = torso ? ARMOR_TORSOS.has(torso.id) : false;
  const sash = torso && torso.id === "torso-faixas-monge";
  const hideHair = HELM_HAIR_HIDERS.has(cfg.head);
  const L = [];

  // chão
  px(L, 13, 73, 30, 2, "#000000", 0.3);

  // ——— asas (slot da capa): silhueta inteira nova, atrás de tudo ———
  if (cape && (cape.id === "cape-asas-fenix" || cape.id === "cape-asas-gelo")) {
    const cc = cape.color;
    const mid = cape.id === "cape-asas-fenix" ? "#d06a4a" : shade(cc, 0.82);
    const tip = cape.id === "cape-asas-fenix" ? "#b03a2e" : "#5b84a6";
    const hi = cape.id === "cape-asas-fenix" ? "#f2d16b" : "#ffffff";
    // fileiras de penas em leque, dos dois lados do corpo (espelhadas)
    for (const s of [0, 1]) {
      const m = (x, y, w, h, col, o) =>
        px(L, s === 0 ? x : 56 - x - w, y, w, h, col, o);
      m(10, 24, 10, 7, cc);
      m(7, 31, 12, 7, cc);
      m(6, 38, 12, 7, mid);
      m(7, 45, 11, 7, mid);
      m(9, 52, 9, 8, tip);
      m(11, 60, 6, 6, tip);
      m(10, 24, 10, 2, hi, 0.8); // brilho da fileira de cima
      m(8, 33, 2, 26, shade(cc, 0.65), 0.55); // sulcos das penas
      m(12, 33, 2, 24, shade(cc, 0.65), 0.45);
    }
  }

  // ——— capa (atrás de tudo) ———
  if (cape && cape.id !== "cape-none" && cape.id !== "cape-asas-fenix" && cape.id !== "cape-asas-gelo") {
    const cc = cape.color;
    px(L, 19, 26, 18, 44, shade(cc, 0.82));
    px(L, 16, 38, 24, 32, shade(cc, 0.82));
    px(L, 16, 66, 24, 4, shade(cc, 0.6));
    px(L, 21, 30, 2, 36, shade(cc, 1.05), 0.6); // dobra da capa
    px(L, 33, 30, 2, 36, shade(cc, 1.05), 0.6);
    if (cape.id === "cape-dourada" || cape.id === "cape-manto-real") {
      px(L, 20, 30, 3, 3, GOLD); // fechos dourados
      px(L, 33, 30, 3, 3, GOLD);
    }
    if (cape.id === "cape-aurora") {
      // degradê da aurora boreal: faixas verde-azuladas descendo pela capa
      px(L, 16, 44, 24, 4, "#2e6e6a", 0.55);
      px(L, 16, 52, 24, 4, "#4a9e8e", 0.55);
      px(L, 16, 60, 24, 4, "#7fc46a", 0.45);
      px(L, 20, 30, 3, 3, GOLD); // fechos dourados
      px(L, 33, 30, 3, 3, GOLD);
    }
    if (cape.id === "cape-constelacao") {
      // céu bordado: estrelas ligadas por fios claros e uma lua crescente
      px(L, 20, 34, 2, 2, "#ede8dc", 0.95);
      px(L, 27, 40, 2, 2, "#ede8dc", 0.9);
      px(L, 33, 36, 2, 2, "#ede8dc", 0.85);
      px(L, 23, 50, 2, 2, "#ede8dc", 0.85);
      px(L, 31, 56, 2, 2, "#ede8dc", 0.8);
      px(L, 21, 62, 2, 2, "#ede8dc", 0.7);
      px(L, 22, 37, 5, 1, "#ede8dc", 0.35); // fios da constelação
      px(L, 29, 38, 4, 1, "#ede8dc", 0.3);
      px(L, 25, 47, 6, 1, "#ede8dc", 0.3);
      px(L, 34, 28, 3, 3, GOLD); // lua crescente
      px(L, 35, 27, 2, 5, GOLD);
      px(L, 35, 28, 2, 3, shade(cc, 0.82));
    }
    if (cape.id === "cape-amanhecer") {
      // degradê do amanhecer: faixas do laranja ao ouro descendo pela capa
      px(L, 16, 44, 24, 4, "#d98a2b", 0.55);
      px(L, 16, 52, 24, 4, "#e8a33d", 0.55);
      px(L, 16, 60, 24, 4, "#f2d16b", 0.5);
      px(L, 20, 30, 3, 3, GOLD); // fechos dourados
      px(L, 33, 30, 3, 3, GOLD);
    }
  }

  // ——— cabelo longo atrás do corpo ———
  // O painel de trás aparece MESMO com elmo/capuz equipado: o cabelo longo
  // continua descendo pelas costas, escapando por baixo da peça — o topo
  // fica coberto pela peça de cabeça, desenhada depois.
  if (cfg.hairStyle === "longo") {
    px(L, 15, 4, 26, 52, hair);
    px(L, 15, 4, 26, 52, hairD, 0.25);
    px(L, 17, 10, 3, 42, hairD);
    px(L, 36, 10, 3, 42, hairD);
    px(L, 21, 12, 2, 38, hairL, 0.5); // faixa de brilho descendo pelo comprimento
    px(L, 32, 16, 2, 30, hairL, 0.35);
    px(L, 15, 52, 26, 4, hairD);
  }
  if (cfg.hairStyle === "liso") {
    px(L, 16, 4, 24, 20, hair);
    px(L, 21, 8, 2, 13, hairL, 0.5);
  }
  // ——— cabelo bem longo atrás do corpo (novos estilos) ———
  if (
    cfg.hairStyle === "cachos-longos" ||
    cfg.hairStyle === "ondas-longas" ||
    cfg.hairStyle === "veo" ||
    cfg.hairStyle === "dreads" ||
    cfg.hairStyle === "trancinhas"
  ) {
    px(L, 15, 4, 26, 48, hair);
    px(L, 15, 4, 26, 48, hairD, 0.22);
    px(L, 17, 10, 3, 38, hairD);
    px(L, 36, 10, 3, 38, hairD);
    px(L, 22, 12, 2, 32, hairL, 0.45); // brilho nas pontas e no comprimento
    px(L, 31, 18, 2, 24, hairL, 0.3);
    px(L, 15, 48, 26, 4, hairD);
  }
  if (cfg.hairStyle === "mullet") {
    px(L, 16, 4, 24, 30, hair);
    px(L, 22, 10, 2, 16, hairL, 0.45);
    px(L, 16, 30, 24, 4, hairD);
  }

  // ——— pernas e botas ———
  const boot = "#4a3220";
  const bootD = "#2e2015";
  const bootL = "#6e4f30";
  if (robe) {
    px(L, 20, 64, 7, 4, shade(torsoColor, 0.8)); // barra da veste
    px(L, 29, 64, 7, 4, shade(torsoColor, 0.8));
    px(L, 19, 68, 8, 5, boot);
    px(L, 29, 68, 8, 5, boot);
    px(L, 19, 68, 8, 2, bootL);
    px(L, 29, 68, 8, 2, bootL);
    px(L, 19, 72, 8, 1, bootD);
    px(L, 29, 72, 8, 1, bootD);
  } else if (fem) {
    // saia/túnica, pernas à mostra e botas com cano felpudo (estilo do anexo)
    px(L, 21, 54, 5, 7, skin);
    px(L, 30, 54, 5, 7, skin);
    px(L, 21, 57, 5, 2, skinD, 0.5); // sombra da saia
    px(L, 30, 57, 5, 2, skinD, 0.5);
    px(L, 20, 61, 7, 3, "#d8d2c2"); // cano felpudo
    px(L, 29, 61, 7, 3, "#d8d2c2");
    px(L, 20, 64, 7, 9, boot);
    px(L, 29, 64, 7, 9, boot);
    px(L, 20, 64, 7, 2, bootL);
    px(L, 29, 64, 7, 2, bootL);
    px(L, 20, 71, 7, 2, bootD);
    px(L, 29, 71, 7, 2, bootD);
    px(L, 24, 67, 3, 2, GOLD, 0.8); // detalhe da bota
    px(L, 29, 67, 3, 2, GOLD, 0.8);
  } else {
    px(L, 21, 50, 6, 15, "#2c2620"); // calça
    px(L, 29, 50, 6, 15, "#2c2620");
    px(L, 21, 50, 2, 15, "#3a352d");
    px(L, 29, 50, 2, 15, "#3a352d");
    px(L, 20, 65, 8, 8, boot);
    px(L, 28, 65, 8, 8, boot);
    px(L, 20, 65, 8, 2, bootL);
    px(L, 28, 65, 8, 2, bootL);
    px(L, 20, 71, 8, 2, bootD);
    px(L, 28, 71, 8, 2, bootD);
  }

  // ——— braços ———
  const armL = fem ? 15 : 14;
  const armR = fem ? 37 : 38;
  px(L, armL, 31, 5, 10, torsoColor); // manga esq.
  px(L, armL, 31, 5, 2, torsoL);
  px(L, armR, 31, 5, 10, torsoColor); // manga dir.
  px(L, armR, 31, 5, 2, torsoL);
  if (armor) {
    px(L, armL, 41, 5, 8, torsoColor); // guarda-braço
    px(L, armL, 41, 5, 2, torsoL);
    px(L, armR, 41, 5, 8, torsoColor);
    px(L, armR, 41, 5, 2, torsoL);
  } else {
    px(L, armL, 41, 5, 8, skin);
    px(L, armR, 41, 5, 8, skin);
  }
  px(L, armL, 49, 5, 5, skin); // mão esq.
  px(L, armR, 49, 5, 5, skin); // mão dir.

  // ——— tronco ———
  if (robe) {
    px(L, 19, 30, 18, 12, torsoColor);
    px(L, 19, 30, 18, 3, torsoL); // ombros
    px(L, 18, 42, 20, 12, torsoColor);
    px(L, 17, 54, 22, 14, torsoColor);
    px(L, 17, 64, 22, 4, torsoD); // barra
    px(L, 27, 33, 2, 30, torsoD); // abertura da veste
    px(L, 18, 44, 20, 4, WOOD_D); // cinto
    px(L, 26, 43, 4, 5, GOLD); // fivela
    if (torso?.id === "torso-vestes-clerigo") {
      px(L, 24, 34, 8, 3, GOLD, 0.85); // detalhes dourados
      px(L, 27, 37, 2, 6, GOLD, 0.7);
    }
    if (torso?.id === "torso-manto-druida") {
      px(L, 21, 34, 3, 3, "#7fae6e"); // folhas
      px(L, 32, 36, 3, 3, "#7fae6e");
      px(L, 24, 52, 3, 3, "#7fae6e", 0.8);
    }
    if (torso?.id === "torso-manto-estrelado") {
      px(L, 22, 35, 2, 2, "#d8d2c2", 0.9); // estrelas bordadas
      px(L, 31, 38, 2, 2, "#d8d2c2", 0.8);
      px(L, 24, 48, 2, 2, "#d8d2c2", 0.7);
      px(L, 33, 55, 2, 2, "#d8d2c2", 0.8);
    }
    if (torso?.id === "torso-manto-sombrio") {
      px(L, 19, 42, 20, 2, "#5b3a8e", 0.8); // forro violeta
      px(L, 27, 33, 2, 30, "#5b3a8e", 0.55);
    }
    if (torso?.id === "torso-manto-galaxia") {
      // céu bordado: muitas estrelas e um brilho violeta (peça premium)
      px(L, 21, 34, 2, 2, "#ede8dc", 0.95);
      px(L, 30, 36, 2, 2, "#ede8dc", 0.85);
      px(L, 24, 40, 2, 2, "#b8a6e8", 0.9);
      px(L, 33, 44, 2, 2, "#ede8dc", 0.8);
      px(L, 22, 50, 2, 2, "#ede8dc", 0.75);
      px(L, 29, 56, 2, 2, "#b8a6e8", 0.8);
      px(L, 34, 60, 2, 2, "#ede8dc", 0.7);
      px(L, 20, 60, 2, 2, "#ede8dc", 0.7);
    }
    if (torso?.id === "torso-robe-celeste") {
      // céu claro bordado: estrelas claras e barra luminosa (peça premium)
      px(L, 21, 34, 2, 2, "#ffffff", 0.95);
      px(L, 31, 37, 2, 2, "#ffffff", 0.85);
      px(L, 24, 42, 2, 2, "#f2d16b", 0.9);
      px(L, 33, 48, 2, 2, "#ffffff", 0.8);
      px(L, 22, 54, 2, 2, "#ffffff", 0.75);
      px(L, 30, 60, 2, 2, "#f2d16b", 0.8);
      px(L, 18, 62, 20, 2, "#ffffff", 0.35); // barra luminosa
    }
    if (torso?.id === "torso-veste-fenix") {
      // degradê de chamas subindo da barra, com penas douradas bordadas
      px(L, 17, 62, 22, 3, "#b03a2e", 0.85);
      px(L, 17, 58, 22, 4, "#d06a4a", 0.8);
      px(L, 18, 54, 20, 4, "#d98a2b", 0.65);
      px(L, 20, 48, 20, 2, "#e8a33d", 0.4);
      px(L, 22, 36, 3, 2, GOLD, 0.9); // penas douradas
      px(L, 31, 39, 3, 2, GOLD, 0.8);
      px(L, 25, 44, 3, 2, GOLD, 0.7);
    }
    if (torso?.id === "torso-vestes-douradas") {
      px(L, 19, 36, 18, 2, GOLD, 0.7); // faixa dourada no peito
      px(L, 27, 38, 2, 8, GOLD, 0.55);
    }
    if (torso?.id === "torso-robe-esmeralda") {
      px(L, 18, 62, 20, 2, GOLD, 0.5); // barra bordada
      px(L, 24, 36, 2, 2, "#7fc46a", 0.9);
      px(L, 31, 40, 2, 2, "#7fc46a", 0.8);
    }
  } else {
    const tx = fem ? 20 : 19;
    const tw = fem ? 16 : 18;
    px(L, tx, 30, tw, 22, torsoColor);
    px(L, tx, 30, tw, 3, torsoL); // ombros/brilho
    px(L, tx, 30, 2, 22, torsoD, 0.55); // contorno
    px(L, tx + tw - 2, 30, 2, 22, torsoD, 0.55);
    // decote em V do traje de treino
    if (isTreino) {
      px(L, 26, 30, 4, 2, skin);
      px(L, 27, 32, 2, 2, skin);
      px(L, tx, 36, tw, 2, outfitD, 0.6); // faixa do traje
    }
    if (armor) {
      // placa do peito com brilho, sulco central e bordas
      px(L, tx + 2, 34, tw - 4, 11, torsoL);
      px(L, tx + 2, 34, tw - 4, 2, shade(torsoColor, 1.45));
      px(L, tx + 2, 43, tw - 4, 2, torsoD);
      px(L, 27, 35, 2, 9, torsoD, 0.6);
      if (torso?.id === "torso-couro") {
        for (let i = 0; i < 5; i++) px(L, tx + 2 + i * 3, 33 + i * 3, 3, 3, torsoD); // alça diagonal
        px(L, 26, 38, 4, 4, GOLD);
      }
      if (torso?.id === "torso-cota-malha") {
        // padrão xadrez dos anéis de malha sobre a placa
        for (let r = 0; r < 3; r++)
          for (let i = 0; i < 4; i++)
            px(L, tx + 3 + i * 4 + (r % 2) * 2, 35 + r * 4, 2, 2, torsoD, 0.8);
      }
      if (torso?.id === "torso-armadura-dragao") {
        // escamas sobrepostas sobre a placa e o coração de dragão no peito
        for (let r = 0; r < 3; r++)
          for (let i = 0; i < 4; i++)
            px(L, tx + 3 + i * 4 + (r % 2) * 2, 35 + r * 4, 3, 2, torsoD, 0.85);
        px(L, 26, 37, 4, 4, "#b03a2e"); // coração de dragão
        px(L, 27, 38, 2, 2, "#e58bb1");
      }
      if (torso?.id === "torso-armadura-eclipse") {
        // anel violeta do eclipse brilhando no centro do peito
        px(L, 25, 35, 6, 2, "#8e7cc3");
        px(L, 25, 41, 6, 2, "#8e7cc3");
        px(L, 24, 37, 2, 4, "#8e7cc3");
        px(L, 30, 37, 2, 4, "#8e7cc3");
        px(L, 26, 37, 4, 4, "#14100d");
        px(L, 27, 38, 2, 2, "#5b3a8e");
      }
      if (torso?.id === "torso-armadura-aurora") {
        // vivos dourados e degradê quente sobre (peça premium)
        px(L, tx + 2, 40, tw - 4, 2, GOLD, 0.85);
        px(L, tx + 2, 34, tw - 4, 2, "#f2d16b", 0.8);
        px(L, 26, 36, 4, 4, GOLD); // brasão do sol
        px(L, 27, 37, 2, 2, "#f2d16b");
      }
      if (tier >= 2 || torso?.id === "torso-prata" || torso?.id === "torso-ouro") {
        px(L, 26, 37, 4, 4, GOLD); // brasão
        px(L, 27, 38, 2, 2, shade(GOLD, 1.3));
      }
    }
    if (sash) {
      // faixas cruzadas sobre o traje base
      for (let i = 0; i < 6; i++) px(L, tx + 1 + i * 2, 32 + i * 3, 4, 4, torso.color);
      for (let i = 0; i < 6; i++) px(L, tx + tw - 5 - i * 2, 32 + i * 3, 4, 4, torsoD);
      px(L, 26, 40, 4, 4, GOLD);
    }
    if (torso?.id === "torso-traje-bardo") {
      px(L, tx + 2, 34, tw - 4, 2, GOLD, 0.8); // vivos dourados
      px(L, tx + 2, 40, tw - 4, 2, shade(torsoColor, 1.35));
      px(L, 26, 36, 4, 4, GOLD);
    }
    if (torso?.id === "torso-tunica-vento") {
      // faixas claras cruzadas, com fios brancos de vento
      for (let i = 0; i < 5; i++) px(L, tx + 1 + i * 3, 33 + i * 3, 4, 3, shade(torsoColor, 1.25), 0.85);
      px(L, tx + 2, 36, tw - 4, 1, "#ffffff", 0.55);
      px(L, tx + 2, 42, tw - 4, 1, "#ffffff", 0.4);
    }
    if (torso?.id === "torso-tunica-real") {
      // gola e botões dourados: a peça paga muda o traje inteiro
      px(L, tx + 2, 30, tw - 4, 2, GOLD, 0.9);
      px(L, 27, 34, 2, 2, GOLD);
      px(L, 27, 38, 2, 2, GOLD);
      px(L, 27, 42, 2, 2, GOLD);
      px(L, tx + 2, 44, tw - 4, 2, GOLD, 0.6);
    }
    if (torso?.id === "torso-gibao-sombrio") {
      px(L, tx + 2, 34, tw - 4, 2, "#c0c6ce", 0.7); // vivos de prata
      px(L, 27, 36, 2, 8, "#c0c6ce", 0.45);
    }
    if (torso?.id === "torso-colete-escamas") {
      for (let r = 0; r < 3; r++)
        for (let i = 0; i < 4; i++)
          px(L, tx + 3 + i * 4 + (r % 2) * 2, 35 + r * 4, 3, 2, torsoL, 0.8); // escamas
    }
    // ombreiras: da peça de armadura ou do nível (tier)
    const pauldron = armor ? torsoColor : tier >= 1 ? TIER_METALS[tier] : null;
    if (pauldron) {
      px(L, armL - 1, 28, 8, 7, pauldron);
      px(L, armL - 1, 28, 8, 2, shade(pauldron, 1.3));
      px(L, armL - 1, 33, 8, 2, shade(pauldron, 0.7));
      px(L, armR - 2, 28, 8, 7, pauldron);
      px(L, armR - 2, 28, 8, 2, shade(pauldron, 1.3));
      px(L, armR - 2, 33, 8, 2, shade(pauldron, 0.7));
      if (armor && (torso?.id === "torso-prata" || torso?.id === "torso-ouro")) {
        px(L, armL + 2, 30, 2, 2, GOLD); // pino dourado
        px(L, armR + 1, 30, 2, 2, GOLD);
      }
    }
    // cinto e fivela
    px(L, tx, 47, tw, 4, WOOD_D);
    px(L, tx, 47, tw, 1, shade(WOOD_D, 1.5));
    px(L, 26, 46, 4, 5, GOLD);
    px(L, 27, 47, 2, 3, shade(GOLD, 0.75));
    if (fem) {
      // sainha da túnica/armadura
      px(L, 19, 51, 18, 5, shade(torsoColor, 0.88));
      px(L, 19, 54, 18, 2, torsoD);
      px(L, 22, 51, 2, 4, torsoD, 0.6);
      px(L, 27, 51, 2, 4, torsoD, 0.6);
      px(L, 32, 51, 2, 4, torsoD, 0.6);
    } else {
      px(L, tx, 51, tw, 3, shade(torsoColor, 0.85));
    }
  }

  // ——— mão secundária (esquerda da tela) ———
  if (offhand && offhand.id !== "offhand-none") {
    const c = offhand.color;
    if (
      offhand.id === "offhand-escudo-madeira" ||
      offhand.id === "offhand-escudo-ferro" ||
      offhand.id === "offhand-escudo-runas" ||
      offhand.id === "offhand-escudo-kite" ||
      offhand.id === "offhand-escudo-simples" ||
      offhand.id === "offhand-escudo-sol" ||
      offhand.id === "offhand-escudo-couro" ||
      offhand.id === "offhand-broquel" ||
      offhand.id === "offhand-escudo-redondo" ||
      offhand.id === "offhand-escudo-azul" ||
      offhand.id === "offhand-escudo-verde" ||
      offhand.id === "offhand-escudo-vinho" ||
      offhand.id === "offhand-escudo-obsidiana" ||
      offhand.id === "offhand-escudo-aurora" ||
      offhand.id === "offhand-escudo-dragao" ||
      offhand.id === "offhand-escudo-eclipse" ||
      offhand.id === "leg-guerreiro-offhand-ouro" ||
      offhand.id === "leg-guerreiro-offhand-feito" ||
      offhand.id === "leg-barbaro-offhand-ouro" ||
      offhand.id === "leg-barbaro-offhand-feito" ||
      offhand.id === "leg-paladino-offhand-ouro" ||
      offhand.id === "leg-ladino-offhand-feito" ||
      offhand.id === "leg-druida-offhand-feito"
    ) {
      const tall = offhand.id === "offhand-escudo-runas";
      const top = tall ? 26 : 29;
      const rim = offhand.id === "offhand-escudo-madeira" ? STEEL_D : shade(c, 0.65);
      px(L, 2, top, 13, 10, c);
      px(L, 2, top + 10, 13, 9, c);
      px(L, 4, top + 19, 9, 4, c);
      px(L, 6, top + 23, 5, 3, c);
      px(L, 2, top, 13, 2, rim); // bordas de reforço
      px(L, 2, top, 2, 21, rim);
      px(L, 13, top, 2, 21, rim);
      if (offhand.id === "offhand-escudo-madeira") {
        px(L, 6, top + 2, 2, 19, shade(c, 0.8)); // tábuas
        px(L, 10, top + 2, 2, 19, shade(c, 0.8));
        px(L, 2, top + 9, 13, 2, rim);
      } else {
        px(L, 7, top + 3, 3, 15, shade(c, 1.18)); // relevo central
        px(L, 4, top + 8, 9, 3, GOLD, 0.9); // brasão
      }
      px(L, 6, top + 7, 5, 5, GOLD); // umbo central
      px(L, 7, top + 8, 3, 3, shade(GOLD, 1.3));
      if (offhand.id === "offhand-escudo-dragao") {
        // escamas sobre o escudo e o olho dourado do dragão sobre o umbo
        px(L, 3, top + 4, 3, 2, shade(c, 0.7), 0.8);
        px(L, 10, top + 4, 3, 2, shade(c, 0.7), 0.8);
        px(L, 3, top + 14, 3, 2, shade(c, 0.7), 0.8);
        px(L, 10, top + 14, 3, 2, shade(c, 0.7), 0.8);
        px(L, 5, top + 8, 7, 3, "#e8a33d"); // olho: fenda dourada
        px(L, 8, top + 7, 1, 5, "#241f2e");
      }
      if (offhand.id === "offhand-escudo-eclipse" ||
      offhand.id === "leg-guerreiro-offhand-ouro" ||
      offhand.id === "leg-guerreiro-offhand-feito" ||
      offhand.id === "leg-barbaro-offhand-ouro" ||
      offhand.id === "leg-barbaro-offhand-feito" ||
      offhand.id === "leg-paladino-offhand-ouro" ||
      offhand.id === "leg-ladino-offhand-feito" ||
      offhand.id === "leg-druida-offhand-feito") {
        // anel violeta do eclipse sobre o umbo
        px(L, 5, top + 6, 7, 2, "#8e7cc3");
        px(L, 5, top + 12, 7, 2, "#8e7cc3");
        px(L, 4, top + 8, 2, 4, "#8e7cc3");
        px(L, 11, top + 8, 2, 4, "#8e7cc3");
      }
      if (tall) {
        px(L, 4, top + 16, 2, 2, "#d06a4a"); // runas
        px(L, 11, top + 18, 2, 2, "#d06a4a");
        px(L, 4, top + 22, 2, 2, "#d06a4a", 0.8);
      }
    } else if (offhand.id === "offhand-tocha" || offhand.id === "offhand-lanterna") {
      px(L, 8, 40, 3, 13, WOOD);
      px(L, 8, 40, 3, 2, WOOD_D);
      px(L, 7, 36, 5, 5, WOOD_D);
      px(L, 6, 28, 7, 9, "#d06a4a"); // chama externa
      px(L, 7, 24, 5, 6, "#d06a4a");
      px(L, 8, 21, 3, 4, "#d06a4a");
      px(L, 7, 29, 5, 7, "#e8a33d"); // chama média
      px(L, 8, 26, 3, 4, "#e8a33d");
      px(L, 8, 31, 3, 4, "#f2d16b"); // núcleo
    } else if (offhand.id === "offhand-grimorio" || offhand.id === "offhand-livro-couro" || offhand.id === "offhand-grimorio-verde" || offhand.id === "leg-mago-offhand-ouro" || offhand.id === "leg-ladino-offhand-ouro" || offhand.id === "leg-bruxo-offhand-feito") {
      px(L, 3, 38, 12, 16, c);
      px(L, 13, 39, 2, 14, "#ede8dc"); // páginas
      px(L, 3, 38, 12, 2, shade(c, 1.25));
      px(L, 5, 42, 3, 3, GOLD); // emblema
      px(L, 11, 38, 2, 16, GOLD, 0.85); // fecho
      px(L, 5, 48, 6, 2, shade(c, 1.4), 0.7);
    } else if (offhand.id === "offhand-simbolo" || offhand.id === "offhand-amuleto-prata" || offhand.id === "offhand-amuleto-jade" || offhand.id === "leg-paladino-offhand-feito" || offhand.id === "leg-clerigo-offhand-ouro" || offhand.id === "leg-clerigo-offhand-feito" || offhand.id === "leg-bardo-offhand-ouro" || offhand.id === "leg-bardo-offhand-feito") {
      px(L, 8, 40, 3, 13, c);
      px(L, 5, 43, 9, 3, c);
      px(L, 7, 36, 5, 4, shade(c, 1.25)); // argola
      px(L, 8, 37, 3, 2, shade(c, 0.75));
      px(L, 8, 34, 3, 2, shade(c, 1.4), 0.8); // brilho
    } else if (offhand.id === "offhand-orbe" || offhand.id === "offhand-orbe-gelo" || offhand.id === "offhand-orbe-terra" || offhand.id === "offhand-orbe-sol" || offhand.id === "offhand-orbe-fenix" || offhand.id === "leg-mago-offhand-feito" || offhand.id === "leg-feiticeiro-offhand-ouro" || offhand.id === "leg-feiticeiro-offhand-feito" || offhand.id === "leg-bruxo-offhand-ouro" || offhand.id === "leg-druida-offhand-ouro") {
      px(L, 4, 38, 11, 11, c);
      px(L, 5, 37, 9, 13, c);
      px(L, 6, 39, 4, 4, shade(c, 1.7)); // brilho
      px(L, 10, 44, 3, 3, shade(c, 1.35), 0.8);
      px(L, 6, 49, 7, 3, shade(c, 0.65)); // base na mão
      if (offhand.id === "offhand-orbe-fenix" || offhand.id === "leg-mago-offhand-feito" || offhand.id === "leg-feiticeiro-offhand-ouro" || offhand.id === "leg-feiticeiro-offhand-feito" || offhand.id === "leg-bruxo-offhand-ouro" || offhand.id === "leg-druida-offhand-ouro") {
        // a chama da fênix dançando dentro do cristal
        px(L, 8, 42, 3, 5, "#d06a4a");
        px(L, 9, 40, 2, 3, "#e8a33d");
        px(L, 9, 44, 1, 2, "#f2d16b");
      }
    } else if (offhand.id === "offhand-rosario" || offhand.id === "leg-monge-offhand-ouro" || offhand.id === "leg-monge-offhand-feito") {
      // fio de contas de madeira descendo da mão, com pingente
      px(L, 6, 40, 2, 2, c);
      px(L, 5, 43, 2, 2, shade(c, 0.8));
      px(L, 5, 46, 2, 2, c);
      px(L, 6, 49, 2, 2, shade(c, 0.8));
      px(L, 9, 40, 2, 2, shade(c, 0.8));
      px(L, 10, 43, 2, 2, c);
      px(L, 10, 46, 2, 2, shade(c, 0.8));
      px(L, 8, 51, 2, 4, GOLD); // pingente
      px(L, 7, 52, 4, 2, GOLD);
    } else if (offhand.id === "offhand-aljava" || offhand.id === "leg-ranger-offhand-ouro" || offhand.id === "leg-ranger-offhand-feito") {
      // aljava de couro nas costas, flechas aparecendo sobre o ombro
      px(L, 12, 30, 7, 18, c);
      px(L, 12, 30, 7, 3, shade(c, 0.75));
      px(L, 12, 45, 7, 3, shade(c, 0.8));
      px(L, 13, 22, 2, 9, WOOD); // hastes das flechas
      px(L, 16, 20, 2, 11, WOOD);
      px(L, 12, 19, 4, 4, "#d06a4a"); // penas
      px(L, 15, 17, 4, 4, "#7d9db5");
    }
  }

  // ——— arma (mão principal, direita da tela) ———
  if (weapon) {
    const c = weapon.color;
    switch (weapon.id) {
      case "weapon-espada-treino":
      case "weapon-espada-ouro":
      case "weapon-espada-longa":
      case "weapon-espada-sagrada":
      case "weapon-espada-curta":
      case "weapon-espada-aco":
      case "weapon-espada-vento":
      case "weapon-lamina-aurora":
      case "leg-guerreiro-weapon-ouro":
      case "leg-guerreiro-weapon-feito":
      case "leg-paladino-weapon-ouro":
      case "leg-paladino-weapon-feito":
      case "leg-bardo-weapon-feito":
      case "weapon-rapieira": {
        const guard =
          weapon.id === "weapon-espada-ouro" || weapon.id === "weapon-espada-sagrada" || weapon.id === "weapon-rapieira"
            ? GOLD
            : c;
        const long = weapon.id === "weapon-espada-longa";
        px(L, 47, long ? 8 : 14, 4, long ? 36 : 30, STEEL); // lâmina
        px(L, 47, long ? 8 : 14, 1, long ? 36 : 30, STEEL_D); // fio
        px(L, 49, long ? 8 : 14, 1, long ? 36 : 30, shade(STEEL, 1.12));
        px(L, 48, long ? 4 : 10, 2, 4, STEEL); // ponta
        px(L, 47, long ? 6 : 12, 4, 2, STEEL);
        if (weapon.id === "weapon-espada-sagrada") {
          px(L, 48, 20, 2, 12, GOLD, 0.75); // fio de luz sagrada
        }
        px(L, 44, 44, 10, 3, guard); // guarda
        px(L, 44, 44, 10, 1, shade(guard, 1.3));
        px(L, 47, 47, 3, 7, WOOD_D); // cabo
        px(L, 47, 49, 3, 1, WOOD);
        px(L, 47, 54, 3, 3, guard); // pomo
        break;
      }
      case "weapon-espada-runica":
      case "weapon-espada-chamas":
      case "weapon-espada-fenix": {
        px(L, 46, 12, 6, 34, STEEL); // lâmina larga
        px(L, 46, 12, 1, 34, STEEL_D);
        px(L, 50, 12, 1, 34, shade(STEEL, 1.12));
        px(L, 48, 14, 2, 30, STEEL_D, 0.55); // sulco central
        px(L, 47, 8, 4, 4, STEEL); // ponta
        px(L, 48, 6, 2, 2, STEEL);
        // runas laranja gravadas, como no anexo
        px(L, 48, 18, 2, 3, "#d98a2b");
        px(L, 48, 25, 2, 3, "#d98a2b");
        px(L, 48, 32, 2, 3, "#d98a2b");
        if (weapon.id === "weapon-espada-fenix") {
          // chamas vivas subindo da ponta da lâmina
          px(L, 47, 2, 3, 4, "#d06a4a");
          px(L, 48, 0, 2, 3, "#e8a33d");
          px(L, 50, 4, 2, 3, "#d06a4a", 0.85);
          px(L, 48, 39, 2, 3, "#e8a33d"); // brasa perto da guarda
        }
        px(L, 44, 46, 10, 3, GOLD);
        px(L, 47, 49, 3, 7, WOOD_D);
        px(L, 47, 56, 3, 3, GOLD);
        break;
      }
      case "weapon-barra": {
        px(L, 47, 18, 3, 30, "#4a4238"); // haste
        px(L, 42, 8, 13, 5, c); // anilhas de cima
        px(L, 43, 13, 11, 4, shade(c, 0.78));
        px(L, 44, 17, 9, 3, shade(c, 1.15));
        px(L, 42, 48, 13, 5, c); // anilhas de baixo
        px(L, 43, 45, 11, 3, shade(c, 1.15));
        px(L, 44, 53, 9, 3, shade(c, 0.78));
        break;
      }
      case "leg-ladino-weapon-feito":
      case "weapon-adaga":
      case "weapon-adaga-veneno":
      case "weapon-faca-caca": {
        px(L, 47, 28, 3, 15, STEEL);
        px(L, 47, 28, 1, 15, STEEL_D);
        px(L, 48, 25, 2, 3, STEEL);
        px(L, 45, 43, 8, 2, c);
        px(L, 47, 45, 3, 6, WOOD_D);
        px(L, 47, 51, 3, 2, c);
        break;
      }
      case "leg-barbaro-weapon-feito":
      case "leg-clerigo-weapon-ouro":
      case "leg-clerigo-weapon-feito":
      case "weapon-maca":
      case "weapon-clava":
      case "weapon-clava-ferro":
      case "weapon-martelo-ferro":
      case "weapon-martelo-sagrado":
      case "weapon-martelo-guerra": {
        px(L, 47, 24, 3, 30, WOOD_D); // cabo
        px(L, 47, 24, 1, 30, WOOD);
        px(L, 44, 12, 9, 12, c); // cabeça
        px(L, 44, 12, 9, 3, shade(c, 1.3));
        px(L, 44, 21, 9, 3, shade(c, 0.75));
        px(L, 45, 8, 3, 4, shade(c, 1.2)); // espigões
        px(L, 50, 8, 3, 4, shade(c, 1.2));
        px(L, 42, 15, 2, 4, shade(c, 1.15));
        px(L, 53, 15, 2, 4, shade(c, 1.15));
        px(L, 47, 15, 3, 3, shade(c, 1.35));
        if (weapon.id === "weapon-martelo-sagrado") {
          px(L, 47, 14, 3, 5, "#ede8dc"); // símbolo claro na cabeça
          px(L, 46, 15, 5, 2, "#ede8dc");
        }
        break;
      }
      case "leg-ladino-weapon-ouro":
      case "weapon-adagas-gemeas": {
        // adaga principal na mão direita…
        px(L, 47, 28, 3, 15, STEEL);
        px(L, 47, 28, 1, 15, STEEL_D);
        px(L, 48, 25, 2, 3, STEEL);
        px(L, 45, 43, 8, 2, c);
        px(L, 47, 45, 3, 6, WOOD_D);
        // …e a gêmea cruzada na mão esquerda
        px(L, 6, 34, 3, 11, STEEL);
        px(L, 6, 34, 1, 11, STEEL_D);
        px(L, 7, 31, 2, 3, STEEL);
        px(L, 4, 45, 8, 2, c);
        px(L, 6, 47, 3, 5, WOOD_D);
        break;
      }
      case "leg-ranger-weapon-feito":
      case "weapon-lanca":
      case "weapon-lanca-curta": {
        px(L, 48, 12, 2, 44, WOOD); // haste longa
        px(L, 48, 12, 1, 44, shade(WOOD, 1.3));
        px(L, 47, 4, 4, 8, STEEL); // ponta
        px(L, 48, 2, 2, 3, STEEL);
        px(L, 47, 4, 1, 8, STEEL_D);
        px(L, 46, 12, 6, 2, GOLD); // virola
        break;
      }
      case "leg-druida-weapon-feito":
      case "weapon-foice":
      case "weapon-foice-lua": {
        px(L, 47, 14, 3, 42, WOOD_D); // cabo
        px(L, 47, 14, 1, 42, WOOD);
        // lâmina curva saindo do topo
        px(L, 38, 8, 11, 3, STEEL);
        px(L, 36, 11, 5, 3, STEEL);
        px(L, 35, 14, 3, 4, shade(STEEL, 0.9));
        px(L, 38, 8, 11, 1, shade(STEEL, 1.15));
        px(L, 46, 10, 5, 6, shade(c, 0.7)); // encaixe
        break;
      }
      case "leg-bruxo-weapon-ouro":
      case "leg-bruxo-weapon-feito":
      case "weapon-cajado-caveira": {
        px(L, 47, 14, 3, 44, WOOD_D);
        px(L, 47, 14, 1, 44, WOOD);
        px(L, 44, 4, 9, 8, "#d8d2c2"); // caveira
        px(L, 45, 12, 7, 3, "#d8d2c2");
        px(L, 46, 7, 2, 3, "#241f2e"); // olhos vazios
        px(L, 49, 7, 2, 3, "#241f2e");
        px(L, 46, 7, 1, 1, "#8e7cc3"); // brasa violeta
        px(L, 50, 7, 1, 1, "#8e7cc3");
        px(L, 47, 13, 1, 2, "#241f2e"); // dentes
        px(L, 49, 13, 1, 2, "#241f2e");
        break;
      }
      case "leg-monge-weapon-ouro":
      case "leg-monge-weapon-feito":
      case "weapon-bastao":
      case "weapon-cajado-simples":
      case "weapon-bastao-ferro":
      case "weapon-cajado-carvalho": {
        px(L, 47, 10, 3, 48, c);
        px(L, 47, 10, 1, 48, shade(c, 1.3));
        px(L, 46, 16, 5, 2, GOLD, 0.8); // anéis
        px(L, 46, 52, 5, 2, GOLD, 0.8);
        px(L, 47, 10, 3, 3, shade(c, 0.8));
        px(L, 47, 55, 3, 3, shade(c, 0.8));
        break;
      }
      case "weapon-machado":
      case "weapon-machado-mao": {
        px(L, 47, 16, 3, 40, WOOD_D);
        px(L, 47, 16, 1, 40, WOOD);
        px(L, 39, 10, 9, 5, c); // lâmina
        px(L, 37, 15, 11, 5, c);
        px(L, 38, 20, 10, 4, shade(c, 0.85));
        px(L, 37, 15, 2, 5, shade(STEEL, 1.1)); // fio
        px(L, 46, 12, 5, 10, shade(c, 0.7)); // encaixe
        break;
      }
      case "leg-barbaro-weapon-ouro":
      case "weapon-machado-batalha":
      case "weapon-machado-pesado":
      case "weapon-machado-trovao": {
        px(L, 47, 14, 3, 42, WOOD_D);
        px(L, 47, 14, 1, 42, WOOD);
        px(L, 37, 8, 11, 5, c); // lâmina esquerda
        px(L, 35, 13, 13, 5, c);
        px(L, 36, 18, 12, 4, shade(c, 0.85));
        px(L, 35, 13, 2, 5, shade(STEEL, 1.1));
        px(L, 49, 8, 7, 5, c); // lâmina direita
        px(L, 49, 13, 7, 5, c);
        px(L, 49, 18, 7, 4, shade(c, 0.85));
        px(L, 55, 13, 1, 5, shade(STEEL, 1.1));
        px(L, 45, 10, 7, 12, shade(c, 0.7));
        px(L, 47, 4, 3, 6, STEEL_D); // ponta superior
        if (weapon.id === "weapon-machado-trovao") {
          // raio dourado em zigue-zague sobre o encaixe
          px(L, 48, 9, 2, 4, "#f2d16b");
          px(L, 47, 12, 2, 4, "#f2d16b");
          px(L, 48, 15, 2, 4, "#f2d16b");
          px(L, 49, 18, 1, 3, "#f2d16b", 0.8);
        }
        break;
      }
      case "leg-ranger-weapon-ouro":
      case "weapon-arco":
      case "weapon-arco-lua":
      case "weapon-arco-curto": {
        px(L, 51, 8, 3, 5, c);
        px(L, 53, 13, 2, 9, c);
        px(L, 54, 22, 1, 12, c);
        px(L, 53, 34, 2, 9, c);
        px(L, 51, 43, 3, 5, c);
        px(L, 51, 8, 1, 40, "#ede8dc", 0.85); // corda
        // flecha pronta
        px(L, 34, 33, 18, 1, WOOD);
        px(L, 52, 32, 3, 3, STEEL_D);
        px(L, 32, 31, 3, 2, "#d06a4a");
        px(L, 32, 34, 3, 2, "#d06a4a");
        break;
      }
      case "leg-bardo-weapon-ouro":
      case "weapon-alaude": {
        px(L, 44, 20, 3, 14, WOOD_D); // braço
        px(L, 43, 17, 5, 4, "#2c2620"); // cravelhas
        px(L, 45, 21, 1, 12, GOLD, 0.7); // cordas
        px(L, 40, 34, 12, 7, c); // corpo
        px(L, 38, 41, 15, 8, c);
        px(L, 40, 49, 11, 4, shade(c, 0.8));
        px(L, 40, 34, 12, 2, shade(c, 1.25));
        px(L, 44, 40, 4, 5, "#2c2620"); // boca
        break;
      }
      case "leg-feiticeiro-weapon-feito":
      case "weapon-cajado":
      case "weapon-cajado-cristal":
      case "weapon-cajado-dragao": {
        px(L, 47, 14, 3, 44, WOOD_D);
        px(L, 47, 14, 1, 44, WOOD);
        px(L, 45, 6, 7, 9, c); // gema
        px(L, 46, 7, 3, 4, shade(c, 1.7));
        px(L, 44, 13, 2, 4, GOLD); // garras da gema
        px(L, 51, 13, 2, 4, GOLD);
        px(L, 46, 15, 5, 2, GOLD);
        if (weapon.id === "weapon-cajado-dragao") {
          // cabeça de dragão: chifres curvos e olhos de brasa sobre a gema
          px(L, 43, 2, 3, 4, "#d8d2c2");
          px(L, 42, 0, 2, 3, "#d8d2c2");
          px(L, 51, 2, 3, 4, "#d8d2c2");
          px(L, 52, 0, 2, 3, "#d8d2c2");
          px(L, 46, 8, 1, 2, "#f2d16b"); // olhos
          px(L, 50, 8, 1, 2, "#f2d16b");
          px(L, 47, 12, 3, 2, "#b03a2e"); // rubi na boca
        }
        break;
      }
      case "leg-druida-weapon-ouro":
      case "weapon-cajado-floresta": {
        px(L, 47, 14, 3, 44, WOOD_D);
        px(L, 47, 14, 1, 44, WOOD);
        px(L, 44, 10, 4, 6, WOOD); // galhos
        px(L, 50, 8, 4, 6, WOOD);
        px(L, 45, 4, 7, 8, c); // gema verde
        px(L, 46, 5, 3, 4, shade(c, 1.7));
        px(L, 42, 16, 3, 3, "#7fae6e"); // folhas e vinhas
        px(L, 51, 22, 3, 3, "#7fae6e");
        px(L, 46, 30, 2, 8, "#7fae6e", 0.65);
        break;
      }
      case "leg-mago-weapon-ouro":
      case "leg-mago-weapon-feito":
      case "leg-feiticeiro-weapon-ouro":
      case "weapon-varinha": {
        px(L, 46, 30, 3, 20, c); // varinha inclinada (blocos)
        px(L, 48, 26, 3, 5, c);
        px(L, 50, 22, 3, 5, c);
        px(L, 52, 16, 2, 2, GOLD); // estrela da ponta
        px(L, 51, 14, 4, 4, GOLD);
        px(L, 52, 12, 2, 2, GOLD);
        px(L, 53, 19, 2, 2, shade(GOLD, 1.4), 0.9); // faíscas
        px(L, 49, 13, 2, 2, shade(GOLD, 1.4), 0.7);
        break;
      }
      default: {
        px(L, 47, 14, 4, 30, STEEL);
        px(L, 44, 44, 10, 3, c);
        px(L, 47, 47, 3, 7, WOOD_D);
      }
    }
  }

  // ——— pescoço e cabeça ———
  px(L, 25, 24, 6, 7, skinD); // pescoço
  px(L, 19, 8, 18, 19, skin); // rosto
  px(L, 19, 24, 18, 3, skinD, 0.45); // sombra do maxilar
  px(L, 17, 15, 2, 6, skin); // orelha esq.
  px(L, 37, 15, 2, 6, skin); // orelha dir.
  px(L, 18, 17, 1, 3, skinD, 0.7);
  px(L, 37, 17, 1, 3, skinD, 0.7);
  if (!fem) px(L, 21, 25, 14, 2, skinD, 0.65); // maxilar masculino

  // ——— rosto: sobrancelhas, olhos, boca e bochechas são aspectos próprios,
  // cada um trocável pelas flechinhas do quadro do avatar ———
  const eye = cfg.eyeColor === "transparent" ? "#4a2f1d" : cfg.eyeColor;
  const eyeLight = shade(eye, 1.45);
  const eyeXs = fem ? [22, 31] : [23, 31];
  eyeXs.forEach((ex, eyeIdx) => {
    // sobrancelha (acima do olho, na cor do cabelo escurecida)
    if (cfg.browStyle === "arqueada") {
      px(L, ex - 1, 14, 1, 1, hairD);
      px(L, ex, 13, 3, 1, hairD);
      px(L, ex + 3, 14, 2, 1, hairD);
    } else if (cfg.browStyle === "reta") {
      px(L, ex - 1, 14, 6, 1, hairD);
    } else if (cfg.browStyle === "marcante") {
      px(L, ex - 1, 13, 6, 2, hairD);
    } else if (cfg.browStyle === "brava") {
      // inclinada para baixo em direção ao centro: foco de batalha
      const inner = eyeIdx === 0 ? ex + 3 : ex - 1;
      const outer = eyeIdx === 0 ? ex - 1 : ex + 3;
      px(L, outer, 13, 3, 1, hairD);
      px(L, inner, 14, 3, 1, hairD);
      px(L, inner, 14, 2, 2, hairD);
    } else if (cfg.browStyle === "preocupada") {
      // inclinada para cima em direção ao centro
      const inner = eyeIdx === 0 ? ex + 3 : ex - 1;
      const outer = eyeIdx === 0 ? ex - 1 : ex + 3;
      px(L, outer, 14, 3, 1, hairD);
      px(L, inner, 13, 3, 1, hairD);
    } else if (cfg.browStyle === "fina") {
      px(L, ex, 13, 4, 1, hairD, 0.75);
    } else if (cfg.browStyle === "levantada") {
      px(L, ex - 1, 12, 1, 1, hairD);
      px(L, ex, 11, 3, 1, hairD);
      px(L, ex + 3, 12, 2, 1, hairD);
    } else {
      px(L, ex - 1, 13, 5, 1, hairD); // natural
    }
    // cílios (base feminina, olhos grandes/redondos)
    if (fem && (cfg.eyeStyle === "grande" || cfg.eyeStyle === "redondo")) {
      px(L, ex - 1, 15, 6, 1, hairD);
    }
    // olho, conforme o formato escolhido
    if (cfg.eyeStyle === "redondo") {
      px(L, ex, 16, 4, 4, eye);
      px(L, ex, 16, 4, 1, eyeLight);
      px(L, ex + 1, 17, 2, 2, "#14100d"); // pupila
      px(L, ex, 16, 1, 1, "#ffffff", 0.95); // ponto de luz
    } else if (cfg.eyeStyle === "amendoado") {
      px(L, ex + 1, 17, 3, 1, eyeLight);
      px(L, ex, 18, 5, 1, eye);
      px(L, ex + 1, 19, 3, 1, shade(eye, 0.8));
      px(L, ex + 2, 18, 1, 2, "#14100d"); // pupila
      px(L, ex + 1, 17, 1, 1, "#ffffff", 0.9);
    } else if (cfg.eyeStyle === "sereno") {
      px(L, ex - 1, 16, 6, 1, skinD, 0.8); // pálpebra baixa
      px(L, ex, 17, 4, 3, eye);
      px(L, ex + 1, 18, 2, 2, "#14100d");
      px(L, ex, 17, 1, 1, "#ffffff", 0.85);
    } else if (cfg.eyeStyle === "felino") {
      // canto externo levantado: olhar felino e afiado
      px(L, ex, 18, 4, 3, eye);
      px(L, ex, 17, 3, 1, eye);
      px(L, ex + 3, 16, 2, 1, eye); // ponta externa alta
      px(L, ex + 1, 18, 2, 2, "#14100d");
      px(L, ex, 17, 1, 1, "#ffffff", 0.9);
      px(L, ex + 4, 15, 1, 1, hairD); // delineado
    } else if (cfg.eyeStyle === "determinado") {
      px(L, ex - 1, 16, 6, 1, hairD, 0.85); // topo reto e firme
      px(L, ex, 17, 4, 3, eye);
      px(L, ex + 1, 18, 2, 2, "#14100d");
      px(L, ex, 17, 1, 1, "#ffffff", 0.9);
    } else if (cfg.eyeStyle === "sonolento") {
      px(L, ex - 1, 16, 6, 2, skinD, 0.85); // pálpebra pesada
      px(L, ex, 18, 4, 2, eye);
      px(L, ex + 1, 19, 2, 1, "#14100d");
      px(L, ex, 18, 1, 1, "#ffffff", 0.7);
    } else if (cfg.eyeStyle === "brilhante") {
      px(L, ex, 16, 4, 5, eye);
      px(L, ex, 16, 4, 1, eyeLight);
      px(L, ex + 1, 18, 2, 3, "#14100d");
      px(L, ex, 16, 1, 1, "#ffffff", 0.95);
      px(L, ex + 3, 19, 1, 1, "#ffffff", 0.95); // segundo brilho
      px(L, ex + 2, 16, 1, 1, "#ffffff", 0.8);
    } else if (cfg.eyeStyle === "piscando") {
      if (eyeIdx === 0) {
        px(L, ex, 18, 4, 1, hairD); // olho esquerdo fechado, piscando
        px(L, ex, 19, 1, 1, hairD);
        px(L, ex + 3, 19, 1, 1, hairD);
      } else {
        px(L, ex, 16, 4, 5, eye);
        px(L, ex, 16, 4, 1, eyeLight);
        px(L, ex + 1, 18, 2, 3, "#14100d");
        px(L, ex, 16, 1, 1, "#ffffff", 0.95);
      }
    } else if (cfg.eyeStyle === "gentil") {
      px(L, ex, 17, 4, 3, eye);
      px(L, ex + 1, 17, 2, 1, eyeLight);
      px(L, ex + 1, 18, 2, 2, "#14100d");
      px(L, ex, 20, 4, 1, skinD, 0.5); // curva suave embaixo
      px(L, ex, 17, 1, 1, "#ffffff", 0.9);
    } else {
      // grande (padrão, estilo do anexo)
      px(L, ex, 16, 4, 5, eye);
      px(L, ex, 16, 4, 1, eyeLight);
      px(L, ex + 1, 18, 2, 3, "#14100d");
      px(L, ex, 16, 1, 1, "#ffffff", 0.95);
    }
  });
  // bochechas / blush
  const blushO =
    cfg.blushStyle === "leve" ? 0.3 : cfg.blushStyle === "rosada" ? 0.52 : cfg.blushStyle === "corada" ? 0.75 : 0;
  if (blushO > 0) {
    const bw = cfg.blushStyle === "corada" ? 4 : 3;
    px(L, 20, 22, bw, 2, "#d98a7a", blushO);
    px(L, 36 - bw, 22, bw, 2, "#d98a7a", blushO);
  }
  // boca / expressão
  const mouthC = fem ? "#b05a4a" : "#8a5a44";
  if (cfg.mouthStyle === "sorriso") {
    px(L, 25, 23, 1, 1, mouthC);
    px(L, 26, 24, 4, 1, mouthC);
    px(L, 30, 23, 1, 1, mouthC);
  } else if (cfg.mouthStyle === "seria") {
    px(L, 25, 24, 6, 1, shade(mouthC, 0.7));
  } else if (cfg.mouthStyle === "alegre") {
    px(L, 25, 22, 1, 1, mouthC);
    px(L, 30, 22, 1, 1, mouthC);
    px(L, 26, 23, 4, 2, "#7a2e22"); // sorriso aberto
    px(L, 27, 24, 2, 1, "#d98a7a"); // língua
  } else if (cfg.mouthStyle === "surpresa") {
    px(L, 27, 23, 2, 2, "#7a2e22"); // "o" de surpresa
    px(L, 27, 23, 2, 1, shade(mouthC, 0.8));
  } else if (cfg.mouthStyle === "lingua") {
    px(L, 25, 23, 1, 1, mouthC);
    px(L, 26, 24, 4, 1, mouthC);
    px(L, 30, 23, 1, 1, mouthC);
    px(L, 27, 25, 2, 2, "#d98a7a"); // linguinha de fora
  } else if (cfg.mouthStyle === "determinada") {
    px(L, 25, 24, 6, 2, shade(mouthC, 0.75)); // linha firme e reta
  } else if (cfg.mouthStyle === "timida") {
    px(L, 27, 24, 3, 1, mouthC); // sorrisinho pequeno, de lado
    px(L, 30, 23, 1, 1, mouthC);
  } else if (cfg.mouthStyle === "risada") {
    px(L, 24, 22, 1, 1, mouthC);
    px(L, 31, 22, 1, 1, mouthC);
    px(L, 25, 23, 6, 1, "#ede8dc"); // dentes
    px(L, 25, 24, 6, 2, "#7a2e22"); // risada aberta
    px(L, 27, 25, 2, 1, "#d98a7a");
  } else if (cfg.mouthStyle === "bravinha") {
    px(L, 26, 25, 4, 1, shade(mouthC, 0.8)); // beicinho virado para baixo
    px(L, 25, 24, 1, 1, shade(mouthC, 0.8));
    px(L, 30, 24, 1, 1, shade(mouthC, 0.8));
  } else {
    px(L, 26, 24, 4, 1, mouthC); // suave
  }
  px(L, 28, 21, 1, 2, skinD, 0.65); // nariz

  // ——— cabelo (sobre a cabeça, sob a peça de cabeça) ———
  if (!hideHair && cfg.hairStyle !== "careca") {
    switch (cfg.hairStyle) {
      case "curto":
        px(L, 17, 4, 22, 6, hair);
        px(L, 19, 2, 16, 3, hair);
        px(L, 19, 3, 9, 2, hairL); // brilho
        px(L, 17, 10, 3, 4, hair);
        px(L, 36, 10, 3, 4, hair);
        px(L, 17, 9, 22, 1, hairD);
        break;
      case "espetado":
        px(L, 18, 0, 4, 6, hair);
        px(L, 24, 0, 4, 7, hair);
        px(L, 30, 0, 4, 6, hair);
        px(L, 35, 1, 3, 5, hair);
        px(L, 17, 5, 22, 6, hair);
        px(L, 19, 5, 10, 2, hairL);
        px(L, 17, 10, 3, 3, hairD);
        px(L, 36, 10, 3, 3, hairD);
        break;
      case "liso":
        px(L, 17, 3, 22, 7, hair);
        px(L, 19, 3, 10, 2, hairL);
        px(L, 17, 10, 22, 2, hair); // franja reta
        px(L, 16, 10, 4, 17, hair); // laterais retas
        px(L, 36, 10, 4, 17, hair);
        px(L, 16, 10, 1, 17, hairD);
        px(L, 39, 10, 1, 17, hairD);
        break;
      case "longo":
        px(L, 17, 3, 22, 7, hair);
        px(L, 19, 3, 10, 2, hairL);
        px(L, 16, 10, 4, 24, hair); // laterais longas
        px(L, 36, 10, 4, 24, hair);
        px(L, 16, 10, 1, 24, hairD);
        px(L, 39, 10, 1, 24, hairD);
        px(L, 17, 9, 22, 1, hairD);
        break;
      case "rabo":
        px(L, 17, 3, 22, 7, hair);
        px(L, 19, 3, 10, 2, hairL);
        px(L, 17, 10, 3, 4, hair);
        px(L, 37, 4, 5, 3, GOLD); // prendedor
        px(L, 39, 6, 6, 9, hair); // rabo de cavalo
        px(L, 40, 15, 6, 10, hair);
        px(L, 41, 25, 5, 10, hair);
        px(L, 42, 35, 4, 7, hairD);
        px(L, 40, 15, 2, 24, hairD, 0.6);
        break;
      case "coque":
        px(L, 24, 0, 8, 5, hair); // coque
        px(L, 23, 2, 10, 4, hair);
        px(L, 25, 1, 4, 2, hairL);
        px(L, 17, 5, 22, 6, hair);
        px(L, 19, 5, 10, 2, hairL);
        px(L, 17, 11, 3, 3, hair);
        px(L, 36, 11, 3, 3, hair);
        break;
      case "tranca":
        px(L, 17, 3, 22, 7, hair);
        px(L, 19, 3, 10, 2, hairL);
        px(L, 16, 10, 4, 9, hair);
        px(L, 36, 10, 3, 4, hair);
        // trança sobre o ombro esquerdo
        px(L, 11, 19, 6, 5, hair);
        px(L, 12, 24, 6, 5, hairD);
        px(L, 11, 29, 6, 5, hair);
        px(L, 12, 34, 5, 5, hairD);
        px(L, 12, 39, 5, 2, GOLD);
        break;
      case "ondulado":
        px(L, 17, 3, 22, 7, hair);
        px(L, 19, 3, 10, 2, hairL);
        // ondas descendo pelas laterais até os ombros
        px(L, 16, 10, 4, 6, hair);
        px(L, 15, 16, 5, 5, hair);
        px(L, 16, 21, 4, 6, hairD);
        px(L, 36, 10, 4, 6, hair);
        px(L, 36, 16, 5, 5, hair);
        px(L, 36, 21, 4, 6, hairD);
        px(L, 17, 9, 22, 1, hairD);
        break;
      case "cacheado":
        // cachos volumosos em volta do topo da cabeça
        px(L, 16, 2, 6, 6, hair);
        px(L, 22, 1, 6, 6, hair);
        px(L, 28, 1, 6, 6, hair);
        px(L, 34, 2, 6, 6, hair);
        px(L, 15, 7, 5, 6, hair);
        px(L, 36, 7, 5, 6, hair);
        px(L, 20, 4, 4, 3, hairL);
        px(L, 30, 4, 4, 3, hairL);
        px(L, 17, 10, 3, 4, hairD);
        px(L, 36, 10, 3, 4, hairD);
        break;
      case "afro":
        // massa redonda e cheia em volta da cabeça
        px(L, 14, 0, 28, 4, hair);
        px(L, 13, 4, 30, 6, hair);
        px(L, 14, 10, 4, 6, hair);
        px(L, 38, 10, 4, 6, hair);
        px(L, 18, 2, 8, 2, hairL);
        px(L, 13, 8, 30, 1, hairD, 0.6);
        break;
      case "moicano":
        // faixa central alta, laterais raspadas
        px(L, 24, 0, 8, 10, hair);
        px(L, 25, 0, 3, 10, hairL);
        px(L, 24, 10, 8, 2, hairD);
        px(L, 18, 8, 3, 3, skinD, 0.55); // lateral raspada
        px(L, 35, 8, 3, 3, skinD, 0.55);
        break;
      case "bob":
        // chanel reto na altura do queixo, com franja
        px(L, 17, 3, 22, 7, hair);
        px(L, 19, 3, 10, 2, hairL);
        px(L, 17, 10, 22, 2, hair);
        px(L, 16, 10, 4, 15, hair);
        px(L, 36, 10, 4, 15, hair);
        px(L, 16, 23, 4, 2, hairD); // pontas viradas para dentro
        px(L, 36, 23, 4, 2, hairD);
        break;
      case "meio-preso":
        px(L, 17, 3, 22, 7, hair);
        px(L, 19, 3, 10, 2, hairL);
        px(L, 25, 0, 6, 4, hair); // meio-coque no topo
        px(L, 16, 10, 4, 16, hair); // laterais soltas
        px(L, 36, 10, 4, 16, hair);
        px(L, 16, 10, 1, 16, hairD);
        px(L, 39, 10, 1, 16, hairD);
        break;
      case "trancas-duplas":
        px(L, 17, 3, 22, 7, hair);
        px(L, 19, 3, 10, 2, hairL);
        px(L, 17, 9, 22, 1, hairD); // risca no meio
        // uma trança sobre cada ombro
        px(L, 11, 14, 6, 5, hair);
        px(L, 12, 19, 6, 5, hairD);
        px(L, 11, 24, 6, 5, hair);
        px(L, 12, 29, 5, 5, hairD);
        px(L, 12, 34, 5, 2, GOLD);
        px(L, 39, 14, 6, 5, hair);
        px(L, 38, 19, 6, 5, hairD);
        px(L, 39, 24, 6, 5, hair);
        px(L, 39, 29, 5, 5, hairD);
        px(L, 39, 34, 5, 2, GOLD);
        break;
      case "undercut":
        // topo curto com volume, laterais bem raspadas
        px(L, 19, 2, 18, 6, hair);
        px(L, 21, 2, 9, 2, hairL);
        px(L, 19, 8, 18, 2, hairD);
        px(L, 17, 9, 3, 4, skinD, 0.55);
        px(L, 36, 9, 3, 4, skinD, 0.55);
        break;
      case "cachos-longos":
        // cachos volumosos no topo que descem em cachos até o peito
        px(L, 16, 2, 6, 6, hair);
        px(L, 22, 1, 6, 6, hair);
        px(L, 28, 1, 6, 6, hair);
        px(L, 34, 2, 6, 6, hair);
        px(L, 20, 4, 4, 3, hairL);
        px(L, 30, 4, 4, 3, hairL);
        for (const sx of [14, 37]) {
          px(L, sx, 8, 6, 7, hair);
          px(L, sx + 1, 15, 6, 7, hairD);
          px(L, sx, 22, 6, 7, hair);
          px(L, sx + 1, 29, 6, 7, hairD);
          px(L, sx, 36, 6, 6, hair);
          px(L, sx + 2, 38, 2, 2, hairL);
        }
        break;
      case "tranca-coroa":
        // faixa trançada cruzando a testa como uma coroa, resto solto curto
        px(L, 17, 3, 22, 6, hair);
        px(L, 19, 3, 10, 2, hairL);
        for (let i = 0; i < 6; i++) px(L, 17 + i * 4, 8, 4, 3, i % 2 ? hairD : hair);
        px(L, 21, 9, 2, 2, GOLD); // contas douradas na trança
        px(L, 33, 9, 2, 2, GOLD);
        px(L, 17, 11, 3, 5, hair);
        px(L, 36, 11, 3, 5, hair);
        break;
      case "coque-duplo":
        // dois coques redondos no alto, um de cada lado
        px(L, 15, 0, 8, 6, hair);
        px(L, 33, 0, 8, 6, hair);
        px(L, 17, 1, 3, 2, hairL);
        px(L, 35, 1, 3, 2, hairL);
        px(L, 17, 5, 22, 6, hair);
        px(L, 19, 5, 10, 2, hairL);
        px(L, 17, 11, 3, 4, hair);
        px(L, 36, 11, 3, 4, hair);
        px(L, 17, 10, 22, 1, hairD);
        break;
      case "floral":
        // cabelo solto médio com flores coloridas salpicadas
        px(L, 17, 3, 22, 7, hair);
        px(L, 19, 3, 10, 2, hairL);
        px(L, 16, 10, 4, 14, hair);
        px(L, 36, 10, 4, 14, hair);
        px(L, 16, 22, 4, 2, hairD);
        px(L, 36, 22, 4, 2, hairD);
        for (const [fx, fy, fc] of [[20, 4, "#e58bb1"], [27, 2, "#ede8dc"], [33, 4, "#c94f6d"], [18, 12, "#ede8dc"], [37, 14, "#e58bb1"]]) {
          px(L, fx, fy, 3, 3, fc);
          px(L, fx + 1, fy + 1, 1, 1, GOLD);
        }
        px(L, 24, 6, 2, 2, "#7fae6e"); // folhinhas
        px(L, 31, 7, 2, 2, "#7fae6e");
        break;
      case "estrelas":
        // longo liso com estrelinhas douradas brilhando no cabelo
        px(L, 17, 3, 22, 7, hair);
        px(L, 19, 3, 10, 2, hairL);
        px(L, 16, 10, 4, 20, hair);
        px(L, 36, 10, 4, 20, hair);
        px(L, 16, 10, 1, 20, hairD);
        px(L, 39, 10, 1, 20, hairD);
        for (const [fx, fy] of [[21, 5], [31, 3], [18, 16], [37, 20], [24, 9]]) {
          px(L, fx, fy, 2, 2, GOLD);
          px(L, fx, fy, 1, 1, "#ffffff");
        }
        break;
      case "lua":
        // liso longo com uma presilha de lua crescente dourada
        px(L, 17, 3, 22, 7, hair);
        px(L, 19, 3, 10, 2, hairL);
        px(L, 16, 10, 4, 18, hair);
        px(L, 36, 10, 4, 18, hair);
        px(L, 16, 10, 1, 18, hairD);
        px(L, 39, 10, 1, 18, hairD);
        px(L, 33, 4, 4, 3, GOLD); // lua crescente
        px(L, 34, 7, 3, 2, GOLD);
        px(L, 34, 4, 2, 3, hair);
        break;
      case "rabo-duplo":
        // dois rabos altos e longos, um de cada lado, com prendedores dourados
        px(L, 17, 3, 22, 7, hair);
        px(L, 19, 3, 10, 2, hairL);
        px(L, 13, 5, 4, 3, GOLD);
        px(L, 39, 5, 4, 3, GOLD);
        px(L, 11, 8, 6, 12, hair);
        px(L, 12, 20, 6, 10, hair);
        px(L, 13, 30, 5, 8, hairD);
        px(L, 39, 8, 6, 12, hair);
        px(L, 38, 20, 6, 10, hair);
        px(L, 38, 30, 5, 8, hairD);
        px(L, 12, 12, 2, 16, hairD, 0.5);
        px(L, 42, 12, 2, 16, hairD, 0.5);
        break;
      case "tranca-lateral":
        px(L, 17, 3, 22, 7, hair);
        px(L, 19, 3, 10, 2, hairL);
        px(L, 16, 10, 4, 9, hair);
        px(L, 36, 10, 3, 4, hair);
        // trança sobre o ombro direito (espelho da trança clássica)
        px(L, 39, 19, 6, 5, hair);
        px(L, 38, 24, 6, 5, hairD);
        px(L, 39, 29, 6, 5, hair);
        px(L, 38, 34, 5, 5, hairD);
        px(L, 39, 39, 5, 2, GOLD);
        break;
      case "coque-trancado":
        // coque alto enrolado por uma trança, com conta dourada
        px(L, 24, 0, 8, 5, hair);
        px(L, 23, 3, 10, 3, hair);
        px(L, 23, 4, 3, 2, hairD); // volta da trança no coque
        px(L, 27, 4, 3, 2, hairD);
        px(L, 31, 4, 2, 2, hairD);
        px(L, 27, 1, 2, 2, GOLD);
        px(L, 17, 6, 22, 6, hair);
        px(L, 19, 6, 10, 2, hairL);
        px(L, 17, 12, 3, 3, hair);
        px(L, 36, 12, 3, 3, hair);
        break;
      case "ondas-longas":
        // ondas largas descendo até a cintura dos dois lados
        px(L, 17, 3, 22, 7, hair);
        px(L, 19, 3, 10, 2, hairL);
        px(L, 16, 10, 4, 6, hair);
        px(L, 15, 16, 5, 6, hair);
        px(L, 16, 22, 4, 6, hairD);
        px(L, 15, 28, 5, 6, hair);
        px(L, 16, 34, 4, 6, hairD);
        px(L, 36, 10, 4, 6, hair);
        px(L, 36, 16, 5, 6, hair);
        px(L, 36, 22, 4, 6, hairD);
        px(L, 36, 28, 5, 6, hair);
        px(L, 36, 34, 4, 6, hairD);
        px(L, 17, 9, 22, 1, hairD);
        break;
      case "franja-lateral":
        // franja varrida na diagonal e um lado bem mais longo que o outro
        px(L, 17, 3, 22, 6, hair);
        px(L, 19, 3, 10, 2, hairL);
        px(L, 17, 9, 8, 2, hair); // franja desce da esquerda…
        px(L, 25, 10, 8, 2, hair);
        px(L, 33, 11, 6, 2, hair); // …até a direita
        px(L, 36, 10, 4, 20, hair); // lado direito longo
        px(L, 39, 10, 1, 20, hairD);
        px(L, 16, 10, 3, 6, hair); // lado esquerdo curto
        break;
      case "preso-floresta":
        // meio-preso com folhas e um raminho, visual de druida
        px(L, 17, 3, 22, 7, hair);
        px(L, 19, 3, 10, 2, hairL);
        px(L, 25, 0, 6, 4, hair);
        px(L, 16, 10, 4, 15, hair);
        px(L, 36, 10, 4, 15, hair);
        px(L, 21, 4, 3, 3, "#7fae6e"); // folhas
        px(L, 30, 3, 3, 3, "#5d8a4e");
        px(L, 34, 6, 3, 3, "#7fae6e");
        px(L, 18, 13, 2, 2, "#7fae6e");
        px(L, 26, 5, 1, 3, WOOD); // raminho
        break;
      case "cristal":
        // liso médio com presilhas de cristal azul-claro brilhando
        px(L, 17, 3, 22, 7, hair);
        px(L, 19, 3, 10, 2, hairL);
        px(L, 16, 10, 4, 16, hair);
        px(L, 36, 10, 4, 16, hair);
        for (const [fx, fy] of [[19, 6], [26, 4], [34, 6], [17, 14], [37, 16]]) {
          px(L, fx, fy, 2, 3, "#a8d8f0");
          px(L, fx, fy, 1, 1, "#ffffff");
        }
        break;
      case "borboleta":
        // chanel com uma borboleta rosa pousada no alto do lado direito
        px(L, 17, 3, 22, 7, hair);
        px(L, 19, 3, 10, 2, hairL);
        px(L, 17, 10, 22, 2, hair);
        px(L, 16, 10, 4, 13, hair);
        px(L, 36, 10, 4, 13, hair);
        px(L, 16, 21, 4, 2, hairD);
        px(L, 36, 21, 4, 2, hairD);
        px(L, 33, 0, 3, 3, "#e58bb1"); // borboleta: asas e corpo
        px(L, 37, 0, 3, 3, "#c94f6d");
        px(L, 34, 3, 3, 2, "#c94f6d");
        px(L, 36, 1, 1, 4, "#3b2a20");
        break;
      case "perolas":
        // fileira de pérolas na linha do cabelo e presilhas laterais
        px(L, 17, 3, 22, 7, hair);
        px(L, 19, 3, 10, 2, hairL);
        px(L, 16, 10, 4, 15, hair);
        px(L, 36, 10, 4, 15, hair);
        for (let i = 0; i < 5; i++) px(L, 19 + i * 4, 8, 2, 2, "#f2ede2");
        px(L, 17, 15, 2, 2, "#f2ede2");
        px(L, 37, 15, 2, 2, "#f2ede2");
        px(L, 17, 19, 2, 2, "#e8e0cc");
        px(L, 37, 19, 2, 2, "#e8e0cc");
        break;
      case "veo":
        // cabelo longo coberto por um véu claro e translúcido
        px(L, 17, 3, 22, 7, hair);
        px(L, 19, 3, 10, 2, hairL);
        px(L, 16, 10, 4, 26, hair);
        px(L, 36, 10, 4, 26, hair);
        px(L, 15, 2, 26, 40, "#ede8dc", 0.22); // véu
        px(L, 15, 2, 26, 2, "#ede8dc", 0.5);
        px(L, 15, 40, 26, 2, "#ede8dc", 0.35);
        px(L, 24, 0, 8, 3, GOLD, 0.85); // tiara do véu
        break;
      case "moicano-duplo":
        // duas faixas de moicano com o meio raspado
        px(L, 21, 0, 5, 10, hair);
        px(L, 30, 0, 5, 10, hair);
        px(L, 22, 0, 2, 10, hairL);
        px(L, 31, 0, 2, 10, hairL);
        px(L, 21, 10, 5, 2, hairD);
        px(L, 30, 10, 5, 2, hairD);
        px(L, 26, 6, 4, 3, skinD, 0.55); // vale raspado entre
        px(L, 18, 8, 3, 3, skinD, 0.55);
        px(L, 35, 8, 3, 3, skinD, 0.55);
        break;
      case "raspado-riscos":
        // bem curtinho, com dois riscos raspados desenhados na lateral
        px(L, 17, 4, 22, 5, hair);
        px(L, 19, 3, 16, 2, hair);
        px(L, 19, 4, 8, 1, hairL);
        px(L, 17, 9, 22, 1, hairD);
        px(L, 31, 5, 6, 1, skin); // riscos
        px(L, 32, 7, 6, 1, skin);
        px(L, 18, 9, 3, 4, hair);
        px(L, 35, 9, 4, 4, hair);
        break;
      case "topete":
        // topete alto e varrido para trás, laterais curtas
        px(L, 20, 0, 17, 5, hair);
        px(L, 19, 4, 19, 5, hair);
        px(L, 21, 1, 10, 2, hairL);
        px(L, 19, 9, 19, 2, hairD);
        px(L, 17, 8, 3, 5, hair);
        px(L, 36, 8, 3, 5, hair);
        break;
      case "espinhos-lobo":
        // espinhos grandes e selvagens para todos os lados
        px(L, 16, 0, 4, 7, hair);
        px(L, 21, 0, 5, 8, hair);
        px(L, 27, 0, 5, 7, hair);
        px(L, 33, 0, 4, 8, hair);
        px(L, 38, 1, 3, 6, hair);
        px(L, 14, 4, 4, 6, hair);
        px(L, 38, 6, 4, 6, hair);
        px(L, 16, 6, 24, 6, hair);
        px(L, 19, 6, 10, 2, hairL);
        px(L, 15, 12, 4, 8, hair); // costeletas longas de lobo
        px(L, 37, 12, 4, 8, hair);
        px(L, 16, 11, 24, 1, hairD);
        break;
      case "tranca-guerra":
        // faixa central de guerreiro e uma trança grossa no lado esquerdo
        px(L, 23, 1, 10, 9, hair);
        px(L, 25, 1, 4, 3, hairL);
        px(L, 23, 10, 10, 2, hairD);
        px(L, 18, 8, 3, 3, skinD, 0.55);
        px(L, 35, 8, 3, 3, skinD, 0.55);
        px(L, 12, 12, 6, 5, hair); // trança lateral grossa
        px(L, 13, 17, 6, 5, hairD);
        px(L, 12, 22, 6, 5, hair);
        px(L, 13, 27, 5, 4, hairD);
        px(L, 13, 31, 5, 2, "#b03a2e"); // amarra vermelha
        break;
      case "crista":
        // crista larga e alta cobrindo o topo inteiro, laterais raspadas
        px(L, 20, 0, 16, 9, hair);
        px(L, 22, 0, 6, 3, hairL);
        px(L, 20, 9, 16, 2, hairD);
        px(L, 20, 2, 2, 7, hairD, 0.6); // sulcos da crista
        px(L, 27, 2, 2, 7, hairD, 0.6);
        px(L, 34, 2, 2, 7, hairD, 0.6);
        px(L, 17, 8, 3, 4, skinD, 0.55);
        px(L, 36, 8, 3, 4, skinD, 0.55);
        break;
      case "desfiado":
        // camadas bagunçadas com pontas desfiadas em alturas diferentes
        px(L, 16, 2, 24, 8, hair);
        px(L, 19, 2, 10, 2, hairL);
        px(L, 16, 10, 4, 7, hair);
        px(L, 21, 10, 3, 5, hairD);
        px(L, 26, 10, 4, 8, hair);
        px(L, 31, 10, 3, 4, hairD);
        px(L, 36, 10, 4, 9, hair);
        px(L, 15, 14, 3, 6, hairD);
        px(L, 38, 16, 3, 5, hairD);
        px(L, 17, 9, 22, 1, hairD);
        break;
      case "viking":
        // laterais raspadas, topo comprido puxado e trancinha lateral
        px(L, 20, 2, 16, 7, hair);
        px(L, 22, 2, 8, 2, hairL);
        px(L, 20, 9, 16, 2, hairD);
        px(L, 17, 8, 3, 5, skinD, 0.6);
        px(L, 36, 8, 3, 5, skinD, 0.6);
        px(L, 38, 12, 4, 5, hair); // trancinha do lado direito
        px(L, 39, 17, 4, 4, hairD);
        px(L, 39, 21, 3, 2, GOLD);
        px(L, 24, 11, 8, 6, hair); // comprimento atrás do pescoço
        break;
      case "topknot":
        // nó alto de samurai sobre o cabelo bem curto e justo
        px(L, 25, 0, 6, 4, hair); // nó
        px(L, 26, 0, 2, 2, hairL);
        px(L, 24, 4, 8, 2, hairD);
        px(L, 18, 5, 20, 5, hair);
        px(L, 18, 10, 20, 1, hairD);
        px(L, 18, 9, 3, 4, hair);
        px(L, 35, 9, 3, 4, hair);
        break;
      case "chifres-cabelo":
        // dois tufos curvados para cima como chifres, resto curto
        px(L, 17, 5, 22, 6, hair);
        px(L, 19, 5, 9, 2, hairL);
        px(L, 15, 0, 5, 6, hair); // chifre esquerdo
        px(L, 14, 0, 3, 3, hair);
        px(L, 36, 0, 5, 6, hair); // chifre direito
        px(L, 39, 0, 3, 3, hair);
        px(L, 17, 11, 3, 3, hairD);
        px(L, 36, 11, 3, 3, hairD);
        break;
      case "juba":
        // volume enorme em volta da cabeça inteira, como uma juba
        px(L, 12, 0, 32, 5, hair);
        px(L, 11, 5, 34, 7, hair);
        px(L, 12, 12, 5, 10, hair);
        px(L, 39, 12, 5, 10, hair);
        px(L, 13, 22, 4, 4, hairD);
        px(L, 39, 22, 4, 4, hairD);
        px(L, 17, 2, 9, 2, hairL);
        px(L, 29, 3, 8, 2, hairL);
        px(L, 11, 10, 34, 1, hairD, 0.6);
        break;
      case "assimetrico":
        // longo e cheio de um lado, curto e justo do outro
        px(L, 17, 3, 22, 6, hair);
        px(L, 19, 3, 10, 2, hairL);
        px(L, 15, 9, 6, 12, hair); // lado esquerdo longo
        px(L, 15, 21, 6, 9, hair);
        px(L, 16, 28, 5, 3, hairD);
        px(L, 17, 9, 10, 2, hair); // franja diagonal
        px(L, 36, 9, 3, 4, skinD, 0.5); // lado direito raspado
        px(L, 35, 8, 4, 2, hairD);
        break;
      case "mechas":
        // comprimento médio com mechas claras largas entremeadas
        px(L, 17, 3, 22, 7, hair);
        px(L, 16, 10, 4, 18, hair);
        px(L, 36, 10, 4, 18, hair);
        px(L, 20, 3, 3, 7, hairL); // mechas no topo
        px(L, 29, 3, 3, 7, hairL);
        px(L, 17, 12, 2, 14, hairL);
        px(L, 37, 12, 2, 14, hairL);
        px(L, 24, 5, 2, 4, hairL, 0.8);
        px(L, 16, 26, 4, 2, hairD);
        px(L, 36, 26, 4, 2, hairD);
        break;
      case "cortina":
        // repartido no meio, cortinas caindo dos dois lados da testa
        px(L, 17, 3, 22, 6, hair);
        px(L, 27, 3, 2, 5, skinD, 0.7); // risca no meio
        px(L, 17, 9, 9, 4, hair); // cortina esquerda
        px(L, 18, 13, 7, 3, hair);
        px(L, 30, 9, 9, 4, hair); // cortina direita
        px(L, 31, 13, 7, 3, hair);
        px(L, 19, 4, 6, 2, hairL);
        px(L, 31, 4, 6, 2, hairL);
        px(L, 16, 10, 4, 12, hair);
        px(L, 36, 10, 4, 12, hair);
        break;
      case "tigela":
        // tigela retrô: arco perfeito com a borda reta na altura das sobrancelhas
        px(L, 15, 3, 26, 5, hair);
        px(L, 16, 8, 24, 4, hair);
        px(L, 18, 3, 12, 2, hairL);
        px(L, 15, 12, 26, 1, hairD);
        px(L, 16, 8, 2, 4, hairD, 0.6);
        px(L, 38, 8, 2, 4, hairD, 0.6);
        break;
      case "rabo-alto":
        // rabo bem alto e cheio, caindo pelo lado direito até o peito
        px(L, 17, 3, 22, 7, hair);
        px(L, 19, 3, 10, 2, hairL);
        px(L, 17, 10, 3, 4, hair);
        px(L, 25, 0, 6, 4, GOLD); // prendedor no alto
        px(L, 38, 2, 6, 8, hair); // rabo cheio
        px(L, 39, 10, 6, 12, hair);
        px(L, 40, 22, 5, 10, hair);
        px(L, 41, 32, 4, 8, hairD);
        px(L, 40, 10, 2, 22, hairL, 0.7);
        break;
      case "coque-messy":
        // coque alto e soltinho, com fios escapando dos lados
        px(L, 23, 0, 9, 6, hair);
        px(L, 24, 1, 4, 2, hairL);
        px(L, 22, 4, 11, 3, hairD);
        px(L, 17, 6, 22, 6, hair);
        px(L, 19, 6, 9, 2, hairL);
        px(L, 15, 10, 2, 9, hair); // fios soltos
        px(L, 39, 11, 2, 7, hair);
        px(L, 20, 12, 2, 5, hairD);
        px(L, 34, 12, 2, 4, hairD);
        break;
      case "trancinhas":
        // muitas trancinhas finas com contas coloridas nas pontas
        px(L, 16, 3, 24, 6, hair);
        px(L, 19, 3, 10, 2, hairL);
        for (let i = 0; i < 6; i++) {
          const bx = 15 + i * 4;
          px(L, bx, 9, 3, 24, i % 2 ? hairD : hair);
          px(L, bx, 33, 3, 3, [GOLD, "#b03a2e", "#3f6fb5"][i % 3]); // contas
        }
        px(L, 17, 8, 22, 1, hairD);
        break;
      case "dreads":
        // dreads grossos de comprimentos variados em volta da cabeça
        px(L, 16, 2, 24, 7, hair);
        px(L, 19, 2, 10, 2, hairL);
        px(L, 14, 9, 5, 26, hair);
        px(L, 15, 20, 4, 6, hairD, 0.6);
        px(L, 20, 9, 4, 18, hairD);
        px(L, 32, 9, 4, 22, hairD);
        px(L, 37, 9, 5, 30, hair);
        px(L, 38, 22, 4, 6, hairD, 0.6);
        px(L, 14, 16, 5, 2, GOLD, 0.85); // amarras douradas
        px(L, 37, 26, 5, 2, GOLD, 0.85);
        px(L, 14, 33, 5, 2, hairD);
        px(L, 37, 37, 5, 2, hairD);
        break;
      case "pixie":
        // curtíssimo nas laterais com franja longa varrida para a direita
        px(L, 18, 3, 20, 5, hair);
        px(L, 18, 8, 14, 3, hair); // franja varrida
        px(L, 30, 9, 8, 3, hair);
        px(L, 20, 3, 9, 2, hairL);
        px(L, 17, 8, 3, 4, hairD);
        px(L, 36, 8, 3, 3, hairD);
        break;
      case "mullet":
        // curto na frente e nas laterais, comprido atrás (aparece embaixo)
        px(L, 17, 3, 22, 6, hair);
        px(L, 19, 3, 10, 2, hairL);
        px(L, 17, 9, 22, 2, hair);
        px(L, 16, 10, 3, 5, hair);
        px(L, 37, 10, 3, 5, hair);
        px(L, 15, 24, 4, 10, hair); // comprimento de trás nas laterais
        px(L, 37, 24, 4, 10, hair);
        px(L, 15, 32, 4, 2, hairD);
        px(L, 37, 32, 4, 2, hairD);
        break;
      case "cachos-curtos":
        // cachinhos apertados e curtos só no topo
        px(L, 17, 2, 5, 5, hair);
        px(L, 22, 1, 5, 5, hair);
        px(L, 27, 1, 5, 5, hair);
        px(L, 32, 2, 5, 5, hair);
        px(L, 18, 6, 20, 4, hair);
        px(L, 20, 3, 3, 2, hairL);
        px(L, 29, 3, 3, 2, hairL);
        px(L, 17, 10, 3, 3, hairD);
        px(L, 36, 10, 3, 3, hairD);
        break;
      case "solto-vento":
        // varrido para a esquerda, com mechas voando como ao vento
        px(L, 15, 3, 24, 7, hair);
        px(L, 17, 3, 11, 2, hairL);
        px(L, 12, 5, 5, 3, hair); // mechas voando
        px(L, 10, 9, 5, 3, hair);
        px(L, 12, 13, 4, 3, hairD);
        px(L, 16, 10, 4, 12, hair);
        px(L, 36, 9, 3, 6, hair);
        px(L, 20, 9, 16, 2, hair);
        px(L, 17, 20, 3, 3, hairD);
        break;
      default:
        px(L, 17, 4, 22, 6, hair);
    }
  }

  // ——— cabelo escapando por baixo da peça de cabeça ———
  // Elmo, capuz, chapéu ou mitra não apagam mais o cabelo: ele se adapta à
  // peça — mechas laterais escapam por baixo da borda (mais longas nos
  // estilos longos) e uma franjinha aparece sob a viseira/aba. Desenhado
  // antes da peça, para a borda dela cobrir o topo das mechas.
  if (hideHair && cfg.hairStyle !== "careca") {
    const longStyle = [
      "longo", "liso", "cachos-longos", "ondas-longas", "veo",
      "dreads", "trancinhas", "mullet", "rabo", "tranca",
    ].includes(cfg.hairStyle);
    const lockLen = longStyle ? 24 : 13;
    px(L, 14, 12, 3, lockLen, hair);
    px(L, 39, 12, 3, lockLen, hair);
    px(L, 14, 12 + lockLen - 3, 3, 3, hairD);
    px(L, 39, 12 + lockLen - 3, 3, 3, hairD);
    px(L, 15, 13, 1, lockLen - 5, hairL, 0.55); // brilho na mecha
    px(L, 40, 13, 1, lockLen - 5, hairL, 0.55);
    if (!["espetado", "moicano", "afro"].includes(cfg.hairStyle)) {
      px(L, 20, 11, 16, 2, hair); // franja sob a borda da peça
      px(L, 20, 11, 16, 1, hairL, 0.6);
    }
  }

  // ——— peça de cabeça (sobre o cabelo) ———
  if (head && head.id !== "head-none") {
    const c = head.color;
    switch (head.id) {
      case "head-diadema":
      case "head-diadema-lua":
      case "head-diadema-prata":
      case "head-diadema-esmeralda":
      case "head-diadema-aurora":
      case "leg-mago-head-feito":
      case "leg-feiticeiro-head-ouro":
      case "leg-feiticeiro-head-feito":
        px(L, 17, 7, 22, 2, c);
        px(L, 17, 7, 22, 1, shade(c, 1.3));
        px(L, 26, 6, 4, 4, shade(c, 1.35)); // gema central
        px(L, 27, 7, 2, 2, "#b03a2e");
        break;
      case "head-faixa-monge":
      case "head-bandana":
      case "head-faixa-floresta":
      case "head-faixa-seda":
      case "head-faixa-guerra":
      case "leg-monge-head-ouro":
      case "leg-monge-head-feito":
        px(L, 17, 9, 22, 4, c);
        px(L, 17, 9, 22, 1, shade(c, 1.3));
        px(L, 17, 12, 22, 1, shade(c, 0.75));
        px(L, 38, 12, 4, 6, c); // pontas do nó
        px(L, 39, 18, 3, 5, shade(c, 0.8));
        break;
      case "head-louros":
      case "head-coroa-flores":
      case "head-guirlanda-lua":
      case "leg-druida-head-feito":
        px(L, 17, 7, 22, 2, c);
        for (let i = 0; i < 5; i++) {
          px(L, 18 + i * 4, 4, 3, 3, shade(c, 1.25)); // folhas
          px(L, 20 + i * 4, 6, 2, 2, shade(c, 0.8));
        }
        if (head.id === "head-guirlanda-lua") {
          // lua crescente dourada pendurada no centro da guirlanda
          px(L, 26, 8, 4, 2, GOLD);
          px(L, 27, 10, 3, 3, GOLD);
          px(L, 27, 10, 2, 2, shade(c, 0.9));
          px(L, 20, 5, 1, 1, "#ffffff", 0.9); // brilhos nas folhas de prata
          px(L, 34, 5, 1, 1, "#ffffff", 0.9);
        }
        break;
      case "head-capuz":
      case "head-capuz-cinza":
      case "head-capuz-vento":
      case "leg-ladino-head-ouro":
      case "leg-ranger-head-ouro":
      case "leg-ranger-head-feito":
        px(L, 15, 2, 26, 9, c);
        px(L, 15, 2, 26, 2, shade(c, 1.18));
        px(L, 15, 11, 5, 15, c);
        px(L, 36, 11, 5, 15, c);
        px(L, 15, 24, 5, 2, shade(c, 0.75));
        px(L, 36, 24, 5, 2, shade(c, 0.75));
        px(L, 17, 26, 22, 3, c); // ombros do capuz
        break;
      case "head-chapeu-mago":
      case "leg-mago-head-ouro":
      case "head-chapeu-couro":
        px(L, 26, 0, 4, 4, c); // ponta dobrada
        px(L, 23, 3, 7, 4, c);
        px(L, 20, 6, 11, 4, c);
        px(L, 17, 9, 16, 3, c);
        px(L, 17, 11, 16, 1, GOLD); // faixa
        px(L, 8, 12, 40, 3, c); // aba larga
        px(L, 8, 12, 40, 1, shade(c, 1.25));
        px(L, 8, 14, 40, 1, shade(c, 0.7));
        break;
      case "head-elmo-bronze":
      case "head-elmo-prata":
      case "head-elmo-aco":
      case "head-elmo-crista":
      case "head-elmo-alado":
      case "head-elmo-ferro":
      case "head-elmo-couro":
      case "head-elmo-vigia":
      case "head-elmo-dragao":
      case "leg-guerreiro-head-ouro":
      case "leg-guerreiro-head-feito":
      case "leg-barbaro-head-ouro":
      case "leg-barbaro-head-feito":
      case "leg-paladino-head-ouro":
      case "leg-paladino-head-feito":
      case "head-elmo-dourado": {
        px(L, 17, 2, 22, 9, c);
        px(L, 17, 2, 22, 2, shade(c, 1.25));
        px(L, 17, 11, 4, 8, c); // guarda-bochecha
        px(L, 35, 11, 4, 8, c);
        px(L, 17, 18, 4, 1, shade(c, 0.7));
        px(L, 35, 18, 4, 1, shade(c, 0.7));
        if (head.id === "head-elmo-aco") {
          px(L, 21, 13, 14, 2, shade(c, 0.45)); // viseira em T
          px(L, 27, 13, 2, 7, shade(c, 0.45));
        } else {
          px(L, 27, 11, 2, 8, c); // guarda-nariz
          px(L, 27, 11, 2, 1, shade(c, 1.25));
        }
        if (head.id === "head-elmo-prata") {
          px(L, 26, 0, 4, 3, "#a34a32"); // pluma
          px(L, 25, 1, 6, 2, "#a34a32");
        }
        if (head.id === "head-elmo-crista") {
          px(L, 26, 0, 4, 3, "#a34a32"); // crista de comando
          px(L, 25, 1, 6, 2, "#a34a32");
          px(L, 26, 3, 4, 2, "#8e3524");
        }
        if (head.id === "head-elmo-alado") {
          px(L, 12, 4, 5, 3, shade(c, 1.2)); // asinhas laterais
          px(L, 13, 7, 4, 3, shade(c, 1.05));
          px(L, 39, 4, 5, 3, shade(c, 1.2));
          px(L, 39, 7, 4, 3, shade(c, 1.05));
        }
        if (head.id === "head-elmo-dragao") {
          // chifres grandes de dragão e o rubi na testa
          px(L, 10, 0, 4, 3, "#d8d2c2");
          px(L, 9, 3, 4, 4, "#d8d2c2");
          px(L, 10, 7, 3, 4, "#c9c2ae");
          px(L, 42, 0, 4, 3, "#d8d2c2");
          px(L, 43, 3, 4, 4, "#d8d2c2");
          px(L, 43, 7, 3, 4, "#c9c2ae");
          px(L, 26, 4, 4, 4, "#b03a2e"); // rubi
          px(L, 27, 5, 2, 2, "#e58bb1");
          px(L, 21, 13, 14, 2, shade(c, 0.45)); // viseira em T
          px(L, 27, 13, 2, 7, shade(c, 0.45));
        }
        break;
      }
      case "head-chifres":
        px(L, 17, 3, 22, 8, c);
        px(L, 17, 3, 22, 2, shade(c, 1.2));
        px(L, 17, 11, 4, 6, c);
        px(L, 35, 11, 4, 6, c);
        // chifres curvados nas laterais
        px(L, 11, 2, 4, 3, "#d8d2c2");
        px(L, 10, 5, 3, 4, "#d8d2c2");
        px(L, 11, 9, 3, 3, "#c9c2ae");
        px(L, 41, 2, 4, 3, "#d8d2c2");
        px(L, 43, 5, 3, 4, "#d8d2c2");
        px(L, 42, 9, 3, 3, "#c9c2ae");
        break;
      case "head-mascara":
      case "leg-ladino-head-feito":
        px(L, 17, 15, 22, 5, c); // faixa da máscara sobre os olhos
        px(L, 17, 15, 22, 1, shade(c, 1.35));
        px(L, 22, 17, 3, 2, "#14100d"); // fendas dos olhos
        px(L, 31, 17, 3, 2, "#14100d");
        px(L, 15, 16, 2, 3, shade(c, 0.8)); // nós laterais
        px(L, 39, 16, 2, 3, shade(c, 0.8));
        break;
      case "head-chapeu-bardo":
      case "leg-bardo-head-ouro":
      case "leg-bardo-head-feito":
      case "head-chapeu-palha":
        px(L, 19, 4, 15, 6, c);
        px(L, 19, 4, 15, 2, shade(c, 1.2));
        px(L, 19, 9, 15, 1, GOLD); // faixa
        px(L, 12, 10, 30, 3, c); // aba
        px(L, 12, 10, 30, 1, shade(c, 1.25));
        px(L, 36, 0, 3, 3, "#d98a2b"); // pena laranja
        px(L, 38, 2, 3, 4, "#d98a2b");
        px(L, 39, 6, 2, 3, shade("#d98a2b", 0.8));
        break;
      case "head-tiara":
      case "head-tiara-sol":
        px(L, 17, 7, 22, 2, c);
        px(L, 17, 7, 22, 1, shade(c, 1.35));
        px(L, 26, 5, 4, 5, shade(c, 1.3)); // gema violeta
        px(L, 27, 6, 2, 3, "#5b3a8e");
        px(L, 20, 7, 1, 1, shade(c, 1.5));
        px(L, 35, 7, 1, 1, shade(c, 1.5));
        break;
      case "head-mitra":
      case "leg-clerigo-head-ouro":
      case "leg-clerigo-head-feito":
        px(L, 20, 0, 16, 10, c); // mitra alta
        px(L, 20, 0, 16, 2, shade(c, 1.15));
        px(L, 27, 2, 2, 6, GOLD); // cruz dourada
        px(L, 25, 4, 6, 2, GOLD);
        px(L, 17, 10, 22, 3, c);
        px(L, 17, 12, 22, 1, GOLD);
        px(L, 15, 13, 3, 8, shade(c, 0.9)); // fitas laterais
        px(L, 38, 13, 3, 8, shade(c, 0.9));
        break;
      case "head-chifres-cervo":
      case "leg-druida-head-ouro":
        // galhos de cervo subindo dos dois lados da cabeça
        px(L, 16, 6, 3, 4, c);
        px(L, 14, 2, 3, 5, c);
        px(L, 15, 0, 2, 3, c);
        px(L, 19, 3, 2, 3, shade(c, 0.85));
        px(L, 37, 6, 3, 4, c);
        px(L, 39, 2, 3, 5, c);
        px(L, 39, 0, 2, 3, c);
        px(L, 35, 3, 2, 3, shade(c, 0.85));
        px(L, 18, 8, 20, 2, shade(c, 0.8)); // faixa de couro
        break;
      case "head-coroa":
      case "head-coroa-cristal":
      case "head-coroa-estrela":
      case "head-coroa-chamas":
      case "leg-bruxo-head-ouro":
      case "leg-bruxo-head-feito":
        px(L, 17, 6, 22, 3, c);
        px(L, 17, 6, 22, 1, shade(c, 1.3));
        px(L, 18, 3, 3, 3, c); // pontas
        px(L, 26, 2, 4, 4, c);
        px(L, 35, 3, 3, 3, c);
        px(L, 27, 7, 2, 2, "#b03a2e"); // gema
        px(L, 20, 7, 1, 1, shade(c, 1.5));
        px(L, 35, 7, 1, 1, shade(c, 1.5));
        if (head.id === "head-coroa-chamas") {
          // chamas vivas dançando sobre cada ponta da coroa
          px(L, 18, 0, 3, 3, "#d06a4a");
          px(L, 19, 0, 1, 1, "#f2d16b");
          px(L, 26, 0, 4, 2, "#d06a4a");
          px(L, 27, 0, 2, 1, "#f2d16b");
          px(L, 35, 0, 3, 3, "#d06a4a");
          px(L, 36, 0, 1, 1, "#f2d16b");
          px(L, 22, 1, 2, 2, "#e8a33d", 0.85);
          px(L, 31, 1, 2, 2, "#e8a33d", 0.85);
        }
        break;
      default:
        px(L, 17, 6, 22, 3, c);
    }
  }

  // ——— brilhos das peças premium: faíscas douradas e brancas flutuando
  // ao redor de cada peça paga equipada (as de nível são simples, sem brilho) ———
  const sparkle = (cx, cy, col, o = 0.95) => {
    px(L, cx, cy - 2, 1, 5, col, o);
    px(L, cx - 2, cy, 5, 1, col, o);
    px(L, cx, cy, 1, 1, "#ffffff", o);
  };
  if (head?.premium) {
    sparkle(13, 5, GOLD);
    sparkle(42, 10, "#ffffff", 0.8);
    sparkle(38, 1, GOLD, 0.75);
  }
  if (torso?.premium) {
    sparkle(14, 36, GOLD, 0.9);
    sparkle(43, 46, "#ffffff", 0.75);
    // faixa de luz em degradê sobre o peito
    px(L, 21, 32, 14, 1, shade(torsoColor, 1.6), 0.8);
    px(L, 21, 33, 14, 1, shade(torsoColor, 1.35), 0.6);
  }
  if (weapon?.premium) {
    sparkle(43, 12, GOLD);
    sparkle(53, 24, "#ffffff", 0.85);
    sparkle(44, 34, GOLD, 0.7);
  }
  if (offhand?.premium) {
    sparkle(1, 26, GOLD, 0.9);
    sparkle(13, 44, "#ffffff", 0.75);
  }
  if (cape?.premium) {
    sparkle(13, 52, GOLD, 0.85);
    sparkle(42, 62, "#ffffff", 0.7);
  }
  return L;
}

function avatarSVG(config, level, size){
  const rects = avatarRects(config, level);
  const w = size || 190, h = Math.round(w * 76 / 56);
  let s = '<svg viewBox="0 0 56 76" width="' + w + '" height="' + h + '" role="img" aria-label="Avatar pixel" shape-rendering="crispEdges" style="image-rendering:pixelated">';
  rects.forEach(r=>{ s += '<rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" fill="' + r.c + '"' + (r.o != null ? ' fill-opacity="' + r.o + '"' : '') + '/>'; });
  return s + "</svg>";
}
function drawAvatarCanvas(cv, config, level){
  const ctx = cv.getContext("2d");
  ctx.clearRect(0, 0, 56, 76);
  avatarRects(config, level).forEach(r=>{
    ctx.globalAlpha = (r.o != null ? r.o : 1);
    ctx.fillStyle = r.c;
    ctx.fillRect(r.x, r.y, r.w, r.h);
  });
  ctx.globalAlpha = 1;
}
window.FITRPG_AVATAR = {avatarRects: avatarRects, avatarSVG: avatarSVG, drawAvatarCanvas: drawAvatarCanvas,
  normalizeAvatar: normalizeAvatar, migrateAvatar: migrateAvatar, itemUsableByClass: itemUsableByClass,
  sanitizeEquipForClass: sanitizeEquipForClass, armorTier: armorTier, SLOT_DEFAULTS: SLOT_DEFAULTS,
  DEFAULT_AVATAR: DEFAULT_AVATAR};
})();
