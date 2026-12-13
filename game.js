(function() {
 "use strict";
 const C = window.Codex;
 if (!C) return;
 const esc = C.esc, SK = "campaign-codex-game-seen";
 const G = {
  tab: null,
  party: false,
  pool: {},
  mod: 0,
  adv: 0,
  draft: {},
  seen: {}
 };
 try {
  G.seen = JSON.parse(localStorage.getItem(SK) || "{}") || {};
 } catch (e) {}
 const TABS = [ [ "sheet", "Sheet", "🧝" ], [ "gear", "Gear", "🎒" ], [ "spells", "Spells", "📖" ], [ "journal", "Journal", "✍️" ], [ "quests", "Quests", "❗" ], [ "init", "Initiative", "⚔️" ], [ "dice", "Dice", "🎲" ], [ "ask", "Ask", "❓" ] ];
 const JT = {
  notes: "Notes",
  theory: "Theory",
  npc: "NPC",
  clue: "Clue",
  loot: "Loot",
  lore: "Lore"
 };
 const QS = {
  open: [ "Not started", "#36507a" ],
  active: [ "In progress", "#a2741f" ],
  done: [ "Complete", "#2f5a43" ],
  failed: [ "Failed", "#9c2f2a" ]
 };
 const DICE = [ 4, 6, 8, 10, 12, 20, 100 ];
 const SHAPE = {
  4: "50,8 94,86 6,86",
  6: "14,14 86,14 86,86 14,86",
  8: "50,4 92,50 50,96 8,50",
  10: "50,4 90,38 50,96 10,38",
  12: "50,5 93,36 77,88 23,88 7,36",
  20: "50,4 92,27 92,73 50,96 8,73 8,27",
  100: "50,4 92,27 92,73 50,96 8,73 8,27"
 };
 let host = null, stage = null;
 const camp = () => C.curCamp();
 const isDM = () => C.state.role === "dm";
 const inCamp = i => (i.campaignIds || []).includes(camp());
 const myChar = () => C.all("character").filter(c => inCamp(c) && c.createdBy === C.state.me).sort((a, b) => /^ex-/.test(a.id) - /^ex-/.test(b.id))[0] || null;
 const asks = () => C.all("journal").filter(j => j.jtype === "ask" && inCamp(j));
 const myAsks = () => asks().filter(j => j.createdBy === C.state.me).sort((a, b) => (b.created || 0) - (a.created || 0));
 const pending = () => asks().filter(j => !j.answer).length;
 const unseen = () => myAsks().filter(j => j.answer && G.seen[j.id] !== j.answeredAt).length;
 const iniDoc = () => C.byId("ini-" + camp());
 const myTurn = () => {
  const d = iniDoc(), c = myChar();
  if (!d || !c || !(d.entries || []).length) return false;
  const es = (d.entries || []).slice().sort((a, b) => (+b.init || 0) - (+a.init || 0));
  const e = es[Math.min(d.turn || 0, es.length - 1)];
  return !!e && e.name === c.title;
 };
 function edit(c, fn) {
  const n = JSON.parse(JSON.stringify(c));
  fn(n);
  C.quick(n);
 }
 const num = v => +v || 0;
 function noChar(what) {
  return `<div class="gc wide"><h4>No character yet</h4><p>Make your character to use ${what}.</p><button class="btn sm" data-new="character">+ Make my character</button></div>`;
 }
 function gear(c) {
  if (!c) return noChar("your gear");
  const co = c.coins || {};
  const coins = [ [ "pp", co.pp ], [ "gp", c.gold ], [ "ep", co.ep ], [ "sp", co.sp ], [ "cp", co.cp ] ].map(([k, v]) => `<div class="cn ${k}"><small>${k}</small><b>${num(v)}</b></div>`).join("");
  let h = `<div class="gc coin"><h4>Coins</h4><div class="coins2">${coins}</div><div class="gold-row">${[ -10, -1, 1, 10 ].map(d => `<button data-g="gp" data-d="${d}">${d > 0 ? "+" : "−"}${Math.abs(d)} gp</button>`).join("")}</div></div>`;
  (c.items || []).forEach((it, i) => {
   h += `<div class="gc item${it.eq ? " eq" : ""}"><div class="ih"><b class="q">${num(it.qty) || 1}×</b><span>${esc(it.name)}</span></div>${it.eq ? `<small class="eqt">equipped</small>` : ""}<div class="row"><button data-g="iq" data-i="${i}" data-d="-1" aria-label="One less">−</button><button data-g="iq" data-i="${i}" data-d="1" aria-label="One more">+</button><button data-g="ieq" data-i="${i}">${it.eq ? "Unequip" : "Equip"}</button></div></div>`;
  });
  h += `<div class="gc add"><h4>Add item</h4><input id="gItem" class="ln" placeholder="Rope, 50 ft" autocomplete="off" value="${esc(G.draft.item || "")}"><button class="btn sm" data-g="iadd">Add</button></div>`;
  return h;
 }
 function spells(c) {
  if (!c) return noChar("spells");
  const sl = (c.slots || []).map((s, i) => [ s, i ]).filter(([s]) => num(s.max) > 0);
  let h = "";
  if (sl.length) h += `<div class="gc col"><h4>Spell slots</h4>${sl.map(([s, i]) => `<div class="slr"><small>${i + 1}${[ "st", "nd", "rd" ][i] || "th"}</small><span>${Array.from({
   length: num(s.max)
  }, (_, p) => `<button class="pip${p < num(s.used) ? " used" : ""}" data-g="slot" data-i="${i}" data-p="${p}" aria-label="Slot ${p + 1}"></button>`).join("")}</span></div>`).join("")}</div>`;
  const by = {};
  (c.spells || []).forEach((sp, i) => (by[num(sp.level)] = by[num(sp.level)] || []).push([ sp, i ]));
  Object.keys(by).sort((a, b) => a - b).forEach(l => {
   h += `<div class="gc col"><h4>${+l === 0 ? "Cantrips" : "Level " + l}</h4>${by[l].map(([sp, i]) => `<div class="spr${sp.prep === false ? " unprep" : ""}"><button class="pdot${sp.prep !== false ? " p1" : ""}" data-g="prep" data-i="${i}" aria-label="Prepared"></button><span>${esc(sp.name)}</span>${sp.dmg ? `<button class="chipb dmg" data-g="sroll" data-i="${i}">${esc(sp.dmg)}</button>` : ""}</div>`).join("")}</div>`;
  });
  return h || `<div class="gc wide"><h4>No spells yet</h4><p>Add spells on your sheet and they show up here.</p></div>`;
 }
 function journal() {
  const xs = C.all("journal").filter(j => inCamp(j) && j.jtype !== "ask").sort((a, b) => (b.created || 0) - (a.created || 0));
  let h = `<div class="gc add"><h4>New entry</h4><p>Met someone interesting or learned some lore? Write it up as an NPC or Lore entry.</p><button class="btn sm" data-new="journal">+ Entry</button></div>`;
  xs.forEach(j => {
   const t = JT[j.jtype] || "Notes", body = (C.plain ? C.plain(j.body || "") : String(j.body || "")).slice(0, 150);
   h += `<div class="gc entry" data-open="${esc(j.id)}" tabindex="0"><span class="chip">${esc(t)}</span><h4>${esc(j.title || "Untitled")}</h4>${body ? `<p>${esc(body)}</p>` : ""}</div>`;
  });
  return h;
 }
 function quests() {
  const ord = [ "active", "open", "done", "failed" ];
  const xs = C.all("quest").filter(inCamp).sort((a, b) => ord.indexOf(a.status || "open") - ord.indexOf(b.status || "open"));
  if (!xs.length) return `<div class="gc wide"><h4>No quests yet</h4><p>Quests the DM gives you will show up here.</p></div>`;
  return xs.map(q => {
   const s = QS[q.status || "open"] || QS.open, body = (C.plain ? C.plain(q.body || q.desc || "") : String(q.body || q.desc || "")).slice(0, 130);
   return `<div class="gc entry quest" style="--qc:${s[1]}" data-open="${esc(q.id)}" tabindex="0"><span class="chip" style="color:${s[1]};border-color:${s[1]}">${s[0]}</span><h4>${esc(q.title || "Quest")}</h4>${q.giver ? `<small>From ${esc(q.giver)}</small>` : ""}${body ? `<p>${esc(body)}</p>` : ""}</div>`;
  }).join("");
 }
 function init() {
  const d = iniDoc(), es = d ? (d.entries || []).slice().sort((a, b) => (+b.init || 0) - (+a.init || 0)) : [];
  if (!es.length) return `<div class="gc wide"><h4>No one in combat</h4><p>When the DM starts initiative, the turn order shows up here.</p></div>`;
  const turn = Math.min(d.turn || 0, es.length - 1), mine = myChar();
  let h = `<div class="gc round"><small>ROUND</small><b>${esc(d.round || 1)}</b></div>`;
  es.forEach((e, i) => {
   const max = num(e.maxHp), hp = Math.max(0, num(e.hp)), me = mine && e.name === mine.title;
   h += `<div class="gc ini${i === turn ? " now" : ""}${e.mon ? " mon" : ""}${me ? " me" : ""}${!e.mon && max && hp <= 0 ? " out" : ""}"><div class="inum">${esc(e.init)}</div><b>${esc(e.name)}</b>${!e.mon && max ? `<small>${hp}/${max} HP</small>` : ""}${i === turn ? `<small class="turn">${me ? "Your turn!" : "Their turn"}</small>` : ""}</div>`;
  });
  return h;
 }
 const poolStr = () => {
  const p = DICE.filter(s => G.pool[s]).map(s => `${G.pool[s]}${s === 100 ? "d%" : "d" + s}`).join(" + ");
  const m = G.mod ? ` ${G.mod > 0 ? "+" : "−"} ${Math.abs(G.mod)}` : "";
  return (p || "1d20") + m;
 };
 const onlyD20 = () => {
  const k = DICE.filter(s => G.pool[s]);
  return !k.length || k.length === 1 && k[0] === 20 && G.pool[20] === 1;
 };
 function dice() {
  let h = DICE.map(s => `<button class="gc die" data-g="die" data-s="${s}" aria-label="Add d${s}"><svg viewBox="0 0 100 100"><polygon points="${SHAPE[s]}"/></svg><b>${s === 100 ? "d%" : "d" + s}</b>${G.pool[s] ? `<i class="cnt">${G.pool[s]}</i>` : ""}</button>`).join("");
  h += `<div class="gc dctl"><h4>${esc(poolStr())}</h4><div class="row"><button data-g="mod" data-d="-1" aria-label="Minus one">−</button><span class="modv">${G.mod > 0 ? "+" : ""}${G.mod}</span><button data-g="mod" data-d="1" aria-label="Plus one">+</button></div>${onlyD20() ? `<div class="row adv"><button class="${G.adv < 0 ? "on" : ""}" data-g="adv" data-v="-1">Disadv</button><button class="${G.adv > 0 ? "on" : ""}" data-g="adv" data-v="1">Adv</button></div>` : ""}<div class="row"><button class="btn sm" data-g="roll">Roll</button><button class="btn ghost sm" data-g="clear">Clear</button></div></div>`;
  return h;
 }
 function ask(c) {
  if (isDM()) {
   const xs = asks().sort((a, b) => !!a.answer - !!b.answer || (b.created || 0) - (a.created || 0));
   if (!xs.length) return `<div class="gc wide"><h4>No questions</h4><p>Questions from your players show up here.</p></div>`;
   return xs.map(j => `<div class="gc qa${j.answer ? " done" : ""}"><small>${esc(C.pname(j.createdBy) || "Player")} asks</small><p class="qq">${esc(j.body)}</p>${j.answer ? `<p class="aa">${esc(j.answer)}</p>` : ""}<textarea id="ga-${esc(j.id)}" data-gans="${esc(j.id)}" rows="2" placeholder="${j.answer ? "Edit your answer" : "Your answer"}">${esc(G.draft["a" + j.id] != null ? G.draft["a" + j.id] : j.answer || "")}</textarea><button class="btn sm" data-g="ans" data-id="${esc(j.id)}">${j.answer ? "Update" : "Answer"}</button></div>`).join("");
  }
  let h = `<div class="gc add"><h4>Ask the DM</h4><textarea id="gQ" rows="3" placeholder="What does my character know about…?">${esc(G.draft.q || "")}</textarea><button class="btn sm" data-g="send">Send</button></div>`;
  myAsks().forEach(j => {
   h += `<div class="gc qa${j.answer ? " done" : ""}"><small>${j.answer ? "Answered" : "Waiting for the DM"}</small><p class="qq">${esc(j.body)}</p>${j.answer ? `<p class="aa">${esc(j.answer)}</p>` : ""}</div>`;
  });
  return h;
 }
 const PANELS = {
  gear: gear,
  spells: spells,
  journal: journal,
  quests: quests,
  init: init,
  dice: dice,
  ask: ask
 };
 function barHtml() {
  if (isDM()) {
   const n = pending();
   return n ? `<div class="gbar"><button class="gt${G.tab === "ask" ? " on" : ""}" data-g="tab" data-t="ask"><span>❓</span>Questions<i class="dot">${n}</i></button></div>` : "";
  }
  const dots = {
   ask: unseen(),
   init: myTurn() ? "!" : 0
  };
  return `<div class="gbar">${TABS.map(([k, l, e]) => `<button class="gt${G.tab === k ? " on" : ""}${k === "init" && dots.init ? " pulse" : ""}" data-g="tab" data-t="${k}"><span>${e}</span>${l}${dots[k] ? `<i class="dot">${dots[k]}</i>` : ""}</button>`).join("")}</div>`;
 }
 function panelHtml() {
  if (!G.tab || !PANELS[G.tab]) return "";
  const t = TABS.find(x => x[0] === G.tab);
  return `<div class="gph"><b>${t[2]} ${isDM() ? "Questions" : t[1]}</b><button class="gx" data-g="close" aria-label="Close">×</button></div><div class="gscroll">${PANELS[G.tab](myChar())}</div>`;
 }
 function partyHtml() {
  const cs = C.all("character").filter(inCamp).sort((a, b) => (b.createdBy === C.state.me) - (a.createdBy === C.state.me) || (a.title || "").localeCompare(b.title || ""));
  if (!cs.length) return "";
  const CS = window.CodexSheet && window.CodexSheet.CONDS || [];
  const med = c => {
   const max = num(c.maxHp) || 1, p = Math.max(0, Math.min(1, num(c.hp) / max)), col = p > .6 ? "#4b9b6a" : p > .3 ? "#d6a43a" : "#c4473d";
   return `<span class="pm" style="--p:${Math.round(p * 100)}%;--pc:${col}"><i>${esc((c.title || "?").trim().charAt(0).toUpperCase())}</i></span>`;
  };
  if (!G.party) return `<button class="ptog" data-g="party" aria-label="Show party"><span class="plbl">Party</span>${cs.map(c => med(c)).join("")}</button>`;
  return `<div class="pfull"><button class="ptog open" data-g="party"><span class="plbl">Party ▸</span></button>${cs.map(c => {
   const max = num(c.maxHp) || 0, hp = Math.max(0, num(c.hp)), p = max ? Math.max(0, Math.min(100, hp / max * 100)) : 0, col = p > 60 ? "#4b9b6a" : p > 30 ? "#d6a43a" : "#c4473d";
   const cd = (c.conditions || []).map(k => (CS.find(x => x[0] === k) || [ , , "•" ])[2]).join(" ");
   return `<div class="pc${c.createdBy === C.state.me ? " mine" : ""}${max && hp <= 0 ? " down" : ""}" data-open="${esc(c.id)}" tabindex="0">${med(c)}<div class="pi"><b>${esc(c.title)}</b><small>${esc([ c.level ? "Lv " + c.level : "", c.cls ].filter(Boolean).join(" "))}${num(c.ac) ? " · AC " + num(c.ac) : ""}</small>${max ? `<div class="hpb"><i style="width:${p}%;background:${col}"></i></div><small>${hp}/${max} HP</small>` : ""}${cd ? `<div class="pcd">${cd}</div>` : ""}</div></div>`;
  }).join("")}</div>`;
 }
 function refresh(force) {
  if (!host) return;
  const top = host.querySelector("#gTop"), panel = host.querySelector("#gPanel");
  if (!top || !panel) return;
  const bar = barHtml();
  top.querySelector(".gbarw").innerHTML = bar;
  top.hidden = !bar;
  if (!bar && G.tab) G.tab = null;
  const ae = document.activeElement;
  const typing = !force && ae && panel.contains(ae) && /^(INPUT|TEXTAREA)$/.test(ae.tagName);
  if (!G.tab) {
   panel.hidden = true;
   panel.innerHTML = "";
  } else if (!typing) {
   const sc = panel.querySelector(".gscroll"), sx = sc ? sc.scrollLeft : 0;
   panel.hidden = false;
   panel.innerHTML = panelHtml();
   const n = panel.querySelector(".gscroll");
   if (n) n.scrollLeft = sx;
   if (G.tab === "ask" && !isDM()) {
    let ch = false;
    myAsks().forEach(j => {
     if (j.answer && G.seen[j.id] !== j.answeredAt) {
      G.seen[j.id] = j.answeredAt;
      ch = true;
     }
    });
    if (ch) try {
     localStorage.setItem(SK, JSON.stringify(G.seen));
    } catch (e) {}
   }
  }
  const pr = stage && stage.querySelector("#gParty");
  if (pr) {
   const ph = isDM() ? "" : partyHtml();
   pr.innerHTML = ph;
   pr.hidden = !ph;
   pr.classList.toggle("open", G.party);
  }
 }
 function open(t) {
  if (t === "sheet") {
   const c = myChar();
   G.tab = null;
   refresh(true);
   if (!window.CodexSheet) return;
   if (c) window.CodexSheet.open(c.id); else window.CodexSheet.create();
   return;
  }
  G.tab = G.tab === t ? null : t;
  refresh(true);
 }
 function click(e) {
  const b = e.target.closest("[data-g]");
  if (!b) return;
  const k = b.dataset.g, c = myChar(), d = +b.dataset.d || 0, i = +b.dataset.i;
  e.stopPropagation();
  if (k === "tab") return open(b.dataset.t);
  if (k === "close") {
   G.tab = null;
   return refresh(true);
  }
  if (k === "party") {
   G.party = !G.party;
   return refresh();
  }
  if (k === "die") {
   const s = +b.dataset.s;
   G.pool[s] = Math.min(20, (G.pool[s] || 0) + 1);
   if (!onlyD20()) G.adv = 0;
   return refresh();
  }
  if (k === "mod") {
   G.mod = Math.max(-30, Math.min(30, G.mod + d));
   return refresh();
  }
  if (k === "adv") {
   G.adv = G.adv === +b.dataset.v ? 0 : +b.dataset.v;
   return refresh();
  }
  if (k === "clear") {
   G.pool = {};
   G.mod = 0;
   G.adv = 0;
   return refresh();
  }
  if (k === "roll") {
   const dice = DICE.filter(s => G.pool[s]).map(s => ({
    s: s,
    n: G.pool[s]
   }));
   if (window.CodexDice) window.CodexDice.roll({
    dice: dice.length ? dice : [ {
     s: 20,
     n: 1
    } ],
    mod: G.mod,
    adv: onlyD20() ? G.adv : 0
   });
   return;
  }
  if (k === "send") {
   const q = host.querySelector("#gQ"), v = (q && q.value || "").trim();
   if (!v) return C.toast("Type your question first");
   G.draft.q = "";
   C.quick({
    id: C.uid(),
    kind: "journal",
    jtype: "ask",
    title: v.slice(0, 60),
    body: v.slice(0, 1000),
    askTo: "dm",
    campaignIds: [ camp() ],
    created: Date.now()
   });
   C.toast("Sent to the DM");
   return;
  }
  if (k === "ans") {
   const it = C.byId(b.dataset.id), a = host.querySelector("#ga-" + b.dataset.id), v = (a && a.value || "").trim();
   if (!it || !v) return;
   delete G.draft["a" + it.id];
   edit(it, n => {
    n.answer = v.slice(0, 1000);
    n.answeredAt = Date.now();
   });
   return C.toast("Answer sent");
  }
  if (!c) return;
  if (k === "gp") edit(c, n => {
   n.gold = Math.max(0, num(n.gold) + d);
  });
  if (k === "iq") edit(c, n => {
   const it = n.items[i];
   if (!it) return;
   it.qty = (num(it.qty) || 1) + d;
   if (it.qty <= 0) n.items.splice(i, 1);
  });
  if (k === "ieq") edit(c, n => {
   if (n.items[i]) n.items[i].eq = !n.items[i].eq;
  });
  if (k === "iadd") {
   const f = host.querySelector("#gItem"), v = (f && f.value || "").trim();
   if (!v) return;
   G.draft.item = "";
   edit(c, n => {
    n.items = n.items || [];
    n.items.push({
     id: C.uid(),
     name: v.slice(0, 80),
     qty: 1
    });
   });
  }
  if (k === "slot") edit(c, n => {
   const s = n.slots[i], p = +b.dataset.p;
   if (s) s.used = num(s.used) > p ? p : p + 1;
  });
  if (k === "prep") edit(c, n => {
   const sp = n.spells[i];
   if (sp) sp.prep = sp.prep === false;
  });
  if (k === "sroll") {
   const sp = (c.spells || [])[i];
   if (sp && sp.dmg && window.CodexDice) window.CodexDice.quick(sp.dmg, sp.name + " damage");
  }
 }
 function input(e) {
  const t = e.target;
  if (t.id === "gQ") G.draft.q = t.value;
  else if (t.id === "gItem") G.draft.item = t.value;
  else if (t.dataset && t.dataset.gans) G.draft["a" + t.dataset.gans] = t.value;
 }
 function keydown(e) {
  if (e.key === "Enter" && e.target.id === "gItem") {
   e.preventDefault();
   const b = host.querySelector("[data-g=iadd]");
   if (b) b.click();
  }
 }
 function attach(root) {
  if (!root) return;
  host = root;
  if (!root.querySelector("#gTop")) {
   const top = document.createElement("div");
   top.className = "gtop";
   top.id = "gTop";
   top.hidden = true;
   top.innerHTML = `<div class="gbarw"></div><div class="gpanel" id="gPanel" hidden></div>`;
   root.insertBefore(top, root.firstChild);
   const st = root.querySelector("#mStage");
   stage = st;
   if (st) {
    const pr = document.createElement("div");
    pr.className = "gparty";
    pr.id = "gParty";
    pr.hidden = true;
    st.appendChild(pr);
    [ "pointerdown", "pointermove", "wheel", "touchstart" ].forEach(ev => pr.addEventListener(ev, x => x.stopPropagation(), {
     passive: true
    }));
   }
   root.addEventListener("click", click, true);
   root.addEventListener("input", input);
   root.addEventListener("keydown", keydown);
  }
  stage = root.querySelector("#mStage");
  refresh();
 }
 window.CodexGame = {
  attach: attach,
  refresh: () => refresh(),
  isPlayer: () => !isDM()
 };
})();
