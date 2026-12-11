(function() {
 const C = window.Codex;
 if (!C) return;
 const esc = C.esc;
 const EV_UNITS = [ [ "rounds", "rounds" ], [ "hours", "hours" ], [ "days", "days" ], [ "nights", "nights" ], [ "sessions", "sessions" ], [ "inf", "Until ended" ] ];
 const EV_COLS = [ "#c0392b", "#e67e22", "#e9c46a", "#4f9a3a", "#2a9d8f", "#3f78a8", "#5b4a8a", "#b5179e", "#6b6b6b", "#e8e8f0" ];
 const EV_ICONS = [ "🌕", "🌑", "🩸", "🔵", "✨", "🔥", "❄️", "⛈️", "🌫️", "🎉", "☠️", "🌿", "⚡", "👁️", "🌀", "🕯️" ];
 const EV_TPL = [ {
  title: "Blood Moon",
  icon: "🩸",
  color: "#c0392b",
  desc: "The moon turns crimson and something wild stirs.",
  rules: [ "Undead and fiends have advantage on attack rolls at night", "Natural 1 on a spell attack: roll on the Wild Magic table", "Long rests give no Hit Dice back" ],
  dur: {
   n: 1,
   unit: "nights"
  }
 }, {
  title: "Magic Surge",
  icon: "🔵",
  color: "#3f78a8",
  desc: "The air hums. Magic flows easier than it should.",
  rules: [ "+1 to spell attack rolls and spell save DCs", "Once per long rest, cast a spell one level higher for free", "Non-casters may learn one cantrip until the surge ends" ],
  dur: {
   n: 7,
   unit: "nights"
  }
 }, {
  title: "Eclipse",
  icon: "🌑",
  color: "#5b4a8a",
  desc: "Darkness at midday. The world holds its breath.",
  rules: [ "All light is dim; darkvision is the only clear sight", "Radiant damage is halved", "Stealth checks have advantage" ],
  dur: {
   n: 3,
   unit: "hours"
  }
 }, {
  title: "Festival",
  icon: "🎉",
  color: "#e9c46a",
  desc: "Lanterns, music and far too much food.",
  rules: [ "Shops sell at 20% off", "Performance checks to earn coin have advantage", "Pickpockets are everywhere (DM may call for Perception)" ],
  dur: {
   n: 3,
   unit: "days"
  }
 }, {
  title: "Wild Magic Storm",
  icon: "🌀",
  color: "#b5179e",
  desc: "Raw magic crackles through the sky.",
  rules: [ "Any spell of 1st level or higher: roll a d20, on a 1-3 roll on the Wild Magic table", "Lightning strikes a random creature each round: DC 13 Dex save or 2d8 lightning" ],
  dur: {
   n: 10,
   unit: "rounds"
  }
 }, {
  title: "Plague Mist",
  icon: "☠️",
  color: "#4f9a3a",
  desc: "A sickly green fog rolls in.",
  rules: [ "Each hour in the mist: DC 12 Con save or gain the Poisoned condition", "Vision beyond 30 ft is heavily obscured" ],
  dur: {
   n: 1,
   unit: "days"
  }
 }, {
  title: "Deep Winter",
  icon: "❄️",
  color: "#7fb2d9",
  desc: "Bitter cold bites through every cloak.",
  rules: [ "Without cold-weather gear: DC 10 Con save each hour or gain a level of exhaustion", "Water is frozen; difficult terrain on ice" ],
  dur: {
   n: 0,
   unit: "inf"
  }
 }, {
  title: "Holy Day",
  icon: "🕯️",
  color: "#f2d16b",
  desc: "The gods are watching closely today.",
  rules: [ "Healing spells heal an extra 1d4", "Undead have disadvantage on saving throws", "Prayers at a shrine grant Inspiration" ],
  dur: {
   n: 1,
   unit: "days"
  }
 } ];
 const camp = () => C.curCamp();
 const isDM = () => C.state.role === "dm" && C.state.canWrite;
 async function real() {
  if (C.state.example) await C.exitExample(false);
 }
 function rr() {
  try {
   C.render.keep = true;
   C.render();
  } catch (e) {}
 }
 function all(cid) {
  cid = cid || camp();
  return C.all("event").filter(e => (e.campaignIds || []).includes(cid)).sort((a, b) => (b.active ? 1 : 0) - (a.active ? 1 : 0) || (a.created || 0) - (b.created || 0));
 }
 function active(cid) {
  return all(cid).filter(e => e.active);
 }
 function left(e) {
  const d = e.dur || {};
  if (d.unit === "inf" || !+d.n) return "Until ended";
  const n = Math.max(0, e.left != null && e.left !== "" ? +e.left : +d.n);
  return n + " " + (n === 1 ? String(d.unit).replace(/s$/, "") : d.unit) + " left";
 }
 function lasts(e) {
  const d = e.dur || {};
  return d.unit === "inf" || !d.n ? "Lasts until ended" : "Lasts " + d.n + " " + (+d.n === 1 ? String(d.unit).replace(/s$/, "") : d.unit);
 }
 function safeCol(c) {
  return /^#[0-9a-f]{6}$/i.test(c || "") ? c : "#5b4a8a";
 }
 function clean(e) {
  const o = {};
  o.title = String(e.title || "Event").slice(0, 60);
  o.icon = String(e.icon || "✨").slice(0, 4);
  o.color = safeCol(e.color);
  o.desc = String(e.desc || "").slice(0, 600);
  o.rules = (Array.isArray(e.rules) ? e.rules : []).map(r => String(r).trim().slice(0, 300)).filter(Boolean).slice(0, 20);
  const d = e.dur || {};
  o.dur = {
   n: Math.max(0, Math.min(999, parseInt(d.n, 10) || 0)),
   unit: EV_UNITS.some(u => u[0] === d.unit) ? d.unit : "inf"
  };
  return o;
 }
 let host = null;
 function open(html) {
  const again = !!host;
  const sc = again && host.querySelector(".sheet") ? host.querySelector(".sheet").scrollTop : 0;
  close();
  host = document.createElement("div");
  host.className = "evhost";
  host.innerHTML = `<div class="sheet-bg"${again ? ' style="animation:none"' : ""}><div class="sheet evsheet" role="dialog" aria-modal="true"${again ? ' style="animation:none"' : ""}>${html}</div></div>`;
  if (again) requestAnimationFrame(() => {
   const sh = host && host.querySelector(".sheet");
   if (sh) sh.scrollTop = sc;
  });
  document.body.appendChild(host);
  const bg = host.firstChild;
  bg.addEventListener("pointerdown", ev => {
   if (ev.target === bg) close();
  });
  return host.querySelector(".sheet");
 }
 function close() {
  if (host) {
   host.remove();
   host = null;
  }
 }
 document.addEventListener("keydown", e => {
  if (e.key === "Escape" && host) close();
 });
 function view(id) {
  const e = C.byId(id);
  if (!e) return;
  const D = isDM();
  const d = e.dur || {};
  const s = open(`<div class="s-top"><span class="s-kind">${e.active ? "HAPPENING NOW" : "EVENT"}</span><button class="x" data-ev="close" aria-label="Close">×</button></div>\n <div class="evhero" style="--ec:${safeCol(e.color)}"><span class="evi">${esc(e.icon || "✨")}</span><div><h3>${esc(e.title)}</h3><small>${e.active ? esc(left(e)) : esc(lasts(e))}</small></div></div>\n ${e.desc ? `<p class="evdesc">${esc(e.desc)}</p>` : ""}\n ${(e.rules || []).length ? `<span class="lbl">Rules</span><ul class="evrules">${e.rules.map(r => `<li>${esc(r)}</li>`).join("")}</ul>` : `<p class="sub">No special rules.</p>`}\n ${D ? `<div class="s-foot evfoot"><button class="btn ghost sm" data-ev="edit">Edit</button>${e.active && d.unit !== "inf" && +d.n ? `<button class="btn ghost sm" data-ev="tick">−1 ${esc(String(d.unit).replace(/s$/, ""))}</button>` : ""}<button class="btn ${e.active ? "wax" : ""} sm" data-ev="toggle">${e.active ? "End event" : "Start event"}</button></div>` : ""}`);
  s.addEventListener("click", async ev => {
   const b = ev.target.closest("[data-ev]");
   if (!b) return;
   ev.stopPropagation();
   const k = b.dataset.ev;
   if (k === "close") {
    close();
    return;
   }
   if (k === "edit") {
    edit(e.id);
    return;
   }
   if (k === "toggle") {
    await toggle(e.id);
    close();
    return;
   }
   if (k === "tick") {
    await real();
    const n = JSON.parse(JSON.stringify(C.byId(e.id)));
    const l = (n.left != null && n.left !== "" ? +n.left : +n.dur.n) - 1;
    if (l <= 0) {
     n.active = false;
     n.secret = true;
     n.left = null;
     C.toast(n.title + " has ended");
    } else {
     n.left = l;
     C.toast(left(n));
    }
    n.updated = Date.now();
    await C.putItem(n);
    rr();
    close();
    return;
   }
  });
 }
 async function toggle(id) {
  await real();
  const e = C.byId(id);
  if (!e) return;
  const n = JSON.parse(JSON.stringify(e));
  n.active = !n.active;
  n.secret = !n.active;
  n.left = n.active ? +(n.dur || {}).n || null : null;
  n.started = n.active ? Date.now() : null;
  n.updated = Date.now();
  await C.putItem(n);
  rr();
  C.toast(n.active ? (n.icon || "") + " " + n.title + " has begun!" : n.title + " ended");
 }
 function edit(id) {
  const src = id ? C.byId(id) : null;
  let w = clean(src || {
   title: "",
   icon: "✨",
   color: "#5b4a8a",
   rules: [],
   dur: {
    n: 1,
    unit: "nights"
   }
  });
  const isNew = !src;
  const render = () => {
   const s = open(`<div class="s-top"><span class="s-kind">${isNew ? "NEW EVENT" : "EDIT EVENT"}</span><button class="x" data-ee="close" aria-label="Close">×</button></div>\n ${isNew ? `<span class="lbl">Start from a template</span><div class="evtpl">${EV_TPL.map((t, i) => `<button type="button" data-ee="tpl" data-v="${i}" style="--ec:${t.color}"><span>${t.icon}</span>${esc(t.title)}</button>`).join("")}</div>` : ""}\n <div class="evname"><input class="evicon" id="eeIcon" value="${esc(w.icon)}" maxlength="4" aria-label="Icon"><input class="ttl" id="eeTitle" value="${esc(w.title)}" placeholder="Event name, e.g. Blue Moon" maxlength="60"></div>\n <div class="evpick">${EV_ICONS.map(ic => `<button type="button" data-ee="icon" data-v="${ic}" class="${w.icon === ic ? "on" : ""}">${ic}</button>`).join("")}</div>\n <span class="lbl">Colour</span><div class="evcols">${EV_COLS.map(c => `<button type="button" data-ee="col" data-v="${c}" class="${w.color === c ? "on" : ""}" style="background:${c}" aria-label="Colour ${c}"></button>`).join("")}<input type="color" id="eeCol" value="${esc(w.color)}" aria-label="Custom colour"></div>\n <span class="lbl">What players see</span><textarea id="eeDesc" rows="2" placeholder="A short bit of flavour, e.g. The moon glows blue and magic hums in the air.">${esc(w.desc)}</textarea>\n <span class="lbl">Rules</span><textarea id="eeRules" rows="5" placeholder="One rule per line&#10;+1 to spell save DCs&#10;Stealth at night has advantage">${esc(w.rules.join("\n"))}</textarea>\n <span class="lbl">How long it lasts</span><div class="evdur">${w.dur.unit !== "inf" ? `<div class="stepper"><button type="button" data-ee="n" data-d="-1" aria-label="Less">−</button><b>${w.dur.n || 1}</b><button type="button" data-ee="n" data-d="1" aria-label="More">+</button></div>` : ""}<div class="seg evunits">${EV_UNITS.map(([k, l]) => `<button type="button" class="${w.dur.unit === k ? "on" : ""}" data-ee="unit" data-v="${k}">${l}</button>`).join("")}</div></div>\n <p class="sub">Players only see an event while it's running. Until you start it, its rules stay hidden.</p>\n <div class="s-foot"><span class="by"></span>${!isNew ? `<button type="button" class="btn wax sm" data-ee="del">Delete</button>` : ""}<button type="button" class="btn" data-ee="save">${isNew ? "Create event" : "Save"}</button></div>`);
   const read = () => {
    w.title = s.querySelector("#eeTitle").value;
    w.icon = s.querySelector("#eeIcon").value || "✨";
    w.desc = s.querySelector("#eeDesc").value;
    w.rules = s.querySelector("#eeRules").value.split("\n").map(r => r.trim()).filter(Boolean);
   };
   s.addEventListener("input", ev => {
    if (ev.target.id === "eeCol") {
     w.color = ev.target.value;
     s.querySelectorAll(".evcols button").forEach(b => b.classList.remove("on"));
    }
   });
   s.addEventListener("click", async ev => {
    const b = ev.target.closest("[data-ee]");
    if (!b) return;
    ev.stopPropagation();
    const k = b.dataset.ee, v = b.dataset.v;
    read();
    if (k === "close") {
     close();
     return;
    }
    if (k === "tpl") {
     w = clean(JSON.parse(JSON.stringify(EV_TPL[+v])));
     render();
     return;
    }
    if (k === "icon") {
     w.icon = v;
     render();
     return;
    }
    if (k === "col") {
     w.color = v;
     render();
     return;
    }
    if (k === "n") {
     w.dur.n = Math.max(1, Math.min(999, (w.dur.n || 1) + +b.dataset.d));
     render();
     return;
    }
    if (k === "unit") {
     w.dur.unit = v;
     if (v !== "inf" && !w.dur.n) w.dur.n = 1;
     render();
     return;
    }
    if (k === "del") {
     if (b.dataset.armed !== "1") {
      b.dataset.armed = "1";
      b.textContent = "Sure?";
      return;
     }
     await real();
     await C.delItem(src);
     rr();
     close();
     C.toast("Event deleted");
     return;
    }
    if (k === "save") {
     if (!w.title.trim()) {
      C.toast("Give it a name");
      const i = s.querySelector("#eeTitle");
      i && i.focus();
      return;
     }
     await real();
     const base = src ? JSON.parse(JSON.stringify(C.byId(src.id) || src)) : {
      id: C.uid(),
      kind: "event",
      campaignIds: [ camp() ],
      active: false,
      secret: true,
      created: Date.now(),
      createdBy: C.state.me || null
     };
     for (const f of [ "sky", "weathers" ]) delete base[f];
     Object.assign(base, clean(w));
     if (base.active && base.dur.unit !== "inf" && base.left != null) base.left = Math.min(+base.left, base.dur.n || +base.left);
     base.updated = Date.now();
     await C.putItem(base);
     rr();
     close();
     C.toast(isNew ? "Event created. Tap it to start it" : "Saved");
     return;
    }
   });
  };
  render();
 }
 function badges(cid) {
  return active(cid).map(e => `<button class="mevb" data-evo="${esc(e.id)}" style="--ec:${safeCol(e.color)}"><span>${esc(e.icon || "✨")}</span><b>${esc(e.title)}</b></button>`).join("");
 }
 function section(c) {
  const D = C.state.role === "dm";
  const es = D ? all(c.id) : active(c.id);
  if (!es.length && !(D && C.state.canWrite)) return "";
  return `<div class="cevs"><div class="cevh"><h3>Events</h3>${D && C.state.canWrite ? `<button class="btn ghost sm" data-evnew="1">+ New event</button>` : ""}</div>${es.length ? es.map(e => `<button class="cev${e.active ? " on" : ""}" data-evo="${esc(e.id)}" style="--ec:${safeCol(e.color)}"><span class="cevi">${esc(e.icon || "✨")}</span><span class="cevt"><b>${esc(e.title)}</b><small>${e.active ? "Happening now · " + esc(left(e)) : esc(lasts(e))}</small></span>${e.active ? `<i class="evlive"></i>` : ""}</button>`).join("") : `<p class="sub">Blood moons, festivals, magic surges… make events with your own rules, then start them when they happen.</p>`}</div>`;
 }
 document.addEventListener("click", e => {
  const b = e.target.closest("[data-evo],[data-evnew]");
  if (!b) return;
  e.preventDefault();
  e.stopPropagation();
  if (b.dataset.evnew) edit(null); else view(b.dataset.evo);
 }, true);
 window.CodexEvents = {
  view: view,
  edit: edit,
  toggle: toggle,
  all: all,
  active: active,
  badges: badges,
  section: section,
  close: close
 };
})();