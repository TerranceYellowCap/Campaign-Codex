(function() {
 const $ = s => document.querySelector(s);
 const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
 }[c]));
 const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
 const LKEY = "campaign-codex-v1";
 const S = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
 const IC = {
  map: S('<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>'),
  overview: S('<path d="M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z"/>'),
  campaigns: S('<path d="M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z"/>'),
  story: S('<path d="M6 3h11a2 2 0 0 1 2 2v1H8M6 3a2 2 0 0 0-2 2v13a3 3 0 0 0 3 3h11a2 2 0 0 0 2-2V8H8V5a2 2 0 0 0-2-2zM11 12h6M11 16h4"/>'),
  lore: S('<rect x="3" y="5" width="11" height="15" rx="2"/><path d="M10 4.5 17 3l4 14-5 1.3"/>'),
  routes: S('<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M6 17V9a4 4 0 0 1 4-4h6M6 12c0 3 3 4 6 4h4"/><circle cx="18" cy="16" r="2"/>'),
  quests: S('<path d="M6 3h12v18l-6-4-6 4z"/><path d="M9 8h6M9 11h4"/>'),
  Character: S('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>'),
  Place: S('<path d="M3 21h18M5 21V10l3-2 3 2v11M13 21V6l3-3 3 3v15M8 14v2M16 10v2"/>'),
  Faction: S('<path d="M5 21V3M5 4h12l-3 4 3 4H5"/>'),
  Item: S('<path d="M14 4h6v6L9 21l-3-3L17 7M5 15l4 4M3 21l2-2"/>'),
  Creature: S('<path d="M4 18c2-8 6-13 8-14 2 1 6 6 8 14M8 18l1-5M16 18l-1-5M12 18v-6"/>'),
  God: S('<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>'),
  Event: S('<path d="M6 3h12M6 21h12M7 3c0 5 10 6 10 9s-10 4-10 9M17 3c0 5-10 6-10 9s10 4 10 9"/>'),
  Other: S('<path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>'),
  party: S('<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c.8-3.5 3-5.5 6-5.5s5.2 2 6 5.5M15 14.5c2.6 0 4.6 1.7 5.5 4.5"/>'),
  sword: S('<path d="M14 4h6v6L9 21l-3-3L17 7M5 15l4 4"/>'),
  quill: S('<path d="M20 4C12 4 7 9 5 19l2 1c1-3 2-5 4-6 3 0 6-3 9-10zM5 19l-1 2"/>'),
  check: S('<path d="M5 12l5 5 9-10" stroke-width="3"/>'),
  flag: S('<path d="M6 21V4h11l-2 4 2 4H6"/>'),
  x: S('<path d="M6 6l12 12M18 6 6 18"/>'),
  q: S('<path d="M9 9a3 3 0 1 1 4 2.8c-.7.3-1 1-1 1.7V15M12 18h.01"/>')
 };
 const TABS = [ [ "overview", "Campaign" ], [ "story", "Story" ], [ "map", "Map" ], [ "lore", "Lore" ], [ "quests", "Quests" ], [ "party", "Party" ] ];
 const CLASSES = [ "Barbarian", "Bard", "Cleric", "Druid", "Fighter", "Monk", "Paladin", "Ranger", "Rogue", "Sorcerer", "Warlock", "Wizard", "Artificer" ];
 const CLASS_COL = {
  Barbarian: "#9c2f2a",
  Bard: "#8a3d6e",
  Cleric: "#b8862b",
  Druid: "#4f6b2a",
  Fighter: "#6b4a26",
  Monk: "#2f6a6a",
  Paladin: "#a2741f",
  Ranger: "#2f5a43",
  Rogue: "#3c3c3c",
  Sorcerer: "#b0442a",
  Warlock: "#4a2f6e",
  Wizard: "#34466e",
  Artificer: "#7a5a3a"
 };
 const STATS = [ [ "str", "STR" ], [ "dex", "DEX" ], [ "con", "CON" ], [ "int", "INT" ], [ "wis", "WIS" ], [ "cha", "CHA" ] ];
 const JTYPES = [ [ "notes", "Session notes", "#34466e" ], [ "theory", "Theory", "#5b4a8a" ], [ "npc", "NPC met", "#2f5a43" ], [ "clue", "Clue", "#a2741f" ], [ "loot", "Loot", "#9c2f2a" ], [ "lore", "Lore", "#6b4a8a" ] ];
 const mod = s => {
  const m = Math.floor(((+s || 10) - 10) / 2);
  return (m >= 0 ? "+" : "") + m;
 };
 const hpCol = (hp, max) => {
  const r = max ? hp / max : 0;
  return r > .5 ? "#2f5a43" : r > .25 ? "#a2741f" : "#9c2f2a";
 };
 const LORE_CATS = [ "Character", "Place", "Faction", "Item", "Creature", "God", "Event", "Other" ];
 const LC = {
  Character: "#5b4a8a",
  Place: "#2f5a43",
  Faction: "#9c2f2a",
  Item: "#a2741f",
  Creature: "#4f6b2a",
  God: "#b8862b",
  Event: "#36507a",
  Other: "#6b5a48"
 };
 const QSTAT = [ [ "open", "Not started", "#36507a" ], [ "active", "In progress", "#a2741f" ], [ "done", "Complete", "#2f5a43" ], [ "failed", "Failed", "#9c2f2a" ] ];
 const RSTAT = [ [ "planned", "Possible", "#a2741f" ], [ "taken", "Happened", "#2f5a43" ], [ "abandoned", "Didn't happen", "#8a7a65" ] ];
 const CAMP_COLS = [ "#2f5a43", "#7a2a26", "#34466e", "#5b3f6e", "#6b4a26", "#3c3c3c" ];
 const ACTS = [ "Prologue", "Act I", "Act II", "Act III", "Act IV", "Act V", "Epilogue" ];
 const KC = {
  campaign: "#b8862b",
  story: "#9c2f2a",
  lore: "#5b4a8a",
  route: "#2f5a43",
  quest: "#a2741f",
  character: "#34466e",
  journal: "#6b4a26"
 };
 const KIND_LABEL = {
  campaign: "Campaign",
  story: "Chapter",
  lore: "Lore card",
  route: "Route",
  quest: "Side quest",
  character: "Character",
  journal: "Journal entry"
 };
 const KIND_ICON = {
  campaign: IC.campaigns,
  story: IC.story,
  lore: IC.lore,
  route: IC.routes,
  quest: IC.quests,
  character: IC.party,
  journal: IC.quill
 };
 const roman = n => {
  const m = [ [ 10, "X" ], [ 9, "IX" ], [ 5, "V" ], [ 4, "IV" ], [ 1, "I" ] ];
  let r = "";
  n = Math.max(1, Math.min(39, n | 0));
  for (const [v, s] of m) while (n >= v) {
   r += s;
   n -= v;
  }
  return r;
 };
 const d20 = $("#d20");
 function roll() {
  d20.classList.remove("roll");
  void d20.offsetWidth;
  d20.classList.add("roll");
  const n = 1 + Math.floor(Math.random() * 20);
  setTimeout(() => {
   $("#rollout").textContent = n;
   d20.querySelector("text").textContent = n;
   toast(n === 20 ? "Natural 20" : n === 1 ? "Natural 1" : "Rolled " + n);
  }, 500);
 }
 const openDice = () => {
  if (window.CodexDice) window.CodexDice.open(); else roll();
 };
 d20.addEventListener("click", openDice);
 d20.addEventListener("keydown", e => {
  if (e.key === "Enter" || e.key === " ") {
   e.preventDefault();
   openDice();
  }
 });
 const state = {
  pub: {},
  sec: {},
  players: {},
  role: (() => {
   try {
    return localStorage.getItem(LKEY + "-role");
   } catch (e) {
    return null;
   }
  })(),
  codeQ: "",
  mode: "loading",
  tab: "overview",
  filter: "all",
  loreCat: "All",
  ptab: "chars",
  q: {},
  example: false,
  flipped: new Set,
  me: null,
  isDM: true,
  canWrite: true
 };
 state.isDM = state.role === "dm";
 let db = null, user = null, pubCol = null, privCol = null, plCol = null;
 const names = {};
 function exampleItems() {
  const c = "ex-camp";
  return [ {
   id: c,
   kind: "campaign",
   title: "The Drowned Crown",
   setting: "Saltmarsh coast",
   level: "Levels 1–6",
   color: "#34466e",
   desc: "The old king's crown was lost when the capital flooded. Now cultists, pirates and a sea hag all want it back."
  }, {
   id: "ex-s1",
   kind: "story",
   title: "Fog over Gullhaven",
   act: "Act I",
   order: 1,
   body: "Party arrives at the fishing town. Bells ring from under the water at night. The harbourmaster hires them to find a missing boat.",
   links: [ "ex-l3", "ex-q1" ],
   campaignIds: [ c ]
  }, {
   id: "ex-s2",
   kind: "story",
   title: "The Bell Beneath",
   act: "Act I",
   order: 2,
   body: "They find the wreck and a drowned bell tower. A merrow guards a half-melted crown fragment.",
   links: [ "ex-l1" ],
   campaignIds: [ c ]
  }, {
   id: "ex-s3",
   kind: "story",
   title: "Tide of Masks",
   act: "Act II",
   order: 3,
   body: "The Brine Choir reveals itself at the masquerade. Someone the party trusts is wearing a mask.",
   links: [ "ex-l2", "ex-r2" ],
   secret: true,
   campaignIds: [ c ]
  }, {
   id: "ex-l1",
   kind: "lore",
   title: "Mother Kelpwhistle",
   category: "Character",
   rank: 4,
   summary: "A sea hag who trades in memories.",
   details: "Lives in a lighthouse that only appears at low tide. Will give a crown fragment for one cherished memory from each player.",
   traits: [ "Alignment: Neutral Evil", "Wants: the crown, for herself", "Weakness: can't cross salt-free ground" ],
   tags: "hag, villain?",
   campaignIds: [ c ]
  }, {
   id: "ex-l2",
   kind: "lore",
   title: "The Brine Choir",
   category: "Faction",
   rank: 3,
   summary: "A cult that sings to drown cities.",
   details: "Members have gills cut behind their ears. They believe the crown will sink the whole coast into a 'new temple'.",
   traits: [ "Leader: the Cantor (unknown)", "Symbol: a bell with a fish tail" ],
   tags: "cult",
   campaignIds: [ c ]
  }, {
   id: "ex-l3",
   kind: "lore",
   title: "Gullhaven",
   category: "Place",
   rank: 2,
   summary: "Foggy fishing town on stilts.",
   details: "Everyone hears the bells, nobody talks about them.",
   traits: [ "Population: ~600", "Taverns: The Salted Eel, Gull & Gaff" ],
   tags: "town",
   campaignIds: [ c ]
  }, {
   id: "ex-l4",
   kind: "lore",
   title: "The Crown of Tides",
   category: "Item",
   rank: 5,
   summary: "Whoever wears it commands the sea.",
   details: "Broke into three fragments in the flood.",
   traits: [ "Legendary", "Requires attunement" ],
   tags: "artifact",
   campaignIds: [ c ]
  }, {
   id: "ex-r1",
   kind: "route",
   title: "Chase the crown",
   chapterId: "ex-s2",
   parentId: "",
   condition: "",
   status: "taken",
   body: "Party commits to finding all three fragments.",
   campaignIds: [ c ]
  }, {
   id: "ex-r2",
   kind: "route",
   chapterId: "ex-s2",
   title: "Side with the Brine Choir",
   parentId: "ex-r1",
   condition: "If they hand the cult the first fragment",
   status: "planned",
   body: "Dark route. Gullhaven floods at the end of Act II.",
   secret: true,
   campaignIds: [ c ]
  }, {
   id: "ex-r3",
   kind: "route",
   chapterId: "ex-s2",
   title: "Make a deal with the hag",
   parentId: "ex-r1",
   condition: "If they trade memories with Mother Kelpwhistle",
   status: "planned",
   body: "Each player loses a memory.",
   campaignIds: [ c ]
  }, {
   id: "ex-r4",
   kind: "route",
   chapterId: "ex-s2",
   title: "Betray the cult from inside",
   parentId: "ex-r2",
   condition: "If someone joins and then flips",
   status: "planned",
   body: "",
   campaignIds: [ c ]
  }, {
   id: "ex-q1",
   kind: "quest",
   title: "Eels in the Cellar",
   giver: "Marla, barkeep of the Salted Eel",
   reward: "25 gp + free rooms",
   status: "done",
   level: "1",
   body: "Giant eels got into the flooded cellar.",
   steps: [ {
    id: "a",
    text: "Talk to Marla",
    done: true,
    parent: ""
   }, {
    id: "b",
    text: "Clear the cellar",
    done: true,
    parent: ""
   } ],
   campaignIds: [ c ]
  }, {
   id: "ex-q2",
   kind: "quest",
   title: "The Lighthouse Keeper's Letter",
   giver: "Old Pell",
   reward: "Driftglass amulet",
   status: "active",
   level: "2",
   body: "Deliver a letter to the lighthouse. Nobody has lived there for 30 years.",
   steps: [ {
    id: "a",
    text: "Get the letter from Old Pell",
    done: true,
    parent: ""
   }, {
    id: "b",
    text: "Reach the lighthouse at low tide",
    done: false,
    parent: ""
   }, {
    id: "c",
    text: "Give the letter to the hag",
    done: false,
    parent: "b",
    choice: "If they trust her"
   }, {
    id: "d",
    text: "Read the letter first",
    done: false,
    parent: "b",
    choice: "If they're nosy"
   }, {
    id: "e",
    text: "Discover Pell's secret",
    done: false,
    parent: "d"
   } ],
   campaignIds: [ c ]
  }, {
   id: "ex-q3",
   kind: "quest",
   title: "Who Stole the Net?",
   giver: "The fisher kids",
   reward: "A secret about the mayor",
   status: "open",
   level: "1",
   body: "",
   steps: [],
   campaignIds: [ c ]
  }, {
   id: "ex-c1",
   kind: "character",
   title: "Brindle Ashfoot",
   race: "Halfling",
   cls: "Rogue",
   level: 3,
   hp: 9,
   maxHp: 21,
   ac: 15,
   speed: "25 ft",
   stats: {
    str: 8,
    dex: 17,
    con: 12,
    int: 13,
    wis: 10,
    cha: 14
   },
   slots: [],
   gear: "Shortsword, shortbow, thieves' tools, stolen harbour key",
   notes: "Owes Marla 10 gp. Afraid of deep water.",
   campaignIds: [ c ]
  }, {
   id: "ex-c2",
   kind: "character",
   title: "Sera Vale",
   race: "Human",
   cls: "Cleric",
   level: 3,
   hp: 24,
   maxHp: 24,
   ac: 18,
   speed: "30 ft",
   stats: {
    str: 14,
    dex: 10,
    con: 14,
    int: 10,
    wis: 16,
    cha: 12
   },
   slots: [ {
    max: 4,
    used: 1
   }, {
    max: 2,
    used: 0
   } ],
   gear: "Mace, shield, holy symbol of the Tide Mother",
   notes: "Tempest domain.",
   campaignIds: [ c ]
  }, {
   id: "ex-j1",
   kind: "journal",
   title: "Session 1: Fog and bells",
   jtype: "notes",
   body: "Got to Gullhaven. The bells ring at midnight from UNDER the water. Marla paid us to clear eels. Brindle nearly drowned lol.",
   campaignIds: [ c ],
   created: Date.now() - 864e5 * 3
  }, {
   id: "ex-j2",
   kind: "journal",
   title: "Old Pell is hiding something",
   jtype: "theory",
   body: "He knew about the lighthouse before we said anything. Also he has gill scars?? Cult member??",
   campaignIds: [ c ],
   created: Date.now() - 864e5
  }, {
   id: "ex-map",
   kind: "map",
   title: "Salted Eel cellar",
   campaignIds: [ c ],
   cols: 16,
   rows: 11,
   ft: 5,
   showGrid: true,
   needApproval: true,
   live: true,
   bg: null,
   created: 1,
   tokens: [ {
    id: "t1",
    type: "pc",
    charId: "ex-c1",
    x: 3,
    y: 5,
    size: 1
   }, {
    id: "t2",
    type: "pc",
    charId: "ex-c2",
    x: 3,
    y: 6,
    size: 1
   }, {
    id: "t3",
    type: "monster",
    name: "Giant Eel",
    x: 10,
    y: 4,
    size: 2,
    color: "#2f5a43",
    hp: 22,
    maxHp: 22
   }, {
    id: "t4",
    type: "monster",
    name: "Eel",
    x: 12,
    y: 8,
    size: 1,
    color: "#2f6a6a",
    hp: 6,
    maxHp: 9,
    hidden: true
   } ],
   elements: [ {
    id: "e1",
    type: "door",
    x: 1,
    y: 5
   }, {
    id: "e2",
    type: "trap",
    x: 7,
    y: 5,
    hidden: true,
    anim: "poison"
   }, {
    id: "e3",
    type: "chest",
    x: 14,
    y: 1,
    gold: 40
   }, {
    id: "e4",
    type: "torch",
    x: 6,
    y: 1
   }, {
    id: "e5",
    type: "torch",
    x: 6,
    y: 9
   }, {
    id: "e6",
    type: "note",
    x: 13,
    y: 9,
    label: "Flooded drain"
   } ],
   aoe: [ {
    id: "a1",
    shape: "circle",
    cx: 11,
    cy: 5,
    r: 10,
    color: "#5fb3a6"
   } ]
  }, {
   id: "ini-ex-camp",
   kind: "initiative",
   title: "Initiative",
   campaignIds: [ c ],
   round: 2,
   turn: 1,
   entries: [ {
    id: "i1",
    name: "Brindle Ashfoot",
    init: 19,
    hp: 9,
    maxHp: 21,
    charId: "ex-c1"
   }, {
    id: "i2",
    name: "Merrow",
    init: 15,
    hp: 22,
    maxHp: 45,
    mon: true
   }, {
    id: "i3",
    name: "Sera Vale",
    init: 11,
    hp: 24,
    maxHp: 24,
    charId: "ex-c2"
   }, {
    id: "i4",
    name: "Brine cultist",
    init: 8,
    hp: 0,
    maxHp: 9,
    mon: true
   } ]
  } ];
 }
 function exampleOn() {
  return state.example && (state.role === "dm" || !!state.preview);
 }
 function source() {
  return exampleOn() ? Object.fromEntries(exampleItems().map(i => [ i.id, i ])) : Object.assign({}, state.pub, state.sec);
 }
 const meOr = v => (v || null) === (state.me || null);
 const mine = i => !i.createdBy || i.createdBy === state.me;
 function dmCampIds() {
  return new Set(Object.values(source()).filter(i => i.kind === "campaign" && (mine(i) || (i.dms || []).includes(state.me))).map(i => i.id));
 }
 function joinedIds() {
  const j = new Set(Object.values(source()).filter(i => i.kind === "campaign" && state.me && (i.players || []).includes(state.me)).map(i => i.id));
  if (state.preview) j.add(state.preview);
  return j;
 }
 const hits = (i, set) => (i.campaignIds || []).some(c => set.has(c));
 function all(kind) {
  const xs = Object.values(source()).filter(i => i.kind === kind);
  if (state.role === "dm") {
   const ids = dmCampIds();
   return xs.filter(i => kind === "campaign" ? ids.has(i.id) : mine(i) || hits(i, ids));
  }
  const j = joinedIds();
  if (kind === "campaign") return xs.filter(i => j.has(i.id));
  if (kind === "route") return [];
  if (kind === "character" || kind === "journal") return xs.filter(i => !i.secret && (meOr(i.createdBy) || hits(i, j)));
  return xs.filter(i => !i.secret && hits(i, j));
 }
 function byId(id) {
  return source()[id];
 }
 function canEditItem(i) {
  if (!state.canWrite || !i) return false;
  if (state.role === "dm") return true;
  if (i.kind === "character" || i.kind === "journal") return meOr(i.createdBy);
  return i.kind === "initiative";
 }
 function canCreate(kind) {
  return state.canWrite && (state.role === "dm" || kind === "character" || kind === "journal");
 }
 function setSync() {
  const s = $("#sync");
  if (state.mode === "cloud") {
   s.textContent = (stranded().length ? "● " : "") + "Synced · live";
   s.className = "sync ok" + (stranded().length ? " warn" : "");
  } else if (state.mode === "local") {
   s.textContent = "This device only";
   s.className = "sync";
  } else {
   s.textContent = "Loading…";
   s.className = "sync";
  }
  const r = $("#role");
  if (state.preview) {
   r.hidden = false;
   r.innerHTML = "Previewing ×";
   r.className = "role player";
  } else if (state.role) {
   r.hidden = false;
   r.innerHTML = (state.role === "dm" ? "Dungeon Master" : "Player") + " ⇄";
   r.className = "role" + (state.role === "dm" ? "" : " player");
  } else r.hidden = true;
  document.body.classList.toggle("ro", !state.canWrite);
  undoBtn();
 }
 function loadLocal() {
  try {
   const raw = localStorage.getItem(LKEY);
   const o = raw ? JSON.parse(raw) : {};
   state.pub = {};
   state.sec = {};
   for (const i of Object.values(o)) (i.secret ? state.sec : state.pub)[i.id] = i;
  } catch (e) {
   state.pub = {};
   state.sec = {};
  }
 }
 function saveLocal() {
  try {
   localStorage.setItem(LKEY, JSON.stringify(Object.assign({}, state.pub, state.sec)));
  } catch (e) {}
 }
 const UNDO = {
  u: [],
  r: [],
  busy: false
 };
 function cloneI(i) {
  return i ? JSON.parse(JSON.stringify(i)) : null;
 }
 function recordUndo(id, before, label) {
  if (UNDO.busy || state.example || !id) return;
  const last = UNDO.u[UNDO.u.length - 1];
  const now = Date.now();
  if (last && last.id === id && now - last.t < 1500) {
   last.t = now;
   return;
  }
  UNDO.u.push({
   id: id,
   before: cloneI(before),
   t: now,
   label: label || ""
  });
  if (UNDO.u.length > 60) UNDO.u.shift();
  UNDO.r.length = 0;
  undoBtn();
 }
 function undoBtn() {
  const b = $("#undoBtn");
  if (b) {
   b.hidden = !state.canWrite;
   b.disabled = !UNDO.u.length;
  }
  const r = $("#redoBtn");
  if (r) {
   r.hidden = !state.canWrite || !UNDO.r.length;
  }
 }
 async function undoStep(redo) {
  const from = redo ? UNDO.r : UNDO.u, to = redo ? UNDO.u : UNDO.r;
  const e = from.pop();
  if (!e) {
   toast(redo ? "Nothing to redo" : "Nothing to undo");
   undoBtn();
   return;
  }
  const cur = cloneI(byId(e.id));
  to.push({
   id: e.id,
   before: cur,
   t: 0
  });
  UNDO.busy = true;
  try {
   if (e.before) {
    e.before.updated = Date.now();
    await putItem(e.before, {
     noUndo: true
    });
   } else if (cur) await delItem(cur, {
    noUndo: true
   });
  } finally {
   UNDO.busy = false;
  }
  const what = (e.before || cur || {}).kind;
  toast((redo ? "Redone" : "Undone") + (what ? " · " + ({
   map: "map",
   character: "character",
   initiative: "initiative",
   quest: "quest",
   chapter: "story",
   lore: "lore"
  }[what] || what) : ""));
  render.keep = true;
  render();
  if (window.CodexMap) window.CodexMap.draw();
  if (window.CodexSheet) window.CodexSheet.sync();
  undoBtn();
 }
 document.addEventListener("keydown", e => {
  if (!(e.ctrlKey || e.metaKey)) return;
  const k = e.key.toLowerCase();
  if (k !== "z" && k !== "y") return;
  const t = e.target;
  if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
  if (!state.canWrite) return;
  e.preventDefault();
  undoStep(k === "y" || k === "z" && e.shiftKey);
 });
 async function putItem(it, opt) {
  if (it.kind !== "bin" && (state.pub["bin-" + it.id] || state.sec["bin-" + it.id])) await delItem(state.pub["bin-" + it.id] || state.sec["bin-" + it.id], {
   noUndo: true
  });
  if (!(opt && opt.noUndo)) recordUndo(it.id, byId(it.id));
  const wasSec = !!state.sec[it.id], wasPub = !!state.pub[it.id];
  if (it.secret) {
   state.sec[it.id] = it;
   delete state.pub[it.id];
  } else {
   state.pub[it.id] = it;
   delete state.sec[it.id];
  }
  if (state.mode === "cloud") {
   try {
    if (it.secret) {
     if (!privCol) throw new Error("no private list");
     await privCol.doc(it.id).set(it);
     if (wasPub) await pubCol.doc(it.id).delete();
    } else {
     await pubCol.doc(it.id).set(it);
     if (wasSec && privCol) await privCol.doc(it.id).delete();
    }
    return true;
   } catch (e) {
    toast("Couldn't save. You might not have edit access");
    return false;
   }
  } else {
   saveLocal();
   return true;
  }
 }
 const BIN_K = [ "campaign", "story", "route", "lore", "quest", "character", "journal", "map", "monster", "event", "island", "anim" ];
 const BIN_L = {
  campaign: [ "Campaign", "📚" ],
  story: [ "Chapter", "📖" ],
  route: [ "Route", "⑂" ],
  lore: [ "Lore card", "📜" ],
  quest: [ "Quest", "❗" ],
  character: [ "Character", "🧝" ],
  journal: [ "Journal entry", "✍️" ],
  map: [ "Map", "🗺️" ],
  monster: [ "Monster", "👹" ],
  event: [ "Event", "✨" ],
  island: [ "Island", "🏝️" ],
  anim: [ "Animation", "🎞️" ]
 };
 const BIN_MS = 30 * 864e5;
 async function binPut(it, extra) {
  const b = Object.assign({
   id: "bin-" + it.id,
   kind: "bin",
   secret: !!it.secret,
   title: it.title || "Untitled",
   binKind: it.kind,
   item: JSON.parse(JSON.stringify(it)),
   deletedAt: Date.now(),
   createdBy: state.me || null,
   campaignIds: it.kind === "campaign" ? [] : (it.campaignIds || []).slice()
  }, extra || {});
  await putItem(b, {
   noUndo: true
  });
 }
 function binList() {
  const dm = state.role === "dm", ids = dm ? dmCampIds() : null;
  return Object.values(source()).filter(i => i.kind === "bin" && i.item && (mine(i) || dm && hits(i, ids))).sort((a, b) => b.deletedAt - a.deletedAt);
 }
 async function delItem(it, opt) {
  if (!(opt && (opt.noUndo || opt.noBin)) && BIN_K.includes(it.kind)) await binPut(it, opt && opt.binExtra);
  if (!(opt && opt.noUndo)) recordUndo(it.id, byId(it.id));
  const sec = !!state.sec[it.id];
  delete state.pub[it.id];
  delete state.sec[it.id];
  if (state.mode === "cloud") {
   try {
    await (sec ? privCol : pubCol).doc(it.id).delete();
   } catch (e) {
    toast("Couldn't delete");
   }
  } else saveLocal();
 }
 function noEx() {
  try {
   return localStorage.getItem(LKEY + "-noex") === "1";
  } catch (e) {
   return false;
  }
 }
 function setNoEx() {
  try {
   localStorage.setItem(LKEY + "-noex", "1");
  } catch (e) {}
 }
 function calcExample() {
  const real = Object.values(Object.assign({}, state.pub, state.sec)).some(i => i.kind === "campaign" && mine(i));
  state.example = !real && !noEx();
 }
 function afterLoad() {
  calcExample();
  setSync();
  render();
  if (state.mode === "cloud" && strandedCamps()) setTimeout(() => toast("Some campaigns are only on this device. Tap Synced to move them"), 1200);
 }
 function goLocal() {
  if (state.mode !== "loading") return;
  state.mode = "local";
  loadLocal();
  afterLoad();
 }
 function genCode() {
  const A = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let c = "";
  for (let i = 0; i < 8; i++) {
   c += A[Math.floor(Math.random() * A.length)];
   if (i === 3) c += "-";
  }
  return c;
 }
 let makingCode = false;
 async function ensureCode() {
  if (!plCol || !state.me || state.players[state.me] || makingCode) return;
  makingCode = true;
  try {
   await plCol.doc(state.me).set({
    code: genCode(),
    created: Date.now()
   });
  } catch (e) {}
  makingCode = false;
 }
 async function initCloud() {
  const timer = setTimeout(goLocal, 1e4);
  const fail = () => {
   clearTimeout(timer);
   goLocal();
  };
  try {
   if (!window.claude || !window.claude.use) return fail();
   [db, user] = await Promise.all([ window.claude.use("db"), window.claude.use("user") ]);
   if (!db) return fail();
   let admin = false;
   if (user) {
    try {
     state.me = await user.id();
    } catch (e) {}
    try {
     admin = !!await user.canEdit();
    } catch (e) {}
    try {
     const w = await user.can("data.write");
     state.canWrite = w !== false;
    } catch (e) {}
   }
   pubCol = db.collection("items");
   if (state.me) {
    privCol = db.collection("data/users/" + state.me + "/lists/secrets");
    plCol = db.collection("players");
   }
   let gotPub = false, gotPriv = !privCol;
   const ready = () => {
    if (state.mode === "loading" && gotPub && gotPriv) {
     clearTimeout(timer);
     state.mode = "cloud";
     afterLoad();
    } else if (state.mode === "cloud") {
     if (state.example) calcExample();
     liveRender();
    }
   };
   const take = snap => {
    const o = {};
    snap.docs.forEach(d => {
     o[d.id] = Object.assign(JSON.parse(JSON.stringify(d.data())), {
      id: d.id
     });
    });
    return o;
   };
   pubCol.onSnapshot(snap => {
    if (!gotPub && snap.metadata && snap.metadata.fromCache && !snap.docs.length) return;
    state.pub = take(snap);
    gotPub = true;
    ready();
   }, () => {
    if (!gotPub) fail();
   });
   if (privCol) privCol.onSnapshot(snap => {
    if (!gotPriv && snap.metadata && snap.metadata.fromCache && !snap.docs.length) return;
    state.sec = take(snap);
    gotPriv = true;
    ready();
   }, () => {
    gotPriv = true;
    state.sec = {};
    ready();
   });
   if (plCol) plCol.onSnapshot(snap => {
    state.players = take(snap);
    if (!(snap.metadata && snap.metadata.fromCache)) ensureCode();
    if (state.mode === "cloud") liveRender();
   }, () => {});
   if (admin) {
    try {
     db.collection("secrets").onSnapshot(async snap => {
      for (const d of snap.docs) {
       const it = Object.assign({}, d.data(), {
        id: d.id,
        secret: true
       });
       if (!it.createdBy) it.createdBy = state.me;
       try {
        await privCol.doc(d.id).set(it);
        await db.collection("secrets").doc(d.id).delete();
       } catch (e) {}
      }
     }, () => {});
    } catch (e) {}
   }
  } catch (e) {
   fail();
  }
 }
 function liveRender() {
  render.keep = true;
  render();
  if (window.CodexSheet) window.CodexSheet.sync();
  if (sheet && !sheet.dirty) {
   const fresh = byId(sheet.w.id);
   if (fresh && fresh.updated !== sheet.w.updated) {
    sheet.w = JSON.parse(JSON.stringify(fresh));
    drawSheet();
   }
  }
 }
 async function resolveNames(ids) {
  ids = [ ...new Set(ids.filter(id => id && !(id in names))) ];
  if (!ids.length || !user || !user.profiles) return;
  ids.forEach(id => names[id] = "");
  try {
   const ps = await user.profiles(ids);
   let changed = false;
   for (const id of ids) {
    const n = ps && ps[id] && ps[id].name || "";
    if (n) {
     names[id] = n;
     changed = true;
    }
   }
   if (changed) {
    render.keep = true;
    render();
    document.querySelectorAll(".s-foot [data-who]").forEach(el => {
     el.textContent = whoLine(byId(el.dataset.who));
    });
   }
  } catch (e) {}
 }
 const nm = id => id === state.me ? "you" : names[id] || (state.players[id] && state.players[id].code ? "player " + state.players[id].code : "someone");
 const pname = id => id === state.me ? "You" : names[id] || "Player " + ((state.players[id] || {}).code || "");
 function whoLine(i) {
  if (!i || !i.createdBy) return "";
  let s = "Added by " + nm(i.createdBy);
  if (i.updatedBy && i.updatedBy !== i.createdBy) s += " · last edit by " + nm(i.updatedBy);
  return s;
 }
 function inFilter(i) {
  return state.filter === "all" || (i.campaignIds || []).includes(state.filter);
 }
 function matchQ(i, tab) {
  const q = (state.q[tab] || "").toLowerCase().trim();
  return !q || JSON.stringify(i).toLowerCase().includes(q);
 }
 function toast(m) {
  document.querySelectorAll(".toast").forEach(t => t.remove());
  const t = document.createElement("div");
  t.className = "toast";
  t.textContent = m;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 1900);
 }
 const secretSeal = i => i.secret ? `<span class="seal" title="DM only">DM</span>` : "";
 function kindChip(i) {
  const ic = i.kind === "lore" ? IC[i.category] || IC.Other : KIND_ICON[i.kind];
  return `<button class="chip" data-open="${esc(i.id)}" style="color:${i.kind === "lore" ? LC[i.category] || LC.Other : KC[i.kind]}">${ic}<span style="color:var(--ink)">${esc(i.title)}</span></button>`;
 }
 function storyShut() {
  if (state.role === "dm") return false;
  const c = byId(curCamp());
  return !!(c && !c.storyOpen);
 }
 function tabs() {
  return storyShut() ? TABS.filter(t => t[0] !== "story") : TABS;
 }
 function renderTabs() {
  $("#tabs").innerHTML = tabs().map(([id, l]) => `<button role="tab" id="tab-${id}" aria-selected="${id === state.tab}" data-tab="${id}">${IC[id]}${id === "map" && state.role !== "dm" ? "Game" : l}</button>`).join("");
 }
 const curCamp = () => state.filter !== "all" ? state.filter : null;
 function renderFilter() {
  if (!state.role) {
   $("#crumb").innerHTML = "";
   return;
  }
  const c = curCamp() && byId(curCamp());
  $("#crumb").innerHTML = c ? `<button class="crumb-back" data-act="back" aria-label="Back to all campaigns">← Shelf</button><span class="crumb-t"><i style="background:${esc(c.color || CAMP_COLS[0])}"></i>${esc(c.title)}</span>` : `<span class="crumb-t">${state.role === "dm" ? "Campaigns" : "Your campaigns"}</span>`;
 }
 function banner() {
  if (state.preview) return `<div class="banner preview"><span><b>Player preview.</b> This is what players in this campaign see. Routes and DM-only items are hidden.</span><button class="btn sm" data-act="endPreview">Exit preview</button></div>`;
  return exampleOn() ? `<div class="banner"><span><b>Example campaign.</b> Keep it or start blank.</span><button class="btn sm edit-only" data-act="keepEx">Keep example</button><button class="btn ghost sm" data-act="blank">Start blank</button></div>` : "";
 }
 function head(title, sub, kind, btn) {
  return `<div class="ph"><h2>${title}</h2>${kind && canCreate(kind) ? `<button class="btn" data-new="${kind}">+ ${btn}</button>` : ""}</div>${sub ? `<p class="sub">${sub}</p>` : `<div style="height:8px"></div>`}`;
 }
 function search(tab, ph) {
  return `<input class="search" id="search-${tab}" type="search" placeholder="${ph}" value="${esc(state.q[tab] || "")}">`;
 }
 function render() {
  if (state.filter !== "all" && !all("campaign").find(c => c.id === state.filter)) state.filter = "all";
  const inCamp = state.filter !== "all";
  if (inCamp && !tabs().find(t => t[0] === state.tab)) state.tab = "overview";
  document.querySelector(".app").classList.toggle("home", !inCamp);
  renderTabs();
  renderFilter();
  const m = $("#main"), st = m.scrollTop;
  if (inCamp && state.tab === "map" && window.CodexMap) {
   const bn = banner();
   const host = $("#mapHost");
   if (render.keep && host && host.firstElementChild && m.dataset.mapCamp === state.filter && m.dataset.bn === bn) {
    render.keep = false;
    window.CodexMap.draw();
    return;
   }
   m.dataset.mapCamp = state.filter;
   m.dataset.bn = bn;
  } else {
   delete m.dataset.mapCamp;
  }
  const fn = !inCamp ? viewCampaigns : {
   overview: () => viewCampDetail(byId(state.filter)),
   story: viewStory,
   map: () => `<div id="mapHost" class="maphost">${window.CodexMap ? "" : `<div class="empty">Loading map…</div>`}</div>`,
   lore: viewLore,
   quests: viewQuests,
   party: viewParty
  }[state.tab];
  const vk = state.filter + "|" + state.tab, same = render.vk === vk;
  render.vk = vk;
  const calm = same || render.keep;
  m.classList.toggle("calm", calm);
  m.innerHTML = `<div class="page" role="tabpanel" aria-labelledby="tab-${state.tab}"${calm ? ' style="animation:none"' : ""}>${banner()}${fn()}</div>`;
  if (calm) m.scrollTop = st;
  render.keep = false;
  const isMap = inCamp && state.tab === "map";
  m.classList.toggle("mapmode", isMap);
  if (isMap && window.CodexMap) window.CodexMap.mount($("#mapHost"));
  resolveNames([ ...Object.values(source()).flatMap(i => [ i.createdBy, i.updatedBy, ...i.players || [] ]), ...Object.keys(state.players) ]);
 }
 function counts(cid) {
  const n = k => all(k).filter(i => (i.campaignIds || []).includes(cid)).length;
  return {
   story: n("story"),
   lore: n("lore"),
   route: n("route"),
   quest: n("quest")
  };
 }
 function tomes(cs, addBtn) {
  return `<div class="shelf">` + cs.map((c, i) => {
   const n = counts(c.id);
   return `<button class="tome pop" style="--i:${i};--c:${esc(c.color || CAMP_COLS[0])}" data-camp="${esc(c.id)}"><div class="in">${c.secret ? secretSeal(c) : ""}<h3>${esc(c.title)}</h3>${c.level ? `<small>${esc(c.level)}</small>` : ""}<div class="cnt">${(c.players || []).length} players · ${n.quest} quests</div></div></button>`;
  }).join("") + (addBtn ? `<button class="tome add pop" style="--i:${cs.length}" data-new="campaign"><div class="in"><span style="font-size:34px">+</span><span style="font-family:var(--display)">New campaign</span></div></button>` : "") + `</div>`;
 }
 async function backupCamp(cid) {
  const c = byId(cid);
  if (!c) return;
  const items = Object.values(source()).filter(i => i.kind !== "mapmove" && (i.id === cid || (i.campaignIds || []).includes(cid))).map(i => JSON.parse(JSON.stringify(i)));
  const data = JSON.stringify({
   format: "campaign-codex-backup",
   version: 1,
   exported: (new Date).toISOString(),
   campaign: cid,
   items: items
  }, null, 1);
  const name = ((c.title || "campaign").replace(/[^\w\- ]+/g, "").trim() || "campaign") + " backup.json";
  if (window.CodexSheet && window.CodexSheet.saveFile) await window.CodexSheet.saveFile(name, data); else {
   const a = document.createElement("a");
   a.href = URL.createObjectURL(new Blob([ data ], {
    type: "application/json"
   }));
   a.download = name;
   document.body.appendChild(a);
   a.click();
   a.remove();
  }
 }
 function restoreCamp() {
  const f = document.createElement("input");
  f.type = "file";
  f.accept = ".json,application/json";
  f.onchange = async () => {
   const file = f.files && f.files[0];
   if (!file) return;
   let o;
   try {
    o = JSON.parse(await file.text());
   } catch (e) {
    toast("That file isn't a backup");
    return;
   }
   if (!o || o.format !== "campaign-codex-backup" || !Array.isArray(o.items)) {
    toast(o && o.format === "campaign-codex-character" ? "That's a character file. Import it from a character sheet" : "That file isn't a Campaign Codex backup");
    return;
   }
   if (o.all) {
    $("#sheetRoot").innerHTML = "";
    await restoreAll(o);
    return;
   }
   const old = o.campaign, items = o.items.filter(i => i && typeof i === "object" && typeof i.id === "string" && typeof i.kind === "string").slice(0, 3e3);
   if (!items.some(i => i.id === old && i.kind === "campaign")) {
    toast("Backup is missing its campaign");
    return;
   }
   if (state.example) await exitExample(false);
   const map = {};
   for (const i of items) map[i.id] = i.id === old ? uid() : i.id === "ini-" + old ? null : uid();
   const nc = map[old];
   map["ini-" + old] = "ini-" + nc;
   const fix = JSON.parse(JSON.stringify(items), (k, v) => typeof v === "string" && Object.prototype.hasOwnProperty.call(map, v) ? map[v] : v);
   toast("Importing " + fix.length + " things…");
   let n = 0;
   for (const i of fix) {
    if (i.id === nc) {
     i.title = (i.title || "Campaign") + " (restored)";
     i.createdBy = state.me || null;
    }
    if (!i.createdBy) i.createdBy = state.me || null;
    i.updated = Date.now();
    if (await putItem(i, {
     noUndo: true
    }) !== false) n++;
   }
   UNDO.u.length = 0;
   UNDO.r.length = 0;
   undoBtn();
   toast("Restored " + n + " things");
   render();
  };
  f.click();
 }
 function localStash() {
  try {
   const o = JSON.parse(localStorage.getItem(LKEY) || "{}");
   return Object.values(o).filter(i => i && typeof i.id === "string" && typeof i.kind === "string" && i.kind !== "mapmove");
  } catch (e) {
   return [];
  }
 }
 function stranded() {
  if (state.mode !== "cloud") return [];
  let moved = {};
  try {
   moved = JSON.parse(localStorage.getItem(LKEY + "-moved") || "{}");
  } catch (e) {}
  const cur = source();
  return localStash().filter(i => {
   const c = cur[i.id];
   if (c && (c.updated || 0) >= (i.updated || 0)) return false;
   return moved[i.id] !== (i.updated || 0);
  });
 }
 function strandedCamps() {
  const S = stranded();
  return S.filter(i => i.kind === "campaign").length;
 }
 async function moveLocal() {
  const S = stranded();
  if (!S.length) {
   toast("Nothing left to move");
   return;
  }
  if (state.example) await exitExample(true);
  toast("Moving " + S.length + " things…");
  let n = 0, moved = {};
  try {
   moved = JSON.parse(localStorage.getItem(LKEY + "-moved") || "{}");
  } catch (e) {}
  for (const i of S) {
   const c = JSON.parse(JSON.stringify(i));
   if (!c.createdBy) c.createdBy = state.me || null;
   if (await putItem(c, {
    noUndo: true
   }) !== false) {
    n++;
    moved[i.id] = i.updated || 0;
   }
  }
  try {
   localStorage.setItem(LKEY + "-moved", JSON.stringify(moved));
  } catch (e) {}
  UNDO.u.length = 0;
  UNDO.r.length = 0;
  undoBtn();
  toast("Moved " + n + " things to your account");
  setSync();
  render();
  openSync();
 }
 async function backupAll() {
  const items = Object.values(Object.assign({}, state.pub, state.sec)).filter(i => i.kind !== "mapmove").map(i => JSON.parse(JSON.stringify(i)));
  if (!items.length) {
   toast("Nothing to back up yet");
   return;
  }
  const data = JSON.stringify({
   format: "campaign-codex-backup",
   version: 2,
   all: true,
   exported: (new Date).toISOString(),
   items: items
  }, null, 1);
  const d = new Date, name = "Campaign Codex backup " + d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0") + ".json";
  if (window.CodexSheet && window.CodexSheet.saveFile) await window.CodexSheet.saveFile(name, data); else {
   const a = document.createElement("a");
   a.href = URL.createObjectURL(new Blob([ data ], {
    type: "application/json"
   }));
   a.download = name;
   document.body.appendChild(a);
   a.click();
   a.remove();
  }
 }
 async function restoreAll(o) {
  const items = o.items.filter(i => i && typeof i === "object" && typeof i.id === "string" && typeof i.kind === "string").slice(0, 5e3);
  if (state.example) await exitExample(true);
  const cur = source();
  const todo = items.filter(i => {
   const c = cur[i.id];
   return !c || (c.updated || 0) < (i.updated || 0);
  });
  if (!todo.length) {
   toast("You're already up to date");
   return;
  }
  toast("Importing " + todo.length + " things…");
  let n = 0;
  for (const i of todo) {
   if (!i.createdBy) i.createdBy = state.me || null;
   if (await putItem(i, {
    noUndo: true
   }) !== false) n++;
  }
  UNDO.u.length = 0;
  UNDO.r.length = 0;
  undoBtn();
  toast("Imported " + n + " things");
  render();
 }
 function openActs() {
  if (sheet) return;
  bundle = null;
  const c = byId(curCamp());
  if (!c) return;
  const L = actList(c), F = actFlat(c);
  const used = id => all("story").filter(x => (x.campaignIds || []).includes(c.id) && (x.act === id || L.some(a => a.p === id && a.id === x.act))).length;
  const row = a => {
   const sib = L.filter(x => (x.p || "") === (a.p || ""));
   const k = sib.indexOf(a);
   return `<div class="actrow${a.p ? " sub" : ""}">${a.p ? `<span class="actind">↳</span>` : ""}<input class="ln" data-actname="${esc(a.id)}" value="${esc(a.n)}" maxlength="40" aria-label="Act name"><span class="actn">${used(a.id)}</span><button type="button" class="minib" data-actmv="${esc(a.id)}" data-d="-1" ${k === 0 ? "disabled" : ""} aria-label="Move up">↑</button><button type="button" class="minib" data-actmv="${esc(a.id)}" data-d="1" ${k === sib.length - 1 ? "disabled" : ""} aria-label="Move down">↓</button>${a.p ? "" : `<button type="button" class="minib" data-actsub="${esc(a.id)}" title="Add a sub-tab">＋ sub</button>`}<button type="button" class="minib actrm" data-actrm="${esc(a.id)}" aria-label="Delete">×</button></div>`;
  };
  $("#sheetRoot").innerHTML = `<div class="sheet-bg" id="sheetBg"><div class="sheet" role="dialog" aria-modal="true" aria-label="Acts" style="--kc:var(--wax)"><div class="s-top"><span class="s-kind">ACTS · ${esc(c.title)}</span><button type="button" class="x" data-act="closeT" aria-label="Close">×</button></div>\n <p class="sub" style="margin:0 0 12px">These are the tabs on your Story page. Name them anything ("Town 1 route"), give any act sub-tabs, and the number shows how many chapters are in each.</p>\n <div class="actlist">${F.map(row).join("")}</div>\n <div class="actnew"><input id="f-newact" class="ln" placeholder="${esc(nextActName(F.map(a => a.n)))}" maxlength="40" autocomplete="off"><button type="button" class="btn sm" data-act="actAddTop">Add act</button></div>\n <div class="links" style="margin-top:14px"><button type="button" class="btn ghost sm" data-act="actReset">Reset to Prologue, Act I–V, Epilogue</button></div></div></div>`;
 }
 async function actsChange(fn) {
  const c = byId(curCamp());
  if (!c || !state.canWrite) return;
  const L = JSON.parse(JSON.stringify(actList(c)));
  const r = fn(L, c);
  if (r === false) return;
  await saveActs(c, L);
  render.keep = true;
  render();
  const y = ($(".sheet") || {}).scrollTop || 0;
  openActs();
  const sh = $(".sheet");
  if (sh) sh.scrollTop = y;
 }
 function binAgo(t) {
  const m = Math.max(1, Math.round((Date.now() - t) / 6e4));
  if (m < 60) return m + " min ago";
  const h = Math.round(m / 60);
  if (h < 24) return h + " hour" + (h > 1 ? "s" : "") + " ago";
  const d = Math.round(h / 24);
  return d + " day" + (d > 1 ? "s" : "") + " ago";
 }
 async function openBin() {
  if (sheet) return;
  bundle = null;
  for (const b of Object.values(source())) if (b.kind === "bin" && mine(b) && Date.now() - b.deletedAt > BIN_MS) await delItem(b, {
   noUndo: true
  });
  const xs = binList();
  const rows = xs.map(b => {
   const L = BIN_L[b.binKind] || [ "Item", "📦" ], left = Math.max(1, Math.ceil((BIN_MS - (Date.now() - b.deletedAt)) / 864e5));
   return `<div class="synccard binrow"><div class="binmeta"><b>${L[1]} ${esc(b.title || "Untitled")}</b><small>${L[0]} · deleted ${binAgo(b.deletedAt)} · ${left} day${left > 1 ? "s" : ""} left</small></div><div class="links"><button type="button" class="btn sm" data-act="binRestore" data-id="${esc(b.id)}">Restore</button><button type="button" class="btn ghost sm" data-act="binPurge" data-id="${esc(b.id)}">Delete forever</button></div></div>`;
  }).join("");
  $("#sheetRoot").innerHTML = `<div class="sheet-bg" id="sheetBg"><div class="sheet" role="dialog" aria-modal="true" aria-label="Recently deleted" style="--kc:var(--wax)"><div class="s-top"><span class="s-kind">RECENTLY DELETED</span><button type="button" class="x" data-act="closeT" aria-label="Close">×</button></div><div class="syncbody"><p class="sub" style="margin:0 0 12px">Deleted things stay here for 30 days. Restore puts them back where they were.</p>${rows || `<div class="synccard"><b>Nothing here</b><p>Anything you delete shows up here so you can bring it back.</p></div>`}</div></div></div>`;
 }
 async function binRestore(id) {
  const b = source()[id];
  if (!b || !b.item) return;
  const it = JSON.parse(JSON.stringify(b.item));
  it.updated = Date.now();
  await putItem(it, {
   noUndo: true
  });
  for (const cid of b.relinked || []) {
   const o = source()[cid];
   if (o && !(o.campaignIds || []).includes(it.id)) await putItem(Object.assign({}, o, {
    campaignIds: (o.campaignIds || []).concat(it.id)
   }), {
    noUndo: true
   });
  }
  for (const kid of b.kids || []) {
   const o = source()[kid];
   if (o && (o.parentId || "") === (it.parentId || "")) await putItem(Object.assign({}, o, {
    parentId: it.id
   }), {
    noUndo: true
   });
  }
  for (const sid of b.linkedFrom || []) {
   const o = source()[sid];
   if (o && !(o.links || []).includes(it.id)) await putItem(Object.assign({}, o, {
    links: (o.links || []).concat(it.id)
   }), {
    noUndo: true
   });
  }
  render.keep = true;
  render();
  toast("Restored " + (it.title || "item"));
 }
 function openSync() {
  if (sheet) return;
  bundle = null;
  const cloud = state.mode === "cloud", S = stranded(), nc = S.filter(i => i.kind === "campaign").length;
  const stat = cloud ? `<div class="synccard ok"><b>✓ Synced to your account</b><p>Everything you change saves straight away. Open this same page on your phone, tablet or PC, signed in to the same account, and it's all there. Changes show up live on the other device, no refresh needed.</p></div>` : `<div class="synccard"><b>Only saved on this device</b><p>This happens when the page is opened from a downloaded copy (like the zip) or it couldn't connect. Open Campaign Codex from your account to sync. If you're already there, try reconnecting.</p><button class="btn sm" data-act="syncRetry">Reconnect</button></div>`;
  const strand = cloud && S.length ? `<div class="synccard warn"><b>Found stuff only saved on this device</b><p>${S.length} thing${S.length > 1 ? "s" : ""}${nc ? ` (${nc} campaign${nc > 1 ? "s" : ""})` : ""} from when this device was offline or on the zip. Move ${S.length > 1 ? "them" : "it"} into your account so every device sees ${S.length > 1 ? "them" : "it"}. If both have the same item, the newest edit wins.</p><button class="btn sm" data-act="syncMove">Move to my account</button></div>` : "";
  $("#sheetRoot").innerHTML = `<div class="sheet-bg" id="sheetBg"><div class="sheet" role="dialog" aria-modal="true" aria-label="Sync" style="--kc:var(--gold)"><div class="s-top"><span class="s-kind">SYNC & BACKUP</span><button type="button" class="x" data-act="closeT" aria-label="Close">×</button></div><div class="syncbody">${stat}${strand}\n <div class="synccard"><b>Backup file</b><p>Save everything (all campaigns, maps, characters, DM notes) to one file, or load one back in. It merges: newer edits win and nothing gets deleted.</p><div class="links"><button class="btn sm" data-act="syncBackup">Back up everything</button><button class="btn ghost sm" data-act="restore">Load a backup</button></div></div>\n <div class="synccard"><b>Recently deleted</b><p>Deleted something by mistake? It stays here for 30 days.</p><div class="links"><button class="btn ghost sm" data-act="binOpen">Open Recently deleted</button></div></div></div></div></div>`;
 }
 function codeCard() {
  const p = state.players[state.me];
  const code = p && p.code;
  return `<div class="codecard pop"><div><span class="lbl" style="margin:0 0 6px;color:#b9a687">YOUR PLAYERCODE</span>${code ? `<div class="codetiles">${code.split("").map((ch, i) => ch === "-" ? `<i class="dash">–</i>` : `<b style="--i:${i}">${esc(ch)}</b>`).join("")}</div>` : `<div class="codetiles"><span style="color:#b9a687;font-style:italic">${state.mode === "cloud" ? "Loading…" : "Codes only work on the shared page"}</span></div>`}<p>Your DM uses this to add you to a campaign.</p></div>${code ? `<button class="btn" data-copy="${esc(code)}">Copy</button>` : ""}</div>`;
 }
 function viewCampaigns() {
  const cs = all("campaign").filter(i => matchQ(i, "campaigns"));
  if (state.role === "player") {
   let h = head("Campaigns", "");
   h += codeCard();
   if (!cs.length) return h + `<div class="empty" style="margin-top:16px">You're not in any campaigns yet. Give your DM your PlayerCode to get added.</div>`;
   return h + `<div style="height:16px"></div>` + tomes(cs, false);
  }
  return head("Campaigns", "") + tomes(cs, canCreate("campaign")) + (canCreate("campaign") ? `<div class="links" style="margin-top:16px;justify-content:center"><button class="btn ghost sm" data-act="restore">Import a backup</button>${binList().length ? `<button class="btn ghost sm" data-act="binOpen">🗑 Recently deleted (${binList().length})</button>` : ""}</div>` : "");
 }
 function roster(c, dm) {
  const ps = c.players || [];
  if (!ps.length) return `<div class="empty">${dm ? "No players yet." : "No one else here yet."}</div>`;
  return `<div class="roster">${ps.map((id, i) => {
   const chars = Object.values(source()).filter(x => x.kind === "character" && x.createdBy === id && (x.campaignIds || []).includes(c.id));
   return `<div class="pcard pop" style="--i:${i}"><div class="medal sm" style="--cc:${CLASS_COL[(chars[0] || {}).cls] || "#34466e"}">${esc(pname(id).replace(/^Player /, "").charAt(0).toUpperCase() || "?")}</div><div class="t"><b>${esc(pname(id))}</b><small>${chars.length ? esc(chars.map(x => x.title).join(", ")) : "No character yet"} · ${esc((state.players[id] || {}).code || "")}</small></div>${dm && state.canWrite ? `<button class="mini-x" data-kick="${esc(id)}" aria-label="Remove player">×</button>` : ""}</div>`;
  }).join("")}</div>`;
 }
 function codeResults(c) {
  const q = state.codeQ.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (q.length < 3) return `<p class="sub" style="margin:8px 0 0"></p>`;
  const hitsP = Object.entries(state.players).filter(([id, p]) => p.code && p.code.replace("-", "").includes(q)).slice(0, 6);
  if (!hitsP.length) return `<p class="sub" style="margin:8px 0 0">No player with that code.</p>`;
  return hitsP.map(([id, p], i) => {
   const inIt = (c.players || []).includes(id);
   return `<div class="pcard found pop" style="--i:${i}"><div class="medal sm">${esc(pname(id).replace(/^Player /, "").charAt(0).toUpperCase())}</div><div class="t"><b>${esc(pname(id))}</b><small>${esc(p.code)}</small></div>${inIt ? `<span class="chip">✓ Already in</span>` : `<button class="btn sm" data-addp="${esc(id)}">${id === state.me ? "Add yourself" : "Add to campaign"}</button>`}</div>`;
  }).join("");
 }
 function viewCampDetail(c) {
  const dm = state.role === "dm";
  const g = k => all(k).filter(i => (i.campaignIds || []).includes(c.id));
  const chaps = g("story").sort(storySort), lore = g("lore"), qs = g("quest"), rs = g("route");
  const wb = 'style="color:#f6eedb;border-color:#f6eedb"';
  let h = `<div class="chead pop" style="--c:${esc(c.color || CAMP_COLS[0])}"><h2>${esc(c.title)} ${secretSeal(c)}</h2><div class="links">${c.setting ? `<span class="chip">${esc(c.setting)}</span>` : ""}${c.level ? `<span class="chip">${esc(c.level)}</span>` : ""}${!dm && c.createdBy ? `<span class="chip">DM: ${esc(pname(c.createdBy))}</span>` : ""}</div>${c.desc ? `<p>${rich(c.desc)}</p>` : ""}\n <div class="links" style="margin-top:14px">${dm ? `<button class="btn sm edit-only" data-act="bundle">Bundle stuff in</button><button class="btn ghost sm" ${wb} data-open="${esc(c.id)}">Edit</button><button class="btn ghost sm" ${wb} data-act="preview">Preview as player</button><button class="btn ghost sm" ${wb} data-act="backup">Back up</button>` : ""}${!dm && !state.preview ? `<button class="btn ghost sm" ${wb} data-act="leave">Leave</button>` : ""}</div></div>`;
  if (window.CodexEvents) h += window.CodexEvents.section(c);
  const chars = all("character").filter(x => (x.campaignIds || []).includes(c.id));
  const tiles = [ ...storyShut() ? [] : [ [ "story", "Story", chaps.length, dm && rs.length ? `chapters · ${rs.length} route${rs.length > 1 ? "s" : ""}` : "chapters", "#9c2f2a" ] ], [ "lore", "Lore", lore.length, "cards", "#5b4a8a" ], [ "quests", "Quests", qs.length, "quests", "#a2741f" ], [ "party", "Party", chars.length, "characters", "#34466e" ] ];
  h += `<div class="jump">${tiles.map(([tab, l, n, u, col], i) => `<button class="jt pop" style="--i:${i};--jc:${col}" data-tab="${tab}">${IC[tab]}<b>${n}</b><span>${l}</span><small>${n === 1 ? u.replace(/s$/, "") : u}</small></button>`).join("")}</div>`;
  const live = qs.filter(q => q.status === "active" || q.status === "open").sort((a, b) => (a.status === "active" ? 0 : 1) - (b.status === "active" ? 0 : 1));
  h += `<div class="sec"><h3>Quests on the go (${live.length})</h3><button class="btn ghost sm" data-tab="quests">Quest board →</button></div>` + (live.length ? `<div class="board mini"><div class="qrow">${live.slice(0, 6).map((x, i) => {
   const p = prog(x);
   return `<div class="note pop ${x.status}" style="--i:${i};--r:${(i % 3 - 1) * 1.2}deg" data-open="${esc(x.id)}" tabindex="0"><h3>${esc(x.title)} ${secretSeal(x)}</h3>${x.giver ? `<div class="giver">from ${esc(x.giver)}</div>` : ""}${p.total ? `<div class="prog"><i style="width:${Math.round(p.done / p.total * 100)}%"></i></div><div class="pmeta"><span>${p.done}/${p.total} steps</span><span>${x.status === "active" ? "In progress" : "Not started"}</span></div>` : ""}${x.reward ? `<div class="reward">Reward: ${esc(x.reward)}</div>` : ""}</div>`;
  }).join("")}</div></div>` : `<div class="empty">${dm ? "No active quests." : "No quests yet."}</div>`);
  if (!dm) {
   const mineC = chars.filter(x => x.createdBy === state.me);
   h += `<div class="sec"><h3>Your character</h3></div>` + (mineC.length ? `<div class="chars">${mineC.map(charCard).join("")}</div>` : `<div class="empty">You haven't made a character for this campaign yet.<div style="margin-top:10px"><button class="btn" data-new="character">+ Make my character</button></div></div>`);
  }
  h += `<div class="sec"><h3>${dm ? "Players" : "The party"} (${(c.players || []).length})</h3></div>` + roster(c, dm);
  if (dm && state.canWrite) h += `<div class="codesearch"><label class="lbl" for="codeq" style="margin-top:0">ADD A PLAYER BY PLAYERCODE</label><input id="codeq" class="search" style="margin:0" placeholder="e.g. KQ7M-2XHD" autocomplete="off" autocapitalize="characters" value="${esc(state.codeQ)}"><div id="codeRes">${codeResults(c)}</div></div>`;
  return h;
 }
 function actCamp(ids) {
  const c = (ids || []).map(byId).find(x => x && x.kind === "campaign");
  return c || byId(curCamp());
 }
 function actList(c) {
  if (c && Array.isArray(c.acts) && c.acts.length) return c.acts.map(a => typeof a === "string" ? {
   id: a,
   n: a,
   p: ""
  } : a);
  return ACTS.map(a => ({
   id: a,
   n: a,
   p: ""
  }));
 }
 function actTop(L) {
  return L.filter(a => !a.p || !L.some(x => x.id === a.p));
 }
 function actFlat(c) {
  const L = actList(c), out = [];
  for (const t of actTop(L)) {
   out.push(t);
   for (const x of L) if (x.p === t.id) out.push(x);
  }
  return out;
 }
 function actName(c, id, short) {
  const L = actList(c), a = L.find(x => x.id === id);
  if (!a) return id || "Unsorted";
  const p = a.p && L.find(x => x.id === a.p);
  return p && !short ? p.n + " · " + a.n : a.n;
 }
 function actsOf(c) {
  return actFlat(c).map(a => a.n);
 }
 function actTabSel(c) {
  if (!c) return {
   cur: "all",
   sub: "all"
  };
  const L = actList(c);
  let cur = (state.actTab || {})[c.id] || "all";
  if (cur !== "all" && !actTop(L).some(a => a.id === cur)) cur = "all";
  let sub = (state.subTab || {})[c.id] || "all";
  if (sub !== "all" && !L.some(a => a.id === sub && a.p === cur)) sub = "all";
  return {
   cur: cur,
   sub: sub
  };
 }
 function defAct(c) {
  if (c && state.filter !== "all") {
   const {cur: cur, sub: sub} = actTabSel(c);
   if (sub !== "all") return sub;
   if (cur !== "all") return cur;
  }
  const F = actFlat(c);
  return (F.find(a => a.id === "Act I") || F[0] || {
   id: "Act I"
  }).id;
 }
 const ROMAN = n => {
  let r = "";
  for (const [v, l] of [ [ 10, "X" ], [ 9, "IX" ], [ 5, "V" ], [ 4, "IV" ], [ 1, "I" ] ]) while (n >= v) {
   r += l;
   n -= v;
  }
  return r;
 };
 function nextActName(list) {
  let n = 0;
  for (const a of list) {
   const m = /^Act ([IVX]+)$/.exec(a);
   if (m) {
    let v = 0;
    const R = {
     I: 1,
     V: 5,
     X: 10
    };
    const t = m[1];
    for (let i = 0; i < t.length; i++) {
     const x = R[t[i]], y = R[t[i + 1]] || 0;
     v += x < y ? -x : x;
    }
    n = Math.max(n, v);
   }
  }
  return "Act " + ROMAN(n + 1);
 }
 async function saveActs(c, acts) {
  if (acts && acts.length === 0) acts = null;
  if (!c) return;
  if (state.example) await exitExample(false);
  c = byId(c.id) || c;
  await putItem(Object.assign({}, c, {
   acts: acts,
   updated: Date.now()
  }));
 }
 const storySort = (a, b) => {
  const F = actFlat(actCamp(a.campaignIds)).map(x => x.id);
  const G = actFlat(actCamp(b.campaignIds)).map(x => x.id);
  const ia = F.indexOf(a.act), ib = G.indexOf(b.act);
  return ia - ib || (+a.order || 0) - (+b.order || 0);
 };
 function routeTree(xs, roots) {
  const ids = new Set(xs.map(x => x.id));
  let n = 0;
  const kids = p => xs.filter(x => x.parentId === p && ids.has(p));
  const node = r => {
   const st = RSTAT.find(s => s[0] === r.status) || RSTAT[0];
   const ch = kids(r.id);
   return `<div class="node"><div class="wp pop ${esc(r.status)}" style="--i:${n++}" data-open="${esc(r.id)}" tabindex="0"><div class="pin ${esc(r.status)}">${r.status === "taken" ? IC.check : r.status === "abandoned" ? IC.x : IC.q}</div><div class="t">${r.condition ? `<div class="cond">${esc(r.condition)}</div>` : ""}<h3>${esc(r.title)} ${secretSeal(r)}</h3>${r.body ? `<p>${rich(r.body)}</p>` : ""}<div class="links row"><span class="chip">${st[1]}</span>${canCreate("route") ? `<button class="btn ghost sm" data-branch="${esc(r.id)}">⑂ Branch</button>` : ""}</div></div></div>${ch.length ? `<div class="kids">${ch.map(node).join("")}</div>` : ""}</div>`;
  };
  return `<div class="tree">${roots.map(node).join("")}</div>`;
 }
 function routeGroups(rs, roots) {
  const IS = window.CodexIslands;
  if (!IS) return routeTree(rs, roots);
  return IS.group("route", roots).map(g => {
   if (!g.isl) return routeTree(rs, g.items);
   const f = IS.isFolded(g.isl.id);
   const n = g.items.reduce((a, r) => a + 1 + rs.filter(x => isDesc(x.id, r.id)).length, 0);
   return `<div class="rgrp${f ? " fold" : ""}" style="--ic:${IS.col(g.isl.color)}"><button class="rgh" data-islt="${esc(g.isl.id)}" aria-expanded="${!f}"><span class="rgc">▾</span><i></i><b>${esc(g.isl.title)}</b><small>${n} route${n > 1 ? "s" : ""}</small></button>${f ? "" : routeTree(rs, g.items)}</div>`;
  }).join("");
 }
 const COLK = "campaign-codex-collapsed";
 let colSet = new Set;
 try {
  colSet = new Set(JSON.parse(localStorage.getItem(COLK) || "[]"));
 } catch (e) {}
 function colSave() {
  try {
   localStorage.setItem(COLK, JSON.stringify([ ...colSet ]));
  } catch (e) {}
 }
 function viewStory() {
  if (storyShut()) return `<div class="empty">The DM is keeping the story under wraps for now.</div>`;
  const xsAll = all("story").filter(inFilter).filter(i => matchQ(i, "story")).sort(storySort);
  const dm = state.role === "dm";
  const AC = state.filter !== "all" ? byId(curCamp()) : null;
  const AL = actList(AC);
  const {cur: cur, sub: sub} = actTabSel(AC);
  let xs = xsAll;
  if (AC && cur !== "all") {
   const ok = sub !== "all" ? new Set([ sub ]) : new Set([ cur, ...AL.filter(a => a.p === cur).map(a => a.id) ]);
   xs = xsAll.filter(x => ok.has(x.act));
  }
  let tabs = "";
  if (AC) {
   const cnt = id => xsAll.filter(x => x.act === id || AL.some(a => a.p === id && a.id === x.act)).length;
   tabs = `<div class="acttabs"><button type="button" class="${cur === "all" ? "on" : ""}" data-acttab="all">All <i>${xsAll.length}</i></button>${actTop(AL).map(a => `<button type="button" class="${cur === a.id ? "on" : ""}" data-acttab="${esc(a.id)}">${esc(a.n)} <i>${cnt(a.id)}</i></button>`).join("")}${dm && state.canWrite ? `<button type="button" class="acted" data-act="actManage" title="Add, rename or reorder acts">✎ Acts</button>` : ""}</div>`;
   const subs = cur !== "all" ? AL.filter(a => a.p === cur) : [];
   if (subs.length) tabs += `<div class="acttabs sub"><button type="button" class="${sub === "all" ? "on" : ""}" data-subtab="all">All of ${esc(actName(AC, cur))}</button>${subs.map(a => `<button type="button" class="${sub === a.id ? "on" : ""}" data-subtab="${esc(a.id)}">${esc(a.n)} <i>${xsAll.filter(x => x.act === a.id).length}</i></button>`).join("")}</div>`;
  }
  const rs = all("route").filter(inFilter);
  const rIds = new Set(rs.map(r => r.id)), chIds = new Set(xs.map(x => x.id));
  const isRoot = r => !r.parentId || !rIds.has(r.parentId);
  let h = head("Story", "", "story", "Chapter");
  {
   const c = byId(curCamp());
   if (dm && c) h += `<div class="storyvis${c.storyOpen ? " open" : ""}"><span>${c.storyOpen ? "👁 Players can see the Story tab" : "🔒 Story is hidden from players"}</span>${state.canWrite ? `<button class="btn ${c.storyOpen ? "ghost" : ""} sm" data-act="storyvis">${c.storyOpen ? "Hide it" : "Show to players"}</button>` : ""}</div>`;
  }
  if (dm && (xs.length > 1 || state.canWrite && rs.length)) {
   const allCol = xs.length > 0 && xs.every(x => colSet.has(x.id));
   h += `<div class="rgbar">${xs.length > 1 ? `<button class="btn ghost sm" data-chcolall="${allCol ? "open" : "shut"}">${allCol ? "▾ Expand all" : "▸ Collapse all"}</button>` : ""}${state.canWrite && rs.length ? `<button class="btn ghost sm" data-islman="route">⧉ Branch groups</button>` : ""}</div>`;
  }
  h += tabs + search("story", "Search chapters");
  if (AC && cur !== "all" && !xs.length) return h + `<div class="empty">No chapters in ${esc(actName(AC, sub !== "all" ? sub : cur))} yet.${canCreate("story") ? ` Tap <b>+ Chapter</b> to add one here.` : ""}</div>`;
  if (!xs.length && !rs.length) return h + `<div class="empty">No chapters yet.</div>`;
  h += `<div class="timeline">`;
  let last = null;
  xs.forEach((s, i) => {
   if (s.act !== last) {
    const C = AC || actCamp(s.campaignIds);
    const inT = AC && cur !== "all";
    const nm = inT ? s.act === cur ? AL.some(a => a.p === cur) && sub === "all" ? actName(C, cur) : "" : sub !== "all" ? "" : actName(C, s.act, true) : actName(C, s.act);
    if (nm) h += `<div class="act">${esc(nm)}</div>`;
    last = s.act;
   }
   const ls = (s.links || []).map(byId).filter(x => x && (!x.secret || state.isDM) && x.kind !== "route");
   const roots = rs.filter(r => r.chapterId === s.id && isRoot(r));
   const cnt = rs.filter(r => r.chapterId === s.id).length;
   const col = dm && colSet.has(s.id);
   const tg = dm ? `<button type="button" class="chcol" data-chcol="${esc(s.id)}" aria-label="${col ? "Expand chapter" : "Collapse chapter"}" aria-expanded="${!col}">▾</button>` : "";
   h += `<div class="chap pop${col ? " col" : ""}" style="--i:${i}" data-n="${roman(i + 1)}" data-open="${esc(s.id)}" tabindex="0"><h3>${tg}<span class="chT">${esc(s.title)}</span> ${secretSeal(s)}${col && (cnt || ls.length) ? `<span class="chip sm chn">${[ cnt ? cnt + " route" + (cnt > 1 ? "s" : "") : "", ls.length ? ls.length + " link" + (ls.length > 1 ? "s" : "") : "" ].filter(Boolean).join(" · ")}</span>` : ""}</h3>${col ? "" : `${s.body ? `<p>${rich(s.body)}</p>` : ""}${ls.length ? `<div class="links">${ls.map(kindChip).join("")}</div>` : ""}${dm && canCreate("route") ? `<div class="links"><button class="btn ghost sm" data-addroute="${esc(s.id)}">⑂ Add a route</button>${cnt ? `<span class="chip">${cnt} route${cnt > 1 ? "s" : ""}</span>` : ""}</div>` : ""}`}</div>`;
   if (roots.length && !col) h += `<div class="chroutes">${routeGroups(rs, roots)}</div>`;
  });
  h += `</div>`;
  const allCh = new Set(all("story").map(x => x.id));
  const loose = AC && cur !== "all" ? [] : rs.filter(r => isRoot(r) && (!r.chapterId || !allCh.has(r.chapterId)));
  if (loose.length) h += `<div class="sec"><h3>Routes not tied to a chapter (${loose.length})</h3></div>${routeGroups(rs, loose)}`;
  return h;
 }
 function prog(q) {
  const st = q.steps || [];
  return {
   done: st.filter(s => s.done).length,
   total: st.length,
   branches: st.filter(s => s.choice).length
  };
 }
 function gems(n, lc) {
  return `<div class="gems" title="Importance ${n || 0}/5">${[ 1, 2, 3, 4, 5 ].map(k => `<i class="gem${k <= (n || 0) ? " on" : ""}"></i>`).join("")}</div>`;
 }
 function loreCard(l, i, small) {
  const lc = LC[l.category] || LC.Other, ic = IC[l.category] || IC.Other;
  return `<div class="tc pop${small ? " small" : ""}${state.flipped.has(l.id) ? " on" : ""}" style="--i:${i};--lc:${lc}"><div class="tc-in" data-flip="${esc(l.id)}" tabindex="0" role="button" aria-label="Flip ${esc(l.title)}">\n <div class="face front"><div class="frame"><div class="f-top">${ic}<span>${esc(l.title)}</span></div><div class="art">${ic}<span class="ini">${esc((l.title || "?").trim().charAt(0).toUpperCase())}</span></div>${gems(l.rank)}<div class="flav">${esc(l.summary || l.category || "")}</div></div>${secretSeal(l)}</div>\n <div class="face back"><div class="frame"><div class="f-top">${ic}<span>${esc(l.title)}</span></div><div class="body">${(l.traits || []).filter(Boolean).length ? `<ul class="traits">${l.traits.filter(Boolean).map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}<p>${l.details ? rich(l.details) : "No details yet."}</p>${l.tags ? `<div class="links">${l.tags.split(",").map(t => t.trim()).filter(Boolean).map(t => `<span class="chip">#${esc(t)}</span>`).join("")}</div>` : ""}</div><div class="foot"><span class="by" data-who="${esc(l.id)}">${esc(whoLine(l))}</span><button class="btn sm" data-open="${esc(l.id)}">Open</button></div></div></div>\n </div></div>`;
 }
 function viewLore() {
  const xs = all("lore").filter(inFilter).filter(i => matchQ(i, "lore")).filter(i => state.loreCat === "All" || i.category === state.loreCat).sort((a, b) => (b.rank || 0) - (a.rank || 0) || a.title.localeCompare(b.title));
  const monOn = state.loreCat === "Monsters" && window.CodexMonsters;
  let h = (monOn ? `<div style="height:4px"></div>` : head("Lore", "", "lore", "Card")) + search("lore", monOn ? "Search monsters" : "Search lore");
  h += `<div class="cats">` + [ "All", "Monsters", ...LORE_CATS ].map(c => c === "Monsters" ? `<button data-cat="Monsters" class="${state.loreCat === "Monsters" ? "on" : ""}">👹 Monsters</button>` : `<button data-cat="${c}" class="${state.loreCat === c ? "on" : ""}">${c === "All" ? "" : IC[c]}${c}</button>`).join("") + `</div>`;
  if (monOn) return h + window.CodexMonsters.section(window.CodexMonsters.list().filter(inFilter).filter(i => matchQ(i, "lore")));
  if (!xs.length) return h + `<div class="empty">No lore cards yet.</div>`;
  return h + `<div class="deck">${xs.map((l, i) => loreCard(l, i)).join("")}</div>`;
 }
 function viewQuests() {
  const xs = all("quest").filter(inFilter).filter(i => matchQ(i, "quests"));
  let h = head("Quests", "", "quest", "Quest") + search("quests", "Search quests");
  if (!xs.length) return h + `<div class="empty">No quests yet.</div>`;
  let n = 0;
  return h + `<div class="board"><div class="qcols">` + QSTAT.map(([k, label]) => {
   const q = xs.filter(x => (x.status || "open") === k);
   return `<div class="qcol"><h3>${label} · ${q.length}</h3>${q.map(x => {
    const p = prog(x);
    const r = ((x.id.charCodeAt(0) + x.id.length) % 5 - 2) * .8;
    return `<div class="note pop ${k}" style="--i:${n++};--r:${r}deg" data-open="${esc(x.id)}" tabindex="0">${k === "done" ? `<span class="stamp done">Done</span>` : k === "failed" ? `<span class="stamp failed">Failed</span>` : ""}<h3>${esc(x.title)} ${secretSeal(x)}</h3>${x.giver ? `<div class="giver">from ${esc(x.giver)}</div>` : ""}${p.total ? `<div class="prog"><i style="width:${Math.round(p.done / p.total * 100)}%"></i></div><div class="pmeta"><span>${p.done}/${p.total} steps</span>${p.branches ? `<span>${p.branches} branch${p.branches > 1 ? "es" : ""}</span>` : ""}</div>` : ""}${x.reward ? `<div class="reward">Reward: ${esc(x.reward)}</div>` : ""}</div>`;
   }).join("")}</div>`;
  }).join("") + `</div></div>`;
 }
 const PTABS = [ [ "chars", "Characters", IC.party ], [ "journal", "Journal", IC.quill ], [ "init", "Initiative", IC.sword ] ];
 function viewParty() {
  const k = PTABS.findIndex(p => p[0] === state.ptab);
  let h = head("Party", "");
  h += `<div class="subtabs" style="--k:${k}"><span class="slider"></span>${PTABS.map(([id, l, ic]) => `<button class="${id === state.ptab ? "on" : ""}" data-ptab="${id}">${ic}${l}</button>`).join("")}</div>`;
  return h + {
   chars: viewChars,
   journal: viewJournal,
   init: viewInit
  }[state.ptab]();
 }
 function charCard(c, i) {
  const max = +c.maxHp || 1, hp = Math.max(0, +c.hp || 0), mine = c.createdBy && c.createdBy === state.me, cc = CLASS_COL[c.cls] || "#5b4a8a";
  const slots = (c.slots || []).filter(s => s.max > 0);
  return `<div class="ch pop${mine ? " mine" : ""}" style="--i:${i};--cc:${cc}" data-open="${esc(c.id)}" data-char="${esc(c.id)}" tabindex="0">\n <div class="ch-top"><div class="medal">${esc((c.title || "?").trim().charAt(0).toUpperCase())}</div><div class="t"><h3>${esc(c.title)} ${secretSeal(c)}</h3><div style="font-size:14px">Lvl ${esc(c.level || 1)} ${esc(c.race || "")} ${esc(c.cls || "")}${c.gold ? ` · ${esc(c.gold)} gp` : ""}</div><div class="who" data-whochar="${esc(c.id)}">${mine ? "Your character" : c.createdBy ? "Played by " + esc(nm(c.createdBy)) : ""}</div></div><div class="shield"><small>AC</small>${esc(c.ac || 10)}</div></div>\n <div class="hp"><div class="hp-row"><span>Hit points</span><b>${hp} / ${esc(max)}</b></div><div class="hpbar"><i style="width:${Math.min(100, hp / max * 100)}%;--hc:${hpCol(hp, max)}"></i></div>\n ${canEditItem(c) ? `<div class="hpbtns"><button class="dmg" data-hp="${esc(c.id)}" data-d="-5">−5</button><button class="dmg" data-hp="${esc(c.id)}" data-d="-1">−1</button><button class="hl" data-hp="${esc(c.id)}" data-d="1">+1</button><button class="hl" data-hp="${esc(c.id)}" data-d="5">+5</button></div>` : ""}</div>\n <div class="stats">${STATS.map(([s, l]) => `<div><small>${l}</small><b>${mod((c.stats || {})[s])}</b></div>`).join("")}</div>\n ${slots.length ? `<div class="slots">${slots.map((s, j) => `<span>Lvl ${j + 1}<span class="pips">${Array.from({
   length: s.max
  }, (_, p) => `<i class="pip${p < s.used ? " used" : ""}"></i>`).join("")}</span></span>`).join("")}</div>` : ""}\n ${hp <= 0 ? `<div class="down">Down</div>` : ""}</div>`;
 }
 function viewChars() {
  const xs = all("character").filter(inFilter).sort((a, b) => (b.createdBy === state.me) - (a.createdBy === state.me) || a.title.localeCompare(b.title));
  let h = canCreate("character") ? `<div class="ph" style="margin-bottom:12px"><span style="flex:1"></span><button class="btn" data-new="character">+ Character</button></div>` : "";
  if (!xs.length) return h + `<div class="empty">No characters yet.</div>`;
  return h + `<div class="chars">${xs.map(charCard).join("")}</div>`;
 }
 function viewJournal() {
  const xs = all("journal").filter(inFilter).filter(j => j.jtype !== "ask").sort((a, b) => (b.created || 0) - (a.created || 0));
  let h = canCreate("journal") ? `<div class="ph" style="margin-bottom:12px"><span style="flex:1;color:var(--muted);font-style:italic">Anyone in the party can write here.</span><button class="btn" data-new="journal">+ Entry</button></div>` : "";
  if (!xs.length) return h + `<div class="empty">No journal entries yet.</div>`;
  return h + `<div class="journal">${xs.map((j, i) => {
   const t = JTYPES.find(x => x[0] === j.jtype) || JTYPES[0];
   return `<div class="entry pop" style="--i:${i};--jc:${t[2]}" data-open="${esc(j.id)}" tabindex="0"><div class="eh"><h3>${esc(j.title)}</h3><span class="chip" style="color:${t[2]}">${t[1]}</span>${secretSeal(j)}</div>${j.body ? `<p>${rich(j.body)}</p>` : ""}<div class="when" data-who="${esc(j.id)}">${esc(whoLine(j))}${j.created ? ` · ${new Date(j.created).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short"
   })}` : ""}</div></div>`;
  }).join("")}</div>`;
 }
 function iniCamp() {
  if (state.filter !== "all") return state.filter;
  const cs = all("campaign");
  return cs.length === 1 ? cs[0].id : null;
 }
 function iniDoc() {
  const c = iniCamp();
  return byId("ini-" + c) || {
   id: "ini-" + c,
   kind: "initiative",
   title: "Initiative",
   campaignIds: [ c ],
   round: 1,
   turn: 0,
   entries: []
  };
 }
 function sortedIni(d) {
  return (d.entries || []).slice().sort((a, b) => (+b.init || 0) - (+a.init || 0));
 }
 function viewInit() {
  if (!iniCamp()) {
   const cs = all("campaign");
   return cs.length ? `<div class="empty">Pick a campaign:<div class="pickcamp" style="justify-content:center">${cs.map(c => `<button class="btn ghost sm" data-setcamp="${esc(c.id)}">${esc(c.title)}</button>`).join("")}</div></div>` : `<div class="empty">${state.role === "dm" ? "No campaigns yet." : "Not in a campaign yet."}</div>`;
  }
  const d = iniDoc(), es = sortedIni(d), turn = Math.min(d.turn || 0, Math.max(0, es.length - 1));
  let h = `<div class="ini-head"><div class="round"><small>ROUND</small><b>${esc(d.round || 1)}</b></div>${state.canWrite ? `<button class="btn ghost sm" data-ini="prev">◀ Back</button><button class="btn" data-ini="next">Next turn ▶</button><span style="flex:1"></span><button class="btn ghost sm" data-ini="party">+ Whole party</button>${state.isDM ? `<button class="btn wax sm" data-ini="clear">End combat</button>` : ""}` : ""}</div>`;
  if (!es.length) h += `<div class="empty">No one in combat.</div>`; else h += `<div class="ini-list">${es.map((e, i) => {
   const max = +e.maxHp || 0, hp = Math.max(0, +e.hp || 0);
   return `<div class="ini pop${e.mon ? " mon" : ""}${i === turn ? " now" : ""}${max && hp <= 0 ? " out" : ""}" style="--i:${i}"><div class="num">${esc(e.init)}</div><div class="nm"><b>${esc(e.name)}</b><small>${max ? `${hp}/${max} HP${hp <= 0 ? " · down" : ""}` : "No HP set"}${i === turn ? " · their turn!" : ""}</small>${max ? `<div class="hpb"><i style="width:${Math.min(100, hp / max * 100)}%;--hc:${hpCol(hp, max)}"></i></div>` : ""}</div>${state.canWrite ? `<div class="ctl">${max ? `<button data-inihp="${esc(e.id)}" data-d="-1" aria-label="Damage" style="color:var(--wax)">−</button><button data-inihp="${esc(e.id)}" data-d="1" aria-label="Heal" style="color:var(--green)">+</button>` : ""}<button data-iniroll="${esc(e.id)}" title="Roll initiative">🎲</button><button data-inidel="${esc(e.id)}" aria-label="Remove">×</button></div>` : ""}</div>`;
  }).join("")}</div>`;
  if (state.canWrite) h += `<form class="addmon" id="addmon"><input id="mon-name" placeholder="Monster / NPC name" aria-label="Name"><input id="mon-init" type="number" inputmode="numeric" placeholder="Init" aria-label="Initiative"><input id="mon-hp" type="number" inputmode="numeric" placeholder="HP" aria-label="Hit points"><button class="btn sm" type="submit">Add</button></form><p class="sub" style="margin-top:8px">Leave Init blank to roll it.</p>`;
  return h;
 }
 const qT = {};
 async function quick(it) {
  if (state.example) await exitExample(false);
  recordUndo(it.id, byId(it.id));
  it.updated = Date.now();
  it.updatedBy = state.me || null;
  if (!it.createdBy) it.createdBy = state.me || null;
  (it.secret ? state.sec : state.pub)[it.id] = it;
  render.keep = true;
  render();
  clearTimeout(qT[it.id]);
  qT[it.id] = setTimeout(() => putItem(it, {
   noUndo: true
  }), 350);
 }
 function floatNum(el, txt, col) {
  const r = el.getBoundingClientRect();
  const f = document.createElement("div");
  f.className = "float";
  f.textContent = txt;
  f.style.color = col;
  f.style.left = r.left + r.width / 2 - 10 + "px";
  f.style.top = r.top - 6 + "px";
  document.body.appendChild(f);
  setTimeout(() => f.remove(), 900);
 }
 let sheet = null, saveT = null;
 const LRX = /\[\[([^\[\]|\n]{1,80})\|([\w-]{1,60}|https?:\/\/[^\s\[\]|<>"]{1,500})\]\]/g;
 const isUrl = t => /^https?:\/\//.test(t);
 const host = u => {
  try {
   return new URL(u).hostname.replace(/^www\./, "");
  } catch (e) {
   return u;
  }
 };
 const LINK_KINDS = [ [ "monster", "Monsters", "👹" ], [ "map", "Maps", "🗺️" ], [ "lore", "Lore", "📜" ], [ "story", "Chapters", "📖" ], [ "quest", "Quests", "❗" ], [ "route", "Routes", "⑂" ], [ "character", "Characters", "🧝" ], [ "event", "Events", "✨" ] ];
 function canSeeId(id) {
  const it = byId(id);
  if (!it) return null;
  return all(it.kind).some(x => x.id === id) ? it : null;
 }
 function linkIcon(it) {
  const k = LINK_KINDS.find(x => x[0] === it.kind);
  return k ? k[2] : "🔗";
 }
 function rich(t) {
  return esc(t || "").replace(LRX, (a, txt, id) => {
   if (isUrl(id)) return `<a class="wlink ext" href="${id}" target="_blank" rel="noopener noreferrer" title="${esc(host(id))}">${txt}<span class="ext-i">↗</span></a>`;
   const it = canSeeId(id);
   return it ? `<a class="wlink" href="#" data-golink="${id}" title="${esc(it.title || "")}">${txt}</a>` : txt;
  });
 }
 function plain(t) {
  return String(t || "").replace(LRX, "$1");
 }
 function linkBar(f, t) {
  const ls = [];
  String(t || "").replace(LRX, (a, txt, id) => {
   ls.push([ txt, id ]);
   return a;
  });
  return `<div class="linkbar edit-only"><button type="button" class="btn ghost sm" data-linkf="${f}">🔗 Link words</button>${ls.map(([txt, id], i) => {
   if (isUrl(id)) return `<span class="lchip"><a href="${esc(id)}" target="_blank" rel="noopener noreferrer">🌐 ${esc(txt)} → ${esc(host(id))}</a><button type="button" class="lx" data-unlink="${f}|${i}" aria-label="Unlink">×</button></span>`;
   const it = byId(id);
   return `<span class="lchip${it ? "" : " dead"}"><button type="button" data-golink="${esc(id)}">${it ? linkIcon(it) : "⚠️"} ${esc(txt)}${it ? ` → ${esc(it.title || "")}` : " (deleted)"}</button><button type="button" class="lx" data-unlink="${f}|${i}" aria-label="Unlink">×</button></span>`;
  }).join("")}</div>`;
 }
 async function goLink(id) {
  const it = canSeeId(id);
  if (!it) {
   toast("You can't see that one");
   return;
  }
  if (sheet && sheet.w && sheet.w.id !== id) await closeSheet();
  if (it.kind !== "monster" && window.CodexMonsters) window.CodexMonsters.close();
  if (it.kind === "monster" && window.CodexMonsters) {
   window.CodexMonsters.open(id);
   return;
  }
  if (it.kind === "character" && window.CodexSheet) {
   window.CodexSheet.open(id);
   return;
  }
  if (it.kind === "event" && window.CodexEvents) {
   window.CodexEvents.view(id);
   return;
  }
  if (it.kind === "map") {
   const cid = (it.campaignIds || [])[0];
   if (cid && state.filter !== cid) state.filter = cid;
   if (window.CodexMap && window.CodexMap.select) window.CodexMap.select(id);
   state.tab = "map";
   render();
   return;
  }
  if (it.kind === "campaign") {
   state.filter = it.id;
   state.tab = "overview";
   render();
   return;
  }
  openSheet(it.kind, id);
 }
 function linkPick(cb) {
  let host = $("#linkPick");
  if (!host) {
   host = document.createElement("div");
   host.id = "linkPick";
   document.body.appendChild(host);
  }
  const st = {
   k: "all",
   q: ""
  };
  const cur = sheet && sheet.w ? sheet.w.id : null;
  const pool = () => LINK_KINDS.flatMap(([k]) => all(k).filter(inFilter)).filter(i => i.id !== cur);
  const draw = () => {
   const xs = pool().filter(i => (st.k === "all" || i.kind === st.k) && (!st.q || (i.title || "").toLowerCase().includes(st.q.toLowerCase())));
   const have = new Set(pool().map(i => i.kind));
   host.innerHTML = `<div class="lp-bg"><div class="lp"><div class="lp-h"><b>Link to…</b><button type="button" class="x" data-lp="x" aria-label="Close">×</button></div><div class="lp-url"><input class="lp-u" type="url" inputmode="url" placeholder="Paste a web link (https://…)" value="${esc(st.u || "")}"><button type="button" class="btn sm" data-lp="url">🌐 Link</button></div><input class="lp-q" type="search" placeholder="Or search your stuff" value="${esc(st.q)}"><div class="lp-k"><button type="button" class="${st.k === "all" ? "on" : ""}" data-lpk="all">All</button>${LINK_KINDS.filter(([k]) => have.has(k)).map(([k, l, ic]) => `<button type="button" class="${st.k === k ? "on" : ""}" data-lpk="${k}">${ic} ${l}</button>`).join("")}</div>\n  <div class="lp-list">${xs.length ? xs.sort((a, b) => (a.title || "").localeCompare(b.title || "")).map(i => `<button type="button" data-lpi="${esc(i.id)}"><span>${linkIcon(i)}</span><b>${esc(i.title || "Untitled")}</b><small>${esc((LINK_KINDS.find(x => x[0] === i.kind) || [ , i.kind ])[1])}</small></button>`).join("") : `<div class="sub" style="padding:14px">Nothing here yet.</div>`}</div></div></div>`;
   const uu = host.querySelector(".lp-u");
   uu.oninput = () => {
    st.u = uu.value;
   };
   uu.onkeydown = e => {
    if (e.key === "Enter") {
     e.preventDefault();
     host.querySelector('[data-lp="url"]').click();
    }
   };
   const q = host.querySelector(".lp-q");
   q.oninput = () => {
    st.q = q.value;
    const p = q.selectionStart;
    draw();
    const n = host.querySelector(".lp-q");
    n.focus();
    n.setSelectionRange(p, p);
   };
  };
  host.onclick = e => {
   const b = e.target.closest("button");
   if (e.target.classList.contains("lp-bg")) {
    host.innerHTML = "";
    return;
   }
   if (!b) return;
   if (b.dataset.lp === "x") {
    host.innerHTML = "";
    return;
   }
   if (b.dataset.lp === "url") {
    let u = (host.querySelector(".lp-u").value || "").trim();
    if (u && !/^https?:\/\//i.test(u) && /^[\w-]+(\.[\w-]+)+/.test(u)) u = "https://" + u;
    if (!/^https?:\/\/[^\s\[\]|<>"]+$/i.test(u) || u.length > 500) {
     toast("That doesn't look like a web link");
     return;
    }
    host.innerHTML = "";
    cb({
     url: u
    });
    return;
   }
   if (b.dataset.lpk) {
    st.k = b.dataset.lpk;
    draw();
    return;
   }
   if (b.dataset.lpi) {
    const it = byId(b.dataset.lpi);
    host.innerHTML = "";
    if (it) cb(it);
   }
  };
  draw();
 }
 function openSheet(kind, id, preset) {
  const ex = id ? byId(id) : null;
  let w;
  if (ex) w = JSON.parse(JSON.stringify(ex)); else {
   const jc = all("campaign");
   w = Object.assign({
    id: uid(),
    kind: kind,
    title: "",
    campaignIds: state.filter !== "all" ? [ state.filter ] : kind !== "campaign" && jc.length === 1 ? [ jc[0].id ] : []
   }, kind === "campaign" ? {
    color: CAMP_COLS[all("campaign").length % CAMP_COLS.length],
    players: []
   } : {}, kind === "quest" ? {
    status: "open",
    steps: []
   } : {}, kind === "route" ? {
    status: "planned",
    parentId: ""
   } : {}, kind === "lore" ? {
    category: state.loreCat !== "All" ? state.loreCat : "Character",
    rank: 2,
    traits: [ "" ]
   } : {}, kind === "story" ? {
    act: defAct(byId(curCamp())),
    order: all("story").length + 1,
    links: []
   } : {}, kind === "character" ? {
    race: "",
    cls: "Fighter",
    level: 1,
    hp: 10,
    maxHp: 10,
    ac: 12,
    speed: "30 ft",
    stats: {
     str: 10,
     dex: 10,
     con: 10,
     int: 10,
     wis: 10,
     cha: 10
    },
    slots: []
   } : {}, kind === "journal" ? {
    jtype: "notes",
    body: "",
    created: Date.now()
   } : {}, preset || {});
  }
  sheet = {
   w: w,
   isNew: !ex,
   dirty: false
  };
  drawSheet(true);
 }
 function drawSheet(first) {
  const w = sheet.w, k = w.kind, root = $("#sheetRoot");
  sheet.ro = !(sheet.isNew ? canCreate(k) : canEditItem(byId(w.id) || w));
  const prev = root.querySelector(".sheet"), st = prev ? prev.scrollTop : 0;
  const seg = (f, opts) => `<div class="seg">${opts.map(([v, l, c]) => `<button type="button" class="${String(w[f] || "") === String(v) ? "on" : ""}" style="--sc:${c || "var(--leather)"}" data-seg="${f}" data-v="${esc(v)}">${esc(l)}</button>`).join("")}</div>`;
  const ln = (f, ph, cls) => `<input class="ln ${cls || ""}" id="f-${f}" data-f="${f}" value="${esc(w[f] || "")}" placeholder="${esc(ph)}">`;
  const para = (f, ph) => sheet.ro ? `<div class="para richro">${rich(w[f] || "") || `<span class="sub">—</span>`}</div>` : `<textarea class="para" id="f-${f}" data-f="${f}" placeholder="${esc(ph)}">${esc(w[f] || "")}</textarea>${linkBar(f, w[f])}`;
  let b = "";
  if (k === "campaign") {
   b += `<div class="two"><div><label class="lbl" for="f-setting">Setting</label>${ln("setting", "Where it happens")}</div><div><label class="lbl" for="f-level">Levels</label>${ln("level", "Levels 1–5")}</div></div>`;
   b += `<span class="lbl">Cover colour</span><div class="swatches">${CAMP_COLS.map(c => `<button type="button" aria-label="Colour" class="${w.color === c ? "on" : ""}" style="--sw:${c}" data-seg="color" data-v="${c}"></button>`).join("")}</div>`;
   b += `<label class="lbl" for="f-desc">The pitch</label>${para("desc", "Description")}`;
  }
  if (k === "story") {
   {
    const AC = actCamp(w.campaignIds), F = actFlat(AC);
    const opts = F.map(a => [ a.id, a.p ? "↳ " + a.n : a.n, "var(--wax)" ]);
    if (w.act && !F.some(a => a.id === w.act)) opts.push([ w.act, w.act, "var(--wax)" ]);
    b += `<span class="lbl">Act</span><div class="actseg">${seg("act", opts)}</div>`;
   }
   b += `<label class="lbl" for="f-body">What happens</label>${para("body", "Notes")}`;
   const pool = [ ...all("lore"), ...all("quest") ];
   b += `<span class="lbl">Linked lore and quests</span>${pool.length ? `<div class="togglechips">${pool.map(i => `<button type="button" class="${(w.links || []).includes(i.id) ? "on" : ""}" data-link="${esc(i.id)}">${i.kind === "lore" ? IC[i.category] || IC.Other : KIND_ICON[i.kind]}${esc(i.title)}</button>`).join("")}</div>` : `<div class="sub">Nothing to link yet.</div>`}`;
  }
  if (k === "lore") {
   w.traits = w.traits || [];
   b += `<span class="lbl">Type</span><div class="tiles">${LORE_CATS.map(c => `<button type="button" class="${w.category === c ? "on" : ""}" style="--tc:${LC[c]}" data-seg="category" data-v="${c}">${IC[c]}${c}</button>`).join("")}</div>`;
   b += `<span class="lbl">Importance</span><div class="gempick" style="--lc:${LC[w.category] || LC.Other}">${[ 1, 2, 3, 4, 5 ].map(n => `<button type="button" aria-label="${n} of 5" class="${n <= (w.rank || 0) ? "on" : ""}" data-rank="${n}"><i></i></button>`).join("")}</div>`;
   b += `<label class="lbl" for="f-summary">Front of card</label>${ln("summary", "One line that sums it up", "italic")}`;
   b += `<span class="lbl">Key facts</span><div class="listed">${w.traits.map((t, i) => `<div class="it"><input class="ln" data-trait="${i}" value="${esc(t)}" placeholder="e.g. Alignment: Chaotic Neutral"><button type="button" class="mini-x edit-only" data-deltrait="${i}" aria-label="Remove">×</button></div>`).join("")}<button type="button" class="addline edit-only" data-act="addTrait">+ Add a fact</button></div>`;
   b += `<label class="lbl" for="f-details">Full lore (back of card)</label>${para("details", "Details")}`;
   b += `<label class="lbl" for="f-tags">Tags</label>${ln("tags", "comma, separated")}`;
  }
  if (k === "route") {
   const chs = all("story").filter(inFilter).sort(storySort);
   const rs = all("route").filter(inFilter).filter(r => r.id !== w.id && !isDesc(r.id, w.id) && (!w.chapterId || r.chapterId === w.chapterId));
   b += `<label class="lbl" for="f-condition">This happens if…</label>${ln("condition", "If the party gives the cult the fragment", "italic")}`;
   b += `<span class="lbl">Status</span>${seg("status", RSTAT)}`;
   b += `<span class="lbl">Comes after chapter</span><div class="togglechips">${chs.length ? chs.map(c => `<button type="button" class="${w.chapterId === c.id ? "on" : ""}" data-seg="chapterId" data-v="${esc(c.id)}">${IC.story}${esc(c.title)}</button>`).join("") : `<span class="sub">Make a chapter first.</span>`}</div>`;
   b += `<span class="lbl">Branches off</span><div class="togglechips"><button type="button" class="${!w.parentId ? "on" : ""}" data-seg="parentId" data-v="">Straight from the chapter</button>${rs.map(r => `<button type="button" class="${w.parentId === r.id ? "on" : ""}" data-seg="parentId" data-v="${esc(r.id)}">${IC.routes}${esc(r.title)}</button>`).join("")}</div>`;
   const grs = window.CodexIslands ? window.CodexIslands.list("route") : [];
   if (grs.length && !w.parentId) b += `<span class="lbl">Branch group</span><div class="togglechips"><button type="button" class="${!w.island ? "on" : ""}" data-seg="island" data-v="">None</button>${grs.map(g => `<button type="button" class="${w.island === g.id ? "on" : ""}" data-seg="island" data-v="${esc(g.id)}"><i class="gdot" style="background:${window.CodexIslands.col(g.color)}"></i>${esc(g.title)}</button>`).join("")}</div>`;
   b += `<label class="lbl" for="f-body">What happens on this route</label>${para("body", "Notes")}`;
  }
  if (k === "quest") {
   w.steps = w.steps || [];
   const p = prog(w);
   b += `<div class="two"><div><label class="lbl" for="f-giver">Quest giver</label>${ln("giver", "Who hands it out")}</div><div><label class="lbl" for="f-reward">Reward</label>${ln("reward", "Gold, items, favours")}</div></div>`;
   b += `<span class="lbl">Status</span>${seg("status", QSTAT)}`;
   b += `<span class="lbl">Steps &amp; branches ${p.total ? `· ${p.done}/${p.total} done` : ""}</span>${p.total ? `<div class="prog"><i style="width:${Math.round(p.done / p.total * 100)}%"></i></div>` : ""}<div class="steps">${stepTree(w.steps, "")}</div><button type="button" class="addline edit-only" style="margin-top:6px" data-act="addStep">+ Add a step</button>`;
   b += `<label class="lbl" for="f-body">Notes</label>${para("body", "Notes")}`;
  }
  if (k === "character") {
   w.stats = w.stats || {};
   w.slots = w.slots || [];
   const stp = (f, v) => `<div class="stepper"><button type="button" data-stp="${f}" data-d="-1" aria-label="Lower">−</button><b>${esc(v)}</b><button type="button" data-stp="${f}" data-d="1" aria-label="Raise">+</button></div>`;
   b += `<div class="two"><div><label class="lbl" for="f-race">Race / species</label>${ln("race", "Elf, Tiefling…")}</div><div><label class="lbl" for="f-speed">Speed</label>${ln("speed", "30 ft")}</div></div>`;
   b += `<span class="lbl">Class</span>${seg("cls", CLASSES.map(c => [ c, c, CLASS_COL[c] ]))}`;
   const max = +w.maxHp || 1, hp = Math.max(0, +w.hp || 0);
   b += `<span class="lbl">Vitals</span><div class="vitals"><div><span>LEVEL</span>${stp("level", w.level || 1)}</div><div><span>ARMOUR CLASS</span>${stp("ac", w.ac || 10)}</div><div><span>HIT POINTS</span>${stp("hp", hp)}</div><div><span>MAX HP</span>${stp("maxHp", w.maxHp || 1)}</div></div><div class="hpbar" style="margin-top:10px"><i style="width:${Math.min(100, hp / max * 100)}%;--hc:${hpCol(hp, max)}"></i></div>`;
   b += `<span class="lbl">Ability scores</span><div class="statgrid">${STATS.map(([s, l]) => `<div><small>${l}</small><span class="mod">${mod(w.stats[s])}</span>${stp("stats." + s, w.stats[s] || 10)}</div>`).join("")}</div>`;
   b += `<span class="lbl">Spell slots · tap a gem to use or restore it</span>${w.slots.map((s, j) => `<div class="slotrow"><span class="lv">Level ${j + 1}</span>${Array.from({
    length: s.max
   }, (_, p) => `<button type="button" class="pipbtn${p < s.used ? " used" : ""}" data-pip="${j}:${p}" aria-label="Slot ${p + 1}"></button>`).join("")}<span style="flex:1"></span>${stp("slot." + j, s.max)}</div>`).join("")}<div class="links"><button type="button" class="addline edit-only" data-act="addSlot">+ Add spell level</button>${w.slots.length ? `<button type="button" class="addline edit-only" data-act="rest">Long rest</button>` : ""}</div>`;
   b += `<label class="lbl" for="f-gear">Gear &amp; inventory</label>${para("gear", "Gear")}`;
   b += `<label class="lbl" for="f-notes">Notes &amp; backstory</label>${para("notes", "Notes")}`;
  }
  if (k === "journal") {
   b += `<span class="lbl">Type</span>${seg("jtype", JTYPES)}`;
   b += `<label class="lbl" for="f-body">Entry</label>${para("body", "Entry")}`;
  }
  if (k !== "campaign") {
   const cs = all("campaign");
   if (cs.length) b += `<span class="lbl">In campaigns</span><div class="togglechips">${cs.map(c => `<button type="button" class="${(w.campaignIds || []).includes(c.id) ? "on" : ""}" data-camp-t="${esc(c.id)}">${IC.campaigns}${esc(c.title)}</button>`).join("")}</div>`;
  }
  if (state.isDM && state.canWrite) b += `<button type="button" class="secret ${w.secret ? "on" : ""}" data-act="secret"><span class="seal">DM</span><span><b>${w.secret ? "DM only" : "Visible to players"}</b></span></button>`;
  const ex = !sheet.isNew;
  root.innerHTML = `<div class="sheet-bg" id="sheetBg"><div class="sheet${sheet.ro ? " ro" : ""}" role="dialog" aria-modal="true" aria-label="${esc(KIND_LABEL[k])}" style="--kc:${KC[k]}${first ? "" : ";animation:none"}">\n <div class="s-top"><span class="s-kind">${KIND_ICON[k]}${KIND_LABEL[k].toUpperCase()}</span><span class="saved" id="saved">${sheet.ro ? "Read only" : sheet.isNew ? "Autosaves as you type" : "Saved"}</span><button type="button" class="x" data-act="close" aria-label="Close">×</button></div>\n <input class="ttl" id="f-title" data-f="title" value="${esc(w.title)}" placeholder="Name" aria-label="Title">\n ${b}\n <div class="s-foot"><span class="by" data-who="${esc(w.id)}">${esc(whoLine(byId(w.id)))}</span>${ex && !sheet.ro ? `<button type="button" class="btn wax sm" data-act="del">Delete</button>` : ""}<button type="button" class="btn sm" data-act="close">Done</button></div>\n </div></div>`;
  const s = root.querySelector(".sheet");
  s.scrollTop = st;
  if (first && sheet.isNew) setTimeout(() => {
   const t = $("#f-title");
   t && t.focus();
  }, 60);
 }
 function stepTree(steps, parent) {
  return steps.filter(s => (s.parent || "") === parent).map(s => {
   const kids = steps.filter(x => x.parent === s.id);
   return `<div><div class="step${s.done ? " done" : ""}">${state.canWrite ? `<button type="button" class="chk" data-stepdone="${esc(s.id)}" aria-label="Tick step">${IC.check}</button>` : `<span class="chk">${IC.check}</span>`}<div class="sb">${s.parent ? `<div class="choice">↳ <input class="ln" data-stepchoice="${esc(s.id)}" value="${esc(s.choice || "")}" placeholder="If the party…"></div>` : ""}<input class="ln stxt" data-steptext="${esc(s.id)}" value="${esc(s.text || "")}" placeholder="What needs doing"></div><div class="tools edit-only"><button type="button" data-stepbranch="${esc(s.id)}" title="Add a branch">⑂ Branch</button><button type="button" data-stepdel="${esc(s.id)}" aria-label="Remove step">×</button></div></div>${kids.length ? `<div class="sbranch">${stepTree(steps, s.id)}</div>` : ""}</div>`;
  }).join("");
 }
 function isDesc(id, anc) {
  if (!anc) return false;
  let cur = byId(id), g = 0;
  while (cur && cur.parentId && g++ < 60) {
   if (cur.parentId === anc) return true;
   cur = byId(cur.parentId);
  }
  return false;
 }
 function touch(redraw) {
  if (!state.canWrite || sheet.ro) return;
  sheet.dirty = true;
  const s = $("#saved");
  if (s) {
   s.textContent = "Saving…";
   s.className = "saved";
  }
  clearTimeout(saveT);
  saveT = setTimeout(flush, 500);
  if (redraw) drawSheet();
 }
 async function flush() {
  clearTimeout(saveT);
  if (!sheet || !sheet.dirty) return;
  const w = sheet.w;
  if (!w.title.trim() && sheet.isNew && !hasContent(w)) return;
  await exitExample(sheet.isNew);
  const out = JSON.parse(JSON.stringify(w));
  if (!out.title.trim()) out.title = "Untitled";
  if (out.kind === "lore") out.traits = (out.traits || []).filter(t => t.trim());
  out.updated = Date.now();
  out.updatedBy = state.me || null;
  if (!out.createdBy) out.createdBy = state.me || null;
  if (!out.created) out.created = out.updated;
  sheet.w.updated = out.updated;
  sheet.w.createdBy = out.createdBy;
  sheet.w.updatedBy = out.updatedBy;
  const ok = await putItem(out);
  sheet.dirty = false;
  if (sheet.isNew) {
   sheet.isNew = false;
   const f = document.querySelector(".s-foot");
   if (f && state.canWrite && !f.querySelector("[data-act=del]")) f.querySelector("[data-act=close]").insertAdjacentHTML("beforebegin", `<button type="button" class="btn wax sm" data-act="del">Delete</button>`);
  }
  const s = $("#saved");
  if (s) {
   s.textContent = ok ? "Saved ✓" : "Not saved";
   s.className = "saved" + (ok ? " ok" : "");
  }
  const by = document.querySelector(".s-foot .by");
  if (by) by.textContent = whoLine(out);
  render.keep = true;
  render();
 }
 function hasContent(w) {
  return [ "desc", "body", "details", "summary", "giver", "reward", "condition", "setting", "race", "gear", "notes" ].some(f => (w[f] || "").trim()) || (w.steps || []).length;
 }
 document.addEventListener("click", e => {
  if (e.target.closest("a.wlink.ext,.lchip a")) {
   e.stopPropagation();
   return;
  }
  const g = e.target.closest("[data-golink]");
  if (g) {
   e.preventDefault();
   e.stopPropagation();
   goLink(g.dataset.golink);
   return;
  }
  const lf = e.target.closest("[data-linkf]");
  if (lf && sheet) {
   e.preventDefault();
   e.stopPropagation();
   const f = lf.dataset.linkf, ta = $("#f-" + f);
   const val = ta ? ta.value : String(sheet.w[f] || "");
   let a = ta ? ta.selectionStart : val.length, z = ta ? ta.selectionEnd : val.length;
   while (a < z && /\s/.test(val[a])) a++;
   while (z > a && /\s/.test(val[z - 1])) z--;
   const sel = val.slice(a, z).replace(/[\[\]|\n]/g, " ").trim();
   linkPick(it => {
    if (!sheet) return;
    const label = (sel || (it.url ? host(it.url) : it.title) || "link").slice(0, 80).replace(/[\[\]|]/g, "");
    sheet.w[f] = val.slice(0, a) + `[[${label}|${it.url || it.id}]]` + val.slice(z);
    touch(true);
    toast(sel ? `Linked "${label}"` : `Added a link to ${it.url ? host(it.url) : it.title}`);
   });
   return;
  }
  const ul = e.target.closest("[data-unlink]");
  if (ul && sheet) {
   e.preventDefault();
   e.stopPropagation();
   const [f, i] = ul.dataset.unlink.split("|");
   let n = 0;
   sheet.w[f] = String(sheet.w[f] || "").replace(LRX, (m, txt) => n++ === +i ? txt : m);
   touch(true);
   return;
  }
 }, true);
 async function closeSheet() {
  await flush();
  sheet = null;
  const bg = $("#sheetBg");
  if (bg) {
   bg.style.transition = "opacity .15s";
   bg.style.opacity = "0";
   setTimeout(() => {
    $("#sheetRoot").innerHTML = "";
   }, 150);
  }
 }
 async function exitExample(fresh) {
  if (!state.example) return;
  state.example = false;
  if (fresh) setNoEx(); else for (const i of exampleItems()) {
   if (i.secret && !state.isDM) continue;
   const o = Object.assign({}, i, {
    createdBy: state.me || null,
    updated: Date.now()
   });
   await putItem(o);
  }
 }
 function openBundle(c) {
  const kinds = [ [ "story", "Chapters" ], [ "lore", "Lore cards" ], [ "route", "Routes" ], [ "quest", "Side quests" ] ];
  const picked = new Set(kinds.flatMap(([k]) => all(k).filter(i => (i.campaignIds || []).includes(c.id)).map(i => i.id)));
  const draw = () => {
   $("#sheetRoot").innerHTML = `<div class="sheet-bg" id="sheetBg"><div class="sheet" role="dialog" aria-modal="true" aria-label="Bundle" style="--kc:${KC.campaign};animation:${draw.n++ ? "none" : ""}"><div class="s-top"><span class="s-kind">${IC.campaigns}BUNDLE INTO ${esc(c.title.toUpperCase())}</span><button type="button" class="x" data-act="closeB" aria-label="Close">×</button></div>${kinds.map(([k, l]) => {
    const xs = all(k);
    if (!xs.length) return "";
    return `<span class="lbl">${l}</span><div class="togglechips">${xs.map(i => `<button type="button" class="${picked.has(i.id) ? "on" : ""}" data-pick="${esc(i.id)}">${i.kind === "lore" ? IC[i.category] || IC.Other : KIND_ICON[i.kind]}${esc(i.title)}</button>`).join("")}</div>`;
   }).join("") || `<div class="empty">Nothing to add yet.</div>`}<div class="s-foot"><span class="by"></span><button type="button" class="btn sm" data-act="saveB">Done</button></div></div></div>`;
  };
  draw.n = 0;
  draw();
  bundle = {
   c: c,
   picked: picked,
   draw: draw,
   kinds: kinds
  };
 }
 let bundle = null;
 async function saveBundle() {
  const {c: c, picked: picked, kinds: kinds} = bundle;
  await exitExample();
  for (const [k] of kinds) for (const i of all(k)) {
   const has = (i.campaignIds || []).includes(c.id), want = picked.has(i.id);
   if (has !== want) {
    const ids = (i.campaignIds || []).filter(x => x !== c.id);
    if (want) ids.push(c.id);
    await putItem(Object.assign({}, i, {
     campaignIds: ids,
     updated: Date.now(),
     updatedBy: state.me || null
    }));
   }
  }
  bundle = null;
  $("#sheetRoot").innerHTML = "";
  render.keep = true;
  render();
  toast("Updated");
 }
 document.addEventListener("click", async e => {
  const t = e.target.closest("button,[data-open],[data-flip],[data-camp],[data-tab]");
  if (!t) return;
  const d = t.dataset;
  if (t.id === "sheetBg") return;
  if (d.role) {
   pickRole(d.role, t);
   return;
  }
  if (d.theme) {
   applyTheme(d.theme, true);
   document.querySelectorAll(".tcard").forEach(c => {
    const on = c.dataset.theme === d.theme;
    c.classList.toggle("on", on);
    const n = c.querySelector(".tname");
    n.lastChild.nodeType === 3 && n.lastChild.remove();
    if (on) n.insertAdjacentText("beforeend", "✓");
   });
   return;
  }
  if (d.act === "closeT") {
   $("#sheetRoot").innerHTML = "";
   return;
  }
  if (t.id === "role") {
   if (state.preview) endPreview(); else showStart();
   return;
  }
  if (d.copy) {
   try {
    await navigator.clipboard.writeText(d.copy);
    toast("Copied");
   } catch (_) {
    toast("Couldn't copy. Your code is " + d.copy);
   }
   return;
  }
  if (d.setcamp) {
   state.filter = d.setcamp;
   render();
   return;
  }
  if (d.addp && curCamp()) {
   await exitExample();
   const c = byId(curCamp());
   if (!c) return;
   const o = JSON.parse(JSON.stringify(c));
   o.players = [ ...new Set([ ...o.players || [], d.addp ]) ];
   o.updated = Date.now();
   o.updatedBy = state.me || null;
   await putItem(o);
   state.codeQ = "";
   render.keep = true;
   render();
   toast(pname(d.addp) + " added to " + o.title);
   return;
  }
  if (d.kick && curCamp()) {
   if (t.dataset.armed !== "1") {
    t.dataset.armed = "1";
    t.textContent = "Remove?";
    t.style.fontSize = "13px";
    return;
   }
   const c = byId(curCamp());
   if (!c) return;
   const o = JSON.parse(JSON.stringify(c));
   o.players = (o.players || []).filter(x => x !== d.kick);
   o.updated = Date.now();
   await putItem(o);
   render.keep = true;
   render();
   toast("Player removed");
   return;
  }
  if (d.act === "storyvis" && curCamp()) {
   (async () => {
    if (state.example) await exitExample(false);
    const c = byId(curCamp());
    if (!c) return;
    const n = Object.assign({}, c, {
     storyOpen: !c.storyOpen,
     updated: Date.now()
    });
    await putItem(n);
    toast(n.storyOpen ? "Players can now see the Story" : "Story hidden from players");
    render.keep = true;
    render();
   })();
   return;
  }
  if (d.act === "backup" && curCamp()) {
   backupCamp(curCamp());
   return;
  }
  if (d.act === "restore") {
   restoreCamp();
   return;
  }
  if (d.act === "syncMove") {
   moveLocal();
   return;
  }
  if (d.acttab !== undefined) {
   const c = curCamp();
   state.actTab = state.actTab || {};
   state.subTab = state.subTab || {};
   state.actTab[c] = d.acttab;
   state.subTab[c] = "all";
   render.keep = true;
   render();
   return;
  }
  if (d.subtab !== undefined) {
   const c = curCamp();
   state.subTab = state.subTab || {};
   state.subTab[c] = d.subtab;
   render.keep = true;
   render();
   return;
  }
  if (d.act === "actManage") {
   openActs();
   return;
  }
  if (d.act === "actAddTop") {
   const i = $("#f-newact");
   await actsChange(L => {
    const nm = (i && i.value || "").trim().replace(/\s+/g, " ").slice(0, 40) || nextActName(L.map(a => a.n));
    const o = {
     id: "a" + uid(),
     n: nm,
     p: ""
    };
    const tops = L.filter(a => !a.p);
    const lt = tops[tops.length - 1];
    if (lt && lt.n === "Epilogue") L.splice(L.indexOf(lt), 0, o); else L.push(o);
   });
   toast("Act added");
   return;
  }
  if (d.actsub !== undefined) {
   await actsChange(L => {
    const subs = L.filter(a => a.p === d.actsub);
    const o = {
     id: "a" + uid(),
     n: "Part " + (subs.length + 1),
     p: d.actsub
    };
    const last = subs.length ? L.indexOf(subs[subs.length - 1]) : L.findIndex(a => a.id === d.actsub);
    L.splice(last + 1, 0, o);
   });
   toast("Sub-tab added. Rename it in the box");
   return;
  }
  if (d.actmv !== undefined) {
   await actsChange(L => {
    const a = L.find(x => x.id === d.actmv);
    if (!a) return false;
    const sib = L.filter(x => (x.p || "") === (a.p || ""));
    const k = sib.indexOf(a), o = sib[k + +d.d];
    if (!o) return false;
    const i1 = L.indexOf(a), i2 = L.indexOf(o);
    L[i1] = o;
    L[i2] = a;
   });
   return;
  }
  if (d.actrm !== undefined) {
   const c = byId(curCamp());
   if (!c) return;
   const L0 = actList(c);
   const kids = L0.filter(a => a.p === d.actrm).map(a => a.id);
   const ids = [ d.actrm, ...kids ];
   const a0 = L0.find(a => a.id === d.actrm);
   const chs = all("story").filter(x => (x.campaignIds || []).includes(c.id) && ids.includes(x.act));
   if (chs.length && t.dataset.armed !== "1") {
    t.dataset.armed = "1";
    t.textContent = "Sure?";
    t.title = chs.length + " chapter" + (chs.length > 1 ? "s" : "") + (a0 && a0.p ? " move up to the main act" : " become Unsorted");
    toast(chs.length + " chapter" + (chs.length > 1 ? "s" : "") + (a0 && a0.p ? " will move to the main act" : " will be Unsorted") + ". Tap again to delete");
    return;
   }
   if (L0.filter(a => !a.p).length <= 1 && !(a0 && a0.p)) {
    toast("Keep at least one act");
    return;
   }
   if (state.example) await exitExample(false);
   for (const x of chs) await putItem(Object.assign({}, byId(x.id) || x, {
    act: a0 && a0.p ? a0.p : "",
    updated: Date.now()
   }), {
    noUndo: true
   });
   await actsChange(L => {
    for (let i = L.length - 1; i >= 0; i--) if (ids.includes(L[i].id)) L.splice(i, 1);
   });
   return;
  }
  if (d.act === "actReset") {
   const c = byId(curCamp());
   if (!c) return;
   const bad = all("story").filter(x => (x.campaignIds || []).includes(c.id) && x.act && !ACTS.includes(x.act));
   if (t.dataset.armed !== "1") {
    t.dataset.armed = "1";
    t.textContent = bad.length ? "Sure? " + bad.length + " chapters become Unsorted" : "Sure?";
    return;
   }
   if (state.example) await exitExample(false);
   for (const x of bad) await putItem(Object.assign({}, x, {
    act: "",
    updated: Date.now()
   }), {
    noUndo: true
   });
   await saveActs(c, null);
   render.keep = true;
   render();
   openActs();
   return;
  }
  if (d.act === "syncBackup") {
   backupAll();
   return;
  }
  if (d.act === "binOpen") {
   $("#sheetRoot").innerHTML = "";
   openBin();
   return;
  }
  if (d.act === "binRestore") {
   await binRestore(d.id);
   $("#sheetRoot").innerHTML = "";
   openBin();
   return;
  }
  if (d.act === "binPurge") {
   if (t.dataset.armed !== "1") {
    t.dataset.armed = "1";
    t.textContent = "Really delete?";
    return;
   }
   const b = source()[d.id];
   if (b) await delItem(b, {
    noUndo: true
   });
   $("#sheetRoot").innerHTML = "";
   openBin();
   return;
  }
  if (d.act === "syncRetry") {
   location.reload();
   return;
  }
  if (d.act === "leave" && curCamp()) {
   if (t.dataset.armed !== "1") {
    t.dataset.armed = "1";
    t.textContent = "Tap again to leave";
    return;
   }
   const c = byId(curCamp());
   if (!c) return;
   const o = JSON.parse(JSON.stringify(c));
   o.players = (o.players || []).filter(x => x !== state.me);
   await putItem(o);
   state.filter = "all";
   render();
   toast("You left " + o.title);
   return;
  }
  if (d.tab) {
   go(d.tab);
   return;
  }
  if (d.new) {
   if (d.new === "character" && window.CodexSheet) {
    window.CodexSheet.create();
    return;
   }
   openSheet(d.new);
   return;
  }
  if (d.branch) {
   e.stopPropagation();
   const p = byId(d.branch);
   openSheet("route", null, {
    parentId: d.branch,
    chapterId: p && p.chapterId || ""
   });
   return;
  }
  if (d.islt) {
   e.stopPropagation();
   window.CodexIslands.toggleFold(d.islt);
   render.keep = true;
   render();
   return;
  }
  if (d.islman) {
   e.stopPropagation();
   window.CodexIslands.manage("route", () => {
    const rs = all("route").filter(inFilter), ids = new Set(rs.map(r => r.id));
    return rs.filter(r => !r.parentId || !ids.has(r.parentId)).map(r => {
     const c = byId(r.chapterId);
     return {
      id: r.id,
      title: r.title || "Route",
      sub: c ? c.title : "",
      island: r.island
     };
    });
   });
   return;
  }
  if (d.chcol) {
   e.stopPropagation();
   colSet.has(d.chcol) ? colSet.delete(d.chcol) : colSet.add(d.chcol);
   colSave();
   render();
   return;
  }
  if (d.chcolall) {
   e.stopPropagation();
   const ids = all("story").filter(inFilter).filter(i => matchQ(i, "story")).map(i => i.id);
   ids.forEach(id => d.chcolall === "shut" ? colSet.add(id) : colSet.delete(id));
   colSave();
   render();
   return;
  }
  if (d.addroute) {
   e.stopPropagation();
   openSheet("route", null, {
    chapterId: d.addroute
   });
   return;
  }
  if (d.camp) {
   state.filter = d.camp;
   state.tab = "overview";
   state.codeQ = "";
   render();
   $("#main").scrollTop = 0;
   return;
  }
  if (d.flip !== undefined && !e.target.closest("[data-open]")) {
   const id = d.flip;
   state.flipped.has(id) ? state.flipped.delete(id) : state.flipped.add(id);
   t.parentElement.classList.toggle("on");
   return;
  }
  if (d.open) {
   e.stopPropagation();
   const i = byId(d.open);
   if (!i) return;
   if (i.kind === "character" && window.CodexSheet) {
    window.CodexSheet.open(i.id);
    return;
   }
   if (sheet) {
    await flush();
   }
   openSheet(i.kind, i.id);
   return;
  }
  if (d.cat) {
   state.loreCat = d.cat;
   render.keep = true;
   render();
   return;
  }
  if (d.ptab) {
   state.ptab = d.ptab;
   const st = $(".subtabs");
   if (st) {
    st.style.setProperty("--k", PTABS.findIndex(p => p[0] === d.ptab));
    st.querySelectorAll("button").forEach(b => b.classList.toggle("on", b === t));
   }
   setTimeout(() => {
    render.keep = true;
    render();
   }, 180);
   return;
  }
  if (d.hp) {
   const c = byId(d.hp);
   if (!c || !canEditItem(c)) return;
   const o = JSON.parse(JSON.stringify(c));
   const dd = +d.d;
   const before = +o.hp || 0;
   o.hp = Math.max(0, Math.min(+o.maxHp || 1, before + dd));
   if (o.hp === before) return;
   floatNum(t, (dd > 0 ? "+" : "") + (o.hp - before), dd > 0 ? "#2f5a43" : "#9c2f2a");
   const d2 = iniDoc();
   if ((d2.entries || []).some(e => e.charId === o.id)) {
    const n = JSON.parse(JSON.stringify(d2));
    n.entries.forEach(e => {
     if (e.charId === o.id) e.hp = o.hp;
    });
    await quick(n);
   }
   await quick(o);
   const el = document.querySelector(`[data-char="${CSS.escape(o.id)}"]`);
   if (el) el.classList.add(dd < 0 ? "hit" : "heal");
   if (before > 0 && o.hp === 0) toast(o.title + " is down");
   return;
  }
  if (d.ini && state.canWrite && iniCamp()) {
   const n = JSON.parse(JSON.stringify(iniDoc()));
   const es = sortedIni(n);
   if (d.ini === "next") {
    if (!es.length) return;
    n.turn = (n.turn || 0) + 1;
    if (n.turn >= es.length) {
     n.turn = 0;
     n.round = (n.round || 1) + 1;
     toast("Round " + n.round);
    }
   }
   if (d.ini === "prev") {
    if (!es.length) return;
    n.turn = (n.turn || 0) - 1;
    if (n.turn < 0) {
     if ((n.round || 1) > 1) {
      n.round--;
      n.turn = es.length - 1;
     } else n.turn = 0;
    }
   }
   if (d.ini === "party") {
    let added = 0;
    const ic = iniCamp();
    for (const c of all("character").filter(x => (x.campaignIds || []).includes(ic))) {
     if (n.entries.some(e => e.charId === c.id)) continue;
     n.entries.push({
      id: uid(),
      name: c.title,
      init: 1 + Math.floor(Math.random() * 20) + parseInt(mod((c.stats || {}).dex)),
      hp: +c.hp || 0,
      maxHp: +c.maxHp || 0,
      charId: c.id
     });
     added++;
    }
    toast(added ? `Rolled initiative for ${added}` : "Party already added");
   }
   if (d.ini === "clear") {
    if (t.dataset.armed !== "1") {
     t.dataset.armed = "1";
     t.textContent = "Tap again";
     return;
    }
    n.entries = [];
    n.round = 1;
    n.turn = 0;
    toast("Combat over");
   }
   await quick(n);
   return;
  }
  if ((d.inihp || d.iniroll || d.inidel) && state.canWrite && iniCamp()) {
   const n = JSON.parse(JSON.stringify(iniDoc()));
   const id = d.inihp || d.iniroll || d.inidel;
   const e = n.entries.find(x => x.id === id);
   if (!e) return;
   if (d.inihp) {
    const dd = +d.d;
    const b = +e.hp || 0;
    e.hp = Math.max(0, Math.min(+e.maxHp || 0, b + dd));
    if (e.hp === b) return;
    floatNum(t, (dd > 0 ? "+" : "") + dd, dd > 0 ? "#2f5a43" : "#9c2f2a");
    if (e.charId) {
     const c = byId(e.charId);
     if (c) await quick(Object.assign(JSON.parse(JSON.stringify(c)), {
      hp: e.hp
     }));
    }
   }
   if (d.iniroll) {
    const c = e.charId ? byId(e.charId) : null;
    const r = 1 + Math.floor(Math.random() * 20);
    e.init = r + (c ? parseInt(mod((c.stats || {}).dex)) : 0);
    floatNum(t, "🎲" + r, "#b8862b");
   }
   if (d.inidel) {
    const cur = sortedIni(n)[n.turn || 0];
    n.entries = n.entries.filter(x => x.id !== id);
    const ns = sortedIni(n);
    n.turn = Math.max(0, cur && cur.id !== id ? ns.findIndex(x => x.id === cur.id) : Math.min(n.turn || 0, ns.length - 1));
   }
   await quick(n);
   return;
  }
  if (sheet && t.closest(".sheet") && !bundle) {
   const w = sheet.w;
   if (d.seg !== undefined && state.canWrite) {
    w[d.seg] = d.v;
    if (w.kind == "route") {
     if (d.seg === "parentId" && d.v) {
      const p = byId(d.v);
      if (p && p.chapterId) w.chapterId = p.chapterId;
     }
     if (d.seg === "chapterId" && w.parentId) {
      const p = byId(w.parentId);
      if (p && p.chapterId !== d.v) w.parentId = "";
     }
    }
    touch(true);
    return;
   }
   if (d.rank && state.canWrite) {
    w.rank = +d.rank === w.rank ? 0 : +d.rank;
    touch(true);
    return;
   }
   if (d.link && state.canWrite) {
    w.links = w.links || [];
    w.links = w.links.includes(d.link) ? w.links.filter(x => x !== d.link) : [ ...w.links, d.link ];
    touch(true);
    return;
   }
   if (d.campT && state.canWrite) {
    const ids = w.campaignIds || [];
    w.campaignIds = ids.includes(d.campT) ? ids.filter(x => x !== d.campT) : [ ...ids, d.campT ];
    touch(true);
    return;
   }
   if (d.deltrait !== undefined) {
    w.traits.splice(+d.deltrait, 1);
    touch(true);
    return;
   }
   if (d.stepdone && state.canWrite) {
    const s = w.steps.find(x => x.id === d.stepdone);
    s.done = !s.done;
    if (s.done && w.status === "open") w.status = "active";
    if (w.steps.length && w.steps.every(x => x.done) && w.status !== "done") {
     w.status = "done";
     toast("Quest complete");
    }
    touch(true);
    return;
   }
   if (d.stepbranch) {
    w.steps.push({
     id: uid(),
     text: "",
     done: false,
     parent: d.stepbranch,
     choice: ""
    });
    touch(true);
    focusLast("[data-stepchoice]");
    return;
   }
   if (d.stepdel) {
    const kill = new Set([ d.stepdel ]);
    let grew = true;
    while (grew) {
     grew = false;
     for (const s of w.steps) if (kill.has(s.parent) && !kill.has(s.id)) {
      kill.add(s.id);
      grew = true;
     }
    }
    w.steps = w.steps.filter(s => !kill.has(s.id));
    touch(true);
    return;
   }
   if (d.stp && state.canWrite) {
    const dd = +d.d, f = d.stp;
    if (f.startsWith("stats.")) {
     const s = f.slice(6);
     w.stats[s] = Math.max(1, Math.min(30, (+w.stats[s] || 10) + dd));
    } else if (f.startsWith("slot.")) {
     const j = +f.slice(5);
     const sl = w.slots[j];
     sl.max = Math.max(0, Math.min(9, sl.max + dd));
     sl.used = Math.min(sl.used, sl.max);
     while (w.slots.length && w.slots[w.slots.length - 1].max === 0) w.slots.pop();
    } else {
     const lim = {
      level: [ 1, 20 ],
      ac: [ 0, 40 ],
      hp: [ 0, +w.maxHp || 1 ],
      maxHp: [ 1, 999 ]
     }[f];
     w[f] = Math.max(lim[0], Math.min(lim[1], (+w[f] || 0) + dd));
     if (f === "maxHp" && +w.hp > w.maxHp) w.hp = w.maxHp;
    }
    touch(true);
    return;
   }
   if (d.pip && state.canWrite) {
    const [j, p] = d.pip.split(":").map(Number);
    const sl = w.slots[j];
    sl.used = p < sl.used ? p : p + 1;
    touch(true);
    return;
   }
   const a = d.act;
   if (a === "addSlot") {
    w.slots.push({
     max: 2,
     used: 0
    });
    touch(true);
    return;
   }
   if (a === "rest") {
    w.slots.forEach(s => s.used = 0);
    w.hp = w.maxHp;
    touch(true);
    toast("Long rest: HP and slots restored");
    return;
   }
   if (a === "addTrait") {
    w.traits.push("");
    touch(true);
    focusLast("[data-trait]");
    return;
   }
   if (a === "addStep") {
    w.steps.push({
     id: uid(),
     text: "",
     done: false,
     parent: ""
    });
    touch(true);
    focusLast("[data-steptext]");
    return;
   }
   if (a === "secret") {
    w.secret = !w.secret;
    touch(true);
    toast(w.secret ? "Hidden from players" : "Visible to players");
    return;
   }
   if (a === "close") {
    closeSheet();
    return;
   }
   if (a === "del") {
    if (t.dataset.armed !== "1") {
     t.dataset.armed = "1";
     t.textContent = "Tap again to delete";
     return;
    }
    const it = byId(w.id);
    clearTimeout(saveT);
    sheet = null;
    $("#sheetRoot").innerHTML = "";
    if (it) {
     await exitExample();
     const binExtra = {};
     if (it.kind === "campaign") binExtra.relinked = Object.values(source()).filter(o => o.kind !== "bin" && (o.campaignIds || []).includes(it.id)).map(o => o.id);
     if (it.kind === "route") binExtra.kids = all("route").filter(o => o.parentId === it.id).map(o => o.id);
     binExtra.linkedFrom = all("story").filter(o => (o.links || []).includes(it.id)).map(o => o.id);
     if (it.kind === "campaign") {
      for (const o of Object.values(source())) if (o.kind !== "bin" && (o.campaignIds || []).includes(it.id)) await putItem(Object.assign({}, o, {
       campaignIds: o.campaignIds.filter(c => c !== it.id)
      }));
      state.filter = "all";
     }
     if (it.kind === "route") for (const o of all("route")) if (o.parentId === it.id) await putItem(Object.assign({}, o, {
      parentId: it.parentId || ""
     }));
     for (const o of all("story")) if ((o.links || []).includes(it.id)) await putItem(Object.assign({}, o, {
      links: o.links.filter(x => x !== it.id)
     }));
     await delItem(it, {
      binExtra: binExtra
     });
    }
    render();
    toast("Deleted · find it in Recently deleted");
    return;
   }
  }
  if (bundle) {
   if (d.pick) {
    bundle.picked.has(d.pick) ? bundle.picked.delete(d.pick) : bundle.picked.add(d.pick);
    t.classList.toggle("on");
    return;
   }
   if (d.act === "saveB") {
    saveBundle();
    return;
   }
   if (d.act === "closeB") {
    bundle = null;
    $("#sheetRoot").innerHTML = "";
    return;
   }
  }
  const a = d.act;
  if (a === "preview") {
   state.preview = curCamp();
   state.role = "player";
   state.isDM = false;
   state.tab = "overview";
   setSync();
   render();
   $("#main").scrollTop = 0;
   return;
  }
  if (a === "endPreview") {
   endPreview();
   return;
  }
  if (a === "back") {
   if (state.preview) {
    endPreview();
    return;
   }
   state.filter = "all";
   render();
   $("#main").scrollTop = 0;
  }
  if (a === "bundle") {
   const c = byId(curCamp());
   if (c) openBundle(c);
  }
  if (a === "keepEx") {
   await exitExample();
   render();
   toast("Example kept");
  }
  if (a === "blank") {
   state.example = false;
   setNoEx();
   state.filter = "all";
   render();
  }
 });
 function focusLast(sel) {
  setTimeout(() => {
   const els = document.querySelectorAll(".sheet " + sel);
   const el = els[els.length - 1];
   el && el.focus();
  }, 30);
 }
 document.addEventListener("pointerdown", e => {
  if (e.target.id === "sheetBg") {
   if (bundle) {
    bundle = null;
    $("#sheetRoot").innerHTML = "";
   } else closeSheet();
  }
 });
 document.addEventListener("input", e => {
  const t = e.target, d = t.dataset;
  if (t.id && t.id.startsWith("search-")) {
   const tab = t.id.slice(7);
   state.q[tab] = t.value;
   const pos = t.selectionStart;
   render.keep = true;
   render();
   const s = $("#" + t.id);
   if (s) {
    s.focus();
    try {
     s.setSelectionRange(pos, pos);
    } catch (_) {}
   }
   return;
  }
  if (t.id === "codeq") {
   state.codeQ = t.value;
   const c = byId(curCamp());
   const r = $("#codeRes");
   if (c && r) r.innerHTML = codeResults(c);
   return;
  }
  if (!sheet) return;
  const w = sheet.w;
  if (d.f) {
   w[d.f] = t.value;
   touch();
  } else if (d.trait !== undefined) {
   w.traits[+d.trait] = t.value;
   touch();
  } else if (d.steptext) {
   w.steps.find(s => s.id === d.steptext).text = t.value;
   touch();
  } else if (d.stepchoice) {
   w.steps.find(s => s.id === d.stepchoice).choice = t.value;
   touch();
  }
 });
 document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
   if (bundle) {
    bundle = null;
    $("#sheetRoot").innerHTML = "";
   } else closeSheet();
   return;
  }
  if (e.key === "Enter") {
   const t = e.target;
   if (t.dataset && t.dataset.trait !== undefined) {
    e.preventDefault();
    sheet.w.traits.push("");
    touch(true);
    focusLast("[data-trait]");
    return;
   }
   if (t.dataset && t.dataset.steptext) {
    e.preventDefault();
    const s = sheet.w.steps.find(x => x.id === t.dataset.steptext);
    sheet.w.steps.push({
     id: uid(),
     text: "",
     done: false,
     parent: s ? s.parent || "" : ""
    });
    touch(true);
    focusLast("[data-steptext]");
    return;
   }
   if (t.matches && t.matches("[data-open],[data-flip]") && t === e.target && t.tagName !== "BUTTON") {
    e.preventDefault();
    t.click();
   }
  }
 });
 document.addEventListener("submit", async e => {
  if (e.target.id !== "addmon" || !iniCamp()) return;
  e.preventDefault();
  const name = $("#mon-name").value.trim();
  if (!name) {
   $("#mon-name").focus();
   return;
  }
  const iv = $("#mon-init").value, hv = $("#mon-hp").value;
  const n = JSON.parse(JSON.stringify(iniDoc()));
  const cur = sortedIni(n)[n.turn || 0];
  const roll = iv === "" ? 1 + Math.floor(Math.random() * 20) : +iv;
  n.entries.push({
   id: uid(),
   name: name,
   init: roll,
   hp: hv === "" ? 0 : +hv,
   maxHp: hv === "" ? 0 : +hv,
   mon: true
  });
  if (cur) n.turn = sortedIni(n).findIndex(x => x.id === cur.id);
  await quick(n);
  if (iv === "") toast(name + " rolled " + roll);
  const f = $("#mon-name");
  if (f) f.focus();
 });
 let sx = null, sy = null;
 const mm = $("#main");
 mm.addEventListener("touchstart", e => {
  if (e.target.closest(".tree,.cats,.hscroll,.qrow,#mapHost,input,textarea")) return sx = null;
  sx = e.touches[0].clientX;
  sy = e.touches[0].clientY;
 }, {
  passive: true
 });
 mm.addEventListener("touchend", e => {
  if (sx == null || state.filter === "all") return;
  const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
  if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.8) {
   const T = tabs();
   const i = T.findIndex(t => t[0] === state.tab);
   const n = T[i + (dx < 0 ? 1 : -1)];
   if (n) go(n[0]);
  }
  sx = null;
 }, {
  passive: true
 });
 function endPreview() {
  const c = state.preview;
  state.preview = null;
  state.role = "dm";
  state.isDM = true;
  state.filter = c || "all";
  state.tab = "overview";
  setSync();
  render();
  $("#main").scrollTop = 0;
 }
 function showStart() {
  const st = $("#start");
  st.hidden = false;
  st.classList.remove("out");
  st.innerHTML = `<div class="st-in"><svg class="st-d20" viewBox="0 0 100 100" aria-hidden="true"><polygon points="50,4 92,28 92,72 50,96 8,72 8,28" fill="#3d2e22" stroke="#b8862b" stroke-width="4"/><polygon points="50,22 76,66 24,66" fill="none" stroke="#e9c46a" stroke-width="3"/><path d="M50 4 50 22M92 28 76 66M8 28 24 66M50 96 24 66M50 96 76 66M8 72 24 66M92 72 76 66M8 28 50 22M92 28 50 22" stroke="#e9c46a" stroke-width="2" opacity=".55"/><text x="50" y="58" text-anchor="middle" font-family="Cinzel" font-size="20" fill="#e9c46a">20</text></svg>\n <h1>Campaign Codex</h1><div style="height:18px"></div><div class="st-q">CHOOSE YOUR ROLE</div>\n <div class="roles"><button class="rolecard dm" data-role="dm"><div class="ri">${S('<path d="M3 18h18l-2-10-4 4-3-6-3 6-4-4z"/><path d="M5 21h14"/>')}</div><h2>Dungeon Master</h2><ul><li>Story, lore, routes &amp; quests</li><li>Add players by PlayerCode</li><li>DM-only secrets</li></ul></button>\n <button class="rolecard pl" data-role="player"><div class="ri">${IC.sword}</div><h2>Player</h2><ul><li>Your PlayerCode</li><li>Character sheets</li><li>Journal &amp; initiative</li></ul></button></div>\n </div>`;
 }
 function pickRole(r, el) {
  if (el) el.classList.add("picked");
  setTimeout(() => {
   state.role = r;
   state.isDM = r === "dm";
   try {
    localStorage.setItem(LKEY + "-role", r);
   } catch (e) {}
   state.filter = "all";
   calcExample();
   setSync();
   go("overview");
   const st = $("#start");
   st.classList.add("out");
   setTimeout(() => {
    st.hidden = true;
   }, 350);
  }, 280);
 }
 function go(tab) {
  if (!tabs().find(t => t[0] === tab)) tab = "overview";
  state.tab = tab;
  if (location.hash !== "#" + tab) {
   try {
    history.replaceState(null, "", "#" + tab);
   } catch (_) {
    location.hash = tab;
   }
  }
  render();
  $("#main").scrollTop = 0;
 }
 window.addEventListener("hashchange", () => {
  const h = location.hash.slice(1);
  if (h && h !== state.tab) go(h);
 });
 const h0 = location.hash.slice(1);
 if (TABS.find(t => t[0] === h0)) state.tab = h0;
 const THEMES = [ {
  id: "parchment",
  name: "Old Parchment",
  tag: "Candlelit tavern table",
  dark: false,
  v: {
   parch: "#f3e9d2",
   parch2: "#eadcbc",
   card: "#fbf5e6",
   ink: "#2b2118",
   ink2: "#4a3d2e",
   muted: "#7a6a55",
   line: "#d4c29c",
   leather: "#2e2219",
   green: "#2f5a43",
   gold: "#b8862b",
   wax: "#9c2f2a",
   glow1: "#fbf3df",
   glow2: "#e6d4ad",
   track: "#e3d6b8",
   board: "#8a6a48",
   board2: "#5e4630",
   okbg: "#e3ecd9",
   waxbg: "#f6e2dc",
   monbg: "#f6e6e0",
   onacc: "#f6eedb"
  }
 }, {
  id: "dungeon",
  name: "Dungeon Night",
  tag: "Torches in the dark",
  dark: true,
  v: {
   parch: "#1b1920",
   parch2: "#26232d",
   card: "#2a2632",
   ink: "#ece4d4",
   ink2: "#cbbfae",
   muted: "#9d93a8",
   line: "#3f3849",
   leather: "#0f0d12",
   green: "#d9a845",
   gold: "#e0b454",
   wax: "#d0574d",
   glow1: "#2a2436",
   glow2: "#17141c",
   track: "#3a3444",
   board: "#3b2d22",
   board2: "#21180f",
   okbg: "#3a3220",
   waxbg: "#3e2226",
   monbg: "#3a2428",
   onacc: "#1b1408"
  }
 }, {
  id: "grove",
  name: "Elven Grove",
  tag: "Moss, moonlight, old trees",
  dark: false,
  v: {
   parch: "#e6eedd",
   parch2: "#d3e0c4",
   card: "#f5f9ef",
   ink: "#1d2c20",
   ink2: "#33463a",
   muted: "#5c705e",
   line: "#b3c7a2",
   leather: "#1d3527",
   green: "#2f6b48",
   gold: "#9a7d22",
   wax: "#8a3a52",
   glow1: "#f4f9ec",
   glow2: "#c9dbb5",
   track: "#cfdcc0",
   board: "#6e7a4a",
   board2: "#46512c",
   okbg: "#d6e8cf",
   waxbg: "#efdde3",
   monbg: "#efe0e2",
   onacc: "#f2f8ea"
  }
 }, {
  id: "infernal",
  name: "Infernal Pact",
  tag: "Brimstone and contracts",
  dark: true,
  v: {
   parch: "#1c1111",
   parch2: "#2a1717",
   card: "#2e1a1a",
   ink: "#f3e2d6",
   ink2: "#d8bfb2",
   muted: "#b08a7e",
   line: "#4f2b29",
   leather: "#110707",
   green: "#e0662e",
   gold: "#eaa53c",
   wax: "#ff5a45",
   glow1: "#3a1a16",
   glow2: "#140909",
   track: "#442624",
   board: "#3d1f17",
   board2: "#210d09",
   okbg: "#40261a",
   waxbg: "#4a1d1b",
   monbg: "#45201f",
   onacc: "#1c0c06"
  }
 }, {
  id: "frost",
  name: "Frostpeak",
  tag: "Ice halls of the north",
  dark: false,
  v: {
   parch: "#e8eff5",
   parch2: "#d3e0ea",
   card: "#f7fbfd",
   ink: "#1b2935",
   ink2: "#33475a",
   muted: "#5c7284",
   line: "#b3c7d6",
   leather: "#1a2b3c",
   green: "#2b6687",
   gold: "#a07c2c",
   wax: "#8a2f4a",
   glow1: "#fafdff",
   glow2: "#c8d9e6",
   track: "#d0dde7",
   board: "#5d7385",
   board2: "#3a4d5e",
   okbg: "#d5e6ef",
   waxbg: "#efdde3",
   monbg: "#eee0e5",
   onacc: "#f2f8fc"
  }
 }, {
  id: "abyss",
  name: "Sunken Abyss",
  tag: "Drowned temples, glowing deep",
  dark: true,
  v: {
   parch: "#0f2026",
   parch2: "#152d35",
   card: "#18333c",
   ink: "#e0efe9",
   ink2: "#bcd5cd",
   muted: "#86a9a3",
   line: "#284a53",
   leather: "#07141a",
   green: "#4fc1a8",
   gold: "#e0bb5e",
   wax: "#e2735a",
   glow1: "#1b3b44",
   glow2: "#0a171c",
   track: "#244148",
   board: "#1f3a3f",
   board2: "#0f2226",
   okbg: "#1d3d39",
   waxbg: "#3b2a28",
   monbg: "#352a2a",
   onacc: "#05211b"
  }
 } ];
 function applyTheme(id, anim) {
  const t = THEMES.find(x => x.id === id) || THEMES[0];
  const r = document.documentElement;
  if (anim) {
   document.body.classList.add("theming");
   setTimeout(() => document.body.classList.remove("theming"), 600);
  }
  for (const [k, v] of Object.entries(t.v)) r.style.setProperty("--" + k, v);
  r.style.colorScheme = t.dark ? "dark" : "light";
  const m = document.querySelector('meta[name="theme-color"]');
  state.theme = t.id;
  try {
   localStorage.setItem(LKEY + "-theme", t.id);
  } catch (e) {}
 }
 function openThemes() {
  if (sheet) return;
  bundle = null;
  $("#sheetRoot").innerHTML = `<div class="sheet-bg" id="sheetBg"><div class="sheet" role="dialog" aria-modal="true" aria-label="Themes" style="--kc:var(--gold)"><div class="s-top"><span class="s-kind">THEMES</span><button type="button" class="x" data-act="closeT" aria-label="Close">×</button></div><div class="themes">${THEMES.map((t, i) => `<button type="button" class="tcard${t.id === state.theme ? " on" : ""}" style="--i:${i}" data-theme="${t.id}"><div class="tprev" style="background:${t.v.parch}"><div class="tb" style="background:${t.v.leather};border-bottom:2px solid ${t.v.gold}"></div><div class="tc2" style="background:${t.v.card};border-color:${t.v.line}"><span class="dot" style="background:${t.v.green}"></span><span class="dot" style="background:${t.v.gold}"></span><span class="dot" style="background:${t.v.wax}"></span><span class="ln2" style="background:${t.v.ink}"></span></div></div><div class="tname"><span>${t.name}</span>${t.id === state.theme ? "✓" : ""}</div></button>`).join("")}</div></div></div>`;
 }
 try {
  applyTheme(localStorage.getItem(LKEY + "-theme") || "parchment");
 } catch (e) {
  applyTheme("parchment");
 }
 document.addEventListener("change", e => {
  const id = e.target && e.target.dataset && e.target.dataset.actname;
  if (id === undefined) return;
  const v = e.target.value.trim().replace(/\s+/g, " ").slice(0, 40);
  if (!v) {
   openActs();
   return;
  }
  actsChange(L => {
   const a = L.find(x => x.id === id);
   if (!a || a.n === v) return false;
   a.n = v;
  });
 });
 document.addEventListener("keydown", e => {
  if (e.key !== "Enter" || !e.target) return;
  if (e.target.dataset && e.target.dataset.actname !== undefined) {
   e.preventDefault();
   e.target.blur();
  } else if (e.target.id === "f-newact") {
   e.preventDefault();
   const b = document.querySelector("[data-act=actAddTop]");
   if (b) b.click();
  }
 });
 $("#themeBtn").addEventListener("click", openThemes);
 $("#sync").addEventListener("click", openSync);
 $("#undoBtn").addEventListener("click", () => undoStep(false));
 $("#redoBtn").addEventListener("click", () => undoStep(true));
 window.Codex = {
  rich: rich,
  plain: plain,
  goLink: goLink,
  state: state,
  all: all,
  byId: byId,
  putItem: putItem,
  delItem: delItem,
  recordUndo: recordUndo,
  undo: () => undoStep(false),
  esc: esc,
  uid: uid,
  toast: toast,
  exitExample: exitExample,
  curCamp: curCamp,
  CLASS_COL: CLASS_COL,
  render: render,
  LKEY: LKEY,
  pname: pname,
  STATS: STATS,
  mod: mod,
  canEditItem: canEditItem,
  canCreate: canCreate,
  quick: quick,
  myName: () => {
   const c = all("character").find(x => x.createdBy === state.me && (x.campaignIds || []).includes(curCamp()));
   return state.role === "dm" ? "DM" : c ? c.title : pname(state.me);
  },
  onMapReady: () => {
   if (state.tab === "map" && state.filter !== "all") {
    render.keep = true;
    render();
   }
  }
 };
 if (!state.role) showStart();
 renderTabs();
 setSync();
 initCloud();
})();