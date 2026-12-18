(function() {
 "use strict";
 const C = window.Codex;
 if (!C) return;
 const esc = C.esc, uid = C.uid, toast = C.toast;
 const CELL = 64;
 const S = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
 const I = {
  move: S('<path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>'),
  ruler: S('<path d="M3 17 17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>'),
  aoe: S('<circle cx="12" cy="12" r="8" stroke-dasharray="3 3"/><circle cx="12" cy="12" r="3"/>'),
  place: S('<path d="M5 21V4h9l1 2h4v9h-6l-1-2H5"/>'),
  fx: S('<path d="M12 2l2 6 6 .5-4.6 4 1.6 6.5L12 15.5 7 19l1.6-6.5L4 8.5 10 8z"/>'),
  attack: S('<path d="M14 4h6v6L9 21l-3-3L17 7M5 15l4 4M3 21l2-2"/>'),
  gold: S('<circle cx="9" cy="9" r="5"/><path d="M15.5 7.5a5 5 0 1 1-6 9"/>'),
  tokens: S('<circle cx="9" cy="9" r="5"/><circle cx="16" cy="15" r="5"/>'),
  anim: S('<path d="M4 20c3-10 7-15 16-16-1 9-6 13-16 16z"/><path d="M8 16l4-4"/>'),
  layers: S('<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>'),
  gear: S('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>'),
  plus: S('<path d="M12 5v14M5 12h14"/>'),
  minus: S('<path d="M5 12h14"/>'),
  fit: S('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
  eye: S('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  eyeoff: S('<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3.2 3.9M6.6 6.6C3.8 8.4 2 12 2 12s4 7 10 7c1.6 0 3-.4 4.3-1"/>'),
  check: S('<path d="M5 12l5 5 9-10"/>'),
  x: S('<path d="M6 6l12 12M18 6 6 18"/>'),
  terrain: S('<path d="M3 20l6-9 4 5 3-4 5 8z"/><circle cx="16" cy="6" r="2"/>'),
  brush: S('<path d="M18 3l3 3-9 9-3-3z"/><path d="M9 12c-3 0-5 2-5 5 0 1-1 2-2 2 2 2 6 2 8 0 1.5-1.5 2-3 2-4"/>'),
  bucket: S('<path d="M5 11 12 4l7 7-7 7z"/><path d="M19 15s2 2.5 2 4a2 2 0 0 1-4 0c0-1.5 2-4 2-4z"/>'),
  eraser: S('<path d="M7 21h12M5 15l9-9 5 5-9 9H7z"/><path d="M10 10l5 5"/>'),
  pen: S('<path d="M4 20l4-1 11-11-3-3L5 16z"/>'),
  fog: S('<path d="M4 10h13M2 14h16M6 18h12"/><path d="M8 6h10"/>'),
  bulb: S('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" fill="currentColor" fill-opacity=".25"/>'),
  dice: S('<path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="M12 22V12M3 7l9 5 9-5"/>'),
  event: S('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/><path d="M17 3v4M15 5h4"/>'),
  cloud: S('<path d="M7 18h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 18z"/><path d="M9 21l1-2M13 21l1-2"/>'),
  upload: S('<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>')
 };
 const ELS = {
  door: {
   n: "Door",
   ic: o => o.open ? S('<path d="M4 21V3h10v18"/><path d="M14 3l6 3v15l-6-3" fill="currentColor" fill-opacity=".25"/>') : S('<rect x="5" y="3" width="14" height="18" rx="1" fill="currentColor" fill-opacity=".35"/><path d="M9 3v18M15 3v18"/><circle cx="16.5" cy="12" r=".8" fill="currentColor"/>'),
   col: "#8a5a2b"
  },
  trap: {
   n: "Trap",
   ic: () => S('<path d="M3 20h18M5 20l2-8 2 8M10 20l2-10 2 10M15 20l2-8 2 8"/>'),
   col: "#c4473d"
  },
  chest: {
   n: "Chest",
   ic: o => o.open ? S('<path d="M4 12h16v8H4z" fill="currentColor" fill-opacity=".3"/><path d="M4 12 6 5h12l2 7"/><circle cx="12" cy="10" r="1.6" fill="currentColor"/>') : S('<path d="M4 10h16v10H4z" fill="currentColor" fill-opacity=".3"/><path d="M4 10a8 5 0 0 1 16 0M4 14h16"/><rect x="10.5" y="12.5" width="3" height="3"/>'),
   col: "#d9a845"
  },
  torch: {
   n: "Torch",
   ic: () => S('<path d="M12 21v-8M9 13h6"/><path d="M12 12c-3-2-2-5 0-8 1 2 4 3 3 6-.4 1.3-1.6 2-3 2z" fill="currentColor" fill-opacity=".5"/>'),
   col: "#ff9a3c"
  },
  light: {
   n: "Light",
   ic: () => I.bulb,
   col: "#ffd36b"
  },
  note: {
   n: "Note",
   ic: () => S('<path d="M12 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11z" fill="currentColor" fill-opacity=".3"/><circle cx="12" cy="10" r="2"/>'),
   col: "#5fb3a6"
  },
  icon: {
   n: "Custom",
   ic: () => I.upload,
   col: "#8a7bff"
  }
 };
 const FXCATS = [ [ "fire", "Fire" ], [ "cold", "Cold" ], [ "storm", "Lightning & thunder" ], [ "radiant", "Radiant" ], [ "heal", "Healing" ], [ "necro", "Necrotic & shadow" ], [ "arcane", "Arcane" ], [ "poison", "Poison & acid" ], [ "nature", "Nature" ], [ "mind", "Psychic & charm" ], [ "misc", "Battle & misc" ] ];
 const PR_ = (cat, name, shape, c1, c2, count, size, dur, speed, spread, gravity, flags, glyph) => ({
  cat: cat,
  name: name,
  shape: shape,
  c1: c1,
  c2: c2,
  count: count,
  size: size,
  dur: dur,
  speed: speed,
  spread: spread,
  gravity: gravity,
  glow: flags.includes("g"),
  shake: flags.includes("s"),
  flash: flags.includes("f"),
  ring: flags.includes("r"),
  glyph: glyph || ""
 });
 const PRESETS = {
  fireball: PR_("fire", "Fireball", "projectile", "#ffd27a", "#ff4500", 90, 6, 1500, 6, 2, -.6, "gsfr"),
  firebolt: PR_("fire", "Fire Bolt", "projectile", "#ffe08a", "#ff6a1a", 36, 4, 900, 8, .7, -.3, "g"),
  burninghands: PR_("fire", "Burning Hands", "cone", "#ffd27a", "#ff3d00", 120, 6, 1300, 5, 1.5, -.8, "g"),
  scorching: PR_("fire", "Scorching Ray", "beam", "#fff0b0", "#ff5a1f", 24, 4, 700, 5, .4, 0, "gf"),
  flamestrike: PR_("fire", "Flame Strike", "column", "#fff2b0", "#ff5a00", 90, 6, 1600, 5, 1.2, -1, "gsfr"),
  embers: PR_("fire", "Embers", "rise", "#ffb347", "#ff3d00", 40, 3, 1800, 1.2, 1.2, -.5, "g"),
  frost: PR_("cold", "Frost Burst", "burst", "#ffffff", "#6cc7ff", 70, 4, 1300, 4, 1.5, .3, "gr"),
  rayoffrost: PR_("cold", "Ray of Frost", "beam", "#e8fbff", "#6cc7ff", 30, 3, 900, 4, .5, 0, "g"),
  coneofcold: PR_("cold", "Cone of Cold", "cone", "#ffffff", "#8fd8ff", 140, 5, 1500, 6, 2.5, .2, "gf"),
  icestorm: PR_("cold", "Ice Storm", "rain", "#ffffff", "#9fdcff", 90, 4, 1600, 7, 2, 1.5, "gsr", "*"),
  snow: PR_("cold", "Snowfall", "rain", "#ffffff", "#dff4ff", 50, 3, 2400, 2, 2.5, .2, "g", "*"),
  lightning: PR_("storm", "Lightning Bolt", "beam", "#ffffff", "#7ab8ff", 30, 3, 800, 5, 1, 0, "gsf"),
  shockinggrasp: PR_("storm", "Shocking Grasp", "burst", "#ffffff", "#7ab8ff", 40, 3, 700, 6, .7, 0, "gf"),
  calllightning: PR_("storm", "Call Lightning", "column", "#ffffff", "#6aa8ff", 60, 4, 1100, 7, .8, 0, "gsfr"),
  arcorb: PR_("arcane", "Arcane Orb", "orb", "#f3e2ff", "#9b5bff", 110, 6, 1900, 7, 2.2, 0, "gsfr"),
  arcray: PR_("arcane", "Arcane Ray", "ray", "#f6ecff", "#9b5bff", 40, 6, 1900, 5, 1, 0, "g"),
  arcdet: PR_("arcane", "Arcane Detonation", "nuke", "#efe0ff", "#7a3cff", 120, 6, 2300, 8, 2.5, .6, "gsf"),
  fireorb: PR_("fire", "Fire Orb", "orb", "#fff2b8", "#ff5a00", 120, 6, 1900, 7, 2.2, -.2, "gsfr"),
  infbeam: PR_("fire", "Inferno Beam", "ray", "#fff3c4", "#ff5a1f", 40, 7, 1900, 5, 1, 0, "g"),
  bigboom: PR_("fire", "Big Explosion", "nuke", "#fff2c0", "#ff5a00", 140, 6, 2500, 9, 3, .9, "gsf"),
  holyorb: PR_("radiant", "Holy Orb", "orb", "#fffbe6", "#ffcf4d", 100, 6, 1900, 6, 2, -.3, "gsfr"),
  sunbeam: PR_("radiant", "Sunbeam", "ray", "#fffbe0", "#ffd34d", 40, 8, 2e3, 4, 1, 0, "gf"),
  voidorb: PR_("necro", "Void Orb", "orb", "#d6b0ff", "#6a1fb0", 110, 6, 1900, 6, 2.2, .2, "gsr"),
  disint: PR_("poison", "Disintegrate", "ray", "#efffe6", "#3dff6a", 40, 5, 1700, 5, 1, 0, "gf"),
  frostray: PR_("cold", "Frost Beam", "ray", "#ffffff", "#7fd2ff", 40, 6, 1800, 4, 1, .2, "g"),
  bigboom2: PR_("misc", "Big Explosion", "nuke", "#fff2c0", "#ff5a00", 140, 6, 2500, 9, 3, .9, "gsf"),
  thunder: PR_("storm", "Thunderwave", "ring", "#e6f0ff", "#5a7bd6", 40, 3, 1e3, 5, 2.5, 0, "gsr"),
  shatter: PR_("storm", "Shatter", "burst", "#f0f4ff", "#9aa8d6", 80, 4, 1e3, 7, 1.8, 1.2, "gsr"),
  guidingbolt: PR_("radiant", "Guiding Bolt", "projectile", "#ffffff", "#ffd34d", 50, 5, 1200, 7, 1, -.2, "gfr"),
  sacredflame: PR_("radiant", "Sacred Flame", "column", "#fffbe0", "#ffd34d", 60, 4, 1400, 4, .7, -1, "gr"),
  smite: PR_("radiant", "Divine Smite", "rain", "#fff6c8", "#ffd34d", 56, 4, 1200, 7, .9, 1, "gsfr"),
  bless: PR_("radiant", "Bless", "orbit", "#fff6c8", "#ffd34d", 24, 4, 1800, 3, 1, 0, "g", "✦"),
  moonbeam: PR_("radiant", "Moonbeam", "column", "#ffffff", "#bcd2ff", 50, 4, 2200, 2, 1, -.6, "gr"),
  heal: PR_("heal", "Cure Wounds", "rise", "#c8ffd2", "#3fd17a", 46, 5, 1700, 1.6, 1, -.4, "g", "+"),
  healingword: PR_("heal", "Healing Word", "burst", "#e0ffe8", "#5fe08f", 30, 4, 1100, 3, .8, -.8, "g", "+"),
  massheal: PR_("heal", "Mass Healing", "ring", "#d9ffe2", "#3fd17a", 70, 5, 2e3, 2.5, 2.5, -.6, "gr", "+"),
  revive: PR_("heal", "Revivify", "column", "#ffffff", "#7dffb0", 60, 4, 2e3, 3, .8, -1.2, "gfr", "✦"),
  necrotic: PR_("necro", "Necrotic Ring", "ring", "#c69bff", "#3a1a5c", 60, 5, 1700, 2, 1.6, -.3, "gr"),
  chilltouch: PR_("necro", "Chill Touch", "projectile", "#d8c8ff", "#6a4aa8", 40, 5, 1300, 5, .8, -.2, "g"),
  inflict: PR_("necro", "Inflict Wounds", "burst", "#e07bff", "#5c1a6a", 60, 5, 1100, 4, 1, .4, "gsr"),
  blight: PR_("necro", "Blight", "rise", "#b06aff", "#2b0f3f", 60, 6, 1900, 1.2, 1.2, -.3, "g"),
  darkness: PR_("necro", "Darkness", "orbit", "#6a4aa8", "#2b1a4a", 40, 8, 2400, 1.5, 2, 0, ""),
  arcane: PR_("arcane", "Magic Missile", "projectile", "#ffb8f5", "#8a7bff", 40, 4, 1e3, 7, .8, 0, "g"),
  eldritch: PR_("arcane", "Eldritch Blast", "beam", "#f0c8ff", "#9b3dff", 30, 5, 800, 5, .6, 0, "gsf"),
  shield: PR_("arcane", "Shield", "ring", "#e0f0ff", "#7ab8ff", 30, 3, 900, 3, .9, 0, "gr"),
  mistystep: PR_("arcane", "Misty Step", "burst", "#e8f4ff", "#a8c8ff", 70, 6, 1300, 2.5, 1, -.5, "g"),
  counterspell: PR_("arcane", "Counterspell", "orbit", "#ffffff", "#ff6ad5", 30, 4, 1100, 6, .8, 0, "gfr", "✕"),
  teleport: PR_("arcane", "Teleport", "column", "#f0e0ff", "#a07bff", 70, 4, 1500, 6, .6, -1.5, "gfr"),
  poison: PR_("poison", "Poison Cloud", "rise", "#c6ff6a", "#4f8a1a", 50, 8, 1900, .9, 1.6, -.2, ""),
  poisonspray: PR_("poison", "Poison Spray", "cone", "#d8ff8a", "#4f8a1a", 80, 5, 1200, 4, 1, -.1, "g"),
  acidsplash: PR_("poison", "Acid Splash", "burst", "#eaff7a", "#7ab31a", 50, 4, 1e3, 5, .9, 2, "g"),
  stinking: PR_("poison", "Stinking Cloud", "orbit", "#b8d84a", "#5a6a1a", 40, 10, 2400, 1, 2, 0, ""),
  entangle: PR_("nature", "Entangle", "orbit", "#8fd14f", "#2f6a2f", 40, 5, 2e3, 2, 1.4, 0, "", "❦"),
  thornwhip: PR_("nature", "Thorn Whip", "beam", "#b8e06a", "#3f7a2a", 20, 4, 700, 4, .6, 0, ""),
  faeriefire: PR_("nature", "Faerie Fire", "rise", "#ffb8ff", "#8a7bff", 40, 4, 2e3, 1, 1.4, -.2, "g", "✧"),
  leaves: PR_("nature", "Gust of Leaves", "cone", "#9fd14f", "#d9a845", 50, 5, 1500, 4, 1, .3, "", "❦"),
  quake: PR_("nature", "Earth Tremor", "ring", "#c9a878", "#6b4a26", 60, 5, 1200, 4, 2.5, 2, "sr"),
  mockery: PR_("mind", "Vicious Mockery", "rise", "#ffd0f0", "#ff6ad5", 14, 6, 1500, 1.8, .7, -.3, "g", "♪"),
  whispers: PR_("mind", "Dissonant Whispers", "ring", "#f0c8ff", "#c04aa8", 40, 4, 1400, 3, 1.5, 0, "gr"),
  charm: PR_("mind", "Charm", "rise", "#ffd0e0", "#ff5a8a", 20, 6, 1700, 1.4, 1, -.4, "g", "♥"),
  sleep: PR_("mind", "Sleep", "rise", "#e0e8ff", "#9aa8d6", 16, 6, 2200, .8, 1, -.2, "g", "z"),
  hypnotic: PR_("mind", "Hypnotic Pattern", "orbit", "#ff8ad8", "#7ab8ff", 50, 4, 2200, 4, 1.6, 0, "g"),
  explosion: PR_("misc", "Explosion", "burst", "#fff0a0", "#ff5a1f", 120, 7, 1300, 8, 2, 1.5, "gsfr"),
  blood: PR_("misc", "Blood Splatter", "burst", "#c4201a", "#5a0a08", 40, 4, 900, 5, .7, 4, ""),
  smoke: PR_("misc", "Smoke", "rise", "#9a958c", "#5a5650", 40, 10, 2400, .8, 1.4, -.2, ""),
  dust: PR_("misc", "Dust Cloud", "burst", "#c9b38a", "#8a7350", 50, 7, 1500, 2, 1.2, -.1, ""),
  arrow: PR_("misc", "Arrow Volley", "rain", "#e8d8b8", "#8a5d33", 40, 2, 900, 9, 1.2, 2, ""),
  sparkle: PR_("misc", "Sparkle", "burst", "#ffffff", "#ffe8a0", 30, 3, 1200, 2, 1, -.3, "g", "✦"),
  coins: PR_("misc", "Coin Shower", "burst", "#fff0a0", "#e0a21f", 30, 5, 1200, 5, 1, 3, "g")
 };
 const COINS = {
  shape: "burst",
  c1: "#fff0a0",
  c2: "#e0a21f",
  count: 30,
  size: 5,
  dur: 1200,
  speed: 5,
  spread: 1,
  gravity: 3,
  glow: true,
  shake: false,
  flash: false,
  ring: false,
  glyph: ""
 };
 const TER = {
  stone: {
   n: "Stone",
   c: "#7d7a72"
  },
  wood: {
   n: "Wood",
   c: "#8a5d33"
  },
  grass: {
   n: "Grass",
   c: "#5d8a3a"
  },
  dirt: {
   n: "Dirt",
   c: "#8f7350"
  },
  sand: {
   n: "Sand",
   c: "#d2b77c"
  },
  water: {
   n: "Water",
   c: "#3f78a8"
  },
  lava: {
   n: "Lava",
   c: "#d4501e"
  },
  wall: {
   n: "Wall",
   c: "#3a342e"
  },
  pit: {
   n: "Pit",
   c: "#0d0b09"
  }
 };
 const INK = [ "#1b1612", "#f6eedb", "#9c2f2a", "#2f5a43", "#34466e", "#d9a845" ];
 const PR = 32;
 function rng(x, y, k) {
  let h = x * 374761393 + y * 668265263 + k * 2246822519 >>> 0;
  return () => {
   h ^= h << 13;
   h >>>= 0;
   h ^= h >>> 17;
   h ^= h << 5;
   h >>>= 0;
   return h / 4294967296;
  };
 }
 function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = n >> 8 & 255, b = n & 255;
  const t = f < 0 ? 0 : 255, p = Math.abs(f);
  r = Math.round((t - r) * p + r);
  g = Math.round((t - g) * p + g);
  b = Math.round((t - b) * p + b);
  return `rgb(${r},${g},${b})`;
 }
 function tile(ctx, x, y, key, ox, oy) {
  const T = TER[key];
  if (!T) return;
  const R = PR, r = rng(x, y, key.length), X = ox, Y = oy;
  ctx.fillStyle = shade(T.c, (r() - .5) * .12);
  ctx.fillRect(X, Y, R, R);
  const dot = (c, n, sz) => {
   ctx.fillStyle = c;
   for (let i = 0; i < n; i++) {
    ctx.fillRect(X + r() * R, Y + r() * R, sz, sz);
   }
  };
  if (key === "stone") {
   ctx.strokeStyle = "rgba(0,0,0,.35)";
   ctx.lineWidth = 1;
   ctx.strokeRect(X + 1.5, Y + 1.5, R - 3, R - 3);
   ctx.strokeStyle = "rgba(255,255,255,.12)";
   ctx.beginPath();
   ctx.moveTo(X + 2, Y + R - 2);
   ctx.lineTo(X + 2, Y + 2);
   ctx.lineTo(X + R - 2, Y + 2);
   ctx.stroke();
   dot("rgba(0,0,0,.18)", 4, 2);
   if (r() < .3) {
    ctx.strokeStyle = "rgba(0,0,0,.3)";
    ctx.beginPath();
    const a = r() * R;
    ctx.moveTo(X + a, Y + 4);
    ctx.lineTo(X + a + r() * 8 - 4, Y + R / 2);
    ctx.stroke();
   }
  }
  if (key === "wood") {
   ctx.strokeStyle = "rgba(0,0,0,.35)";
   ctx.lineWidth = 1;
   for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(X, Y + i * R / 4);
    ctx.lineTo(X + R, Y + i * R / 4);
    ctx.stroke();
   }
   ctx.strokeStyle = "rgba(255,220,170,.12)";
   for (let i = 0; i < 4; i++) {
    const yy = Y + i * R / 4 + 3 + r() * 3;
    ctx.beginPath();
    ctx.moveTo(X + r() * 8, yy);
    ctx.lineTo(X + R - r() * 8, yy);
    ctx.stroke();
   }
   ctx.fillStyle = "rgba(0,0,0,.3)";
   for (let i = 0; i < 4; i++) ctx.fillRect(X + ((i % 2 ? R * .6 : R * .2) + x * 7) % R, Y + i * R / 4, 1, R / 4);
  }
  if (key === "grass") {
   for (let i = 0; i < 14; i++) {
    ctx.strokeStyle = r() < .5 ? "rgba(160,210,90,.45)" : "rgba(20,60,10,.35)";
    const a = X + r() * R, b = Y + r() * R;
    ctx.beginPath();
    ctx.moveTo(a, b);
    ctx.lineTo(a + r() * 3 - 1.5, b - 3 - r() * 3);
    ctx.stroke();
   }
  }
  if (key === "dirt") {
   dot("rgba(0,0,0,.2)", 10, 2);
   dot("rgba(255,230,190,.15)", 6, 1.5);
  }
  if (key === "sand") {
   dot("rgba(120,90,40,.25)", 14, 1);
   dot("rgba(255,255,255,.2)", 6, 1);
  }
  if (key === "water") {
   ctx.strokeStyle = "rgba(200,235,255,.35)";
   ctx.lineWidth = 1.2;
   for (let i = 0; i < 2; i++) {
    const a = X + r() * R * .6, b = Y + 6 + r() * (R - 10);
    ctx.beginPath();
    ctx.moveTo(a, b);
    ctx.quadraticCurveTo(a + 4, b - 3, a + 8, b);
    ctx.quadraticCurveTo(a + 12, b + 3, a + 16, b);
    ctx.stroke();
   }
  }
  if (key === "lava") {
   for (let i = 0; i < 3; i++) {
    const a = X + r() * R, b = Y + r() * R, rr = 2 + r() * 5;
    const g = ctx.createRadialGradient(a, b, 0, a, b, rr);
    g.addColorStop(0, "rgba(255,230,120,.9)");
    g.addColorStop(1, "rgba(255,120,30,0)");
    ctx.fillStyle = g;
    ctx.fillRect(a - rr, b - rr, rr * 2, rr * 2);
   }
   dot("rgba(60,10,0,.35)", 5, 2);
  }
  if (key === "wall") {
   ctx.strokeStyle = "rgba(0,0,0,.5)";
   ctx.lineWidth = 1;
   for (let i = 0; i < 4; i++) {
    const yy = Y + i * R / 4;
    ctx.beginPath();
    ctx.moveTo(X, yy);
    ctx.lineTo(X + R, yy);
    ctx.stroke();
    const off = i % 2 ? R / 4 : 0;
    for (let j = 0; j < 2; j++) {
     ctx.beginPath();
     ctx.moveTo(X + off + j * R / 2, yy);
     ctx.lineTo(X + off + j * R / 2, yy + R / 4);
     ctx.stroke();
    }
   }
   ctx.fillStyle = "rgba(255,255,255,.05)";
   ctx.fillRect(X, Y, R, 2);
  }
  if (key === "pit") {
   const g = ctx.createRadialGradient(X + R / 2, Y + R / 2, 2, X + R / 2, Y + R / 2, R * .75);
   g.addColorStop(0, "#000");
   g.addColorStop(1, "rgba(40,30,20,.6)");
   ctx.fillStyle = g;
   ctx.fillRect(X, Y, R, R);
  }
 }
 const tileURLs = {};
 function tileURL(k) {
  if (tileURLs[k]) return tileURLs[k];
  const c = document.createElement("canvas");
  c.width = c.height = PR * 2;
  const x = c.getContext("2d");
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) tile(x, i + 3, j + 5, k, i * PR, j * PR);
  return tileURLs[k] = c.toDataURL();
 }
 const SHAPES = [ [ "burst", "Burst" ], [ "projectile", "Projectile" ], [ "orb", "Big orb" ], [ "beam", "Beam" ], [ "ray", "Solid ray" ], [ "cone", "Cone" ], [ "ring", "Ring" ], [ "rise", "Rise" ], [ "rain", "Rain" ], [ "column", "Column" ], [ "orbit", "Orbit" ], [ "nuke", "Explosion" ] ];
 const TWO = sh => sh === "projectile" || sh === "beam" || sh === "cone" || sh === "orb" || sh === "ray";
 const AOE_COLS = [ "#e0662e", "#5fb3a6", "#8a7bff", "#d9a845", "#c4473d", "#e8e8e8" ];
 const TOK_COLS = [ "#9c2f2a", "#2f5a43", "#34466e", "#5b4a8a", "#6b4a26", "#3c3c3c", "#b8862b", "#2f6a6a" ];
 const M = {
  fogMode: "reveal",
  fogBrush: 3,
  atk: {},
  condOpen: false,
  paintMode: "tiles",
  ter: "stone",
  brush: 1,
  inkCol: "#1b1612",
  inkW: 6,
  mapId: null,
  v: {
   x: 20,
   y: 20,
   s: .8
  },
  fitted: {},
  tool: "move",
  aoeShape: "cells",
  aoeColor: "#e0662e",
  elType: "door",
  fxKey: "fireball",
  sel: null,
  pick: null,
  ruler: null,
  preview: null,
  layers: {
   wx: true,
   grid: true,
   bg: true,
   terr: true,
   paint: true,
   aoe: true,
   el: true,
   names: true
  },
  showHidden: true,
  room: null,
  assets: undefined,
  popup: null
 };
 let root = null, stage, world, cv, eng;
 const dm = () => C.state.role === "dm";
 const camp = () => C.curCamp();
 function maps() {
  return C.all("map").filter(m => (m.campaignIds || []).includes(camp())).filter(m => dm() || m.live).sort((a, b) => (a.created || 0) - (b.created || 0));
 }
 function map() {
  const ms = maps();
  let m = ms.find(x => x.id === M.mapId);
  if (!m) {
   m = ms.find(x => x.live) || ms[0];
   M.mapId = m ? m.id : null;
  }
  return m || null;
 }
 function anims() {
  return C.all("anim").filter(a => (a.campaignIds || []).includes(camp()));
 }
 function animByKey(k) {
  if (PRESETS[k]) return PRESETS[k];
  const a = C.byId(k);
  return a && a.kind === "anim" ? a : null;
 }
 function setTokArt(t, aid) {
  const c = charOf(t);
  M.lib = [ {
   id: aid,
   contentType: "image/*"
  } ].concat((M.lib || []).filter(x => x.id !== aid));
  if (c) {
   const o = JSON.parse(JSON.stringify(c));
   o.portrait = aid;
   C.quick(o);
   setTimeout(draw, 30);
  } else edit(mm => {
   const q = (mm.tokens || []).find(z => z.id === t.id);
   if (q) {
    q.img = aid;
    q.glyph = null;
   }
  }, true);
  toast("Token art set");
 }
 function charOf(t) {
  return t && t.charId ? C.byId(t.charId) : null;
 }
 function ownTok(t) {
  const c = charOf(t);
  return !!(c && C.state.me && c.createdBy === C.state.me);
 }
 function canDrag(t) {
  return dm() || ownTok(t);
 }
 function visible(o) {
  return !o.hidden || dm() && M.showHidden;
 }
 function pendings() {
  const m = map();
  if (!m) return [];
  return C.all("mapmove").filter(x => x.mapId === m.id);
 }
 let saveT = null;
 async function real() {
  if (C.state.example) await C.exitExample(false);
 }
 function edit(fn, immediate) {
  const m = map();
  if (!m) {
   toast("No map selected");
   return;
  }
  (async () => {
   try {
    await real();
    const src = C.byId(m.id);
    if (!src) return;
    if (C.recordUndo) C.recordUndo(m.id, src);
    const cur = JSON.parse(JSON.stringify(src));
    fn(cur);
    cur.updated = Date.now();
    cur.updatedBy = C.state.me || null;
    const bag = C.state.sec && C.state.sec[cur.id] ? C.state.sec : C.state.pub;
    if (bag) bag[cur.id] = cur;
    draw();
    clearTimeout(saveT);
    const go = () => Promise.resolve(C.putItem(JSON.parse(JSON.stringify(C.byId(m.id) || cur)), {
     noUndo: true
    })).then(ok => {
     if (ok === false) toast("Map didn't save. Check your connection");
    });
    if (immediate) go(); else saveT = setTimeout(go, 350);
   } catch (err) {
    console.error(err);
    toast("Something went wrong saving the map");
   }
  })();
 }
 function toWorld(cx, cy) {
  const r = stage.getBoundingClientRect();
  return {
   x: (cx - r.left - M.v.x) / M.v.s,
   y: (cy - r.top - M.v.y) / M.v.s
  };
 }
 const cellOf = w => ({
  x: Math.floor(w.x / CELL),
  y: Math.floor(w.y / CELL)
 });
 function tokCenter(t) {
  const n = t.size || 1;
  return {
   x: (t.x + n / 2) * CELL,
   y: (t.y + n / 2) * CELL
  };
 }
 function occupied(m, tok, x, y) {
  const n = tok.size || 1;
  return (m.tokens || []).some(o => o.id !== tok.id && !o.hidden && x < o.x + (o.size || 1) && x + n > o.x && y < o.y + (o.size || 1) && y + n > o.y);
 }
 function ftDist(a, b, ft) {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) * ft;
 }
 function fit() {
  const m = map();
  if (!m || !stage) return;
  const r = stage.getBoundingClientRect();
  if (!r.width) return;
  const W = m.cols * CELL, H = m.rows * CELL;
  const s = Math.min(r.width / W, r.height / H) * .94;
  M.v = {
   s: s,
   x: (r.width - W * s) / 2,
   y: (r.height - H * s) / 2
  };
  applyView();
 }
 function applyView() {
  if (world) world.style.transform = `translate(${M.v.x}px,${M.v.y}px) scale(${M.v.s})`;
  if (eng) eng.kick();
  ltKick();
  ambKick();
 }
 function zoomAt(f, cx, cy) {
  M.touched = true;
  const r = stage.getBoundingClientRect();
  const px = cx - r.left, py = cy - r.top;
  const s = Math.max(.15, Math.min(4, M.v.s * f));
  M.v.x = px - (px - M.v.x) * (s / M.v.s);
  M.v.y = py - (py - M.v.y) * (s / M.v.s);
  M.v.s = s;
  applyView();
 }
 function Engine(canvas, toScr, scale) {
  this.cv = canvas;
  this.ctx = canvas.getContext("2d");
  this.toScr = toScr;
  this.scale = scale;
  this.em = [];
  this.ps = [];
  this.raf = 0;
  this.last = 0;
 }
 Engine.prototype.kick = function() {
  if (!this.raf && (this.em.length || this.ps.length)) this.raf = requestAnimationFrame(t => this.frame(t));
 };
 Engine.prototype.play = function(a, from, to) {
  const p = Object.assign({}, PRESETS.fireball, a);
  p.dur = +p.dur || 1e3;
  this.em.push({
   p: p,
   from: from,
   to: to || from,
   t0: performance.now(),
   done: {}
  });
  this.last = 0;
  this.kick();
  return p;
 };
 Engine.prototype.spawn = function(x, y, ang, sp, p, life) {
  const c = Math.random() < .5 ? p.c1 : p.c2;
  this.ps.push({
   x: x,
   y: y,
   vx: Math.cos(ang) * sp,
   vy: Math.sin(ang) * sp,
   age: 0,
   life: life,
   size: p.size * (.6 + Math.random() * .8),
   col: c,
   glyph: p.glyph,
   g: (+p.gravity || 0) * 220,
   glow: p.glow
  });
 };
 Engine.prototype.frame = function(t) {
  this.raf = 0;
  const cv = this.cv, ctx = this.ctx, dpr = window.devicePixelRatio || 1;
  const w = cv.clientWidth, h = cv.clientHeight;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
   cv.width = Math.round(w * dpr);
   cv.height = Math.round(h * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const dt = this.last ? Math.min(.05, (t - this.last) / 1e3) : .016;
  this.last = t;
  const sc = this.scale();
  ctx.globalCompositeOperation = "lighter";
  for (const e of this.em) {
   const p = e.p, pr = (t - e.t0) / p.dur, f = e.from, to = e.to, R = (+p.spread || 1) * CELL, v = (+p.speed || 4) * 45, cnt = +p.count || 40;
   const burst = (at, n) => {
    for (let i = 0; i < n; i++) this.spawn(at.x, at.y, Math.random() * 6.283, v * (.25 + Math.random()), p, p.dur * (.35 + Math.random() * .45));
   };
   const ringDraw = (at, k) => {
    if (!p.ring || k < 0 || k > 1) return;
    const s = this.toScr(at);
    ctx.strokeStyle = p.c1;
    ctx.globalAlpha = Math.max(0, 1 - k);
    ctx.lineWidth = Math.max(1, 4 * (1 - k) * sc);
    ctx.beginPath();
    ctx.arc(s.x, s.y, R * sc * (1 - Math.pow(1 - k, 3)), 0, 6.283);
    ctx.stroke();
    ctx.globalAlpha = 1;
   };
   if (p.shape === "burst") {
    if (!e.done.b) {
     e.done.b = 1;
     burst(to, cnt);
    }
    ringDraw(to, pr * 2);
   } else if (p.shape === "projectile") {
    const k = Math.min(1, pr / .45);
    if (k < 1) {
     const hx = f.x + (to.x - f.x) * k, hy = f.y + (to.y - f.y) * k;
     for (let i = 0; i < Math.max(1, cnt / 18); i++) this.spawn(hx, hy, Math.random() * 6.283, v * .15 * Math.random(), p, p.dur * .25);
     const s = this.toScr({
      x: hx,
      y: hy
     });
     const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, p.size * 3 * sc + 6);
     g.addColorStop(0, "#fff");
     g.addColorStop(.35, p.c1);
     g.addColorStop(1, "rgba(0,0,0,0)");
     ctx.fillStyle = g;
     ctx.beginPath();
     ctx.arc(s.x, s.y, p.size * 3 * sc + 6, 0, 6.283);
     ctx.fill();
    } else {
     if (!e.done.b) {
      e.done.b = 1;
      burst(to, cnt);
      if (p.shake) shake();
      if (p.flash) flash(p.c1);
     }
     ringDraw(to, (pr - .45) * 2);
    }
   } else if (p.shape === "beam") {
    if (pr < .7) {
     const a = this.toScr(f), b = this.toScr(to);
     ctx.strokeStyle = p.c1;
     ctx.lineWidth = Math.max(1.5, p.size * sc);
     ctx.shadowColor = p.c2;
     ctx.shadowBlur = 18;
     for (let r = 0; r < 2; r++) {
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      const n = 12;
      for (let i = 1; i < n; i++) {
       const k = i / n;
       ctx.lineTo(a.x + (b.x - a.x) * k + (Math.random() - .5) * R * .5 * sc, a.y + (b.y - a.y) * k + (Math.random() - .5) * R * .5 * sc);
      }
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.lineWidth *= .45;
      ctx.strokeStyle = p.c2;
     }
     ctx.shadowBlur = 0;
     if (Math.random() < .5) for (let i = 0; i < cnt / 10; i++) this.spawn(to.x, to.y, Math.random() * 6.283, v * Math.random(), p, p.dur * .3);
    }
    ringDraw(to, pr * 2);
   } else if (p.shape === "ring") {
    ringDraw(to, pr * 1.4);
    if (pr < .6) {
     const rr = R * Math.min(1, pr / .6);
     for (let i = 0; i < cnt / 14; i++) {
      const a = Math.random() * 6.283;
      this.spawn(to.x + Math.cos(a) * rr, to.y + Math.sin(a) * rr, a, v * .2, p, p.dur * .4);
     }
    }
   } else if (p.shape === "rise") {
    if (pr < .7) for (let i = 0; i < cnt / 22; i++) {
     const a = Math.random() * 6.283, r = Math.random() * R * .5;
     this.ps.push({
      x: to.x + Math.cos(a) * r,
      y: to.y + Math.sin(a) * r,
      vx: (Math.random() - .5) * 20,
      vy: -v * (.3 + Math.random() * .5),
      age: 0,
      life: p.dur * (.4 + Math.random() * .3),
      size: p.size * (.6 + Math.random() * .8),
      col: Math.random() < .5 ? p.c1 : p.c2,
      glyph: p.glyph,
      g: (+p.gravity || 0) * 220,
      glow: p.glow
     });
    }
   } else if (p.shape === "rain") {
    if (pr < .6) for (let i = 0; i < cnt / 16; i++) {
     this.ps.push({
      x: to.x + (Math.random() - .5) * R,
      y: to.y - R * 1.6,
      vx: 0,
      vy: v * 1.6,
      age: 0,
      life: p.dur * .35,
      size: p.size,
      col: Math.random() < .5 ? p.c1 : p.c2,
      glyph: p.glyph,
      g: (+p.gravity || 0) * 220,
      glow: p.glow,
      stretch: 1
     });
    }
    if (pr > .3 && !e.done.b) {
     e.done.b = 1;
     burst(to, cnt / 2);
     if (p.shake) shake();
     if (p.flash) flash(p.c1);
    }
    ringDraw(to, (pr - .3) * 2);
   } else if (p.shape === "cone") {
    const ang = Math.atan2(to.y - f.y, to.x - f.x) || 0;
    const reach = Math.max(CELL * 1.5, Math.hypot(to.x - f.x, to.y - f.y));
    if (pr < .55) for (let i = 0; i < cnt / 14; i++) {
     const a = ang + (Math.random() - .5) * .95;
     const sp = reach / (p.dur * 5e-4) * (.6 + Math.random() * .5);
     this.ps.push({
      x: f.x,
      y: f.y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      age: 0,
      life: p.dur * .45 * (.7 + Math.random() * .4),
      size: p.size * (.6 + Math.random() * .8),
      col: Math.random() < .5 ? p.c1 : p.c2,
      glyph: p.glyph,
      g: (+p.gravity || 0) * 220,
      glow: p.glow,
      grow: 1
     });
    }
   } else if (p.shape === "column") {
    const s = this.toScr(to), wd = R * .55 * sc, top = s.y - R * 3 * sc;
    const k = pr < .15 ? pr / .15 : pr > .7 ? Math.max(0, (1 - pr) / .3) : 1;
    if (k > 0) {
     const g = ctx.createLinearGradient(0, top, 0, s.y);
     g.addColorStop(0, "rgba(0,0,0,0)");
     g.addColorStop(.6, p.c2);
     g.addColorStop(1, p.c1);
     ctx.globalAlpha = k * .75;
     ctx.fillStyle = g;
     ctx.fillRect(s.x - wd / 2, top, wd, s.y - top);
     ctx.globalAlpha = k;
     ctx.fillStyle = p.c1;
     ctx.fillRect(s.x - wd / 6, top, wd / 3, s.y - top);
     ctx.globalAlpha = 1;
     const eg = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, wd * 1.3);
     eg.addColorStop(0, p.c1);
     eg.addColorStop(1, "rgba(0,0,0,0)");
     ctx.globalAlpha = k * .8;
     ctx.fillStyle = eg;
     ctx.beginPath();
     ctx.ellipse(s.x, s.y, wd * 1.3, wd * .5, 0, 0, 6.283);
     ctx.fill();
     ctx.globalAlpha = 1;
    }
    if (pr < .75) for (let i = 0; i < cnt / 18; i++) {
     this.ps.push({
      x: to.x + (Math.random() - .5) * R * .55,
      y: to.y - Math.random() * R * .4,
      vx: (Math.random() - .5) * 20,
      vy: -v * (.5 + Math.random()),
      age: 0,
      life: p.dur * .4,
      size: p.size * (.5 + Math.random() * .7),
      col: Math.random() < .5 ? p.c1 : p.c2,
      glyph: p.glyph,
      g: (+p.gravity || 0) * 220,
      glow: p.glow
     });
    }
    ringDraw(to, (pr - .1) * 1.8);
   } else if (p.shape === "orbit") {
    const n = Math.max(3, Math.round(cnt / 5));
    const rr = R * (.9 - .4 * pr);
    const k = pr < .15 ? pr / .15 : pr > .8 ? (1 - pr) / .2 : 1;
    const sp = (+p.speed || 3) * .004 * (t - e.t0);
    for (let i = 0; i < n; i++) {
     const a = sp + i * 6.283 / n;
     const wx = to.x + Math.cos(a) * rr, wy = to.y + Math.sin(a) * rr * .55;
     const s = this.toScr({
      x: wx,
      y: wy
     });
     const r = p.size * sc * 1.2 + 1;
     ctx.globalAlpha = Math.max(0, k);
     if (p.glyph) {
      ctx.fillStyle = i % 2 ? p.c2 : p.c1;
      ctx.font = `700 ${Math.round(r * 3)}px Georgia`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(p.glyph, s.x, s.y);
     } else {
      const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, r * 2.4);
      g.addColorStop(0, i % 2 ? p.c2 : p.c1);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(s.x, s.y, r * 2.4, 0, 6.283);
      ctx.fill();
     }
     if (Math.random() < .25) this.ps.push({
      x: wx,
      y: wy,
      vx: 0,
      vy: -10,
      age: 0,
      life: p.dur * .25,
      size: p.size * .5,
      col: p.c1,
      glyph: "",
      g: 0,
      glow: p.glow
     });
    }
    ctx.globalAlpha = 1;
    ringDraw(to, pr * 1.5);
   } else if (p.shape === "orb") {
    const OR = Math.max(10, R * .32), ang0 = Math.atan2(to.y - f.y, to.x - f.x);
    const orbAt = (pt, rad, al) => {
     const s = this.toScr(pt), rr = rad * sc;
     const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, rr * 2.4);
     g.addColorStop(0, `rgba(255,255,255,${al})`);
     g.addColorStop(.18, p.c1);
     g.addColorStop(.42, p.c2);
     g.addColorStop(1, "rgba(0,0,0,0)");
     ctx.globalAlpha = al;
     ctx.fillStyle = g;
     ctx.beginPath();
     ctx.arc(s.x, s.y, rr * 2.4, 0, 6.283);
     ctx.fill();
     ctx.strokeStyle = p.c1;
     ctx.lineWidth = Math.max(1, 1.5 * sc);
     for (let i = 0; i < 3; i++) {
      const a0 = t / 260 * (i % 2 ? -1 : 1) + i * 2.1;
      ctx.beginPath();
      ctx.arc(s.x, s.y, rr * (1.05 + i * .18), a0, a0 + 2.2);
      ctx.stroke();
     }
     ctx.globalAlpha = 1;
    };
    if (pr < .3) {
     const k = pr / .3;
     orbAt(f, OR * (.25 + .75 * k), .5 + .5 * k);
     for (let i = 0; i < cnt / 25; i++) {
      const a = Math.random() * 6.283, d = OR * 3.2;
      this.ps.push({
       x: f.x + Math.cos(a) * d,
       y: f.y + Math.sin(a) * d,
       vx: -Math.cos(a) * d * 2.6,
       vy: -Math.sin(a) * d * 2.6,
       age: 0,
       life: 360,
       size: p.size * .5,
       col: Math.random() < .5 ? p.c1 : p.c2,
       glyph: p.glyph,
       g: 0,
       glow: p.glow
      });
     }
    } else if (pr < .52) {
     const k = (pr - .3) / .22, e2 = k * k * (3 - 2 * k), hx = f.x + (to.x - f.x) * e2, hy = f.y + (to.y - f.y) * e2;
     orbAt({
      x: hx,
      y: hy
     }, OR, 1);
     for (let i = 0; i < cnt / 12; i++) this.spawn(hx + (Math.random() - .5) * OR, hy + (Math.random() - .5) * OR, ang0 + Math.PI + (Math.random() - .5) * 1.2, v * .25 * Math.random(), p, p.dur * .22);
    } else {
     if (!e.done.b) {
      e.done.b = 1;
      for (let i = 0; i < cnt * 1.6; i++) this.spawn(to.x, to.y, Math.random() * 6.283, v * (.4 + Math.random() * 1.4), p, p.dur * (.25 + Math.random() * .3));
      if (p.shake) {
       shake();
       setTimeout(shake, 160);
      }
      if (p.flash) flash(p.c1);
     }
     const k = (pr - .52) / .48, s = this.toScr(to), rr = R * sc * (.5 + 1.2 * (1 - Math.pow(1 - k, 3)));
     const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, rr);
     g.addColorStop(0, `rgba(255,255,255,${Math.max(0, 1 - k * 1.1)})`);
     g.addColorStop(.35, p.c1);
     g.addColorStop(.7, p.c2);
     g.addColorStop(1, "rgba(0,0,0,0)");
     ctx.globalAlpha = Math.max(0, 1 - k * k);
     ctx.fillStyle = g;
     ctx.beginPath();
     ctx.arc(s.x, s.y, rr, 0, 6.283);
     ctx.fill();
     ctx.globalAlpha = 1;
     ringDraw(to, k * 1.3);
     ringDraw(to, k * 1.3 - .25);
    }
   } else if (p.shape === "ray") {
    const a = this.toScr(f), b = this.toScr(to), k = pr < .12 ? pr / .12 : pr > .8 ? Math.max(0, (1 - pr) / .2) : 1;
    if (k > 0) {
     const W = Math.max(3, p.size * 1.7 * sc) * k * (1 + .14 * Math.sin(t / 45) + .06 * Math.sin(t / 17));
     ctx.lineCap = "round";
     const L = [ [ W * 3.4, p.c2, .22 ], [ W * 2, p.c2, .45 ], [ W, p.c1, .95 ], [ W * .38, "#ffffff", 1 ] ];
     for (const [lw, col, al] of L) {
      ctx.globalAlpha = al;
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
     }
     const len = Math.hypot(b.x - a.x, b.y - a.y) || 1, ux = (b.x - a.x) / len, uy = (b.y - a.y) / len;
     ctx.globalAlpha = .55 * k;
     ctx.strokeStyle = "#ffffff";
     ctx.lineWidth = Math.max(1, W * .22);
     const off = t / 4 % 40;
     for (let d = off; d < len; d += 40) {
      ctx.beginPath();
      ctx.moveTo(a.x + ux * d - uy * W * .5, a.y + uy * d + ux * W * .5);
      ctx.lineTo(a.x + ux * (d + 14), a.y + uy * (d + 14));
      ctx.stroke();
     }
     for (const [pt, rad] of [ [ a, W * 1.6 ], [ b, W * 2.4 ] ]) {
      const g = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, rad);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(.4, p.c1);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = k;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, rad, 0, 6.283);
      ctx.fill();
     }
     ctx.globalAlpha = 1;
     ctx.lineCap = "butt";
     const ang = Math.atan2(to.y - f.y, to.x - f.x);
     for (let i = 0; i < cnt / 12; i++) this.spawn(to.x, to.y, ang + Math.PI + (Math.random() - .5) * 2.4, v * (.3 + Math.random()), p, p.dur * .2);
    }
   } else if (p.shape === "nuke") {
    const s = this.toScr(to);
    if (!e.done.b) {
     e.done.b = 1;
     for (let i = 0; i < cnt; i++) this.spawn(to.x, to.y, Math.random() * 6.283, v * (.5 + Math.random() * 1.5), p, p.dur * (.3 + Math.random() * .4));
     e.smoke = [];
     for (let i = 0; i < 26; i++) {
      const a = Math.random() * 6.283, d = Math.random() * R * .7;
      e.smoke.push({
       x: to.x + Math.cos(a) * d,
       y: to.y + Math.sin(a) * d,
       vx: Math.cos(a) * 18,
       vy: Math.sin(a) * 18 - 22 - Math.random() * 25,
       r: R * (.25 + Math.random() * .3),
       d: Math.random() * .25
      });
     }
     if (p.shake) {
      shake();
      setTimeout(shake, 200);
      setTimeout(shake, 420);
     }
     if (p.flash) {
      flash("#ffffff");
      setTimeout(() => flash(p.c1), 120);
     }
    }
    const fk = Math.min(1, pr / .3), fr = R * sc * (.3 + 1.1 * (1 - Math.pow(1 - fk, 3))), fa = pr < .3 ? 1 : Math.max(0, 1 - (pr - .3) / .45);
    if (fa > 0) {
     const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, fr);
     g.addColorStop(0, "#ffffff");
     g.addColorStop(.25, p.c1);
     g.addColorStop(.6, p.c2);
     g.addColorStop(1, "rgba(0,0,0,0)");
     ctx.globalAlpha = fa;
     ctx.fillStyle = g;
     ctx.beginPath();
     ctx.arc(s.x, s.y, fr, 0, 6.283);
     ctx.fill();
     ctx.globalAlpha = 1;
    }
    for (let i = 0; i < 3; i++) {
     const k = pr * 1.6 - i * .12;
     if (k <= 0 || k >= 1) continue;
     ctx.strokeStyle = i ? p.c2 : "#ffffff";
     ctx.globalAlpha = (1 - k) * .9;
     ctx.lineWidth = Math.max(1, (9 - i * 3) * (1 - k) * sc);
     ctx.beginPath();
     ctx.ellipse(s.x, s.y, R * 2.4 * sc * k, R * 2.4 * sc * k * .92, 0, 0, 6.283);
     ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (e.smoke && pr > .12) {
     ctx.globalCompositeOperation = "source-over";
     const dt2 = dt;
     for (const q of e.smoke) {
      if (pr < .12 + q.d) continue;
      q.x += q.vx * dt2;
      q.y += q.vy * dt2;
      q.r *= 1 + .25 * dt2;
      const sp = this.toScr(q), al = Math.min(1, (pr - .12 - q.d) * 4) * Math.max(0, 1 - pr) * .55;
      const g = ctx.createRadialGradient(sp.x, sp.y, 0, sp.x, sp.y, q.r * sc);
      g.addColorStop(0, `rgba(48,40,36,${al})`);
      g.addColorStop(1, "rgba(48,40,36,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, q.r * sc, 0, 6.283);
      ctx.fill();
     }
     ctx.globalCompositeOperation = "lighter";
    }
   } else if (p.shape === "slash") {
    if (pr < .6) {
     const s = this.toScr(to), k = pr / .6;
     ctx.strokeStyle = "#fff";
     ctx.shadowColor = p.c1;
     ctx.shadowBlur = 14;
     ctx.lineCap = "round";
     for (let i = 0; i < 3; i++) {
      ctx.globalAlpha = 1 - k;
      ctx.lineWidth = (5 - i) * sc + 1;
      ctx.beginPath();
      const o = (i - 1) * 12 * sc;
      ctx.moveTo(s.x - 26 * sc + o, s.y - 26 * sc);
      ctx.lineTo(s.x - 26 * sc + o + 52 * sc * Math.min(1, k * 2), s.y - 26 * sc + 52 * sc * Math.min(1, k * 2));
      ctx.stroke();
     }
     ctx.globalAlpha = 1;
     ctx.shadowBlur = 0;
    }
   }
   if (e.p.shape !== "projectile" && e.p.shape !== "rain" && e.p.shape !== "slash" && e.p.shape !== "orb" && e.p.shape !== "nuke" && !e.done.fx && pr > (e.p.shape === "column" ? .1 : 0)) {
    e.done.fx = 1;
    if (p.shake) shake();
    if (p.flash) flash(p.c1);
   }
  }
  this.em = this.em.filter(e => t - e.t0 < e.p.dur);
  const ms = dt * 1e3;
  for (const q of this.ps) {
   q.age += ms;
   q.vy += q.g * dt;
   q.x += q.vx * dt;
   q.y += q.vy * dt;
   const k = 1 - q.age / q.life;
   if (k <= 0) continue;
   const s = this.toScr(q);
   const r = Math.max(.5, q.size * sc * (q.grow ? .5 + 1.2 * (1 - k) : .4 + .6 * k));
   ctx.globalAlpha = Math.min(1, k * 1.4);
   if (q.glyph) {
    ctx.fillStyle = q.col;
    ctx.font = `700 ${Math.round(r * 2.6)}px Georgia`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(q.glyph, s.x, s.y);
   } else if (q.stretch) {
    ctx.strokeStyle = q.col;
    ctx.lineWidth = r;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x, s.y - r * 5);
    ctx.stroke();
   } else {
    if (q.glow) {
     const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, r * 2.2);
     g.addColorStop(0, q.col);
     g.addColorStop(1, "rgba(0,0,0,0)");
     ctx.fillStyle = g;
     ctx.beginPath();
     ctx.arc(s.x, s.y, r * 2.2, 0, 6.283);
     ctx.fill();
    } else {
     ctx.fillStyle = q.col;
     ctx.beginPath();
     ctx.arc(s.x, s.y, r, 0, 6.283);
     ctx.fill();
    }
   }
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  this.ps = this.ps.filter(q => q.age < q.life);
  if (this.em.length || this.ps.length) this.raf = requestAnimationFrame(tt => this.frame(tt)); else ctx.clearRect(0, 0, w, h);
 };
 function shake() {
  if (stage && stage.animate) stage.animate([ {
   transform: "translate(0,0)"
  }, {
   transform: "translate(-6px,3px)"
  }, {
   transform: "translate(5px,-4px)"
  }, {
   transform: "translate(-3px,2px)"
  }, {
   transform: "translate(0,0)"
  } ], {
   duration: 320
  });
 }
 function flash(c) {
  if (!stage) return;
  const f = document.createElement("div");
  f.className = "mflash";
  f.style.background = c;
  stage.appendChild(f);
  setTimeout(() => f.remove(), 450);
 }
 function floatText(w, txt, cls) {
  if (!world) return;
  const d = document.createElement("div");
  d.className = "mfloat " + (cls || "");
  d.textContent = txt;
  d.style.left = w.x + "px";
  d.style.top = w.y + "px";
  world.appendChild(d);
  setTimeout(() => d.remove(), 1300);
 }
 const WX = [ [ "sunny", "Sunny" ], [ "rain", "Rain" ], [ "storm", "Storm" ], [ "snow", "Snow" ], [ "hail", "Hail" ], [ "fog", "Fog" ], [ "sand", "Sandstorm" ], [ "ash", "Ash" ], [ "leaves", "Leaves" ], [ "petals", "Petals" ], [ "fireflies", "Fireflies" ], [ "motes", "Magic motes" ], [ "aurora", "Aurora" ], [ "night", "Night" ] ];
 const W = {
  L: [],
  sky: [],
  raf: 0,
  last: 0,
  flash: 0,
  next: 0,
  key: ""
 };
 function wxList(m) {
  if (!m) return [];
  if (Array.isArray(m.weathers)) return m.weathers.filter(w => WX.some(x => x[0] === w.type));
  if (m.weather && m.weather.type && m.weather.type !== "none") return [ {
   type: m.weather.type,
   amt: m.weather.amt || 2
  } ];
  return [];
 }
 function wxSync(m) {
  const list = M.layers.wx ? wxList(m) : [];
  W.sky = [];
  const key = (m && m.id) + "|" + (m && m.cols) + "x" + (m && m.rows) + "|" + list.map(w => w.type + (+w.amt || 2) + (w.col || "")).join(",");
  if (key !== W.key) {
   W.key = key;
   const old = W.L;
   W.L = list.map(w => {
    const amt = Math.max(1, Math.min(3, +w.amt || 2));
    const prev = old.find(o => o.type === w.type && o.amt === amt && o.col === (w.col || ""));
    return prev || wxSeed(m, w.type, amt, w.col || "");
   });
   W.next = performance.now() + 3e3 + Math.random() * 4e3;
  }
  const on = W.L.length || W.sky.length;
  if (on && !W.raf) {
   W.last = 0;
   W.raf = requestAnimationFrame(wxFrame);
  }
  if (!on) wxClear();
 }
 function wxClear() {
  const c = root && root.querySelector("#mWx");
  if (c) c.getContext("2d").clearRect(0, 0, c.width, c.height);
 }
 function wxSeed(m, type, a, col) {
  const Lr = {
   type: type,
   amt: a,
   ps: [],
   sp: [],
   col: col || "",
   rgb: hexRgb(col)
  };
  const Wd = m.cols * CELL, Ht = m.rows * CELL, area = Math.max(.4, m.cols * m.rows / 300);
  const base = {
   sunny: 22,
   rain: 110,
   storm: 200,
   snow: 80,
   hail: 70,
   fog: 9,
   sand: 120,
   ash: 55,
   leaves: 18,
   petals: 22,
   fireflies: 22,
   motes: 34,
   aurora: 38,
   night: 0
  }[type] || 0;
  const n = Math.round(base * a * (type === "fog" ? Math.sqrt(area) : area));
  for (let i = 0; i < Math.min(n, 700); i++) Lr.ps.push({
   x: Math.random() * Wd,
   y: Math.random() * Ht,
   z: .5 + Math.random() * .8,
   ph: Math.random() * 6.28,
   r: type === "fog" ? CELL * (3 + Math.random() * 4) : 0,
   rot: Math.random() * 6.28,
   c: Math.random()
  });
  return Lr;
 }
 const AUR = [ {
  c: [ 80, 255, 150 ],
  y: .34,
  h: .42,
  f1: 1.3,
  f2: 3.1,
  f3: 7,
  s1: .35,
  s2: .6,
  s3: 1.1,
  p: 0,
  k: 1
 }, {
  c: [ 60, 225, 215 ],
  y: .55,
  h: .36,
  f1: 1.9,
  f2: 4.3,
  f3: 9,
  s1: -.28,
  s2: .5,
  s3: -.9,
  p: 2,
  k: .75
 }, {
  c: [ 175, 110, 255 ],
  y: .74,
  h: .3,
  f1: 1.1,
  f2: 3.7,
  f3: 6,
  s1: .22,
  s2: -.45,
  s3: .8,
  p: 4,
  k: .6
 } ];
 function auroraSprites() {
  return AUR.map(b => {
   const c = document.createElement("canvas");
   c.width = 1;
   c.height = 64;
   const g = c.getContext("2d"), gr = g.createLinearGradient(0, 0, 0, 64), rg = a => `rgba(${b.c[0]},${b.c[1]},${b.c[2]},${a})`;
   gr.addColorStop(0, rg(0));
   gr.addColorStop(.4, rg(.18));
   gr.addColorStop(.78, rg(.7));
   gr.addColorStop(.92, rg(1));
   gr.addColorStop(1, rg(0));
   g.fillStyle = gr;
   g.fillRect(0, 0, 1, 64);
   return c;
  });
 }
 function auroraDraw(ctx, L, t, ox, oy, w, h, a) {
  if (!L.oc) {
   L.oc = document.createElement("canvas");
   L.spr = auroraSprites();
  }
  const sc = Math.max(3, Math.ceil(Math.max(w, h) / 220)), ow = Math.max(8, Math.ceil(w / sc)), oh = Math.max(8, Math.ceil(h / sc));
  const oc = L.oc;
  if (oc.width !== ow || oc.height !== oh) {
   oc.width = ow;
   oc.height = oh;
  }
  const o = oc.getContext("2d"), tt = t / 1e3;
  o.clearRect(0, 0, ow, oh);
  o.globalCompositeOperation = "lighter";
  AUR.forEach((b, bi) => {
   for (let x = 0; x < ow; x++) {
    const u = x / ow;
    const yc = oh * (b.y + .13 * Math.sin(u * b.f1 * 6.283 + tt * b.s1 + b.p) + .06 * Math.sin(u * b.f2 * 6.283 - tt * b.s2 + b.p * 2));
    const ray = .5 + .5 * Math.sin(u * b.f3 * 6.283 + tt * b.s3 + bi * 1.7) * Math.sin(u * 2.3 * 6.283 - tt * .4 + b.p);
    const hh = oh * b.h * (.75 + .35 * Math.sin(u * 8 + tt * .7 + bi * 2));
    o.globalAlpha = Math.max(0, Math.min(1, (.32 + .2 * a) * (.25 + ray) * b.k));
    o.drawImage(L.spr[bi], 0, 0, 1, 64, x, yc - hh * .55, 1, hh);
   }
  });
  o.globalAlpha = 1;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(oc, ox, oy, w, h);
  ctx.restore();
 }
 function wxFrame(t) {
  W.raf = 0;
  const m = map();
  const c = root && root.querySelector("#mWx");
  if (!c || !root.isConnected || C.state.tab !== "map" || !m || !(W.L.length || W.sky.length)) {
   wxClear();
   return;
  }
  const dpr = window.devicePixelRatio || 1, cw = c.clientWidth, ch = c.clientHeight;
  if (c.width !== Math.round(cw * dpr) || c.height !== Math.round(ch * dpr)) {
   c.width = Math.round(cw * dpr);
   c.height = Math.round(ch * dpr);
  }
  const ctx = c.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cw, ch);
  const dt = W.last ? Math.min(.05, (t - W.last) / 1e3) : .016;
  W.last = t;
  const s = M.v.s, ox = M.v.x, oy = M.v.y, Wd = m.cols * CELL, Ht = m.rows * CELL;
  ctx.save();
  ctx.beginPath();
  ctx.rect(ox, oy, Wd * s, Ht * s);
  ctx.clip();
  const X = x => ox + x * s, Y = y => oy + y * s, wrap = p => {
   if (p.y > Ht) {
    p.y -= Ht + 20;
    p.x = Math.random() * Wd;
   }
   if (p.y < -20) p.y += Ht + 20;
   if (p.x > Wd) p.x -= Wd;
   if (p.x < 0) p.x += Wd;
  };
  const tint = col => {
   ctx.fillStyle = col;
   ctx.fillRect(ox, oy, Wd * s, Ht * s);
  };
  const has = ty => W.L.find(l => l.type === ty);
  for (const L of W.L) {
   const a = L.amt, ty = L.type;
   if (ty === "storm") tint(`rgba(8,12,28,${.18 + .08 * a})`);
   if (ty === "rain") tint(`rgba(20,30,50,${.06 * a})`);
   if (ty === "snow") tint(`rgba(220,230,255,${.05 * a})`);
   if (ty === "sand") tint(`rgba(190,140,70,${.1 + .07 * a})`);
   if (ty === "ash") tint(`rgba(60,40,30,${.08 * a})`);
   if (ty === "aurora") tint(`rgba(3,9,30,${.2 + .07 * a})`);
  }
  const nt = has("night");
  if (nt) {
   const a = nt.amt;
   tint(`rgba(6,10,32,${.3 + .13 * a})`);
   const g = ctx.createRadialGradient(ox + Wd * s / 2, oy + Ht * s / 2, Math.min(Wd, Ht) * s * .2, ox + Wd * s / 2, oy + Ht * s / 2, Math.max(Wd, Ht) * s * .75);
   g.addColorStop(0, "rgba(0,0,0,0)");
   g.addColorStop(1, `rgba(0,0,10,${.25 + .1 * a})`);
   ctx.fillStyle = g;
   ctx.fillRect(ox, oy, Wd * s, Ht * s);
  }
  if (nt || has("storm") || has("aurora")) {
   ctx.globalCompositeOperation = "destination-out";
   for (const e of m.elements || []) {
    if (e.type !== "torch" || !visible(e)) continue;
    const cx = X((e.x + .5) * CELL), cy = Y((e.y + .5) * CELL), r = CELL * 2.6 * s * (1 + .03 * Math.sin(t * .008 + e.x));
    const lg = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    lg.addColorStop(0, "rgba(0,0,0,.95)");
    lg.addColorStop(.6, "rgba(0,0,0,.5)");
    lg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = lg;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
   }
   ctx.globalCompositeOperation = "source-over";
  }
  const sn = has("sunny");
  if (sn) {
   const a = sn.amt, dim = nt ? .35 : 1;
   const g = ctx.createLinearGradient(ox, oy, ox + Wd * s, oy + Ht * s);
   g.addColorStop(0, `rgba(255,215,140,${(.1 + .05 * a) * dim})`);
   g.addColorStop(1, "rgba(255,170,80,0.02)");
   ctx.fillStyle = g;
   ctx.fillRect(ox, oy, Wd * s, Ht * s);
   ctx.globalCompositeOperation = "lighter";
   for (let i = 0; i < 4; i++) {
    const bx = (t * .012 + i * Wd / 3.2) % (Wd * 1.6) - Wd * .3;
    ctx.save();
    ctx.translate(X(bx), oy);
    ctx.rotate(.35);
    const bw = (40 + i * 25) * s;
    const g2 = ctx.createLinearGradient(-bw, 0, bw, 0);
    g2.addColorStop(0, "rgba(255,230,170,0)");
    g2.addColorStop(.5, `rgba(255,230,170,${(.05 + .025 * a) * dim})`);
    g2.addColorStop(1, "rgba(255,230,170,0)");
    ctx.fillStyle = g2;
    ctx.fillRect(-bw, -Ht * s * .2, bw * 2, Ht * s * 1.6);
    ctx.restore();
   }
   ctx.globalCompositeOperation = "source-over";
  }
  for (const L of W.L) if (L.type === "aurora") auroraDraw(ctx, L, t, ox, oy, Wd * s, Ht * s, L.amt);
  for (const L of W.L) {
   const a = L.amt, ty = L.type;
   for (const p of L.ps) {
    if (ty === "aurora") {
     const px = X(p.x), py = Y(p.y), tw = .25 + .75 * Math.sin(t * .0016 * (.6 + p.z) + p.ph * 5) ** 2, r = Math.max(.8, 1.5 * p.z * s);
     ctx.globalAlpha = .75 * tw * (p.c > .85 ? 1 : .65);
     ctx.fillStyle = p.c > .7 ? "#d8e8ff" : "#ffffff";
     ctx.beginPath();
     ctx.arc(px, py, r, 0, 6.283);
     ctx.fill();
     ctx.globalAlpha = 1;
     continue;
    }
    if (ty === "rain" || ty === "storm") {
     const vy = (ty === "storm" ? 1100 : 850) * p.z, vx = ty === "storm" ? 180 : 70;
     p.y += vy * dt;
     p.x += vx * dt;
     if (p.y > Ht && Math.random() < .35) L.sp.push({
      x: p.x - vx * .05,
      y: Math.random() * Ht,
      age: 0,
      k: "r"
     });
     wrap(p);
     ctx.strokeStyle = `rgba(${L.rgb || "170,195,235"},${.35 + .3 * p.z})`;
     ctx.lineWidth = Math.max(.8, 1.3 * p.z * s);
     ctx.beginPath();
     ctx.moveTo(X(p.x), Y(p.y));
     ctx.lineTo(X(p.x - vx * .035), Y(p.y - vy * .035));
     ctx.stroke();
    } else if (ty === "snow") {
     p.y += 40 * p.z * dt;
     p.x += Math.sin(t * .001 + p.ph) * 22 * dt;
     wrap(p);
     ctx.fillStyle = `rgba(${L.rgb || "255,255,255"},${.55 + .35 * p.z})`;
     ctx.beginPath();
     ctx.arc(X(p.x), Y(p.y), Math.max(1, 3 * p.z * s), 0, 6.283);
     ctx.fill();
    } else if (ty === "hail") {
     p.y += 650 * p.z * dt;
     p.x += 40 * dt;
     if (p.y > Ht) {
      L.sp.push({
       x: p.x,
       y: Math.random() * Ht,
       age: 0,
       k: "h"
      });
     }
     wrap(p);
     ctx.fillStyle = `rgba(${L.rgb || "235,245,255"},.9)`;
     ctx.beginPath();
     ctx.arc(X(p.x), Y(p.y), Math.max(1, 2.4 * p.z * s), 0, 6.283);
     ctx.fill();
    } else if (ty === "fog") {
     p.x += (10 + 8 * p.z) * dt;
     if (p.x - p.r > Wd) p.x = -p.r;
     const py = Y(p.y + Math.sin(t * 3e-4 + p.ph) * 20), r = p.r * s;
     const al = (.16 + .09 * a) * (.7 + .3 * Math.sin(t * 5e-4 + p.ph)) * (nt ? .6 : 1);
     const blob = px => {
      const g = ctx.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, `rgba(${L.rgb || "205,210,220"},${al})`);
      g.addColorStop(1, `rgba(${L.rgb || "205,210,220"},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(px - r, py - r, r * 2, r * 2);
     };
     blob(X(p.x));
     if (p.x - p.r < 0) blob(X(p.x) + Wd * s);
    } else if (ty === "sand") {
     p.x += (420 + 260 * p.z) * dt;
     p.y += Math.sin(t * .002 + p.ph) * 30 * dt;
     if (p.x > Wd) {
      p.x = 0;
      p.y = Math.random() * Ht;
     }
     ctx.strokeStyle = `rgba(${L.rgb || "225,190,130"},${.25 + .3 * p.z})`;
     ctx.lineWidth = Math.max(.8, 1.6 * p.z * s);
     ctx.beginPath();
     ctx.moveTo(X(p.x), Y(p.y));
     ctx.lineTo(X(p.x - 30 * p.z), Y(p.y));
     ctx.stroke();
    } else if (ty === "ash") {
     p.y += 26 * p.z * dt;
     p.x += Math.sin(t * 8e-4 + p.ph) * 16 * dt + 6 * dt;
     wrap(p);
     const hot = p.c < .25;
     ctx.fillStyle = hot ? `rgba(255,${140 + Math.round(60 * Math.sin(t * .005 + p.ph))},60,.9)` : `rgba(${L.rgb || "150,145,140"},.7)`;
     if (hot) {
      ctx.shadowColor = "#ff7a2a";
      ctx.shadowBlur = 6;
     }
     ctx.beginPath();
     ctx.arc(X(p.x), Y(p.y), Math.max(.8, (hot ? 1.8 : 2.4) * p.z * s), 0, 6.283);
     ctx.fill();
     ctx.shadowBlur = 0;
    } else if (ty === "leaves") {
     p.y += 45 * p.z * dt;
     p.x += (30 + Math.sin(t * .0012 + p.ph) * 40) * dt;
     p.rot += dt * (1 + p.z);
     wrap(p);
     ctx.save();
     ctx.translate(X(p.x), Y(p.y));
     ctx.rotate(p.rot);
     ctx.scale(1, Math.abs(Math.sin(p.rot * 1.3)) * .7 + .3);
     ctx.fillStyle = L.rgb ? `rgba(${L.rgb},${.7 + p.c * .3})` : [ "#d9822b", "#b8532a", "#e0b040", "#8a5a2b" ][Math.floor(p.c * 4)];
     ctx.beginPath();
     ctx.ellipse(0, 0, Math.max(2, 7 * p.z * s), Math.max(1, 3.5 * p.z * s), 0, 0, 6.283);
     ctx.fill();
     ctx.restore();
    } else if (ty === "petals") {
     p.y += 32 * p.z * dt;
     p.x += (24 + Math.sin(t * .0014 + p.ph) * 34) * dt;
     p.rot += dt * (1.4 + p.z);
     wrap(p);
     ctx.save();
     ctx.translate(X(p.x), Y(p.y));
     ctx.rotate(p.rot);
     ctx.scale(1, Math.abs(Math.sin(p.rot * 1.6)) * .6 + .4);
     ctx.fillStyle = `rgba(${L.rgb || (p.c < .5 ? "255,183,206" : "255,214,228")},.9)`;
     ctx.beginPath();
     ctx.ellipse(0, 0, Math.max(2, 5 * p.z * s), Math.max(1, 3 * p.z * s), 0, 0, 6.283);
     ctx.fill();
     ctx.restore();
    } else if (ty === "motes") {
     p.y -= (14 + 16 * p.z) * dt;
     p.x += Math.sin(t * .0011 + p.ph) * 14 * dt;
     wrap(p);
     const tw = .45 + .55 * Math.sin(t * .003 * (.5 + p.z) + p.ph * 4) ** 2;
     const px = X(p.x), py = Y(p.y), r = Math.max(4, 10 * p.z * s);
     ctx.globalCompositeOperation = "lighter";
     const g = ctx.createRadialGradient(px, py, 0, px, py, r);
     g.addColorStop(0, `rgba(255,255,255,${.8 * tw})`);
     g.addColorStop(.3, `rgba(${L.rgb || "150,200,255"},${.55 * tw})`);
     g.addColorStop(1, `rgba(${L.rgb || "150,200,255"},0)`);
     ctx.fillStyle = g;
     ctx.beginPath();
     ctx.arc(px, py, r, 0, 6.283);
     ctx.fill();
     ctx.globalCompositeOperation = "source-over";
    } else if (ty === "fireflies") {
     if (p.vx == null) {
      p.vx = 0;
      p.vy = 0;
     }
     p.vx += (Math.random() - .5) * 90 * dt;
     p.vy += (Math.random() - .5) * 90 * dt;
     p.vx *= .97;
     p.vy *= .97;
     const sp = Math.hypot(p.vx, p.vy);
     if (sp > 28) {
      p.vx *= 28 / sp;
      p.vy *= 28 / sp;
     }
     p.x += p.vx * dt;
     p.y += p.vy * dt;
     if (p.x < 0) p.x += Wd;
     if (p.x > Wd) p.x -= Wd;
     if (p.y < 0) p.y += Ht;
     if (p.y > Ht) p.y -= Ht;
     const blink = Math.max(0, Math.sin(t * .0016 * (.6 + p.z * .6) + p.ph * 3));
     const al = Math.pow(blink, 3) * (nt ? 1 : .75);
     if (al > .02) {
      const px = X(p.x), py = Y(p.y), r = Math.max(6, 18 * p.z * s);
      ctx.globalCompositeOperation = "lighter";
      const g = ctx.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, `rgba(240,255,170,${al})`);
      g.addColorStop(.25, `rgba(${L.rgb || "200,255,90"},${al * .6})`);
      g.addColorStop(1, `rgba(${L.rgb || "160,255,60"},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, 6.283);
      ctx.fill();
      ctx.fillStyle = `rgba(255,255,220,${al})`;
      ctx.beginPath();
      ctx.arc(px, py, Math.max(1.2, 2.2 * p.z * s), 0, 6.283);
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
     }
    } else if (ty === "sunny") {
     p.y += Math.sin(t * 4e-4 + p.ph) * 6 * dt - 3 * dt;
     p.x += Math.cos(t * 3e-4 + p.ph) * 6 * dt;
     wrap(p);
     ctx.fillStyle = `rgba(${L.rgb || "255,235,180"},${.35 + .35 * Math.sin(t * .002 + p.ph) ** 2})`;
     ctx.beginPath();
     ctx.arc(X(p.x), Y(p.y), Math.max(.8, 1.6 * p.z * s), 0, 6.283);
     ctx.fill();
    }
   }
   for (const q of L.sp) {
    q.age += dt;
    const k = q.age / (q.k === "h" ? .35 : .3);
    if (k > 1) continue;
    ctx.strokeStyle = q.k === "h" ? `rgba(240,248,255,${1 - k})` : `rgba(180,205,240,${.7 * (1 - k)})`;
    ctx.lineWidth = Math.max(.6, 1 * s);
    ctx.beginPath();
    ctx.ellipse(X(q.x), Y(q.y), (2 + k * (q.k === "h" ? 6 : 9)) * s, (1 + k * 3) * s, 0, 0, 6.283);
    ctx.stroke();
   }
   L.sp = L.sp.filter(q => q.age < .4);
   if (L.sp.length > 300) L.sp.splice(0, L.sp.length - 300);
  }
  const st = has("storm");
  if (st) {
   const a = st.amt;
   if (t > W.next) {
    W.flash = 1;
    W.next = t + (9e3 - a * 1800) * (.5 + Math.random());
   }
   if (W.flash > 0) {
    tint(`rgba(225,235,255,${W.flash * .55})`);
    W.flash -= dt * (W.flash > .6 ? 1.2 : 3);
   }
  }
  ctx.restore();
  W.raf = requestAnimationFrame(wxFrame);
 }
 async function initRoom() {
  try {
   if (!window.claude || !window.claude.use) return;
   const r = await window.claude.use("room");
   if (!r) return;
   M.room = r;
   r.on("fx", d => {
    try {
     receive(d);
    } catch (e) {}
   });
  } catch (e) {}
 }
 function send(d) {
  d.map = M.mapId;
  receive(d, true);
  try {
   M.room && M.room.emit("fx", d);
  } catch (e) {}
 }
 function receive(d, local) {
  if (!d || d.map !== M.mapId || !eng || C.state.tab !== "map") return;
  const m = map();
  if (!m) return;
  const T = id => (m.tokens || []).find(t => t.id === id);
  const num = v => Math.max(-9999, Math.min(9999, parseInt(v, 10) || 0));
  const pt = o => o && isFinite(o.x) && isFinite(o.y) ? {
   x: +o.x,
   y: +o.y
  } : null;
  if (d.type === "anim") {
   const a = sanitizeAnim(d.anim);
   if (!a) return;
   const f = pt(d.from), t = pt(d.to) || f;
   if (f) eng.play(a, f, t);
  }
  if (d.type === "attack") {
   const a = T(d.a), b = T(d.t);
   if (!a || !b) return;
   lunge(a, b);
   setTimeout(() => {
    const c = tokCenter(b);
    if (d.hit) {
     eng.play({
      shape: "slash",
      c1: "#ff6b5a",
      c2: "#fff",
      dur: 600,
      size: 4,
      count: 0,
      glow: true
     }, c, c);
     eng.play({
      shape: "burst",
      c1: "#ff6b5a",
      c2: "#8a1a12",
      count: 22,
      size: 4,
      dur: 700,
      speed: 4,
      spread: .6,
      gravity: 1,
      glow: true
     }, c, c);
     hitFlash(b);
     floatText({
      x: c.x,
      y: c.y - 20
     }, d.dmg ? "-" + num(d.dmg) : "Hit", "dmg");
    } else floatText({
     x: c.x,
     y: c.y - 20
    }, "Miss", "miss");
   }, 260);
  }
  if (d.type === "gold") {
   const b = T(d.t);
   const c = b ? tokCenter(b) : pt(d.at);
   if (!c) return;
   eng.play(COINS, c, c);
   floatText({
    x: c.x,
    y: c.y - 24
   }, "+" + num(d.amt) + " gp", "gp");
  }
  if (d.type === "heal") {
   const b = T(d.t);
   if (!b) return;
   const c = tokCenter(b);
   eng.play(Object.assign({}, PRESETS.heal, {
    count: 24,
    dur: 1100
   }), c, c);
   floatText({
    x: c.x,
    y: c.y - 20
   }, "+" + num(d.amt), "heal");
  }
 }
 function sanitizeAnim(a) {
  if (!a || typeof a !== "object") return null;
  const col = v => /^#[0-9a-fA-F]{6}$/.test(v || "") ? v : "#ffffff";
  const n = (v, lo, hi, d) => {
   v = +v;
   return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d;
  };
  return {
   shape: SHAPES.some(s => s[0] === a.shape) ? a.shape : "burst",
   c1: col(a.c1),
   c2: col(a.c2),
   count: n(a.count, 1, 250, 40),
   size: n(a.size, 1, 30, 5),
   dur: n(a.dur, 200, 5e3, 1200),
   speed: n(a.speed, 0, 12, 4),
   spread: n(a.spread, .2, 8, 1),
   gravity: n(a.gravity, -5, 5, 0),
   glow: !!a.glow,
   shake: !!a.shake,
   flash: !!a.flash,
   ring: !!a.ring,
   glyph: String(a.glyph || "").slice(0, 2)
  };
 }
 function lunge(a, b) {
  const el = world && world.querySelector(`.tok[data-id="${CSS.escape(a.id)}"]`);
  if (!el || !el.animate) return;
  const A = tokCenter(a), B = tokCenter(b);
  const dx = (B.x - A.x) * .35, dy = (B.y - A.y) * .35;
  el.animate([ {
   transform: "translate(0,0)"
  }, {
   transform: `translate(${dx}px,${dy}px) scale(1.08)`,
   offset: .4
  }, {
   transform: "translate(0,0)"
  } ], {
   duration: 420,
   easing: "cubic-bezier(.3,.9,.3,1)"
  });
 }
 function hitFlash(b) {
  const el = world && world.querySelector(`.tok[data-id="${CSS.escape(b.id)}"]`);
  if (!el || !el.animate) return;
  el.animate([ {
   transform: "translate(0,0)",
   filter: "none"
  }, {
   transform: "translate(-5px,0)",
   filter: "brightness(1.8) saturate(2) hue-rotate(-20deg)"
  }, {
   transform: "translate(5px,0)"
  }, {
   transform: "translate(0,0)",
   filter: "none"
  } ], {
   duration: 380
  });
 }
 function build() {
  root = document.createElement("div");
  root.className = "mapwrap";
  root.innerHTML = `<div class="mbar" id="mBar"></div>\n <div class="mstage" id="mStage"><div class="mworld" id="mWorld"><div class="mfloor" id="mFloor"></div><div class="mbg" id="mBg"></div><canvas class="mterr" id="mTerr"></canvas><canvas class="mterr" id="mTerrLive"></canvas><canvas class="mpaint" id="mPaint"></canvas><svg class="mink" id="mInk"></svg><div class="mgrid" id="mGrid"></div><canvas class="mterr" id="mProps"></canvas><div class="mtsel" id="mTsel" hidden></div><svg class="maoe" id="mAoe"></svg><div class="mels" id="mEls"></div><canvas class="mamb" id="mAmb"></canvas><svg class="mov" id="mOv"></svg><div class="mtoks" id="mToks"></div><canvas class="mterr mpropshi" id="mPropsHi"></canvas><canvas class="mfog" id="mFog"></canvas></div>\n <canvas class="mwx mlit" id="mLit"></canvas><canvas class="mwx" id="mWx"></canvas><canvas class="mfx" id="mFx"></canvas><div class="mhint" id="mHint" hidden></div><div class="mtl" id="mTL"><div class="miniw" id="mIni" hidden></div><div class="mev" id="mEv" hidden></div></div><div class="mpend" id="mPend"></div>\n <div class="mzoom"><button data-m="zin" aria-label="Zoom in">${I.plus}</button><button data-m="zout" aria-label="Zoom out">${I.minus}</button><button data-m="fit" aria-label="Fit map">${I.fit}</button></div>\n <div class="mempty" id="mEmpty" hidden></div></div>\n <div class="mdock"><div class="mpanel" id="mPanel"></div><div class="msub" id="mSub"></div></div><div class="mtools" id="mTools"></div><div class="mdrawer" id="mDrawer" hidden></div><div id="mSheet"></div>\n <input type="file" id="mFile" accept="image/*" hidden>`;
  stage = root.querySelector("#mStage");
  world = root.querySelector("#mWorld");
  cv = root.querySelector("#mFx");
  eng = new Engine(cv, w => ({
   x: M.v.x + w.x * M.v.s,
   y: M.v.y + w.y * M.v.s
  }), () => M.v.s);
  stage.addEventListener("pointerdown", down);
  stage.addEventListener("pointermove", move);
  stage.addEventListener("pointermove", e => {
   M.hoverW = toWorld(e.clientX, e.clientY);
  });
  stage.addEventListener("pointerleave", () => {
   M.hoverW = null;
  });
  stage.addEventListener("pointerup", up);
  stage.addEventListener("pointercancel", up);
  stage.addEventListener("wheel", e => {
   e.preventDefault();
   zoomAt(e.deltaY < 0 ? 1.12 : 1 / 1.12, e.clientX, e.clientY);
  }, {
   passive: false
  });
  const dr = root.querySelector("#mDrawer");
  dr.addEventListener("click", drawerClick);
  dr.addEventListener("pointerdown", drawerDown);
  dr.addEventListener("pointermove", drawerMove);
  dr.addEventListener("pointerup", drawerUp);
  dr.addEventListener("pointercancel", drawerUp);
  dr.addEventListener("input", ev => {
   if (ev.target.id === "dSearch") {
    M.dq = ev.target.value;
    M.dFocus = true;
    renderDrawer();
   }
  });
  if (M.assets !== null) setTimeout(loadLib, 0);
  root.addEventListener("click", click);
  root.addEventListener("input", input);
  root.addEventListener("change", change);
  window.addEventListener("resize", () => {
   if (eng) eng.kick();
  });
  if (window.ResizeObserver) new ResizeObserver(() => {
   if (!M.touched) fit(); else if (eng) eng.kick();
  }).observe(stage);
  initRoom();
  if (window.claude && window.claude.use) window.claude.use("assets").then(a => {
   M.assets = a || null;
   loadLib();
   if (C.state.tab === "map") draw();
  }).catch(() => {
   M.assets = null;
  });
 }
 function mount(host) {
  if (!host) return;
  if (!root) build();
  host.appendChild(root);
  if (window.CodexGame) window.CodexGame.attach(root);
  draw();
  const m = map();
  if (m && !M.fitted[m.id]) {
   M.fitted[m.id] = 1;
   requestAnimationFrame(() => {
    fit();
    requestAnimationFrame(fit);
   });
  } else applyView();
 }
 function draw() {
  if (!root) return;
  const m = map();
  const D = dm();
  drawBar(m);
  const empty = root.querySelector("#mEmpty");
  if (!m) {
   root.querySelector("#mIni").hidden = true;
   root.querySelector("#mEv").hidden = true;
   root.querySelector("#mFog").style.display = "none";
   empty.hidden = false;
   empty.innerHTML = D ? `<div><b>No maps yet</b><button class="btn" data-m="newmap">+ New map</button></div>` : `<div>No map shared yet.</div>`;
   world.style.display = "none";
   root.querySelector("#mTools").innerHTML = "";
   root.querySelector("#mSub").innerHTML = "";
   root.querySelector("#mPanel").innerHTML = "";
   root.querySelector("#mPend").innerHTML = "";
   return;
  }
  empty.hidden = true;
  world.style.display = "";
  const W = m.cols * CELL, H = m.rows * CELL;
  world.style.width = W + "px";
  world.style.height = H + "px";
  const fl = root.querySelector("#mFloor");
  fl.style.display = m.bg && m.bg.id && M.layers.bg ? "none" : "";
  const bg = root.querySelector("#mBg");
  if (m.bg && m.bg.id && M.layers.bg) {
   const b = m.bg;
   const url = "/_blob/" + encodeURIComponent(b.id);
   let img = bg.querySelector("img");
   if (!img || img.dataset.id !== b.id) {
    bg.innerHTML = `<img alt="" draggable="false">`;
    img = bg.querySelector("img");
    img.src = url;
    img.dataset.id = b.id;
   }
   img.style.transform = `translate(${+b.x || 0}px,${+b.y || 0}px) rotate(${+b.rot || 0}deg) scale(${+b.scale || 1})`;
   img.style.opacity = b.opacity == null ? 1 : +b.opacity;
   bg.style.display = "";
  } else bg.style.display = "none";
  const g = root.querySelector("#mGrid");
  g.style.display = m.showGrid !== false && M.layers.grid ? "" : "none";
  if (drawerOpen() && !root.querySelector("#mDrawer").contains(document.activeElement) && !DG) renderDrawer();
  wxSync(m);
  drawTerr(m);
  drawPaint(m);
  drawInk(m);
  drawAoe(m);
  drawEls(m);
  drawToks(m);
  drawFog(m);
  drawIni(m);
  drawEv(m);
  M.drawnOnce = true;
  ltKick();
  ambKick();
  drawOv(m);
  drawTools();
  drawSub();
  drawPanel(m);
  drawPend(m);
  applyView();
  if (window.CodexGame) window.CodexGame.refresh();
 }
 function drawBar(m) {
  const ms = maps();
  const pend = dm() ? C.all("mapmove").filter(x => ms.some(mm => mm.id === x.mapId)).length : 0;
  const chip = x => `<button class="mchip${m && x.id === m.id ? " on" : ""}" data-m="pick" data-id="${esc(x.id)}">${x.live && dm() ? `<i class="live" title="Players can see this map"></i>` : ""}${esc(x.title || "Map")}</button>`;
  const IS = window.CodexIslands;
  const gs = IS ? IS.group("map", ms) : [ {
   isl: null,
   items: ms
  } ];
  const chips = gs.map(g => {
   if (!g.isl) return g.items.map(chip).join("");
   const f = IS.isFolded(g.isl.id), act = m && g.items.some(x => x.id === m.id);
   return `<div class="isl${f ? " fold" : ""}${act ? " here" : ""}" style="--ic:${IS.col(g.isl.color)}"><button class="islh" data-m="islfold" data-id="${esc(g.isl.id)}" aria-expanded="${!f}"><i></i>${esc(g.isl.title)}${f ? `<small>${g.items.length}</small>` : ""}</button>${(f ? g.items.filter(x => m && x.id === m.id) : g.items).map(chip).join("")}</div>`;
  }).join("");
  root.querySelector("#mBar").innerHTML = `<div class="mchips">${chips}${dm() && C.state.canWrite ? `<button class="mchip add" data-m="newmap">+ Map</button>${ms.length > 1 || IS && IS.list("map").length ? `<button class="mchip add isladd" data-m="islands" title="Group maps into islands">⧉ Islands</button>` : ""}` : ""}</div>${m ? `<span class="mft">${esc(m.cols)}×${esc(m.rows)} · ${esc(m.ft || 5)} ft</span>` : ""}${pend ? `<span class="mbadge">${pend} move${pend > 1 ? "s" : ""} to approve</span>` : ""}`;
 }
 function aoeSvg(a, m, preview) {
  const ft = +m.ft || 5, col = /^#[0-9a-f]{6}$/i.test(a.color || "") ? a.color : "#e0662e";
  const st = `fill="${col}" fill-opacity="${a.hidden ? .15 : .3}" stroke="${col}" stroke-width="3"${a.hidden ? ' stroke-dasharray="8 6"' : ""}`;
  const da = preview ? "" : ` data-aoe="${esc(a.id)}"`;
  let s = "", lab = "", lx = 0, ly = 0;
  if (a.shape === "cells") {
   s = (a.cells || []).map(c => `<rect x="${c[0] * CELL + 2}" y="${c[1] * CELL + 2}" width="${CELL - 4}" height="${CELL - 4}" rx="6" ${st}${da}/>`).join("");
  }
  if (a.shape === "circle") {
   const r = (+a.r || ft) / ft * CELL;
   s = `<circle cx="${a.cx * CELL}" cy="${a.cy * CELL}" r="${r}" ${st}${da}/>`;
   lab = `${a.r} ft radius`;
   lx = a.cx * CELL;
   ly = a.cy * CELL;
  }
  if (a.shape === "cone") {
   const L = (+a.len || ft) / ft * CELL, ox = a.ox * CELL, oy = a.oy * CELL, h = Math.atan(.5);
   const p1 = [ ox + Math.cos(a.ang - h) * L / Math.cos(h), oy + Math.sin(a.ang - h) * L / Math.cos(h) ], p2 = [ ox + Math.cos(a.ang + h) * L / Math.cos(h), oy + Math.sin(a.ang + h) * L / Math.cos(h) ];
   s = `<polygon points="${ox},${oy} ${p1.join(",")} ${p2.join(",")}" ${st}${da}/>`;
   lab = `${a.len} ft cone`;
   lx = ox + Math.cos(a.ang) * L * .6;
   ly = oy + Math.sin(a.ang) * L * .6;
  }
  if (a.shape === "line") {
   const x1 = a.x1 * CELL, y1 = a.y1 * CELL, x2 = a.x2 * CELL, y2 = a.y2 * CELL, w = (+a.w || ft) / ft * CELL;
   const ang = Math.atan2(y2 - y1, x2 - x1), len = Math.hypot(x2 - x1, y2 - y1);
   s = `<rect x="${x1}" y="${y1 - w / 2}" width="${len}" height="${w}" transform="rotate(${ang * 180 / Math.PI} ${x1} ${y1})" ${st}${da}/>`;
   lab = `${Math.round(len / CELL) * ft} ft line`;
   lx = (x1 + x2) / 2;
   ly = (y1 + y2) / 2;
  }
  if (lab && !a.hidden) s += `<text x="${lx}" y="${ly}" class="aoelab">${esc(lab)}</text>`;
  if (M.sel && M.sel.type === "aoe" && M.sel.id === a.id) s = `<g class="aoesel">${s}</g>`;
  return s;
 }
 function paintObj(m) {
  return M.pDraft || m.paint || {};
 }
 function drawPaint(m) {
  const c = root.querySelector("#mPaint");
  c.style.display = M.layers.paint ? "" : "none";
  const p = paintObj(m);
  const sig = m.id + "|" + m.cols + "x" + m.rows + "|" + JSON.stringify(p);
  if (c.dataset.sig === sig) return;
  c.dataset.sig = sig;
  c.width = m.cols * PR;
  c.height = m.rows * PR;
  c.style.width = m.cols * CELL + "px";
  c.style.height = m.rows * CELL + "px";
  const ctx = c.getContext("2d");
  ctx.clearRect(0, 0, c.width, c.height);
  for (const k in p) {
   const [x, y] = k.split(",").map(Number);
   if (x < m.cols && y < m.rows) tile(ctx, x, y, p[k], x * PR, y * PR);
  }
  ctx.fillStyle = "rgba(0,0,0,.28)";
  for (const k in p) {
   if (p[k] !== "wall") continue;
   const [x, y] = k.split(",").map(Number);
   if (y + 1 < m.rows && p[x + "," + (y + 1)] !== "wall") ctx.fillRect(x * PR, (y + 1) * PR, PR, 5);
  }
 }
 function inkPath(s) {
  const pts = s.pts || [];
  if (!pts.length) return "";
  return "M" + pts.map(q => q[0] + " " + q[1]).join("L") + (pts.length === 1 ? "l.1 0" : "");
 }
 function drawInk(m) {
  const svg = root.querySelector("#mInk");
  svg.style.display = M.layers.paint ? "" : "none";
  svg.setAttribute("width", m.cols * CELL);
  svg.setAttribute("height", m.rows * CELL);
  const st = M.inkDraft && M.inkDraft.all || m.ink || [];
  svg.innerHTML = st.concat(M.inkDraft && M.inkDraft.cur ? [ M.inkDraft.cur ] : []).map(s => `<path d="${inkPath(s)}" stroke="${/^#[0-9a-f]{6}$/i.test(s.c || "") ? s.c : "#1b1612"}" stroke-width="${Math.max(1, Math.min(40, +s.w || 6))}"/>`).join("");
 }
 function brushCells(c, n) {
  const out = [];
  const o = Math.floor((n - 1) / 2);
  for (let dy = 0; dy < n; dy++) for (let dx = 0; dx < n; dx++) out.push([ c.x - o + dx, c.y - o + dy ]);
  return out;
 }
 function paintAt(m, w) {
  const c = cellOf(w);
  if (M.paintMode === "draw") {
   const cur = M.inkDraft.cur;
   const last = cur.pts[cur.pts.length - 1];
   const q = [ Math.round(w.x), Math.round(w.y) ];
   if (!last || Math.hypot(q[0] - last[0], q[1] - last[1]) > 3) {
    cur.pts.push(q);
    drawInk(m);
   }
   return;
  }
  if (M.paintMode === "erase") {
   let ch = false;
   for (const [x, y] of brushCells(c, M.brush)) {
    const k = x + "," + y;
    if (M.pDraft[k]) {
     delete M.pDraft[k];
     ch = true;
    }
   }
   const R = CELL * M.brush / 2;
   const before = M.inkDraft.all.length;
   M.inkDraft.all = M.inkDraft.all.filter(s => !(s.pts || []).some(q => Math.hypot(q[0] - w.x, q[1] - w.y) < R));
   if (ch) drawPaint(m);
   if (M.inkDraft.all.length !== before) drawInk(m);
   return;
  }
  if (M.paintMode === "tiles") {
   let ch = false;
   for (const [x, y] of brushCells(c, M.brush)) {
    if (x < 0 || y < 0 || x >= m.cols || y >= m.rows) continue;
    const k = x + "," + y;
    if (M.pDraft[k] !== M.ter) {
     M.pDraft[k] = M.ter;
     ch = true;
    }
   }
   if (ch) drawPaint(m);
   return;
  }
 }
 function flood(m, c) {
  if (c.x < 0 || c.y < 0 || c.x >= m.cols || c.y >= m.rows) return;
  const p = M.pDraft, from = p[c.x + "," + c.y] || "", to = M.ter;
  if (from === to) return;
  const q = [ [ c.x, c.y ] ];
  const seen = new Set;
  while (q.length) {
   const [x, y] = q.pop();
   const k = x + "," + y;
   if (seen.has(k) || x < 0 || y < 0 || x >= m.cols || y >= m.rows) continue;
   seen.add(k);
   if ((p[k] || "") !== from) continue;
   p[k] = to;
   q.push([ x + 1, y ], [ x - 1, y ], [ x, y + 1 ], [ x, y - 1 ]);
  }
  drawPaint(m);
 }
 function drawAoe(m) {
  const svg = root.querySelector("#mAoe");
  svg.setAttribute("width", m.cols * CELL);
  svg.setAttribute("height", m.rows * CELL);
  svg.style.display = M.layers.aoe ? "" : "none";
  svg.innerHTML = (m.aoe || []).filter(visible).map(a => aoeSvg(a, m)).join("");
 }
 function drawEls(m) {
  const box = root.querySelector("#mEls");
  box.style.display = M.layers.el ? "" : "none";
  const els = (m.elements || []).filter(visible).filter(e => e.type !== "light" || dm()).filter(e => e.type === "light" || !fogHides(m, e.x, e.y, 1));
  const seen = new Set;
  for (const e of els) {
   seen.add(e.id);
   let d = box.querySelector(`[data-id="${CSS.escape(e.id)}"]`);
   if (!d) {
    d = document.createElement("div");
    d.className = "mel pop";
    d.dataset.id = e.id;
    box.appendChild(d);
   }
   const T = ELS[e.type] || ELS.note;
   d.className = `mel ${esc(e.type)}${e.open ? " open" : ""}${e.hidden ? " hid" : ""}${M.sel && M.sel.type === "el" && M.sel.id === e.id ? " sel" : ""}`;
   d.style.left = e.x * CELL + "px";
   d.style.top = e.y * CELL + "px";
   d.style.setProperty("--ec", T.col);
   const inner = e.type === "icon" && e.img ? `<img src="/_blob/${encodeURIComponent(e.img)}" alt="">` : T.ic(e);
   const label = e.label && M.layers.names ? `<span class="mlab">${esc(e.label)}</span>` : "";
   const key = inner + label + (e.hidden ? "h" : "");
   if (d.dataset.k !== key) {
    d.dataset.k = key;
    d.innerHTML = (e.type === "torch" ? `<i class="glow"></i>` : "") + `<span class="ico">${inner}</span>${label}${e.hidden && dm() ? `<span class="hidb">${I.eyeoff}</span>` : ""}`;
   }
  }
  box.querySelectorAll(".mel").forEach(d => {
   if (!seen.has(d.dataset.id)) d.remove();
  });
 }
 function drawToks(m) {
  const box = root.querySelector("#mToks");
  const toks = (m.tokens || []).filter(visible).filter(t => ownTok(t) || !fogHides(m, t.x, t.y, t.size || 1));
  const seen = new Set;
  const ce = curIni();
  for (const t of toks) {
   seen.add(t.id);
   let d = box.querySelector(`.tok[data-id="${CSS.escape(t.id)}"]`);
   if (!d) {
    d = document.createElement("div");
    d.className = "tok";
    d.dataset.id = t.id;
    box.appendChild(d);
    d.style.left = t.x * CELL + "px";
    d.style.top = t.y * CELL + "px";
    if (M.drawnOnce && d.animate) d.animate([ {
     transform: "scale(0)",
     opacity: 0
    }, {
     transform: "scale(1.2)",
     opacity: 1,
     offset: .6
    }, {
     transform: "scale(1)"
    } ], {
     duration: 420,
     easing: "cubic-bezier(.3,1.4,.5,1)"
    });
   }
   if (M.drag && M.drag.id === t.id) continue;
   const n = t.size || 1, c = charOf(t);
   const name = c ? c.title : t.name;
   const col = c && C.CLASS_COL[c.cls] || t.color || "#34466e";
   const hp = c ? +c.hp || 0 : +t.hp || 0, max = c ? +c.maxHp || 0 : +t.maxHp || 0;
   const showHp = max && (c || dm());
   d.className = `tok${ownTok(t) ? " own" : ""}${t.hidden ? " hid" : ""}${M.sel && M.sel.type === "tok" && M.sel.id === t.id ? " sel" : ""}${M.pick && M.pick.a === t.id ? " picked" : ""}${max && hp <= 0 ? " down" : ""}${ce && iniMatch(ce, t) ? " turn" : ""}`;
   d.style.left = t.x * CELL + "px";
   d.style.top = t.y * CELL + "px";
   d.style.width = d.style.height = n * CELL + "px";
   d.style.setProperty("--tc", col);
   const r = n * CELL / 2 - 6, circ = 2 * Math.PI * r, frac = max ? Math.max(0, Math.min(1, hp / max)) : 0;
   const hc = frac > .5 ? "#4fc16b" : frac > .25 ? "#e0a21f" : "#e0443a";
   const timg = t.img || c && c.portrait || null;
   const face = timg ? `<img src="/_blob/${encodeURIComponent(timg)}" alt="" draggable="false">` : t.glyph && TY[t.glyph] ? tyIcon(t.glyph, "tglyph") : `<b style="font-size:${Math.round(22 * n)}px">${esc((name || "?").trim().charAt(0).toUpperCase())}</b>`;
   const cds = condsOf(t);
   d.className += cds.map(k => " c-" + k).join("");
   const key = [ face, name, hp, max, showHp, n, t.hidden, M.layers.names, cds.join(",") ].join("|");
   if (d.dataset.k !== key) {
    d.dataset.k = key;
    d.innerHTML = `<div class="disc">${face}</div>${showHp ? `<svg class="hpr" viewBox="0 0 ${n * CELL} ${n * CELL}"><circle cx="${n * CELL / 2}" cy="${n * CELL / 2}" r="${r}" stroke="rgba(0,0,0,.35)" stroke-width="5" fill="none"/><circle cx="${n * CELL / 2}" cy="${n * CELL / 2}" r="${r}" stroke="${hc}" stroke-width="5" fill="none" stroke-dasharray="${circ * frac} ${circ}" transform="rotate(-90 ${n * CELL / 2} ${n * CELL / 2})" stroke-linecap="round"/></svg>` : ""}${M.layers.names ? `<span class="tname">${esc(name || "")}</span>` : ""}${t.hidden && dm() ? `<span class="hidb">${I.eyeoff}</span>` : ""}${condFx(cds)}`;
    d.title = cds.length ? cds.map(k => (CONDS().find(x => x[0] === k) || [ , k ])[1]).join(", ") : "";
   }
  }
  box.querySelectorAll(".tok").forEach(d => {
   if (!seen.has(d.dataset.id)) d.remove();
  });
 }
 function drawOv(m) {
  const svg = root.querySelector("#mOv");
  svg.setAttribute("width", m.cols * CELL);
  svg.setAttribute("height", m.rows * CELL);
  let s = "";
  const ft = +m.ft || 5;
  for (const p of pendings()) {
   const t = (m.tokens || []).find(x => x.id === p.tokenId);
   if (!t || !visible(t)) continue;
   const a = tokCenter(t), n = t.size || 1, b = {
    x: (p.x + n / 2) * CELL,
    y: (p.y + n / 2) * CELL
   };
   s += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="pline"/><rect x="${p.x * CELL + 4}" y="${p.y * CELL + 4}" width="${n * CELL - 8}" height="${n * CELL - 8}" rx="${n * CELL / 2}" class="pghost"/><text x="${b.x}" y="${b.y + n * CELL / 2 + 16}" class="plab">${ftDist(t, p, ft)} ft · waiting</text>`;
  }
  if (M.ruler && M.ruler.b) {
   const a = M.ruler.a, b = M.ruler.b;
   const ca = cellOf(a), cb = cellOf(b);
   s += `<line x1="${(ca.x + .5) * CELL}" y1="${(ca.y + .5) * CELL}" x2="${(cb.x + .5) * CELL}" y2="${(cb.y + .5) * CELL}" class="rline"/><circle cx="${(ca.x + .5) * CELL}" cy="${(ca.y + .5) * CELL}" r="7" class="rdot"/><circle cx="${(cb.x + .5) * CELL}" cy="${(cb.y + .5) * CELL}" r="7" class="rdot"/><g transform="translate(${(cb.x + .5) * CELL} ${(cb.y + .5) * CELL - 30})"><rect x="-38" y="-16" width="76" height="28" rx="14" class="rbox"/><text y="4" class="rtxt">${ftDist(ca, cb, ft)} ft</text></g>`;
  }
  if (M.drag && M.drag.cell) {
   const d = M.drag, t = (m.tokens || []).find(x => x.id === d.id);
   if (t) {
    const n = t.size || 1;
    const bad = occupied(m, t, d.cell.x, d.cell.y);
    s += `<rect x="${d.cell.x * CELL + 3}" y="${d.cell.y * CELL + 3}" width="${n * CELL - 6}" height="${n * CELL - 6}" rx="10" class="${bad ? "snapbad" : "snap"}"/><text x="${(d.cell.x + n / 2) * CELL}" y="${d.cell.y * CELL - 8}" class="plab">${ftDist({
     x: t.x,
     y: t.y
    }, d.cell, ft)} ft${bad ? " · occupied" : ""}</text>`;
   }
  }
  if (M.dropPrev) {
   const p = M.dropPrev;
   s += `<rect x="${p.x * CELL + 3}" y="${p.y * CELL + 3}" width="${p.n * CELL - 6}" height="${p.n * CELL - 6}" rx="${p.n * CELL / 2}" class="snap"/>`;
  }
  if (M.preview) s += `<g class="aprev">${aoeSvg(M.preview, m, true)}</g>`;
  if (M.pick && M.pick.from && M.tool === "fx") {
   const f = M.pick.from;
   s += `<circle cx="${f.x}" cy="${f.y}" r="14" class="rdot pulse"/>`;
  }
  svg.innerHTML = s;
 }
 const TOOLS = [ [ "move", "Move", I.move, 0 ], [ "ruler", "Measure", I.ruler, 0 ], [ "terrain", "Terrain", I.terrain, 1 ], [ "paint", "Tiles", I.brush, 1 ], [ "aoe", "Area", I.aoe, 1 ], [ "place", "Place", I.place, 1 ], [ "fx", "Effects", I.fx, 0 ], [ "attack", "Attack", I.attack, 0 ], [ "gold", "Gold", I.gold, 1 ], [ "weather", "Weather", I.cloud, 1 ], [ "tokens", "Tokens", I.tokens, 1 ], [ "anim", "Anims", I.anim, 1 ], [ "fog", "Fog", I.fog, 1 ], [ "light", "Light", I.bulb, 1 ], [ "layers", "View", I.layers, 0 ], [ "settings", "Map", I.gear, 1 ] ];
 function drawTools() {
  const D = dm() && C.state.canWrite;
  const tb = root.querySelector("#mTools"), sx = tb.scrollLeft;
  tb.innerHTML = TOOLS.filter(t => !t[3] || D).filter(t => t[0] !== "fx" && t[0] !== "attack" || C.state.canWrite).map(([id, l, ic]) => `<button class="mtool${M.tool === id || id === "tokens" && drawerOpen() ? " on" : ""}" data-m="tool" data-t="${id}">${ic}<span>${l}</span></button>`).join("");
  tb.scrollLeft = sx;
 }
 function drawSub() {
  const el = root.querySelector("#mSub");
  let h = "";
  if (M.tool === "aoe") h = `${[ [ "cells", "Squares" ], [ "circle", "Circle" ], [ "cone", "Cone" ], [ "line", "Line" ] ].map(([k, l]) => `<button class="msc${M.aoeShape === k ? " on" : ""}" data-m="aoeshape" data-v="${k}">${l}</button>`).join("")}<span class="msep"></span>${AOE_COLS.map(c => `<button class="mcol${M.aoeColor === c ? " on" : ""}" style="--c:${c}" data-m="aoecol" data-v="${c}" aria-label="Colour"></button>`).join("")}`;
  if (M.tool === "place") h = Object.entries(ELS).filter(([k]) => k !== "icon" || M.assets).map(([k, o]) => `<button class="msc${M.elType === k ? " on" : ""}" data-m="eltype" data-v="${k}"><span style="color:${o.col}">${o.ic({})}</span>${o.n}</button>`).join("");
  if (M.tool === "fx") {
   const cat = M.fxCat || "fire";
   const mine = anims();
   const lastCat = dm() && C.state.canWrite ? [ [ "lasting", "✦ Lasting" ] ] : [];
   h = `<div class="fxwrap"><div class="fxrow">${lastCat.concat(mine.length ? [ [ "mine", "Mine" ] ] : []).concat(FXCATS).map(([k, l]) => `<button class="msc sm${cat === k ? " on" : ""}" data-m="fxcat" data-v="${k}">${l}</button>`).join("")}</div><div class="fxrow">${cat === "lasting" ? ambSub() : cat === "mine" ? mine.map(a => `<button class="msc${M.fxKey === a.id ? " on" : ""}" data-m="fxkey" data-v="${esc(a.id)}"><i class="fxdot" style="background:linear-gradient(135deg,${esc(a.c1)},${esc(a.c2)})"></i>${esc(a.title)}</button>`).join("") : Object.entries(PRESETS).filter(([, o]) => o.cat === cat).map(([k, o]) => `<button class="msc${M.fxKey === k ? " on" : ""}" data-m="fxkey" data-v="${k}"><i class="fxdot" style="background:linear-gradient(135deg,${o.c1},${o.c2})"></i>${o.name}</button>`).join("")}</div></div>`;
  }
  if (false) h = Object.entries(PRESETS).map(([k, o]) => `<button class="msc${M.fxKey === k ? " on" : ""}" data-m="fxkey" data-v="${k}"><i class="fxdot" style="background:linear-gradient(135deg,${o.c1},${o.c2})"></i>${o.name}</button>`).join("") + anims().map(a => `<button class="msc${M.fxKey === a.id ? " on" : ""}" data-m="fxkey" data-v="${esc(a.id)}"><i class="fxdot" style="background:linear-gradient(135deg,${esc(a.c1)},${esc(a.c2)})"></i>${esc(a.title)}</button>`).join("");
  if (M.tool === "terrain") h = terrSub();
  if (M.tool === "paint") {
   h = [ [ "tiles", "Tiles", I.brush ], [ "fill", "Fill", I.bucket ], [ "draw", "Draw", I.pen ], [ "erase", "Erase", I.eraser ] ].map(([k, l, ic]) => `<button class="msc${M.paintMode === k ? " on" : ""}" data-m="pmode" data-v="${k}">${ic}${l}</button>`).join("") + `<span class="msep"></span>`;
   if (M.paintMode === "tiles" || M.paintMode === "fill") h += Object.entries(TER).map(([k, o]) => `<button class="mter${M.ter === k ? " on" : ""}" data-m="ter" data-v="${k}" style="background-image:url(${tileURL(k)})" aria-label="${o.n}"><span>${o.n}</span></button>`).join("");
   if (M.paintMode === "draw") h += INK.map(c => `<button class="mcol${M.inkCol === c ? " on" : ""}" style="--c:${c}" data-m="inkcol" data-v="${c}" aria-label="Colour"></button>`).join("") + `<span class="msep"></span>` + [ [ 3, "Thin" ], [ 6, "Medium" ], [ 14, "Thick" ] ].map(([n, l]) => `<button class="msc${M.inkW === n ? " on" : ""}" data-m="inkw" data-v="${n}">${l}</button>`).join("") + `<button class="msc" data-m="inkundo">Undo</button>`;
   if (M.paintMode === "tiles" || M.paintMode === "erase") h += `<span class="msep"></span>` + [ 1, 2, 3 ].map(n => `<button class="msc${M.brush === n ? " on" : ""}" data-m="brush" data-v="${n}">${n}×${n}</button>`).join("");
   h += `<span class="msep"></span><button class="msc" data-m="pclear">Clear all</button>`;
  }
  if (M.tool === "weather") {
   const m = map();
   const list = wxList(m);
   const lab = k => (WX.find(x => x[0] === k) || [ k, k ])[1];
   h = `<div class="fxwrap"><div class="fxrow"><button class="msc${!list.length ? " on" : ""}" data-m="wxclear">Clear</button>${WX.map(([k, l]) => `<button class="msc${list.some(w => w.type === k) ? " on" : ""}" data-m="wx" data-v="${k}">${l}</button>`).join("")}</div>${list.map(w => `<div class="fxrow wxrow"><span>${lab(w.type)}</span>${[ [ 1, "Light" ], [ 2, "Medium" ], [ 3, "Heavy" ] ].map(([n, l]) => `<button class="msc sm${(+w.amt || 2) === n ? " on" : ""}" data-m="wxamt" data-v="${w.type}" data-n="${n}">${l}</button>`).join("")}<button class="msc sm" data-m="wx" data-v="${w.type}" aria-label="Remove ${lab(w.type)}">${I.x}</button></div>`).join("")}</div>`;
  }
  if (M.tool === "fog") {
   const m = map();
   const f = m && m.fog;
   if (!f || !f.on) h = `<button class="msc on" data-m="fogon">${I.fog}Turn on fog of war</button><span class="mnote2">Players only see squares you reveal</span>`; else h = [ [ "reveal", "Reveal", I.eye ], [ "hide", "Hide", I.eyeoff ] ].map(([k, l, ic]) => `<button class="msc${M.fogMode === k ? " on" : ""}" data-m="fogmode" data-v="${k}">${ic}${l}</button>`).join("") + `<span class="msep"></span>` + [ 1, 3, 5 ].map(n => `<button class="msc${M.fogBrush === n ? " on" : ""}" data-m="fogbrush" data-v="${n}">${n}×${n}</button>`).join("") + `<span class="msep"></span><button class="msc" data-m="fogparty">Reveal around party</button><button class="msc" data-m="fogall" data-v="1">Reveal all</button><button class="msc" data-m="fogall" data-v="0">Hide all</button><button class="msc" data-m="fogoff">Turn off</button>`;
  }
  if (M.tool === "light") h = ltSub(map() || {});
  if (M.tool === "layers") h = [ [ "wx", "Weather" ], [ "grid", "Grid" ], [ "bg", "Background" ], [ "terr", "Terrain" ], [ "paint", "Tiles" ], [ "aoe", "Areas" ], [ "el", "Objects" ], [ "names", "Names" ] ].map(([k, l]) => `<button class="msc${M.layers[k] ? " on" : ""}" data-m="layer" data-v="${k}">${M.layers[k] ? I.eye : I.eyeoff}${l}</button>`).join("") + (dm() ? `<span class="msep"></span><button class="msc${M.showHidden ? " on" : ""}" data-m="showhid">${M.showHidden ? I.eye : I.eyeoff}Hidden items</button>` : "");
  const sl = [ ...el.querySelectorAll(".fxrow") ].map(r => r.scrollLeft), s0 = el.scrollLeft, sameTool = el.dataset.tool === M.tool;
  el.innerHTML = h;
  el.hidden = !h;
  el.dataset.tool = M.tool;
  if (sameTool) {
   el.scrollLeft = s0;
   el.querySelectorAll(".fxrow").forEach((r, i) => {
    if (sl[i] != null) r.scrollLeft = sl[i];
   });
  }
  const hint = root.querySelector("#mHint");
  const H = {
   terrain: (M.tMode || "paint") === "props" ? M.tBox ? "Drag a box over props to select them · tap a prop to add or drop it" : M.tArm ? "Tap to place · tap a prop to edit it" : "Pick a prop, or tap one to edit it" : {
    line: "Drag to draw a straight line",
    cells: "Tap or drag over squares",
    box: "Drag to make a box",
    circle: "Drag to make a circle"
   }[M.tShape] || (M.tMode === "erase" ? "Erase with one finger · two fingers to move" : "Paint with one finger · two fingers to move"),
   paint: M.paintMode === "fill" ? "Tap an area to fill it" : M.paintMode === "draw" ? "Draw with one finger · two fingers to move" : "Paint with one finger · two fingers to move",
   ruler: "Drag to measure",
   aoe: M.aoeShape === "cells" ? "Tap or drag over squares" : "Drag from the centre or start point",
   place: "Tap a square to place it",
   gold: "Tap a token to give gold",
   light: "Tap empty ground to add a light · tap a prop or light to change it",
   fx: M.fxCat === "lasting" ? "Tap the map to place it · it stays until you remove it" : M.pick ? "Now tap the target" : "Tap where it starts (or a token)",
   attack: M.pick ? "Now tap the target" : "Tap the attacker",
   fog: map() && map().fog && map().fog.on ? M.fogMode === "reveal" ? "Drag to reveal · two fingers to move" : "Drag to hide · two fingers to move" : ""
  };
  const t = H[M.tool];
  hint.hidden = !t;
  hint.textContent = t || "";
 }
 function hpRow(id, label) {
  const e = x => esc(x);
  return `<div class="mrow"><span>${label}</span><button class="mb" data-m="hp" data-id="${e(id)}" data-d="-5">−5</button><button class="mb" data-m="hp" data-id="${e(id)}" data-d="-1">−1</button><button class="mb" data-m="hp" data-id="${e(id)}" data-d="1">+1</button><button class="mb" data-m="hp" data-id="${e(id)}" data-d="5">+5</button></div><div class="mrow hpc"><input id="mHpN" class="hpn" type="number" inputmode="numeric" min="1" max="999" placeholder="Amount" aria-label="HP amount"><button class="mb danger" data-m="hp" data-id="${e(id)}" data-c="-1">Damage</button><button class="mb ok" data-m="hp" data-id="${e(id)}" data-c="1">Heal</button></div>`;
 }
 function drawPanel(m) {
  const el = root.querySelector("#mPanel");
  let h = "";
  const s = M.sel;
  const D = dm() && C.state.canWrite;
  if (M.tool === "fx" && M.fxCat === "lasting" && D) {
   h = ambPanel(m);
   if (el.dataset.h !== h) {
    el.classList.toggle("fresh", el.hidden || !el.innerHTML);
    el.dataset.h = h;
    el.innerHTML = h;
   }
   el.hidden = !h;
   return;
  }
  if (M.tool === "light" && D) {
   const le = M.lsel && M.lsel.startsWith("e:") && (m.elements || []).find(x => "e:" + x.id === M.lsel);
   const q = !le && M.lsel && (terrOf(m).p || []).find(x => x.id === M.lsel);
   h = le ? ltElPanel(m, le, true) : q && propDef(q.a) ? ltPanel(m, q, true) : "";
   if (el.dataset.h !== h) {
    el.classList.toggle("fresh", el.hidden || !el.innerHTML);
    el.dataset.h = h;
    el.innerHTML = h;
   }
   el.hidden = !h;
   return;
  }
  if (M.tool === "terrain" && D) {
   h = terrPanel(m);
   if (el.dataset.h !== h) {
    el.classList.toggle("fresh", el.hidden || !el.innerHTML);
    el.dataset.h = h;
    el.innerHTML = h;
   }
   el.hidden = !h;
   return;
  }
  if (s && s.type === "tok") {
   const t = (m.tokens || []).find(x => x.id === s.id);
   if (t) {
    const c = charOf(t);
    const name = c ? c.title : t.name;
    const hp = c ? c.hp : t.hp, max = c ? c.maxHp : t.maxHp;
    h = `<div class="mph"><b>${esc(name)}</b>${max && (c || dm()) ? `<span class="chip">${esc(hp || 0)}/${esc(max)} HP</span>` : ""}${(c ? c.ac : t.ac) ? `<span class="chip">AC ${esc(c ? c.ac : t.ac)}</span>` : ""}${t.cr != null && dm() ? `<span class="chip">CR ${esc(t.cr)}</span>` : ""}${c && c.gold ? `<span class="chip">${esc(c.gold)} gp</span>` : ""}<button class="mx" data-m="desel" aria-label="Close">${I.x}</button></div>`;
    if (D || ownTok(t)) {
     if (max) h += hpRow(t.id, "HP");
     const cds = condsOf(t);
     h += `<div class="mrow"><button class="mb${M.condOpen ? " on" : ""}" data-m="condopen">Conditions${cds.length ? ` · ${cds.map(k => (CONDS().find(x => x[0] === k) || [ , , "" ])[2]).join("")}` : ""}</button>${C.state.canWrite ? `<button class="mb" data-m="tini" data-id="${esc(t.id)}">${I.dice} Initiative</button>` : ""}${M.assets && (c ? C.canEditItem && C.canEditItem(c) : D) ? `<button class="mb" data-m="tart" data-id="${esc(t.id)}">🖼 Token art</button>` : ""}</div>`;
     if (M.condOpen) h += `<div class="mconds">${CONDS().map(([k, l, e]) => `<button class="mcond${cds.includes(k) ? " on" : ""}" data-m="tcond" data-id="${esc(t.id)}" data-v="${k}"><span>${e}</span>${l}</button>`).join("")}</div>`;
    }
    if (D) h += `<div class="mrow"><span>Size</span>${[ [ 1, "Medium" ], [ 2, "Large" ], [ 3, "Huge" ], [ 4, "Gargantuan" ] ].map(([n, l]) => `<button class="mb${(t.size || 1) === n ? " on" : ""}" data-m="tsize" data-id="${esc(t.id)}" data-v="${n}">${l}</button>`).join("")}</div>\n  <div class="mrow"><button class="mb" data-m="thide" data-id="${esc(t.id)}">${t.hidden ? I.eye + " Show to players" : I.eyeoff + " Hide from players"}</button><button class="mb" data-m="tattack" data-id="${esc(t.id)}">${I.attack} Attack</button><button class="mb" data-m="tgold" data-id="${esc(t.id)}">${I.gold} Gold</button><button class="mb danger" data-m="tdel" data-id="${esc(t.id)}">Remove</button></div>`; else if (ownTok(t) && C.state.canWrite) h += `<div class="mrow"><button class="mb" data-m="tattack" data-id="${esc(t.id)}">${I.attack} Attack</button></div>`;
   }
  }
  if (s && s.type === "el") {
   const e = (m.elements || []).find(x => x.id === s.id);
   if (e) {
    const T = ELS[e.type] || ELS.note;
    h = `<div class="mph"><b>${esc(e.label || T.n)}</b>${e.type === "chest" && e.gold ? `<span class="chip">${esc(e.gold)} gp inside</span>` : ""}<button class="mx" data-m="desel" aria-label="Close">${I.x}</button></div>`;
    if (D && e.type === "light") h += ltElPanel(m, e, false); else if (D) {
     h += `<div class="mrow">${e.type === "door" || e.type === "chest" ? `<button class="mb" data-m="eopen" data-id="${esc(e.id)}">${e.open ? "Close" : "Open"}</button>` : ""}<button class="mb" data-m="ehide" data-id="${esc(e.id)}">${e.hidden ? I.eye + " Reveal" : I.eyeoff + " Hide"}</button><button class="mb" data-m="etrig" data-id="${esc(e.id)}">${I.fx} Trigger</button><button class="mb danger" data-m="edel" data-id="${esc(e.id)}">Remove</button></div>\n   <div class="mrow"><span>Label</span><input class="mi" data-m="elabel" data-id="${esc(e.id)}" value="${esc(e.label || "")}" placeholder="${esc(T.n)}">${e.type === "chest" ? `<span>Gold</span><input class="mi sm" type="number" inputmode="numeric" data-m="egold" data-id="${esc(e.id)}" value="${esc(e.gold || "")}">` : ""}</div>\n   <div class="mrow"><span>Effect</span><select class="mi" data-m="eanim" data-id="${esc(e.id)}"><option value="">None</option>${FXCATS.map(([ck, cl]) => `<optgroup label="${cl}">${Object.entries(PRESETS).filter(([, o]) => o.cat === ck).map(([k, o]) => `<option value="${k}"${e.anim === k ? " selected" : ""}>${o.name}</option>`).join("")}</optgroup>`).join("")}${anims().map(a => `<option value="${esc(a.id)}"${e.anim === a.id ? " selected" : ""}>${esc(a.title)}</option>`).join("")}</select></div>`;
    }
   }
  }
  if (s && s.type === "aoe" && D) {
   const a = (m.aoe || []).find(x => x.id === s.id);
   if (a) h = `<div class="mph"><b>Area</b><button class="mx" data-m="desel" aria-label="Close">${I.x}</button></div><div class="mrow"><button class="mb" data-m="ahide" data-id="${esc(a.id)}">${a.hidden ? I.eye + " Show to players" : I.eyeoff + " Hide from players"}</button><button class="mb danger" data-m="adel" data-id="${esc(a.id)}">Remove</button>${(m.aoe || []).length > 1 ? `<button class="mb danger" data-m="aclear">Clear all areas</button>` : ""}</div>`;
  }
  if (s && s.type === "attack") {
   const A = (m.tokens || []).find(x => x.id === s.a), B = (m.tokens || []).find(x => x.id === s.t);
   if (A && B) {
    const an = charOf(A) ? charOf(A).title : A.name, bn = charOf(B) ? charOf(B).title : B.name;
    const ac = charOf(B) ? +charOf(B).ac || 0 : +B.ac || 0;
    const ca = charOf(A);
    const atks = (ca && ca.attacks || []).filter(x => x && x.name);
    const a = M.atk;
    const hr = a.hitRes;
    h = `<div class="mph"><b>${esc(an)} → ${esc(bn)}</b>${ac && (dm() || charOf(B)) ? `<span class="chip">AC ${ac}</span>` : ""}<button class="mx" data-m="desel" aria-label="Close">${I.x}</button></div>${atks.length ? `<div class="mrow matks">${atks.slice(0, 6).map((x, i) => `<button class="mb${a.name === x.name ? " on" : ""}" data-m="atkpick" data-v="${i}">${esc(x.name)}</button>`).join("")}</div>` : ""}\n  <div class="mrow"><span>To hit</span><input class="mi sm" id="mAtkB" inputmode="numeric" value="${esc(a.bonus != null ? a.bonus : "+0")}" aria-label="Attack bonus"><div class="mseg">${[ [ "dis", "Dis" ], [ "", "—" ], [ "adv", "Adv" ] ].map(([k, l]) => `<button class="${(a.adv || "") === k ? "on" : ""}" data-m="atkadv" data-v="${k}">${l}</button>`).join("")}</div><button class="mb on" data-m="rollhit">${I.dice} Roll</button></div>\n  ${hr ? `<div class="mres ${!ac ? "" : hr.hit ? "ok" : "bad"}"><b>${hr.total}</b>${hr.nat === 20 ? " Natural 20! Crit!" : hr.nat === 1 ? " Natural 1, oof" : ""}${ac ? hr.hit ? ` vs AC ${ac} → hits!` : ` vs AC ${ac} → misses` : ""}</div>` : ""}\n  <div class="mrow"><span>Damage</span><input class="mi" id="mDmgX" value="${esc(a.dmg || "1d6")}" aria-label="Damage dice" style="width:84px"><button class="mb" data-m="rolldmg">${I.dice} Roll${hr && hr.nat === 20 ? " crit" : ""}</button><input class="mi sm" type="number" inputmode="numeric" id="mDmg" placeholder="0" value="${esc(a.dmgVal || "")}"></div>\n  <div class="mrow"><button class="mb on" data-m="hit">Hit</button><button class="mb" data-m="miss">Miss</button></div>${dm() ? "" : `<p class="mnote">Your DM applies the damage.</p>`}`;
   }
  }
  if (s && s.type === "gold") {
   const B = (m.tokens || []).find(x => x.id === s.t);
   if (B) {
    h = `<div class="mph"><b>Give gold to ${esc(charOf(B) ? charOf(B).title : B.name)}</b><button class="mx" data-m="desel" aria-label="Close">${I.x}</button></div><div class="mrow">${[ 5, 10, 25, 50, 100 ].map(n => `<button class="mb" data-m="givegold" data-v="${n}">${n}</button>`).join("")}<input class="mi sm" type="number" inputmode="numeric" id="mGold" placeholder="Other"><button class="mb on" data-m="givegold">Give</button></div>`;
   }
  }
  const oi = el.querySelector("#mHpN"), ov = oi ? oi.value : "", of = oi && document.activeElement === oi;
  const wasHid = el.hidden || !el.innerHTML;
  if (el.dataset.h === h && !el.hidden === !!h) {
   return;
  }
  el.dataset.h = h;
  el.classList.toggle("fresh", wasHid);
  el.innerHTML = h;
  el.hidden = !h;
  const ni = el.querySelector("#mHpN");
  if (ni && ov) {
   ni.value = ov;
  }
  if (ni && of) ni.focus();
 }
 function drawPend(m) {
  const el = root.querySelector("#mPend");
  const ps = pendings();
  const ft = +m.ft || 5;
  if (!ps.length) {
   el.innerHTML = "";
   return;
  }
  el.innerHTML = ps.map(p => {
   const t = (m.tokens || []).find(x => x.id === p.tokenId);
   if (!t) return "";
   const nm = charOf(t) ? charOf(t).title : t.name;
   const mine = p.by === C.state.me;
   return `<div class="pcardm"><span><b>${esc(nm)}</b> wants to move ${ftDist(t, p, ft)} ft</span>${dm() && C.state.canWrite ? `<button class="mb ok" data-m="approve" data-id="${esc(p.id)}">${I.check}</button><button class="mb danger" data-m="deny" data-id="${esc(p.id)}">${I.x}</button>` : mine ? `<button class="mb" data-m="deny" data-id="${esc(p.id)}">Cancel</button>` : ""}</div>`;
  }).join("");
 }
 const ptrs = new Map;
 let G = null;
 function down(e) {
  if (e.target.closest(".mzoom,.mpend,.mempty,.mhint,#mIni")) return;
  try {
   stage.setPointerCapture(e.pointerId);
  } catch (_) {}
  ptrs.set(e.pointerId, {
   x: e.clientX,
   y: e.clientY
  });
  const m = map();
  if (!m) return;
  if (ptrs.size === 2) {
   const [a, b] = [ ...ptrs.values() ];
   if (M.drag) cancelDrag();
   if (M.pDraft || M.inkDraft) {
    M.pDraft = null;
    M.inkDraft = null;
    drawPaint(m);
    drawInk(m);
   }
   if (M.fogDraft) {
    M.fogDraft = null;
    drawFog(m);
   }
   if (M.tLive) {
    M.tLive = null;
    const lc = root.querySelector("#mTerrLive");
    lc.getContext("2d").clearRect(0, 0, lc.width, lc.height);
    TR.liveBox = null;
   }
   if (M.tDraftP) {
    M.tDraftP = null;
    drawTerr(m);
   }
   G = {
    type: "pinch",
    d0: Math.hypot(a.x - b.x, a.y - b.y),
    s0: M.v.s,
    mx: (a.x + b.x) / 2,
    my: (a.y + b.y) / 2,
    vx: M.v.x,
    vy: M.v.y
   };
   return;
  }
  const w = toWorld(e.clientX, e.clientY);
  const tokEl = e.target.closest(".tok"), elEl = e.target.closest(".mel"), aoeEl = e.target.closest("[data-aoe]");
  G = {
   type: "pan",
   sx: e.clientX,
   sy: e.clientY,
   vx: M.v.x,
   vy: M.v.y,
   moved: false,
   w: w,
   tok: tokEl && tokEl.dataset.id,
   el: elEl && elEl.dataset.id,
   aoe: aoeEl && aoeEl.getAttribute("data-aoe")
  };
  const D = dm() && C.state.canWrite;
  if (M.tool === "fx" && M.fxCat === "lasting" && D) {
   const a = ambHit(m, w);
   if (a) {
    G.type = "ambdrag";
    G.amb = a.id;
    G.off = {
     x: w.x - a.x,
     y: w.y - a.y
    };
    return;
   }
  }
  if (M.tool === "move" || M.tool === "light" && G.el && D && ((m.elements || []).find(x => x.id === G.el) || {}).type === "light") {
   const t = G.tok && (m.tokens || []).find(x => x.id === G.tok);
   if (t && canDrag(t) && C.state.canWrite) {
    G.type = "tok";
    const r = tokEl.getBoundingClientRect();
    G.off = {
     x: (e.clientX - r.left) / M.v.s,
     y: (e.clientY - r.top) / M.v.s
    };
    G.el2 = tokEl;
   } else if (G.el && D) {
    G.type = "eldrag";
    G.el2 = elEl;
    const r = elEl.getBoundingClientRect();
    G.off = {
     x: (e.clientX - r.left) / M.v.s,
     y: (e.clientY - r.top) / M.v.s
    };
   }
  } else if (M.tool === "terrain" && D) {
   terrDown(m, w, e);
  } else if (M.tool === "paint" && D) {
   G.type = "paint";
   M.pDraft = Object.assign({}, m.paint || {});
   M.inkDraft = {
    all: (m.ink || []).slice(),
    cur: M.paintMode === "draw" ? {
     c: M.inkCol,
     w: M.inkW,
     pts: []
    } : null
   };
   if (M.paintMode === "fill") flood(m, cellOf(w)); else paintAt(m, w);
  } else if (M.tool === "fog" && D && m.fog && m.fog.on) {
   G.type = "fog";
   M.fogDraft = Object.assign({}, m.fog.rev || {});
   fogAt(m, w);
  } else if (M.tool === "ruler") {
   G.type = "ruler";
   M.ruler = {
    a: w,
    b: w
   };
   drawOv(m);
  } else if (M.tool === "aoe" && D) {
   G.type = "aoe";
   const c = cellOf(w);
   const hx = Math.round(w.x / CELL * 2) / 2, hy = Math.round(w.y / CELL * 2) / 2;
   if (M.aoeShape === "cells") M.preview = {
    shape: "cells",
    cells: [ [ c.x, c.y ] ],
    color: M.aoeColor
   };
   if (M.aoeShape === "circle") M.preview = {
    shape: "circle",
    cx: hx,
    cy: hy,
    r: +m.ft || 5,
    color: M.aoeColor
   };
   if (M.aoeShape === "cone") M.preview = {
    shape: "cone",
    ox: hx,
    oy: hy,
    ang: 0,
    len: (+m.ft || 5) * 3,
    color: M.aoeColor
   };
   if (M.aoeShape === "line") M.preview = {
    shape: "line",
    x1: hx,
    y1: hy,
    x2: hx + 1,
    y2: hy,
    w: +m.ft || 5,
    color: M.aoeColor
   };
   drawOv(m);
  }
 }
 function move(e) {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.set(e.pointerId, {
   x: e.clientX,
   y: e.clientY
  });
  if (!G) return;
  const m = map();
  if (!m) return;
  if (G.type === "pinch") {
   if (ptrs.size < 2) return;
   M.touched = true;
   const [a, b] = [ ...ptrs.values() ];
   const d = Math.hypot(a.x - b.x, a.y - b.y);
   const s = Math.max(.15, Math.min(4, G.s0 * d / G.d0));
   const r = stage.getBoundingClientRect();
   const mx = (a.x + b.x) / 2 - r.left, my = (a.y + b.y) / 2 - r.top, omx = G.mx - r.left, omy = G.my - r.top;
   M.v.s = s;
   M.v.x = mx - (omx - G.vx) * (s / G.s0);
   M.v.y = my - (omy - G.vy) * (s / G.s0);
   applyView();
   return;
  }
  if (G.type === "paint") {
   if (M.pDraft && M.paintMode !== "fill") paintAt(m, toWorld(e.clientX, e.clientY));
   return;
  }
  if (G.type === "fog") {
   if (M.fogDraft) fogAt(m, toWorld(e.clientX, e.clientY));
   return;
  }
  if (G.type === "terr" || G.type === "tprop") {
   terrMove(m, e);
   return;
  }
  const dx = e.clientX - G.sx, dy = e.clientY - G.sy;
  if (!G.moved && Math.hypot(dx, dy) > 6) G.moved = true;
  if (!G.moved) return;
  const w = toWorld(e.clientX, e.clientY);
  if (G.type === "ambdrag") {
   const a = ambList(m).find(x => x.id === G.amb);
   if (a) {
    a.x = Math.round(w.x - G.off.x);
    a.y = Math.round(w.y - G.off.y);
    G.pos = [ a.x, a.y ];
    if (AM.st[a.id]) AM.st[a.id].ff = null;
   }
   return;
  }
  if (G.type === "pan") {
   M.touched = true;
   M.v.x = G.vx + dx;
   M.v.y = G.vy + dy;
   applyView();
  } else if (G.type === "tok") {
   const t = (m.tokens || []).find(x => x.id === G.tok);
   if (!t) return;
   const n = t.size || 1;
   M.drag = {
    id: t.id
   };
   const px = w.x - G.off.x, py = w.y - G.off.y;
   G.el2.classList.add("dragging");
   G.el2.style.left = px + "px";
   G.el2.style.top = py + "px";
   const cx = Math.max(0, Math.min(m.cols - n, Math.round(px / CELL))), cy = Math.max(0, Math.min(m.rows - n, Math.round(py / CELL)));
   M.drag.cell = {
    x: cx,
    y: cy
   };
   drawOv(m);
  } else if (G.type === "eldrag") {
   const px = w.x - G.off.x, py = w.y - G.off.y;
   G.el2.style.left = px + "px";
   G.el2.style.top = py + "px";
   G.cell = {
    x: Math.max(0, Math.min(m.cols - 1, Math.round(px / CELL))),
    y: Math.max(0, Math.min(m.rows - 1, Math.round(py / CELL)))
   };
  } else if (G.type === "ruler") {
   M.ruler.b = w;
   drawOv(m);
  } else if (G.type === "aoe" && M.preview) {
   const p = M.preview, ft = +m.ft || 5;
   if (p.shape === "cells") {
    const c = cellOf(w);
    if (c.x >= 0 && c.y >= 0 && c.x < m.cols && c.y < m.rows && !p.cells.some(q => q[0] === c.x && q[1] === c.y)) p.cells.push([ c.x, c.y ]);
   }
   if (p.shape === "circle") {
    const d = Math.hypot(w.x / CELL - p.cx, w.y / CELL - p.cy);
    p.r = Math.max(1, Math.round(d)) * ft;
   }
   if (p.shape === "cone") {
    const ddx = w.x / CELL - p.ox, ddy = w.y / CELL - p.oy;
    p.ang = Math.atan2(ddy, ddx);
    p.len = Math.max(1, Math.round(Math.hypot(ddx, ddy))) * ft;
   }
   if (p.shape === "line") {
    const ddx = w.x / CELL - p.x1, ddy = w.y / CELL - p.y1, L = Math.max(1, Math.round(Math.hypot(ddx, ddy))), a = Math.atan2(ddy, ddx);
    p.x2 = p.x1 + Math.cos(a) * L;
    p.y2 = p.y1 + Math.sin(a) * L;
   }
   drawOv(m);
  }
 }
 function up(e) {
  ptrs.delete(e.pointerId);
  if (!G) return;
  const g = G;
  if (g.type === "pinch") {
   if (ptrs.size === 0) G = null;
   return;
  }
  G = null;
  const m = map();
  if (!m) return;
  const D = dm() && C.state.canWrite;
  if (g.type === "tok") {
   if (g.moved && M.drag && M.drag.cell) {
    const c = M.drag.cell;
    M.drag = null;
    g.el2.classList.remove("dragging");
    commitMove(g.tok, c.x, c.y);
   } else {
    M.drag = null;
    g.el2 && g.el2.classList.remove("dragging");
    select({
     type: "tok",
     id: g.tok
    });
   }
   return;
  }
  if (g.type === "ambdrag") {
   if (g.moved && g.pos) {
    const [px, py] = g.pos;
    edit(mm => {
     const a = (mm.amb || []).find(x => x.id === g.amb);
     if (a) {
      a.x = px;
      a.y = py;
     }
    }, true);
   }
   M.ambSel = g.amb;
   drawPanel(m);
   return;
  }
  if (g.type === "eldrag") {
   if (g.moved && g.cell) {
    const id = g.el, c = g.cell;
    edit(mm => {
     const el = (mm.elements || []).find(x => x.id === id);
     if (el) {
      el.x = c.x;
      el.y = c.y;
     }
    });
    if (M.tool === "light") {
     M.lsel = "e:" + id;
     drawPanel(m);
    }
   } else if (M.tool === "light") {
    M.lsel = "e:" + g.el;
    drawPanel(m);
   } else select({
    type: "el",
    id: g.el
   });
   return;
  }
  if (g.type === "paint") {
   if (!M.pDraft) return;
   const p = M.pDraft, ink = M.inkDraft;
   if (ink.cur && ink.cur.pts.length) ink.all.push(ink.cur);
   if (ink.all.length > 400) ink.all = ink.all.slice(-400);
   const pc = JSON.stringify(p) !== JSON.stringify(m.paint || {}), ic = ink.all.length !== (m.ink || []).length || ink.cur && ink.cur.pts.length;
   M.pDraft = null;
   M.inkDraft = null;
   if (pc || ic) edit(mm => {
    if (pc) mm.paint = p;
    if (ic) mm.ink = ink.all;
   }, true); else {
    drawPaint(m);
    drawInk(m);
   }
   return;
  }
  if (g.type === "terr" || g.type === "tprop") {
   terrUp(m, g);
   return;
  }
  if (g.type === "fog") {
   const d = M.fogDraft;
   M.fogDraft = null;
   if (d && JSON.stringify(d) !== JSON.stringify((m.fog || {}).rev || {})) edit(mm => {
    mm.fog = Object.assign({
     on: true
    }, mm.fog || {});
    mm.fog.rev = d;
   }, true); else drawFog(m);
   return;
  }
  if (g.type === "ruler") return;
  if (g.type === "aoe") {
   const p = M.preview;
   M.preview = null;
   if (p) {
    if (p.shape === "cells" && !g.moved) {
     const c = p.cells[0];
     const hitA = (m.aoe || []).find(a => a.shape === "cells" && a.color === p.color && (a.cells || []).some(q => q[0] === c[0] && q[1] === c[1]));
     if (hitA) {
      edit(mm => {
       const a = (mm.aoe || []).find(x => x.id === hitA.id);
       if (a) {
        a.cells = a.cells.filter(q => !(q[0] === c[0] && q[1] === c[1]));
        if (!a.cells.length) mm.aoe = mm.aoe.filter(x => x.id !== a.id);
       }
      });
      return;
     }
    }
    p.id = uid();
    edit(mm => {
     mm.aoe = mm.aoe || [];
     mm.aoe.push(p);
    }, true);
   }
   drawOv(m);
   return;
  }
  if (g.moved) return;
  const w = g.w, c = cellOf(w);
  if (M.tool === "light" && D) {
   const P = propOrder(propsOf(m));
   let hit = null;
   for (let i = P.length - 1; i >= 0; i--) {
    const q = P[i], a = propDef(q.a);
    if (!a) continue;
    const {w: pw, h: ph} = pSize(a, q);
    const rr = -(+q.r || 0) * Math.PI / 180, dx = w.x - q.x, dy = w.y - q.y;
    const lx = dx * Math.cos(rr) - dy * Math.sin(rr), ly = dx * Math.sin(rr) + dy * Math.cos(rr);
    if (Math.abs(lx) < pw * .5 && Math.abs(ly) < ph * .5) {
     hit = q;
     break;
    }
   }
   if (hit) {
    M.lsel = hit.id;
    drawPanel(m);
    return;
   }
   if (c.x < 0 || c.y < 0 || c.x >= m.cols || c.y >= m.rows) return;
   const o = {
    id: uid(),
    type: "light",
    x: c.x,
    y: c.y,
    lt: {
     r: 20,
     c: "#ffb35c",
     f: 1
    }
   };
   M.lsel = "e:" + o.id;
   edit(mm => {
    mm.elements = (mm.elements || []).concat([ o ]);
   }, true);
   return;
  }
  if (M.tool === "move") {
   if (g.tok) select({
    type: "tok",
    id: g.tok
   }); else if (g.el) select({
    type: "el",
    id: g.el
   }); else if (g.aoe && D) select({
    type: "aoe",
    id: g.aoe
   }); else if (M.sel) {
    M.sel = null;
    draw();
   }
   return;
  }
  if (M.tool === "place" && D) {
   if (c.x < 0 || c.y < 0 || c.x >= m.cols || c.y >= m.rows) return;
   if (M.elType === "icon") {
    pickImage(id => edit(mm => {
     mm.elements = mm.elements || [];
     mm.elements.push({
      id: uid(),
      type: "icon",
      x: c.x,
      y: c.y,
      img: id
     });
    }, true));
    return;
   }
   const o = {
    id: uid(),
    type: M.elType,
    x: c.x,
    y: c.y
   };
   if (o.type === "trap") o.hidden = true;
   edit(mm => {
    mm.elements = mm.elements || [];
    mm.elements.push(o);
   }, true);
   return;
  }
  if (M.tool === "fx" && M.fxCat === "lasting" && D) {
   if (w.x < 0 || w.y < 0 || w.x > m.cols * CELL || w.y > m.rows * CELL) return;
   if (M.ambSel) {
    M.ambSel = null;
    drawPanel(m);
    return;
   }
   const k = AMBS[M.ambKey] ? M.ambKey : "fire";
   const o = {
    id: uid(),
    k: k,
    x: Math.round(w.x),
    y: Math.round(w.y),
    s: 1
   };
   M.ambSel = o.id;
   edit(mm => {
    mm.amb = (mm.amb || []).concat([ o ]);
   }, true);
   ambKick();
   return;
  }
  if (M.tool === "fx") {
   const t = g.tok && (m.tokens || []).find(x => x.id === g.tok);
   const pt = t ? tokCenter(t) : {
    x: (c.x + .5) * CELL,
    y: (c.y + .5) * CELL
   };
   const a = animByKey(M.fxKey) || PRESETS.fireball;
   const two = TWO(a.shape);
   if (two && !M.pick) {
    M.pick = {
     from: pt
    };
    drawSub();
    drawOv(m);
    return;
   }
   const from = M.pick ? M.pick.from : pt;
   M.pick = null;
   send({
    type: "anim",
    anim: sanitizeAnim(a),
    from: from,
    to: pt
   });
   drawSub();
   drawOv(m);
   return;
  }
  if (M.tool === "attack") {
   const t = g.tok && (m.tokens || []).find(x => x.id === g.tok);
   if (!t) {
    M.pick = null;
    drawSub();
    draw();
    return;
   }
   if (!M.pick) {
    if (!dm() && !ownTok(t)) {
     toast("Pick your own character first");
     return;
    }
    M.pick = {
     a: t.id
    };
    drawSub();
    draw();
    return;
   }
   if (t.id === M.pick.a) return;
   M.sel = {
    type: "attack",
    a: M.pick.a,
    t: t.id
   };
   M.pick = null;
   M.atk = {};
   draw();
   return;
  }
  if (M.tool === "gold" && D) {
   if (g.tok) {
    M.sel = {
     type: "gold",
     t: g.tok
    };
    draw();
   }
   return;
  }
 }
 function fogRev(m) {
  return M.fogDraft || m.fog && m.fog.rev || {};
 }
 function fogHides(m, x, y, n) {
  if (dm() || !m.fog || !m.fog.on) return false;
  const r = m.fog.rev || {}, lc = ltFog(m) ? litCells(m) : {};
  for (let dy = 0; dy < n; dy++) for (let dx = 0; dx < n; dx++) if (r[x + dx + "," + (y + dy)] || lc[x + dx + "," + (y + dy)]) return false;
  return true;
 }

 const LT_COLS = [ [ "#ffb35c", "Fire" ], [ "#ffd98a", "Candle" ], [ "#fff4e0", "White" ], [ "#8fc8ff", "Cold" ], [ "#7dff9a", "Green" ], [ "#b48cff", "Arcane" ], [ "#ff6a5a", "Red" ] ];
 const LT_RAD = [ 5, 10, 15, 20, 30, 60 ];
 function autoLight(a) {
  const n = (a && a.n || "").toLowerCase();
  if (!/\b(lanterns?|candles?|torch(es)?|fireplace|hearth|hearth oven|chandelier|sconce|brazier|campfire|bonfire|lamps?|crystal lantern|fire pit|firepit)\b/.test(n)) return null;
  const arc = /crystal|purple|arcane|magic/.test(n);
  const r = /candle/.test(n) && !/chandelier/.test(n) ? 5 : /chandelier/.test(n) ? 30 : /fireplace|hearth|bonfire|campfire|fire ?pit/.test(n) ? 25 : /brazier|torch/.test(n) ? 20 : 15;
  return {
   r: r,
   c: arc ? "#b48cff" : /candle/.test(n) ? "#ffd98a" : "#ffb35c",
   f: arc ? 2 : 1
  };
 }
 function elLit(e) {
  return e.lt && typeof e.lt === "object" ? e.lt : {
   r: 20,
   c: "#ffb35c",
   f: 1
  };
 }
 function ltRows(L, off) {
  const r = L ? +L.r : 0, col = L ? L.c : "#ffb35c", f = L ? +L.f || 0 : 1;
  return `<div class="mrow"><span>Light</span>${off ? `<button class="mb${!L ? " on" : ""}" data-m="ltr" data-v="0">Off</button>` : ""}${LT_RAD.map(n => `<button class="mb${r === n ? " on" : ""}" data-m="ltr" data-v="${n}">${n} ft</button>`).join("")}</div>${L ? `<div class="mrow"><span>Colour</span>${LT_COLS.map(([c, l]) => `<button class="mcol${col === c ? " on" : ""}" style="--c:${c}" data-m="ltc" data-v="${c}" aria-label="${l}"></button>`).join("")}</div><div class="mrow"><span>Glow</span>${[ [ 1, "Flicker" ], [ 2, "Pulse" ], [ 0, "Steady" ] ].map(([n, l]) => `<button class="mb${f === n ? " on" : ""}" data-m="ltf" data-v="${n}">${l}</button>`).join("")}</div>` : ""}${L && !ltOn(map()) ? `<p class="mnote">Turn on darkness in the Light tool to see it properly.</p>` : ""}`;
 }
 function ltElPanel(m, e, close) {
  return `${close ? `<div class="mph"><span style="color:#ffd36b">${I.bulb}</span><b>${esc(e.label || "Light")}</b><button class="mx" data-m="ltdesel" aria-label="Close">${I.x}</button></div>` : ""}${ltRows(elLit(e), false)}<div class="mrow"><button class="mb" data-m="ltehide">${e.hidden ? I.eye + " Turn on" : I.eyeoff + " Turn off"}</button><button class="mb danger" data-m="ltedel">Remove</button></div><p class="mnote">Players only see the glow, not the bulb · drag it to move</p>`;
 }
 function litOf(q, a) {
  if (q.lt === 0) return null;
  if (q.lt && +q.lt.r > 0) return q.lt;
  return autoLight(a || propDef(q.a));
 }
 function lightsOf(m) {
  const ft = +m.ft || 5, out = [];
  const hid = M.tLayHide || {};
  for (const q of propsOf(m)) {
   if (hid[lyr(q)]) continue;
   const a = propDef(q.a), L = a && litOf(q, a);
   if (!L) continue;
   out.push({
    x: q.x,
    y: q.y,
    r: +L.r / ft * CELL,
    c: /^#[0-9a-f]{6}$/i.test(L.c || "") ? L.c : "#ffb35c",
    f: +L.f || 0,
    sd: (q.x * 13 + q.y * 7) % 100
   });
  }
  for (const a of ambList(m)) {
   const lt = AMBS[a.k].lt;
   if (lt) out.push({
    x: a.x,
    y: a.y,
    r: lt[0] * Math.max(.5, Math.min(3, +a.s || 1)) / ft * CELL,
    c: lt[1],
    f: lt[2],
    sd: (a.x * 13 + a.y * 7) % 100
   });
  }
  for (const e of m.elements || []) {
   if (e.type === "light" && !e.hidden) {
    const L = elLit(e);
    if (+L.r > 0) out.push({
     x: (e.x + .5) * CELL,
     y: (e.y + .5) * CELL,
     r: +L.r / ft * CELL,
     c: /^#[0-9a-f]{6}$/i.test(L.c || "") ? L.c : "#ffb35c",
     f: +L.f || 0,
     sd: (e.x * 13 + e.y * 7) % 100
    });
    continue;
   }
   if (e.type !== "torch" || e.hidden) continue;
   out.push({
    x: (e.x + .5) * CELL,
    y: (e.y + .5) * CELL,
    r: 20 / ft * CELL,
    c: "#ffb35c",
    f: 1,
    sd: (e.x * 13 + e.y * 7) % 100
   });
  }
  return out;
 }
 function ltOn(m) {
  return !!(m && m.lt && m.lt.on);
 }
 function ltFog(m) {
  return ltOn(m) && m.lt.fog !== false;
 }
 function litCells(m) {
  const L = lightsOf(m), sig = m.id + JSON.stringify(L.map(l => [ l.x, l.y, l.r ]));
  if (LT.cells && LT.csig === sig) return LT.cells;
  const out = {};
  for (const l of L) {
   const R = l.r * 2 * .85, x0 = Math.max(0, Math.floor((l.x - R) / CELL)), x1 = Math.min(m.cols - 1, Math.floor((l.x + R) / CELL)), y0 = Math.max(0, Math.floor((l.y - R) / CELL)), y1 = Math.min(m.rows - 1, Math.floor((l.y + R) / CELL));
   for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const dx = (x + .5) * CELL - l.x, dy = (y + .5) * CELL - l.y;
    if (dx * dx + dy * dy <= R * R) out[x + "," + y] = 1;
   }
  }
  LT.cells = out;
  LT.csig = sig;
  return out;
 }
 const LT = {
  raf: 0,
  last: 0,
  sig: ""
 };
 function rgbOf(h) {
  return [ 1, 3, 5 ].map(i => parseInt(h.slice(i, i + 2), 16)).join(",");
 }
 function ltKick() {
  if (!LT.raf) LT.raf = requestAnimationFrame(ltFrame);
 }
 function ltFrame(t) {
  LT.raf = 0;
  const m = map();
  const c = root && root.querySelector("#mLit");
  if (!c) return;
  if (!root.isConnected || C.state.tab !== "map" || !ltOn(m)) {
   if (c.width) {
    c.width = c.height = 0;
    LT.sig = "";
   }
   return;
  }
  const L = lightsOf(m), anim = L.some(l => l.f);
  if (anim && t - LT.last < 33) {
   LT.raf = requestAnimationFrame(ltFrame);
   return;
  }
  LT.last = t;
  const dpr = Math.min(1.5, window.devicePixelRatio || 1), cw = c.clientWidth, ch = c.clientHeight;
  const sig = [ cw, ch, M.v.x, M.v.y, M.v.s, m.id, m.cols, m.rows, m.lt.dark, dm(), JSON.stringify(L) ].join("|");
  if (!anim && sig === LT.sig) {
   LT.raf = requestAnimationFrame(ltFrame);
   return;
  }
  LT.sig = sig;
  if (c.width !== Math.round(cw * dpr) || c.height !== Math.round(ch * dpr)) {
   c.width = Math.round(cw * dpr);
   c.height = Math.round(ch * dpr);
  }
  const g = c.getContext("2d");
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, cw, ch);
  const s = M.v.s, ox = M.v.x, oy = M.v.y, Wd = m.cols * CELL * s, Ht = m.rows * CELL * s;
  const dk = Math.max(0, Math.min(1, m.lt.dark == null ? .75 : +m.lt.dark)) * (dm() ? .6 : 1);
  g.save();
  g.beginPath();
  g.rect(ox, oy, Wd, Ht);
  g.clip();
  g.fillStyle = `rgba(5,5,14,${dk})`;
  g.fillRect(ox, oy, Wd, Ht);
  const tt = t / 1e3;
  const P = L.map(l => {
   const fl = l.f === 1 ? 1 + .035 * Math.sin(tt * 9.3 + l.sd) + .025 * Math.sin(tt * 23.1 + l.sd * 3) + .02 * Math.sin(tt * 3.7 + l.sd) : l.f === 2 ? 1 + .06 * Math.sin(tt * 1.8 + l.sd) : 1;
   return {
    x: ox + l.x * s,
    y: oy + l.y * s,
    R: l.r * 2 * s * fl,
    fl: fl,
    rgb: rgbOf(l.c),
    l: l
   };
  }).filter(p => p.x + p.R > 0 && p.y + p.R > 0 && p.x - p.R < cw && p.y - p.R < ch);
  g.globalCompositeOperation = "destination-out";
  for (const p of P) {
   const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.R);
   gr.addColorStop(0, "rgba(0,0,0,1)");
   gr.addColorStop(.42, "rgba(0,0,0,.97)");
   gr.addColorStop(.6, "rgba(0,0,0,.62)");
   gr.addColorStop(.85, "rgba(0,0,0,.2)");
   gr.addColorStop(1, "rgba(0,0,0,0)");
   g.fillStyle = gr;
   g.fillRect(p.x - p.R, p.y - p.R, p.R * 2, p.R * 2);
  }
  g.globalCompositeOperation = "lighter";
  for (const p of P) {
   const k = .75 + .25 * p.fl;
   const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.R);
   gr.addColorStop(0, `rgba(${p.rgb},${.34 * k})`);
   gr.addColorStop(.18, `rgba(${p.rgb},${.2 * k})`);
   gr.addColorStop(.5, `rgba(${p.rgb},${.08 * k})`);
   gr.addColorStop(1, `rgba(${p.rgb},0)`);
   g.fillStyle = gr;
   g.fillRect(p.x - p.R, p.y - p.R, p.R * 2, p.R * 2);
   const cr = Math.max(6, CELL * .45 * s) * (.9 + .2 * p.fl - .2);
   const g2 = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, cr);
   g2.addColorStop(0, `rgba(255,248,230,${.55 * k})`);
   g2.addColorStop(.35, `rgba(${p.rgb},${.35 * k})`);
   g2.addColorStop(1, `rgba(${p.rgb},0)`);
   g.fillStyle = g2;
   g.fillRect(p.x - cr, p.y - cr, cr * 2, cr * 2);
  }
  g.restore();
  g.globalCompositeOperation = "source-over";
  LT.raf = requestAnimationFrame(ltFrame);
 }
 function ltPanel(m, q, close) {
  const a = propDef(q.a), L = litOf(q, a);
  return `${close ? `<div class="mph"><span class="tthumb sm">${propThumb(a, 26)}</span><b>${esc(a.n || "Prop")}</b><button class="mx" data-m="ltdesel" aria-label="Close">${I.x}</button></div>` : ""}${ltRows(L, true)}`;
 }
 function ltSelEl() {
  if (M.tool === "light" && M.lsel && M.lsel.startsWith("e:")) return M.lsel.slice(2);
  if (M.tool !== "light" && M.tool !== "terrain" && M.sel && M.sel.type === "el") return M.sel.id;
  return null;
 }
 function ltEdit(fn) {
  const eid = ltSelEl();
  if (eid) {
   edit(mm => {
    const e = (mm.elements || []).find(x => x.id === eid);
    if (!e) return;
    const L = Object.assign({}, elLit(e));
    fn(L);
    if (+L.r > 0) e.lt = L;
   }, true);
   return;
  }
  const id = M.tool === "light" ? M.lsel : M.tsel;
  if (!id) return;
  edit(mm => {
   const q = ((mm.terr || {}).p || []).find(x => x.id === id);
   if (!q) return;
   const a = propDef(q.a), cur = litOf(q, a);
   const L = cur ? Object.assign({}, cur) : {
    r: 15,
    c: "#ffb35c",
    f: 1
   };
   fn(L);
   q.lt = +L.r > 0 ? L : 0;
  }, true);
 }
 function ltClick(k, v, m) {
  if (k === "lton") {
   edit(mm => {
    mm.lt = Object.assign({
     dark: .75,
     fog: true
    }, mm.lt || {}, {
     on: v === "1"
    });
   }, true);
   ltKick();
   return true;
  }
  if (k === "ltdark") {
   edit(mm => {
    mm.lt = Object.assign({
     on: true,
     fog: true
    }, mm.lt || {}, {
     dark: +v
    });
   }, true);
   return true;
  }
  if (k === "ltfog") {
   edit(mm => {
    mm.lt = Object.assign({}, mm.lt || {}, {
     fog: !(mm.lt && mm.lt.fog !== false)
    });
   }, true);
   return true;
  }
  if (k === "ltehide" || k === "ltedel") {
   const eid = ltSelEl();
   if (!eid) return true;
   edit(mm => {
    if (k === "ltedel") mm.elements = (mm.elements || []).filter(x => x.id !== eid); else {
     const e = (mm.elements || []).find(x => x.id === eid);
     if (e) e.hidden = !e.hidden;
    }
   }, true);
   if (k === "ltedel") {
    M.lsel = null;
    if (M.sel && M.sel.id === eid) M.sel = null;
   }
   return true;
  }
  if (k === "ltdesel") {
   M.lsel = null;
   drawPanel(m);
   return true;
  }
  if (k === "ltr") {
   ltEdit(L => {
    L.r = +v;
   });
   return true;
  }
  if (k === "ltc") {
   ltEdit(L => {
    L.c = v;
   });
   return true;
  }
  if (k === "ltf") {
   ltEdit(L => {
    L.f = +v;
   });
   return true;
  }
  return false;
 }
 function ltSub(m) {
  if (!ltOn(m)) return `<button class="msc on" data-m="lton" data-v="1">${I.bulb}Turn on darkness</button><span class="mnote2">Only lit areas show · tap the map to drop a light</span>`;
  const d = m.lt.dark == null ? .75 : +m.lt.dark;
  return [ [ .4, "Dusk" ], [ .62, "Dim" ], [ .75, "Dark" ], [ .92, "Pitch black" ] ].map(([n, l]) => `<button class="msc${Math.abs(d - n) < .01 ? " on" : ""}" data-m="ltdark" data-v="${n}">${l}</button>`).join("") + `<span class="msep"></span><button class="msc${ltFog(m) ? " on" : ""}" data-m="ltfog">${ltFog(m) ? I.eye : I.eyeoff}Light shows through fog</button><button class="msc" data-m="lton" data-v="0">Turn off</button>`;
 }

 const AMBS = {
  fire: {
   n: "Fire",
   c: "#ff8a2a",
   lt: [ 20, "#ffb35c", 1 ]
  },
  fountain: {
   n: "Fountain water",
   c: "#8fd3ff"
  },
  sparkle: {
   n: "Golden shine",
   c: "#ffd76a",
   lt: [ 5, "#ffd98a", 2 ]
  },
  shimmer: {
   n: "Arcane shimmer",
   c: "#b48cff",
   lt: [ 10, "#b48cff", 2 ]
  },
  circle: {
   n: "Magic circle",
   c: "#9b7bff",
   lt: [ 10, "#b48cff", 2 ]
  },
  smoke: {
   n: "Smoke",
   c: "#8a8580"
  },
  bubbles: {
   n: "Bubbling",
   c: "#7dff9a",
   lt: [ 5, "#7dff9a", 2 ]
  },
  fireflies: {
   n: "Fireflies",
   c: "#d8ff6a"
  }
 };
 const AM = {
  raf: 0,
  last: 0,
  st: {},
  spr: {}
 };
 function ambList(m) {
  return (m && Array.isArray(m.amb) ? m.amb : []).filter(a => AMBS[a.k]);
 }
 function ambSprite(col) {
  if (AM.spr[col]) return AM.spr[col];
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, col);
  g.addColorStop(.35, col.replace(/rgb\((.*)\)/, "rgba($1,.55)"));
  g.addColorStop(1, col.replace(/rgb\((.*)\)/, "rgba($1,0)"));
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return AM.spr[col] = c;
 }
 function ambKick() {
  if (!AM.raf) AM.raf = requestAnimationFrame(ambFrame);
 }
 function ambHit(m, w) {
  let best = null, bd = 1e9;
  for (const a of ambList(m)) {
   const d = Math.hypot(w.x - a.x, w.y - a.y), r = CELL * .55 * Math.max(.8, +a.s || 1);
   if (d < r && d < bd) {
    bd = d;
    best = a;
   }
  }
  return best;
 }
 function ambFrame(t) {
  AM.raf = 0;
  const m = map(), c = root && root.querySelector("#mAmb");
  if (!c) return;
  const L = ambList(m);
  if (!root.isConnected || C.state.tab !== "map" || !L.length) {
   if (c.width) c.width = c.height = 0;
   AM.st = {};
   return;
  }
  if (t - AM.last < 30) {
   AM.raf = requestAnimationFrame(ambFrame);
   return;
  }
  const dt = AM.last ? Math.min(.06, (t - AM.last) / 1e3) : .03;
  AM.last = t;
  const st = stage.getBoundingClientRect(), s = M.v.s, dpr = Math.min(1.5, window.devicePixelRatio || 1);
  const x0 = -M.v.x / s, y0 = -M.v.y / s, ww = st.width / s, hh = st.height / s;
  c.style.left = x0 + "px";
  c.style.top = y0 + "px";
  c.style.width = ww + "px";
  c.style.height = hh + "px";
  const pw = Math.round(st.width * dpr), ph = Math.round(st.height * dpr);
  if (c.width !== pw || c.height !== ph) {
   c.width = pw;
   c.height = ph;
  }
  const g = c.getContext("2d"), k = pw / ww;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, pw, ph);
  g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
  const tt = t / 1e3, seen = new Set, D = dm();
  for (const a of L) {
   seen.add(a.id);
   const S = AM.st[a.id] = AM.st[a.id] || {
    ps: [],
    rip: [],
    acc: 0,
    ff: null
   };
   const sz = Math.max(.3, Math.min(5, +a.s || 1)), B = CELL * sz, x = a.x, y = a.y;
   const vis = x + B * 2 > x0 && x - B * 2 < x0 + ww && y + B * 3 > y0 && y - B * 2 < y0 + hh;
   if (!D && m.fog && m.fog.on && fogHides(m, Math.floor(x / CELL), Math.floor(y / CELL), 1)) continue;
   const spawn = (rate, fn) => {
    S.acc += rate * dt;
    while (S.acc >= 1) {
     S.acc -= 1;
     S.ps.push(fn());
    }
   };
   const R = Math.random;
   if (a.k === "fire") spawn(55 * sz, () => ({
    x: x + (R() - .5) * B * .55,
    y: y + B * .12,
    vx: (R() - .5) * 14 * sz,
    vy: -(45 + R() * 45) * sz,
    age: 0,
    life: .45 + R() * .5,
    r: B * (.2 + R() * .14),
    smoke: R() < .12
   })); else if (a.k === "fountain") spawn(70 * sz, () => {
    const an = R() * 6.283, sp = (10 + R() * 22) * sz;
    return {
     x: x,
     y: y - B * .1,
     vx: Math.cos(an) * sp,
     vy: -(150 + R() * 45) * sz + Math.sin(an) * sp * .3,
     age: 0,
     life: 1.3 + R() * .25,
     r: B * (.06 + R() * .05),
     g: 230 * sz
    };
   }); else if (a.k === "sparkle" || a.k === "shimmer") spawn((a.k === "sparkle" ? 7 : 10) * sz, () => {
    const an = R() * 6.283, d = Math.sqrt(R()) * B * .9;
    return {
     x: x + Math.cos(an) * d,
     y: y + Math.sin(an) * d * .8,
     vx: 0,
     vy: -(4 + R() * 8) * sz,
     age: 0,
     life: .7 + R() * .9,
     r: B * (.1 + R() * .12),
     star: R() < .55
    };
   }); else if (a.k === "smoke") spawn(9 * sz, () => ({
    x: x + (R() - .5) * B * .4,
    y: y,
    vx: (R() - .3) * 10 * sz,
    vy: -(16 + R() * 14) * sz,
    age: 0,
    life: 2.6 + R() * 1.6,
    r: B * (.22 + R() * .15)
   })); else if (a.k === "bubbles") spawn(10 * sz, () => {
    const an = R() * 6.283, d = Math.sqrt(R()) * B * .45;
    return {
     x: x + Math.cos(an) * d,
     y: y + Math.sin(an) * d * .7,
     vx: 0,
     vy: -3 * sz,
     age: 0,
     life: .8 + R() * 1.1,
     r: B * (.06 + R() * .09)
    };
   }); else if (a.k === "circle") spawn(5 * sz, () => {
    const an = R() * 6.283, d = B * .85;
    return {
     x: x + Math.cos(an) * d,
     y: y + Math.sin(an) * d,
     vx: 0,
     vy: -(10 + R() * 10) * sz,
     age: 0,
     life: 1 + R(),
     r: B * .06,
     star: false
    };
   });
   if (a.k === "fireflies" && !S.ff) S.ff = Array.from({
    length: Math.round(10 * sz)
   }, () => ({
    x: x + (R() - .5) * B * 2,
    y: y + (R() - .5) * B * 1.6,
    an: R() * 6.283,
    ph: R() * 6.283
   }));
   for (const q of S.ps) {
    q.age += dt;
    if (q.g) q.vy += q.g * dt;
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    if (a.k === "fountain" && q.age >= q.life && S.rip.length < 40 && R() < .35) S.rip.push({
     x: q.x,
     y: q.y,
     age: 0
    });
   }
   S.ps = S.ps.filter(q => q.age < q.life);
   if (S.ps.length > 400) S.ps.splice(0, S.ps.length - 400);
   if (!vis) continue;
   const dot = (px, py, r, col, al) => {
    g.globalAlpha = Math.max(0, Math.min(1, al));
    g.drawImage(ambSprite(col), px - r, py - r, r * 2, r * 2);
   };
   if (a.k === "fire") {
    g.globalCompositeOperation = "lighter";
    const fl = 1 + .08 * Math.sin(tt * 11 + x) + .05 * Math.sin(tt * 27 + y);
    dot(x, y - B * .1, B * 1.1 * fl, "rgb(255,120,30)", .32);
    for (const q of S.ps) {
     const u = q.age / q.life;
     if (q.smoke) continue;
     const col = u < .25 ? "rgb(255,240,190)" : u < .55 ? "rgb(255,160,50)" : "rgb(220,60,20)";
     dot(q.x, q.y, q.r * (1 - u * .6), col, (1 - u) * .85);
    }
    g.globalCompositeOperation = "source-over";
    for (const q of S.ps) if (q.smoke) {
     const u = q.age / q.life;
     dot(q.x, q.y - B * .3, q.r * (1 + u * 2), "rgb(40,36,34)", (1 - u) * .25);
    }
   } else if (a.k === "fountain") {
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = .35;
    g.strokeStyle = "rgba(190,230,255,1)";
    g.lineWidth = Math.max(.6, B * .02);
    for (const r of S.rip) {
     r.age += dt;
     const u = r.age / .9;
     if (u >= 1) continue;
     g.globalAlpha = (1 - u) * .55;
     g.beginPath();
     g.ellipse(r.x, r.y, B * .2 * (.3 + u), B * .1 * (.3 + u), 0, 0, 6.283);
     g.stroke();
    }
    S.rip = S.rip.filter(r => r.age < .9);
    g.globalCompositeOperation = "lighter";
    dot(x, y, B * .9, "rgb(90,170,255)", .22);
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = .5;
    g.strokeStyle = "rgba(200,235,255,1)";
    g.lineWidth = Math.max(.8, B * .03);
    g.beginPath();
    g.ellipse(x, y + B * .05, B * .75, B * .42, 0, 0, 6.283);
    g.stroke();
    g.globalCompositeOperation = "lighter";
    for (const q of S.ps) {
     const u = q.age / q.life;
     dot(q.x, q.y, q.r, u < .5 ? "rgb(235,248,255)" : "rgb(140,205,255)", .8 * (1 - u * .5));
    }
   } else if (a.k === "sparkle" || a.k === "shimmer") {
    g.globalCompositeOperation = "lighter";
    const col = a.k === "sparkle" ? "rgb(255,215,110)" : "rgb(185,140,255)";
    dot(x, y, B * 1.1, col, .1 + .04 * Math.sin(tt * 2 + x));
    for (const q of S.ps) {
     const u = q.age / q.life, al = Math.sin(u * Math.PI);
     if (q.star) {
      const r = q.r * (.4 + al);
      g.globalAlpha = al;
      g.strokeStyle = "#fff";
      g.lineWidth = Math.max(.5, r * .1);
      g.beginPath();
      g.moveTo(q.x - r, q.y);
      g.lineTo(q.x + r, q.y);
      g.moveTo(q.x, q.y - r);
      g.lineTo(q.x, q.y + r);
      g.stroke();
      dot(q.x, q.y, r * .55, col, al);
     } else dot(q.x, q.y, q.r * .6, col, al * .8);
    }
   } else if (a.k === "smoke") {
    g.globalCompositeOperation = "source-over";
    for (const q of S.ps) {
     const u = q.age / q.life;
     dot(q.x, q.y, q.r * (1 + u * 2.2), "rgb(120,114,108)", Math.sin(u * Math.PI) * .3);
    }
   } else if (a.k === "bubbles") {
    g.globalCompositeOperation = "lighter";
    dot(x, y, B * .7, "rgb(90,255,130)", .14 + .05 * Math.sin(tt * 3));
    g.globalCompositeOperation = "source-over";
    for (const q of S.ps) {
     const u = q.age / q.life, r = q.r * (.5 + u * .8);
     g.globalAlpha = u > .9 ? (1 - u) * 10 : .85;
     g.strokeStyle = "rgba(170,255,190,1)";
     g.lineWidth = Math.max(.5, r * .18);
     g.beginPath();
     g.arc(q.x, q.y, r, 0, 6.283);
     g.stroke();
     g.fillStyle = "rgba(230,255,235,.9)";
     g.beginPath();
     g.arc(q.x - r * .35, q.y - r * .35, r * .22, 0, 6.283);
     g.fill();
    }
   } else if (a.k === "circle") {
    g.globalCompositeOperation = "lighter";
    const pul = .75 + .25 * Math.sin(tt * 2.2 + x);
    dot(x, y, B * 1.3, "rgb(150,110,255)", .18 * pul);
    g.strokeStyle = "rgba(200,170,255,1)";
    for (const [rad, w2, al] of [ [ B * .9, B * .05, .25 ], [ B * .9, B * .018, .9 ], [ B * .72, B * .014, .7 ] ]) {
     g.globalAlpha = al * pul;
     g.lineWidth = w2;
     g.beginPath();
     g.arc(x, y, rad, 0, 6.283);
     g.stroke();
    }
    g.lineWidth = B * .014;
    g.globalAlpha = .75 * pul;
    for (let i = 0; i < 16; i++) {
     const an = tt * .35 + i * 6.283 / 16, r1 = B * .75, r2 = B * .86;
     g.beginPath();
     g.moveTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1);
     g.lineTo(x + Math.cos(an + .12) * r2, y + Math.sin(an + .12) * r2);
     g.lineTo(x + Math.cos(an + .24) * r1, y + Math.sin(an + .24) * r1);
     g.stroke();
    }
    for (let j = 0; j < 2; j++) {
     g.beginPath();
     for (let i = 0; i <= 3; i++) {
      const an = -tt * .5 + j * Math.PI / 3 + i * 6.283 / 3, r = B * .7;
      i ? g.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r) : g.moveTo(x + Math.cos(an) * r, y + Math.sin(an) * r);
     }
     g.stroke();
    }
    for (const q of S.ps) {
     const u = q.age / q.life;
     dot(q.x, q.y, q.r, "rgb(200,170,255)", Math.sin(u * Math.PI));
    }
   } else if (a.k === "fireflies" && S.ff) {
    g.globalCompositeOperation = "lighter";
    for (const f of S.ff) {
     f.an += (R() - .5) * 2.5 * dt;
     f.x += Math.cos(f.an) * 14 * sz * dt;
     f.y += Math.sin(f.an) * 14 * sz * dt;
     const dx = f.x - x, dy = f.y - y;
     if (Math.hypot(dx, dy) > B * 1.2) f.an = Math.atan2(-dy, -dx) + (R() - .5);
     const bl = Math.max(0, Math.sin(tt * 2.1 + f.ph));
     dot(f.x, f.y, B * .16, "rgb(215,255,110)", bl * .9);
     dot(f.x, f.y, B * .04, "rgb(255,255,230)", bl);
    }
   }
   g.globalAlpha = 1;
   g.globalCompositeOperation = "source-over";
   if (D && M.tool === "fx" && M.fxCat === "lasting") {
    g.globalAlpha = M.ambSel === a.id ? .95 : .4;
    g.strokeStyle = M.ambSel === a.id ? "#ffd34d" : "#ffffff";
    g.setLineDash([ 4, 3 ]);
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(x, y, CELL * .55 * Math.max(.8, sz), 0, 6.283);
    g.stroke();
    g.setLineDash([]);
    g.globalAlpha = 1;
   }
  }
  for (const id in AM.st) if (!seen.has(id)) delete AM.st[id];
  AM.raf = requestAnimationFrame(ambFrame);
 }
 function ambSub() {
  return Object.entries(AMBS).map(([k, o]) => `<button class="msc${M.ambKey === k ? " on" : ""}" data-m="ambkey" data-v="${k}"><i class="fxdot" style="background:${o.c}"></i>${o.n}</button>`).join("");
 }
 function ambPanel(m) {
  const a = M.ambSel && ambList(m).find(x => x.id === M.ambSel);
  if (!a) return "";
  return `<div class="mph"><i class="fxdot" style="background:${AMBS[a.k].c}"></i><b>${esc(AMBS[a.k].n)}</b><button class="mx" data-m="ambdesel" aria-label="Close">${I.x}</button></div><div class="mrow"><span>Size</span><button class="mb" data-m="ambsz" data-v="-1">−</button><button class="mb" data-m="ambsz" data-v="1">+</button><button class="mb danger" data-m="ambdel">Remove</button></div><p class="mnote">Stays on the map · drag it to move</p>`;
 }
 function ambClick(k, v, m) {
  if (k === "ambkey") {
   M.ambKey = v;
   M.ambSel = null;
   drawSub();
   drawPanel(m);
   return true;
  }
  if (k === "ambdesel") {
   M.ambSel = null;
   drawPanel(m);
   return true;
  }
  if (k === "ambsz" || k === "ambdel") {
   const id = M.ambSel;
   edit(mm => {
    if (k === "ambdel") mm.amb = (mm.amb || []).filter(a => a.id !== id); else {
     const a = (mm.amb || []).find(a => a.id === id);
     if (a) a.s = Math.max(.4, Math.min(4, Math.round((+a.s || 1) * (+v > 0 ? 1.25 : .8) * 100) / 100));
    }
   }, true);
   if (k === "ambdel") M.ambSel = null;
   return true;
  }
  return false;
 }
 const FR = 4;
 function drawFog(m) {
  const c = root.querySelector("#mFog");
  const f = m.fog;
  if (!f || !f.on) {
   c.style.display = "none";
   c.dataset.sig = "";
   return;
  }
  c.style.display = "";
  c.classList.toggle("dmv", dm());
  const r = fogRev(m);
  const LS = ltFog(m) ? lightsOf(m) : [];
  const sig = m.id + "|" + m.cols + "x" + m.rows + "|" + dm() + "|" + JSON.stringify(r) + "|" + JSON.stringify(LS.map(l => [ l.x, l.y, l.r ]));
  if (c.dataset.sig === sig) return;
  c.dataset.sig = sig;
  const P = 6;
  c.width = (m.cols + P * 2) * FR;
  c.height = (m.rows + P * 2) * FR;
  c.style.width = (m.cols + P * 2) * CELL + "px";
  c.style.height = (m.rows + P * 2) * CELL + "px";
  c.style.left = -P * CELL + "px";
  c.style.top = -P * CELL + "px";
  const x = c.getContext("2d");
  x.fillStyle = "#0c0a10";
  x.fillRect(0, 0, c.width, c.height);
  for (const k in r) {
   const [a, b] = k.split(",").map(Number);
   x.clearRect((a + P) * FR, (b + P) * FR, FR, FR);
  }
  if (LS.length) {
   x.globalCompositeOperation = "destination-out";
   for (const l of LS) {
    const cx = (l.x / CELL + P) * FR, cy = (l.y / CELL + P) * FR, R = l.r * 2 / CELL * FR;
    const gr = x.createRadialGradient(cx, cy, 0, cx, cy, R);
    gr.addColorStop(0, "rgba(0,0,0,1)");
    gr.addColorStop(.55, "rgba(0,0,0,.92)");
    gr.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = gr;
    x.fillRect(cx - R, cy - R, R * 2, R * 2);
   }
   x.globalCompositeOperation = "source-over";
  }
 }
 function fogAt(m, w) {
  const c = cellOf(w);
  let ch = false;
  for (const [x, y] of brushCells(c, M.fogBrush)) {
   if (x < 0 || y < 0 || x >= m.cols || y >= m.rows) continue;
   const k = x + "," + y;
   if (M.fogMode === "reveal") {
    if (!M.fogDraft[k]) {
     M.fogDraft[k] = 1;
     ch = true;
    }
   } else if (M.fogDraft[k]) {
    delete M.fogDraft[k];
    ch = true;
   }
  }
  if (ch) drawFog(m);
 }
 const FXN = {
  charmed: 6,
  burning: 7,
  poisoned: 5,
  stunned: 3,
  unconscious: 3,
  blessed: 6,
  exhaustion: 3,
  hasted: 3,
  paralyzed: 3,
  frightened: 0,
  petrified: 0,
  hidden: 3,
  deafened: 2,
  concentrating: 0,
  restrained: 0,
  grappled: 0,
  blinded: 0,
  invisible: 0,
  incapacitated: 0,
  prone: 0
 };
 function condFx(cds) {
  let h = "";
  for (const k of cds) {
   const n = FXN[k];
   if (n == null) continue;
   h += `<div class="cfx fx-${k}">${"<i></i>".repeat(n)}</div>`;
  }
  return h;
 }
 function CONDS() {
  return window.CodexSheet && window.CodexSheet.CONDS || [ [ "prone", "Prone", "🛌" ], [ "poisoned", "Poisoned", "🤢" ], [ "stunned", "Stunned", "💫" ] ];
 }
 function condsOf(t) {
  const c = charOf(t);
  return ((c ? c.conditions : t.conditions) || []).filter(k => typeof k === "string");
 }
 function iniDoc() {
  return C.byId("ini-" + camp());
 }
 function curIni() {
  const d = iniDoc();
  if (!d) return null;
  const es = (d.entries || []).slice().sort((a, b) => (+b.init || 0) - (+a.init || 0));
  return es.length ? es[Math.min(es.length - 1, Math.max(0, d.turn || 0))] : null;
 }
 function iniMatch(e, t) {
  if (!e || !t) return false;
  if (e.tokId) return e.tokId === t.id;
  if (e.charId) return e.charId === t.charId;
  const c = charOf(t);
  return !!e.name && e.name === (c ? c.title : t.name);
 }
 function drawIni(m) {
  const el = root.querySelector("#mIni");
  const d = iniDoc();
  const es = d ? d.entries || [] : [];
  const D = dm() && C.state.canWrite;
  const setH = h => {
   if (el.dataset.h !== h) {
    el.dataset.h = h;
    el.innerHTML = h;
   }
  };
  if (!es.length) {
   el.hidden = !(D && (m.tokens || []).length);
   setH(`<button class="minib" data-m="iniadd">${I.dice} Roll initiative</button>`);
   return;
  }
  const ce = curIni();
  const vis = !ce || !ce.mon || dm() || (m.tokens || []).some(t => iniMatch(ce, t) && visible(t) && !fogHides(m, t.x, t.y, t.size || 1));
  el.hidden = false;
  setH(`<div class="mini-in"><small>ROUND ${esc(d.round || 1)}</small><button class="mini-n" data-m="inifocus"><b>${esc(vis ? ce && ce.name || "?" : "Someone")}</b>'s turn</button>${C.state.canWrite ? `<button class="minib sm" data-m="iniprev" aria-label="Previous turn">◀</button><button class="minib" data-m="ininext">Next ▶</button>` : ""}${D ? `<button class="minib sm" data-m="iniadd" aria-label="Add map tokens to initiative">+</button><button class="minib sm iniend" data-m="iniend" aria-label="End combat">${M.iniArm && Date.now() - M.iniArm < 3e3 ? "Sure?" : "End"}</button>` : ""}</div>`);
 }
 async function addIni(toks) {
  const id = "ini-" + camp();
  const cur = C.byId(id);
  const n = cur ? JSON.parse(JSON.stringify(cur)) : {
   id: id,
   kind: "initiative",
   title: "Initiative",
   campaignIds: [ camp() ],
   round: 1,
   turn: 0,
   entries: []
  };
  n.entries = n.entries || [];
  let added = 0;
  const rolls = [];
  for (const t of toks) {
   if (n.entries.some(e => iniMatch(e, t))) continue;
   const c = charOf(t);
   const dex = c ? parseInt(C.mod((c.stats || {}).dex), 10) || 0 : +t.init || 0;
   const r = 1 + Math.floor(Math.random() * 20);
   const name = c ? c.title : t.name || "Monster";
   n.entries.push(c ? {
    id: C.uid(),
    name: name,
    init: r + dex,
    hp: +c.hp || 0,
    maxHp: +c.maxHp || 0,
    charId: c.id
   } : {
    id: C.uid(),
    name: name,
    init: r + dex,
    hp: +t.hp || 0,
    maxHp: +t.maxHp || 0,
    mon: true,
    tokId: t.id
   });
   rolls.push(name + " " + (r + dex));
   added++;
  }
  if (!added) {
   toast("Already in initiative");
   return;
  }
  n.updated = Date.now();
  await C.putItem(n);
  toast(added === 1 ? rolls[0] + " for initiative" : "Rolled initiative for " + added);
  draw();
 }
 function centerOn(t) {
  const r = stage.getBoundingClientRect();
  const n = t.size || 1;
  M.touched = true;
  M.v.x = r.width / 2 - (t.x + n / 2) * CELL * M.v.s;
  M.v.y = r.height / 2 - (t.y + n / 2) * CELL * M.v.s;
  world.style.transition = "transform .45s cubic-bezier(.3,.9,.3,1)";
  applyView();
  setTimeout(() => {
   world.style.transition = "";
  }, 480);
 }
 function cancelDrag() {
  if (!M.drag) return;
  M.drag = null;
  draw();
 }
 function select(s) {
  M.sel = s;
  draw();
 }
 async function commitMove(id, x, y) {
  const m = map();
  if (!m) return;
  const t = (m.tokens || []).find(q => q.id === id);
  if (!t) return;
  if (t.x === x && t.y === y) {
   draw();
   return;
  }
  const D = dm() && C.state.canWrite;
  if (occupied(m, t, x, y) && !D) {
   toast("You can't end your move on an occupied square");
   draw();
   return;
  }
  if (D || !m.needApproval) {
   edit(mm => {
    const q = (mm.tokens || []).find(z => z.id === id);
    if (q) {
     q.x = x;
     q.y = y;
    }
   }, true);
   if (occupied(m, t, x, y)) toast("Note: that square is occupied");
   return;
  }
  const mv = {
   id: "mv-" + m.id + "-" + t.id,
   kind: "mapmove",
   mapId: m.id,
   tokenId: t.id,
   x: x,
   y: y,
   by: C.state.me || null,
   campaignIds: [ camp() ],
   created: Date.now(),
   createdBy: C.state.me || null
  };
  await C.putItem(mv);
  toast("Move sent to your DM");
  draw();
 }
 function tokById(id) {
  const m = map();
  return m && (m.tokens || []).find(t => t.id === id);
 }
 async function click(e) {
  const b = e.target.closest("[data-m]");
  if (!b || !root.contains(b)) return;
  e.stopPropagation();
  const k = b.dataset.m, id = b.dataset.id, v = b.dataset.v;
  const m = map();
  if (k === "zin") {
   const r = stage.getBoundingClientRect();
   zoomAt(1.2, r.left + r.width / 2, r.top + r.height / 2);
   return;
  }
  if (k === "zout") {
   const r = stage.getBoundingClientRect();
   zoomAt(1 / 1.2, r.left + r.width / 2, r.top + r.height / 2);
   return;
  }
  if (k === "fit") {
   M.touched = false;
   fit();
   return;
  }
  if (k === "pick") {
   M.touched = false;
   M.mapId = id;
   M.sel = null;
   M.pick = null;
   M.ruler = null;
   draw();
   if (!M.fitted[id]) {
    M.fitted[id] = 1;
    fit();
   }
   return;
  }
  if (m && terrClick(k, v, m)) return;
  if (k === "newmap") {
   openSettings(true);
   return;
  }
  if (k === "islfold") {
   window.CodexIslands.toggleFold(id);
   drawBar(map());
   return;
  }
  if (k === "islands") {
   window.CodexIslands.manage("map", () => maps().map(x => ({
    id: x.id,
    title: x.title || "Map",
    island: x.island
   })));
   return;
  }
  if (k === "tool") {
   const t = b.dataset.t;
   if (t === "tokens") {
    toggleDrawer();
    return;
   }
   if (t === "anim") {
    openBuilder();
    return;
   }
   if (t === "settings") {
    openSettings(false);
    return;
   }
   M.tool = M.tool === t && t !== "move" ? "move" : t;
   M.pick = null;
   if (M.sel && M.sel.type !== "tok" && M.sel.type !== "el" || M.tool !== "move") M.sel = null;
   if (M.tool !== "ruler") M.ruler = null;
   draw();
   return;
  }
  if (k === "aoeshape") {
   M.aoeShape = v;
   drawSub();
   return;
  }
  if (k === "aoecol") {
   M.aoeColor = v;
   drawSub();
   return;
  }
  if (k === "eltype") {
   M.elType = v;
   drawSub();
   return;
  }
  if (k === "fxcat") {
   M.fxCat = v;
   M.ambSel = null;
   if (v === "lasting" && !M.ambKey) M.ambKey = "fire";
   drawSub();
   drawPanel(m);
   return;
  }
  if (k === "fxkey") {
   M.fxKey = v;
   M.pick = null;
   drawSub();
   const a = animByKey(v);
   if (a && m) {
    const r = stage.getBoundingClientRect();
    const c = toWorld(r.left + r.width / 2, r.top + r.height / 2);
   }
   return;
  }
  if (k === "pmode") {
   M.paintMode = v;
   drawSub();
   return;
  }
  if (k === "ter") {
   M.ter = v;
   if (M.paintMode !== "tiles" && M.paintMode !== "fill") M.paintMode = "tiles";
   drawSub();
   return;
  }
  if (k === "brush") {
   M.brush = +v;
   drawSub();
   return;
  }
  if (k === "inkcol") {
   M.inkCol = v;
   drawSub();
   return;
  }
  if (k === "inkw") {
   M.inkW = +v;
   drawSub();
   return;
  }
  if (k === "inkundo") {
   if (m && (m.ink || []).length) edit(mm => {
    mm.ink = (mm.ink || []).slice(0, -1);
   }, true);
   return;
  }
  if (k === "pclear") {
   if (b.dataset.armed !== "1") {
    b.dataset.armed = "1";
    b.textContent = "Tap again";
    return;
   }
   edit(mm => {
    mm.paint = {};
    mm.ink = [];
   }, true);
   return;
  }
  if (k === "wxclear") {
   edit(mm => {
    mm.weathers = [];
    delete mm.weather;
   }, true);
   return;
  }
  if (k === "wx") {
   edit(mm => {
    const l = wxList(mm).map(w => ({
     type: w.type,
     amt: +w.amt || 2
    }));
    const i = l.findIndex(w => w.type === v);
    if (i >= 0) l.splice(i, 1); else l.push({
     type: v,
     amt: 2
    });
    mm.weathers = l;
    delete mm.weather;
   }, true);
   return;
  }
  if (k === "wxamt") {
   edit(mm => {
    const l = wxList(mm).map(w => ({
     type: w.type,
     amt: +w.amt || 2
    }));
    const w = l.find(x => x.type === v);
    if (w) w.amt = +b.dataset.n;
    mm.weathers = l;
    delete mm.weather;
   }, true);
   return;
  }
  if (k === "layer") {
   M.layers[v] = !M.layers[v];
   draw();
   return;
  }
  if (k === "showhid") {
   M.showHidden = !M.showHidden;
   draw();
   return;
  }
  if (k === "desel") {
   M.sel = null;
   draw();
   return;
  }
  if (!m) return;
  if (k === "hp") {
   const t = tokById(id);
   if (!t) return;
   let d = +b.dataset.d;
   if (b.dataset.c) {
    const inp = root.querySelector("#mHpN");
    const n = Math.abs(parseInt(inp && inp.value, 10) || 0);
    if (!n) {
     toast("Type an amount first");
     inp && inp.focus();
     return;
    }
    d = n * +b.dataset.c;
    inp.value = "";
   }
   const c = charOf(t);
   if (c) {
    const o = JSON.parse(JSON.stringify(c));
    const before = +o.hp || 0;
    o.hp = Math.max(0, Math.min(+o.maxHp || 1, before + d));
    if (o.hp === before) return;
    await real();
    await C.putItem(o);
   } else {
    edit(mm => {
     const q = (mm.tokens || []).find(z => z.id === id);
     if (q) q.hp = Math.max(0, Math.min(+q.maxHp || 0, (+q.hp || 0) + d));
    });
   }
   const ctr = tokCenter(t);
   if (d < 0) {
    hitFlash(t);
    floatText({
     x: ctr.x,
     y: ctr.y - 20
    }, String(d), "dmg");
    try {
     M.room && M.room.emit("fx", {
      map: M.mapId,
      type: "attack",
      a: t.id,
      t: t.id,
      hit: true,
      dmg: -d
     });
    } catch (_) {}
   } else send({
    type: "heal",
    t: t.id,
    amt: d
   });
   setTimeout(draw, 30);
   return;
  }
  if (k.startsWith("lt") && ltClick(k, v, map())) return;
  if (k.startsWith("amb") && ambClick(k, v, map())) return;
  if (k === "fogon" || k === "fogoff") {
   edit(mm => {
    mm.fog = Object.assign({
     rev: {}
    }, mm.fog || {});
    mm.fog.on = k === "fogon";
   }, true);
   toast(k === "fogon" ? "Fog on. Drag to reveal" : "Fog off");
   return;
  }
  if (k === "fogmode") {
   M.fogMode = v;
   drawSub();
   return;
  }
  if (k === "fogbrush") {
   M.fogBrush = +v;
   drawSub();
   return;
  }
  if (k === "fogall") {
   edit(mm => {
    mm.fog = Object.assign({
     on: true
    }, mm.fog || {});
    const r = {};
    if (v === "1") for (let y = 0; y < mm.rows; y++) for (let x = 0; x < mm.cols; x++) r[x + "," + y] = 1;
    mm.fog.rev = r;
   }, true);
   return;
  }
  if (k === "fogparty") {
   edit(mm => {
    mm.fog = Object.assign({
     on: true
    }, mm.fog || {});
    const r = Object.assign({}, mm.fog.rev || {});
    for (const t of mm.tokens || []) {
     if (!t.charId) continue;
     const n = t.size || 1;
     for (let dy = -4; dy < n + 4; dy++) for (let dx = -4; dx < n + 4; dx++) {
      const x = t.x + dx, y = t.y + dy;
      if (x < 0 || y < 0 || x >= mm.cols || y >= mm.rows) continue;
      if (Math.hypot(dx - (n - 1) / 2, dy - (n - 1) / 2) <= 4.6) r[x + "," + y] = 1;
     }
    }
    mm.fog.rev = r;
   }, true);
   return;
  }
  if (k === "condopen") {
   M.condOpen = !M.condOpen;
   draw();
   return;
  }
  if (k === "tcond") {
   const t = tokById(id);
   if (!t) return;
   const c = charOf(t);
   if (c) {
    const o = JSON.parse(JSON.stringify(c));
    const l = o.conditions || [];
    o.conditions = l.includes(v) ? l.filter(x => x !== v) : l.concat(v);
    C.quick(o);
    setTimeout(draw, 20);
   } else edit(mm => {
    const q = (mm.tokens || []).find(z => z.id === id);
    if (q) {
     const l = q.conditions || [];
     q.conditions = l.includes(v) ? l.filter(x => x !== v) : l.concat(v);
    }
   }, true);
   return;
  }
  if (k === "tart") {
   const t = tokById(id);
   if (!t) return;
   pickImage(aid => setTokArt(t, aid));
   return;
  }
  if (k === "tini") {
   addIni([ tokById(id) ].filter(Boolean));
   return;
  }
  if (k === "iniend") {
   const d = iniDoc();
   if (!d) return;
   if (!M.iniArm || Date.now() - M.iniArm > 3e3) {
    M.iniArm = Date.now();
    draw();
    setTimeout(() => {
     if (M.iniArm && Date.now() - M.iniArm >= 2900) {
      M.iniArm = 0;
      draw();
     }
    }, 3e3);
    return;
   }
   M.iniArm = 0;
   const n = JSON.parse(JSON.stringify(d));
   n.entries = [];
   n.round = 1;
   n.turn = 0;
   C.quick(n);
   toast("Combat over");
   setTimeout(draw, 30);
   return;
  }
  if (k === "iniadd") {
   addIni((m.tokens || []).filter(t => !t.hidden));
   return;
  }
  if (k === "ininext" || k === "iniprev") {
   const d = C.byId("ini-" + camp());
   if (!d) return;
   const n = JSON.parse(JSON.stringify(d));
   const es = (n.entries || []).length;
   if (!es) return;
   if (k === "ininext") {
    n.turn = (n.turn || 0) + 1;
    if (n.turn >= es) {
     n.turn = 0;
     n.round = (n.round || 1) + 1;
     toast("Round " + n.round);
    }
   } else {
    n.turn = (n.turn || 0) - 1;
    if (n.turn < 0) {
     if ((n.round || 1) > 1) {
      n.round--;
      n.turn = es - 1;
     } else n.turn = 0;
    }
   }
   n.updated = Date.now();
   await C.putItem(n);
   draw();
   const ce = curIni();
   const t = ce && (m.tokens || []).find(x => iniMatch(ce, x));
   if (t && visible(t)) centerOn(t);
   return;
  }
  if (k === "inifocus") {
   const ce = curIni();
   const t = ce && (m.tokens || []).find(x => iniMatch(ce, x));
   if (t) centerOn(t); else toast("Their token isn't on this map");
   return;
  }
  if (k === "atkpick") {
   const A = tokById(M.sel && M.sel.a);
   const ca = charOf(A);
   const x = ca && (ca.attacks || []).filter(q => q && q.name)[+v];
   if (x) {
    const b = parseInt(x.bonus, 10) || 0;
    M.atk = Object.assign({}, M.atk, {
     name: x.name,
     bonus: (b < 0 ? "" : "+") + b,
     dmg: x.dmg || "1d6",
     hitRes: null,
     dmgVal: ""
    });
    draw();
   }
   return;
  }
  if (k === "atkadv") {
   M.atk.adv = v;
   draw();
   return;
  }
  if (k === "rollhit" || k === "rolldmg") {
   const s = M.sel;
   if (!s || s.type !== "attack") return;
   const A = tokById(s.a), B = tokById(s.t);
   const an = charOf(A) ? charOf(A).title : A && A.name;
   const a = M.atk;
   a.bonus = (root.querySelector("#mAtkB") || {}).value || a.bonus;
   a.dmg = (root.querySelector("#mDmgX") || {}).value || a.dmg;
   if (!window.CodexDice) {
    toast("Dice aren't loaded");
    return;
   }
   if (k === "rollhit") {
    const res = await window.CodexDice.roll({
     dice: [ {
      s: 20,
      n: 1
     } ],
     mod: parseInt(a.bonus, 10) || 0,
     adv: a.adv || "",
     label: (a.name || "Attack") + " → " + (charOf(B) ? charOf(B).title : B && B.name),
     who: an
    });
    if (!res) return;
    const ac = charOf(B) ? +charOf(B).ac || 0 : +(B && B.ac) || 0;
    a.hitRes = {
     total: res.total,
     nat: res.nat,
     hit: res.nat === 20 || res.nat !== 1 && (!ac || res.total >= ac)
    };
    draw();
    return;
   }
   const p = window.CodexDice.parse(a.dmg || "1d6");
   if (!p || !p.dice || !p.dice.length) {
    toast("Try something like 1d8+3");
    return;
   }
   const crit = a.hitRes && a.hitRes.nat === 20;
   const res = await window.CodexDice.roll({
    dice: p.dice.map(d => ({
     s: d.s,
     n: d.n * (crit ? 2 : 1)
    })),
    mod: p.mod,
    label: (a.name || "Damage") + (crit ? " (crit)" : ""),
    who: an
   });
   if (!res) return;
   a.dmgVal = Math.max(0, res.total);
   draw();
   return;
  }
  if (k === "tsize") {
   edit(mm => {
    const q = (mm.tokens || []).find(z => z.id === id);
    if (q) q.size = +v;
   });
   return;
  }
  if (k === "thide") {
   edit(mm => {
    const q = (mm.tokens || []).find(z => z.id === id);
    if (q) q.hidden = !q.hidden;
   }, true);
   return;
  }
  if (k === "tdel") {
   if (b.dataset.armed !== "1") {
    b.dataset.armed = "1";
    b.textContent = "Tap again";
    return;
   }
   edit(mm => {
    mm.tokens = (mm.tokens || []).filter(z => z.id !== id);
   }, true);
   M.sel = null;
   return;
  }
  if (k === "tattack") {
   M.tool = "attack";
   M.pick = {
    a: id
   };
   M.sel = null;
   draw();
   return;
  }
  if (k === "tgold") {
   M.sel = {
    type: "gold",
    t: id
   };
   draw();
   return;
  }
  if (k === "hit" || k === "miss") {
   const s = M.sel;
   if (!s || s.type !== "attack") return;
   const dmg = Math.max(0, parseInt((root.querySelector("#mDmg") || {}).value, 10) || 0);
   M.atk = {};
   const hit = k === "hit";
   send({
    type: "attack",
    a: s.a,
    t: s.t,
    hit: hit,
    dmg: dmg
   });
   if (hit && dmg && dm() && C.state.canWrite) {
    const t = tokById(s.t);
    const c = charOf(t);
    setTimeout(async () => {
     if (c) {
      const o = JSON.parse(JSON.stringify(c));
      o.hp = Math.max(0, (+o.hp || 0) - dmg);
      await real();
      await C.putItem(o);
      draw();
     } else edit(mm => {
      const q = (mm.tokens || []).find(z => z.id === s.t);
      if (q && q.maxHp) q.hp = Math.max(0, (+q.hp || 0) - dmg);
     }, true);
    }, 500);
   }
   M.sel = null;
   M.tool = "attack";
   draw();
   return;
  }
  if (k === "givegold") {
   const s = M.sel;
   if (!s || s.type !== "gold") return;
   const amt = v ? +v : Math.max(0, parseInt((root.querySelector("#mGold") || {}).value, 10) || 0);
   if (!amt) return;
   const t = tokById(s.t);
   send({
    type: "gold",
    t: s.t,
    amt: amt
   });
   const c = charOf(t);
   if (c) {
    const o = JSON.parse(JSON.stringify(c));
    o.gold = (+o.gold || 0) + amt;
    await real();
    await C.putItem(o);
   }
   M.sel = null;
   draw();
   return;
  }
  if (k === "eopen") {
   const e2 = (m.elements || []).find(x => x.id === id);
   edit(mm => {
    const q = (mm.elements || []).find(z => z.id === id);
    if (q) q.open = !q.open;
   }, true);
   if (e2 && e2.type === "chest" && !e2.open && e2.gold) {
    const c = {
     x: (e2.x + .5) * CELL,
     y: (e2.y + .5) * CELL
    };
    send({
     type: "gold",
     at: c,
     amt: e2.gold
    });
   }
   return;
  }
  if (k === "ehide") {
   const e2 = (m.elements || []).find(x => x.id === id);
   edit(mm => {
    const q = (mm.elements || []).find(z => z.id === id);
    if (q) q.hidden = !q.hidden;
   }, true);
   if (e2 && e2.hidden && e2.anim) setTimeout(() => trigger(e2), 120);
   return;
  }
  if (k === "etrig") {
   const e2 = (m.elements || []).find(x => x.id === id);
   if (e2) trigger(e2);
   return;
  }
  if (k === "edel") {
   if (b.dataset.armed !== "1") {
    b.dataset.armed = "1";
    b.textContent = "Tap again";
    return;
   }
   edit(mm => {
    mm.elements = (mm.elements || []).filter(z => z.id !== id);
   }, true);
   M.sel = null;
   return;
  }
  if (k === "ahide") {
   edit(mm => {
    const q = (mm.aoe || []).find(z => z.id === id);
    if (q) q.hidden = !q.hidden;
   }, true);
   return;
  }
  if (k === "adel") {
   edit(mm => {
    mm.aoe = (mm.aoe || []).filter(z => z.id !== id);
   }, true);
   M.sel = null;
   return;
  }
  if (k === "aclear") {
   if (b.dataset.armed !== "1") {
    b.dataset.armed = "1";
    b.textContent = "Tap again";
    return;
   }
   edit(mm => {
    mm.aoe = [];
   }, true);
   M.sel = null;
   return;
  }
  if (k === "approve") {
   const p = C.byId(id);
   if (!p) return;
   edit(mm => {
    const q = (mm.tokens || []).find(z => z.id === p.tokenId);
    if (q) {
     q.x = p.x;
     q.y = p.y;
    }
   }, true);
   await C.delItem(p);
   draw();
   return;
  }
  if (k === "deny") {
   const p = C.byId(id);
   if (p) {
    await C.delItem(p);
    draw();
   }
   return;
  }
 }
 function trigger(e) {
  const a = animByKey(e.anim || "") || (e.type === "trap" ? PRESETS.poison : e.type === "chest" ? COINS : PRESETS.arcane);
  const c = {
   x: (e.x + .5) * CELL,
   y: (e.y + .5) * CELL
  };
  send({
   type: "anim",
   anim: sanitizeAnim(a),
   from: c,
   to: c
  });
 }
 function input(e) {
  const t = e.target, k = t.dataset.m, id = t.dataset.id;
  if (t.id === "mAtkB") {
   M.atk.bonus = t.value;
   return;
  }
  if (t.id === "mDmgX") {
   M.atk.dmg = t.value;
   return;
  }
  if (t.id === "mDmg") {
   M.atk.dmgVal = t.value;
   return;
  }
  if (!k || !map()) return;
  if (k === "elabel") {
   edit(mm => {
    const q = (mm.elements || []).find(z => z.id === id);
    if (q) q.label = t.value.slice(0, 60);
   });
   return;
  }
  if (k === "egold") {
   edit(mm => {
    const q = (mm.elements || []).find(z => z.id === id);
    if (q) q.gold = Math.max(0, parseInt(t.value, 10) || 0);
   });
   return;
  }
 }
 function change(e) {
  const t = e.target, k = t.dataset.m, id = t.dataset.id;
  if (k === "eanim") {
   edit(mm => {
    const q = (mm.elements || []).find(z => z.id === id);
    if (q) q.anim = t.value;
   }, true);
  }
 }
 function loadLib() {
  if (!M.assets || M.libLoading || M.lib) return;
  M.libLoading = 1;
  Promise.resolve(M.assets.list()).then(r => {
   M.lib = (r && r.assets || []).filter(a => /^image\//.test(a.contentType || "")).slice(0, 80);
   M.libLoading = 0;
   renderDrawer();
  }).catch(() => {
   M.libLoading = 0;
   M.lib = [];
  });
 }
 function pickImage(cb) {
  if (!M.assets) {
   toast("Image uploads aren't available here");
   return;
  }
  const f = root.querySelector("#mFile");
  f.value = "";
  f.onchange = async () => {
   const file = f.files && f.files[0];
   if (!file) return;
   if (!/^image\//.test(file.type)) {
    toast("That's not an image");
    return;
   }
   toast("Uploading…");
   try {
    const r = await M.assets.upload(file);
    cb(r.id);
   } catch (err) {
    toast("Upload failed");
   }
  };
  f.click();
 }
 function sheetOpen(html, cls) {
  const s = root.querySelector("#mSheet");
  const again = !!s.querySelector(".sheet");
  s.classList.toggle("calm", again);
  s.innerHTML = `<div class="sheet-bg" id="mSheetBg"><div class="sheet ${cls || ""}" role="dialog" aria-modal="true">${html}</div></div>`;
  const bg = s.querySelector("#mSheetBg");
  bg.addEventListener("pointerdown", ev => {
   if (ev.target === bg) sheetClose();
  });
  return s.querySelector(".sheet");
 }
 function sheetClose() {
  const s = root.querySelector("#mSheet");
  s.innerHTML = "";
  if (M.bEng) {
   M.bEng = null;
  }
 }
 const stepper = (k, v, lbl) => `<div class="stepper"><button type="button" data-ms="${k}" data-d="-1" aria-label="Less ${lbl}">−</button><b>${esc(v)}</b><button type="button" data-ms="${k}" data-d="1" aria-label="More ${lbl}">+</button></div>`;
 const TD = () => window.CodexTerrainData || {
  tex: [],
  props: [],
  atlases: []
 };
 const TBR = [ [ .5, "S" ], [ 1, "M" ], [ 2, "L" ], [ 3.5, "XL" ] ];
 const TR = {
  n: -1,
  key: "",
  base: "",
  imgs: {},
  atl: {},
  liveBox: null,
  tmp: null
 };
 function texDef(id) {
  return TD().tex.find(t => t.id === id);
 }
 function propDef(id) {
  if (typeof id === "string" && id.startsWith("u|")) {
   const p = id.split("|"), w = +p[1] || 64, h = +p[2] || 64;
   return {
    id: id,
    c: "Uploads",
    a: id,
    x: 0,
    y: 0,
    w: w,
    h: h,
    ppc: Math.max(w, h),
    up: p.slice(3).join("|")
   };
  }
  if (!TR.pmap || TR.pmapN !== TD().props.length) {
   TR.pmap = new Map(TD().props.map(p => [ p.id, p ]));
   TR.pmapN = TD().props.length;
  }
  return TR.pmap.get(id);
 }
 function atlSrc(i) {
  return typeof i === "string" ? "/_blob/" + encodeURIComponent(i.split("|").slice(3).join("|")) : (TD().atlases[i] || {}).f;
 }
 function imgReady(im) {
  return im && im.complete && im.naturalWidth > 0;
 }
 function texLoad(id) {
  if (TR.imgs[id]) return;
  const im = new Image;
  im.onload = () => {
   const m = map();
   if (m) drawTerr(m);
  };
  im.src = "tex/" + id + ".webp";
  TR.imgs[id] = im;
 }
 function atlLoad(i) {
  if (TR.atl[i]) return;
  const f = atlSrc(i);
  if (!f) return;
  const im = new Image;
  im.onload = () => {
   const m = map();
   if (m) drawTerr(m);
  };
  im.onerror = () => {
   TR.atlBad = TR.atlBad || {};
   TR.atlBad[i] = 1;
   const m = map();
   if (m) drawTerr(m);
  };
  im.src = f;
  TR.atl[i] = im;
 }
 function texSc(id, k) {
  const t = texDef(id);
  return t ? CELL / t.ppc * k : k;
 }
 function texPat(g, id, k) {
  const im = TR.imgs[id];
  if (!imgReady(im)) return null;
  const p = g.createPattern(im, "repeat");
  p._sc = texSc(id, k);
  return p;
 }
 const TNOROT = new Set([ "planks", "herring", "parquet", "stonetile", "plankpath", "worncarpet", "redcarpet", "bluecarpet", "tancarpet" ]);
 function tNoise(m) {
  const key = m.id + "|" + m.cols + "x" + m.rows;
  if (TR.noiseKey === key) return TR.noise;
  let h = 2166136261;
  for (const ch of m.id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const rnd = () => {
   h = Math.imul(h ^ h >>> 15, 2246822507);
   h = Math.imul(h ^ h >>> 13, 3266489909);
   h ^= h >>> 16;
   return (h >>> 0) / 4294967296;
  };
  const nw = Math.ceil(m.cols / 2) + 3, nh = Math.ceil(m.rows / 2) + 3;
  TR.noise = [ 0, 1 ].map(() => {
   const c = document.createElement("canvas");
   c.width = nw;
   c.height = nh;
   const g = c.getContext("2d"), d = g.createImageData(nw, nh);
   for (let i = 0; i < nw * nh; i++) {
    const v = Math.max(0, Math.min(1, (rnd() - .5) * 2.6 + .5));
    d.data[i * 4 + 3] = Math.round(v * 255);
   }
   g.putImageData(d, 0, 0);
   return c;
  });
  TR.noiseKey = key;
  return TR.noise;
 }
 function varTex(g, id, k, bx, by, bw, bh, shape) {
  const im = TR.imgs[id];
  if (!imgReady(im)) return false;
  const sc = texSc(id, k);
  const pat = g.createPattern(im, "repeat");
  pat.setTransform((new DOMMatrix).translateSelf(-bx, -by).scaleSelf(sc));
  g.globalCompositeOperation = shape ? "source-in" : "source-over";
  g.fillStyle = pat;
  g.fillRect(0, 0, bw, bh);
  const m = map();
  if (!TNOROT.has(id) && !(texDef(id) || {}).nr && m) {
   const N = tNoise(m);
   const t2 = TR.tmp2 || (TR.tmp2 = document.createElement("canvas"));
   t2.width = bw;
   t2.height = bh;
   const h = t2.getContext("2d");
   [ [ 90, .37, .71 ], [ 200, .83, .19 ] ].forEach(([deg, ox, oy], i) => {
    h.globalCompositeOperation = "source-over";
    h.clearRect(0, 0, bw, bh);
    const p = h.createPattern(im, "repeat");
    p.setTransform((new DOMMatrix).translateSelf(-bx + ox * im.width * sc, -by + oy * im.height * sc).rotateSelf(deg).scaleSelf(sc));
    h.fillStyle = p;
    h.fillRect(0, 0, bw, bh);
    const u = 2 * CELL * k;
    h.globalCompositeOperation = "destination-in";
    h.imageSmoothingEnabled = true;
    h.imageSmoothingQuality = "low";
    h.drawImage(N[i], bx / u + 1.5, by / u + 1.5, bw / u, bh / u, 0, 0, bw, bh);
    g.globalCompositeOperation = "source-atop";
    g.drawImage(t2, 0, 0);
   });
  }
  g.globalCompositeOperation = "source-over";
  return true;
 }
 function tPath(g, p, k, ox, oy) {
  g.beginPath();
  const X = i => p[i] * k - ox, Y = i => p[i + 1] * k - oy;
  g.moveTo(X(0), Y(0));
  if (p.length === 2) {
   g.lineTo(X(0) + .01, Y(0));
   return;
  }
  for (let i = 2; i < p.length - 2; i += 2) g.quadraticCurveTo(X(i), Y(i), (X(i) + X(i + 2)) / 2, (Y(i) + Y(i + 2)) / 2);
  g.lineTo(X(p.length - 2), Y(p.length - 2));
 }
 function tBox(s, k) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const K = s.k;
  if (K === "cells") {
   const c = s.c || [];
   for (let i = 0; i < c.length; i += 2) {
    x0 = Math.min(x0, c[i] * CELL);
    x1 = Math.max(x1, (c[i] + 1) * CELL);
    y0 = Math.min(y0, c[i + 1] * CELL);
    y1 = Math.max(y1, (c[i + 1] + 1) * CELL);
   }
   if (!c.length) {
    x0 = y0 = 0;
    x1 = y1 = 1;
   }
  } else if (K === "rect" || K === "ell") {
   const a = s.a;
   x0 = Math.min(a[0], a[2]);
   x1 = Math.max(a[0], a[2]);
   y0 = Math.min(a[1], a[3]);
   y1 = Math.max(a[1], a[3]);
  } else {
   const p = s.p;
   for (let i = 0; i < p.length; i += 2) {
    x0 = Math.min(x0, p[i]);
    x1 = Math.max(x1, p[i]);
    y0 = Math.min(y0, p[i + 1]);
    y1 = Math.max(y1, p[i + 1]);
   }
  }
  const pad = K === "cells" ? 2 : (!K || s.o ? s.r * k * 1.5 : 0) + (s.h ? 2 : s.r * k * .7) + 4;
  const bx = Math.floor(x0 * k - pad), by = Math.floor(y0 * k - pad);
  return {
   x: bx,
   y: by,
   w: Math.ceil((x1 - x0) * k + 2 * pad) + 2,
   h: Math.ceil((y1 - y0) * k + 2 * pad) + 2
  };
 }
 function tStroke(ctx, s, k, preview) {
  if (!s || !s.k && (!s.p || s.p.length < 2) || s.k === "cells" && !(s.c || []).length) return null;
  const b = tBox(s, k);
  if (b.w < 1 || b.h < 1) return b;
  const tmp = TR.tmp || (TR.tmp = document.createElement("canvas"));
  tmp.width = b.w;
  tmp.height = b.h;
  const g = tmp.getContext("2d");
  tMask(g, s, k, b);
  if (s.t) {
   const t3 = TR.tmp3 || (TR.tmp3 = document.createElement("canvas"));
   t3.width = b.w;
   t3.height = b.h;
   if (!varTex(t3.getContext("2d"), s.t, k, b.x, b.y, b.w, b.h, false)) return b;
   const h = t3.getContext("2d");
   h.globalCompositeOperation = "destination-in";
   h.drawImage(tmp, 0, 0);
   h.globalCompositeOperation = "source-over";
   ctx.drawImage(t3, b.x, b.y);
  } else if (preview) {
   g.globalCompositeOperation = "source-in";
   g.fillStyle = "rgba(255,90,90,.45)";
   g.fillRect(0, 0, b.w, b.h);
   g.globalCompositeOperation = "source-over";
   ctx.drawImage(tmp, b.x, b.y);
  } else {
   ctx.globalCompositeOperation = "destination-out";
   ctx.drawImage(tmp, b.x, b.y);
   ctx.globalCompositeOperation = "source-over";
  }
  return b;
 }
 function tMask(g, s, k, b) {
  const bl = s.h ? 0 : Math.max(1, s.r * k * .34);
  g.filter = bl ? `blur(${bl.toFixed(1)}px)` : "none";
  g.lineCap = g.lineJoin = "round";
  g.lineWidth = Math.max(1, s.r * 2 * k * (s.h ? 1 : .72));
  g.strokeStyle = g.fillStyle = "#000";
  if (s.k === "cells") {
   g.filter = "none";
   const c = s.c, z = CELL * k;
   for (let i = 0; i < c.length; i += 2) g.fillRect(Math.floor(c[i] * z - b.x), Math.floor(c[i + 1] * z - b.y), Math.ceil(z) + 1, Math.ceil(z) + 1);
  } else if (s.k === "rect" || s.k === "ell") {
   const a = s.a, x = Math.min(a[0], a[2]) * k - b.x, y = Math.min(a[1], a[3]) * k - b.y, w = Math.abs(a[2] - a[0]) * k, h = Math.abs(a[3] - a[1]) * k;
   if (s.k === "rect" && s.o) g.lineJoin = "miter";
   g.beginPath();
   if (s.k === "rect") g.rect(x, y, w, h); else g.ellipse(x + w / 2, y + h / 2, Math.max(.5, w / 2), Math.max(.5, h / 2), 0, 0, Math.PI * 2);
   if (s.o) g.stroke(); else g.fill();
  } else {
   g.filter = "none";
   tFreeMask(g, s, k, b.x, b.y, null);
  }
  g.filter = "none";
 }
 const TT = 512;
 TR.tc = new Map;
 function tTile(m, id, k, tx, ty) {
  const key = id + "|" + (m ? m.id : "") + "|" + k.toFixed(4) + "|" + tx + "|" + ty;
  let c = TR.tc.get(key);
  if (c) {
   TR.tc.delete(key);
   TR.tc.set(key, c);
   return c;
  }
  c = document.createElement("canvas");
  c.width = c.height = TT;
  if (!varTex(c.getContext("2d"), id, k, tx * TT, ty * TT, TT, TT, false)) return null;
  TR.tc.set(key, c);
  if (TR.tc.size > 48) TR.tc.delete(TR.tc.keys().next().value);
  return c;
 }
 function tWarm(m, id) {
  if (!m || !id || !texDef(id)) return;
  const k = tK(m), W = Math.ceil(m.cols * CELL * k / TT), H = Math.ceil(m.rows * CELL * k / TT);
  if (W * H > 44) return;
  const key = id + "|" + m.id;
  if (TR.warm === key) return;
  TR.warm = key;
  const todo = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) todo.push([ x, y ]);
  const step = () => {
   if (TR.warm !== key || M.tLive) {
    if (TR.warm === key) setTimeout(step, 120);
    return;
   }
   const im = TR.imgs[id];
   if (!imgReady(im)) {
    texLoad(id);
    setTimeout(step, 150);
    return;
   }
   const t0 = performance.now();
   while (todo.length && performance.now() - t0 < 8) {
    const [x, y] = todo.shift();
    tTile(m, id, k, x, y);
   }
   if (todo.length) setTimeout(step, 16);
  };
  setTimeout(step, 30);
 }
 function tTexInto(m, id, k, b) {
  const t3 = TR.tmp3 || (TR.tmp3 = document.createElement("canvas"));
  t3.width = b.w;
  t3.height = b.h;
  const g = t3.getContext("2d");
  const x1 = b.x + b.w, y1 = b.y + b.h;
  for (let ty = Math.floor(b.y / TT); ty * TT < y1; ty++) for (let tx = Math.floor(b.x / TT); tx * TT < x1; tx++) {
   const c = tTile(m, id, k, tx, ty);
   if (!c) return null;
   const sx = Math.max(b.x, tx * TT), sy = Math.max(b.y, ty * TT), ex = Math.min(x1, (tx + 1) * TT), ey = Math.min(y1, (ty + 1) * TT);
   g.drawImage(c, sx - tx * TT, sy - ty * TT, ex - sx, ey - sy, sx - b.x, sy - b.y, ex - sx, ey - sy);
  }
  return t3;
 }
 function tK(m) {
  const W = m.cols * CELL, H = m.rows * CELL;
  return Math.min(1, 3600 / Math.max(W, H));
 }
 function tSize(c, m, k) {
  const W = m.cols * CELL, H = m.rows * CELL, key = m.id + "|" + W + "x" + H;
  if (c.dataset.size === key) return false;
  c.width = Math.round(W * k);
  c.height = Math.round(H * k);
  c.style.width = W + "px";
  c.style.height = H + "px";
  c.dataset.size = key;
  return true;
 }
 function terrOf(m) {
  return m.terr || {};
 }
 const CV_IDS = [ "mTerr", "mProps", "mPropsHi" ], CV_BUDGET = 26e6;
 function cvSwap(m) {
  const cur = CV_IDS.map(id => root.querySelector("#" + id));
  if (!cur[0]) return;
  TR.cv = TR.cv || new Map;
  if (TR.cvMap) TR.cv.set(TR.cvMap, {
   els: cur,
   st: {
    n: TR.n,
    key: TR.key,
    key2: TR.key2,
    lastS: TR.lastS,
    base: TR.base,
    map: TR.map
   }
  });
  const hit = TR.cv.get(m.id);
  TR.cv.delete(m.id);
  if (TR.slice) cancelAnimationFrame(TR.slice), TR.slice = 0;
  if (TR.pslice) cancelAnimationFrame(TR.pslice), TR.pslice = 0;
  const next = hit ? hit.els : cur.map(el => {
   const n = el.cloneNode(false);
   delete n.dataset.size;
   n.width = n.height = 0;
   return n;
  });
  cur.forEach((el, i) => el.replaceWith(next[i]));
  if (hit) Object.assign(TR, hit.st); else TR.n = -1;
  TR.cvMap = m.id;
  let tot = 0;
  const keys = [ ...TR.cv.keys() ].reverse();
  keys.forEach((id, i) => {
   const e = TR.cv.get(id), px = e.els.reduce((s, x) => s + x.width * x.height, 0);
   tot += px;
   if (tot > CV_BUDGET || i >= 3) {
    e.els.forEach(x => {
     x.width = x.height = 0;
    });
    TR.cv.delete(id);
   }
  });
 }
 function drawTerr(m) {
  if (TR.cvMap !== m.id) cvSwap(m);
  const c = root.querySelector("#mTerr"), pc = root.querySelector("#mProps"), lc = root.querySelector("#mTerrLive");
  if (!c) return;
  const on = M.layers.terr !== false;
  const ph = root.querySelector("#mPropsHi");
  c.style.display = pc.style.display = lc.style.display = ph.style.display = on ? "" : "none";
  if (!on) return;
  const t = terrOf(m), S = t.s || [], k = tK(m);
  const need = [ ...new Set([ t.b, ...S.map(s => s.t) ].filter(Boolean)) ].filter(id => texDef(id));
  const miss = need.filter(id => !imgReady(TR.imgs[id]));
  miss.forEach(texLoad);
  if (!miss.length) {
   if (tSize(c, m, k)) TR.n = -1;
   tSize(lc, m, k);
   const ctx = c.getContext("2d");
   const lastOk = TR.n === 0 || TR.n > 0 && S.length >= TR.n && JSON.stringify(S[TR.n - 1]) === TR.key;
   const same = TR.n >= 0 && TR.base === (t.b || "") && TR.map === m.id;
   const undo = same && TR.lastS && S.length === TR.n - 1 && (S.length === 0 ? TR.key2 === "" : JSON.stringify(S[S.length - 1]) === TR.key2);
   let from = S.length;
   if (same && lastOk) {
    from = TR.n;
   } else if (undo) {
    const b = tBox(TR.lastS, k), x = Math.max(0, Math.floor(b.x) - 2), y = Math.max(0, Math.floor(b.y) - 2), w = Math.min(c.width, Math.ceil(b.x + b.w) + 2) - x, h = Math.min(c.height, Math.ceil(b.y + b.h) + 2) - y;
    if (w > 0 && h > 0) {
     ctx.save();
     ctx.beginPath();
     ctx.rect(x, y, w, h);
     ctx.clip();
     ctx.clearRect(x, y, w, h);
     if (t.b) {
      const ch = TR.tmp4 || (TR.tmp4 = document.createElement("canvas"));
      ch.width = w;
      ch.height = h;
      if (varTex(ch.getContext("2d"), t.b, k, x, y, w, h, false)) ctx.drawImage(ch, x, y);
     }
     for (const s2 of S) {
      const q = tBox(s2, k);
      if (q.x < x + w && q.x + q.w > x && q.y < y + h && q.y + q.h > y) tStroke(ctx, s2, k);
     }
     ctx.restore();
    }
   } else {
    ctx.clearRect(0, 0, c.width, c.height);
    if (t.b) {
     const ch = document.createElement("canvas"), CH = 1024;
     for (let y = 0; y < c.height; y += CH) for (let x = 0; x < c.width; x += CH) {
      const w = Math.min(CH, c.width - x), h = Math.min(CH, c.height - y);
      ch.width = w;
      ch.height = h;
      if (varTex(ch.getContext("2d"), t.b, k, x, y, w, h, false)) ctx.drawImage(ch, x, y);
     }
    }
    from = 0;
   }
   let n = from;
   const t0 = performance.now();
   while (n < S.length) {
    tStroke(ctx, S[n], k);
    n++;
    if (performance.now() - t0 > 14 && n < S.length && !M.tLive) break;
   }
   TR.n = n;
   TR.key = n ? JSON.stringify(S[n - 1]) : "";
   TR.key2 = n > 1 ? JSON.stringify(S[n - 2]) : "";
   TR.lastS = n === S.length && n ? S[n - 1] : null;
   if (n < S.length && !TR.slice) {
    TR.slice = requestAnimationFrame(() => {
     TR.slice = 0;
     const mm = map();
     if (mm && mm.id === m.id) drawTerr(mm);
    });
   }
   TR.base = t.b || "";
   TR.map = m.id;
   if (!M.tLive && TR.liveBox) {
    lc.getContext("2d").clearRect(0, 0, lc.width, lc.height);
    TR.liveBox = null;
   }
  }
  drawProps(m, pc, k);
 }
 function propsOf(m) {
  return M.tDraftP || terrOf(m).p || [];
 }
 function pSize(a, q) {
  const s = (+q.s || 1) * CELL / a.ppc;
  return {
   w: a.w * s,
   h: a.h * s
  };
 }
 function propSpr(a, W, H, k) {
  const key = a.id + "|" + W + "x" + H;
  TR.psh = TR.psh || new Map;
  let c = TR.psh.get(key);
  if (c) {
   TR.psh.delete(key);
   TR.psh.set(key, c);
   return c;
  }
  const pad = Math.ceil(10 * k) + 2;
  const sh = document.createElement("canvas");
  sh.width = W + pad * 2;
  sh.height = H + pad * 2;
  const g = sh.getContext("2d");
  g.shadowColor = "rgba(0,0,0,.4)";
  g.shadowBlur = 6 * k;
  g.shadowOffsetX = 2e4;
  g.drawImage(TR.atl[a.a], a.x, a.y, a.w, a.h, pad - 2e4, pad, W, H);
  const sp = document.createElement("canvas");
  sp.width = W;
  sp.height = H;
  const g2 = sp.getContext("2d");
  g2.imageSmoothingQuality = "high";
  g2.drawImage(TR.atl[a.a], a.x, a.y, a.w, a.h, 0, 0, W, H);
  c = {
   sh: sh,
   sp: sp,
   pad: pad,
   off: Math.round(3 * k)
  };
  TR.psh.set(key, c);
  if (TR.psh.size > 260) {
   TR.psh.delete(TR.psh.keys().next().value);
  }
  return c;
 }
 function drawProp(g, q, k) {
  const a = propDef(q.a);
  if (!a || !imgReady(TR.atl[a.a])) return;
  const {w: w, h: h} = pSize(a, q);
  const W = Math.max(1, Math.round(w * k)), H = Math.max(1, Math.round(h * k));
  const c = propSpr(a, W, H, k);
  const r = (+q.r || 0) * Math.PI / 180, x = q.x * k, y = q.y * k;
  if (!r && !q.f) {
   g.setTransform(1, 0, 0, 1, 0, 0);
   g.drawImage(c.sh, Math.round(x - W / 2 - c.pad), Math.round(y - H / 2 - c.pad + c.off));
   g.drawImage(c.sp, Math.round(x - W / 2), Math.round(y - H / 2));
   return;
  }
  const co = Math.cos(r), si = Math.sin(r), fx = q.f ? -1 : 1;
  g.setTransform(co * fx, si * fx, -si, co, x, y + c.off);
  g.drawImage(c.sh, -W / 2 - c.pad, -H / 2 - c.pad);
  g.setTransform(co * fx, si * fx, -si, co, x, y);
  g.drawImage(c.sp, -W / 2, -H / 2);
  g.setTransform(1, 0, 0, 1, 0, 0);
 }
 const LAY = [ [ "Floor", "Rugs, paths, ponds — under everything" ], [ "Objects", "Furniture, rocks, bushes" ], [ "Above", "Trees, roofs — drawn over tokens" ] ];
 function lyr(q) {
  const l = q.l == null ? 1 : +q.l;
  return l >= 0 && l <= 2 ? l : 1;
 }
 function defLayer(a) {
  const n = (a && a.n || "").toLowerCase();
  if (/\b(rug|carpet|runner|magic circle|doormat|path|trail|pond|pool|patch|floor|lily pad|puddle|leaf litter|moss tuft|pebble|dirt|clearing)\b/.test(n) && !/tree|stump/.test(n)) return 0;
  if (/\b(tree|roof|canopy|chandelier|willow|thicket)\b/.test(n) && !/stump|sapling|small tree|fallen/.test(n)) return 2;
  return 1;
 }
 function propOrder(P) {
  return P.map((q, i) => [ q, i ]).sort((x, y) => lyr(x[0]) - lyr(y[0]) || x[1] - y[1]).map(x => x[0]);
 }
 function drawProps(m, pc, k) {
  const P = propsOf(m);
  const need = [ ...new Set(P.map(q => {
   const a = propDef(q.a);
   return a ? a.a : -1;
  }).filter(i => i !== -1)) ];
  const miss = need.filter(i => !imgReady(TR.atl[i]) && !(TR.atlBad && TR.atlBad[i]));
  miss.forEach(atlLoad);
  if (miss.length) return;
  const hid = M.tLayHide || {};
  const lo = [], hi = [];
  for (const q of P) {
   const l = lyr(q);
   if (hid[l]) continue;
   (l === 2 ? hi : lo).push(q);
  }
  drawPropSet(pc, m, k, propOrder(lo), P);
  drawPropSet(root.querySelector("#mPropsHi"), m, k, hi, P);
  drawTsel(m);
 }
 function drawPropSet(pc, m, k, L, P) {
  const rs = tSize(pc, m, k);
  const sigOf = q => q.id + "|" + q.a + "|" + q.x + "|" + q.y + "|" + (q.s || 1) + "|" + (q.r || 0) + "|" + (q.f || 0) + "|" + lyr(q);
  const sigs = L.map(sigOf);
  const old = pc._sigs;
  pc._sigs = sigs;
  if (!rs && old && pc._map === m.id && pc._k === k) {
   if (old.length === sigs.length && old.every((x, i) => x === sigs[i])) return;
   if (sigs.length > old.length && old.every((x, i) => x === sigs[i])) {
    propRun(pc, pc.getContext("2d"), L, sigs, old.length, k, m);
    return;
   }
  }
  pc._map = m.id;
  pc._k = k;
  const g = pc.getContext("2d");
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, pc.width, pc.height);
  propRun(pc, g, L, sigs, 0, k, m);
 }
 function propRun(pc, g, L, sigs, i, k, m) {
  const t0 = performance.now();
  while (i < L.length) {
   drawProp(g, L[i], k);
   i++;
   if (performance.now() - t0 > 14 && i < L.length && !M.tDraftP) break;
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (i < L.length) {
   pc._sigs = sigs.slice(0, i);
   if (!TR.pslice) TR.pslice = requestAnimationFrame(() => {
    TR.pslice = 0;
    const mm = map();
    if (mm && mm.id === m.id) drawTerr(mm);
   });
  }
 }
 function tMulti(m) {
  if (!M.tMulti || !M.tMulti.length) return [];
  const P = terrOf(m).p || [], have = new Set(P.map(q => q.id));
  M.tMulti = M.tMulti.filter(id => have.has(id));
  return M.tMulti;
 }
 function tSetMulti(m, ids) {
  if (ids.length === 1) {
   M.tsel = ids[0];
   M.tMulti = null;
  } else {
   M.tsel = null;
   M.tMulti = ids.length ? ids : null;
  }
  drawPanel(m);
  drawTsel(m);
  drawSub();
 }
 function tBoxDraw(b) {
  const W = root.querySelector("#mWorld");
  let d = W.querySelector(".mtbox");
  if (!b) {
   if (d) d.remove();
   return;
  }
  if (!d) {
   d = document.createElement("div");
   d.className = "mtbox";
   W.appendChild(d);
  }
  d.style.cssText = `left:${Math.min(b.x0, b.x1)}px;top:${Math.min(b.y0, b.y1)}px;width:${Math.abs(b.x1 - b.x0)}px;height:${Math.abs(b.y1 - b.y0)}px`;
 }
 function drawTsel(m) {
  const W = root.querySelector("#mWorld"), MS = M.tool === "terrain" && M.tMode === "props" ? tMulti(m) : [];
  const have = new Set;
  if (MS.length) {
   const P = propsOf(m);
   for (const id of MS) {
    const q = P.find(x => x.id === id), a = q && propDef(q.a);
    if (!a) continue;
    have.add(id);
    let d = W.querySelector(`.mtsel.multi[data-id="${CSS.escape(id)}"]`);
    if (!d) {
     d = document.createElement("div");
     d.className = "mtsel multi";
     d.dataset.id = id;
     W.insertBefore(d, root.querySelector("#mTsel"));
    }
    const {w: w, h: h} = pSize(a, q);
    d.style.cssText = `left:${q.x - w / 2}px;top:${q.y - h / 2}px;width:${w}px;height:${h}px;transform:rotate(${+q.r || 0}deg)`;
   }
  }
  W.querySelectorAll(".mtsel.multi").forEach(d => {
   if (!have.has(d.dataset.id)) d.remove();
  });
  let el = root.querySelector("#mTsel");
  const q = M.tool === "terrain" && M.tsel && propsOf(m).find(x => x.id === M.tsel);
  if (!q) {
   if (el) el.hidden = true;
   return;
  }
  const a = propDef(q.a);
  if (!a) {
   el.hidden = true;
   return;
  }
  const {w: w, h: h} = pSize(a, q);
  el.hidden = false;
  el.style.cssText = `left:${q.x - w / 2}px;top:${q.y - h / 2}px;width:${w}px;height:${h}px;transform:rotate(${+q.r || 0}deg)`;
 }
 function tHit(m, w) {
  const hid = M.tLayHide || {}, lk = M.tLayLock || {};
  const P = propOrder(propsOf(m)).filter(q => !hid[lyr(q)] && !lk[lyr(q)]);
  for (let i = P.length - 1; i >= 0; i--) {
   const q = P[i], a = propDef(q.a);
   if (!a) continue;
   const {w: pw, h: ph} = pSize(a, q);
   const r = -(+q.r || 0) * Math.PI / 180, dx = w.x - q.x, dy = w.y - q.y;
   const lx = dx * Math.cos(r) - dy * Math.sin(r), ly = dx * Math.sin(r) + dy * Math.cos(r);
   if (Math.abs(lx) < pw * .45 && Math.abs(ly) < ph * .45) return q;
  }
  return null;
 }
 function bUn(a, b) {
  if (!a) return b;
  if (!b) return a;
  const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y);
  return {
   x: x,
   y: y,
   w: Math.max(a.x + a.w, b.x + b.w) - x,
   h: Math.max(a.y + a.h, b.y + b.h) - y
  };
 }
 function tLiveStart(m) {
  const lc = root.querySelector("#mTerrLive");
  const k = tK(m);
  tSize(lc, m, k);
  const mk = TR.mask || (TR.mask = document.createElement("canvas"));
  if (mk.width !== lc.width || mk.height !== lc.height) {
   mk.width = lc.width;
   mk.height = lc.height;
  } else mk.getContext("2d").clearRect(0, 0, mk.width, mk.height);
  if (TR.liveBox) {
   lc.getContext("2d").clearRect(TR.liveBox.x, TR.liveBox.y, TR.liveBox.w, TR.liveBox.h);
  }
  TR.liveBox = null;
  TR.liveI = 0;
  TR.shapeBox = null;
  tLiveDraw(m);
 }
 function tLiveDraw(m) {
  if (TR.raf) return;
  TR.raf = requestAnimationFrame(() => {
   TR.raf = 0;
   tLiveFrame(m);
  });
 }
 function tFreeMask(g, s, k, ox, oy, clip) {
  const p = s.p, n = p.length / 2;
  if (!n) return null;
  const bl = s.h ? 0 : Math.max(1, s.r * k * .34), lw = Math.max(1, s.r * 2 * k * (s.h ? 1 : .72));
  const f = bl ? Math.max(1, Math.min(6, Math.floor(bl / 2.2))) : 1;
  const b = tBox(s, k);
  const X0 = Math.floor(b.x / f) * f, Y0 = Math.floor(b.y / f) * f, LW = Math.ceil((b.x + b.w - X0) / f) + 2, LH = Math.ceil((b.y + b.h - Y0) / f) + 2;
  const lc = TR.lowc || (TR.lowc = document.createElement("canvas"));
  lc.width = LW;
  lc.height = LH;
  const q = lc.getContext("2d");
  q.setTransform(1 / f, 0, 0, 1 / f, -X0 / f, -Y0 / f);
  q.filter = bl ? `blur(${(bl / f).toFixed(2)}px)` : "none";
  q.lineCap = q.lineJoin = "round";
  q.lineWidth = lw;
  q.strokeStyle = "#000";
  q.beginPath();
  const X = i => p[2 * i] * k, Y = i => p[2 * i + 1] * k;
  q.moveTo(X(0), Y(0));
  if (n === 1) q.lineTo(X(0) + .01, Y(0)); else if (n === 2) q.lineTo(X(1), Y(1)); else {
   for (let j = 1; j < n - 1; j++) q.quadraticCurveTo(X(j), Y(j), (X(j) + X(j + 1)) / 2, (Y(j) + Y(j + 1)) / 2);
   q.lineTo(X(n - 1), Y(n - 1));
  }
  q.stroke();
  q.filter = "none";
  g.imageSmoothingEnabled = true;
  if (clip) {
   const cx = Math.max(clip.x, X0), cy = Math.max(clip.y, Y0), ex = Math.min(clip.x + clip.w, X0 + LW * f), ey = Math.min(clip.y + clip.h, Y0 + LH * f);
   if (ex <= cx || ey <= cy) return null;
   g.drawImage(lc, (cx - X0) / f, (cy - Y0) / f, (ex - cx) / f, (ey - cy) / f, cx - ox, cy - oy, ex - cx, ey - cy);
   return {
    x: cx,
    y: cy,
    w: ex - cx,
    h: ey - cy
   };
  }
  g.drawImage(lc, 0, 0, LW, LH, X0 - ox, Y0 - oy, LW * f, LH * f);
  return {
   x: X0,
   y: Y0,
   w: LW * f,
   h: LH * f
  };
 }
 function tLiveFrame(m) {
  const s = M.tLive;
  if (!s) return;
  const lc = root.querySelector("#mTerrLive"), mk = TR.mask;
  if (!lc || !mk) return;
  const k = tK(m), g = mk.getContext("2d");
  let d = null;
  if (!s.k && !s.l) {
   const n = s.p.length / 2;
   if (n > TR.liveI || TR.liveI === 0) {
    const i0 = Math.max(0, TR.liveI - 3), p = s.p;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = i0; i < n; i++) {
     x0 = Math.min(x0, p[2 * i]);
     x1 = Math.max(x1, p[2 * i]);
     y0 = Math.min(y0, p[2 * i + 1]);
     y1 = Math.max(y1, p[2 * i + 1]);
    }
    const pad = s.r * k * 1.4 + 12;
    const cl = {
     x: Math.floor(x0 * k - pad),
     y: Math.floor(y0 * k - pad),
     w: Math.ceil((x1 - x0) * k + 2 * pad),
     h: Math.ceil((y1 - y0) * k + 2 * pad)
    };
    g.clearRect(cl.x, cl.y, cl.w, cl.h);
    d = tFreeMask(g, s, k, 0, 0, cl);
    TR.liveI = n;
   }
  } else {
   if (TR.shapeBox) g.clearRect(TR.shapeBox.x, TR.shapeBox.y, TR.shapeBox.w, TR.shapeBox.h);
   const b = tBox(s, k);
   if (s.k !== "cells" && !(s.p || s.a)) return;
   const tc = TR.segc || (TR.segc = document.createElement("canvas"));
   tc.width = b.w;
   tc.height = b.h;
   tMask(tc.getContext("2d"), s, k, b);
   g.drawImage(tc, b.x, b.y);
   d = bUn(TR.shapeBox, b);
   TR.shapeBox = b;
  }
  if (!d) return;
  const x = Math.max(0, d.x), y = Math.max(0, d.y);
  d = {
   x: x,
   y: y,
   w: Math.min(lc.width, d.x + d.w) - x,
   h: Math.min(lc.height, d.y + d.h) - y
  };
  if (d.w < 1 || d.h < 1) return;
  const lg = lc.getContext("2d");
  lg.clearRect(d.x, d.y, d.w, d.h);
  let t3;
  if (s.t) {
   t3 = tTexInto(m, s.t, k, d);
   if (!t3) return;
  } else {
   t3 = TR.tmp3 || (TR.tmp3 = document.createElement("canvas"));
   t3.width = d.w;
   t3.height = d.h;
   const h = t3.getContext("2d");
   h.fillStyle = "rgba(255,90,90,.45)";
   h.fillRect(0, 0, d.w, d.h);
  }
  const h = t3.getContext("2d");
  h.globalCompositeOperation = "destination-in";
  h.drawImage(mk, d.x, d.y, d.w, d.h, 0, 0, d.w, d.h);
  h.globalCompositeOperation = "source-over";
  lg.drawImage(t3, d.x, d.y);
  TR.liveBox = bUn(TR.liveBox, d);
 }
 function terrDown(m, w, e) {
  const mode = M.tMode || "paint";
  if (mode === "paint" || mode === "erase") {
   const tex = M.tTex || "mix_lush", sh = M.tShape || "free";
   G.type = "terr";
   const L = {
    t: mode === "erase" ? "" : tex,
    r: Math.round(TBR[M.tSize == null ? 1 : M.tSize][0] * CELL)
   };
   if (M.tHard) L.h = 1;
   if (sh === "free") L.p = [ Math.round(w.x), Math.round(w.y) ];
   if (sh === "line") {
    const q = tSnap(w, .5);
    L.p = [ q.x, q.y, q.x, q.y ];
    L.l = 1;
   }
   if (sh === "box" || sh === "circle") {
    const q = tSnap(w, 1);
    L.k = sh === "box" ? "rect" : "ell";
    L.a = [ q.x, q.y, q.x, q.y ];
    if (M.tOutline) L.o = 1;
   }
   if (sh === "cells") {
    L.k = "cells";
    L.c = [];
    L.h = 1;
    delete L.r;
    L.r = CELL / 2;
    M.tCellSet = new Set;
    tCells(m, L, w);
   }
   M.tLive = L;
   if (mode === "paint") texLoad(tex);
   tLiveStart(m);
   tMeasure(m);
   return;
  }
  if (mode === "props") {
   G.type = "tprop";
   const q = tHit(m, w);
   const MS = tMulti(m);
   if (q && MS.length > 1 && MS.includes(q.id)) {
    G.tq = q.id;
    G.tgrp = MS.slice();
    G.w0 = {
     x: w.x,
     y: w.y
    };
   } else if (!q && (M.tBox || e && e.shiftKey)) {
    G.tbox = {
     x0: w.x,
     y0: w.y,
     x1: w.x,
     y1: w.y,
     add: !!(e && e.shiftKey)
    };
   } else if (q && (M.tsel === q.id || !M.tArm)) {
    G.tq = q.id;
    G.off = {
     x: w.x - q.x,
     y: w.y - q.y
    };
   }
  }
 }
 function terrMove(m, e) {
  const w = toWorld(e.clientX, e.clientY);
  if (G.type === "terr" && M.tLive && (M.tLive.l || M.tLive.k)) {
   const L = M.tLive;
   if (L.l) {
    const q = tSnap(w, .5);
    L.p[2] = q.x;
    L.p[3] = q.y;
   } else if (L.k === "cells") tCells(m, L, w); else {
    const q = tSnap(w, 1);
    L.a[2] = q.x;
    L.a[3] = q.y;
   }
   tLiveDraw(m);
   tMeasure(m);
   return;
  }
  if (G.type === "terr" && M.tLive) {
   const p = M.tLive.p, lx = p[p.length - 2], ly = p[p.length - 1];
   const minD = Math.max(3, M.tLive.r * .28);
   if (Math.hypot(w.x - lx, w.y - ly) < minD) return;
   p.push(Math.round(w.x), Math.round(w.y));
   tLiveDraw(m);
   if (p.length > 1200) terrCommit(m, true);
   return;
  }
  if (G.type === "tprop") {
   const dx = e.clientX - G.sx, dy = e.clientY - G.sy;
   if (!G.moved && Math.hypot(dx, dy) > 6) G.moved = true;
   if (!G.moved) return;
   if (G.tbox) {
    G.tbox.x1 = w.x;
    G.tbox.y1 = w.y;
    tBoxDraw(G.tbox);
    return;
   }
   if (G.tgrp) {
    const ddx = Math.round(w.x - G.w0.x), ddy = Math.round(w.y - G.w0.y), src = terrOf(m).p || [];
    M.tDraftP = src.map(x => {
     const o = Object.assign({}, x);
     if (G.tgrp.includes(x.id)) {
      o.x = x.x + ddx;
      o.y = x.y + ddy;
     }
     return o;
    });
    G.dd = [ ddx, ddy ];
    drawProps(m, root.querySelector("#mProps"), tK(m));
    drawTsel(m);
    return;
   }
   if (G.tq) {
    M.tsel = G.tq;
    M.tMulti = null;
    M.tDraftP = M.tDraftP || (terrOf(m).p || []).map(x => Object.assign({}, x));
    const q = M.tDraftP.find(x => x.id === G.tq);
    if (q) {
     q.x = Math.round(w.x - G.off.x);
     q.y = Math.round(w.y - G.off.y);
    }
    drawProps(m, root.querySelector("#mProps"), tK(m));
   } else {
    M.touched = true;
    M.v.x = G.vx + dx;
    M.v.y = G.vy + dy;
    applyView();
   }
  }
 }
 function tSnap(w, step) {
  if (!M.tSnap) return {
   x: Math.round(w.x),
   y: Math.round(w.y)
  };
  const u = CELL * step;
  return {
   x: Math.round(w.x / u) * u,
   y: Math.round(w.y / u) * u
  };
 }
 function tCells(m, L, w) {
  const n = (M.tSize == null ? 1 : M.tSize) + 1, cx = Math.floor(w.x / CELL - (n - 1) / 2), cy = Math.floor(w.y / CELL - (n - 1) / 2);
  for (let dy = 0; dy < n; dy++) for (let dx = 0; dx < n; dx++) {
   const x = cx + dx, y = cy + dy;
   if (x < 0 || y < 0 || x >= m.cols || y >= m.rows) continue;
   const key = x + "," + y;
   if (M.tCellSet.has(key)) continue;
   M.tCellSet.add(key);
   L.c.push(x, y);
  }
 }
 function tMeasure(m) {
  const L = M.tLive, h = root.querySelector("#mHint");
  if (!L || !h) return;
  const ft = +m.ft || 5, f = v => Math.round(v / CELL * ft * 10) / 10;
  let t = "";
  if (L.l) t = "Line · " + f(Math.hypot(L.p[2] - L.p[0], L.p[3] - L.p[1])) + " ft";
  if (L.k === "rect") t = "Box · " + f(Math.abs(L.a[2] - L.a[0])) + " × " + f(Math.abs(L.a[3] - L.a[1])) + " ft";
  if (L.k === "ell") t = "Circle · " + f(Math.abs(L.a[2] - L.a[0])) + " × " + f(Math.abs(L.a[3] - L.a[1])) + " ft";
  if (L.k === "cells") t = L.c.length / 2 + " square" + (L.c.length === 2 ? "" : "s");
  if (t) {
   h.hidden = false;
   h.textContent = t;
  }
 }
 function terrCommit(m, cont) {
  const s = M.tLive;
  if (!s) return;
  if (s.k || s.l) {
   M.tLive = null;
   drawSub();
   if (s.k === "cells" && !s.c.length) return;
   if (s.k === "rect" || s.k === "ell") {
    if (Math.abs(s.a[2] - s.a[0]) < 4 || Math.abs(s.a[3] - s.a[1]) < 4) {
     const lc = root.querySelector("#mTerrLive");
     lc.getContext("2d").clearRect(0, 0, lc.width, lc.height);
     TR.liveBox = null;
     return;
    }
   }
   if (s.l) {
    delete s.l;
    if (s.p[0] === s.p[2] && s.p[1] === s.p[3]) s.p[2] += 1;
   }
   edit(mm => {
    mm.terr = Object.assign({}, mm.terr || {});
    mm.terr.s = (mm.terr.s || []).concat([ s ]);
   }, true);
   return;
  }
  M.tLive = cont ? {
   t: s.t,
   r: s.r,
   h: s.h,
   p: s.p.slice(-2)
  } : null;
  if (cont) TR.liveI = 1;
  if (s.p.length === 2) s.p.push(s.p[0] + 1, s.p[1]);
  edit(mm => {
   mm.terr = Object.assign({}, mm.terr || {});
   mm.terr.s = (mm.terr.s || []).concat([ s ]);
  }, true);
 }
 function terrUp(m, g) {
  if (g.type === "terr") {
   terrCommit(m, false);
   return;
  }
  if (g.type === "tprop") {
   if (g.tbox) {
    tBoxDraw(null);
    if (!g.moved) {
     tSetMulti(m, []);
     return;
    }
    const b = g.tbox, x0 = Math.min(b.x0, b.x1), x1 = Math.max(b.x0, b.x1), y0 = Math.min(b.y0, b.y1), y1 = Math.max(b.y0, b.y1);
    const hid = M.tLayHide || {}, lk = M.tLayLock || {};
    const ids = (terrOf(m).p || []).filter(q => {
     if (hid[lyr(q)] || lk[lyr(q)]) return false;
     const a = propDef(q.a);
     if (!a) return false;
     const {w: pw, h: ph} = pSize(a, q);
     return q.x + pw * .3 > x0 && q.x - pw * .3 < x1 && q.y + ph * .3 > y0 && q.y - ph * .3 < y1;
    }).map(q => q.id);
    const prev = b.add ? tMulti(m) : [];
    tSetMulti(m, [ ...new Set(prev.concat(ids)) ]);
    if (!ids.length) toast("No props in that box");
    return;
   }
   if (g.tgrp) {
    M.tDraftP = null;
    if (g.moved && g.dd) {
     const [ddx, ddy] = g.dd, set = new Set(g.tgrp);
     edit(mm => {
      for (const z of (mm.terr || {}).p || []) if (set.has(z.id)) {
       z.x += ddx;
       z.y += ddy;
      }
     }, true);
     return;
    }
    if (!g.moved) {
     const q = tHit(m, g.w);
     if (q && M.tBox) tSetMulti(m, tMulti(m).filter(x => x !== q.id)); else if (q) tSetMulti(m, [ q.id ]);
    }
    return;
   }
   if (g.moved && g.tq && M.tDraftP) {
    const q = M.tDraftP.find(x => x.id === g.tq);
    M.tDraftP = null;
    if (q) edit(mm => {
     const t = (mm.terr || {}).p || [];
     const z = t.find(x => x.id === q.id);
     if (z) {
      z.x = q.x;
      z.y = q.y;
     }
    }, true);
    return;
   }
   if (g.moved) return;
   const q = tHit(m, g.w);
   if (q && M.tBox) {
    const cur = tMulti(m);
    tSetMulti(m, cur.includes(q.id) ? cur.filter(x => x !== q.id) : cur.concat([ q.id ]));
    return;
   }
   if (q && (M.tsel === q.id || !M.tArm)) {
    M.tsel = q.id;
    M.tMulti = null;
    drawPanel(m);
    drawTsel(m);
    return;
   }
   if (M.tArm) {
    const a = propDef(M.tArm);
    if (!a) return;
    const n = {
     id: uid(),
     a: a.id,
     x: Math.round(g.w.x),
     y: Math.round(g.w.y)
    };
    const dl = defLayer(a);
    if (dl !== 1) n.l = dl;
    M.tsel = n.id;
    edit(mm => {
     mm.terr = Object.assign({}, mm.terr || {});
     mm.terr.p = (mm.terr.p || []).concat([ n ]);
    }, true);
    return;
   }
   if (M.tsel || tMulti(m).length) {
    M.tsel = null;
    M.tMulti = null;
    drawPanel(m);
    drawTsel(m);
   } else toast(M.tBox ? "Drag a box over some props" : "Pick a prop first");
  }
 }
 function tKeys(e) {
  if (M.tool !== "terrain" || (M.tMode || "paint") !== "props") return false;
  const tg = e.target;
  if (tg && (tg.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName))) return false;
  const m = map();
  if (!m) return false;
  const ctl = e.ctrlKey || e.metaKey, key = (e.key || "").toLowerCase(), P = terrOf(m).p || [], cur = M.tsel && P.find(x => x.id === M.tsel);
  const paste = (q, at) => {
   const nid = uid();
   const n = Object.assign({}, q, {
    id: nid
   });
   if (at) {
    n.x = Math.round(at.x);
    n.y = Math.round(at.y);
   } else {
    M.tPasteN = (M.tPasteN || 0) + 1;
    n.x = q.x + CELL / 2 * M.tPasteN;
    n.y = q.y + CELL / 2 * M.tPasteN;
   }
   M.tsel = nid;
   edit(mm => {
    mm.terr = Object.assign({}, mm.terr || {});
    mm.terr.p = (mm.terr.p || []).concat([ n ]);
   }, true);
  };
  if (ctl && (key === "c" || key === "x")) {
   if (!cur) return false;
   e.preventDefault();
   M.tClip = Object.assign({}, cur);
   M.tPasteN = 0;
   try {
    navigator.clipboard && navigator.clipboard.writeText("codex-prop:" + JSON.stringify({
     a: cur.a,
     s: cur.s,
     r: cur.r,
     f: cur.f
    })).catch(() => {});
   } catch (_) {}
   if (key === "x") {
    tEditProp((t, i) => {
     t.splice(i, 1);
    });
    M.tsel = null;
    toast("Cut");
   } else toast("Copied");
   return true;
  }
  if (ctl && key === "v") {
   if (!M.tClip) return false;
   const at = M.hoverW && M.hoverW.x >= 0 && M.hoverW.y >= 0 && M.hoverW.x <= m.cols * CELL && M.hoverW.y <= m.rows * CELL ? {
    x: M.hoverW.x,
    y: M.hoverW.y
   } : null;
   const q = M.tClip;
   clearTimeout(M.pasteT);
   M.pasteT = setTimeout(() => paste(q, at), 120);
   return true;
  }
  if (ctl && key === "d") {
   if (!cur) return false;
   e.preventDefault();
   M.tPasteN = 0;
   paste(cur, null);
   return true;
  }
  if (!ctl && (key === "[" || key === "]") && cur) {
   e.preventDefault();
   tEditProp((t, i, q) => tStep(t, i, q, key === "]" ? 1 : -1));
   return true;
  }
  if (!ctl && (key === "delete" || key === "backspace") && tMulti(m).length > 1) {
   e.preventDefault();
   terrClick("tmdel", "", m);
   return true;
  }
  if (!ctl && key === "escape" && tMulti(m).length > 1) {
   tSetMulti(m, []);
   return true;
  }
  if (!ctl && (key === "delete" || key === "backspace")) {
   if (!cur) return false;
   e.preventDefault();
   tEditProp((t, i) => {
    t.splice(i, 1);
   });
   M.tsel = null;
   return true;
  }
  if (!ctl && key.startsWith("arrow") && cur) {
   e.preventDefault();
   const d = e.shiftKey ? CELL : 4;
   const dx = key === "arrowleft" ? -d : key === "arrowright" ? d : 0, dy = key === "arrowup" ? -d : key === "arrowdown" ? d : 0;
   tEditProp((t, i, q) => {
    q.x += dx;
    q.y += dy;
   });
   return true;
  }
  return false;
 }
 function tStep(t, i, q, d) {
  const l = lyr(q);
  let j = i + d;
  while (j >= 0 && j < t.length && lyr(t[j]) !== l) j += d;
  if (j < 0 || j >= t.length) return;
  t.splice(i, 1);
  t.splice(j, 0, q);
 }
 function tEditProp(fn) {
  const id = M.tsel;
  if (!id) return;
  edit(mm => {
   const t = (mm.terr || {}).p || [];
   const i = t.findIndex(x => x.id === id);
   if (i >= 0) fn(t, i, t[i]);
  }, true);
 }
 function terrSub() {
  const mode = M.tMode || "paint", sz = M.tSize == null ? 1 : M.tSize;
  const modes = [ [ "paint", "Paint", I.brush ], [ "erase", "Erase", I.eraser ], [ "props", "Props", I.terrain ] ].map(([k, l, ic]) => `<button class="msc${mode === k ? " on" : ""}" data-m="tmode" data-v="${k}">${ic}${l}</button>`).join("");
  if (mode === "props") {
   const a = M.tArm && propDef(M.tArm);
   return `<div class="fxwrap"><div class="fxrow">${modes}</div><div class="fxrow"><button class="msc on" data-m="tpick">${a ? `<span class="tthumb sm">${propThumb(a, 26)}</span>Placing · change` : `${I.plus}Pick a prop`}</button>${a ? `<button class="msc" data-m="tunarm">Stop placing</button>` : ""}<button class="msc${M.tBox ? " on" : ""}" data-m="tbox">${M.tBox ? "Box select ✓" : "Box select"}</button>${(terrOf(map() || {}).p || []).length ? `<button class="msc" data-m="tpclear">${M.tArmClear ? "Sure? Remove all props" : "Clear props"}</button>` : ""}</div><div class="fxrow tlays"><span class="tlh">Layers</span>${LAY.map(([l], i) => {
    const h = (M.tLayHide || {})[i], lk = (M.tLayLock || {})[i];
    return `<span class="tlay${h ? " off" : ""}"><b>${l}</b><button class="msc sm${h ? "" : " on"}" data-m="tlhide" data-v="${i}" aria-label="${h ? "Show" : "Hide"} ${l}" title="${h ? "Show" : "Hide"}">${h ? "🙈" : "👁"}</button><button class="msc sm${lk ? " on" : ""}" data-m="tllock" data-v="${i}" aria-label="${lk ? "Unlock" : "Lock"} ${l}" title="${lk ? "Unlock" : "Lock"}">${lk ? "🔒" : "🔓"}</button></span>`;
   }).join("")}</div></div>`;
  }
  if (mode === "paint") tWarm(map(), M.tTex || "mix_lush");
  const isC = (M.tShape || "free") === "cells", noSz = (M.tShape === "box" || M.tShape === "circle") && !M.tOutline;
  const sizes = (noSz ? "" : TBR.map(([n, l], i) => `<button class="msc sm${sz === i ? " on" : ""}" data-m="tsize" data-v="${i}">${isC ? i + 1 + "×" + (i + 1) : l}</button>`).join("")) + (isC ? "" : `<button class="msc sm${M.tHard ? "" : " on"}" data-m="thard">${M.tHard ? "Hard edge" : "Soft edge"}</button>`);
  const shp = M.tShape || "free";
  const shapes = [ [ "free", "Free" ], [ "line", "Line" ], [ "cells", "Squares" ], [ "box", "Box" ], [ "circle", "Circle" ] ].map(([k, l]) => `<button class="msc sm${shp === k ? " on" : ""}" data-m="tshape" data-v="${k}">${l}</button>`).join("") + (shp !== "free" && shp !== "cells" ? `<span class="msep"></span><button class="msc sm${M.tSnap ? " on" : ""}" data-m="tsnap">${M.tSnap ? "Snap to grid ✓" : "Snap to grid"}</button>` : "") + (shp === "box" || shp === "circle" ? `<button class="msc sm" data-m="toutline">${M.tOutline ? "Outline" : "Filled"}</button>` : "");
  if (mode === "erase") return `<div class="fxwrap"><div class="fxrow">${modes}</div><div class="fxrow">${shapes}</div><div class="fxrow">${sizes}<span class="msep"></span><button class="msc" data-m="tundo">Undo stroke</button><button class="msc" data-m="tclear">${M.tArmClear ? "Sure? Wipe all ground" : "Wipe ground"}</button></div></div>`;
  const cur = M.tTex || "mix_lush";
  let lastG = "";
  const TG = texGroups();
  const grp = M.tGrp && TG.some(g => g[0] === M.tGrp) ? M.tGrp : (TG.find(g => g[1].some(t => t.id === cur)) || TG[0])[0];
  const gtabs = TG.map(([g, l]) => `<button class="msc sm${g === grp ? " on" : ""}" data-m="tgrp" data-v="${esc(g)}">${esc(g)} <small>${l.length}</small></button>`).join("");
  const sw = (TG.find(g => g[0] === grp) || [ , [] ])[1].map(t => `<button class="mter${cur === t.id ? " on" : ""}" data-m="ttex" data-v="${t.id}" style="background-image:url(tex/${t.id}.webp);background-size:64px" aria-label="${esc(t.n)}"><span>${esc(t.n)}</span></button>`).join("");
  return `<div class="fxwrap"><div class="fxrow">${modes}<span class="msep"></span>${sizes}</div><div class="fxrow">${shapes}</div><div class="fxrow tgrps">${gtabs}</div><div class="fxrow">${sw}</div><div class="fxrow"><button class="msc sm" data-m="tbase">Fill whole map with ${esc((texDef(cur) || {}).n || "this")}</button>${terrOf(map() || {}).b ? `<button class="msc sm" data-m="tbase0">Remove fill</button>` : ""}<button class="msc sm" data-m="tundo">Undo stroke</button></div></div>`;
 }
 const TGMAP = {
  "🌀 Mixed": [ "mix_lush", "mix_dark", "mix_wild", "mix_dirt", "mix_stone", "mix_rubble", "mix_bog" ],
  "🌲 Forest": [ "darkgrass", "leafy", "moss", "g5d", "g5g", "g5l", "g6c", "g6g", "g5n", "g5o", "g6e", "mossstone", "g5f", "g5i" ],
  "🌼 Meadow": [ "meadow", "meadowfl", "wildgrass", "grassfl", "g5a", "g5b", "g5c", "g5j", "g5k" ],
  "🟤 Dirt & paths": [ "dirt", "mud", "plankpath", "g5e", "g5h", "g5m", "g5p", "g6d", "g6h" ],
  "🪨 Rock & ruins": [ "g5x", "g5y", "g5z", "g6a", "g6b", "g6f", "g5w" ],
  "💧 Water & swamp": [ "water", "g5q", "lilies", "g5r", "g5v", "glowwater", "swamp", "g5s", "g5t", "g5u", "marsh" ],
  "🏘 Town": [ "t6a", "t6b", "t6c", "t6d", "t6e", "t6f", "cobbles", "stonecob", "flags" ],
  "🏠 Indoors": [ "planks", "herring", "parquet", "stonetile", "worncarpet", "redcarpet", "bluecarpet", "tancarpet" ],
  "🏰 Castle & dungeon": [ "gth00", "gth01", "gth09", "gth10", "gth17", "gth25", "gth26", "gth27", "gth08", "gth11", "gth02", "gth28", "gth12" ],
  "✨ Temple & arcane": [ "gth03", "gth04", "gth05", "gth06", "gth07", "gth13", "gth14", "gth15", "gth16", "gth18", "gth19", "gth20", "gth21", "gth22", "gth23", "gth24" ]
 };
 function texGroups() {
  if (M._tg) return M._tg;
  const all = TD().tex, used = new Set;
  const out = [];
  for (const [g, ids] of Object.entries(TGMAP)) {
   const l = ids.map(texDef).filter(Boolean);
   l.forEach(t => used.add(t.id));
   if (l.length) out.push([ g, l ]);
  }
  const rest = all.filter(t => !used.has(t.id));
  if (rest.length) out.push([ "Other", rest ]);
  return M._tg = out;
 }
 function propThumb(a, box) {
  if (a.up) {
   const kk = Math.min(box / a.w, box / a.h);
   return `<i style="width:${Math.round(a.w * kk)}px;height:${Math.round(a.h * kk)}px;background:url(${atlSrc(a.a)}) center/contain no-repeat"></i>`;
  }
  const at = TD().atlases[a.a];
  const kk = Math.min(box / a.w, box / a.h);
  return `<i style="width:${Math.round(a.w * kk)}px;height:${Math.round(a.h * kk)}px;background:url(${at.f}) ${(-a.x * kk).toFixed(1)}px ${(-a.y * kk).toFixed(1)}px/${(at.w * kk).toFixed(1)}px ${(at.h * kk).toFixed(1)}px no-repeat"></i>`;
 }
 function tPicker() {
  const cats = [ "Uploads" ].concat([ ...new Set(TD().props.filter(p => !p.hid).map(p => p.c)) ].sort((x, y) => (y === "Icons") - (x === "Icons")));
  const cat = M.tCat && cats.includes(M.tCat) ? M.tCat : "Icons";
  const ups = cat === "Uploads" ? `${M.assets ? `<button class="tthumb tup" data-tp="up"><b>＋</b><span class="tlbl">Upload</span></button><button class="tthumb tup" data-tp="paste"><b>📋</b><span class="tlbl">Paste</span></button>` : `<p class="mnote">Uploads aren't available here</p>`}${(M.lib || []).map(a => `<button class="tthumb${M.tArm && M.tArm.endsWith("|" + a.id) ? " on" : ""}" data-tp="upick" data-v="${esc(a.id)}"><img src="/_blob/${encodeURIComponent(a.id)}" alt="" loading="lazy"></button>`).join("")}` : "";
  const thumb = p => `<button class="tthumb${M.tArm === p.id ? " on" : ""}" data-tp="pick" data-v="${p.id}" aria-label="${esc(p.n || "Prop")}" title="${esc(p.n || "")}">${propThumb(p, p.n ? 52 : 62)}${p.n ? `<span class="tlbl">${esc(p.n)}</span>` : ""}</button>`;
  const s = sheetOpen(`<div class="s-top"><span class="s-kind">PROPS</span><input class="tsearch" id="tpQ" type="search" placeholder="Search props… (tree, barrel, door)" value="${esc(M.tQ || "")}" autocomplete="off"><button class="x" data-tp="close" aria-label="Close">×</button></div>\n <div class="tcats">${cats.map(c => `<button class="${c === cat ? "on" : ""}" data-tp="cat" data-v="${esc(c)}">${c === "Uploads" ? "⬆ My images" : esc(c)}</button>`).join("")}</div>\n <div class="tgrid" id="tpGrid">${M.tQ ? searchProps(M.tQ, thumb) : cat === "Uploads" ? ups : TD().props.filter(p => p.c === cat && !p.hid).map(thumb).join("")}</div>${cat === "Uploads" ? `<p class="mnote">Upload your own icons, buildings, whatever. You can also paste an image straight onto the map with Ctrl+V.</p>` : ""}`, "tsheet");
  const q = s.querySelector("#tpQ");
  q.addEventListener("input", () => {
   M.tQ = q.value.trim();
   const g = s.querySelector("#tpGrid");
   if (M.tQ) {
    g.innerHTML = searchProps(M.tQ, thumb);
    s.querySelector(".tcats").classList.add("dim");
   } else {
    tPicker();
    const n = document.querySelector("#tpQ");
    if (n) {
     n.focus();
    }
   }
  });
  if (M.tQ) s.querySelector(".tcats").classList.add("dim");
  if (!matchMedia("(pointer:coarse)").matches) setTimeout(() => q.focus(), 50);
  const arm = id => {
   M.tArm = id;
   M.tsel = null;
   sheetClose();
   drawSub();
   const m = map();
   if (m) {
    drawPanel(m);
    drawTsel(m);
   }
   toast("Tap the map to place it");
  };
  s.addEventListener("click", async ev => {
   const b = ev.target.closest("[data-tp]");
   if (!b) return;
   ev.stopPropagation();
   const k = b.dataset.tp;
   if (k === "close") {
    sheetClose();
    return;
   }
   if (k === "cat") {
    M.tCat = b.dataset.v;
    M.tQ = "";
    if (b.dataset.v === "Uploads") loadLib();
    tPicker();
    return;
   }
   if (k === "pick") {
    arm(b.dataset.v);
    return;
   }
   if (k === "upick") {
    const id = await upPropId(b.dataset.v);
    if (id) arm(id);
    return;
   }
   if (k === "up") {
    pickImage(async aid => {
     M.lib = [ {
      id: aid,
      contentType: "image/*"
     } ].concat((M.lib || []).filter(x => x.id !== aid));
     const id = await upPropId(aid);
     if (id) arm(id);
    });
    return;
   }
   if (k === "paste") {
    const f = await clipImage();
    if (!f) return;
    const aid = await upFile(f);
    if (!aid) return;
    const id = await upPropId(aid);
    if (id) arm(id);
   }
  });
 }
 function searchProps(q, thumb) {
  const ws = q.toLowerCase().split(/\s+/).filter(Boolean);
  const ok = p => {
   const hw = ((p.n || "") + " " + p.c).toLowerCase().split(/[\s-]+/);
   return ws.every(w => {
    const w2 = w.length > 3 && w.endsWith("s") ? w.slice(0, -1) : w;
    return hw.some(x => x.startsWith(w) || x.startsWith(w2));
   });
  };
  const r = TD().props.filter(p => !p.hid && ok(p));
  return r.length ? r.slice(0, 240).map(thumb).join("") + (r.length > 240 ? `<p class="mnote">…and ${r.length - 240} more, try a longer search</p>` : "") : `<p class="mnote">Nothing called "${esc(q)}". Try another word.</p>`;
 }
 function upPropId(aid) {
  return new Promise(res => {
   const im = new Image;
   im.onload = () => {
    let w = im.naturalWidth, h = im.naturalHeight;
    const k = Math.min(1, 1024 / Math.max(w, h));
    res(`u|${Math.round(w * k)}|${Math.round(h * k)}|${aid}`);
   };
   im.onerror = () => {
    toast("Couldn't load that image");
    res(null);
   };
   im.src = "/_blob/" + encodeURIComponent(aid);
  });
 }
 async function upFile(file) {
  if (!M.assets) {
   toast("Image uploads aren't available here");
   return null;
  }
  if (!file || !/^image\//.test(file.type)) {
   toast("That's not an image");
   return null;
  }
  toast("Uploading…");
  try {
   const r = await M.assets.upload(file);
   M.lib = [ {
    id: r.id,
    contentType: file.type
   } ].concat((M.lib || []).filter(x => x.id !== r.id));
   return r.id;
  } catch (e) {
   toast("Upload failed");
   return null;
  }
 }
 async function clipImage() {
  try {
   if (!navigator.clipboard || !navigator.clipboard.read) throw 0;
   const items = await navigator.clipboard.read();
   for (const it of items) {
    const ty = it.types.find(x => /^image\//.test(x));
    if (ty) {
     const b = await it.getType(ty);
     return new File([ b ], "pasted." + (ty.split("/")[1] || "png"), {
      type: ty
     });
    }
   }
   toast("No image on your clipboard");
   return null;
  } catch (e) {
   toast("Couldn't read the clipboard. Try Upload instead");
   return null;
  }
 }
 function pasteAt() {
  const m = map();
  const h = M.hoverW;
  if (m && h && h.x >= 0 && h.y >= 0 && h.x <= m.cols * CELL && h.y <= m.rows * CELL) return {
   x: Math.round(h.x),
   y: Math.round(h.y)
  };
  const st = root.querySelector("#mStage") || root;
  const r = st.getBoundingClientRect();
  const w = typeof toWorld === "function" ? toWorld(r.left + r.width / 2, r.top + r.height / 2) : null;
  return w ? {
   x: Math.round(w.x),
   y: Math.round(w.y)
  } : {
   x: m ? m.cols * CELL / 2 : 200,
   y: m ? m.rows * CELL / 2 : 200
  };
 }
 async function onPaste(e) {
  if (!root || !root.isConnected || C.state.tab !== "map") return;
  const tg = e.target;
  if (tg && (tg.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName))) return;
  const m = map();
  if (!m) return;
  const dt = e.clipboardData;
  const file = dt && [ ...dt.items ].filter(i => i.kind === "file" && /^image\//.test(i.type)).map(i => i.getAsFile())[0];
  const D = dm() && C.state.canWrite;
  if (file) {
   e.preventDefault();
   clearTimeout(M.pasteT);
   const s = M.sel && M.sel.type === "tok" && (m.tokens || []).find(x => x.id === M.sel.id);
   if (s) {
    const c = charOf(s);
    if (c ? C.canEditItem && C.canEditItem(c) : D) {
     const aid = await upFile(file);
     if (aid) setTokArt(s, aid);
     return;
    }
   }
   if (!D) {
    toast("Only the DM can paste pictures onto the map");
    return;
   }
   const at = pasteAt();
   const aid = await upFile(file);
   if (!aid) return;
   const pid = await upPropId(aid);
   if (!pid) return;
   const nid = uid();
   edit(mm => {
    mm.terr = Object.assign({}, mm.terr || {});
    mm.terr.p = (mm.terr.p || []).concat([ {
     id: nid,
     a: pid,
     x: at.x,
     y: at.y
    } ]);
   }, true);
   if (M.tool === "terrain" && (M.tMode || "paint") === "props") {
    M.tsel = nid;
    drawPanel(m);
    drawTsel(m);
   }
   toast("Pasted as a prop");
   return;
  }
  const txt = dt && dt.getData("text/plain") || "";
  if (D && txt.startsWith("codex-prop:")) {
   try {
    const q = JSON.parse(txt.slice(11));
    if (q && q.a && propDef(q.a)) {
     e.preventDefault();
     clearTimeout(M.pasteT);
     const at = pasteAt();
     const nid = uid();
     edit(mm => {
      mm.terr = Object.assign({}, mm.terr || {});
      mm.terr.p = (mm.terr.p || []).concat([ Object.assign({}, q, {
       id: nid,
       x: at.x,
       y: at.y
      }) ]);
     }, true);
     if (M.tool === "terrain") {
      M.tsel = nid;
      drawPanel(m);
      drawTsel(m);
     }
    }
   } catch (_) {}
  }
 }
 function terrPanel(m) {
  const MS = tMulti(m);
  if (MS.length > 1) return `<div class="mph"><b>${MS.length} props selected</b><button class="mx" data-m="tmdesel" aria-label="Close">${I.x}</button></div><div class="mrow"><span>Turn</span><button class="mb" data-m="tmrot" data-v="-90">⟲ 90°</button><button class="mb" data-m="tmrot" data-v="90">⟳ 90°</button><button class="mb" data-m="tmflip">Flip</button><span>Size</span><button class="mb" data-m="tmsz" data-v="-1">−</button><button class="mb" data-m="tmsz" data-v="1">+</button></div><div class="mrow"><span>Layer</span>${LAY.map(([l], i) => `<button class="mb" data-m="tmlay" data-v="${i}" title="${esc(LAY[i][1])}">${l}</button>`).join("")}</div><div class="mrow"><button class="mb" data-m="tmdup">Copy</button><button class="mb danger" data-m="tmdel">Remove all</button></div><p class="mnote">Drag any of them to move the lot${M.tBox ? " · tap a prop to add or drop it" : ""}</p>`;
  const q = M.tsel && (terrOf(m).p || []).find(x => x.id === M.tsel);
  if (!q) return "";
  const a = propDef(q.a);
  if (!a) return "";
  return `<div class="mph"><span class="tthumb sm">${propThumb(a, 26)}</span><b>Prop</b><button class="mx" data-m="tpdesel" aria-label="Close">${I.x}</button></div>\n <div class="mrow"><span>Size</span><button class="mb" data-m="tpsz" data-v="-1">−</button><button class="mb" data-m="tpsz" data-v="1">+</button><span>Turn</span><button class="mb" data-m="tprot" data-v="-15">⟲</button><button class="mb" data-m="tprot" data-v="15">⟳</button><button class="mb" data-m="tprot" data-v="90">90°</button><button class="mb" data-m="tpflip">Flip</button></div>\n <div class="mrow"><span>Layer</span>${LAY.map(([l], i) => `<button class="mb${lyr(q) === i ? " on" : ""}" data-m="tplay" data-v="${i}" title="${esc(LAY[i][1])}">${l}</button>`).join("")}</div><div class="mrow"><span>Order</span><button class="mb" data-m="tpz" data-v="1" title="To front">⤒</button><button class="mb" data-m="tpstep" data-v="1">Forward</button><button class="mb" data-m="tpstep" data-v="-1">Back</button><button class="mb" data-m="tpz" data-v="0" title="To back">⤓</button></div>${ltPanel(m, q, false)}<div class="mrow"><button class="mb" data-m="tpdup">Copy</button><button class="mb danger" data-m="tpdel">Remove</button></div><p class="mnote">Drag it to move · tap empty ground to place another · keyboard: Ctrl+C / Ctrl+V, Ctrl+D duplicate, Del remove, arrows nudge, [ ] back/forward</p>`;
 }
 function terrClick(k, v, m) {
  if (k === "tbox") {
   M.tBox = !M.tBox;
   drawSub();
   drawPanel(m);
   return true;
  }
  if (k.startsWith("tm") && k !== "tmode") {
   const ids = new Set(tMulti(m));
   if (k === "tmdesel") {
    tSetMulti(m, []);
    return true;
   }
   if (!ids.size) return true;
   if (k === "tmdel") {
    edit(mm => {
     mm.terr = Object.assign({}, mm.terr || {});
     mm.terr.p = (mm.terr.p || []).filter(q => !ids.has(q.id));
    }, true);
    M.tMulti = null;
    drawTsel(m);
    toast(ids.size + " props removed");
    return true;
   }
   if (k === "tmdup") {
    const nids = [];
    edit(mm => {
     mm.terr = Object.assign({}, mm.terr || {});
     const add = (mm.terr.p || []).filter(q => ids.has(q.id)).map(q => {
      const n = Object.assign({}, q, {
       id: uid(),
       x: q.x + CELL,
       y: q.y + CELL
      });
      nids.push(n.id);
      return n;
     });
     mm.terr.p = (mm.terr.p || []).concat(add);
    }, true);
    tSetMulti(map(), nids);
    return true;
   }
   const P = (terrOf(m).p || []).filter(q => ids.has(q.id));
   const cx = P.reduce((s, q) => s + q.x, 0) / P.length, cy = P.reduce((s, q) => s + q.y, 0) / P.length;
   edit(mm => {
    for (const q of (mm.terr || {}).p || []) {
     if (!ids.has(q.id)) continue;
     if (k === "tmlay") {
      if (+v === 1) delete q.l; else q.l = +v;
     } else if (k === "tmflip") {
      q.f = q.f ? 0 : 1;
      q.x = Math.round(2 * cx - q.x);
     } else if (k === "tmsz") {
      const f = +v > 0 ? 1.1 : 1 / 1.1;
      q.s = Math.max(.2, Math.min(6, (+q.s || 1) * f));
      q.x = Math.round(cx + (q.x - cx) * f);
      q.y = Math.round(cy + (q.y - cy) * f);
     } else if (k === "tmrot") {
      const an = +v * Math.PI / 180, dx = q.x - cx, dy = q.y - cy;
      q.x = Math.round(cx + dx * Math.cos(an) - dy * Math.sin(an));
      q.y = Math.round(cy + dx * Math.sin(an) + dy * Math.cos(an));
      q.r = ((+q.r || 0) + +v + 360) % 360;
     }
    }
   }, true);
   if (k === "tmlay") toast("Moved to " + LAY[+v][0]);
   return true;
  }
  if (k === "tmode") {
   M.tMode = v;
   M.tArmClear = false;
   if (v !== "props") {
    M.tsel = null;
   }
   drawSub();
   drawPanel(m);
   drawTsel(m);
   return true;
  }
  if (k === "tgrp") {
   M.tGrp = v;
   drawSub();
   return true;
  }
  if (k === "ttex") {
   M.tTex = v;
   texLoad(v);
   drawSub();
   return true;
  }
  if (k === "tsize") {
   M.tSize = +v;
   drawSub();
   return true;
  }
  if (k === "tshape") {
   M.tShape = v;
   drawSub();
   return true;
  }
  if (k === "tsnap") {
   M.tSnap = !M.tSnap;
   drawSub();
   return true;
  }
  if (k === "toutline") {
   M.tOutline = !M.tOutline;
   drawSub();
   return true;
  }
  if (k === "thard") {
   M.tHard = !M.tHard;
   drawSub();
   return true;
  }
  if (k === "tbase") {
   const id = M.tTex || "mix_lush";
   edit(mm => {
    mm.terr = Object.assign({}, mm.terr || {});
    mm.terr.b = id;
   }, true);
   return true;
  }
  if (k === "tbase0") {
   edit(mm => {
    mm.terr = Object.assign({}, mm.terr || {});
    delete mm.terr.b;
   }, true);
   return true;
  }
  if (k === "tundo") {
   if (!(terrOf(m).s || []).length) {
    toast("Nothing to undo");
    return true;
   }
   edit(mm => {
    mm.terr = Object.assign({}, mm.terr || {});
    mm.terr.s = (mm.terr.s || []).slice(0, -1);
   }, true);
   return true;
  }
  if (k === "tclear") {
   if (!M.tArmClear) {
    M.tArmClear = true;
    drawSub();
    return true;
   }
   M.tArmClear = false;
   edit(mm => {
    mm.terr = Object.assign({}, mm.terr || {});
    mm.terr.s = [];
    delete mm.terr.b;
   }, true);
   return true;
  }
  if (k === "tpclear") {
   if (!M.tArmClear) {
    M.tArmClear = true;
    drawSub();
    return true;
   }
   M.tArmClear = false;
   M.tsel = null;
   edit(mm => {
    mm.terr = Object.assign({}, mm.terr || {});
    mm.terr.p = [];
   }, true);
   return true;
  }
  if (k === "tpick") {
   tPicker();
   return true;
  }
  if (k === "tunarm") {
   M.tArm = null;
   drawSub();
   return true;
  }
  if (k === "tpdesel") {
   M.tsel = null;
   drawPanel(m);
   drawTsel(m);
   return true;
  }
  if (k === "tpsz") {
   tEditProp((t, i, q) => {
    const s = +q.s || 1;
    q.s = Math.round(Math.max(.25, Math.min(6, +v > 0 ? s * 1.2 : s / 1.2)) * 100) / 100;
   });
   return true;
  }
  if (k === "tprot") {
   tEditProp((t, i, q) => {
    q.r = ((+q.r || 0) + +v + 360) % 360;
   });
   return true;
  }
  if (k === "tpflip") {
   tEditProp((t, i, q) => {
    q.f = q.f ? 0 : 1;
   });
   return true;
  }
  if (k === "tpz") {
   tEditProp((t, i, q) => {
    t.splice(i, 1);
    if (v === "1") t.push(q); else t.unshift(q);
   });
   return true;
  }
  if (k === "tplay") {
   tEditProp((t, i, q) => {
    const l = +v;
    if (l === 1) delete q.l; else q.l = l;
    t.splice(i, 1);
    t.push(q);
   });
   return true;
  }
  if (k === "tpstep") {
   tEditProp((t, i, q) => tStep(t, i, q, +v));
   return true;
  }
  if (k === "tlhide") {
   M.tLayHide = M.tLayHide || {};
   M.tLayHide[v] = !M.tLayHide[v];
   if (M.tLayHide[v] && M.tsel) {
    const q = (terrOf(m).p || []).find(x => x.id === M.tsel);
    if (q && lyr(q) === +v) M.tsel = null;
   }
   drawSub();
   drawTerr(m);
   drawPanel(m);
   return true;
  }
  if (k === "tllock") {
   M.tLayLock = M.tLayLock || {};
   M.tLayLock[v] = !M.tLayLock[v];
   if (M.tLayLock[v] && M.tsel) {
    const q = (terrOf(m).p || []).find(x => x.id === M.tsel);
    if (q && lyr(q) === +v) {
     M.tsel = null;
     drawTsel(m);
    }
   }
   drawSub();
   drawPanel(m);
   return true;
  }
  if (k === "tpdup") {
   const nid = uid();
   tEditProp((t, i, q) => {
    t.push(Object.assign({}, q, {
     id: nid,
     x: q.x + CELL / 2,
     y: q.y + CELL / 2
    }));
   });
   M.tsel = nid;
   return true;
  }
  if (k === "tpdel") {
   tEditProp((t, i) => {
    t.splice(i, 1);
   });
   M.tsel = null;
   return true;
  }
  return false;
 }
 function hexRgb(h) {
  const m = /^#?([0-9a-f]{6})$/i.exec(h || "");
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return (n >> 16 & 255) + "," + (n >> 8 & 255) + "," + (n & 255);
 }
 function drawEv(m) {
  const el = root.querySelector("#mEv");
  if (!el) return;
  const h = window.CodexEvents ? window.CodexEvents.badges(camp()) : "";
  if (el.dataset.h !== h) {
   el.dataset.h = h;
   el.innerHTML = h;
  }
  el.hidden = !h;
  requestAnimationFrame(() => {
   const tl = root.querySelector("#mTL");
   stage.style.setProperty("--tlh", (tl && tl.offsetHeight ? tl.offsetHeight + 6 : 0) + "px");
  });
 }
 const SLOTF = [ "cols", "rows", "ft", "showGrid", "bg", "terr", "paint", "ink", "tokens", "elements", "aoe", "weathers", "weather", "fog" ];
 function slots(id) {
  return C.all("mapslot").filter(x => x.mapId === id).sort((a, b) => (b.created || 0) - (a.created || 0));
 }
 function openSettings(isNew) {
  let w = isNew ? {
   id: uid(),
   kind: "map",
   title: "",
   campaignIds: [ camp() ],
   cols: 20,
   rows: 14,
   ft: 5,
   showGrid: true,
   needApproval: true,
   live: maps().length === 0,
   bg: null,
   fog: {
    on: false,
    rev: {}
   },
   tokens: [],
   elements: [],
   aoe: [],
   created: Date.now()
  } : JSON.parse(JSON.stringify(map() || {}));
  if (!w.id) return;
  w.bg = w.bg || null;
  const render = () => {
   const s = sheetOpen(`<div class="s-top"><span class="s-kind">${I.gear} ${isNew ? "NEW MAP" : "MAP SETTINGS"}</span><button class="x" data-ms="close" aria-label="Close">×</button></div>\n <input class="ttl" id="msTitle" value="${esc(w.title)}" placeholder="Map name" aria-label="Map name">\n <span class="lbl">Grid size</span><div class="vitals"><div><span>COLUMNS</span>${stepper("cols", w.cols, "columns")}</div><div><span>ROWS</span>${stepper("rows", w.rows, "rows")}</div></div>\n <span class="lbl">Each square is</span><div class="seg">${[ 5, 10, 15, 20, 30 ].map(n => `<button type="button" class="${+w.ft === n ? "on" : ""}" data-ms="ft" data-v="${n}">${n} ft</button>`).join("")}</div>\n <span class="lbl">Rules</span><div class="togglechips"><button type="button" class="${w.live ? "on" : ""}" data-ms="live">Players can see this map</button><button type="button" class="${w.needApproval ? "on" : ""}" data-ms="appr">Player moves need my approval</button><button type="button" class="${w.showGrid !== false ? "on" : ""}" data-ms="grid">Show grid</button><button type="button" class="${w.fog && w.fog.on ? "on" : ""}" data-ms="fog">Fog of war</button></div>\n <span class="lbl">Background</span>${M.assets ? `<div class="links"><button type="button" class="btn sm" data-ms="bgup">${w.bg ? "Replace image" : "Upload image"}</button>${w.bg ? `<button type="button" class="btn ghost sm" data-ms="bgfit">Fit to grid</button><button type="button" class="btn ghost sm" data-ms="bgdel">Remove</button>` : ""}</div>` : `<p class="sub">Uploads aren't available for your account here.</p>`}\n ${w.bg ? `<div class="bgctl">${[ [ "x", "Move left/right", -2e3, 2e3, 1 ], [ "y", "Move up/down", -2e3, 2e3, 1 ], [ "scale", "Scale", .1, 5, .01 ], [ "rot", "Rotation", -180, 180, 1 ], [ "opacity", "Opacity", .1, 1, .05 ] ].map(([k, l, lo, hi, st]) => `<label><span>${l}</span><input type="range" min="${lo}" max="${hi}" step="${st}" value="${esc(w.bg[k] == null ? k === "scale" || k === "opacity" ? 1 : 0 : w.bg[k])}" data-mr="${k}"><b>${esc(k === "rot" ? (w.bg[k] || 0) + "°" : k === "scale" ? Math.round((w.bg[k] || 1) * 100) + "%" : k === "opacity" ? Math.round((w.bg.opacity == null ? 1 : w.bg.opacity) * 100) + "%" : w.bg[k] || 0)}</b></label>`).join("")}</div>` : ""}\n ${isNew ? "" : (() => {
    const sl = slots(w.id);
    return `<span class="lbl">Save slots</span><p class="sub">Snapshot this map (tokens, paint, fog, weather, everything) and load it back later.</p><div class="slotadd"><input id="msSlot" placeholder="Slot name, e.g. Before the ambush" maxlength="60"><button type="button" class="btn sm" data-ms="slotsave">Save</button></div>${sl.length ? `<div class="slots">${sl.map(x => `<div class="slot"><div><b>${esc(x.title)}</b><small>${esc(new Date(x.created || 0).toLocaleString([], {
     day: "numeric",
     month: "short",
     hour: "2-digit",
     minute: "2-digit"
    }))} · ${(x.data && x.data.tokens || []).length} tokens</small></div><button type="button" class="btn ghost sm" data-ms="slotload" data-id="${esc(x.id)}">Load</button><button type="button" class="mini-x" data-ms="slotdel" data-id="${esc(x.id)}" aria-label="Delete slot">×</button></div>`).join("")}</div>` : `<p class="sub" style="opacity:.7">No slots yet.</p>`}`;
   })()}\n <div class="s-foot"><span class="by"></span>${!isNew ? `<button type="button" class="btn wax sm" data-ms="del">Delete map</button>` : ""}<button type="button" class="btn sm" data-ms="save">${isNew ? "Create map" : "Done"}</button></div>`);
   s.addEventListener("click", async ev => {
    const b = ev.target.closest("[data-ms]");
    if (!b) return;
    ev.stopPropagation();
    const k = b.dataset.ms;
    w.title = s.querySelector("#msTitle").value;
    if (k === "close") {
     sheetClose();
     return;
    }
    if (k === "cols" || k === "rows") {
     w[k] = Math.max(4, Math.min(80, (+w[k] || 10) + +b.dataset.d));
     live();
     render();
     return;
    }
    if (k === "ft") {
     w.ft = +b.dataset.v;
     live();
     render();
     return;
    }
    if (k === "live") {
     w.live = !w.live;
     live();
     render();
     return;
    }
    if (k === "appr") {
     w.needApproval = !w.needApproval;
     live();
     render();
     return;
    }
    if (k === "grid") {
     w.showGrid = w.showGrid === false;
     live();
     render();
     return;
    }
    if (k === "fog") {
     w.fog = Object.assign({
      rev: {}
     }, w.fog || {});
     w.fog.on = !w.fog.on;
     live();
     render();
     if (w.fog.on) toast("Fog on. Use the Fog tool to reveal squares");
     return;
    }
    if (k === "slotsave") {
     const cur = C.byId(w.id);
     if (!cur) return;
     const name = (s.querySelector("#msSlot").value || "").trim() || "Slot " + (slots(w.id).length + 1);
     const data = {};
     for (const f of SLOTF) if (cur[f] !== undefined) data[f] = JSON.parse(JSON.stringify(cur[f]));
     await real();
     await C.putItem({
      id: uid(),
      kind: "mapslot",
      mapId: w.id,
      title: name.slice(0, 60),
      campaignIds: [ camp() ],
      secret: true,
      data: data,
      created: Date.now(),
      createdBy: C.state.me || null
     });
     toast("Saved “" + name + "”");
     render();
     return;
    }
    if (k === "slotload") {
     const x = C.byId(b.dataset.id);
     if (!x || !x.data) return;
     if (b.dataset.armed !== "1") {
      b.dataset.armed = "1";
      b.textContent = "Replace map?";
      return;
     }
     const d = JSON.parse(JSON.stringify(x.data));
     edit(mm => {
      for (const f of SLOTF) delete mm[f];
      Object.assign(mm, d);
     }, true);
     Object.assign(w, JSON.parse(JSON.stringify(d)));
     toast("Loaded “" + x.title + "”");
     M.sel = null;
     setTimeout(() => {
      render();
      M.touched = false;
      fit();
     }, 60);
     return;
    }
    if (k === "slotdel") {
     const x = C.byId(b.dataset.id);
     if (!x) return;
     if (b.dataset.armed !== "1") {
      b.dataset.armed = "1";
      b.textContent = "?";
      return;
     }
     await C.delItem(x);
     render();
     return;
    }
    if (k === "bgup") {
     pickImage(id => {
      w.bg = {
       id: id,
       x: 0,
       y: 0,
       scale: 1,
       rot: 0,
       opacity: 1
      };
      live();
      render();
      setTimeout(() => bgFit(), 400);
     });
     return;
    }
    if (k === "bgfit") {
     bgFit();
     return;
    }
    if (k === "bgdel") {
     w.bg = null;
     live();
     render();
     return;
    }
    if (k === "del") {
     if (b.dataset.armed !== "1") {
      b.dataset.armed = "1";
      b.textContent = "Tap again to delete";
      return;
     }
     const cur = C.byId(w.id);
     sheetClose();
     if (cur) {
      await real();
      await C.delItem(C.byId(w.id) || cur);
     }
     M.mapId = null;
     draw();
     return;
    }
    if (k === "save" && !isNew) {
     const t = w.title.trim() || C.byId(w.id) && C.byId(w.id).title || "Map";
     edit(mm => {
      mm.title = t;
      Object.assign(mm, {
       cols: w.cols,
       rows: w.rows,
       ft: w.ft,
       live: w.live,
       needApproval: w.needApproval,
       showGrid: w.showGrid,
       bg: w.bg ? Object.assign({}, w.bg) : null
      });
     }, true);
     sheetClose();
     return;
    }
    if (k === "save") {
     if (!w.title.trim()) w.title = "Map " + (maps().length + (isNew ? 1 : 0));
     await real();
     w.updated = Date.now();
     w.updatedBy = C.state.me || null;
     if (!w.createdBy) w.createdBy = C.state.me || null;
     await C.putItem(JSON.parse(JSON.stringify(w)));
     M.mapId = w.id;
     sheetClose();
     draw();
     if (isNew) {
      M.fitted[w.id] = 1;
      setTimeout(fit, 30);
     }
     return;
    }
   });
   s.addEventListener("input", ev => {
    const r = ev.target;
    if (r.id === "msTitle") {
     w.title = r.value;
     return;
    }
    if (!r.dataset.mr || !w.bg) return;
    const k = r.dataset.mr;
    w.bg[k] = +r.value;
    const lab = r.nextElementSibling;
    if (lab) lab.textContent = k === "rot" ? r.value + "°" : k === "scale" || k === "opacity" ? Math.round(r.value * 100) + "%" : r.value;
    live();
   });
  };
  const bgFit = () => {
   if (!w.bg) return;
   const im = root.querySelector("#mBg img");
   const W = w.cols * CELL, H = w.rows * CELL;
   if (im && im.naturalWidth) {
    const s = Math.max(W / im.naturalWidth, H / im.naturalHeight);
    w.bg.scale = +s.toFixed(3);
    w.bg.x = Math.round((W - im.naturalWidth) / 2);
    w.bg.y = Math.round((H - im.naturalHeight) / 2);
    w.bg.rot = 0;
    live();
    render();
   }
  };
  const live = () => {
   if (isNew) return;
   const cur = C.byId(w.id);
   if (!cur) return;
   edit(mm => {
    Object.assign(mm, {
     cols: w.cols,
     rows: w.rows,
     ft: w.ft,
     live: w.live,
     needApproval: w.needApproval,
     showGrid: w.showGrid,
     bg: w.bg ? Object.assign({}, w.bg) : null
    });
    mm.fog = Object.assign({
     rev: {}
    }, mm.fog || {}, {
     on: !!(w.fog && w.fog.on)
    });
   });
  };
  render();
 }
 const TY = {
  humanoid: {
   c: "#6b4a26",
   i: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-8 8-8s8 3 8 8"/>'
  },
  beast: {
   c: "#7a5a2e",
   i: '<ellipse cx="12" cy="16" rx="5" ry="4"/><circle cx="5.5" cy="10" r="2"/><circle cx="9.5" cy="6" r="2"/><circle cx="14.5" cy="6" r="2"/><circle cx="18.5" cy="10" r="2"/>'
  },
  undead: {
   c: "#5c6470",
   i: '<path d="M5 11a7 7 0 1 1 14 0v4l-2 1v3H7v-3l-2-1z"/><circle cx="9" cy="11" r="1.8" fill="currentColor"/><circle cx="15" cy="11" r="1.8" fill="currentColor"/><path d="M10 19v-2M14 19v-2"/>'
  },
  dragon: {
   c: "#9c2f2a",
   i: '<path d="M3 20c2-6 5-9 9-10L8 4l6 3 3-3v6c2 2 4 5 4 10-3-3-6-4-9-4s-6 1-9 4z"/>'
  },
  fiend: {
   c: "#7a1f2b",
   i: '<path d="M5 3c0 4 2 6 4 7M19 3c0 4-2 6-4 7"/><circle cx="12" cy="14" r="6"/><path d="M9.5 13.5h.01M14.5 13.5h.01M10 17h4"/>'
  },
  monstrosity: {
   c: "#5b4a8a",
   i: '<path d="M5 4c2 6 2 11 0 16M11 3c2 7 2 11 0 18M17 4c2 6 2 11 0 16"/>'
  },
  ooze: {
   c: "#4f8a1a",
   i: '<path d="M4 18c0-6 3-11 8-11s8 5 8 11c-2 1-3-1-4 0s-2 2-4 1-3-2-4-1-3 1-4 0z"/><circle cx="10" cy="12" r="1"/><circle cx="14.5" cy="14" r="1.4"/>'
  },
  giant: {
   c: "#8a6a3a",
   i: '<path d="M7 21v-6l-3-3 2-6h12l2 6-3 3v6"/><circle cx="12" cy="9" r="3"/>'
  },
  construct: {
   c: "#5a5f66",
   i: '<circle cx="12" cy="12" r="3.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M5 19l3-3M16 8l3-3"/>'
  },
  elemental: {
   c: "#c4571e",
   i: '<path d="M12 21c-4 0-7-3-6-7 1-3 3-4 3-8 3 2 4 4 4 6 1-1 2-2 2-4 3 3 4 6 3 9-1 2-3 4-6 4z"/>'
  },
  plant: {
   c: "#2f6a2f",
   i: '<path d="M5 19C5 10 11 5 20 4c0 9-5 15-14 15z"/><path d="M5 19 14 10"/>'
  },
  fey: {
   c: "#2f6a6a",
   i: '<path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6z"/><path d="M19 17l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>'
  },
  aberration: {
   c: "#6a2f6a",
   i: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3.5" fill="currentColor"/>'
  },
  celestial: {
   c: "#b8862b",
   i: '<ellipse cx="12" cy="5" rx="6" ry="2"/><circle cx="12" cy="13" r="4"/><path d="M6 21c1-3 3-4 6-4s5 1 6 4"/>'
  }
 };
 const SZ = {
  T: [ 1, "Tiny" ],
  S: [ 1, "Small" ],
  M: [ 1, "Medium" ],
  L: [ 2, "Large" ],
  H: [ 3, "Huge" ],
  G: [ 4, "Gargantuan" ]
 };
 const BEST = `Commoner|M|humanoid|10|4|0\nAcolyte|M|humanoid|10|9|1/4\nBandit|M|humanoid|12|11|1/8\nBandit Captain|M|humanoid|15|65|2\nCultist|M|humanoid|12|9|1/8\nCult Fanatic|M|humanoid|13|33|2\nGuard|M|humanoid|16|11|1/8\nKnight|M|humanoid|18|52|3\nMage|M|humanoid|12|40|6\nNoble|M|humanoid|15|9|1/8\nPriest|M|humanoid|13|27|2\nScout|M|humanoid|13|16|1/2\nSpy|M|humanoid|12|27|1\nThug|M|humanoid|11|32|1/2\nVeteran|M|humanoid|17|58|3\nGoblin|S|humanoid|15|7|1/4\nHobgoblin|M|humanoid|18|11|1/2\nBugbear|M|humanoid|16|27|1\nKobold|S|humanoid|12|5|1/8\nOrc|M|humanoid|13|15|1/2\nGnoll|M|humanoid|15|22|1/2\nLizardfolk|M|humanoid|15|22|1/2\nSahuagin|M|humanoid|12|22|1/2\nGiant Rat|S|beast|12|7|1/8\nSwarm of Rats|M|beast|10|24|1/4\nWolf|M|beast|13|11|1/4\nDire Wolf|L|beast|14|37|1\nBoar|M|beast|11|11|1/4\nBrown Bear|L|beast|11|34|1\nGiant Spider|L|beast|14|26|1\nCrocodile|L|beast|12|19|1/2\nGiant Octopus|L|beast|11|52|1\nReef Shark|M|beast|12|22|1/2\nGiant Eagle|L|beast|13|26|1\nSkeleton|M|undead|13|13|1/4\nZombie|M|undead|8|22|1/4\nGhoul|M|undead|12|22|1\nShadow|M|undead|12|16|1/2\nSpecter|M|undead|12|22|1\nGhost|M|undead|11|45|4\nWight|M|undead|14|45|3\nMummy|M|undead|11|58|3\nVampire Spawn|M|undead|15|82|5\nWill-o'-Wisp|T|undead|19|22|2\nOwlbear|L|monstrosity|13|59|3\nMimic|M|monstrosity|12|58|2\nHarpy|M|monstrosity|11|38|1\nBasilisk|M|monstrosity|15|52|3\nMinotaur|L|monstrosity|14|76|3\nAnkheg|L|monstrosity|14|39|2\nGelatinous Cube|L|ooze|6|84|2\nGray Ooze|M|ooze|8|22|1/2\nBlack Pudding|L|ooze|7|85|4\nOgre|L|giant|11|59|2\nTroll|L|giant|15|84|5\nHill Giant|H|giant|13|105|5\nImp|T|fiend|13|10|1\nQuasit|T|fiend|13|7|1\nHell Hound|M|fiend|15|45|3\nAnimated Armor|M|construct|18|33|1\nFlying Sword|S|construct|17|17|1/4\nRug of Smothering|L|construct|12|33|2\nGargoyle|M|elemental|15|52|2\nFire Elemental|L|elemental|13|102|5\nWater Elemental|L|elemental|14|114|5\nTwig Blight|S|plant|13|4|1/8\nShrieker|M|plant|5|13|0\nViolet Fungus|M|plant|5|18|1/4\nSprite|T|fey|15|2|1/4\nDryad|M|fey|11|22|1\nPseudodragon|T|dragon|13|7|1/4\nRed Dragon Wyrmling|M|dragon|17|75|4\nYoung Red Dragon|L|dragon|18|178|10\nGibbering Mouther|M|aberration|9|67|2\nPegasus|L|celestial|12|59|2`.split("\n").map(l => {
  const [n, sz, ty, ac, hp, cr] = l.split("|");
  return {
   name: n,
   sz: sz,
   ty: ty,
   ac: +ac,
   hp: +hp,
   cr: cr
  };
 });
 const tyIcon = (ty, cls) => TY[ty] ? `<svg class="${cls || ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${TY[ty].i}</svg>` : "";
 function tpls() {
  return C.all("tokentpl").sort((a, b) => (a.title || "").localeCompare(b.title || ""));
 }
 function nextName(m, base) {
  const toks = m.tokens || [];
  if (!toks.some(t => t.name === base || (t.name || "").startsWith(base + " "))) return base;
  let i = 2;
  while (toks.some(t => t.name === base + " " + i)) i++;
  return base + " " + i;
 }
 function fits(m, x, y, n) {
  return x >= 0 && y >= 0 && x + n <= m.cols && y + n <= m.rows;
 }
 function addTok(o, cell) {
  const m = map();
  if (!m) return;
  edit(mm => {
   mm.tokens = mm.tokens || [];
   const n = o.size || 1;
   let p = cell && fits(mm, cell.x, cell.y, n) ? cell : freeCell(mm, n);
   const t = Object.assign({
    id: uid(),
    x: p.x,
    y: p.y,
    size: n,
    hidden: !!M.addHidden
   }, o);
   t.x = p.x;
   t.y = p.y;
   if (t.type !== "pc") t.name = nextName(mm, o.name || "Token");
   mm.tokens.push(t);
   M.sel = {
    type: "tok",
    id: t.id
   };
  }, true);
  M.tool = "move";
  toast((o.name || "Token") + " added");
 }
 function fromBest(b) {
  return {
   type: "monster",
   name: b.name,
   size: SZ[b.sz][0],
   color: TY[b.ty].c,
   glyph: b.ty,
   hp: b.hp,
   maxHp: b.hp,
   ac: b.ac,
   cr: b.cr
  };
 }
 function fromTpl(t) {
  return {
   type: t.ttype || "monster",
   name: t.title,
   size: +t.size || 1,
   color: t.color || TOK_COLS[0],
   glyph: t.glyph || null,
   img: t.img || null,
   hp: +t.hp || null,
   maxHp: +t.hp || null,
   ac: +t.ac || null
  };
 }
 function drawerOpen() {
  const d = root.querySelector("#mDrawer");
  return d && !d.hidden;
 }
 function toggleDrawer(force) {
  const d = root.querySelector("#mDrawer");
  const open = force == null ? d.hidden : force;
  d.hidden = !open;
  root.classList.toggle("drawer-on", open);
  if (open) renderDrawer();
  drawTools();
 }
 function drawerSig(m) {
  return [ M.dTab, M.dq, M.dty, M.addHidden, (m.tokens || []).map(t => t.charId || "").join(","), C.all("character").filter(c => (c.campaignIds || []).includes(camp())).map(c => c.id + c.title + c.level + c.cls).join(","), tpls().map(t => t.id + t.updated).join(","), (M.lib || []).length, M.tpl ? 1 : 0 ].join("|");
 }
 function renderDrawer(force) {
  const d = root.querySelector("#mDrawer");
  if (!d || d.hidden) return;
  const m = map();
  if (!m) {
   d.innerHTML = "";
   return;
  }
  const sig = drawerSig(m);
  if (force !== true && d.dataset.sig === sig && d.firstChild && M.dTab !== "new") return;
  d.dataset.sig = sig;
  const ob = d.querySelector(".dbody"), keepScroll = ob ? ob.scrollTop : 0, keepTypes = (d.querySelector(".dtypes") || {}).scrollLeft || 0;
  const tab = M.dTab || "monsters";
  let body = "";
  const row = (key, ic, col, name, meta, extra) => `<div class="drow" data-add="${esc(key)}" role="button" tabindex="0"><span class="ddisc" style="--tc:${esc(col)}">${ic}</span><span class="dtxt"><b>${esc(name)}</b><small>${meta}</small></span>${extra || `<span class="dplus">${I.plus}</span>`}</div>`;
  if (tab === "monsters") {
   const q = (M.dq || "").toLowerCase(), f = M.dty || "";
   const list = BEST.filter(b => (!f || b.ty === f) && (!q || b.name.toLowerCase().includes(q)));
   body = `<input class="mi dsearch" id="dSearch" placeholder="Search monsters" value="${esc(M.dq || "")}" autocomplete="off"><div class="dtypes"><button class="msc${!f ? " on" : ""}" data-md="ty" data-v="">All</button>${Object.keys(TY).filter(t => BEST.some(b => b.ty === t)).map(t => `<button class="msc${f === t ? " on" : ""}" data-md="ty" data-v="${t}">${tyIcon(t)}${t[0].toUpperCase() + t.slice(1)}</button>`).join("")}</div>\n  <div class="dlist">${list.map(b => row("b:" + b.name, tyIcon(b.ty), TY[b.ty].c, b.name, `CR ${esc(b.cr)} · AC ${b.ac} · ${b.hp} HP · ${SZ[b.sz][1]}`)).join("") || `<p class="mnote">No match.</p>`}</div>`;
  }
  if (tab === "party") {
   const onMap = new Set((m.tokens || []).map(t => t.charId).filter(Boolean));
   const chars = C.all("character").filter(c => (c.campaignIds || []).includes(camp()));
   body = chars.length ? `<div class="dlist">${chars.map(c => onMap.has(c.id) ? row("x", `<b>${esc((c.title || "?").charAt(0))}</b>`, C.CLASS_COL[c.cls] || "#34466e", c.title, "On the map", `<span class="dplus done">${I.check}</span>`) : row("c:" + c.id, `<b>${esc((c.title || "?").charAt(0))}</b>`, C.CLASS_COL[c.cls] || "#34466e", c.title, `Lvl ${esc(c.level || 1)} ${esc(c.cls || "")}`)).join("")}</div>` : `<p class="mnote">No characters in this campaign yet. Players make them in the Party tab.</p>`;
  }
  if (tab === "mine") {
   const ts = tpls();
   body = `<button class="btn sm dnew" data-md="tab" data-v="new">${I.plus} Make a token</button>${ts.length ? `<div class="dlist">${ts.map(t => row("t:" + t.id, t.img ? `<img src="/_blob/${encodeURIComponent(t.img)}" alt="">` : t.glyph ? tyIcon(t.glyph) : `<b>${esc((t.title || "?").charAt(0))}</b>`, t.color || "#34466e", t.title, [ t.hp ? t.hp + " HP" : "", t.ac ? "AC " + t.ac : "", {
    1: "Medium",
    2: "Large",
    3: "Huge",
    4: "Gargantuan"
   }[+t.size || 1] ].filter(Boolean).join(" · "), `<button class="dx" data-md="edit" data-id="${esc(t.id)}" aria-label="Edit">${I.pen}</button><span class="dplus">${I.plus}</span>`)).join("")}</div>` : `<p class="mnote">Tokens you make are saved here so you can reuse them in any campaign.</p>`}`;
  }
  if (tab === "new") body = tplForm();
  d.innerHTML = `<div class="dhead"><div class="dtabs">${[ [ "monsters", "Monsters" ], [ "party", "Party" ], [ "mine", "My tokens" ] ].map(([k, l]) => `<button class="${tab === k || k === "mine" && tab === "new" ? "on" : ""}" data-md="tab" data-v="${k}">${l}</button>`).join("")}</div><button class="mx" data-md="close" aria-label="Close">${I.x}</button></div>\n <div class="dopts"><button class="msc${M.addHidden ? " on" : ""}" data-md="hid">${M.addHidden ? I.eyeoff : I.eye}${M.addHidden ? "Add hidden" : "Add visible"}</button><span>Tap to add · drag onto the map</span></div><div class="dbody">${body}</div>`;
  const nb = d.querySelector(".dbody");
  if (nb) nb.scrollTop = keepScroll;
  const nt = d.querySelector(".dtypes");
  if (nt) nt.scrollLeft = keepTypes;
  if (tab === "monsters" && M.dFocus) {
   const i = d.querySelector("#dSearch");
   i.focus();
   i.setSelectionRange(i.value.length, i.value.length);
   M.dFocus = false;
  }
 }
 function tplForm() {
  const t = M.tpl || (M.tpl = {
   id: null,
   title: "",
   ttype: "monster",
   size: 1,
   color: TOK_COLS[0],
   hp: "",
   ac: "",
   img: null,
   glyph: null
  });
  return `<input class="ttl" id="tpName" value="${esc(t.title)}" placeholder="Token name" style="font-size:22px">\n <span class="lbl">Type</span><div class="seg">${[ [ "monster", "Monster" ], [ "npc", "NPC" ], [ "ally", "Ally" ], [ "object", "Object" ] ].map(([k, l]) => `<button type="button" class="${t.ttype === k ? "on" : ""}" data-md="ttype" data-v="${k}">${l}</button>`).join("")}</div>\n <span class="lbl">Size</span><div class="seg">${[ [ 1, "Medium" ], [ 2, "Large" ], [ 3, "Huge" ], [ 4, "Garg." ] ].map(([n, l]) => `<button type="button" class="${+t.size === n ? "on" : ""}" data-md="tsize" data-v="${n}">${l}</button>`).join("")}</div>\n <div class="two"><div><label class="lbl" for="tpHp">HP</label><input class="ln" id="tpHp" type="number" inputmode="numeric" value="${esc(t.hp)}"></div><div><label class="lbl" for="tpAc">AC</label><input class="ln" id="tpAc" type="number" inputmode="numeric" value="${esc(t.ac)}"></div></div>\n <span class="lbl">Colour</span><div class="swatches">${TOK_COLS.concat(Object.values(TY).map(x => x.c)).filter((c, i, a) => a.indexOf(c) === i).slice(0, 12).map(c => `<button type="button" class="${t.color === c ? "on" : ""}" style="--sw:${c}" data-md="tcol" data-v="${c}" aria-label="Colour"></button>`).join("")}</div>\n <span class="lbl">Icon</span><div class="iconlib">${M.assets ? `<button type="button" class="ilib up" data-md="up">${I.upload}<span>Upload</span></button>` : ""}<button type="button" class="ilib${!t.img && !t.glyph ? " on" : ""}" data-md="glyph" data-v=""><b>${esc((t.title || "?").charAt(0).toUpperCase())}</b></button>${Object.keys(TY).map(k => `<button type="button" class="ilib${!t.img && t.glyph === k ? " on" : ""}" data-md="glyph" data-v="${k}" style="color:${TY[k].c}">${tyIcon(k)}</button>`).join("")}${(M.lib || []).map(a => `<button type="button" class="ilib${t.img === a.id ? " on" : ""}" data-md="img" data-v="${esc(a.id)}"><img src="/_blob/${encodeURIComponent(a.id)}" alt=""></button>`).join("")}</div>\n <div class="s-foot">${t.id ? `<button type="button" class="btn wax sm" data-md="tdel">Delete</button>` : ""}<button type="button" class="btn ghost sm" data-md="tsave">Save</button><button type="button" class="btn sm" data-md="tsaveadd">Save + add</button></div>`;
 }
 async function saveTpl() {
  const t = M.tpl;
  const d = root.querySelector("#mDrawer");
  t.title = (d.querySelector("#tpName").value || "").trim();
  t.hp = d.querySelector("#tpHp").value;
  t.ac = d.querySelector("#tpAc").value;
  if (!t.title) {
   d.querySelector("#tpName").focus();
   toast("Give it a name");
   return null;
  }
  await real();
  const o = {
   id: t.id || uid(),
   kind: "tokentpl",
   title: t.title.slice(0, 40),
   ttype: t.ttype,
   size: +t.size || 1,
   color: t.color,
   hp: parseInt(t.hp, 10) || null,
   ac: parseInt(t.ac, 10) || null,
   img: t.img || null,
   glyph: t.glyph || null,
   campaignIds: [],
   createdBy: (C.byId(t.id) || {}).createdBy || C.state.me || null,
   updated: Date.now(),
   updatedBy: C.state.me || null
  };
  const ok = await C.putItem(o);
  if (ok === false) return null;
  return o;
 }
 function stashForm() {
  const d = root.querySelector("#mDrawer");
  const t = M.tpl;
  if (!t || !d.querySelector("#tpName")) return;
  t.title = d.querySelector("#tpName").value;
  t.hp = d.querySelector("#tpHp").value;
  t.ac = d.querySelector("#tpAc").value;
 }
 function keyToTok(k) {
  if (k.startsWith("b:")) {
   const b = BEST.find(x => x.name === k.slice(2));
   return b && fromBest(b);
  }
  if (k.startsWith("t:")) {
   const t = C.byId(k.slice(2));
   return t && fromTpl(t);
  }
  if (k.startsWith("c:")) return {
   type: "pc",
   charId: k.slice(2),
   size: 1
  };
  return null;
 }
 async function drawerClick(e) {
  const b = e.target.closest("[data-md],[data-add]");
  if (!b) return;
  e.stopPropagation();
  if (b.dataset.add) {
   if (M.justDragged) return;
   const o = keyToTok(b.dataset.add);
   if (o) {
    addTok(o);
    b.animate && b.animate([ {
     transform: "scale(.96)"
    }, {
     transform: "scale(1)"
    } ], {
     duration: 200
    });
    setTimeout(renderDrawer, 80);
   }
   return;
  }
  const k = b.dataset.md, v = b.dataset.v;
  if (k === "close") {
   toggleDrawer(false);
   return;
  }
  if (k === "tab") {
   if (M.dTab === "new") stashForm();
   if (v === "new") M.tpl = null;
   M.dTab = v;
   renderDrawer();
   return;
  }
  if (k === "ty") {
   M.dty = v;
   renderDrawer();
   return;
  }
  if (k === "hid") {
   M.addHidden = !M.addHidden;
   renderDrawer();
   return;
  }
  if (k === "edit") {
   const t = C.byId(b.dataset.id);
   if (!t) return;
   M.tpl = {
    id: t.id,
    title: t.title,
    ttype: t.ttype || "monster",
    size: t.size || 1,
    color: t.color,
    hp: t.hp || "",
    ac: t.ac || "",
    img: t.img || null,
    glyph: t.glyph || null
   };
   M.dTab = "new";
   renderDrawer();
   return;
  }
  stashForm();
  const t = M.tpl;
  if (!t) return;
  if (k === "ttype") {
   t.ttype = v;
   renderDrawer();
   return;
  }
  if (k === "tsize") {
   t.size = +v;
   renderDrawer();
   return;
  }
  if (k === "tcol") {
   t.color = v;
   renderDrawer();
   return;
  }
  if (k === "glyph") {
   t.glyph = v || null;
   t.img = null;
   if (v) t.color = TY[v].c;
   renderDrawer();
   return;
  }
  if (k === "img") {
   t.img = v;
   t.glyph = null;
   renderDrawer();
   return;
  }
  if (k === "up") {
   pickImage(id => {
    t.img = id;
    t.glyph = null;
    M.lib = [ {
     id: id,
     contentType: "image/*"
    } ].concat(M.lib || []);
    renderDrawer();
   });
   return;
  }
  if (k === "tdel") {
   if (b.dataset.armed !== "1") {
    b.dataset.armed = "1";
    b.textContent = "Tap again";
    return;
   }
   const it = C.byId(t.id);
   if (it) {
    await real();
    await C.delItem(it);
   }
   M.tpl = null;
   M.dTab = "mine";
   renderDrawer();
   return;
  }
  if (k === "tsave" || k === "tsaveadd") {
   const o = await saveTpl();
   if (!o) return;
   if (k === "tsaveadd") addTok(fromTpl(o)); else toast("Saved");
   M.tpl = null;
   M.dTab = "mine";
   renderDrawer();
   return;
  }
 }
 let DG = null;
 function drawerDown(e) {
  const r = e.target.closest("[data-add]");
  if (!r || e.button > 0) return;
  DG = {
   key: r.dataset.add,
   sx: e.clientX,
   sy: e.clientY,
   row: r,
   id: e.pointerId,
   on: false
  };
 }
 function drawerMove(e) {
  if (!DG || e.pointerId !== DG.id) return;
  const dx = e.clientX - DG.sx, dy = e.clientY - DG.sy;
  if (!DG.on) {
   if (dx < -14 && Math.abs(dx) > Math.abs(dy) * 1.2) {
    DG.on = true;
    try {
     DG.row.setPointerCapture(e.pointerId);
    } catch (_) {}
    const g = document.createElement("div");
    g.className = "dghost";
    g.innerHTML = DG.row.querySelector(".ddisc").outerHTML;
    document.body.appendChild(g);
    DG.g = g;
    root.classList.add("dragging-tok");
   } else if (Math.abs(dy) > 12) {
    DG = null;
   }
   return;
  }
  e.preventDefault();
  DG.g.style.left = e.clientX + "px";
  DG.g.style.top = e.clientY + "px";
  const m = map();
  if (!m) return;
  const w = toWorld(e.clientX, e.clientY);
  const o = keyToTok(DG.key);
  const n = o && o.size || 1;
  const c = {
   x: Math.floor(w.x / CELL - (n - 1) / 2),
   y: Math.floor(w.y / CELL - (n - 1) / 2)
  };
  const over = document.elementFromPoint(e.clientX, e.clientY);
  DG.cell = over && stage.contains(over) && !over.closest(".mdrawer") && fits(m, c.x, c.y, n) ? c : null;
  M.dropPrev = DG.cell ? {
   x: c.x,
   y: c.y,
   n: n
  } : null;
  drawOv(m);
 }
 function drawerUp(e) {
  if (!DG || e.pointerId !== DG.id) return;
  const g = DG;
  DG = null;
  if (!g.on) return;
  g.g && g.g.remove();
  root.classList.remove("dragging-tok");
  M.dropPrev = null;
  M.justDragged = true;
  setTimeout(() => M.justDragged = false, 350);
  if (g.cell) {
   const o = keyToTok(g.key);
   if (o) addTok(o, g.cell);
   setTimeout(renderDrawer, 80);
  } else {
   const m = map();
   m && drawOv(m);
  }
 }
 function freeCell(m, n) {
  const r = stage.getBoundingClientRect();
  const c = cellOf(toWorld(r.left + r.width / 2, r.top + r.height / 2));
  const ok = (x, y) => x >= 0 && y >= 0 && x + n <= m.cols && y + n <= m.rows && !(m.tokens || []).some(o => x < o.x + (o.size || 1) && x + n > o.x && y < o.y + (o.size || 1) && y + n > o.y);
  for (let d = 0; d < Math.max(m.cols, m.rows); d++) for (let dy = -d; dy <= d; dy++) for (let dx = -d; dx <= d; dx++) {
   if (Math.max(Math.abs(dx), Math.abs(dy)) !== d) continue;
   if (ok(c.x + dx, c.y + dy)) return {
    x: c.x + dx,
    y: c.y + dy
   };
  }
  return {
   x: 0,
   y: 0
  };
 }
 function openBuilder(editId) {
  const list = anims();
  let cur = editId ? JSON.parse(JSON.stringify(C.byId(editId) || {})) : null;
  const fresh = base => Object.assign({
   id: uid(),
   kind: "anim",
   title: "",
   campaignIds: [ camp() ]
  }, JSON.parse(JSON.stringify(base || PRESETS.fireball)), {
   name: undefined
  });
  if (!cur) cur = fresh(PRESETS.fireball), cur.isNew = true;
  const num = (k, l, lo, hi, st) => `<label><span>${l}</span><input type="range" min="${lo}" max="${hi}" step="${st}" value="${esc(cur[k])}" data-ma="${k}"><b>${esc(cur[k])}</b></label>`;
  const render = () => {
   const s = sheetOpen(`<div class="s-top"><span class="s-kind">${I.anim} CUSTOM ANIM BUILDER</span><button class="x" data-mb="close" aria-label="Close">×</button></div>\n  ${list.length ? `<span class="lbl">Your anims</span><div class="togglechips">${list.map(a => `<button type="button" class="${cur.id === a.id ? "on" : ""}" data-mb="load" data-id="${esc(a.id)}"><i class="fxdot" style="background:linear-gradient(135deg,${esc(a.c1)},${esc(a.c2)})"></i>${esc(a.title)}</button>`).join("")}<button type="button" data-mb="new">+ New</button></div>` : ""}\n  <canvas class="bprev" id="bPrev"></canvas><div class="links" style="justify-content:center;margin-top:8px"><button type="button" class="btn sm" data-mb="play">▶ Play</button></div>\n  <input class="ttl" id="baName" value="${esc(cur.title)}" placeholder="Anim name (e.g. Eldritch Blast)" style="margin-top:12px">\n  <span class="lbl">Start from a template</span><div class="seg bcats">${FXCATS.map(([k, l]) => `<button type="button" class="${(M.bCat || "fire") === k ? "on" : ""}" data-mb="bcat" data-v="${k}">${l.split(" ")[0]}</button>`).join("")}</div><div class="togglechips" style="margin-top:8px">${Object.entries(PRESETS).filter(([, o]) => o.cat === (M.bCat || "fire")).map(([k, o]) => `<button type="button" data-mb="preset" data-v="${k}"><i class="fxdot" style="background:linear-gradient(135deg,${o.c1},${o.c2})"></i>${o.name}</button>`).join("")}</div>\n  <span class="lbl">Shape</span><div class="seg">${SHAPES.map(([k, l]) => `<button type="button" class="${cur.shape === k ? "on" : ""}" data-mb="shape" data-v="${k}">${l}</button>`).join("")}</div>\n  <span class="lbl">Colours</span><div class="links"><label class="colpick"><input type="color" value="${esc(cur.c1)}" data-mc="c1">Main</label><label class="colpick"><input type="color" value="${esc(cur.c2)}" data-mc="c2">Second</label><label class="colpick"><input class="mi sm" maxlength="2" value="${esc(cur.glyph || "")}" data-mg="1" placeholder="•">Particle symbol</label></div>\n  <div class="bgctl">${num("count", "Particles", 5, 200, 1)}${num("size", "Size", 1, 24, 1)}${num("dur", "Length (ms)", 300, 4e3, 50)}${num("speed", "Speed", 0, 12, .5)}${num("spread", "Spread (squares)", .5, 6, .5)}${num("gravity", "Gravity", -4, 4, .1)}</div>\n  <div class="togglechips" style="margin-top:8px">${[ [ "glow", "Glow" ], [ "ring", "Shockwave" ], [ "shake", "Screen shake" ], [ "flash", "Flash" ] ].map(([k, l]) => `<button type="button" class="${cur[k] ? "on" : ""}" data-mb="flag" data-v="${k}">${l}</button>`).join("")}</div>\n  <div class="s-foot"><span class="by">Use it from Effects, or set it on a door, trap or chest.</span>${!cur.isNew ? `<button type="button" class="btn wax sm" data-mb="del">Delete</button>` : ""}<button type="button" class="btn sm" data-mb="save">Save anim</button></div>`, "builder");
   const pc = s.querySelector("#bPrev");
   M.bEng = new Engine(pc, w => ({
    x: w.x,
    y: w.y
   }), () => .8);
   const play = () => {
    if (!M.bEng) return;
    const W = pc.clientWidth, H = pc.clientHeight;
    const two = TWO(cur.shape);
    const to = {
     x: two ? W * .78 : W / 2,
     y: cur.shape === "column" ? H * .85 : H / 2
    }, from = {
     x: two ? W * .18 : W / 2,
     y: H / 2
    };
    M.bEng.play(sanitizeAnim(cur), from, to);
   };
   setTimeout(play, 250);
   s.addEventListener("click", async ev => {
    const b = ev.target.closest("[data-mb]");
    if (!b) return;
    ev.stopPropagation();
    const k = b.dataset.mb;
    cur.title = s.querySelector("#baName").value;
    if (k === "close") {
     sheetClose();
     return;
    }
    if (k === "play") {
     play();
     return;
    }
    if (k === "new") {
     cur = fresh(PRESETS.arcane);
     cur.isNew = true;
     render();
     return;
    }
    if (k === "load") {
     const a = C.byId(b.dataset.id);
     if (a) {
      cur = JSON.parse(JSON.stringify(a));
      render();
     }
     return;
    }
    if (k === "preset") {
     const keep = {
      id: cur.id,
      kind: "anim",
      title: cur.title,
      campaignIds: cur.campaignIds,
      isNew: cur.isNew,
      createdBy: cur.createdBy
     };
     const pn = PRESETS[b.dataset.v].name;
     cur = Object.assign({}, JSON.parse(JSON.stringify(PRESETS[b.dataset.v])), keep);
     if (!cur.title) cur.title = pn + " (custom)";
     delete cur.name;
     delete cur.cat;
     render();
     return;
    }
    if (k === "bcat") {
     M.bCat = b.dataset.v;
     render();
     return;
    }
    if (k === "shape") {
     cur.shape = b.dataset.v;
     render();
     return;
    }
    if (k === "flag") {
     cur[b.dataset.v] = !cur[b.dataset.v];
     render();
     return;
    }
    if (k === "del") {
     if (b.dataset.armed !== "1") {
      b.dataset.armed = "1";
      b.textContent = "Tap again";
      return;
     }
     const a = C.byId(cur.id);
     if (a) {
      await real();
      await C.delItem(a);
     }
     sheetClose();
     toast("Anim deleted");
     return;
    }
    if (k === "save") {
     if (!cur.title.trim()) {
      s.querySelector("#baName").focus();
      return;
     }
     await real();
     const o = Object.assign({}, sanitizeAnim(cur), {
      id: cur.id,
      kind: "anim",
      title: cur.title.trim().slice(0, 40),
      campaignIds: cur.campaignIds || [ camp() ],
      updated: Date.now(),
      updatedBy: C.state.me || null,
      createdBy: cur.createdBy || C.state.me || null
     });
     await C.putItem(o);
     M.fxKey = o.id;
     toast("Anim saved");
     sheetClose();
     draw();
     return;
    }
   });
   s.addEventListener("input", ev => {
    const r = ev.target;
    if (r.dataset.ma) {
     cur[r.dataset.ma] = +r.value;
     r.nextElementSibling.textContent = r.value;
    }
    if (r.dataset.mc) cur[r.dataset.mc] = r.value;
    if (r.dataset.mg) cur.glyph = r.value;
   });
   s.addEventListener("change", ev => {
    if (ev.target.dataset.ma || ev.target.dataset.mc || ev.target.dataset.mg) play();
   });
  };
  render();
 }
 document.addEventListener("paste", e => {
  onPaste(e);
 });
 document.addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target && e.target.id === "mHpN" && root && root.contains(e.target)) {
   e.preventDefault();
   const b = root.querySelector('[data-m="hp"][data-c="-1"]');
   if (b) b.click();
  }
 });
 document.addEventListener("keydown", e => {
  if (!root || !root.isConnected) return;
  if (tKeys(e)) return;
  if (e.key === "Escape") {
   if (root.querySelector("#mSheet").innerHTML) {
    sheetClose();
    return;
   }
   M.sel = null;
   M.pick = null;
   M.ruler = null;
   draw();
  }
 });
 window.CodexMap = {
  select: id => {
   M.mapId = id;
   M.sel = null;
   M.pick = null;
   M.ruler = null;
   delete M.fitted[id];
   if (root && root.isConnected) {
    draw();
    M.fitted[id] = 1;
    fit();
   }
  },
  mount: mount,
  draw: () => {
   if (root && root.isConnected) draw();
  }
 };
 if (C.onMapReady) C.onMapReady();
})();