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
 const PHI = (1 + Math.sqrt(5)) / 2;
 const vsub = (a, b) => [ a[0] - b[0], a[1] - b[1], a[2] - b[2] ];
 const vadd = (a, b) => [ a[0] + b[0], a[1] + b[1], a[2] + b[2] ];
 const vmul = (a, k) => [ a[0] * k, a[1] * k, a[2] * k ];
 const vdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
 const vcross = (a, b) => [ a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0] ];
 const vlen = a => Math.hypot(a[0], a[1], a[2]);
 const vnorm = a => {
  const l = vlen(a) || 1;
  return [ a[0] / l, a[1] / l, a[2] / l ];
 };
 const qmul = (a, b) => [ a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2] ];
 const qnorm = q => {
  const l = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
  return [ q[0] / l, q[1] / l, q[2] / l, q[3] / l ];
 };
 const qaxis = (ax, an) => {
  const s = Math.sin(an / 2);
  return [ ax[0] * s, ax[1] * s, ax[2] * s, Math.cos(an / 2) ];
 };
 const qrot = (q, v) => {
  const t = vmul(vcross([ q[0], q[1], q[2] ], v), 2);
  return vadd(vadd(v, vmul(t, q[3])), vcross([ q[0], q[1], q[2] ], t));
 };
 const qfrom = (a, b) => {
  const d = vdot(a, b);
  if (d < -.9999) return qaxis(Math.abs(a[0]) < .9 ? vnorm(vcross(a, [ 1, 0, 0 ])) : vnorm(vcross(a, [ 0, 1, 0 ])), Math.PI);
  const c = vcross(a, b);
  return qnorm([ c[0], c[1], c[2], 1 + d ]);
 };
 const qslerp = (a, b, t) => {
  let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  if (d < 0) {
   b = [ -b[0], -b[1], -b[2], -b[3] ];
   d = -d;
  }
  return qnorm([ a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t ]);
 };
 function hull(verts, normals) {
  return normals.map(n => {
   n = vnorm(n);
   const mx = Math.max(...verts.map(v => vdot(n, v)));
   const idx = verts.map((v, i) => i).filter(i => vdot(n, verts[i]) > mx - 1e-3);
   const c = vmul(idx.reduce((a, i) => vadd(a, verts[i]), [ 0, 0, 0 ]), 1 / idx.length);
   const u = vnorm(vsub(verts[idx[0]], c)), w = vcross(n, u);
   idx.sort((a, b) => Math.atan2(vdot(vsub(verts[a], c), w), vdot(vsub(verts[a], c), u)) - Math.atan2(vdot(vsub(verts[b], c), w), vdot(vsub(verts[b], c), u)));
   return {
    idx: idx,
    n: n
   };
  });
 }
 const GEO = {};
 function geo(kind) {
  if (GEO[kind]) return GEO[kind];
  let verts, faces;
  if (kind === 4) {
   verts = [ [ 1, 1, 1 ], [ 1, -1, -1 ], [ -1, 1, -1 ], [ -1, -1, 1 ] ];
   faces = hull(verts, verts.map(v => vmul(v, -1)));
  } else if (kind === 6) {
   verts = [];
   for (const x of [ -1, 1 ]) for (const y of [ -1, 1 ]) for (const z of [ -1, 1 ]) verts.push([ x, y, z ]);
   faces = hull(verts, [ [ 1, 0, 0 ], [ -1, 0, 0 ], [ 0, 1, 0 ], [ 0, -1, 0 ], [ 0, 0, 1 ], [ 0, 0, -1 ] ]);
  } else if (kind === 8) {
   verts = [ [ 1, 0, 0 ], [ -1, 0, 0 ], [ 0, 1, 0 ], [ 0, -1, 0 ], [ 0, 0, 1 ], [ 0, 0, -1 ] ];
   const ns = [];
   for (const x of [ -1, 1 ]) for (const y of [ -1, 1 ]) for (const z of [ -1, 1 ]) ns.push([ x, y, z ]);
   faces = hull(verts, ns);
  } else if (kind === 12) {
   verts = [];
   for (const x of [ -1, 1 ]) for (const y of [ -1, 1 ]) for (const z of [ -1, 1 ]) verts.push([ x, y, z ]);
   for (const a of [ -1, 1 ]) for (const b of [ -1, 1 ]) verts.push([ 0, a / PHI, b * PHI ], [ a / PHI, b * PHI, 0 ], [ b * PHI, 0, a / PHI ]);
   const ns = [];
   for (const a of [ -1, 1 ]) for (const b of [ -1, 1 ]) ns.push([ 0, a * PHI, b ], [ a * PHI, b, 0 ], [ b, 0, a * PHI ]);
   faces = hull(verts, ns);
  } else if (kind === 20) {
   verts = [];
   for (const a of [ -1, 1 ]) for (const b of [ -1, 1 ]) verts.push([ 0, a, b * PHI ], [ a, b * PHI, 0 ], [ b * PHI, 0, a ]);
   const ns = [];
   for (const x of [ -1, 1 ]) for (const y of [ -1, 1 ]) for (const z of [ -1, 1 ]) ns.push([ x, y, z ]);
   for (const a of [ -1, 1 ]) for (const b of [ -1, 1 ]) ns.push([ 0, a * PHI, b / PHI ], [ a * PHI, b / PHI, 0 ], [ b / PHI, 0, a * PHI ]);
   faces = hull(verts, ns);
  } else {
   const a = .12, ang = i => i * Math.PI * 2 / 5;
   const P = (i, y, off) => [ Math.cos(ang(i) + off), y, Math.sin(ang(i) + off) ];
   const U = i => P(i % 5, a, 0), L = i => P(i % 5, -a, Math.PI / 5);
   let lo = a + .05, hi = 4;
   for (let k = 0; k < 40; k++) {
    const h = (lo + hi) / 2, T = [ 0, h, 0 ], nn = vcross(vsub(U(0), T), vsub(U(1), T));
    if (vdot(nn, vsub(L(0), T)) > 0) lo = h; else hi = h;
   }
   const h = (lo + hi) / 2;
   verts = [ [ 0, h, 0 ], [ 0, -h, 0 ] ];
   for (let i = 0; i < 5; i++) verts.push(U(i));
   for (let i = 0; i < 5; i++) verts.push(L(i));
   faces = [];
   for (let i = 0; i < 5; i++) faces.push({
    idx: [ 0, 2 + (i + 1) % 5, 7 + i, 2 + i ]
   });
   for (let i = 0; i < 5; i++) faces.push({
    idx: [ 1, 7 + i, 2 + (i + 1) % 5, 7 + (i + 1) % 5 ]
   });
   faces.forEach(f => {
    const p = f.idx.map(k => verts[k]);
    f.n = vnorm(vcross(vsub(p[1], p[0]), vsub(p[2], p[0])));
    const c = vmul(p.reduce((s2, v) => vadd(s2, v), [ 0, 0, 0 ]), .25);
    if (vdot(f.n, c) < 0) f.n = vmul(f.n, -1);
   });
  }
  const R = Math.max(...verts.map(vlen));
  verts = verts.map(v => vmul(v, 1 / R));
  faces.forEach(f => {
   const p = f.idx.map(k => verts[k]);
   f.c = vmul(p.reduce((s2, v) => vadd(s2, v), [ 0, 0, 0 ]), 1 / p.length);
   if (kind === 6) f.u = vnorm(vsub(vadd(p[0], p[1]), vmul(f.c, 2))); else if (p.length === 4) f.u = vnorm(vsub(p[0], p[2])); else f.u = vnorm(vsub(p[0], f.c));
   f.u = vnorm(vsub(f.u, vmul(f.n, vdot(f.u, f.n))));
   f.fs = vlen(vsub(p[0], f.c));
  });
  return GEO[kind] = {
   verts: verts,
   faces: faces
  };
 }
 const kindOf = s => s === 4 ? 4 : s === 6 ? 6 : s === 8 ? 8 : s === 10 || s === 100 ? 10 : s === 12 ? 12 : s === 20 ? 20 : s < 6 ? 6 : s < 8 ? 8 : s < 12 ? 12 : 20;
 function labelsFor(d) {
  const g = geo(kindOf(d.s)), F = g.faces.length, L = [];
  if (d.s === 100) for (let i = 0; i < F; i++) L.push(i === 9 ? "00" : String((i + 1) * 10)); else if (d.s === 6 && F === 6) [ 1, 6, 2, 5, 3, 4 ].forEach(v => L.push(String(v))); else if (d.s <= F && d.s >= 4) for (let i = 0; i < F; i++) L.push(String(i % d.s + 1)); else for (let i = 0; i < F; i++) L.push(String(1 + Math.floor(Math.random() * d.s)));
  const want = String(d.v);
  let top = L.indexOf(want);
  if (top < 0) {
   top = Math.floor(Math.random() * F);
   L[top] = want;
  }
  d.top = top;
  return L;
 }
 function setTop(d) {
  const g = geo(kindOf(d.s)), f = g.faces[d.top];
  const q1 = qfrom(f.n, [ 0, 0, 1 ]), u = qrot(q1, f.u);
  const roll = Math.atan2(u[0], u[1]) + (Math.random() - .5) * .5;
  return qmul(qaxis([ 0, 0, 1 ], roll), q1);
 }
 const LIGHT = vnorm([ -.45, .65, .62 ]);
 const mix = (a, b, t) => {
  const pa = [ 1, 3, 5 ].map(i => parseInt(a.slice(i, i + 2), 16)), pb = [ 1, 3, 5 ].map(i => parseInt(b.slice(i, i + 2), 16));
  return pa.map((v, i) => Math.round(v + (pb[i] - v) * Math.max(0, Math.min(1, t))));
 };
 const shade = (c, k) => c.map(v => Math.max(0, Math.min(255, Math.round(v * k))));
 const rgb = c => `rgb(${c[0]},${c[1]},${c[2]})`;
 function drawDie(ctx, d, set) {
  const S = SETS[set] || SETS.crimson, K = kindOf(d.s), g = geo(K), r = d.r * (K === 6 ? .8 : 1.02);
  if (!d.labels) d.labels = labelsFor(d);
  const q = d.q, h = d.h || 0, CAM = 5, rotated = g.verts.map(v => qrot(q, v));
  const P = v => {
   const k = CAM / (CAM - v[2]);
   return [ v[0] * k * r, -v[1] * k * r ];
  };
  const pts = rotated.map(P);
  ctx.save();
  ctx.translate(d.x, d.y);
  const air = Math.min(1, h / 220), sc = (d.pop || 1) * (1 + h / 650);
  const sg = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.5);
  sg.addColorStop(0, `rgba(0,0,0,${.5 * (1 - air * .7)})`);
  sg.addColorStop(.6, `rgba(0,0,0,${.22 * (1 - air * .7)})`);
  sg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.save();
  ctx.translate(0, r * .78);
  ctx.scale(1 + air * .3, .3 * (1 + air * .3));
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.5, 0, 6.283);
  ctx.fill();
  ctx.restore();
  ctx.translate(0, -h * .55);
  ctx.scale(sc, sc);
  const vis = [];
  g.faces.forEach((f, i) => {
   const n = qrot(q, f.n), c = qrot(q, f.c), cam = [ -c[0], -c[1], CAM - c[2] ];
   if (vdot(n, cam) > .015) vis.push([ f, i, n, c ]);
  });
  vis.sort((a, b) => a[3][2] - b[3][2]);
  const H = vnorm(vadd(LIGHT, [ 0, 0, 1 ]));
  const base = mix(S.a, S.b, .55);
  for (const [f, i, n, c] of vis) {
   const dif = Math.max(0, vdot(n, LIGHT)), spec = Math.pow(Math.max(0, vdot(n, H)), 22);
   const col = shade(base, .5 + dif * .75);
   const sp = f.idx.map(k => pts[k]);
   const cx = sp.reduce((a, p) => a + p[0], 0) / sp.length, cy = sp.reduce((a, p) => a + p[1], 0) / sp.length;
   const path = (arr, k) => {
    ctx.beginPath();
    arr.forEach((p, j) => {
     const x = cx + (p[0] - cx) * k, y = cy + (p[1] - cy) * k;
     j ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    });
    ctx.closePath();
   };
   path(sp, 1);
   ctx.fillStyle = rgb(shade(col, .55));
   ctx.fill();
   ctx.lineJoin = "round";
   ctx.lineWidth = Math.max(1.2, r * .05);
   ctx.strokeStyle = rgb(shade(col, .32));
   ctx.stroke();
   path(sp, .86);
   const gr = ctx.createLinearGradient(cx - r * .5, cy - r * .5, cx + r * .5, cy + r * .5);
   gr.addColorStop(0, rgb(shade(col, 1.18)));
   gr.addColorStop(1, rgb(shade(col, .86)));
   ctx.fillStyle = gr;
   ctx.fill();
   if (spec > .05) {
    const hl = ctx.createRadialGradient(cx - r * .12, cy - r * .16, 0, cx - r * .12, cy - r * .16, r * .55);
    hl.addColorStop(0, `rgba(255,255,255,${Math.min(.5, spec * .55)})`);
    hl.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = hl;
    ctx.fill();
   }
   ctx.lineWidth = Math.max(.8, r * .022);
   ctx.strokeStyle = `rgba(255,255,255,${.12 + dif * .28})`;
   ctx.stroke();
   const u = qrot(q, f.u), rt = vcross(u, n), lab = String(d.labels[i]);
   const fs = f.fs * r * (K === 6 ? 1.02 : .98) * (lab.length > 2 ? .66 : lab.length > 1 ? .84 : 1.08);
   const k = CAM / (CAM - c[2]);
   ctx.save();
   ctx.translate(c[0] * k * r, -c[1] * k * r);
   ctx.transform(rt[0], -rt[1], -u[0], u[1], 0, 0);
   ctx.font = `700 ${fs.toFixed(1)}px Cinzel, Georgia, serif`;
   ctx.textAlign = "center";
   ctx.textBaseline = "middle";
   ctx.lineJoin = "round";
   ctx.lineWidth = fs * .14;
   ctx.strokeStyle = rgb(shade(col, .3));
   ctx.strokeText(lab, 0, fs * .04);
   ctx.fillStyle = S.t;
   ctx.fillText(lab, 0, fs * .04);
   ctx.restore();
  }
  if (d.drop) {
   ctx.globalAlpha = .5;
   ctx.fillStyle = "#000";
   ctx.beginPath();
   ctx.arc(0, 0, r * .98, 0, 6.283);
   ctx.fill();
   ctx.globalAlpha = .9;
   ctx.strokeStyle = "#e0443a";
   ctx.lineWidth = 4;
   ctx.beginPath();
   ctx.moveTo(-r * .7, -r * .7);
   ctx.lineTo(r * .7, r * .7);
   ctx.moveTo(r * .7, -r * .7);
   ctx.lineTo(-r * .7, r * .7);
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
   const n = res.dice.length, r = Math.max(30, Math.min(70, Math.min(W, H * .6) * (n > 6 ? .105 : n > 4 ? .13 : n > 2 ? .16 : .21)));
   const ds = res.dice.map((d, i) => {
    const tx = W * (.2 + .6 * Math.random()), ty = H * (.46 + .22 * Math.random());
    const sx = W * (.3 + .4 * Math.random()), sy = H * .9;
    const T = .85 + Math.random() * .2;
    const o = {
     s: d.s,
     v: d.v,
     drop: false,
     dropFinal: d.drop,
     x: sx,
     y: sy,
     vx: (tx - sx) / T,
     vy: (ty - sy) / T,
     h: 20,
     vh: 780 + Math.random() * 220,
     lands: 0,
     a: 0,
     q: qnorm([ Math.random() - .5, Math.random() - .5, Math.random() - .5, Math.random() - .5 ]),
     w: vmul(vnorm([ Math.random() - .5, Math.random() - .5, Math.random() - .5 ]), 6 + Math.random() * 6),
     r: r,
     moving: true,
     shown: rnd(d.s),
     tick: 0,
     pop: 1
    };
    o.labels = labelsFor(o);
    o.qt = setTop(o);
    const rv = () => vnorm([ Math.random() - .5, Math.random() - .5, Math.random() - .5 ]), sg = () => Math.random() < .5 ? -1 : 1;
    o.ax1 = rv();
    o.ax2 = rv();
    o.th1 = sg() * (3 + Math.random() * 2) * Math.PI;
    o.th2 = sg() * (2 + Math.random() * 2) * Math.PI;
    o.Tr = 1.9 + Math.random() * .35;
    o.q = o.qt;
    return o;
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
      y: H * .26,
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
      const pr = Math.min(1, (t - t0) / (d.Tr * 1e3)), ez = Math.pow(1 - pr, 2.2);
      d.q = qnorm(qmul(qmul(qaxis(d.ax1, d.th1 * ez), qaxis(d.ax2, d.th2 * ez)), d.qt));
      d.vh -= 2300 * dt;
      d.h += d.vh * dt;
      if (d.h <= 0) {
       d.h = 0;
       if (d.vh < -150 && d.lands < 3) {
        d.vh = -d.vh * .42;
        d.lands++;
        d.vx *= .6;
        d.vy *= .6;
        } else d.vh = 0;
      }
      if (d.h === 0 && d.vh === 0) {
       const f = Math.pow(.03, dt);
       d.vx *= f;
       d.vy *= f;
      }
      if (d.x < r * 1.2) {
       d.x = r * 1.2;
       d.vx = Math.abs(d.vx) * .6;
      }
      if (d.x > W - r * 1.2) {
       d.x = W - r * 1.2;
       d.vx = -Math.abs(d.vx) * .6;
      }
      if (d.y < H * .36 + r) {
       d.y = H * .36 + r;
       d.vy = Math.abs(d.vy) * .6;
      }
      if (d.y > H * .78 - r && d.lands > 0) {
       d.y = H * .78 - r;
       d.vy = -Math.abs(d.vy) * .6;
      }
      const sp = Math.hypot(d.vx, d.vy);
      if (t - t0 >= d.Tr * 1e3) {
       d.h = 0;
       d.moving = false;
       d.settleT = t;
       d.q = d.qt;
       d.q0 = d.qt;
       d.vh = 0;
       d.vx = d.vy = 0;
      } else moving++;
     } else if (d.settleT) {
      const k = Math.min(1, (t - d.settleT) / 380);
      d.q = qslerp(d.q0, d.qt, 1 - Math.pow(1 - k, 3));
      if (k < 1) moving++; else if (!d.popT) {
       d.popT = t;
       d.drop = d.dropFinal;
      }
      if (d.popT) {
       const kk = (t - d.popT) / 260;
       d.pop = kk < 1 ? 1 + .18 * Math.sin(kk * Math.PI) : 1;
      }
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