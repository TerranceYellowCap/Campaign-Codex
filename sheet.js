(function() {
 "use strict";
 const C = window.Codex;
 if (!C) return;
 const esc = C.esc, uid = C.uid, toast = C.toast;
 const AB = [ [ "str", "Strength", "STR" ], [ "dex", "Dexterity", "DEX" ], [ "con", "Constitution", "CON" ], [ "int", "Intelligence", "INT" ], [ "wis", "Wisdom", "WIS" ], [ "cha", "Charisma", "CHA" ] ];
 const SK = [ [ "acrobatics", "Acrobatics", "dex" ], [ "animal", "Animal Handling", "wis" ], [ "arcana", "Arcana", "int" ], [ "athletics", "Athletics", "str" ], [ "deception", "Deception", "cha" ], [ "history", "History", "int" ], [ "insight", "Insight", "wis" ], [ "intimidation", "Intimidation", "cha" ], [ "investigation", "Investigation", "int" ], [ "medicine", "Medicine", "wis" ], [ "nature", "Nature", "int" ], [ "perception", "Perception", "wis" ], [ "performance", "Performance", "cha" ], [ "persuasion", "Persuasion", "cha" ], [ "religion", "Religion", "int" ], [ "sleight", "Sleight of Hand", "dex" ], [ "stealth", "Stealth", "dex" ], [ "survival", "Survival", "wis" ] ];
 const CLASSES = Object.keys(C.CLASS_COL);
 const ALIGN = [ "Lawful Good", "Neutral Good", "Chaotic Good", "Lawful Neutral", "True Neutral", "Chaotic Neutral", "Lawful Evil", "Neutral Evil", "Chaotic Evil" ];
 const CONDS = [ [ "blinded", "Blinded", "🙈" ], [ "charmed", "Charmed", "💖" ], [ "deafened", "Deafened", "🔇" ], [ "frightened", "Frightened", "😱" ], [ "grappled", "Grappled", "🤼" ], [ "incapacitated", "Incapacitated", "💫" ], [ "invisible", "Invisible", "👻" ], [ "paralyzed", "Paralyzed", "⚡" ], [ "petrified", "Petrified", "🗿" ], [ "poisoned", "Poisoned", "🤢" ], [ "prone", "Prone", "🛌" ], [ "restrained", "Restrained", "⛓️" ], [ "stunned", "Stunned", "😵" ], [ "unconscious", "Unconscious", "💤" ], [ "exhaustion", "Exhaustion", "😩" ], [ "concentrating", "Concentrating", "🎯" ], [ "blessed", "Blessed", "✨" ], [ "hasted", "Hasted", "💨" ], [ "burning", "Burning", "🔥" ], [ "hidden", "Hidden", "🫥" ] ];
 const TABS = [ [ "stats", "Stats" ], [ "actions", "Actions" ], [ "spells", "Spells" ], [ "gear", "Gear" ], [ "features", "Features" ], [ "story", "Story" ] ];
 const num = v => {
  const n = parseInt(v, 10);
  return isFinite(n) ? n : 0;
 };
 const md = s => Math.floor((num(s || 10) - 10) / 2);
 const sgn = n => (n >= 0 ? "+" : "−") + Math.abs(n);
 const pb = c => c.profOverride ? num(c.profOverride) : 2 + Math.floor((Math.max(1, num(c.level || 1)) - 1) / 4);
 function normalize(c) {
  c.stats = Object.assign({
   str: 10,
   dex: 10,
   con: 10,
   int: 10,
   wis: 10,
   cha: 10
  }, c.stats || {});
  c.saves = c.saves || {};
  c.skills = c.skills || {};
  c.attacks = c.attacks || [];
  c.spells = c.spells || [];
  c.items = c.items || [];
  c.features = c.features || [];
  c.conditions = c.conditions || [];
  c.coins = Object.assign({
   cp: 0,
   sp: 0,
   ep: 0,
   pp: 0
  }, c.coins || {});
  c.slots = c.slots || [];
  while (c.slots.length < 9) c.slots.push({
   max: 0,
   used: 0
  });
  if (!Array.isArray(c.items) || !c.items.length && c.gear) {
   c.items = String(c.gear || "").split(/\n|,/).map(x => x.trim()).filter(Boolean).map(n => ({
    id: uid(),
    name: n,
    qty: 1
   }));
  }
  return c;
 }
 const skillMod = (c, k) => {
  const s = SK.find(x => x[0] === k);
  const p = num(c.skills[k]);
  return md(c.stats[s[2]]) + (p === 2 ? pb(c) * 2 : p === 1 ? pb(c) : p === .5 ? Math.floor(pb(c) / 2) : 0) + num((c.skillBonus || {})[k]);
 };
 const saveMod = (c, a) => md(c.stats[a]) + (c.saves[a] ? pb(c) : 0);
 const spellAb = c => c.spellAbility || {
  Wizard: "int",
  Artificer: "int",
  Cleric: "wis",
  Druid: "wis",
  Ranger: "wis",
  Monk: "wis",
  Bard: "cha",
  Paladin: "cha",
  Sorcerer: "cha",
  Warlock: "cha"
 }[c.cls] || "int";
 const S = {
  w: null,
  isNew: false,
  edit: false,
  tab: "stats",
  adv: 0,
  saveT: null,
  imp: null
 };
 let root = null;
 const canEdit = () => S.isNew || C.canEditItem(C.byId(S.w.id));
 function open(id) {
  const c = C.byId(id);
  if (!c) return;
  S.w = normalize(JSON.parse(JSON.stringify(c)));
  S.isNew = false;
  S.edit = false;
  S.tab = S.tab || "stats";
  S.imp = null;
  show();
 }
 function create() {
  const camp = C.curCamp();
  S.w = normalize({
   id: uid(),
   kind: "character",
   title: "",
   race: "",
   cls: "Fighter",
   level: 1,
   hp: 10,
   maxHp: 10,
   ac: 12,
   speed: "30 ft",
   campaignIds: camp ? [ camp ] : [],
   createdBy: C.state.me || null,
   created: Date.now()
  });
  S.isNew = true;
  S.edit = true;
  S.tab = "stats";
  S.imp = null;
  show();
 }
 function show() {
  if (!root) {
   root = document.createElement("div");
   root.className = "cs-bg";
   document.body.appendChild(root);
   root.addEventListener("click", click);
   root.addEventListener("input", input);
   root.addEventListener("change", change);
   root.addEventListener("pointerdown", e => {
    if (e.target === root) close();
   });
  }
  root.hidden = false;
  document.documentElement.classList.add("cs-open");
  S.fresh = true;
  draw(true);
 }
 function close() {
  if (!root) return;
  flush();
  root.hidden = true;
  document.documentElement.classList.remove("cs-open");
  S.imp = null;
 }
 function flush() {
  if (S.saveT) {
   clearTimeout(S.saveT);
   S.saveT = null;
   persist();
  }
 }
 function persist() {
  if (S.isNew || !canEdit()) return;
  const o = JSON.parse(JSON.stringify(S.w));
  o.updated = Date.now();
  S.w.updated = o.updated;
  o.updatedBy = C.state.me || null;
  delete o.gear;
  C.quick(o);
  S.w.updated = o.updated;
 }
 function dirty() {
  if (S.isNew) return;
  clearTimeout(S.saveT);
  S.saveT = setTimeout(() => {
   S.saveT = null;
   persist();
  }, 500);
 }
 function sync() {
  if (!root || root.hidden || S.isNew || S.saveT) return;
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
 function rollD20(mod, label) {
  if (!window.CodexDice) {
   toast("d20 " + sgn(mod));
   return;
  }
  window.CodexDice.roll({
   dice: [ {
    s: 20,
    n: 1
   } ],
   mod: mod,
   adv: S.adv,
   label: label,
   who: S.w.title || "Someone"
  });
 }
 function rollExpr(expr, label) {
  if (!window.CodexDice) return;
  window.CodexDice.quick(expr, label, {
   who: S.w.title || "Someone"
  });
 }
 function draw(first) {
  const c = S.w, E = S.edit && canEdit(), cc = C.CLASS_COL[c.cls] || "#5b4a8a";
  const sc = root.querySelector(".cs-body");
  const keep = sc && !first ? sc.scrollTop : 0;
  const maxHp = num(c.maxHp) || 1, hp = Math.max(0, num(c.hp)), temp = num(c.tempHp);
  const portrait = c.portrait ? `<img src="/_blob/${encodeURIComponent(c.portrait)}" alt="">` : esc((c.title || "?").trim().charAt(0).toUpperCase());
  const sub = `<span class="lv">Lvl ${esc(c.level || 1)}</span>` + [ esc(c.race || ""), esc(c.multi || c.cls || ""), c.subclass && !c.multi ? esc(c.subclass) : "" ].filter(Boolean).map(x => `<span>${x}</span>`).join("");
  const VI = p => `<svg class="vi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const perc = 10 + skillMod(c, "perception");
  const tl = (root.querySelector(".cs-tabs") || {}).scrollLeft || 0, oldBar = root.querySelector(".hpbar i"), oldW = oldBar ? oldBar.style.width : null;
  const inner = `\n <div class="cs-head"><div class="cs-port">${portrait}</div><div class="cs-id">${E ? `<input class="cs-name" id="csName" value="${esc(c.title)}" placeholder="Character name">` : `<h2>${esc(c.title || "Unnamed")}</h2>`}<div class="cs-sub">${sub}</div></div>\n  <div class="cs-acts">${canEdit() ? `<button class="cs-ib${E ? " on" : ""}" data-cs="edit" aria-label="${E ? "Done editing" : "Edit"}">${E ? "Done" : "Edit"}</button>` : ""}<button class="cs-ib" data-cs="menu" aria-label="More">⋯</button><button class="cs-ib x" data-cs="close" aria-label="Close">×</button></div></div>\n ${S.menu ? `<div class="cs-menu">${canEdit() ? `<button data-cs="import">Import a sheet</button>` : ""}<button data-cs="export">Export to file</button>${canEdit() && !S.isNew ? `<button data-cs="del" class="danger">Delete character</button>` : ""}</div>` : ""}\n ${S.isNew && !S.imp ? `<div class="cs-imp-cta"><span>Got a sheet already?</span><button class="btn sm" data-cs="import">Import it</button></div>` : ""}\n ${S.imp ? impHtml() : `\n <div class="cs-vitals">\n  <div class="cs-v acv"><small>ARMOR CLASS</small><div class="acsh"><svg viewBox="0 0 40 46" aria-hidden="true"><path d="M20 2 37 8v14c0 11-7 19-17 22C10 41 3 33 3 22V8z"/></svg>${E ? `<input data-f="ac" type="number" inputmode="numeric" value="${esc(c.ac)}">` : `<b>${esc(c.ac || 10)}</b>`}</div></div>\n  <div class="cs-v hpv"><small>${VI('<path d="M12 21s-7-4.4-9.3-9A5.2 5.2 0 0 1 12 6a5.2 5.2 0 0 1 9.3 6c-2.3 4.6-9.3 9-9.3 9z"/>')}HIT POINTS</small><div class="hpn">${E ? `<input data-f="hp" type="number" inputmode="numeric" value="${esc(c.hp)}"> / <input data-f="maxHp" type="number" inputmode="numeric" value="${esc(c.maxHp)}">` : `<b>${hp}</b><span>/ ${maxHp}</span>${temp ? `<em>+${temp}</em>` : ""}`}</div>\n   <div class="hpbar"><i style="width:${Math.min(100, hp / maxHp * 100)}%;--hc:${hp / maxHp > .5 ? "#4f8a3a" : hp / maxHp > .25 ? "#c9902b" : "#b33a2a"}"></i></div>\n   ${canEdit() ? `<div class="hpbtns2"><button data-cs="hp" data-d="-5">−5</button><button data-cs="hp" data-d="-1">−1</button><button data-cs="hp" data-d="1">+1</button><button data-cs="hp" data-d="5">+5</button><button data-cs="temp" class="${S.tempOpen ? "on" : ""}" title="Temporary HP">Temp</button></div>${S.tempOpen ? `<label class="tmpin">Temp HP <input data-f="tempHp" type="number" inputmode="numeric" value="${esc(c.tempHp || 0)}"></label>` : ""}` : ""}</div>\n  <div class="cs-v">${VI('<path d="M13 4a2 2 0 1 0 0-.1M7 21l3-6 3 2v4M10 15l1-5 4 3 3 1M9 9l2-1"/>')}<small>SPEED</small>${E ? `<input data-f="speed" value="${esc(c.speed || "30 ft")}">` : `<b class="sm">${esc(c.speed || "30 ft")}</b>`}</div>\n  <button class="cs-v roll" data-roll="init">${VI('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>')}<small>INITIATIVE</small><b>${sgn(md(c.stats.dex) + num(c.initBonus))}</b></button>\n  <div class="cs-v">${VI('<circle cx="12" cy="9" r="6"/><path d="M8.5 14 7 22l5-3 5 3-1.5-8"/>')}<small>PROFICIENCY</small><b>${sgn(pb(c))}</b></div>\n  <div class="cs-v">${VI('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>')}<small>PASSIVE PERC.</small><b>${perc}</b></div>\n  <button class="cs-v insp${c.insp ? " on" : ""}" data-cs="insp" ${canEdit() ? "" : "disabled"}>${VI('<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>')}<small>INSPIRATION</small><b>${c.insp ? "★" : "☆"}</b></button>\n </div>\n <div class="cs-advbar"><span>Rolls</span><div class="seg sm">${[ [ -1, "Dis." ], [ 0, "Normal" ], [ 1, "Adv." ] ].map(([v, l]) => `<button type="button" class="${S.adv === v ? "on" : ""}" data-cs="adv" data-v="${v}">${l}</button>`).join("")}</div></div>\n <div class="cs-tabs">${TABS.map(([k, l]) => `<button class="${S.tab === k ? "on" : ""}" data-cs="tab" data-v="${k}">${l}</button>`).join("")}</div>\n <div class="cs-body">${{
   stats: tStats,
   actions: tActions,
   spells: tSpells,
   gear: tGear,
   features: tFeatures,
   story: tStory
  }[S.tab](c, E)}</div>`}\n ${S.isNew && !S.imp ? `<div class="cs-foot"><button class="btn ghost sm" data-cs="close">Cancel</button><button class="btn" data-cs="create">Create character</button></div>` : ""}\n `;
  let cs = root.querySelector(".cs");
  if (S.fresh || !cs) {
   S.fresh = false;
   root.innerHTML = `<div class="cs enter" role="dialog" aria-modal="true" aria-label="Character sheet" style="--cc:${cc}">${inner}</div>`;
  } else {
   cs.style.setProperty("--cc", cc);
   cs.innerHTML = inner;
   const t = root.querySelector(".cs-tabs");
   if (t) t.scrollLeft = tl;
   const nbar = root.querySelector(".hpbar i");
   if (nbar && oldW && oldW !== nbar.style.width) {
    const w = nbar.style.width;
    nbar.style.transition = "none";
    nbar.style.width = oldW;
    void nbar.offsetWidth;
    nbar.style.transition = "";
    nbar.style.width = w;
   }
  }
  const nb = root.querySelector(".cs-body");
  if (nb) nb.scrollTop = keep;
 }
 function tStats(c, E) {
  return `<div class="cs-stats"><div class="cs-abil">${AB.map(([k, n, s]) => `<div class="ab"><small>${s}</small>${E ? `<input data-stat="${k}" type="number" inputmode="numeric" value="${esc(c.stats[k])}">` : `<button class="abm" data-roll="ab" data-k="${k}" aria-label="${n} check">${sgn(md(c.stats[k]))}</button><span class="abs">${esc(c.stats[k])}</span>`}${E ? `<span class="abs">${sgn(md(c.stats[k]))}</span>` : ""}</div>`).join("")}</div>\n <div class="cs-cols"><div><h4>Saving throws</h4>${AB.map(([k, n]) => `<div class="srow">${E ? `<button class="pdot${c.saves[k] ? " p1" : ""}" data-cs="save" data-k="${k}" aria-label="Proficient in ${n} saves"></button>` : `<i class="pdot${c.saves[k] ? " p1" : ""}"></i>`}<button class="sname" data-roll="save" data-k="${k}">${n}</button><b>${sgn(saveMod(c, k))}</b></div>`).join("")}\n ${E ? `<label class="cs-mini">Proficiency bonus override<input data-f="profOverride" type="number" inputmode="numeric" placeholder="Auto (${2 + Math.floor((Math.max(1, num(c.level)) - 1) / 4)})" value="${esc(c.profOverride || "")}"></label><label class="cs-mini">Extra initiative bonus<input data-f="initBonus" type="number" inputmode="numeric" value="${esc(c.initBonus || "")}" placeholder="0"></label>` : ""}</div>\n <div><h4>Skills</h4>${SK.map(([k, n, a]) => {
   const p = num(c.skills[k]);
   return `<div class="srow">${E ? `<button class="pdot p${p === 2 ? 2 : p === 1 ? 1 : 0}" data-cs="skill" data-k="${k}" aria-label="${n} proficiency"></button>` : `<i class="pdot p${p === 2 ? 2 : p === 1 ? 1 : 0}"></i>`}<button class="sname" data-roll="skill" data-k="${k}">${n} <small>${a.toUpperCase()}</small></button><b>${sgn(skillMod(c, k))}</b></div>`;
  }).join("")}\n ${E ? `<p class="cs-note">Tap a dot: proficient, then expertise, then none.</p>` : ""}</div></div></div>`;
 }
 function tActions(c, E) {
  const ds = c.deathS || 0, df = c.deathF || 0;
  let h = `<h4>Attacks</h4>`;
  if (E) h += c.attacks.map((a, i) => `<div class="erow"><input data-arr="attacks" data-i="${i}" data-k="name" value="${esc(a.name)}" placeholder="Weapon or attack" class="grow"><input data-arr="attacks" data-i="${i}" data-k="bonus" value="${esc(a.bonus)}" placeholder="+5" class="w5"><input data-arr="attacks" data-i="${i}" data-k="dmg" value="${esc(a.dmg)}" placeholder="1d8+3" class="w7"><input data-arr="attacks" data-i="${i}" data-k="type" value="${esc(a.type || "")}" placeholder="slashing" class="w7"><button class="mini-x" data-cs="rm" data-arr="attacks" data-i="${i}" aria-label="Remove">×</button></div>`).join("") + `<button class="addline" data-cs="add" data-arr="attacks">+ Add attack</button>`; else h += c.attacks.length ? `<div class="atk-list">${c.attacks.map((a, i) => `<div class="atk"><b>${esc(a.name || "Attack")}</b><button class="chipb" data-roll="hit" data-i="${i}">${esc(a.bonus ? sgn(num(a.bonus)) : "+0")} to hit</button>${a.dmg ? `<button class="chipb dmg" data-roll="dmg" data-i="${i}">${esc(a.dmg)}${a.type ? ` <small>${esc(a.type)}</small>` : ""}</button>` : ""}</div>`).join("")}</div>` : `<p class="cs-note">No attacks yet. Tap Edit to add some.</p>`;
  h += `<h4>Conditions</h4><div class="conds">${CONDS.map(([k, l, e]) => `<button class="cond${c.conditions.includes(k) ? " on" : ""}" data-cs="cond" data-k="${k}" ${canEdit() ? "" : "disabled"}><span>${e}</span>${l}</button>`).join("")}</div>`;
  h += `<div class="cs-cols"><div><h4>Death saves</h4><div class="dsv"><span>Successes</span>${[ 1, 2, 3 ].map(n => `<button class="dpip ok${ds >= n ? " on" : ""}" data-cs="ds" data-v="${n}" aria-label="Success ${n}"></button>`).join("")}</div><div class="dsv"><span>Failures</span>${[ 1, 2, 3 ].map(n => `<button class="dpip bad${df >= n ? " on" : ""}" data-cs="df" data-v="${n}" aria-label="Failure ${n}"></button>`).join("")}</div><button class="btn ghost sm" data-roll="death">Roll death save</button></div>\n <div><h4>Hit dice</h4>${E ? `<input class="ln" data-f="hitDice" value="${esc(c.hitDice || "")}" placeholder="e.g. 5d10">` : `<p>${esc(c.hitDice || "—")}</p>`}${c.hitDice && !E ? `<button class="btn ghost sm" data-roll="hd">Roll a hit die</button>` : ""}</div></div>`;
  return h;
 }
 function tSpells(c, E) {
  const ab = spellAb(c), dc = 8 + pb(c) + md(c.stats[ab]), atk = pb(c) + md(c.stats[ab]);
  let h = `<div class="cs-spellhead">${E ? `<label>Casting ability <select data-f="spellAbility">${AB.map(([k, n]) => `<option value="${k}"${ab === k ? " selected" : ""}>${n}</option>`).join("")}</select></label>` : `<span>${AB.find(a => a[0] === ab)[1]}</span>`}<div class="cs-v"><small>SAVE DC</small><b>${dc}</b></div><button class="cs-v roll" data-roll="spellatk"><small>SPELL ATTACK</small><b>${sgn(atk)}</b></button></div>`;
  h += `<h4>Spell slots</h4><div class="slotgrid">${c.slots.map((s, i) => E || num(s.max) ? `<div class="slotl"><small>${i + 1}${[ "st", "nd", "rd" ][i] || "th"}</small>${E ? `<div class="stepper sm"><button data-cs="slotmax" data-i="${i}" data-d="-1">−</button><b>${num(s.max)}</b><button data-cs="slotmax" data-i="${i}" data-d="1">+</button></div>` : `<div class="pips">${Array.from({
   length: num(s.max)
  }, (_, p) => `<button class="pip${p < num(s.used) ? " used" : ""}" data-cs="slot" data-i="${i}" data-p="${p}" aria-label="Slot ${p + 1}"></button>`).join("")}</div>`}</div>` : "").join("") || `<p class="cs-note">No spell slots. Tap Edit to set them.</p>`}</div>\n ${!E && c.slots.some(s => num(s.used)) && canEdit() ? `<button class="btn ghost sm" data-cs="rest">Long rest (restore slots)</button>` : ""}`;
  const byL = {};
  c.spells.forEach((sp, i) => {
   const l = Math.max(0, Math.min(9, num(sp.level)));
   (byL[l] = byL[l] || []).push([ sp, i ]);
  });
  h += `<h4>Spells</h4>` + (Object.keys(byL).length ? Object.keys(byL).sort((a, b) => a - b).map(l => `<div class="splv"><span>${+l === 0 ? "Cantrips" : "Level " + l}</span>${byL[l].map(([sp, i]) => E ? `<div class="erow"><input data-arr="spells" data-i="${i}" data-k="name" value="${esc(sp.name)}" class="grow"><input data-arr="spells" data-i="${i}" data-k="level" type="number" inputmode="numeric" value="${esc(sp.level)}" class="w4"><button class="mini-x" data-cs="rm" data-arr="spells" data-i="${i}" aria-label="Remove">×</button></div>` : `<div class="spell${sp.prep === false ? " unprep" : ""}"><button class="pdot${sp.prep !== false ? " p1" : ""}" data-cs="prep" data-i="${i}" aria-label="Prepared" ${canEdit() ? "" : "disabled"}></button><span>${esc(sp.name)}</span>${sp.notes ? `<small>${esc(sp.notes)}</small>` : ""}${sp.dmg ? `<button class="chipb dmg" data-roll="spdmg" data-i="${i}">${esc(sp.dmg)}</button>` : ""}</div>`).join("")}</div>`).join("") : `<p class="cs-note">No spells yet.</p>`);
  if (E) h += `<div class="erow"><input id="spN" placeholder="Spell name" class="grow"><input id="spL" type="number" inputmode="numeric" placeholder="Lvl" class="w4"><input id="spD" placeholder="Damage (opt.)" class="w7"><button class="btn sm" data-cs="addspell">Add</button></div>`;
  return h;
 }
 function tGear(c, E) {
  const coins = [ [ "cp", "CP" ], [ "sp", "SP" ], [ "ep", "EP" ], [ "gold", "GP" ], [ "pp", "PP" ] ];
  let h = `<h4>Coins</h4><div class="coins">${coins.map(([k, l]) => `<label class="coin ${k}"><small>${l}</small><input type="number" inputmode="numeric" ${k === "gold" ? `data-f="gold"` : `data-coin="${k}"`} value="${esc(k === "gold" ? c.gold || 0 : c.coins[k] || 0)}" ${canEdit() ? "" : "disabled"}></label>`).join("")}</div>`;
  h += `<h4>Inventory</h4>` + (c.items.length ? `<div class="inv">${c.items.map((it, i) => E ? `<div class="erow"><input data-arr="items" data-i="${i}" data-k="qty" type="number" inputmode="numeric" value="${esc(it.qty || 1)}" class="w4"><input data-arr="items" data-i="${i}" data-k="name" value="${esc(it.name)}" class="grow"><button class="mini-x" data-cs="rm" data-arr="items" data-i="${i}" aria-label="Remove">×</button></div>` : `<div class="invr${it.eq ? " eq" : ""}"><b>${esc(it.qty || 1)}×</b><span>${esc(it.name)}</span>${it.eq ? `<small>equipped</small>` : ""}${canEdit() ? `<button class="qb" data-cs="qty" data-i="${i}" data-d="-1" aria-label="One less">−</button><button class="qb" data-cs="qty" data-i="${i}" data-d="1" aria-label="One more">+</button>` : ""}</div>`).join("")}</div>` : `<p class="cs-note">Nothing in the pack.</p>`);
  if (canEdit()) h += `<div class="erow"><input id="itN" placeholder="Add an item" class="grow"><button class="btn sm" data-cs="additem">Add</button></div>`;
  return h;
 }
 function tFeatures(c, E) {
  let h = `<h4>Features & traits</h4>` + (c.features.length ? c.features.map((f, i) => E ? `<div class="feat-e"><div class="erow"><input data-arr="features" data-i="${i}" data-k="name" value="${esc(f.name)}" class="grow"><button class="mini-x" data-cs="rm" data-arr="features" data-i="${i}" aria-label="Remove">×</button></div><textarea data-arr="features" data-i="${i}" data-k="text" rows="2">${esc(f.text || "")}</textarea></div>` : `<details class="feat"><summary>${esc(f.name)}${f.src ? ` <small>${esc(f.src)}</small>` : ""}</summary>${f.text ? `<p>${esc(f.text)}</p>` : ""}</details>`).join("") : `<p class="cs-note">No features yet.</p>`);
  if (E) h += `<button class="addline" data-cs="add" data-arr="features">+ Add feature</button>`;
  h += `<h4>Proficiencies</h4>${E ? `<textarea data-f="profs" rows="3" placeholder="Armour, weapons, tools">${esc(c.profs || "")}</textarea>` : `<p>${esc(c.profs || "—")}</p>`}<h4>Languages</h4>${E ? `<input class="ln" data-f="languages" value="${esc(c.languages || "")}">` : `<p>${esc(c.languages || "—")}</p>`}`;
  return h;
 }
 function tStory(c, E) {
  const f = (k, l, ta) => E ? `<label class="cs-f"><span>${l}</span>${ta ? `<textarea data-f="${k}" rows="3">${esc(c[k] || "")}</textarea>` : `<input class="ln" data-f="${k}" value="${esc(c[k] || "")}">`}</label>` : c[k] ? `<div class="cs-f"><span>${l}</span><p>${esc(c[k])}</p></div>` : "";
  let h = "";
  if (E) h += `<div class="cs-grid2"><label class="cs-f"><span>Race / species</span><input class="ln" data-f="race" value="${esc(c.race || "")}"></label><label class="cs-f"><span>Class</span><select data-f="cls">${CLASSES.map(k => `<option${c.cls === k ? " selected" : ""}>${k}</option>`).join("")}</select></label><label class="cs-f"><span>Subclass</span><input class="ln" data-f="subclass" value="${esc(c.subclass || "")}"></label><label class="cs-f"><span>Level</span><input class="ln" data-f="level" type="number" inputmode="numeric" value="${esc(c.level || 1)}"></label><label class="cs-f"><span>Background</span><input class="ln" data-f="background" value="${esc(c.background || "")}"></label><label class="cs-f"><span>Alignment</span><select data-f="alignment"><option value=""></option>${ALIGN.map(a => `<option${c.alignment === a ? " selected" : ""}>${a}</option>`).join("")}</select></label><label class="cs-f"><span>XP</span><input class="ln" data-f="xp" type="number" inputmode="numeric" value="${esc(c.xp || "")}"></label></div>`; else h += `<div class="cs-tags">${[ c.background, c.alignment, c.xp ? c.xp + " XP" : "" ].filter(Boolean).map(x => `<span class="chip">${esc(x)}</span>`).join("")}</div>`;
  h += f("personality", "Personality", 1) + f("ideals", "Ideals", 1) + f("bonds", "Bonds", 1) + f("flaws", "Flaws", 1) + f("appearance", "Appearance", 1) + f("backstory", "Backstory", 1) + f("notes", "Notes", 1);
  if (!E && !h.replace(/<div class="cs-tags"><\/div>/, "")) h += `<p class="cs-note">Nothing here yet. Tap Edit to write their story.</p>`;
  if (E && window.Codex) h += `<div class="cs-f"><span>Portrait</span><button class="btn ghost sm" data-cs="portrait">${c.portrait ? "Change picture" : "Upload picture"}</button></div>`;
  return h;
 }
 function impHtml() {
  const m = S.imp.mode;
  const head = `<div class="imp-tabs">${[ [ "ddb", "D&D Beyond" ], [ "pic", "Photos / screenshots" ], [ "text", "Paste text" ], [ "file", "Codex file" ] ].map(([k, l]) => `<button class="${m === k ? "on" : ""}" data-cs="impmode" data-v="${k}">${l}</button>`).join("")}</div>`;
  let b = "";
  if (m === "ddb") b = `<ol class="imp-steps"><li>On D&D Beyond, open your character, go to <b>Manage → Character Settings</b> and set <b>Character Privacy</b> to <b>Public</b>.</li><li>Paste your character's link here (it looks like dndbeyond.com/characters/12345678).</li></ol><input class="ln" id="impUrl" placeholder="https://www.dndbeyond.com/characters/…" value="${esc(S.imp.url || "")}"><div class="imp-go"><button class="btn" data-cs="ddbgo">Get my character</button></div>\n  ${S.imp.json ? `<div class="imp-fallback"><p>Your browser blocked the direct download, so do this instead: open the link below, select everything on the page, copy it, and paste it in the box.</p><div class="imp-link"><code>${esc(S.imp.json)}</code><button class="btn ghost sm" data-cs="copyjson">Copy link</button></div><textarea id="impPaste" rows="5" placeholder="Paste the page here"></textarea><div class="imp-go"><button class="btn" data-cs="ddbpaste">Import</button></div></div>` : ""}`;
  if (m === "pic") b = `<p class="cs-note" style="font-style:normal">Upload photos or screenshots of any character sheet (paper, PDF, D&D Beyond, whatever). It reads them and fills everything in.</p><input type="file" id="impPics" accept="image/*" multiple><div class="imp-thumbs">${(S.imp.pics || []).map((p, i) => `<span><img src="${esc(p.url)}" alt=""><button data-cs="rmpic" data-i="${i}" aria-label="Remove">×</button></span>`).join("")}</div><div class="imp-go"><button class="btn" data-cs="picgo" ${(S.imp.pics || []).length ? "" : "disabled"}>Read my sheet</button></div>`;
  if (m === "text") b = `<p class="cs-note" style="font-style:normal">Copy the text from a PDF sheet, a website or your notes and paste it below. It gets sorted into the right boxes.</p><textarea id="impText" rows="10" placeholder="Paste your character sheet text">${esc(S.imp.text || "")}</textarea><div class="imp-go"><button class="btn" data-cs="textgo">Import</button></div>`;
  if (m === "file") b = `<p class="cs-note" style="font-style:normal">Pick a character file you exported from Campaign Codex.</p><input type="file" id="impFile" accept=".json,application/json">`;
  return `<div class="cs-imp"><div class="imp-top"><h3>Import a sheet</h3><button class="btn ghost sm" data-cs="impclose">Back</button></div>${head}${b}${S.imp.busy ? `<div class="imp-busy"><i></i>${esc(S.imp.busy)}</div>` : ""}${S.imp.err ? `<p class="imp-err">${esc(S.imp.err)}</p>` : ""}</div>`;
 }
 function applyImport(data, src) {
  const keep = {
   id: S.w.id,
   kind: "character",
   campaignIds: S.w.campaignIds,
   createdBy: S.w.createdBy,
   created: S.w.created,
   portrait: S.w.portrait
  };
  const n = normalize(Object.assign({}, data, keep));
  if (!n.title) n.title = S.w.title || "Imported hero";
  if (!CLASSES.includes(n.cls)) {
   const f = CLASSES.find(k => String(n.cls || "").toLowerCase().includes(k.toLowerCase()));
   n.cls = f || "Fighter";
  }
  n.hp = Math.min(num(n.hp) || num(n.maxHp), num(n.maxHp) || num(n.hp)) || 10;
  n.maxHp = num(n.maxHp) || n.hp;
  S.w = n;
  S.imp = null;
  S.edit = true;
  S.tab = "stats";
  draw(true);
  if (!S.isNew) dirty();
  toast(`Imported from ${src}. Give it a once-over`);
 }
 const DDB_AB = [ "strength", "dexterity", "constitution", "intelligence", "wisdom", "charisma" ];
 const SKMAP = {
  acrobatics: "acrobatics",
  "animal-handling": "animal",
  arcana: "arcana",
  athletics: "athletics",
  deception: "deception",
  history: "history",
  insight: "insight",
  intimidation: "intimidation",
  investigation: "investigation",
  medicine: "medicine",
  nature: "nature",
  perception: "perception",
  performance: "performance",
  persuasion: "persuasion",
  religion: "religion",
  "sleight-of-hand": "sleight",
  stealth: "stealth",
  survival: "survival"
 };
 const FULL = [ "Bard", "Cleric", "Druid", "Sorcerer", "Wizard" ], HALF = [ "Paladin", "Ranger" ];
 const SLOTT = {
  1: [ 2 ],
  2: [ 3 ],
  3: [ 4, 2 ],
  4: [ 4, 3 ],
  5: [ 4, 3, 2 ],
  6: [ 4, 3, 3 ],
  7: [ 4, 3, 3, 1 ],
  8: [ 4, 3, 3, 2 ],
  9: [ 4, 3, 3, 3, 1 ],
  10: [ 4, 3, 3, 3, 2 ],
  11: [ 4, 3, 3, 3, 2, 1 ],
  12: [ 4, 3, 3, 3, 2, 1 ],
  13: [ 4, 3, 3, 3, 2, 1, 1 ],
  14: [ 4, 3, 3, 3, 2, 1, 1 ],
  15: [ 4, 3, 3, 3, 2, 1, 1, 1 ],
  16: [ 4, 3, 3, 3, 2, 1, 1, 1 ],
  17: [ 4, 3, 3, 3, 2, 1, 1, 1, 1 ],
  18: [ 4, 3, 3, 3, 3, 1, 1, 1, 1 ],
  19: [ 4, 3, 3, 3, 3, 2, 1, 1, 1 ],
  20: [ 4, 3, 3, 3, 3, 2, 2, 1, 1 ]
 };
 const strip = h => {
  try {
   const d = (new DOMParser).parseFromString(String(h || ""), "text/html");
   return (d.body.textContent || "").replace(/\s+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  } catch (e) {
   return String(h || "").replace(/<[^>]+>/g, "");
  }
 };
 function fromDDB(j) {
  const d = j && j.data ? j.data : j;
  if (!d || !d.stats || !d.classes) throw new Error("That doesn't look like a D&D Beyond character.");
  const mods = [].concat(...Object.entries(d.modifiers || {}).filter(([k]) => k !== "item").map(([, v]) => v || []));
  const eqItemMods = (d.modifiers && d.modifiers.item || []).filter(m => {
   const it = (d.inventory || []).find(i => i.definition && i.definition.grantedModifiers && i.definition.grantedModifiers.some(g => g.id === m.id));
   return !it || it.equipped;
  });
  const all = mods.concat(eqItemMods);
  const stats = {};
  DDB_AB.forEach((n, i) => {
   const id = i + 1;
   const base = ((d.stats || []).find(s => s.id === id) || {}).value || 10;
   const bonus = ((d.bonusStats || []).find(s => s.id === id) || {}).value || 0;
   const ov = ((d.overrideStats || []).find(s => s.id === id) || {}).value;
   const m = all.filter(x => x.type === "bonus" && x.subType === n + "-score").reduce((a, x) => a + (x.value || 0), 0);
   const set = all.filter(x => x.type === "set" && x.subType === n + "-score").reduce((a, x) => Math.max(a, x.value || 0), 0);
   let v = ov || base + bonus + m;
   if (set > v) v = set;
   stats[AB[i][0]] = v;
  });
  const classes = (d.classes || []).slice().sort((a, b) => (b.isStartingClass ? 1 : 0) - (a.isStartingClass ? 1 : 0));
  const level = classes.reduce((a, c) => a + (c.level || 0), 0) || 1;
  const cls = classes[0] && classes[0].definition && classes[0].definition.name || "Fighter";
  const subclass = classes[0] && classes[0].subclassDefinition ? classes[0].subclassDefinition.name : "";
  const multi = classes.length > 1 ? classes.map(c => `${c.definition.name} ${c.level}`).join(" / ") : "";
  const conM = Math.floor((stats.con - 10) / 2);
  const perLvl = all.filter(x => x.type === "bonus" && x.subType === "hit-points-per-level").reduce((a, x) => a + (x.value || 0), 0);
  const maxHp = d.overrideHitPoints || (d.baseHitPoints || 0) + (d.bonusHitPoints || 0) + conM * level + perLvl * level;
  const hp = Math.max(0, maxHp - (d.removedHitPoints || 0));
  const saves = {}, skills = {};
  all.forEach(m => {
   if (m.type === "proficiency" && /-saving-throws$/.test(m.subType || "")) {
    const n = m.subType.replace("-saving-throws", "");
    const i = DDB_AB.indexOf(n);
    if (i >= 0) saves[AB[i][0]] = true;
   }
   if ((m.type === "proficiency" || m.type === "expertise") && SKMAP[m.subType]) {
    const k = SKMAP[m.subType];
    skills[k] = Math.max(num(skills[k]), m.type === "expertise" ? 2 : 1);
   }
  });
  const profs = [ ...new Set(all.filter(m => m.type === "proficiency" && !SKMAP[m.subType] && !/-saving-throws$/.test(m.subType || "")).map(m => m.friendlySubtypeName).filter(Boolean)) ].join(", ");
  const languages = [ ...new Set(all.filter(m => m.type === "language").map(m => m.friendlySubtypeName).filter(Boolean)) ].join(", ");
  const dm = Math.floor((stats.dex - 10) / 2);
  const inv = (d.inventory || []).filter(i => i.definition);
  const armor = inv.find(i => i.equipped && i.definition.armorTypeId >= 1 && i.definition.armorTypeId <= 3);
  const shield = inv.find(i => i.equipped && i.definition.armorTypeId === 4);
  let ac = armor ? (armor.definition.armorClass || 10) + (armor.definition.armorTypeId === 1 ? dm : armor.definition.armorTypeId === 2 ? Math.min(2, dm) : 0) : 10 + dm;
  if (!armor) {
   const ua = all.filter(m => m.subType === "unarmored-armor-class" && m.statId);
   ua.forEach(m => {
    ac += Math.floor((stats[AB[m.statId - 1][0]] - 10) / 2);
   });
  }
  if (shield) ac += shield.definition.armorClass || 2;
  ac += all.filter(m => m.type === "bonus" && m.subType === "armor-class").reduce((a, m) => a + (m.value || 0), 0);
  const walk = (d.race && d.race.weightSpeeds && d.race.weightSpeeds.normal || {}).walk || 30;
  const spB = all.filter(m => m.type === "bonus" && /^speed$|unarmored-movement/.test(m.subType || "")).reduce((a, m) => a + (m.value || 0), 0);
  const prof = 2 + Math.floor((level - 1) / 4);
  const attacks = inv.filter(i => i.equipped && i.definition.filterType === "Weapon").map(i => {
   const df = i.definition;
   const fin = (df.properties || []).some(p => p.name === "Finesse");
   const rng = df.attackType === 2;
   const sm = Math.floor((stats.str - 10) / 2);
   const ab = rng ? dm : fin ? Math.max(sm, dm) : sm;
   const dice = df.damage && df.damage.diceString || "1";
   return {
    id: uid(),
    name: df.name,
    bonus: sgn(prof + ab).replace("−", "-"),
    dmg: dice + (ab ? (ab > 0 ? "+" : "") + ab : ""),
    type: (df.damageType || "").toLowerCase()
   };
  });
  const items = inv.map(i => ({
   id: uid(),
   name: i.definition.name,
   qty: i.quantity || 1,
   eq: !!i.equipped
  }));
  const spells = [];
  const seen = new Set;
  const addSp = (s, prep) => {
   if (!s || !s.definition) return;
   const k = s.definition.name + "|" + s.definition.level;
   if (seen.has(k)) return;
   seen.add(k);
   spells.push({
    id: uid(),
    name: s.definition.name,
    level: s.definition.level || 0,
    prep: prep
   });
  };
  (d.classSpells || []).forEach(cs => (cs.spells || []).forEach(s => addSp(s, s.definition && s.definition.level === 0 ? true : !!(s.prepared || s.alwaysPrepared || s.countsAsKnownSpell))));
  Object.values(d.spells || {}).forEach(arr => (arr || []).forEach(s => addSp(s, true)));
  let cl = 0, warlock = 0;
  classes.forEach(c => {
   const n = c.definition.name;
   const sub = c.subclassDefinition && c.subclassDefinition.name || "";
   if (FULL.includes(n)) cl += c.level; else if (HALF.includes(n)) cl += classes.length === 1 ? Math.ceil(c.level / 2) : Math.floor(c.level / 2); else if (n === "Artificer") cl += Math.ceil(c.level / 2); else if (/Eldritch Knight|Arcane Trickster/.test(sub)) cl += Math.floor(c.level / 3); else if (n === "Warlock") warlock = c.level;
  });
  const sl = (SLOTT[Math.min(20, cl)] || []).slice();
  if (warlock) {
   const pl = warlock < 3 ? 1 : warlock < 5 ? 2 : warlock < 7 ? 3 : warlock < 9 ? 4 : 5;
   const pn = warlock < 2 ? 1 : warlock < 11 ? 2 : warlock < 17 ? 3 : 4;
   while (sl.length < pl) sl.push(0);
   sl[pl - 1] += pn;
  }
  const used = d.spellSlots || [];
  const slots = Array.from({
   length: 9
  }, (_, i) => ({
   max: sl[i] || 0,
   used: Math.min(sl[i] || 0, (used.find(u => u.level === i + 1) || {}).used || 0)
  }));
  const castId = (classes.find(c => c.definition && c.definition.spellCastingAbilityId) || {
   definition: {}
  }).definition.spellCastingAbilityId;
  const features = [];
  const fseen = new Set;
  const addF = (df, src) => {
   if (!df || !df.name || fseen.has(df.name)) return;
   if (/^(Ability Score Increase|Hit Points|Proficiencies|Equipment|Subclass|Speed|Size|Languages|Age|Alignment|Creature Type)$/i.test(df.name)) return;
   fseen.add(df.name);
   features.push({
    id: uid(),
    name: df.name,
    text: strip(df.description || df.snippet).slice(0, 900),
    src: src
   });
  };
  classes.forEach(c => {
   (c.classFeatures || []).forEach(f => {
    if (f.definition && (f.definition.requiredLevel || 1) <= c.level) addF(f.definition, c.definition.name);
   });
   (c.subclassDefinition && c.subclassDefinition.classFeatures || []).forEach(f => {
    if ((f.requiredLevel || 1) <= c.level) addF(f, c.subclassDefinition.name);
   });
  });
  (d.race && d.race.racialTraits || []).forEach(t => addF(t.definition, d.race.fullName || d.race.baseName));
  (d.feats || []).forEach(f => addF(f.definition, "Feat"));
  const t = d.traits || {}, nt = d.notes || {};
  const cur = d.currencies || {};
  return {
   title: d.name || "",
   race: d.race && (d.race.fullName || d.race.baseName) || "",
   cls: cls,
   subclass: subclass,
   multi: multi,
   level: level,
   stats: stats,
   saves: saves,
   skills: skills,
   hp: hp,
   maxHp: maxHp,
   tempHp: d.temporaryHitPoints || 0,
   ac: ac,
   speed: walk + spB + " ft",
   background: d.background && d.background.definition && d.background.definition.name || "",
   alignment: ALIGN[(d.alignmentId || 0) - 1] || "",
   xp: d.currentXp || "",
   insp: !!d.inspiration,
   hitDice: classes.map(c => `${c.level}d${c.definition && c.definition.hitDice || 8}`).join(" + "),
   deathS: (d.deathSaves || {}).successCount || 0,
   deathF: (d.deathSaves || {}).failCount || 0,
   attacks: attacks,
   items: items,
   coins: {
    cp: cur.cp || 0,
    sp: cur.sp || 0,
    ep: cur.ep || 0,
    pp: cur.pp || 0
   },
   gold: cur.gp || 0,
   spells: spells,
   slots: slots,
   spellAbility: castId ? AB[castId - 1][0] : "",
   features: features,
   profs: profs,
   languages: languages,
   personality: t.personalityTraits || "",
   ideals: t.ideals || "",
   bonds: t.bonds || "",
   flaws: t.flaws || "",
   appearance: t.appearance || "",
   backstory: strip(nt.backstory || ""),
   notes: [ nt.allies, nt.organizations, nt.otherNotes ].filter(Boolean).map(strip).join("\n\n")
  };
 }
 const SCHEMA = `Return ONLY a JSON object (no prose) with these keys, leaving out anything you can't find:\n{"title":string name,"race":string,"cls":one of ${JSON.stringify(CLASSES)},"subclass":string,"multi":string like "Fighter 3 / Rogue 2" only if multiclassed,"level":total level number,\n"stats":{"str":n,"dex":n,"con":n,"int":n,"wis":n,"cha":n} (ability SCORES not modifiers),"saves":{"str":true,...} only proficient ones,\n"skills":{key:1 for proficient or 2 for expertise} keys from ${JSON.stringify(SK.map(s => s[0]))} (animal = Animal Handling, sleight = Sleight of Hand),\n"hp":current,"maxHp":n,"tempHp":n,"ac":n,"speed":"30 ft","hitDice":"5d10","background":string,"alignment":string,"xp":n,"insp":bool,\n"attacks":[{"name":s,"bonus":"+5","dmg":"1d8+3","type":"slashing"}],"spellAbility":"int"|"wis"|"cha"|...,"slots":[{"max":n,"used":n}] index 0 = 1st level,\n"spells":[{"name":s,"level":0-9,"prep":bool,"dmg":"8d6" optional}],"items":[{"name":s,"qty":n,"eq":bool}],"coins":{"cp":n,"sp":n,"ep":n,"pp":n},"gold":gp number,\n"features":[{"name":s,"text":short summary,"src":where it comes from}],"profs":string,"languages":string,"personality":s,"ideals":s,"bonds":s,"flaws":s,"appearance":s,"backstory":s,"notes":s}`;
 async function viaReader(content, images) {
  const sample = window.claude && window.claude.use ? await window.claude.use("sample") : null;
  if (!sample) throw new Error("Reading sheets with Claude isn't available here.");
  const prompt = `You convert a Dungeons & Dragons 5e character sheet into structured data.\n${SCHEMA}\n\nUse numbers for numbers. Read carefully; don't invent things that aren't on the sheet.\n\n${content ? "SHEET:\n" + content.slice(0, 6e4) : "The sheet is in the attached images."}`;
  const opts = {
   modelTier: "default",
   cache: false
  };
  if (images && images.length) opts.images = images;
  let v;
  if (sample.json) {
   v = await sample.json(prompt, opts);
  } else {
   const r = await sample(prompt, opts);
   v = JSON.parse((r.text.match(/\{[\s\S]*\}/) || [ "{}" ])[0]);
  }
  if (!v || typeof v !== "object") throw new Error("Couldn't read that sheet.");
  [ "attacks", "spells", "items", "features" ].forEach(k => {
   if (Array.isArray(v[k])) v[k] = v[k].slice(0, 200).map(x => Object.assign({
    id: uid()
   }, x));
  });
  if (Array.isArray(v.slots)) {
   v.slots = v.slots.slice(0, 9).map(s => ({
    max: num(s && s.max),
    used: num(s && s.used)
   }));
  }
  return v;
 }
 function clean(v) {
  const o = {};
  const str = (x, n) => x == null ? "" : String(x).slice(0, n || 200);
  [ "title", "race", "cls", "subclass", "multi", "speed", "hitDice", "background", "alignment", "spellAbility" ].forEach(k => {
   if (v[k] != null) o[k] = str(v[k], 120);
  });
  [ "profs", "languages", "personality", "ideals", "bonds", "flaws", "appearance", "backstory", "notes" ].forEach(k => {
   if (v[k] != null) o[k] = str(v[k], 6e3);
  });
  [ "level", "hp", "maxHp", "tempHp", "ac", "xp", "gold", "deathS", "deathF" ].forEach(k => {
   if (v[k] != null && v[k] !== "") o[k] = num(v[k]);
  });
  o.insp = !!v.insp;
  o.stats = {};
  AB.forEach(([k]) => {
   o.stats[k] = Math.max(1, Math.min(30, num((v.stats || {})[k]) || 10));
  });
  o.saves = {};
  AB.forEach(([k]) => {
   if ((v.saves || {})[k]) o.saves[k] = true;
  });
  o.skills = {};
  SK.forEach(([k]) => {
   const p = num((v.skills || {})[k]);
   if (p) o.skills[k] = p >= 2 ? 2 : 1;
  });
  o.attacks = (v.attacks || []).slice(0, 60).map(a => ({
   id: uid(),
   name: str(a.name, 80),
   bonus: str(a.bonus, 8),
   dmg: str(a.dmg, 40),
   type: str(a.type, 30)
  }));
  o.spells = (v.spells || []).slice(0, 300).map(s => ({
   id: uid(),
   name: str(s.name, 80),
   level: Math.max(0, Math.min(9, num(s.level))),
   prep: s.prep !== false,
   dmg: str(s.dmg, 30),
   notes: str(s.notes, 120)
  }));
  o.items = (v.items || []).slice(0, 300).map(i => ({
   id: uid(),
   name: str(i.name, 100),
   qty: Math.max(1, num(i.qty) || 1),
   eq: !!i.eq
  }));
  o.features = (v.features || []).slice(0, 150).map(f => ({
   id: uid(),
   name: str(f.name, 100),
   text: str(f.text, 1500),
   src: str(f.src, 60)
  }));
  o.slots = Array.from({
   length: 9
  }, (_, i) => {
   const s = (v.slots || [])[i] || {};
   const mx = Math.max(0, Math.min(9, num(s.max)));
   return {
    max: mx,
    used: Math.max(0, Math.min(mx, num(s.used)))
   };
  });
  const cn = v.coins || {};
  o.coins = {
   cp: num(cn.cp),
   sp: num(cn.sp),
   ep: num(cn.ep),
   pp: num(cn.pp)
  };
  return o;
 }
 function setF(k, v) {
  const c = S.w;
  if ([ "level", "hp", "maxHp", "ac", "xp", "gold", "tempHp", "initBonus", "profOverride" ].includes(k)) c[k] = v === "" ? "" : num(v); else c[k] = v;
 }
 function input(e) {
  const t = e.target;
  const c = S.w;
  if (!c) return;
  if (t.id === "csName") {
   c.title = t.value;
   dirty();
   return;
  }
  if (t.dataset.f) {
   setF(t.dataset.f, t.value);
   dirty();
   if (t.dataset.f === "cls" || t.dataset.f === "spellAbility") draw();
   return;
  }
  if (t.dataset.stat) {
   c.stats[t.dataset.stat] = num(t.value);
   const sp = t.parentElement.querySelectorAll(".abs")[0];
   if (sp) sp.textContent = sgn(md(t.value));
   dirty();
   return;
  }
  if (t.dataset.coin) {
   c.coins[t.dataset.coin] = num(t.value);
   dirty();
   return;
  }
  if (t.dataset.arr) {
   const it = c[t.dataset.arr][+t.dataset.i];
   if (it) {
    it[t.dataset.k] = t.dataset.k === "qty" || t.dataset.k === "level" ? num(t.value) : t.value;
    dirty();
   }
   return;
  }
  if (t.id === "impUrl" && S.imp) S.imp.url = t.value;
  if (t.id === "impText" && S.imp) S.imp.text = t.value;
 }
 async function change(e) {
  const t = e.target;
  if (t.dataset.f && t.tagName === "SELECT") {
   setF(t.dataset.f, t.value);
   dirty();
   draw();
   return;
  }
  if (t.id === "impPics" && S.imp) {
   const fs = [ ...t.files ].filter(f => /^image\//.test(f.type)).slice(0, 6);
   S.imp.pics = (S.imp.pics || []).concat(fs.map(f => ({
    f: f,
    url: URL.createObjectURL(f)
   }))).slice(0, 6);
   draw();
   return;
  }
  if (t.id === "impFile" && S.imp) {
   const f = t.files && t.files[0];
   if (!f) return;
   try {
    const j = JSON.parse(await f.text());
    const ch = j.character || j;
    if (j.format === "campaign-codex-character" || ch.kind === "character") applyImport(clean(ch), "file"); else if (ch.data && ch.data.classes || ch.classes) applyImport(clean(fromDDB(ch)), "D&D Beyond"); else throw new Error("That file isn't a character.");
   } catch (err) {
    S.imp.err = err.message || "Couldn't read that file.";
    draw();
   }
   return;
  }
 }
 async function click(e) {
  const b = e.target.closest("[data-cs],[data-roll]");
  if (!b) return;
  e.stopPropagation();
  const c = S.w;
  if (b.dataset.roll) {
   rollFor(b);
   return;
  }
  const k = b.dataset.cs, v = b.dataset.v, i = +b.dataset.i;
  if (k !== "menu") S.menu = false;
  if (k === "close") {
   close();
   return;
  }
  if (k === "menu") {
   S.menu = !S.menu;
   draw();
   return;
  }
  if (k === "edit") {
   S.edit = !S.edit;
   flush();
   draw();
   return;
  }
  if (k === "tab") {
   S.tab = v;
   draw(true);
   return;
  }
  if (k === "adv") {
   S.adv = +v;
   draw();
   return;
  }
  if (!canEdit() && ![ "export", "copyjson" ].includes(k)) return;
  if (k === "hp") {
   const d = +b.dataset.d;
   let hp = num(c.hp), tmp = num(c.tempHp);
   if (d < 0 && tmp > 0) {
    const a = Math.min(tmp, -d);
    tmp -= a;
    hp -= -d - a;
   } else hp += d;
   c.hp = Math.max(0, Math.min(num(c.maxHp) || hp, hp));
   c.tempHp = tmp;
   dirty();
   draw();
   return;
  }
  if (k === "temp") {
   S.tempOpen = !S.tempOpen;
   draw();
   if (S.tempOpen) {
    const f = root.querySelector("[data-f=tempHp]");
    f && f.focus();
   }
   return;
  }
  if (k === "insp") {
   c.insp = !c.insp;
   dirty();
   draw();
   return;
  }
  if (k === "save") {
   c.saves[b.dataset.k] = !c.saves[b.dataset.k];
   dirty();
   draw();
   return;
  }
  if (k === "skill") {
   const p = num(c.skills[b.dataset.k]);
   c.skills[b.dataset.k] = p === 0 ? 1 : p === 1 ? 2 : 0;
   dirty();
   draw();
   return;
  }
  if (k === "cond") {
   const kk = b.dataset.k;
   c.conditions = c.conditions.includes(kk) ? c.conditions.filter(x => x !== kk) : c.conditions.concat(kk);
   dirty();
   draw();
   return;
  }
  if (k === "ds") {
   c.deathS = num(c.deathS) >= +v ? +v - 1 : +v;
   dirty();
   draw();
   return;
  }
  if (k === "df") {
   c.deathF = num(c.deathF) >= +v ? +v - 1 : +v;
   dirty();
   draw();
   return;
  }
  if (k === "add") {
   const a = b.dataset.arr;
   c[a].push(a === "attacks" ? {
    id: uid(),
    name: "",
    bonus: "",
    dmg: "",
    type: ""
   } : {
    id: uid(),
    name: "New feature",
    text: ""
   });
   dirty();
   draw();
   const ins = root.querySelectorAll(`[data-arr="${a}"][data-k="name"]`);
   const last = ins[ins.length - 1];
   if (last) last.focus();
   return;
  }
  if (k === "rm") {
   c[b.dataset.arr].splice(i, 1);
   dirty();
   draw();
   return;
  }
  if (k === "slotmax") {
   const s = c.slots[i];
   s.max = Math.max(0, Math.min(9, num(s.max) + +b.dataset.d));
   s.used = Math.min(s.used, s.max);
   dirty();
   draw();
   return;
  }
  if (k === "slot") {
   const s = c.slots[i];
   const p = +b.dataset.p;
   s.used = p < num(s.used) ? p : p + 1;
   dirty();
   draw();
   return;
  }
  if (k === "rest") {
   c.slots.forEach(s => s.used = 0);
   c.hp = c.maxHp;
   c.deathS = 0;
   c.deathF = 0;
   dirty();
   draw();
   toast("Long rest taken");
   return;
  }
  if (k === "prep") {
   const sp = c.spells[i];
   sp.prep = sp.prep === false;
   dirty();
   draw();
   return;
  }
  if (k === "addspell") {
   const n = root.querySelector("#spN").value.trim();
   if (!n) return;
   c.spells.push({
    id: uid(),
    name: n,
    level: Math.max(0, Math.min(9, num(root.querySelector("#spL").value))),
    prep: true,
    dmg: root.querySelector("#spD").value.trim()
   });
   dirty();
   draw();
   const f = root.querySelector("#spN");
   f && f.focus();
   return;
  }
  if (k === "additem") {
   const n = root.querySelector("#itN").value.trim();
   if (!n) return;
   c.items.push({
    id: uid(),
    name: n,
    qty: 1
   });
   dirty();
   draw();
   const f = root.querySelector("#itN");
   f && f.focus();
   return;
  }
  if (k === "qty") {
   const it = c.items[i];
   it.qty = num(it.qty || 1) + +b.dataset.d;
   if (it.qty <= 0) c.items.splice(i, 1);
   dirty();
   draw();
   return;
  }
  if (k === "portrait") {
   const a = window.claude && window.claude.use ? await window.claude.use("assets") : null;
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
    toast("Uploading…");
    try {
     const r = await a.upload(file);
     c.portrait = r.id;
     dirty();
     draw();
    } catch (err) {
     toast("Upload failed");
    }
   };
   f.click();
   return;
  }
  if (k === "create") {
   if (!c.title.trim()) {
    const n = root.querySelector("#csName");
    if (n) {
     n.focus();
     n.classList.add("shake");
    } else {
     S.edit = true;
     draw();
    }
    toast("Give your character a name");
    return;
   }
   if (C.state.example) await C.exitExample(false);
   const o = JSON.parse(JSON.stringify(c));
   o.updated = Date.now();
   o.updatedBy = C.state.me || null;
   o.createdBy = o.createdBy || C.state.me || null;
   delete o.gear;
   const ok = await C.putItem(o);
   if (ok === false) return;
   S.isNew = false;
   S.edit = false;
   C.render.keep = true;
   C.render();
   draw();
   toast(o.title + " is ready");
   return;
  }
  if (k === "del") {
   if (b.dataset.armed !== "1") {
    b.dataset.armed = "1";
    b.textContent = "Tap again to delete";
    return;
   }
   const it = C.byId(c.id);
   if (it) {
    await C.delItem(it);
   }
   close();
   C.render.keep = true;
   C.render();
   toast("Character deleted");
   return;
  }
  if (k === "export") {
   exportChar();
   return;
  }
  if (k === "import") {
   S.imp = {
    mode: "ddb"
   };
   draw();
   return;
  }
  if (k === "impclose") {
   S.imp = null;
   draw();
   return;
  }
  if (k === "impmode") {
   S.imp = {
    mode: v
   };
   draw();
   return;
  }
  if (k === "rmpic") {
   (S.imp.pics || []).splice(i, 1);
   draw();
   return;
  }
  if (k === "copyjson") {
   try {
    await navigator.clipboard.writeText(S.imp.json);
    toast("Link copied");
   } catch (_) {
    toast("Copy it from the box");
   }
   return;
  }
  if (k === "ddbgo") {
   const url = (S.imp.url || "").trim();
   const m = url.match(/(\d{5,})/);
   if (!m) {
    S.imp.err = "Paste your character link. It has a long number at the end.";
    draw();
    return;
   }
   const ju = `https://character-service.dndbeyond.com/character/v5/character/${m[1]}`;
   S.imp.err = "";
   S.imp.busy = "Fetching your character…";
   draw();
   try {
    const r = await fetch(ju);
    if (!r.ok) throw new Error(r.status === 403 || r.status === 404 ? "private" : "net");
    const j = await r.json();
    applyImport(clean(fromDDB(j)), "D&D Beyond");
   } catch (err) {
    S.imp.busy = "";
    S.imp.json = ju;
    if (err.message === "private") S.imp.err = "D&D Beyond said no. Make sure the character is set to Public.";
    draw();
   }
   return;
  }
  if (k === "ddbpaste") {
   const t = (root.querySelector("#impPaste") || {}).value || "";
   S.imp.err = "";
   try {
    const j = JSON.parse(t.slice(t.indexOf("{")));
    applyImport(clean(fromDDB(j)), "D&D Beyond");
   } catch (err) {
    if (t.trim().length > 200) {
     S.imp.busy = "That wasn't clean data, so reading it properly…";
     draw();
     try {
      applyImport(clean(await viaReader(t)), "D&D Beyond");
     } catch (e2) {
      S.imp.busy = "";
      S.imp.err = e2.message || "Couldn't read that.";
      draw();
     }
    } else {
     S.imp.err = "That doesn't look right. Make sure you copied the whole page.";
     draw();
    }
   }
   return;
  }
  if (k === "textgo") {
   const t = (S.imp.text || "").trim();
   if (t.length < 20) {
    S.imp.err = "Paste a bit more of the sheet first.";
    draw();
    return;
   }
   S.imp.err = "";
   S.imp.busy = "Reading your sheet…";
   draw();
   try {
    applyImport(clean(await viaReader(t)), "your text");
   } catch (err) {
    S.imp.busy = "";
    S.imp.err = err.message || "Couldn't read that.";
    draw();
   }
   return;
  }
  if (k === "picgo") {
   const pics = (S.imp.pics || []).map(p => p.f);
   if (!pics.length) return;
   S.imp.err = "";
   S.imp.busy = "Reading your sheet…";
   draw();
   try {
    const sample = window.claude && window.claude.use ? await window.claude.use("sample") : null;
    if (sample && sample.limits) {
     const l = await sample.limits();
     if (!l || !l.images) throw new Error("Reading pictures isn't available here. Try Paste text instead.");
    }
    applyImport(clean(await viaReader("", pics)), "your pictures");
   } catch (err) {
    S.imp.busy = "";
    S.imp.err = err.message || "Couldn't read those pictures.";
    draw();
   }
   return;
  }
 }
 function rollFor(b) {
  const c = S.w, r = b.dataset.roll, k = b.dataset.k, i = +b.dataset.i;
  if (r === "ab") {
   const a = AB.find(x => x[0] === k);
   rollD20(md(c.stats[k]), a[1] + " check");
   return;
  }
  if (r === "save") {
   const a = AB.find(x => x[0] === k);
   rollD20(saveMod(c, k), a[1] + " save");
   return;
  }
  if (r === "skill") {
   const s = SK.find(x => x[0] === k);
   rollD20(skillMod(c, k), s[1]);
   return;
  }
  if (r === "init") {
   rollD20(md(c.stats.dex) + num(c.initBonus), "Initiative");
   return;
  }
  if (r === "spellatk") {
   const ab = spellAb(c);
   rollD20(pb(c) + md(c.stats[ab]), "Spell attack");
   return;
  }
  if (r === "hit") {
   const a = c.attacks[i];
   rollD20(num(a.bonus), (a.name || "Attack") + " to hit");
   return;
  }
  if (r === "dmg") {
   const a = c.attacks[i];
   rollExpr(a.dmg, (a.name || "Attack") + " damage");
   return;
  }
  if (r === "spdmg") {
   const sp = c.spells[i];
   rollExpr(sp.dmg, sp.name);
   return;
  }
  if (r === "death") {
   window.CodexDice && window.CodexDice.roll({
    dice: [ {
     s: 20,
     n: 1
    } ],
    mod: 0,
    label: "Death save",
    who: c.title
   }).then(res => {
    if (!res || !canEdit()) return;
    const v = res.dice.find(d => !d.drop).v;
    if (v === 20) {
     c.hp = 1;
     c.deathS = 0;
     c.deathF = 0;
    } else if (v === 1) c.deathF = Math.min(3, num(c.deathF) + 2); else if (v >= 10) c.deathS = Math.min(3, num(c.deathS) + 1); else c.deathF = Math.min(3, num(c.deathF) + 1);
    dirty();
    draw();
   });
   return;
  }
  if (r === "hd") {
   const m = String(c.hitDice || "").match(/d(\d+)/);
   if (m) rollExpr(`1d${m[1]}${md(c.stats.con) ? (md(c.stats.con) > 0 ? "+" : "") + md(c.stats.con) : ""}`, "Hit die");
   return;
  }
 }
 async function exportChar() {
  const o = JSON.parse(JSON.stringify(S.w));
  const data = JSON.stringify({
   format: "campaign-codex-character",
   version: 1,
   exported: (new Date).toISOString(),
   character: o
  }, null, 2);
  await saveFile((o.title || "character").replace(/[^\w\- ]+/g, "").trim() + ".json", data);
 }
 async function saveFile(name, data) {
  try {
   const d = window.claude && window.claude.use ? await window.claude.use("downloads") : null;
   if (d) {
    await d.save({
     filename: name,
     data: new Blob([ data ], {
      type: "application/json"
     })
    });
    toast("Saved " + name);
    return;
   }
  } catch (e) {
   if (e && /declin|cancel|abort/i.test(e.code || e.message || "")) {
    return;
   }
  }
  try {
   const a = document.createElement("a");
   a.href = URL.createObjectURL(new Blob([ data ], {
    type: "application/json"
   }));
   a.download = name;
   document.body.appendChild(a);
   a.click();
   setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
   }, 500);
   toast("Saved " + name);
  } catch (e) {
   toast("Couldn't save the file here");
  }
 }
 document.addEventListener("keydown", e => {
  if (e.key === "Escape" && root && !root.hidden) {
   if (S.imp) {
    S.imp = null;
    draw();
   } else close();
  }
 });
 window.CodexSheet = {
  open: open,
  create: create,
  close: close,
  sync: sync,
  CONDS: CONDS,
  saveFile: saveFile,
  isOpen: () => !!(root && !root.hidden)
 };
})();