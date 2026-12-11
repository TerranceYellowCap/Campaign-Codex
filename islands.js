(function() {
 const C = window.Codex;
 if (!C) return;
 const esc = C.esc;
 const COLS = [ "#c0392b", "#e67e22", "#e9c46a", "#4f9a3a", "#2a9d8f", "#3f78a8", "#5b4a8a", "#b5179e", "#8a6a4a", "#6b6b6b" ];
 const LBL = {
  map: {
   one: "island",
   many: "Map islands",
   item: "map",
   hint: "Bundle maps together, like a dungeon's floors or a whole town. Tap an island name on the map bar to fold it away."
  },
  route: {
   one: "group",
   many: "Branch groups",
   item: "route",
   hint: "Group story branches, like \"Dark path\" or \"If they side with the hag\". Only routes that start a branch can be grouped; everything branching off them comes along."
  }
 };
 const camp = () => C.curCamp();
 const col = c => /^#[0-9a-f]{6}$/i.test(c || "") ? c : "#5b4a8a";
 async function real() {
  if (C.state.example) await C.exitExample(false);
 }
 function rr() {
  try {
   C.render.keep = true;
   C.render();
  } catch (e) {}
  try {
   window.CodexMap && window.CodexMap.draw && window.CodexMap.draw();
  } catch (e) {}
 }
 function list(scope, cid) {
  cid = cid || camp();
  return C.all("island").filter(i => i.scope === scope && (i.campaignIds || []).includes(cid)).sort((a, b) => (+a.order || a.created || 0) - (+b.order || b.created || 0));
 }
 const FK = "campaign-codex-isl-folded";
 function folded() {
  try {
   return JSON.parse(localStorage.getItem(FK) || "{}");
  } catch (e) {
   return {};
  }
 }
 function isFolded(id) {
  return !!folded()[id];
 }
 function toggleFold(id) {
  const f = folded();
  if (f[id]) delete f[id]; else f[id] = 1;
  try {
   localStorage.setItem(FK, JSON.stringify(f));
  } catch (e) {}
 }
 function group(scope, items, keyOf) {
  const is = list(scope);
  const byId = {};
  is.forEach(i => byId[i.id] = i);
  const out = [], seen = {};
  for (const it of items) {
   const k = keyOf ? keyOf(it) : it.island;
   const isl = k && byId[k] ? byId[k] : null;
   const key = isl ? isl.id : "_" + out.length;
   if (isl && seen[key]) {
    seen[key].items.push(it);
    continue;
   }
   const g = {
    isl: isl,
    items: [ it ]
   };
   out.push(g);
   if (isl) seen[key] = g;
  }
  const m = [];
  for (const g of out) {
   const p = m[m.length - 1];
   if (!g.isl && p && !p.isl) p.items.push(...g.items); else m.push(g);
  }
  return m;
 }
 let host = null;
 function open(html) {
  const again = !!host;
  const sc = again && host.querySelector(".sheet") ? host.querySelector(".sheet").scrollTop : 0;
  close();
  host = document.createElement("div");
  host.className = "evhost";
  host.innerHTML = `<div class="sheet-bg"${again ? ' style="animation:none"' : ""}><div class="sheet islsheet" role="dialog" aria-modal="true"${again ? ' style="animation:none"' : ""}>${html}</div></div>`;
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
 function manage(scope, getMembers) {
  const L = LBL[scope];
  let sel = null, editing = null, armed = null;
  const render = () => {
   const is = list(scope), ms = getMembers();
   if (sel && !is.some(i => i.id === sel)) sel = null;
   if (!sel && is.length) sel = is[0].id;
   const cur = is.find(i => i.id === sel);
   const s = open(`<div class="s-top"><span class="s-kind">${esc(L.many.toUpperCase())}</span><button class="x" data-il="close" aria-label="Close">×</button></div>\n  <p class="sub" style="margin-top:0">${esc(L.hint)}</p>\n  <div class="isltabs">${is.map(i => `<button class="isltab${i.id === sel ? " on" : ""}" data-il="sel" data-v="${esc(i.id)}" style="--ic:${col(i.color)}"><i></i>${esc(i.title)}<small>${ms.filter(m => m.island === i.id).length}</small></button>`).join("")}<button class="isltab add" data-il="new">+ New ${esc(L.one)}</button></div>\n  ${editing ? `<div class="islform"><input class="ttl" id="ilName" maxlength="40" placeholder="Name, e.g. ${scope === "map" ? "Sunken Keep" : "Dark path"}" value="${esc(editing.title || "")}"><div class="evcols">${COLS.map(c => `<button type="button" data-il="col" data-v="${c}" class="${editing.color === c ? "on" : ""}" style="background:${c}" aria-label="Colour ${c}"></button>`).join("")}</div><div class="s-foot" style="margin-top:10px">${editing.id ? `<button class="btn wax sm" data-il="del">${armed === "del" ? "Sure? Items stay, just ungrouped" : "Delete " + esc(L.one)}</button>` : ""}<button class="btn ghost sm" data-il="cancel">Cancel</button><button class="btn sm" data-il="save">${editing.id ? "Save" : "Create"}</button></div></div>` : ""}\n  ${cur && !editing ? `<div class="islcur" style="--ic:${col(cur.color)}"><div class="islcurh"><b>${esc(cur.title)}</b><button class="btn ghost sm" data-il="edit">Rename / colour</button></div><span class="lbl">Tap to put ${esc(L.item)}s in or out</span>\n   <div class="islmem">${ms.length ? ms.map(m => {
    const inn = m.island === cur.id, other = !inn && m.island && is.find(i => i.id === m.island);
    return `<button class="${inn ? "on" : ""}" data-il="mem" data-v="${esc(m.id)}">${inn ? "✓ " : ""}${esc(m.title)}${m.sub ? `<small>${esc(m.sub)}</small>` : ""}${other ? `<small class="oth" style="--oc:${col(other.color)}">in ${esc(other.title)}</small>` : ""}</button>`;
   }).join("") : `<p class="sub">No ${esc(L.item)}s yet.</p>`}</div></div>` : ""}\n  ${!is.length && !editing ? `<p class="sub">No ${esc(L.one)}s yet. Make one to start grouping.</p>` : ""}`);
   if (editing) {
    const n = s.querySelector("#ilName");
    n && n.focus();
   }
   s.addEventListener("click", async ev => {
    const b = ev.target.closest("[data-il]");
    if (!b) return;
    ev.stopPropagation();
    const k = b.dataset.il, v = b.dataset.v;
    const nm = s.querySelector("#ilName");
    if (editing && nm) editing.title = nm.value;
    if (k === "close") {
     close();
     return;
    }
    if (k === "sel") {
     sel = v;
     editing = null;
     armed = null;
     render();
     return;
    }
    if (k === "new") {
     editing = {
      title: "",
      color: COLS[list(scope).length % COLS.length]
     };
     armed = null;
     render();
     return;
    }
    if (k === "edit") {
     const i = C.byId(sel);
     editing = {
      id: i.id,
      title: i.title,
      color: col(i.color)
     };
     armed = null;
     render();
     return;
    }
    if (k === "cancel") {
     editing = null;
     armed = null;
     render();
     return;
    }
    if (k === "col") {
     editing.color = v;
     render();
     return;
    }
    if (k === "save") {
     const t = (editing.title || "").trim().slice(0, 40);
     if (!t) {
      C.toast("Give it a name");
      return;
     }
     await real();
     const base = editing.id ? JSON.parse(JSON.stringify(C.byId(editing.id))) : {
      id: C.uid(),
      kind: "island",
      scope: scope,
      campaignIds: [ camp() ],
      created: Date.now(),
      createdBy: C.state.me || null
     };
     base.title = t;
     base.color = col(editing.color);
     base.updated = Date.now();
     await C.putItem(base);
     sel = base.id;
     editing = null;
     rr();
     render();
     return;
    }
    if (k === "del") {
     if (armed !== "del") {
      armed = "del";
      render();
      return;
     }
     await real();
     const i = C.byId(editing.id);
     for (const m of getMembers().filter(m => m.island === editing.id)) {
      const it = C.byId(m.id);
      if (it) {
       const n = JSON.parse(JSON.stringify(it));
       delete n.island;
       n.updated = Date.now();
       await C.putItem(n);
      }
     }
     if (i) await C.delItem(i);
     editing = null;
     armed = null;
     sel = null;
     rr();
     render();
     return;
    }
    if (k === "mem") {
     await real();
     const it = C.byId(v);
     if (!it) return;
     const n = JSON.parse(JSON.stringify(it));
     if (n.island === sel) delete n.island; else n.island = sel;
     n.updated = Date.now();
     await C.putItem(n);
     rr();
     render();
     return;
    }
   });
  };
  render();
 }
 window.CodexIslands = {
  list: list,
  group: group,
  isFolded: isFolded,
  toggleFold: toggleFold,
  manage: manage,
  col: col,
  close: close
 };
})();