(function() {
 "use strict";
 const C = window.Codex;
 if (!C) return;
 const esc = C.esc, LK = (C.LKEY || "campaign-codex-v1") + "-dice";
 const SETS = {
  crimson: {
   n: "Crimson",
   a: "#7a1414",
   b: "#d94a3a",
   t: "#fff1dc"
  },
  gold: {
   n: "Gold",
   a: "#7a5410",
   b: "#f0c35a",
   t: "#2b1d0e"
  },
  ivory: {
   n: "Ivory",
   a: "#b9ab88",
   b: "#fffaf0",
   t: "#3a2a18"
  },
  obsidian: {
   n: "Obsidian",
   a: "#0b0b10",
   b: "#3c3c4a",
   t: "#e9c46a"
  },
  emerald: {
   n: "Emerald",
   a: "#0b3f27",
   b: "#34b374",
   t: "#eafff2"
  },
  sapphire: {
   n: "Sapphire",
   a: "#10225a",
   b: "#4a86e8",
   t: "#eef4ff"
  },
  amethyst: {
   n: "Amethyst",
   a: "#341858",
   b: "#9a66e6",
   t: "#f6ecff"
  },
  ember: {
   n: "Ember",
   a: "#5a1a00",
   b: "#ff8a2a",
   t: "#fff6d8"
  }
 };
 const SIDES = [ 4, 6, 8, 10, 12, 20, 100 ];
 let pref = {};
 try {
  pref = JSON.parse(localStorage.getItem(LK) || "{}") || {};
 } catch (e) {}
 const D = {
  pool: {},
  mod: 0,
  adv: 0,
  label: "",
  set: SETS[pref.set] ? pref.set : "crimson",
  others: pref.others !== false,
  log: [],
  room: null
 };
 const savePref = () => {
  try {
   localStorage.setItem(LK, JSON.stringify({
    set: D.set,
    others: D.others
   }));
  } catch (e) {}
 };
 const rnd = s => 1 + Math.floor(Math.random() * s);
 function poly(n, r, rot) {
  const p = [];
  for (let i = 0; i < n; i++) {
   const a = rot + i * 2 * Math.PI / n;
   p.push([ Math.cos(a) * r, Math.sin(a) * r ]);
  }
  return p;
 }
 function shapeOf(s, r) {
  if (s === 4) return {
   out: poly(3, r * 1.15, -Math.PI / 2),
   lines: []
  };
  if (s === 6) {
   const q = r * .82;
   return {
    out: [ [ -q, -q ], [ q, -q ], [ q, q ], [ -q, q ] ],
    lines: [],
    round: r * .18
   };
  }
  if (s === 8) {
   const o = [ [ 0, -r * 1.1 ], [ r * .9, 0 ], [ 0, r * 1.1 ], [ -r * .9, 0 ] ];
   return {
    out: o,
    lines: [ [ o[1], o[3] ] ]
   };
  }
  if (s === 10 || s === 100) {
   const o = [ [ 0, -r * 1.1 ], [ r * .95, -r * .15 ], [ 0, r * 1.05 ], [ -r * .95, -r * .15 ] ];
   return {
    out: o,
    lines: [ [ [ -r * .95, -r * .15 ], [ 0, r * .25 ] ], [ [ r * .95, -r * .15 ], [ 0, r * .25 ] ], [ [ 0, r * .25 ], [ 0, r * 1.05 ] ] ]
   };
  }
  if (s === 12) {
   const o = poly(5, r * 1.08, -Math.PI / 2);
   const i = poly(5, r * .55, -Math.PI / 2);
   return {
    out: o,
    lines: o.map((p, k) => [ p, i[k] ]),
    inner: i
   };
  }
  const o = poly(6, r * 1.1, -Math.PI / 2);
  const t = [ [ 0, -r * .6 ], [ r * .55, r * .38 ], [ -r * .55, r * .38 ] ];
  return {
   out: o,
   lines: [ [ o[0], t[0] ], [ o[1], t[1] ], [ o[2], t[1] ], [ o[3], t[1] ], [ o[3], t[2] ], [ o[4], t[2] ], [ o[5], t[0] ], [ o[5], t[2] ], [ o[1], t[0] ] ],
   inner: t
  };
 }
 function trace(ctx, pts) {
  ctx.beginPath();
  pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
  ctx.closePath();
 }
 function drawDie(ctx, d, set) {
  const S = SETS[set] || SETS.crimson, r = d.r;
  ctx.save();
  ctx.translate(d.x, d.y);
  ctx.rotate(d.a);
  const sq = d.moving ? .62 + .38 * Math.abs(Math.cos(d.a * 1.7)) : 1;
  ctx.scale(sq * (d.pop || 1), d.pop || 1);
  const sh = shapeOf(d.s, r);
  ctx.shadowColor = "rgba(0,0,0,.45)";
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 6;
  const g = ctx.createLinearGradient(-r, -r, r, r);
  g.addColorStop(0, S.b);
  g.addColorStop(1, S.a);
  ctx.fillStyle = g;
  if (sh.round) {
   const q = sh.out[1][0], k = sh.round;
   ctx.beginPath();
   ctx.moveTo(-q + k, -q);
   ctx.arcTo(q, -q, q, q, k);
   ctx.arcTo(q, q, -q, q, k);
   ctx.arcTo(-q, q, -q, -q, k);
   ctx.arcTo(-q, -q, q, -q, k);
   ctx.closePath();
  } else trace(ctx, sh.out);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = "rgba(255,255,255,.35)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.strokeStyle = "rgba(0,0,0,.25)";
  ctx.lineWidth = 1.2;
  for (const l of sh.lines) {
   ctx.beginPath();
   ctx.moveTo(l[0][0], l[0][1]);
   ctx.lineTo(l[1][0], l[1][1]);
   ctx.stroke();
  }
  if (sh.inner) {
   trace(ctx, sh.inner);
   ctx.fillStyle = "rgba(255,255,255,.08)";
   ctx.fill();
  }
  const hl = ctx.createRadialGradient(-r * .35, -r * .45, 0, -r * .35, -r * .45, r * 1.1);
  hl.addColorStop(0, "rgba(255,255,255,.35)");
  hl.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = hl;
  trace(ctx, sh.out);
  ctx.fill();
  ctx.rotate(-d.a);
  const txt = d.s === 100 && d.shown != null ? String(d.shown) + "%" : String(d.shown != null ? d.shown : "");
  ctx.fillStyle = S.t;
  ctx.font = `700 ${Math.round(r * (d.s === 4 ? .62 : txt.length > 2 ? .5 : .72))}px Cinzel, Georgia, serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(0,0,0,.5)";
  ctx.shadowBlur = 3;
  ctx.fillText(txt, 0, d.s === 4 ? r * .18 : d.s === 10 || d.s === 100 ? -r * .08 : 2);
  if (d.drop) {
   ctx.restore();
   ctx.save();
   ctx.translate(d.x, d.y);
   ctx.globalAlpha = .85;
   ctx.strokeStyle = "#e0443a";
   ctx.lineWidth = 4;
   ctx.beginPath();
   ctx.moveTo(-r * .8, -r * .8);
   ctx.lineTo(r * .8, r * .8);
   ctx.stroke();
  }
  ctx.restore();
 }
 let stageEl = null, queue = Promise.resolve();
 function stage() {
  if (stageEl && stageEl.isConnected) return stageEl;
  stageEl = document.createElement("div");
  stageEl.className = "dstage";
  stageEl.innerHTML = `<canvas></canvas><div class="dres" hidden></div>`;
  document.body.appendChild(stageEl);
  return stageEl;
 }
 function animate(res) {
  return queue = queue.then(() => new Promise(done => {
   const st = stage(), cv = st.querySelector("canvas"), card = st.querySelector(".dres");
   st.classList.add("on");
   card.hidden = true;
   card.className = "dres";
   const dpr = window.devicePixelRatio || 1, W = window.innerWidth, H = window.innerHeight;
   cv.width = W * dpr;
   cv.height = H * dpr;
   cv.style.width = W + "px";
   cv.style.height = H + "px";
   const ctx = cv.getContext("2d");
   ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
   const n = res.dice.length, r = Math.max(24, Math.min(44, Math.min(W, H) * .075 * (n > 6 ? .75 : 1)));
   const ds = res.dice.map((d, i) => {
    const tx = W * (.2 + .6 * Math.random()), ty = H * (.25 + .4 * Math.random());
    const sx = W * (.3 + .4 * Math.random()), sy = H + r * 2;
    const T = .55 + Math.random() * .25;
    return {
     s: d.s,
     v: d.v,
     drop: false,
     dropFinal: d.drop,
     x: sx,
     y: sy,
     vx: (tx - sx) / T * 1.3,
     vy: (ty - sy) / T * 1.3,
     a: Math.random() * 6,
     va: (Math.random() < .5 ? -1 : 1) * (10 + Math.random() * 10),
     r: r,
     moving: true,
     shown: rnd(d.s),
     tick: 0,
     pop: 1
    };
   });
   const sparks = [];
   let last = 0, t0 = 0, settledAt = 0, closed = false;
   const finish = () => {
    if (closed) return;
    closed = true;
    st.classList.remove("on");
    setTimeout(() => {
     ctx.clearRect(0, 0, W, H);
     card.hidden = true;
    }, 300);
    st.onclick = null;
    done();
   };
   const showCard = () => {
    const S = SETS[res.set] || SETS.crimson;
    const nat = res.nat;
    card.hidden = false;
    card.className = "dres show" + (nat === 20 ? " crit" : nat === 1 ? " fail" : "");
    const parts = res.dice.map(d => `<span class="${d.drop ? "drop" : ""}">${d.s === 100 ? "d%" : "d" + d.s} <b>${d.v}</b></span>`).join("");
    card.innerHTML = `${res.who ? `<div class="dwho">${esc(res.who)}${res.label ? ` · ${esc(res.label)}` : ""}</div>` : res.label ? `<div class="dwho">${esc(res.label)}</div>` : ""}${nat === 20 ? `<div class="dnat">NATURAL 20!</div>` : nat === 1 ? `<div class="dnat">NATURAL 1</div>` : ""}<div class="dtot" style="--dc:${S.b}">${res.total}</div><div class="dparts">${parts}${res.mod ? `<span>${res.mod > 0 ? "+" : "−"} <b>${Math.abs(res.mod)}</b></span>` : ""}${res.adv ? `<span class="tag">${res.adv > 0 ? "Advantage" : "Disadvantage"}</span>` : ""}</div>`;
    if (nat === 20) for (let i = 0; i < 70; i++) {
     const a = Math.random() * 6.283, v = 200 + Math.random() * 420;
     sparks.push({
      x: W / 2,
      y: H * .42,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 120,
      life: 1,
      c: Math.random() < .5 ? "#ffe08a" : "#fff"
     });
    }
    if (nat === 1 && st.animate) st.animate([ {
     transform: "translate(0,0)"
    }, {
     transform: "translate(-8px,0)"
    }, {
     transform: "translate(8px,0)"
    }, {
     transform: "translate(-5px,0)"
    }, {
     transform: "translate(0,0)"
    } ], {
     duration: 380
    });
   };
   st.onclick = () => {
    if (settledAt) finish();
   };
   const frame = t => {
    if (closed) return;
    if (!t0) t0 = t;
    const dt = last ? Math.min(.033, (t - last) / 1e3) : .016;
    last = t;
    ctx.clearRect(0, 0, W, H);
    let moving = 0;
    for (const d of ds) {
     if (d.moving) {
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.a += d.va * dt;
      const f = Math.pow(.12, dt);
      d.vx *= f;
      d.vy *= f;
      d.va *= Math.pow(.2, dt);
      if (d.x < r) {
       d.x = r;
       d.vx = Math.abs(d.vx) * .6;
      }
      if (d.x > W - r) {
       d.x = W - r;
       d.vx = -Math.abs(d.vx) * .6;
      }
      if (d.y < r + 60) {
       d.y = r + 60;
       d.vy = Math.abs(d.vy) * .6;
      }
      if (d.y > H - r && t - t0 > 350) {
       d.y = H - r;
       d.vy = -Math.abs(d.vy) * .6;
      }
      d.tick += dt;
      if (d.tick > .07) {
       d.tick = 0;
       d.shown = rnd(d.s);
      }
      const sp = Math.hypot(d.vx, d.vy);
      if (sp < 45 && t - t0 > 650 || t - t0 > 2200) {
       d.moving = false;
       d.shown = d.v;
       d.popT = t;
       d.drop = d.dropFinal;
      } else moving++;
     } else if (d.popT) {
      const k = (t - d.popT) / 260;
      d.pop = k < 1 ? 1 + .25 * Math.sin(k * Math.PI) : 1;
     }
    }
    for (let i = 0; i < ds.length; i++) for (let j = i + 1; j < ds.length; j++) {
     const a = ds[i], b = ds[j];
     const dx = b.x - a.x, dy = b.y - a.y, dd = Math.hypot(dx, dy) || 1, min = r * 2;
     if (dd < min) {
      const p = (min - dd) / 2, nx = dx / dd, ny = dy / dd;
      a.x -= nx * p;
      a.y -= ny * p;
      b.x += nx * p;
      b.y += ny * p;
      if (a.moving && b.moving) {
       const tv = a.vx;
       a.vx = b.vx * .8;
       b.vx = tv * .8;
       const tw = a.vy;
       a.vy = b.vy * .8;
       b.vy = tw * .8;
      }
     }
    }
    for (const d of ds) drawDie(ctx, d, res.set);
    for (const s of sparks) {
     s.x += s.vx * dt;
     s.y += s.vy * dt;
     s.vy += 500 * dt;
     s.life -= dt * .8;
     if (s.life <= 0) continue;
     ctx.globalAlpha = s.life;
     ctx.fillStyle = s.c;
     ctx.beginPath();
     ctx.arc(s.x, s.y, 3, 0, 6.283);
     ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (!moving && !settledAt) {
     settledAt = t;
     setTimeout(showCard, 180);
    }
    if (settledAt && t - settledAt > (res.nat === 20 || res.nat === 1 ? 3200 : 2400)) {
     finish();
     return;
    }
    requestAnimationFrame(frame);
   };
   requestAnimationFrame(frame);
  }));
 }
 function parse(expr) {
  const out = {
   dice: [],
   mod: 0
  };
  String(expr || "").replace(/\s+/g, "").replace(/([+-]?)(\d*)d(\d+|%)|([+-]?)(\d+)/gi, (m, s1, n, f, s2, k) => {
   if (f) {
    const sides = f === "%" ? 100 : +f;
    if (SIDES.includes(sides) || sides > 1) out.dice.push({
     s: Math.min(1e3, sides),
     n: Math.min(50, +(n || 1))
    });
   } else if (k) out.mod += (s2 === "-" ? -1 : 1) * +k;
   return "";
  });
  return out;
 }
 function exprOf(spec) {
  const parts = (spec.dice || []).filter(d => d.n > 0).map(d => `${d.n}${d.s === 100 ? "d%" : "d" + d.s}`);
  let e = parts.join(" + ");
  if (spec.mod) e += (e ? ` ${spec.mod > 0 ? "+" : "−"} ` : spec.mod < 0 ? "−" : "") + Math.abs(spec.mod);
  return e || "0";
 }
 async function roll(spec) {
  spec = spec || {};
  const dice = [];
  let adv = +spec.adv || 0;
  const groups = (spec.dice || []).filter(d => d.n > 0);
  const onlyD20 = groups.length === 1 && groups[0].s === 20 && groups[0].n === 1;
  if (!onlyD20) adv = 0;
  if (adv) {
   const a = rnd(20), b = rnd(20);
   const keepA = adv > 0 ? a >= b : a <= b;
   dice.push({
    s: 20,
    v: a,
    drop: !keepA
   }, {
    s: 20,
    v: b,
    drop: keepA
   });
  } else for (const g of groups) for (let i = 0; i < g.n; i++) dice.push({
   s: g.s,
   v: rnd(g.s)
  });
  const mod = +spec.mod || 0;
  const total = dice.filter(d => !d.drop).reduce((a, d) => a + d.v, 0) + mod;
  const kept20 = dice.filter(d => d.s === 20 && !d.drop);
  const nat = kept20.length === 1 && dice.filter(d => !d.drop).length === 1 ? kept20[0].v : null;
  const res = {
   dice: dice,
   mod: mod,
   total: total,
   adv: adv,
   nat: nat === 20 || nat === 1 ? nat : null,
   label: String(spec.label || "").slice(0, 60),
   who: String(spec.who || C.myName && C.myName() || "").slice(0, 40),
   set: spec.set || D.set,
   expr: exprOf({
    dice: groups,
    mod: mod
   }),
   at: Date.now()
  };
  logAdd(res);
  try {
   D.room && D.room.emit("dice", res);
  } catch (e) {}
  if (spec.silent) return res;
  await animate(res);
  return res;
 }
 function quick(expr, label, extra) {
  const p = parse(expr);
  return roll(Object.assign({
   dice: p.dice,
   mod: p.mod,
   label: label
  }, extra || {}));
 }
 function logAdd(r) {
  D.log.unshift(r);
  D.log = D.log.slice(0, 40);
  const l = document.querySelector("#dLog");
  if (l) l.innerHTML = logHtml();
 }
 function logHtml() {
  return D.log.length ? D.log.map(r => `<div class="dl${r.nat === 20 ? " crit" : r.nat === 1 ? " fail" : ""}"><b>${esc(r.total)}</b><span>${esc(r.who || "You")}${r.label ? ` · ${esc(r.label)}` : ""}<small>${esc(r.expr)}${r.adv ? r.adv > 0 ? " · adv" : " · dis" : ""} → ${r.dice.map(d => d.drop ? `<s>${d.v}</s>` : d.v).join(", ")}</small></span></div>`).join("") : `<p class="dempty">No rolls yet.</p>`;
 }
 (async () => {
  try {
   if (!window.claude || !window.claude.use) return;
   const r = await window.claude.use("room");
   if (!r) return;
   D.room = r;
   r.on("dice", d => {
    try {
     if (!d || !Array.isArray(d.dice) || d.dice.length > 60) return;
     const clean = {
      dice: d.dice.slice(0, 60).map(x => ({
       s: Math.max(2, Math.min(1e3, +x.s || 20)),
       v: Math.max(0, Math.min(1e3, +x.v || 0)),
       drop: !!x.drop
      })),
      mod: Math.max(-999, Math.min(999, +d.mod || 0)),
      total: Math.max(-9999, Math.min(99999, +d.total || 0)),
      adv: Math.sign(+d.adv || 0),
      nat: d.nat === 20 || d.nat === 1 ? d.nat : null,
      label: String(d.label || "").slice(0, 60),
      who: String(d.who || "Someone").slice(0, 40),
      set: SETS[d.set] ? d.set : "crimson",
      expr: String(d.expr || "").slice(0, 80),
      at: Date.now()
     };
     logAdd(clean);
     if (D.others) animate(clean);
    } catch (e) {}
   });
  } catch (e) {}
 })();
 let tray = null;
 function dieIcon(s) {
  const sh = shapeOf(s === 100 ? 10 : s, 14);
  const pts = sh.out.map(p => `${(p[0] + 18).toFixed(1)},${(p[1] + 18).toFixed(1)}`).join(" ");
  return `<svg viewBox="0 0 36 36"><polygon points="${pts}" fill="currentColor" fill-opacity=".18" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>${(sh.lines || []).slice(0, 4).map(l => `<line x1="${l[0][0] + 18}" y1="${l[0][1] + 18}" x2="${l[1][0] + 18}" y2="${l[1][1] + 18}" stroke="currentColor" stroke-width="1" opacity=".5"/>`).join("")}</svg>`;
 }
 function pool() {
  return SIDES.filter(s => D.pool[s] > 0).map(s => ({
   s: s,
   n: D.pool[s]
  }));
 }
 function open(preset) {
  if (preset) {
   D.pool = {};
   const p = parse(preset.expr || "");
   p.dice.forEach(d => D.pool[d.s] = (D.pool[d.s] || 0) + d.n);
   D.mod = p.mod;
   D.label = preset.label || "";
  }
  if (!tray) {
   tray = document.createElement("div");
   tray.className = "dtray-bg";
   document.body.appendChild(tray);
   tray.addEventListener("pointerdown", e => {
    if (e.target === tray) close();
   });
   tray.addEventListener("click", click);
   tray.addEventListener("input", e => {
    if (e.target.id === "dLabel") D.label = e.target.value;
    if (e.target.id === "dMod") {
     D.mod = parseInt(e.target.value, 10) || 0;
     sum();
    }
   });
  }
  tray.hidden = false;
  draw();
 }
 function close() {
  if (tray) tray.hidden = true;
 }
 function sum() {
  const el = tray && tray.querySelector("#dSum");
  if (!el) return;
  const p = pool();
  el.innerHTML = p.length ? p.map(d => `<button class="dchip" data-dk="rm" data-s="${d.s}">${d.n}${d.s === 100 ? "d%" : "d" + d.s}<i>×</i></button>`).join("") + (D.mod ? `<span class="dmodc">${D.mod > 0 ? "+" : "−"}${Math.abs(D.mod)}</span>` : "") : `<span class="dhint">Tap dice to add them</span>`;
  const adv = tray.querySelector("#dAdv");
  if (adv) adv.hidden = !(p.length === 1 && p[0].s === 20 && p[0].n === 1);
  const go = tray.querySelector("[data-dk=roll]");
  if (go) go.disabled = !p.length;
 }
 function draw() {
  const S = SETS[D.set];
  const dsc = tray.querySelector(".dtray");
  const dst = dsc ? dsc.scrollTop : 0;
  tray.innerHTML = `<div class="dtray${dsc ? " calm" : ""}" role="dialog" aria-label="Dice"><div class="s-top"><span class="s-kind">DICE</span><button class="x" data-dk="close" aria-label="Close">×</button></div>\n <div class="dset" style="color:${S.b}">${SIDES.map(s => `<button class="dbtn" data-dk="add" data-s="${s}">${dieIcon(s)}<span>${s === 100 ? "d%" : "d" + s}</span>${D.pool[s] ? `<i class="cnt">${D.pool[s]}</i>` : ""}</button>`).join("")}</div>\n <div class="dsum" id="dSum"></div>\n <div class="drow2"><span class="lbl">Modifier</span><div class="stepper"><button type="button" data-dk="mod" data-d="-1" aria-label="Lower modifier">−</button><input id="dMod" type="number" inputmode="numeric" value="${D.mod}" aria-label="Modifier"><button type="button" data-dk="mod" data-d="1" aria-label="Raise modifier">+</button></div></div>\n <div class="seg" id="dAdv" hidden>${[ [ -1, "Disadvantage" ], [ 0, "Normal" ], [ 1, "Advantage" ] ].map(([v, l]) => `<button type="button" class="${D.adv === v ? "on" : ""}" data-dk="adv" data-v="${v}">${l}</button>`).join("")}</div>\n <input class="ln" id="dLabel" placeholder="What's it for? (optional)" value="${esc(D.label)}" style="margin-top:10px">\n <div class="dcols">${Object.entries(SETS).map(([k, s]) => `<button class="dcol${D.set === k ? " on" : ""}" data-dk="set" data-v="${k}" style="background:linear-gradient(135deg,${s.b},${s.a})" aria-label="${s.n} dice" title="${s.n}"></button>`).join("")}</div>\n <div class="dgo"><button class="btn ghost sm" data-dk="clear">Clear</button><button class="btn droll" data-dk="roll">Roll</button></div>\n <div class="dlogh"><span class="lbl">Recent rolls</span><button class="msc2${D.others ? " on" : ""}" data-dk="others">${D.others ? "Showing" : "Hiding"} others' rolls</button></div><div class="dlog" id="dLog">${logHtml()}</div></div>`;
  if (dsc) {
   const nd = tray.querySelector(".dtray");
   if (nd) nd.scrollTop = dst;
  }
  sum();
 }
 async function click(e) {
  const b = e.target.closest("[data-dk]");
  if (!b) return;
  e.stopPropagation();
  const k = b.dataset.dk;
  if (k === "close") {
   close();
   return;
  }
  if (k === "add") {
   const s = +b.dataset.s;
   D.pool[s] = Math.min(20, (D.pool[s] || 0) + 1);
   const c = b.querySelector(".cnt");
   if (c) c.textContent = D.pool[s]; else b.insertAdjacentHTML("beforeend", `<i class="cnt">${D.pool[s]}</i>`);
   b.animate && b.animate([ {
    transform: "scale(.9) rotate(-8deg)"
   }, {
    transform: "scale(1)"
   } ], {
    duration: 200
   });
   sum();
   return;
  }
  if (k === "rm") {
   const s = +b.dataset.s;
   D.pool[s] = Math.max(0, (D.pool[s] || 0) - 1);
   draw();
   return;
  }
  if (k === "mod") {
   D.mod += +b.dataset.d;
   tray.querySelector("#dMod").value = D.mod;
   sum();
   return;
  }
  if (k === "adv") {
   D.adv = +b.dataset.v;
   tray.querySelectorAll("[data-dk=adv]").forEach(x => x.classList.toggle("on", x === b));
   return;
  }
  if (k === "set") {
   D.set = b.dataset.v;
   savePref();
   draw();
   return;
  }
  if (k === "others") {
   D.others = !D.others;
   savePref();
   draw();
   return;
  }
  if (k === "clear") {
   D.pool = {};
   D.mod = 0;
   D.adv = 0;
   D.label = "";
   draw();
   return;
  }
  if (k === "roll") {
   const p = pool();
   if (!p.length) return;
   close();
   await roll({
    dice: p,
    mod: D.mod,
    adv: D.adv,
    label: D.label
   });
   return;
  }
 }
 window.CodexDice = {
  open: open,
  roll: roll,
  quick: quick,
  parse: parse,
  close: close
 };
})();