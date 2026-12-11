(function() {
 "use strict";
 const C = window.Codex;
 if (!C) return;
 const esc = C.esc, uid = C.uid, toast = C.toast;
 const AB = [ [ "str", "Strength", "STR" ], [ "dex", "Dexterity", "DEX" ], [ "con", "Constitution", "CON" ], [ "int", "Intelligence", "INT" ], [ "wis", "Wisdom", "WIS" ], [ "cha", "Charisma", "CHA" ] ];
 const SK = [ [ "acrobatics", "Acrobatics", "dex" ], [ "animal", "Animal Handling", "wis" ], [ "arcana", "Arcana", "int" ], [ "athletics", "Athletics", "str" ], [ "deception", "Deception", "cha" ], [ "history", "History", "int" ], [ "insight", "Insight", "wis" ], [ "intimidation", "Intimidation", "cha" ], [ "investigation", "Investigation", "int" ], [ "medicine", "Medicine", "wis" ], [ "nature", "Nature", "int" ], [ "perception", "Perception", "wis" ], [ "performance", "Performance", "cha" ], [ "persuasion", "Persuasion", "cha" ], [ "religion", "Religion", "int" ], [ "sleight", "Sleight of Hand", "dex" ], [ "stealth", "Stealth", "dex" ], [ "survival", "Survival", "wis" ] ];
 const SIZES = [ [ "Tiny", 4 ], [ "Small", 6 ], [ "Medium", 8 ], [ "Large", 10 ], [ "Huge", 12 ], [ "Gargantuan", 20 ] ];
 const TYPES = [ "Aberration", "Beast", "Celestial", "Construct", "Dragon", "Elemental", "Fey", "Fiend", "Giant", "Humanoid", "Monstrosity", "Ooze", "Plant", "Undead" ];
 const TYPE_COL = {
  Aberration: "#6a3d8f",
  Beast: "#6b5a2a",
  Celestial: "#b8862b",
  Construct: "#5d6670",
  Dragon: "#9c2f2a",
  Elemental: "#2a7d8f",
  Fey: "#3f8a4f",
  Fiend: "#8f1f1f",
  Giant: "#7a5230",
  Humanoid: "#34466e",
  Monstrosity: "#6b3a2a",
  Ooze: "#4f7a2a",
  Plant: "#2f5a43",
  Undead: "#4a4a5a"
 };
 const ALIGN = [ "Unaligned", "Any alignment", "Lawful Good", "Neutral Good", "Chaotic Good", "Lawful Neutral", "Neutral", "Chaotic Neutral", "Lawful Evil", "Neutral Evil", "Chaotic Evil" ];
 const DMG = [ "acid", "bludgeoning", "cold", "fire", "force", "lightning", "necrotic", "piercing", "poison", "psychic", "radiant", "slashing", "thunder" ];
 const CONDS = [ "blinded", "charmed", "deafened", "exhaustion", "frightened", "grappled", "incapacitated", "invisible", "paralyzed", "petrified", "poisoned", "prone", "restrained", "stunned", "unconscious" ];
 const CRS = [ "0", "1/8", "1/4", "1/2", ...Array.from({
  length: 30
 }, (_, i) => String(i + 1)) ];
 const XP = {
  0: 10,
  "1/8": 25,
  "1/4": 50,
  "1/2": 100,
  1: 200,
  2: 450,
  3: 700,
  4: 1100,
  5: 1800,
  6: 2300,
  7: 2900,
  8: 3900,
  9: 5e3,
  10: 5900,
  11: 7200,
  12: 8400,
  13: 1e4,
  14: 11500,
  15: 13e3,
  16: 15e3,
  17: 18e3,
  18: 2e4,
  19: 22e3,
  20: 25e3,
  21: 33e3,
  22: 41e3,
  23: 5e4,
  24: 62e3,
  25: 75e3,
  26: 9e4,
  27: 105e3,
  28: 12e4,
  29: 135e3,
  30: 155e3
 };
 const LISTS = [ [ "traits", "Traits", "Passive stuff, like Magic Resistance, Pack Tactics or Spellcasting" ], [ "actions", "Actions", "Multiattack, attacks, breath weapons…" ], [ "bonus", "Bonus Actions", "" ], [ "reactions", "Reactions", "" ], [ "legendary", "Legendary Actions", "" ], [ "mythic", "Mythic Actions", "A boss's second phase. When its Mythic trait kicks in (usually when it drops to 0 HP and gets back up), it can use these as extra legendary actions." ], [ "lair", "Lair Actions", "" ], [ "regional", "Regional Effects", "Weird stuff that happens near its lair" ] ];
 const SPEEDS = [ [ "walk", "Walk" ], [ "fly", "Fly" ], [ "swim", "Swim" ], [ "climb", "Climb" ], [ "burrow", "Burrow" ] ];
 const ENVS = [ "Arctic", "Coastal", "Desert", "Forest", "Grassland", "Hill", "Mountain", "Swamp", "Underdark", "Underwater", "Urban", "Planar" ];
 const ARMOR = [ [ "manual", "Set it myself", null ], [ "none", "No armor", [ 10, 99 ] ], [ "natural", "Natural armor (set it myself)", null ], [ "mage", "Mage armor", [ 13, 99 ] ], [ "padded", "Padded armor", [ 11, 99 ] ], [ "leather", "Leather armor", [ 11, 99 ] ], [ "studded", "Studded leather", [ 12, 99 ] ], [ "hide", "Hide armor", [ 12, 2 ] ], [ "chainshirt", "Chain shirt", [ 13, 2 ] ], [ "scale", "Scale mail", [ 14, 2 ] ], [ "breastplate", "Breastplate", [ 14, 2 ] ], [ "halfplate", "Half plate", [ 15, 2 ] ], [ "ring", "Ring mail", [ 14, 0 ] ], [ "chainmail", "Chain mail", [ 16, 0 ] ], [ "splint", "Splint", [ 17, 0 ] ], [ "plate", "Plate", [ 18, 0 ] ] ];
 function acCalc(m) {
  const a = ARMOR.find(x => x[0] === (m.armor || "manual"));
  if (!a || !a[2]) return null;
  const d = Math.min(a[2][1], md(m.stats.dex));
  const ac = a[2][0] + Math.max(a[2][1] === 0 ? 0 : -99, d) + (m.shield ? 2 : 0) + num(m.acBonus);
  const note = [ a[0] === "none" ? "" : a[1].toLowerCase(), m.shield ? "shield" : "" ].filter(Boolean).join(", ");
  return {
   ac: ac,
   note: note
  };
 }
 function acApply(m) {
  if (m.armor === "natural") {
   m.acNote = [ "natural armor", m.shield ? "shield" : "" ].filter(Boolean).join(", ");
   return;
  }
  const r = acCalc(m);
  if (r) {
   m.ac = r.ac;
   m.acNote = r.note;
  }
 }
 const SENSES = [ [ "darkvision", "Darkvision" ], [ "blindsight", "Blindsight" ], [ "tremorsense", "Tremorsense" ], [ "truesight", "Truesight" ] ];
 const num = v => {
  const n = parseInt(v, 10);
  return isFinite(n) ? n : 0;
 };
 const md = s => Math.floor((num(s == null || s === "" ? 10 : s) - 10) / 2);
 const sgn = n => (n >= 0 ? "+" : "−") + Math.abs(n);
 const crv = c => {
  const s = String(c == null ? "1" : c);
  if (s.includes("/")) {
   const [a, b] = s.split("/");
   return num(a) / (num(b) || 1);
  }
  return num(s);
 };
 const pb = m => m.pbOverride ? num(m.pbOverride) : (c => c < 5 ? 2 : Math.min(9, 2 + Math.ceil((c - 4) / 4)))(crv(m.cr));
 const die = m => (SIZES.find(s => s[0] === m.size) || SIZES[2])[1];
 const saveMod = (m, a) => md(m.stats[a]) + (m.saves[a] ? pb(m) : 0);
 const skillMod = (m, k) => {
  const s = SK.find(x => x[0] === k);
  const p = num(m.skills[k]);
  return md(m.stats[s[2]]) + p * pb(m);
 };
 const passive = m => m.passive ? num(m.passive) : 10 + (m.skills.perception ? skillMod(m, "perception") : md(m.stats.wis));
 const nm = m => (m.title || "the monster").trim();
 const theNm = m => {
  const n = nm(m);
  return m.proper ? n : "the " + n.charAt(0).toLowerCase() + n.slice(1);
 };
 const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
 const hpFormula = m => {
  const n = num(m.hd);
  if (!n) return "";
  const c = n * md(m.stats.con);
  return `${n}d${die(m)}${c ? ` ${c > 0 ? "+" : "−"} ${Math.abs(c)}` : ""}`;
 };
 const hpAuto = m => {
  const n = num(m.hd);
  return Math.max(1, Math.floor(n * (die(m) + 1) / 2) + n * md(m.stats.con));
 };
 function normalize(m) {
  m.stats = Object.assign({
   str: 10,
   dex: 10,
   con: 10,
   int: 10,
   wis: 10,
   cha: 10
  }, m.stats || {});
  m.saves = m.saves || {};
  m.skills = m.skills || {};
  m.speed = Object.assign({
   walk: 30
  }, m.speed || {});
  m.senses = m.senses || {};
  m.env = m.env || [];
  m.vuln = m.vuln || [];
  m.resist = m.resist || [];
  m.immune = m.immune || [];
  m.condImm = m.condImm || [];
  LISTS.forEach(([k]) => {
   m[k] = m[k] || [];
  });
  if (m.legN == null) m.legN = 3;
  return m;
 }
 const TPL = [ {
  label: "Blank monster",
  d: {
   title: "New monster",
   size: "Medium",
   type: "Humanoid",
   alignment: "Any alignment",
   armor: "none",
   ac: 10,
   hp: 11,
   hd: 2,
   cr: "1/2"
  }
 }, {
  label: "Blade Sovereign",
  d: {
   title: "Blade Sovereign",
   size: "Medium",
   type: "Humanoid",
   alignment: "Any alignment",
   ac: 16,
   acNote: "18 while he has 3+ orbiting blades",
   hd: 17,
   hp: 127,
   speed: {
    walk: 30
   },
   stats: {
    str: 12,
    dex: 18,
    con: 16,
    int: 14,
    wis: 14,
    cha: 16
   },
   saves: {
    dex: 1,
    con: 1
   },
   skills: {
    perception: 1,
    intimidation: 1
   },
   cr: "8",
   languages: "Common",
   desc: "A duelist who stopped holding his swords a long time ago. Six blades orbit him like a halo.",
   traits: [ {
    name: "Halo of Blades",
    desc: "Six swords float around him. Each one is either orbiting (close to him) or launched (stuck in a target or the ground). Track how many are left!"
   } ],
   actions: [ {
    name: "Multiattack",
    desc: "He makes three Volley attacks."
   }, {
    name: "Volley",
    desc: "Ranged Weapon Attack: +7 to hit, range 60/120 ft., one target. Hit: 9 (1d10 + 4) slashing damage. The blade is launched and stays where it hit or landed."
   }, {
    name: "Sword Storm (Recharge 5–6)",
    desc: "Every orbiting blade shoots up and rains down in a 20-foot radius he can see within 90 feet. Each creature there makes a DC 15 Dexterity saving throw, taking 4 (1d8) slashing damage per blade on a failed save, or half as much on a success. Those blades become launched."
   }, {
    name: "Action Surge (1/Day)",
    desc: "On his turn he takes one additional action. He can't use Sword Storm twice in the same turn."
   } ],
   bonus: [ {
    name: "Recall",
    desc: "All launched blades fly back to him. Each creature in a blade's path makes a DC 15 Dexterity saving throw or takes 7 (2d6) slashing damage."
   } ],
   reactions: [ {
    name: "Blade Parry",
    desc: "He adds 3 to his AC against one melee attack that would hit him. He needs at least one orbiting blade to do this."
   } ],
   proper: true
  }
 }, {
  label: "Goblin-ish grunt",
  d: {
   title: "Cave Grunt",
   size: "Small",
   type: "Humanoid",
   alignment: "Neutral Evil",
   ac: 15,
   acNote: "leather armor, shield",
   hd: 2,
   hp: 7,
   stats: {
    str: 8,
    dex: 14,
    con: 10,
    int: 10,
    wis: 8,
    cha: 8
   },
   skills: {
    stealth: 2
   },
   senses: {
    darkvision: 60
   },
   languages: "Common, Goblin",
   cr: "1/4",
   traits: [ {
    name: "Nimble Escape",
    desc: "It can take the Disengage or Hide action as a bonus action on each of its turns."
   } ],
   actions: [ {
    name: "Scimitar",
    desc: "Melee Weapon Attack: +4 to hit, reach 5 ft., one target. Hit: 5 (1d6 + 2) slashing damage."
   }, {
    name: "Shortbow",
    desc: "Ranged Weapon Attack: +4 to hit, range 80/320 ft., one target. Hit: 5 (1d6 + 2) piercing damage."
   } ]
  }
 }, {
  label: "Dragon-style boss",
  d: {
   title: "Ashen Wyrm",
   size: "Huge",
   type: "Dragon",
   alignment: "Chaotic Evil",
   ac: 18,
   acNote: "natural armor",
   hd: 17,
   hp: 178,
   speed: {
    walk: 40,
    fly: 80,
    climb: 40
   },
   stats: {
    str: 23,
    dex: 10,
    con: 21,
    int: 14,
    wis: 11,
    cha: 19
   },
   saves: {
    dex: 1,
    con: 1,
    wis: 1,
    cha: 1
   },
   skills: {
    perception: 2,
    stealth: 1
   },
   immune: [ "fire" ],
   senses: {
    blindsight: 60,
    darkvision: 120
   },
   languages: "Common, Draconic",
   cr: "14",
   traits: [ {
    name: "Legendary Resistance (3/Day)",
    desc: "If the dragon fails a saving throw, it can choose to succeed instead."
   } ],
   actions: [ {
    name: "Multiattack",
    desc: "The dragon can use its Frightful Presence. It then makes three attacks: one with its bite and two with its claws."
   }, {
    name: "Bite",
    desc: "Melee Weapon Attack: +11 to hit, reach 10 ft., one target. Hit: 17 (2d10 + 6) piercing damage plus 3 (1d6) fire damage."
   }, {
    name: "Claw",
    desc: "Melee Weapon Attack: +11 to hit, reach 5 ft., one target. Hit: 13 (2d6 + 6) slashing damage."
   }, {
    name: "Fire Breath (Recharge 5–6)",
    desc: "The dragon exhales fire in a 60-foot cone. Each creature in that area must make a DC 18 Dexterity saving throw, taking 56 (16d6) fire damage on a failed save, or half as much on a successful one."
   } ],
   legendary: [ {
    name: "Detect",
    desc: "The dragon makes a Wisdom (Perception) check."
   }, {
    name: "Tail Attack",
    desc: "The dragon makes a tail attack: +11 to hit, reach 15 ft. Hit: 15 (2d8 + 6) bludgeoning damage."
   }, {
    name: "Wing Attack",
    cost: 2,
    desc: "The dragon beats its wings. Each creature within 10 feet must succeed on a DC 19 Dexterity saving throw or take 13 (2d6 + 6) bludgeoning damage and be knocked prone. The dragon can then fly up to half its flying speed."
   } ]
  }
 } ];
 const S = {
  w: null,
  edit: false,
  saveT: null,
  ab: null,
  abf: null,
  del: false,
  tplOpen: false
 };
 let root = null;
 const isDM = () => C.state.role === "dm" && C.state.canWrite;
 const canEdit = () => S.w && C.canEditItem(C.byId(S.w.id) || S.w);
 async function real() {
  if (C.state.example) await C.exitExample(false);
 }
 function rr() {
  try {
   C.render.keep = true;
   C.render();
  } catch (e) {}
 }
 function list() {
  return C.all("monster");
 }
 function card(m, i) {
  m = normalize(JSON.parse(JSON.stringify(m)));
  const col = TYPE_COL[m.type] || "#6b5a48";
  return `<button class="moncard pop${m.img ? " hasimg" : ""}" style="--i:${i || 0};--mc:${col}" data-mon="${esc(m.id)}">${m.img ? `<img class="mthumb" src="/_blob/${encodeURIComponent(m.img)}" alt="" loading="lazy">` : ""}<span class="mcr">CR ${esc(m.cr || "?")}</span><b>${esc(m.title || "Unnamed")}</b><span class="mty">${esc([ m.size, (m.type || "").toLowerCase() ].filter(Boolean).join(" "))}</span><span class="mst"><i>AC ${esc(m.ac || "?")}</i><i>HP ${esc(m.hp || "?")}</i><i>${esc(speedTxt(m).split(",")[0])}</i></span>${m.secret ? `<span class="mlock" title="Only you can see this">🔒</span>` : ""}</button>`;
 }
 function section(xs) {
  const add = isDM();
  let h = `<div class="ph"><h2>Monsters</h2>${add ? `<button class="btn" data-mnew>+ Monster</button>` : ""}</div><p class="sub">${add ? "Statblocks for your baddies. Hidden from players until you flip the switch." : "Monsters your DM has revealed."}</p>`;
  if (!xs.length) return h + `<div class="empty">No monsters yet.${add ? " Tap + Monster to make one." : ""}</div>`;
  return h + `<div class="mongrid">${xs.sort((a, b) => crv(a.cr) - crv(b.cr) || (a.title || "").localeCompare(b.title || "")).map(card).join("")}</div>`;
 }
 function open(id) {
  const m = C.byId(id);
  if (!m) return;
  S.boss = null;
  S.w = normalize(JSON.parse(JSON.stringify(m)));
  S.edit = false;
  S.ab = null;
  S.del = false;
  show();
 }
 async function create(tplIdx) {
  await real();
  const t = TPL[tplIdx || 0];
  const camp = C.curCamp();
  const m = normalize(Object.assign(JSON.parse(JSON.stringify(t.d)), {
   id: uid(),
   kind: "monster",
   secret: true,
   campaignIds: camp ? [ camp ] : [],
   createdBy: C.state.me || null,
   created: Date.now(),
   updated: Date.now()
  }));
  if (!m.hp && m.hd) m.hp = hpAuto(m);
  acApply(m);
  await C.putItem(m);
  S.boss = null;
  S.w = m;
  S.edit = true;
  S.ab = null;
  S.del = false;
  show();
  rr();
 }
 function pickTemplate() {
  const h = `<div class="mtpl"><h3>New monster</h3><p>Start from scratch or from an example you can edit.</p>${TPL.map((t, i) => `<button class="btn ghost" data-mtpl="${i}">${esc(t.label)}</button>`).join("")}<button class="btn ghost sm" data-mx>Cancel</button></div>`;
  ensure();
  root.innerHTML = `<div class="mon-panel tplp">${h}</div>`;
  root.hidden = false;
 }
 function ensure() {
  if (root) return;
  root = document.createElement("div");
  root.className = "mon-bg";
  root.hidden = true;
  document.body.appendChild(root);
  root.addEventListener("click", click);
  root.addEventListener("input", input);
  root.addEventListener("change", change);
  root.addEventListener("pointerdown", e => {
   if (e.target === root) close();
  });
 }
 function show() {
  ensure();
  root.hidden = false;
  document.documentElement.classList.add("cs-open");
  draw();
 }
 function close() {
  if (!root) return;
  flush();
  root.hidden = true;
  root.innerHTML = "";
  document.documentElement.classList.remove("cs-open");
  S.w = null;
 }
 function flush() {
  if (S.saveT) {
   clearTimeout(S.saveT);
   S.saveT = null;
   persist();
  }
 }
 function persist() {
  if (!S.w || !canEdit()) return;
  const o = JSON.parse(JSON.stringify(S.w));
  o.updated = Date.now();
  S.w.updated = o.updated;
  o.updatedBy = C.state.me || null;
  C.putItem(o).then(rr);
 }
 function dirty() {
  clearTimeout(S.saveT);
  S.saveT = setTimeout(() => {
   S.saveT = null;
   persist();
  }, 500);
 }
 function sync() {
  if (!root || root.hidden || !S.w || S.saveT) return;
  const c = C.byId(S.w.id);
  if (!c) {
   close();
   return;
  }
  if (c.updated && c.updated !== S.w.updated && !root.contains(document.activeElement)) {
   S.w = normalize(JSON.parse(JSON.stringify(c)));
   draw();
  }
 }
 function speedTxt(m) {
  const sp = m.speed || {};
  const out = [];
  if (sp.walk !== "" && sp.walk != null) out.push(`${num(sp.walk)} ft.`);
  SPEEDS.slice(1).forEach(([k, l]) => {
   if (num(sp[k])) out.push(`${k} ${num(sp[k])} ft.${k === "fly" && sp.hover ? " (hover)" : ""}`);
  });
  return out.join(", ") || "0 ft.";
 }
 function rollBtn(expr, label, txt) {
  return `<button class="mroll" data-mroll="${esc(expr)}" data-ml="${esc(label)}">${txt}</button>`;
 }
 function richText(t, label) {
  const s = esc(t || "");
  return s.replace(/([+\-−]\s?\d+)( to hit)|\b(\d+d\d+(?:\s*[+\-−]\s*\d+)?)\b/g, (a, b, c, d) => b ? rollBtn("1d20" + b.replace("−", "-").replace(/\s/g, ""), label + " (attack)", b) + c : rollBtn(d.replace(/−/g, "-").replace(/\s/g, ""), label, d)).replace(/\n/g, "<br>");
 }
 function nameText(n, label) {
  let s = esc(n || "");
  s = s.replace(/\(Recharge (\d)(?:[–-]6)?\)/, (a, b) => rollBtn("1d6", label + " recharge (needs " + b + "+)", a));
  return s;
 }
 function entries(m, key) {
  return (m[key] || []).filter(e => (e.name || e.desc || "").trim()).map(e => {
   const lab = (e.name || "").replace(/\s*\(.*?\)\s*/g, "") || "Roll";
   const cost = (key === "legendary" || key === "mythic") && num(e.cost) > 1 ? ` (Costs ${num(e.cost)} Actions)` : "";
   return key === "lair" || key === "regional" ? `<li>${e.name ? `<b>${esc(e.name)}.</b> ` : ""}${richText(e.desc, lab)}</li>` : `<p class="sbe"><b><i>${nameText(e.name || "Unnamed", lab)}${cost}.</i></b> ${richText(e.desc, lab)}</p>`;
  }).join("");
 }
 function propLine(lbl, val) {
  return val ? `<p class="sbp"><b>${lbl}</b> ${val}</p>` : "";
 }
 function statblock(m) {
  const P = pb(m), N = nm(m);
  const R = (e, l, t) => rollBtn(e, cap(l), t);
  const saves = AB.filter(([a]) => m.saves[a]).map(([a, , s]) => `${cap(s.toLowerCase())} ${R("1d20" + sgn(saveMod(m, a)).replace("−", "-"), s + " save", sgn(saveMod(m, a)))}`).join(", ");
  const skills = SK.filter(([k]) => num(m.skills[k])).map(([k, l]) => `${l} ${R("1d20" + sgn(skillMod(m, k)).replace("−", "-"), l, sgn(skillMod(m, k)))}`).join(", ");
  const dm = (arr, extra) => [ arr.join(", "), extra ].filter(Boolean).join("; ");
  const senses = [ ...SENSES.filter(([k]) => num(m.senses[k])).map(([k]) => `${k} ${num(m.senses[k])} ft.${k === "blindsight" && m.senses.blind ? " (blind beyond this radius)" : ""}`), `passive Perception ${passive(m)}` ].join(", ");
  const langs = [ m.languages || "—", num(m.telepathy) ? `telepathy ${num(m.telepathy)} ft.` : "" ].filter(Boolean).join(", ");
  const legIntro = m.legIntro || `${cap(theNm(m))} can take ${num(m.legN) || 3} legendary actions${num(m.legNLair) ? ` (${num(m.legNLair)} in its lair)` : ""}, choosing from the options below. Only one legendary action can be used at a time and only at the end of another creature's turn. ${cap(theNm(m))} regains spent legendary actions at the start of its turn.`;
  const lairIntro = m.lairIntro || `On initiative count 20 (losing initiative ties), ${theNm(m)} takes a lair action to cause one of the following effects; it can't use the same effect two rounds in a row:`;
  const sec = (t, body) => body ? `<h4 class="sbh">${t}</h4>${body}` : "";
  const hpf = hpFormula(m);
  const crTxt = `${esc(m.cr || "0")} (${(XP[m.cr] || 0).toLocaleString()} XP${m.crLair && m.crLair !== m.cr ? `, or ${(XP[m.crLair] || 0).toLocaleString()} XP in its lair` : ""})`;
  const mythIntro = m.mythicIntro || `If ${theNm(m)}'s ${m.mythicTrait || "mythic trait"} is active, it can use the options below as legendary actions for 1 hour after using ${m.mythicTrait || "that trait"}.`;
  const envs = [ ...m.env, m.envX ].filter(Boolean).join(", ");
  return `${m.img ? `<div class="mimg"><img src="/_blob/${encodeURIComponent(m.img)}" alt="${esc(m.title || "")}"></div>` : ""}<div class="msb" style="--mc:${TYPE_COL[m.type] || "var(--wax)"}">\n <h2 class="sbn">${esc(m.title || "Unnamed")}</h2><p class="sbt">${esc([ m.size, [ (m.type || "").toLowerCase(), m.tags ? `(${m.tags})` : "" ].filter(Boolean).join(" ") ].filter(Boolean).join(" "))}${m.alignment ? ", " + esc(m.alignment.toLowerCase()) : ""}</p>\n <div class="sbr"></div>\n ${propLine("Armor Class", esc(m.ac || "?") + (m.acNote ? ` (${esc(m.acNote)})` : ""))}\n ${propLine("Hit Points", esc(m.hp || "?") + (hpf ? ` (${R(hpf.replace(/−/g, "-").replace(/\s/g, ""), "roll HP", hpf)})` : ""))}\n ${propLine("Speed", esc(speedTxt(m)))}\n ${propLine("Initiative", R("1d20" + sgn(md(m.stats.dex) + num(m.initBonus)).replace("−", "-"), "initiative", sgn(md(m.stats.dex) + num(m.initBonus))))}\n <div class="sbr"></div>\n <div class="sbab">${AB.map(([a, , s]) => `<div><b>${s}</b>${R("1d20" + sgn(md(m.stats[a])).replace("−", "-"), s + " check", `${num(m.stats[a])} (${sgn(md(m.stats[a]))})`)}</div>`).join("")}</div>\n <div class="sbr"></div>\n ${propLine("Saving Throws", saves)}${propLine("Skills", skills)}\n ${propLine("Damage Vulnerabilities", esc(dm(m.vuln, m.vulnX)))}${propLine("Damage Resistances", esc(dm(m.resist, m.resistX)))}${propLine("Damage Immunities", esc(dm(m.immune, m.immuneX)))}${propLine("Condition Immunities", esc(m.condImm.join(", ")))}\n ${propLine("Senses", esc(senses))}${propLine("Languages", esc(langs))}\n <p class="sbp sbcr"><span><b>Challenge</b> ${crTxt}</span><span><b>Proficiency Bonus</b> ${sgn(P)}</span></p>\n <div class="sbr"></div>\n ${entries(m, "traits")}\n ${sec("Actions", entries(m, "actions"))}${sec("Bonus Actions", entries(m, "bonus"))}${sec("Reactions", entries(m, "reactions"))}\n ${(m.legendary || []).length ? sec("Legendary Actions", `<p class="sbe">${esc(legIntro)}</p>` + entries(m, "legendary")) : ""}\n ${(m.mythic || []).length ? sec("Mythic Actions", `<p class="sbe">${esc(mythIntro)}</p>` + entries(m, "mythic")) : ""}\n ${(m.lair || []).length ? sec("Lair Actions", `<p class="sbe">${esc(lairIntro)}</p><ul class="sbl">${entries(m, "lair")}</ul>`) : ""}\n ${(m.regional || []).length ? sec("Regional Effects", `<ul class="sbl">${entries(m, "regional")}</ul>`) : ""}\n ${m.desc ? `<h4 class="sbh">Lore</h4><p class="sbe sbd">${(C.rich ? C.rich(m.desc) : esc(m.desc)).replace(/\n/g, "<br>")}</p>` : ""}\n ${envs ? `<p class="sbp sbenv"><b>Environment</b> ${esc(envs)}</p>` : ""}\n </div>`;
 }
 const F = (path, val, attrs) => `data-f="${path}" value="${esc(val == null ? "" : val)}" ${attrs || ""}`;
 function field(lbl, inner, cls) {
  return `<label class="mfl${cls ? " " + cls : ""}"><span>${lbl}</span>${inner}</label>`;
 }
 function sel(path, val, opts) {
  return `<select data-f="${path}">${opts.map(o => {
   const [v, l] = Array.isArray(o) ? o : [ o, o ];
   return `<option value="${esc(v)}"${String(val) === String(v) ? " selected" : ""}>${esc(l)}</option>`;
  }).join("")}</select>`;
 }
 function chips(path, arr, opts) {
  return `<div class="mchipset">${opts.map(o => `<button type="button" class="mochip${arr.includes(o) ? " on" : ""}" data-mtog="${path}" data-v="${o}">${o}</button>`).join("")}</div>`;
 }
 function editor(m) {
  const P = pb(m);
  const dc = a => 8 + P + md(m.stats[a]);
  let h = `<div class="med">\n <section><h4>Picture</h4><div class="mpic">${m.img ? `<img src="/_blob/${encodeURIComponent(m.img)}" alt="">` : `<span class="mnopic">No picture yet</span>`}<div class="morow"><button type="button" class="btn sm" data-mimg>${m.img ? "Replace picture" : "Upload picture"}</button>${m.img ? `<button type="button" class="btn ghost sm danger" data-mimgx>Remove</button>` : ""}</div></div></section>\n <section><h4>Basics</h4><div class="mogrid">\n  ${field("Name", `<input ${F("title", m.title)} placeholder="Name">`, "wide")}\n  ${field("Size", sel("size", m.size || "Medium", SIZES.map(s => s[0])))}\n  ${field("Type", `<input list="mtypes" ${F("type", m.type)}>`)}\n  ${field("Tags", `<input ${F("tags", m.tags)} placeholder="e.g. goblinoid">`)}\n  ${field("Alignment", `<input list="maligns" ${F("alignment", m.alignment)}>`)}\n  ${field("Challenge", sel("cr", m.cr || "1", CRS))}\n  ${field("CR in its lair", sel("crLair", m.crLair || "", [ [ "", "Same" ], ...CRS.map(c => [ c, c ]) ]))}\n  ${field("XP / Prof", `<span class="mderiv" data-d="crinfo">${(XP[m.cr] || 0).toLocaleString()} XP · PB ${sgn(P)}</span>`)}\n </div><label class="mck"><input type="checkbox" data-fc="proper" ${m.proper ? "checked" : ""}> It's a name, not a species (writes "Blade Sovereign can…" instead of "the blade sovereign can…")</label></section>\n\n <section><h4>Defense</h4><div class="mogrid">\n  ${field("Armor", sel("armor", m.armor || "manual", ARMOR.map(a => [ a[0], a[1] ])), "wide")}\n  ${field("Armor Class", `<input type="number" inputmode="numeric" ${F("ac", m.ac)} ${acCalc(m) ? "disabled" : ""}>`)}\n  ${acCalc(m) ? field("Extra AC bonus", `<input type="number" inputmode="numeric" ${F("acBonus", m.acBonus)} placeholder="0">`) : ""}\n  ${field("AC note", `<input ${F("acNote", m.acNote)} placeholder="natural armor" ${acCalc(m) || m.armor === "natural" ? "disabled" : ""}>`, "wide")}\n </div><label class="mck"><input type="checkbox" data-fc="shield" ${m.shield ? "checked" : ""}> Has a shield (+2)</label>\n <p class="mohint" data-d="achint">${acCalc(m) ? "AC works itself out from the armor and Dex. Pick \"Set it myself\" to type your own." : "Tip: pick an armor type above and the AC works itself out."}</p><div class="mogrid">\n  ${field("Hit dice (how many)", `<input type="number" inputmode="numeric" ${F("hd", m.hd)}>`)}\n  ${field("Hit Points", `<input type="number" inputmode="numeric" ${F("hp", m.hp)}>`)}\n  ${field("Formula", `<span class="mderiv" data-d="hpf">${esc(hpFormula(m) || "—")}</span><button type="button" class="btn ghost sm" data-mhp>Use average</button>`)}\n </div></section>\n\n <section><h4>Speed</h4><div class="mogrid">${SPEEDS.map(([k, l]) => field(l + " (ft)", `<input type="number" inputmode="numeric" step="5" ${F("speed." + k, m.speed[k])}>`)).join("")}</div>\n  <label class="mck"><input type="checkbox" data-fc="speed.hover" ${m.speed.hover ? "checked" : ""}> Hovers</label></section>\n\n <section><h4>Ability scores</h4><div class="mabil">${AB.map(([a, , s]) => `<label><span>${s}</span><input type="number" inputmode="numeric" ${F("stats." + a, m.stats[a])}><em data-d="mod.${a}">${sgn(md(m.stats[a]))}</em><button type="button" class="msv${m.saves[a] ? " on" : ""}" data-msave="${a}">Save <i data-d="save.${a}">${sgn(saveMod(m, a))}</i></button></label>`).join("")}</div>\n  <p class="mohint">Tap "Save" to make it proficient. Save DCs at this CR: <span data-d="dcs">${AB.map(([a, , s]) => `${s} ${dc(a)}`).join(" · ")}</span></p>\n  <div class="mogrid">${field("Initiative bonus (extra)", `<input type="number" inputmode="numeric" ${F("initBonus", m.initBonus)}>`)}${field("Prof. bonus override", `<input type="number" inputmode="numeric" ${F("pbOverride", m.pbOverride)} placeholder="auto">`)}</div></section>\n\n <section><h4>Skills</h4><p class="mohint">Tap once for proficient, twice for expertise.</p><div class="mskills">${SK.map(([k, l]) => {
   const p = num(m.skills[k]);
   return `<button type="button" class="msk p${p}" data-mskill="${k}">${l} <i data-d="skill.${k}">${sgn(skillMod(m, k))}</i></button>`;
  }).join("")}</div></section>\n\n <section><h4>Damage &amp; conditions</h4>\n  <span class="mlbl">Vulnerable to</span>${chips("vuln", m.vuln, DMG)}<input class="mox" ${F("vulnX", m.vulnX)} placeholder="Anything else…">\n  <span class="mlbl">Resistant to</span>${chips("resist", m.resist, DMG)}<input class="mox" ${F("resistX", m.resistX)} placeholder="e.g. bludgeoning, piercing, and slashing from nonmagical attacks">\n  <span class="mlbl">Immune to</span>${chips("immune", m.immune, DMG)}<input class="mox" ${F("immuneX", m.immuneX)} placeholder="Anything else…">\n  <span class="mlbl">Condition immunities</span>${chips("condImm", m.condImm, CONDS)}</section>\n\n <section><h4>Senses &amp; languages</h4><div class="mogrid">${SENSES.map(([k, l]) => field(l + " (ft)", `<input type="number" inputmode="numeric" step="5" ${F("senses." + k, m.senses[k])}>`)).join("")}\n  ${field("Passive Perception", `<input type="number" inputmode="numeric" ${F("passive", m.passive)} placeholder="auto: ${10 + (m.skills.perception ? skillMod(m, "perception") : md(m.stats.wis))}">`)}\n  ${field("Languages", `<input ${F("languages", m.languages)} placeholder="Common, Draconic">`, "wide")}\n  ${field("Telepathy (ft)", `<input type="number" inputmode="numeric" step="5" ${F("telepathy", m.telepathy)}>`)}</div>\n  <label class="mck"><input type="checkbox" data-fc="senses.blind" ${m.senses.blind ? "checked" : ""}> Blind beyond blindsight</label></section>`;
  const BOSS = [ "legendary", "mythic", "lair", "regional" ];
  const bossHas = BOSS.some(k => (m[k] || []).length);
  const bossOpen = S.boss != null ? S.boss : bossHas;
  LISTS.forEach(([k, t, hint]) => {
   if (k === "legendary") h += `<button type="button" class="mboss${bossOpen ? " on" : ""}" data-mboss>${bossOpen ? "▾" : "▸"} Boss options <small>Legendary, Mythic, Lair actions and Regional effects${bossHas ? "" : " · you only need these for big bosses"}</small></button>`;
   if (BOSS.includes(k) && !bossOpen) return;
   h += `<section${BOSS.includes(k) ? ' class="mbsec"' : ""}><h4>${t}</h4>${hint ? `<p class="mohint">${hint}</p>` : ""}`;
   if (k === "legendary") h += `<div class="mogrid">${field("Actions per round", `<input type="number" inputmode="numeric" ${F("legN", m.legN)}>`)}${field("In its lair (optional)", `<input type="number" inputmode="numeric" ${F("legNLair", m.legNLair)} placeholder="same">`)}${field("Custom intro (optional)", `<input ${F("legIntro", m.legIntro)} placeholder="Leave empty for the standard text">`, "wide")}</div>`;
   if (k === "mythic") h += `<div class="mogrid">${field("Name of the Mythic trait", `<input ${F("mythicTrait", m.mythicTrait)} placeholder="e.g. Second Wind of Blades">`, "wide")}${field("Custom intro (optional)", `<input ${F("mythicIntro", m.mythicIntro)} placeholder="Leave empty for the standard text">`, "wide")}</div><p class="mohint">Tip: add the Mythic trait itself under Traits, e.g. "Second Wind of Blades (Recharges after a Short or Long Rest). If he would drop to 0 HP, he instead regains 60 HP and his blades turn crimson."</p>`;
   if (k === "lair") h += field("Custom intro (optional)", `<input ${F("lairIntro", m.lairIntro)} placeholder="Leave empty for the standard text">`, "wide");
   h += (m[k] || []).map((e, i) => `<div class="ment"><div class="menth"><input ${F(k + "." + i + ".name", e.name)} placeholder="Name${k === "actions" ? " (e.g. Bite, or Fire Breath (Recharge 5–6))" : ""}">${k === "legendary" || k === "mythic" ? sel(k + "." + i + ".cost", e.cost || 1, [ [ 1, "1 action" ], [ 2, "2 actions" ], [ 3, "3 actions" ] ]) : ""}<button type="button" class="mib" data-mmv="${k}.${i}.-1" aria-label="Move up">↑</button><button type="button" class="mib" data-mmv="${k}.${i}.1" aria-label="Move down">↓</button><button type="button" class="mib danger" data-mrm="${k}.${i}" aria-label="Remove">✕</button></div>\n   <textarea rows="3" ${`data-f="${k}.${i}.desc"`} placeholder="What it does. Dice like 2d6 + 3 and +7 to hit become tap-to-roll.">${esc(e.desc || "")}</textarea>\n   ${k === "actions" || k === "bonus" || k === "reactions" || k === "legendary" || k === "mythic" ? S.ab === k + "." + i ? atkBuilder(m) : `<button type="button" class="btn ghost sm" data-mab="${k}.${i}">⚔ Attack builder</button>` : ""}</div>`).join("");
   h += `<button type="button" class="btn ghost sm" data-madd="${k}">+ Add ${t.replace(/s$/, "").replace("Actions", "Action").toLowerCase().replace(/ies$/, "y")}</button></section>`;
  });
  h += `<section><h4>Environment</h4><p class="mohint">Where you'd run into it.</p>${chips("env", m.env, ENVS)}<input class="mox" ${F("envX", m.envX)} placeholder="Anything else, e.g. haunted ruins"></section>\n <section><h4>Lore &amp; notes</h4><textarea rows="5" data-f="desc" placeholder="Where it lives, what it wants, tactics…">${esc(m.desc || "")}</textarea></section>\n <datalist id="mtypes">${TYPES.map(t => `<option value="${t}">`).join("")}</datalist><datalist id="maligns">${ALIGN.map(t => `<option value="${t}">`).join("")}</datalist></div>`;
  return h;
 }
 function atkBuilder(m) {
  const f = S.abf;
  const P = pb(m);
  const am = md(m.stats[f.ab]);
  return `<div class="mab"><div class="mogrid">\n  ${field("Kind", `<select data-abf="kind">${[ [ "mw", "Melee weapon" ], [ "rw", "Ranged weapon" ], [ "mrw", "Melee or ranged" ], [ "ms", "Melee spell" ], [ "rs", "Ranged spell" ] ].map(([v, l]) => `<option value="${v}"${f.kind === v ? " selected" : ""}>${l}</option>`).join("")}</select>`)}\n  ${field("Uses", `<select data-abf="ab">${AB.map(([a, , s]) => `<option value="${a}"${f.ab === a ? " selected" : ""}>${s} (${sgn(md(m.stats[a]))})</option>`).join("")}</select>`)}\n  ${field("Reach (ft)", `<input data-abf="reach" value="${esc(f.reach)}">`)}\n  ${field("Range", `<input data-abf="range" value="${esc(f.range)}" placeholder="80/320">`)}\n  ${field("Targets", `<input data-abf="target" value="${esc(f.target)}">`)}\n  ${field("Damage dice", `<input data-abf="dice" value="${esc(f.dice)}" placeholder="1d8">`)}\n  ${field("Damage type", `<input list="mdmg" data-abf="type" value="${esc(f.type)}">`)}\n  ${field("Extra dice", `<input data-abf="dice2" value="${esc(f.dice2)}" placeholder="2d6 (optional)">`)}\n  ${field("Extra type", `<input list="mdmg" data-abf="type2" value="${esc(f.type2)}" placeholder="fire">`)}\n </div><datalist id="mdmg">${DMG.map(t => `<option value="${t}">`).join("")}</datalist>\n <p class="mohint">To hit ${sgn(am + P)} (${f.ab.toUpperCase()} ${sgn(am)} + PB ${P}). This writes the attack text for you.</p>\n <div class="morow"><button type="button" class="btn sm" data-mabgo>Write it</button><button type="button" class="btn ghost sm" data-mabx>Cancel</button></div></div>`;
 }
 function avg(d) {
  const p = String(d || "").match(/(\d*)d(\d+)/);
  if (!p) return 0;
  const n = num(p[1] || 1), s = num(p[2]);
  return n * (s + 1) / 2;
 }
 function atkText(m) {
  const f = S.abf, P = pb(m), am = md(m.stats[f.ab]);
  const K = {
   mw: "Melee Weapon Attack",
   rw: "Ranged Weapon Attack",
   mrw: "Melee or Ranged Weapon Attack",
   ms: "Melee Spell Attack",
   rs: "Ranged Spell Attack"
  }[f.kind];
  const reach = `reach ${num(f.reach) || 5} ft.`, range = `range ${f.range || "80/320"} ft.`;
  const where = f.kind === "mw" || f.kind === "ms" ? reach : f.kind === "mrw" ? `${reach} or ${range}` : range;
  const dmg = (dice, mod, type) => {
   const a = Math.max(1, Math.floor(avg(dice) + mod));
   return `${a} (${dice}${mod ? ` ${mod > 0 ? "+" : "−"} ${Math.abs(mod)}` : ""}) ${type || "bludgeoning"} damage`;
  };
  return `${K}: ${sgn(am + P).replace("−", "-")} to hit, ${where}, ${f.target || "one target"}. Hit: ${dmg(f.dice || "1d6", am, f.type)}${f.dice2 ? ` plus ${dmg(f.dice2, 0, f.type2 || "fire")}` : ""}.`;
 }
 function draw() {
  if (!root || !S.w) return;
  const m = S.w, ed = canEdit();
  const sc = root.querySelector(".mon-body");
  const top = sc ? sc.scrollTop : 0;
  root.innerHTML = `<div class="mon-panel"><div class="mon-top"><button class="mib" data-mx aria-label="Close">✕</button><b>${esc(m.title || "Monster")}</b>\n  ${ed ? `<button class="mtg${m.secret ? "" : " on"}" data-mvis title="Players can see this">${m.secret ? "🔒 DM only" : "👁 Players can see"}</button><button class="btn sm${S.edit ? "" : " ghost"}" data-medit>${S.edit ? "Done" : "Edit"}</button>` : ""}</div>\n  <div class="mon-body">${S.edit && ed ? editor(m) : statblock(m)}\n  ${ed && !S.edit ? `<div class="morow mfoot"><button class="btn ghost sm" data-mcopy>Duplicate</button><button class="btn ghost sm danger" data-mdel>${S.del ? "Sure? Delete it" : "Delete"}</button></div>` : ""}</div></div>`;
  const nb = root.querySelector(".mon-body");
  if (nb) nb.scrollTop = top;
 }
 function upd() {
  const m = S.w, P = pb(m);
  const set = (k, v) => {
   const el = root.querySelector(`[data-d="${k}"]`);
   if (el) el.textContent = v;
  };
  if (acCalc(m)) {
   acApply(m);
   const a = root.querySelector('[data-f="ac"]');
   if (a && document.activeElement !== a) a.value = m.ac;
   const n = root.querySelector('[data-f="acNote"]');
   if (n) n.value = m.acNote || "";
  }
  set("crinfo", `${(XP[m.cr] || 0).toLocaleString()} XP · PB ${sgn(P)}`);
  set("hpf", hpFormula(m) || "—");
  AB.forEach(([a]) => {
   set("mod." + a, sgn(md(m.stats[a])));
   set("save." + a, sgn(saveMod(m, a)));
  });
  SK.forEach(([k]) => set("skill." + k, sgn(skillMod(m, k))));
  set("dcs", AB.map(([a, , s]) => `${s} ${8 + P + md(m.stats[a])}`).join(" · "));
  const t = root.querySelector(".mon-top b");
  if (t) t.textContent = m.title || "Monster";
 }
 function setPath(o, path, v) {
  const ks = path.split(".");
  let c = o;
  for (let i = 0; i < ks.length - 1; i++) {
   const k = ks[i];
   if (c[k] == null) c[k] = {};
   c = c[k];
  }
  c[ks[ks.length - 1]] = v;
 }
 function input(e) {
  const t = e.target;
  if (!S.w) return;
  if (t.dataset.abf != null) {
   S.abf[t.dataset.abf] = t.value;
   if (t.tagName === "SELECT") draw();
   return;
  }
  const p = t.dataset.f;
  if (!p) return;
  let v = t.value;
  if (t.type === "number") v = v === "" ? "" : num(v);
  setPath(S.w, p, v);
  upd();
  dirty();
 }
 function change(e) {
  const t = e.target;
  if (!S.w) return;
  if (t.dataset.fc) {
   setPath(S.w, t.dataset.fc, t.checked);
   if (t.dataset.fc === "shield") {
    acApply(S.w);
    draw();
   }
   dirty();
   return;
  }
  if (t.dataset.f === "armor") {
   acApply(S.w);
   draw();
   dirty();
   return;
  }
  if (t.tagName === "SELECT" && t.dataset.f) {
   if (t.dataset.f.endsWith(".cost")) setPath(S.w, t.dataset.f, num(t.value));
   upd();
   dirty();
  }
 }
 async function click(e) {
  const b = e.target.closest("button");
  if (!b) return;
  const d = b.dataset, m = S.w;
  if (d.mx !== undefined) {
   close();
   return;
  }
  if (d.mtpl !== undefined) {
   create(+d.mtpl);
   return;
  }
  if (d.mroll) {
   if (window.CodexDice) window.CodexDice.quick(d.mroll, d.ml || "", {
    who: m ? nm(m) : "Monster"
   }); else toast(d.mroll);
   return;
  }
  if (!m) return;
  if (d.medit !== undefined) {
   flush();
   S.edit = !S.edit;
   S.ab = null;
   S.del = false;
   draw();
   return;
  }
  if (d.mvis !== undefined) {
   m.secret = !m.secret;
   draw();
   flush();
   persist();
   toast(m.secret ? "Hidden from players" : "Players can see it now");
   return;
  }
  if (d.mcopy !== undefined) {
   await real();
   const n = JSON.parse(JSON.stringify(m));
   n.id = uid();
   n.title = (m.title || "Monster") + " (copy)";
   n.created = n.updated = Date.now();
   n.createdBy = C.state.me || null;
   await C.putItem(n);
   S.w = normalize(n);
   S.edit = true;
   draw();
   rr();
   return;
  }
  if (d.mdel !== undefined) {
   if (!S.del) {
    S.del = true;
    draw();
    return;
   }
   const it = C.byId(m.id);
   clearTimeout(S.saveT);
   S.saveT = null;
   if (it) await C.delItem(it);
   close();
   rr();
   toast("Monster deleted");
   return;
  }
  if (d.mimg !== undefined) {
   const a = window.claude && window.claude.use ? await window.claude.use("assets").catch(() => null) : null;
   if (!a) {
    toast("Uploads aren't available here");
    return;
   }
   const f = document.createElement("input");
   f.type = "file";
   f.accept = "image/*";
   f.onchange = async () => {
    const file = f.files[0];
    if (!file) return;
    if (!/^image\//.test(file.type)) {
     toast("That's not an image");
     return;
    }
    toast("Uploading…");
    try {
     const r = await a.upload(file);
     if (S.w && S.w.id === m.id) {
      m.img = r.id;
      draw();
      dirty();
     }
    } catch (err) {
     toast("Upload failed");
    }
   };
   f.click();
   return;
  }
  if (d.mimgx !== undefined) {
   delete m.img;
   draw();
   dirty();
   return;
  }
  if (d.mboss !== undefined) {
   const BOSS = [ "legendary", "mythic", "lair", "regional" ];
   const cur = S.boss != null ? S.boss : BOSS.some(k => (m[k] || []).length);
   S.boss = !cur;
   draw();
   return;
  }
  if (d.mhp !== undefined) {
   m.hp = hpAuto(m);
   draw();
   dirty();
   return;
  }
  if (d.msave) {
   m.saves[d.msave] = m.saves[d.msave] ? 0 : 1;
   draw();
   dirty();
   return;
  }
  if (d.mskill) {
   const p = num(m.skills[d.mskill]);
   m.skills[d.mskill] = (p + 1) % 3;
   if (!m.skills[d.mskill]) delete m.skills[d.mskill];
   draw();
   dirty();
   return;
  }
  if (d.mtog) {
   const arr = m[d.mtog] || (m[d.mtog] = []);
   const i = arr.indexOf(d.v);
   i >= 0 ? arr.splice(i, 1) : arr.push(d.v);
   b.classList.toggle("on");
   dirty();
   return;
  }
  if (d.madd) {
   m[d.madd].push({
    name: "",
    desc: ""
   });
   draw();
   dirty();
   const els = root.querySelectorAll(`[data-f^="${d.madd}."][data-f$=".name"]`);
   if (els.length) els[els.length - 1].focus();
   return;
  }
  if (d.mrm) {
   const [k, i] = d.mrm.split(".");
   m[k].splice(+i, 1);
   if (S.ab && S.ab.startsWith(k + ".")) S.ab = null;
   draw();
   dirty();
   return;
  }
  if (d.mmv) {
   const [k, i, dir] = d.mmv.split(".");
   const a = +i, z = a + +dir;
   if (z < 0 || z >= m[k].length) return;
   [m[k][a], m[k][z]] = [ m[k][z], m[k][a] ];
   S.ab = null;
   draw();
   dirty();
   return;
  }
  if (d.mab) {
   S.ab = d.mab;
   const best = md(m.stats.dex) > md(m.stats.str) ? "dex" : "str";
   S.abf = {
    kind: "mw",
    ab: best,
    reach: "5",
    range: "80/320",
    target: "one target",
    dice: "1d8",
    type: "slashing",
    dice2: "",
    type2: ""
   };
   draw();
   return;
  }
  if (d.mabx !== undefined) {
   S.ab = null;
   draw();
   return;
  }
  if (d.mabgo !== undefined) {
   const [k, i] = S.ab.split(".");
   const e2 = m[k][+i];
   e2.desc = atkText(m) + (e2.desc && !/Attack: /.test(e2.desc) ? " " + e2.desc : "");
   S.ab = null;
   draw();
   dirty();
   return;
  }
 }
 document.addEventListener("click", e => {
  const b = e.target.closest("[data-mon],[data-mnew]");
  if (!b) return;
  e.stopPropagation();
  e.preventDefault();
  if (b.dataset.mon) {
   open(b.dataset.mon);
   return;
  }
  pickTemplate();
 }, true);
 document.addEventListener("keydown", e => {
  if (e.key === "Escape" && root && !root.hidden) {
   e.stopPropagation();
   close();
  }
 }, true);
 const st = document.createElement("style");
 st.textContent = `\n.mongrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px}\n.moncard{position:relative;text-align:left;background:var(--card);border:1px solid var(--line);border-left:6px solid var(--mc);border-radius:12px;padding:12px 14px 11px;cursor:pointer;display:flex;flex-direction:column;gap:3px;box-shadow:0 2px 0 rgba(0,0,0,.12)}\n.moncard b{font-family:var(--display);font-size:17px;line-height:1.2;padding-right:52px}\n.moncard .mty{color:var(--muted);font-style:italic;font-size:14px}\n.moncard .mcr{position:absolute;top:10px;right:10px;background:var(--mc);color:#fff;font:700 12px var(--display);padding:3px 8px;border-radius:99px}\n.moncard .mst{display:flex;gap:6px;flex-wrap:wrap;margin-top:4px}.moncard .mst i{font-style:normal;font-size:13px;border:1px solid var(--line);border-radius:6px;padding:1px 6px}\n.moncard .mlock{position:absolute;bottom:9px;right:10px;font-size:13px;opacity:.7}\n.moncard.hasimg{padding-left:84px;min-height:92px}.moncard .mthumb{position:absolute;left:8px;top:8px;width:68px;height:calc(100% - 16px);max-height:90px;object-fit:cover;border-radius:8px;border:1px solid var(--line)}\n.mimg{margin:-4px 0 14px;border-radius:14px;overflow:hidden;border:1px solid var(--line);background:var(--parch2);display:flex;justify-content:center}.mimg img{max-width:100%;max-height:340px;object-fit:contain;display:block}\n.mpic{display:flex;flex-direction:column;align-items:flex-start;gap:4px}.mpic img{max-width:100%;max-height:200px;border-radius:10px;border:1px solid var(--line)}.mnopic{color:var(--muted);font-style:italic}\n.mboss{display:block;width:100%;text-align:left;border:1px dashed var(--line);background:var(--parch2);border-radius:12px;padding:10px 12px;margin-bottom:12px;cursor:pointer;font:700 15px var(--display);color:var(--wax)}.mboss small{display:block;font:400 13px var(--body);color:var(--muted);margin-top:2px}.mboss.on{border-style:solid}\n.mbsec{border-left:4px solid var(--wax)!important}\n.sbenv{margin-top:14px;font-size:15px}\n.mon-bg{position:fixed;inset:0;z-index:720;background:rgba(10,6,3,.55);display:flex;justify-content:center;align-items:stretch;animation:fadeIn .2s}\n.mon-bg[hidden]{display:none!important}\n.mon-panel{background:var(--card);color:var(--ink);width:100%;max-width:760px;display:flex;flex-direction:column;box-shadow:0 0 40px rgba(0,0,0,.4)}\n.mon-panel.tplp{max-width:420px;margin:auto;height:auto;border-radius:16px;padding:20px}\n.mtpl{display:flex;flex-direction:column;gap:10px}.mtpl p{margin:0 0 4px;color:var(--muted)}\n.mon-top{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--line);background:var(--parch2)}\n.mon-top b{flex:1;font-family:var(--display);font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.mon-body{flex:1;overflow-y:auto;padding:16px 16px calc(40px + env(safe-area-inset-bottom));-webkit-overflow-scrolling:touch}\n.mib{border:1px solid var(--line);background:var(--card);border-radius:8px;min-width:34px;height:34px;cursor:pointer;font-size:15px}\n.mib.danger,.btn.danger{color:var(--wax)}\n.mtg{border:1px solid var(--line);background:var(--card);border-radius:99px;padding:6px 10px;font-size:13px;cursor:pointer;white-space:nowrap}.mtg.on{background:var(--green);color:var(--onacc);border-color:transparent}\n.morow{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.mfoot{margin-top:22px;justify-content:center}\n.msb{font-size:16px;line-height:1.45;border-top:4px solid var(--mc);border-bottom:4px solid var(--mc);padding:8px 2px}\n.sbn{font-family:var(--display);color:var(--mc);font-size:26px;letter-spacing:.02em}\n.sbt{font-style:italic;margin:0 0 6px;color:var(--ink2,var(--muted))}\n.sbr{height:3px;background:linear-gradient(90deg,var(--mc),transparent);margin:8px 0;opacity:.8}\n.sbp{margin:3px 0;color:var(--ink)}.sbp b{color:var(--mc)}\n.sbcr{display:flex;justify-content:space-between;flex-wrap:wrap;gap:4px 14px}\n.sbab{display:grid;grid-template-columns:repeat(6,1fr);text-align:center;gap:2px}.sbab div{display:flex;flex-direction:column;align-items:center}.sbab b{color:var(--mc);font-family:var(--display);font-size:14px}\n.sbh{font-family:var(--display);color:var(--mc);font-size:19px;border-bottom:1px solid var(--mc);margin:16px 0 6px;font-weight:400;letter-spacing:.04em}\n.sbe{margin:6px 0}.sbd{white-space:normal}.sbl{margin:6px 0;padding-left:20px}.sbl li{margin:4px 0}\n.mroll{background:none;border:0;border-bottom:1.5px dotted currentColor;padding:0 1px;font:inherit;color:var(--mc);cursor:pointer;font-weight:700}\n.mroll:hover{background:color-mix(in srgb,var(--mc) 12%,transparent)}\n.med section{border:1px solid var(--line);border-radius:12px;padding:12px;margin-bottom:12px;background:var(--parch)}\n.med h4{font-family:var(--display);font-size:15px;margin:0 0 8px;color:var(--wax)}\n.mogrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px 10px}\n.mfl{display:flex;flex-direction:column;gap:3px;font-size:13px;color:var(--muted)}.mfl.wide{grid-column:span 2}\n.mfl input,.mfl select,.med textarea,.mox,.ment input,.ment select{border:1px solid var(--line);border-radius:8px;padding:7px 9px;background:var(--card);color:var(--ink);font-size:16px;min-width:0;width:100%}\n.med textarea{resize:vertical;font-family:var(--body)}\n.mderiv{font-size:15px;color:var(--ink);padding:6px 0;display:block}\n.mck{display:flex;gap:8px;align-items:flex-start;font-size:14px;margin-top:8px;color:var(--muted)}\n.mohint{font-size:13px;color:var(--muted);margin:6px 0}\n.mabil{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}\n.mabil label{display:flex;flex-direction:column;align-items:center;gap:3px;border:1px solid var(--line);border-radius:10px;padding:6px 4px;background:var(--card)}\n.mabil span{font:700 12px var(--display)}.mabil input{width:100%;text-align:center;border:1px solid var(--line);border-radius:6px;padding:4px 0;font-size:17px;background:var(--parch);color:var(--ink)}.mabil em{font-style:normal;font-weight:700}\n.msv{font-size:11px;border:1px solid var(--line);border-radius:6px;background:none;padding:2px 4px;cursor:pointer;width:100%}.msv i{font-style:normal}.msv.on{background:var(--green);color:var(--onacc);border-color:transparent}\n.mskills{display:flex;flex-wrap:wrap;gap:6px}\n.msk{border:1px solid var(--line);background:var(--card);border-radius:99px;padding:4px 10px;font-size:13px;cursor:pointer}.msk i{font-style:normal;opacity:.75}\n.msk.p1{background:var(--green);color:var(--onacc);border-color:transparent}.msk.p2{background:var(--gold);color:#fff;border-color:transparent}\n.mlbl{display:block;font-size:13px;color:var(--muted);margin:8px 0 4px}\n.mchipset{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:6px}\n.mochip{border:1px solid var(--line);background:var(--card);border-radius:99px;padding:3px 9px;font-size:13px;cursor:pointer}.mochip.on{background:var(--wax);color:#fff;border-color:transparent}\n.ment{border:1px solid var(--line);border-radius:10px;padding:8px;margin-bottom:8px;background:var(--card);display:flex;flex-direction:column;gap:6px}\n.menth{display:flex;gap:6px;align-items:center}.menth input{flex:1}.menth select{width:auto;flex:none}\n.mab{border:1px dashed var(--line);border-radius:10px;padding:10px;background:var(--parch)}\n@media (max-width:560px){.mabil{grid-template-columns:repeat(3,1fr)}.sbab{grid-template-columns:repeat(3,1fr);row-gap:8px}.mfl.wide{grid-column:1/-1}}\n`;
 document.head.appendChild(st);
 window.CodexMonsters = {
  list: list,
  section: section,
  open: open,
  create: create,
  close: close,
  sync: sync,
  card: card
 };
})();