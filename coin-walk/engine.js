// Coin Walk engine: the whole game as a state machine. No DOM, no canvas, no storage.
// The UI sends actions with dispatch(); the engine changes state and returns events the UI can show.
// Every player document carries a revision number (rev): a copy from the database only replaces the
// player if it is newer, so an old echo can never wipe a coin you just found.
(function (root) {
  "use strict";
  const D = typeof module !== "undefined" && module.exports ? require("./data.js") : root.CoinData;
  const { OBSTACLES, DAILIES, HISTORY, ROLL_SIZE, ROLLS_A_DAY, ROLL_FINDS, FOLDERS, folderById, SHOW_EVERY, RIBBONS, MONEY, ARCS, POCKET, FOREIGN_CHANCE, PUN_NAMES, STORY, CHANGE_TYPES, changeTypeById, PET_FOOD, PET_NAMES, TRASH, trashById, COINS, CITIES, cityById, byId, CHANGE, SPAWN, ITEMS, itemById, RANKS, SNACKS, snackById, JUNK, junkById, WARDROBE, STORIES, SEASONS, WEATHER, ERAS, NOW } = D;
  // ---- back pressure: the game pushes back so it never gets too easy ----
  const SHOP_PAYS = .8;           // the Coin Shop keeps 20%, like a real dealer
  const UPKEEP = .01;             // homes and rides cost 1% of their price every night
  const JUNK_WEIGHT = 22;         // how often a shiny thing turns out to be junk
  const TRASH_WEIGHT = 30;        // litter: lots of it, and it all takes up room in your pockets
  const POCKETS = 120;            // grams your pockets hold before you have to go home and empty out (purses and bags add more)
  const MAX_ADOPT = 3;            // pets you can take home
  const POO_DELAY = 4;            // stepping in dog poo: 4 seconds cleaning your shoe
  const CAR_GAP = 175;            // cars in a lane stay at least this far apart (front to front)
  const HOME_TRIP = 20;           // walking home to empty your pockets and back costs 20 seconds of daylight
  const CAR_FARE = { home: 5.85, place: 5.85, city: 9.85 };   // calling a car: quick but not free (your own car comes for free)
  const THIEF_STEALS = .12;       // a pickpocket grabs 12% of your cash (a purse protects you)
  const HOSPITAL = .15;           // walking into the street without looking: 15% of cash, at least $20
  const PAST_LUCK = 1.6;          // in the past, old coins are just pocket money: rare ones turn up more often
  const PAST_HOTEL = .1;          // …but every night in the past costs 10% of the time machine ticket

  // ---- constants of the world ----
  const DAY = 150;            // seconds of daylight
  const WALK = 85;            // street pixels per second on foot
  const LOT = 190;            // width of one building lot
  const REACH = 110;          // how far from the kid a coin can be grabbed
  const PARALLAX = .6;        // buildings move slower than the sidewalk

  // ---- which actions each mode accepts: anything else is rejected ----
  const ALWAYS = ["VIEW", "TICK", "REMOTE_PLAYER", "FILL_FOLDER"];
  const MODES = {
    pick: ["SELECT_PLAYER", "ADD_PLAYER"],
    walk: ["WALK", "WALK_TO", "PET", "HOP", "TAP_COIN", "GO_HOME", "OPEN_TRIP", "ENTER", "OPEN_COIN", "TOGGLE_HAVE", "SWITCH_PLAYER", "LOOK", "SHOO", "OPEN_CLOSET"],
    hospital: ["OK"],
    trip: ["GO_HOME", "RIDE", "LEAVE", "SWITCH_PLAYER"],
    talk: ["NEXT", "SWITCH_PLAYER"],
    closet: ["WEAR", "LEAVE"],
    vending: ["CHECK_SLOT", "BUY_SNACK", "GRAB_SNACK", "VEND_INSERT", "VEND_CODE", "VEND_REFUND", "LEAVE", "SWITCH_PLAYER"],
    card: ["CLOSE", "TOGGLE_HAVE", "FLIP"],
    shop: ["SELL", "SELL_ALL_BUT_BEST", "BUY_COIN", "EXHIBIT", "BUY_ROLL", "LEAVE", "OPEN_COIN", "SWITCH_PLAYER"],
    store: ["BUY", "STORE_TAB", "RETURN_BOTTLES", "LEAVE", "SWITCH_PLAYER"],
    airport: ["FLY", "TIME_TRAVEL", "LEAVE", "SWITCH_PLAYER"],
    booth: ["TIME_TRAVEL", "LEAVE", "SWITCH_PLAYER"],
    night: ["SLEEP", "SWITCH_PLAYER", "OPEN_CLOSET", "ADOPT", "REHOME"],
  };

  // ---- helpers ----
  const pid = (name) => "p-" + String(name).trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 24);
  // your kid's looks come from your name: the same name always gives the same kid (hair colour, hair style, first shirt and trousers).
  // Skin is the same for everyone for now: that one should be your own choice, not a roll of the dice.
  const HAIR = ["#5a3a1a", "#2a1a10", "#8a5a2a", "#c89a3a", "#a03a1a", "#1a1a1a"], HAIR_STYLES = ["short", "spiky", "bob", "curly"];
  function lookOf(name) { let h = 2166136261; for (const ch of String(name || "").trim().toLowerCase()) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return { hair: HAIR[h % HAIR.length], style: HAIR_STYLES[(h >>> 5) % HAIR_STYLES.length], shirt: (h >>> 9) % WARDROBE.shirt.length, pants: (h >>> 13) % WARDROBE.pants.length }; }
  const blank = (name) => ({ name, cash: 0, coins: {}, have: {}, items: {}, junk: {}, wear: { shirt: lookOf(name).shirt, pants: lookOf(name).pants, hat: "auto", shades: true, chain: true, suit: true }, day: 1, best: null, city: "home", visited: { home: true }, change: 0, lost: 0, rev: 0, year: null, safe: 0, pets: [], faces: {}, flips: { heads: 0, tails: 0 }, purse: [] });
  function normalize(doc) { const b = blank(doc.name || "Player"); const p = Object.assign(b, doc); p.coins = p.coins || {}; p.have = p.have || {}; p.items = p.items || {}; p.visited = p.visited || { home: true }; p.junk = p.junk || {}; p.wear = Object.assign({ shirt: 0, pants: 0, hat: "auto", shades: true, chain: true, suit: true }, p.wear || {}); p.city = cityById[p.city] ? p.city : "home"; p.rev = p.rev || 0; p.year = Number.isInteger(p.year) && p.year >= MIN_YEAR && p.year < NOW ? p.year : null; p.safe = p.safe || 0; p.pets = Array.isArray(p.pets) ? p.pets : []; p.faces = p.faces || {}; p.flips = Object.assign({ heads: 0, tails: 0 }, p.flips || {}); p.purse = Array.isArray(p.purse) ? p.purse.filter((c) => c && c.v > 0) : [];
    for (const k of ["cash", "safe", "lost", "change"]) if (!Number.isFinite(p[k])) p[k] = 0;   // repair a wallet broken by the old backpack bug
    return p; }
  const round2 = (v) => Math.round(v * 100) / 100;
  const stat = (p, k) => (p.stats && p.stats[k]) || 0;
  const arcOf = (p) => ARCS[(p && p.story && p.story.arc) || 0] || STORY;
  // the story can turn up what a chapter is about: more pickpockets during a shoo chapter, more poo during a hop chapter
  const goalNow = (s, p) => (s.storyOn && p && p.story && !p.story.finished && (arcOf(p).chapters[p.story.ch] || {}).goal) || {};
  const TARGET_BOOST = 5;
  // pickpockets get better at hiding as the days go by: 0 = striped shirt and mask, 1 = ordinary coat with a mask and a striped scarf,
  // 2 = dressed like a local, no mask, only striped socks. They ALWAYS wear something striped: that's how you spot them.
  const thiefLevel = (s, p) => (goalNow(s, p).type === "shoo" ? 0 : Math.min(2, Math.floor((p.day - 1) / 6)));
  const thiefGuise = (s, p) => { const y = yearOf(p); return y < 1910 ? "tophat" : y < 1940 ? "flatcap" : y < 1970 ? "fedora" : ({ nyc: "cap", london: "bowler", paris: "beret", tokyo: "camera", toronto: "toque", mexico: "balloons", sydney: "sunhat" })[p.city] || "hoodie"; };
  // how sharp you look: one point for each bit of finery you own (cap, shades, sneakers, chain, suit, top hat, crown)
  const STYLE_ITEMS = ["cap", "shades", "kicks", "chain", "suit", "tophat", "crown"], styleOf = (p) => STYLE_ITEMS.filter((id) => p.items[id]).length;
  const hasCat = (s, p) => (p.pets || []).some((x) => x.kind === "cat") || ((s.world && s.world.animals) || []).some((a) => a.follow && a.kind === "cat");
  const CAT_LUCK = 1.3;   // a cat at your side (following you, or adopted) makes rare coins turn up 30% more often
  function bump(p, k, n = 1) { (p.stats || (p.stats = {}))[k] = stat(p, k) + n; }
  // money: cash in your wallet (pickpockets and hospital bills come out of this) plus cash in your safe (safe from both)
  const funds = (p) => round2(p.cash + (p.safe || 0));
  // ---- the wallet: dollar bills plus real coins. Every coin keeps its design and year (p.purse); p.cash is the total of both ----
  // Old or silver coins are collectible: shops never spend them for you
  const OLD_KINDS = new Set(["indianc", "wheatc", "shieldn", "libertyn", "buffalon", "seatedd", "barberd", "mercuryd", "seatedq", "barberq", "slqq", "caoldcent", "ukoldpenny", "ukshilling", "froldfranc", "frfranc", "frcentimes", "jpsen", "mxcentavos", "auoldpenny"]);
  const curOf = (c) => c.c || "us";   // which country's money a coin in your purse is
  const localCur = () => (RNG_STATE && city(RNG_STATE).cur) || "us";
  // vending machines take this country's coins, but not the very smallest one (no pennies)
  const vendTakes = (c) => curOf(c) === localCur() && c.d !== POCKET[localCur()][0].d;
  const spendableCoin = (c) => !collectible(c) && curOf(c) === localCur();   // shops here only take this country's money, and never your old coins
  const collectible = (c) => OLD_KINDS.has(c.k) || ((c.d === "10¢" || c.d === "25¢") && c.y < 1965);
  const purseTotal = (p) => round2((p.purse || []).reduce((a, c) => a + c.v, 0));
  const billsOf = (p) => Math.max(0, round2(p.cash - purseTotal(p)));
  const spendable = (p) => round2(billsOf(p) + (p.safe || 0) + (p.purse || []).filter(spendableCoin).reduce((a, c) => a + c.v, 0));
  const afford = (p, amt) => spendable(p) >= amt - 1e-9;
  const coinRec = (m, face, g) => ({ k: m.kind, d: m.d, v: m.v, y: m.year, f: face || "heads", c: m.cur || "us", g: g == null ? 1 : g });
  const DENOMS = [["25¢", 25], ["10¢", 10], ["5¢", 5], ["1¢", 1]];
  let RNG_STATE = null;   // the state whose dice make the change (set for each action)
  function giveChange(p, amt) {   // change in the local coins, biggest first (a remainder smaller than the smallest local coin is rounded away, like real shops do)
    const cur = localCur(), list = POCKET[cur].slice().sort((a, b) => b.v - a.v), out = []; let left = Math.round(amt * 100);
    for (const base of list) { const cents = Math.round(base.v * 100); while (left >= cents) { left -= cents; out.push(coinRec(RNG_STATE ? makeChange(RNG_STATE, base, cur) : Object.assign({ kind: null, year: NOW, cur }, base))); } }
    p.purse.push(...out); p.cash = round2(p.cash + out.reduce((a, c) => a + c.v, 0)); return out; }
  // paying: whole dollars from your wallet (then your safe), coins only if you're out of bills (never collectible ones). Change comes back as coins
  function spend(p, amt) {
    amt = round2(amt); if (amt <= 0) return [];
    const pool = billsOf(p) + (p.safe || 0); let dollars = Math.min(pool, Math.ceil(amt - 1e-9)); let fromCoins = 0; const used = [];
    if (dollars < amt - 1e-9) { const ord = p.purse.filter(spendableCoin).sort((a, b) => b.v - a.v); for (const c of ord) { if (dollars + fromCoins >= amt - 1e-9) break; used.push(c); fromCoins = round2(fromCoins + c.v); } }
    const fromWallet = Math.min(billsOf(p), dollars); p.cash = round2(p.cash - fromWallet); p.safe = round2((p.safe || 0) - (dollars - fromWallet));
    for (const c of used) { p.purse.splice(p.purse.indexOf(c), 1); p.cash = round2(p.cash - c.v); }
    const over = round2(dollars + fromCoins - amt); return over > 0 ? giveChange(p, over) : [];
  }
  // money taken from you (pickpockets, the hospital): bills first, then coins
  function takeCash(p, amt) { amt = round2(Math.min(amt, p.cash)); const b = Math.min(billsOf(p), amt); p.cash = round2(p.cash - b); let left = round2(amt - b); const cs = p.purse.slice().sort((a, b2) => a.v - b2.v); for (const c of cs) { if (left <= 0) break; p.purse.splice(p.purse.indexOf(c), 1); p.cash = round2(p.cash - c.v); left = round2(left - c.v); } return amt; }
  function vendBack(p, m) {
    const amount = round2(m.credit || 0); if (!amount) { m.inserted = []; return { amount: 0, coins: [] }; }
    const back = (m.inserted || []).slice(); let left = amount; const coins = [];
    for (const it of back) { left = round2(left - it.v); p.cash = round2(p.cash + it.v); if (!it.bill) { p.purse.push(it); coins.push(it); } }
    if (left > 0) coins.push(...giveChange(p, left));
    m.credit = 0; m.inserted = []; return { amount, coins };
  }
  function stash(p) { const m = billsOf(p); if (!p.items.safe || m <= 0) return 0; p.safe = round2((p.safe || 0) + m); p.cash = round2(p.cash - m); return m; }   // bills go in the safe; your coins stay with you
  // ---- every coin is one particular coin: the year it was minted, and its condition. Condition changes what it's worth ----
  // Kid words first, collectors' words second. Worth: worn = half, nice = the usual price, sharp = 1.6×, like new = 3×
  const GRADES = [{ id: "worn", name: "Worn", real: "Good", mult: .5 }, { id: "nice", name: "Nice", real: "Fine", mult: 1 }, { id: "sharp", name: "Sharp", real: "Extra Fine", mult: 1.6 }, { id: "mint", name: "Like new", real: "Uncirculated", mult: 3 }];
  const h32 = (n) => { n = Math.imul((n | 0) ^ (n >>> 15), 2246822519); n = Math.imul(n ^ (n >>> 13), 3266489917); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const yearsOf = (c) => { const m = String(c.years || "").match(/\d{4}/g) || [], a = /before/.test(c.years || "") ? (c.from || 1900) : +(m[0] || c.from || 1900); return [a, m[1] ? +m[1] : /now|–$|today/.test(c.years || "") ? NOW : /before/.test(c.years || "") ? +m[0] - 1 : +(m[0] || a)]; };
  // a coin fresh from the mint is usually sharp; one that's been in pockets for 50 years is usually worn
  function gradeFor(u, age) { const t = age <= 3 ? [0, .1, .45] : age <= 25 ? [.15, .6, .9] : [.4, .77, .95]; return u < t[0] ? 0 : u < t[1] ? 1 : u < t[2] ? 2 : 3; }
  function specimen(c, nowYear, salt) { const [a, b0] = yearsOf(c), b = Math.max(a, Math.min(b0, nowYear)); let ys = []; for (let y = a; y <= b; y++) if (!(c.gaps || []).some(([g0, g1]) => y >= g0 && y <= g1)) ys.push(y); if (!ys.length) ys = [a]; const y = ys[Math.floor(h32(salt * 3 + 1) * ys.length)]; return { y, g: gradeFor(h32(salt * 3 + 2), nowYear - y) }; }
  // what condition does to a price. Most coins: worn ½, nice 1×, sharp 1.6×, like new 3×. Three kinds are different, as collectors price them:
  //  key dates: the listed price is already for a worn one, and it only goes up. Bullion: worth its metal, shiny or not.
  //  other silver and gold: a worn one is still worth most of its metal.
  const gradeMult = (c, g) => (c.key ? [1, 1.5, 2.5, 5] : c.bullion ? [.95, 1, 1.05, 1.15] : (c.metal === "silver" || (c.metal === "gold" && c.value > 100)) ? [.8, 1, 1.5, 3] : GRADES.map((G) => G.mult))[g == null ? 1 : g];
  const coinValue = (c, sp) => round2(c.value * gradeMult(c, sp ? sp.g : 1));
  // the particular coins in your bag, one record each (older saves only had a count: those become "nice" coins from the middle of their years)
  function specsOf(p, id) { const S = p.spec || (p.spec = {}), a = S[id] || (S[id] = []), n = p.coins[id] || 0, c = byId[id]; while (a.length < n) { const [y0, y1] = c ? yearsOf(c) : [1900, 1900]; a.push({ y: Math.round((y0 + Math.min(y1, NOW)) / 2), g: 1 }); } if (a.length > n) a.length = n; return a; }
  function addCoin(p, c, sp) { specsOf(p, c.id); p.coins[c.id] = (p.coins[c.id] || 0) + 1; p.spec[c.id].push(sp); }
  function takeWorst(p, id) { const a = specsOf(p, id); let i = 0; for (let k = 1; k < a.length; k++) if (a[k].g < a[i].g) i = k; const sp = a.splice(i, 1)[0]; p.coins[id]--; if (!p.coins[id]) { delete p.coins[id]; delete p.spec[id]; } return sp; }
  // ---- collections: folders of coins you keep (see FOLDERS in data.js) ----
  // every coin you could file right now: rare coins from your bag and everyday coins from your pocket, each with a key for "which kind is it"
  function loose(p) { const out = []; for (const id of Object.keys(p.coins)) if (byId[id]) specsOf(p, id).forEach((sp, i) => out.push({ src: "bag", id, i, key: "c:" + id, name: byId[id].name, y: sp.y, g: sp.g, v: coinValue(byId[id], sp), cur: null })); p.purse.forEach((c, i) => out.push({ src: "purse", i, k: c.k, d: c.d, key: "k:" + (c.k || c.d), name: (changeTypeById[c.k] || {}).name || c.d, y: c.y, g: c.g == null ? 1 : c.g, v: c.v, cur: c.c || "us", rec: c })); return out; }
  const slotFits = (slot, x) => (slot.coins && x.src === "bag" && slot.coins.includes(x.id)) || (slot.kinds && x.src === "purse" && slot.kinds.includes(x.k)) || (slot.decade != null && Math.floor(x.y / 10) * 10 === slot.decade) || (slot.cur && x.src === "purse" && x.cur === slot.cur) || (slot.grade != null && x.g >= slot.grade && x.src === "bag");
  const albumOf = (p, id) => { const A = p.album || (p.album = {}), f = folderById[id]; const a = A[id] || (A[id] = []); while (a.length < f.slots.length) a.push(null); return a; };
  const better = (x, cur) => !cur || x.g > cur.g;   // a hole is only re-filled by a coin in better condition
  // what filing would do right now, without doing it: for each hole, the best loose coin that fits and beats what's there
  function folderPlan(p, id) { const f = folderById[id], a = albumOf(p, id), pool = loose(p), used = new Set(), plan = [];
    f.slots.forEach((slot, si) => { const taken = new Set(a.filter((x, j) => x && j !== si).map((x) => x.key)); const c = pool.filter((x) => !used.has(x) && slotFits(slot, x) && (!slot.distinct || !taken.has(x.key)) && !(slot.distinct && plan.some((q) => q.x.key === x.key))).sort((x, y) => y.g - x.g || x.y - y.y)[0]; if (c && better(c, a[si])) { used.add(c); plan.push({ si, x: c }); } });
    return plan; }
  const folderState = (p, id) => { const a = albumOf(p, id); return { filled: a.filter(Boolean).length, slots: a.length, done: a.every(Boolean), can: folderPlan(p, id).length }; };
  const albumWorth = (p) => Object.values(p.album || {}).reduce((t, a) => t + a.reduce((u, x) => u + (x ? x.v : 0), 0), 0);
  // time travel runs on coins: the booth goes to the time stamped on the coin you feed it. A coin from the 1950s takes you to 1950.
  // (cheapest matching coin first, so a kid never burns a treasure by accident; coins filed in the Album are safe)
  const eraCoins = (p, year) => loose(p).filter((x) => Math.floor(x.y / 10) * 10 === year).sort((a, b) => a.v - b.v || b.y - a.y);
  const DATE_PRICE = { 1990: .25, 1950: .75, 1920: 1.45, 1880: 3.95 };
  // the Coin Shop keeps one plain old penny from a time-machine decade for sale: the one the story needs if you have none, else a different decade each day
  function dateCoin(s) { const p = me(s), now = yearOf(p), ch = s.storyOn && p.story && !p.story.finished ? arcOf(p).chapters[p.story.ch] : null, want = ch && ch.goal.type === "time_travel" && !eraCoins(p, ch.goal.year).length ? ch.goal.year : null;
    const eras = ERAS.filter((e) => e.year <= now && e.year !== p.year), era = want && eras.find((e) => e.year === want) ? want : eras.length ? eras[p.day % eras.length].year : null; if (era == null) return null;
    const y = Math.min(now, era + (p.day * 7 + 3) % 10), t = CHANGE_TYPES.find((x) => (x.cur || "us") === "us" && x.d === "1¢" && x.from <= y && x.to >= y); if (!t || ((s.world && s.world.bought) || {})["date:" + era]) return null;
    return { id: "date:" + era, date: true, era, k: t.id, d: "1¢", v: .01, y, g: 1, name: `${y} ${t.name}`, value: .01, price: DATE_PRICE[era] || .5 }; }
  // the coin show: every 7th day the Coin Shop turns into a show, with more coins on the tables and judges for your folders
  const isShowDay = (p) => p.day % SHOW_EVERY === 0;
  function judge(p, id) { const a = albumOf(p, id), filled = a.filter(Boolean), score = a.length ? (filled.length / a.length) * .6 + (filled.length ? filled.reduce((t, x) => t + x.g, 0) / filled.length / 3 : 0) * .4 : 0; return { score, ribbon: RIBBONS.find((r) => score >= r.min) }; }
  const coinWorth = (p) => Object.keys(p.coins).reduce((a, id) => a + (byId[id] ? specsOf(p, id).reduce((x, sp) => x + coinValue(byId[id], sp), 0) : 0), 0);
  const netWorth = (p) => round2(p.cash + (p.safe || 0) + coinWorth(p) + albumWorth(p) + ITEMS.filter((i) => p.items[i.id]).reduce((a, i) => a + i.price * .5, 0));
  const rankOf = (w) => RANKS.filter(([t]) => w >= t).pop()[1];
  const owned = (p, kind) => ITEMS.filter((i) => i.kind === kind && p.items[i.id]);
  const bestRide = (p) => owned(p, "ride").pop() || null;
  const weightOf = (o) => (o.coin ? o.coin.g : o.change ? o.change.g : o.junk ? o.junk.g : o.trash ? o.trash.g : 5) || 5;
  const capacity = (p) => POCKETS + ITEMS.filter((i) => i.carry && p.items[i.id]).reduce((a, i) => a + i.carry, 0);
  const guard = (p) => Math.min(1, ...owned(p, "purse").filter((i) => typeof i.guard === "number").map((i) => i.guard));   // the best purse you own (bags don't guard)
  const inCar = (p) => { const r = bestRide(p); return !!r && (r.id === "car" || r.id === "sportscar"); };
  // time travel goes to the exact year on the coin you feed the booth (1957, 1983…). An "era" is the stretch of time that year falls in:
  // it sets the price of the trip and of a night there (1990s on: cheapest; back to the 1880s: dearest).
  const MIN_YEAR = 1850, eraFor = (y) => (y == null ? null : ERAS.find((e) => y >= e.year) || ERAS[ERAS.length - 1]);
  const eraOf = (p) => (p.year ? eraFor(p.year) : null), sameDecade = (y, decade) => y != null && Math.floor(y / 10) * 10 === decade;
  // every year you could travel to right now: one entry per year you hold a loose coin for, with the coin the booth would take (your cheapest of that year)
  const travelYears = (p) => { const by = new Map(); for (const x of loose(p)) if (x.y >= MIN_YEAR && x.y < NOW && x.y !== p.year && (!by.has(x.y) || x.v < by.get(x.y).v)) by.set(x.y, x); return [...by.values()].sort((a, b) => b.y - a.y).map((x) => ({ y: x.y, coin: x, era: eraFor(x.y), price: eraFor(x.y).price })); };
  const yearCoins = (p, y) => loose(p).filter((x) => x.y === y).sort((a, b) => a.v - b.v);
  const yearOf = (p) => p.year || NOW;
  function nightBills(p) { const upkeep = round2(ITEMS.filter((i) => p.items[i.id] && (i.kind === "home" || i.kind === "ride")).reduce((a, i) => a + i.price * UPKEEP, 0)), food = round2((p.pets || []).reduce((a, x) => a + PET_FOOD[x.kind], 0)); const C = cityById[p.city] || CITIES[0], era = eraOf(p); const hotel = round2((p.city === "home" ? 0 : Math.max(4, C.ticket * .2)) + (era ? era.price * PAST_HOTEL : 0)); return { upkeep, hotel, food, total: round2(upkeep + hotel + food) }; }
  // the season comes from the player's day count: 7 days each, flipped south of the equator. Places near home share home's season
  function seasonOf(p) { const C = cityById[p.city] || CITIES[0]; return SEASONS[(Math.floor((p.day - 1) / 7) + (C.south ? 2 : 0)) % 4]; }
  // a new player gets hints (TAP! labels, glowing rare coins) until they've picked up a dozen things or played 3 days
  const ONBOARD_TAPS = 12;
  const onboarded = (p) => (p.taps || 0) >= ONBOARD_TAPS || p.day > 3;
  const MAX_PETS = 3;           // at most three cats and dogs follow you at once
  const homeLevel = (p) => (owned(p, "home").pop() || { level: 0 }).level;
  // endurance: waking up in your own home (not a hotel, not straight off a plane) gives you extra walking time
  const restBonus = (p) => (p.city === "home" ? (owned(p, "home").pop() || { rest: 0 }).rest : 0);
  function rng(state) { let t = (state.seed += 0x6d2b79f5) >>> 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }

  // the street: lot 0 is home (or a hotel), then shops repeat every 8 lots
  let QUIET = false;   // the home town: shops only every other block
  function lotAt(i) {
    if (i === 0) return "home";
    if (QUIET && Math.floor(i / 8) % 2 === 1 && i % 8 !== 7) return "house";
    if (i % 8 === 2) return "coinshop";
    if (i % 8 === 5) return "store";
    if (i % 8 === 7) return "airport";
    return "house";
  }

  // every Store on the street is a different kind of shop: clothes, bags, bikes and cars, homes (they take turns, block by block)
  const STORE_KINDS = ["style", "purse", "ride", "home"];
  const storeKind = (i) => (QUIET ? "style" : STORE_KINDS[Math.floor(i / 8) % 4]);   // the home town has just one store: clothes
  // some houses are little shops you walk past: a bakery, a café, a bookshop… (just to look at)
  const SIDE_SHOPS = ["bakery", "cafe", "books", "toys", "flowers", "pizza"];
  const sideShop = (i) => (i % 8 === 4 && !QUIET ? SIDE_SHOPS[(Math.floor(i / 8) * 5 + 3) % SIDE_SHOPS.length] : null);
  // a real everyday coin: pick a denomination, then a year (newer ones are more common), then the design made that year.
  // In the past (time machine) only designs from before that year exist
  // pocket change: the local money where you are (and in the year you're in); now and then a coin from another country.
  // denom (a pocket entry of the local money) asks for that coin, e.g. when a shop gives change
  function makeChange(s, denom, cur0) {
    const now = yearOf(me(s)); let cur = cur0 || (city(s).cur || "us");
    if (!denom && !cur0 && rng(s) < FOREIGN_CHANCE) { const others = Object.keys(POCKET).filter((k) => k !== cur); cur = others[Math.floor(rng(s) * others.length)]; }
    const list = POCKET[cur]; let base = denom;
    if (!base) { let r = rng(s) * list.reduce((a, x) => a + x.w, 0); base = list.find((x) => (r -= x.w) < 0) || list[0]; }
    let types = CHANGE_TYPES.filter((t) => t.cur === cur && t.d === base.d && t.from <= now);
    if (!types.length) types = CHANGE_TYPES.filter((t) => t.cur === cur && t.from <= now);   // that coin didn't exist yet: an older coin of that money instead
    if (!types.length) types = CHANGE_TYPES.filter((t) => t.cur === cur).sort((a, b) => a.from - b.from).slice(0, 1);
    let year = now - Math.floor(-Math.log(1 - rng(s) * .999) * 14);
    let t = types.find((x) => year >= x.from && year <= x.to); if (!t) { t = types.filter((x) => x.from <= year).pop() || types[0]; year = Math.max(t.from, Math.min(t.to, year)); }
    for (const [a, b] of t.gaps || []) if (year >= a && year <= b) year = b + 1 <= Math.min(t.to, now) ? b + 1 : a - 1;   /* years that coin was never made (no 1933 or 1975 quarters) */
    const b2 = t.d === base.d ? base : (list.find((x) => x.d === t.d) || base);
    return Object.assign({}, b2, { kind: t.id, year: Math.min(year, now), cur, foreign: cur !== (city(s).cur || "us") });
  }

  function create({ seed = 1, players = {}, current = null, story = true } = {}) {
    const state = { storyOn: story, talkQueue: [], talk: null, mode: "pick", seed: seed >>> 0 || 1, players: {}, pid: null, view: { w: 390 }, world: null, card: null, prev: null, storeTab: "style", lastError: null, t: 0 };
    for (const [id, doc] of Object.entries(players)) state.players[id] = normalize(doc);
    if (!Object.keys(state.players).length) state.players[pid("Player 1")] = blank("Player 1");
    if (current && state.players[current]) { state.pid = current; startDay(state); }
    return state;
  }
  const me = (s) => s.players[s.pid];
  const city = (s) => cityById[(me(s) && me(s).city) || "home"];
  const kidX = (s) => s.view.w * .5;   // the kid stands in the middle of the screen, right at the vanishing point
  // walking like a kid: a quick start, then little bursts (speed swings ±45% around normal, so the average stays the same)
  const BURST_SECS = 1.4, BURST = .45, RAMP_SECS = .3;
  const burst = (w) => Math.min(1, (w.walkT || 0) / RAMP_SECS) * (1 + BURST * Math.sin((w.walkT || 0) * 2 * Math.PI / BURST_SECS));
  // how far back you can walk: not past the start of the street, and not back across a street you already crossed
  function backLimit(s) { const w = s.world, kx = kidWorldX(s); let lim = kidX(s); for (const c of w.crossings) if (c.x + c.w <= kx + 1) lim = Math.max(lim, c.x + c.w + 6); return lim; }
  const LANE_MIN = .1, LANE_MAX = .9, LANE_SPEED = .9;   // across the sidewalk: 0 = by the buildings, 1 = by the curb
  const kidWorldX = (s) => s.world.camX + kidX(s);

  // today's challenge: picked from the day number, skipping ones that can't be done where you are
  function pickDaily(s, p) { const C = cityById[p.city] || {}, ok = DAILIES.filter((d) => !(d.needsMachines && (C.quiet || yearOf(p) < 1950)) && !(d.goal.type === "old_change" && yearOf(p) < 1990)); const d = ok[(p.day * 5 + (p.name || "").length) % ok.length]; p.daily = { day: p.day, id: d.id, base: measure(p, d.goal), done: false }; }
  function dailyState(p) { const dd = p.daily && DAILIES.find((d) => d.id === p.daily.id); if (!dd || p.daily.day !== p.day) return null; const have = Math.max(0, measure(p, dd.goal) - p.daily.base); return { id: dd.id, text: dd.text, prize: dd.prize, have: Math.min(have, dd.goal.count), need: dd.goal.count, met: have >= dd.goal.count, done: !!p.daily.done, streak: p.dailyStreak || 0 }; }
  function dailyStep(s, events) { const p = me(s); if (!p || !s.world) return; if (!p.daily || p.daily.day !== p.day) { if (p.daily && !p.daily.done) p.dailyStreak = 0; pickDaily(s, p); }
    const ds = dailyState(p); if (ds && ds.met && !ds.done) { p.daily.done = true; p.dailyStreak = (p.dailyStreak || 0) + 1; const bonus = Math.min(5, p.dailyStreak - 1), prize = ds.prize + bonus; p.cash = round2(p.cash + prize); touch(s, events); events.push({ type: "daily-done", text: ds.text, prize, streak: p.dailyStreak }); } }
  function startDay(s, flew = false) {
    const p = me(s), C = city(s), season = seasonOf(p);
    let roll = rng(s), weather = "sun"; for (const [k, w] of Object.entries(season.wx)) { roll -= w; if (roll < 0) { weather = k; break; } }
    if (weather === "snow" && C.warm) weather = "rain";
    s.world = { season: season.id, weather, dayLen: season.day, rest: flew ? 0 : restBonus(p), camX: 0, dayT: 0, walking: false, onWalk: [], people: [], cars: [], nextCoinAt: 300, nextOid: 1, today: { coins: 0, cash: 0, carry: 0, trash: 0, recycle: 0 }, door: null, flew,
      machines: [], nextMachineAt: 420 + Math.floor(rng(s) * 300), machine: null, boost: { speed: 1, lucky: 1, reach: 1, time: 0 },
      poos: [], nextPooAt: 600 + Math.floor(rng(s) * 900 / Math.max(.05, C.pooRate ?? 1)), sniff: null,
      stops: [], nextStopAt: 450 + Math.floor(rng(s) * 500), stop: null,
      animals: [], nextPetAt: 700 + Math.floor(rng(s) * 700),
      crossings: [], nextCrossAt: 1100 + Math.floor(rng(s) * 600), thief: null, story: null, nextStoryT: 12 + rng(s) * 18, bill: null };
    (p.pets || []).forEach((q, i) => { s.world.nextAid = (s.world.nextAid || 0) + 1; s.world.animals.push({ aid: s.world.nextAid, kind: q.kind, look: q.look, name: q.name, pun: !!q.pun, nose: q.nose || .5, x: kidX(s) - 38 * (i + 1), follow: true, adopted: true, moving: false }); });
    s.mode = "walk"; s.card = null;
  }
  // every change to a player goes through here: it bumps the revision so newer always wins
  function touch(s, events) { const p = me(s); p.rev = (p.rev || 0) + 1; p.updated = Date.now(); events.push({ type: "player-changed", pid: s.pid }); }

  function pickSpawn(s) {
    const p = me(s), year = yearOf(p), luck = ((s.world && s.world.boost.lucky) || 1) * (p.year ? PAST_LUCK : 1) * (hasCat(s, p) ? CAT_LUCK : 1), W = Object.fromEntries(Object.entries(SPAWN).map(([k, w]) => [k, k === "change" ? w : w * luck])); W.junk = JUNK_WEIGHT; W.trash = TRASH_WEIGHT * (city(s).trashRate ?? 1);
    const tot = Object.values(W).reduce((a, b) => a + b, 0); let x = rng(s) * tot;
    const C = city(s), local = C.coins.length && rng(s) < .8;
    for (const [k, w] of Object.entries(W)) {
      x -= w; if (x > 0) continue;
      if (k === "change") return { change: makeChange(s) };
      if (k === "trash") return { trash: TRASH[Math.floor(rng(s) * TRASH.length)] };
      if (k === "junk") { const pool = C.junk || ["bottlecap", "button", "token", "washer", "sodatab", "marble"]; return { junk: junkById[pool[Math.floor(rng(s) * pool.length)]] }; }
      // no coins from the future: a coin only exists once it was first made
      const then = COINS.filter((c) => c.from <= year), inCity = (c) => (local ? C.coins.includes(c.id) : c.country === "USA");
      // a coin as rare as the roll: local if there is one, else a US coin; never a rarer coin than rolled (that used to make Toronto's legendary 1948 dollar common)
      let pool = then.filter((c) => c.r === +k && inCity(c)); if (!pool.length) pool = then.filter((c) => c.r === +k && c.country === "USA"); if (!pool.length) pool = then.filter((c) => c.r <= +k && (inCity(c) || c.country === "USA")); if (!pool.length) pool = then.filter((c) => c.r <= +k); if (!pool.length) pool = then;
      return { coin: pool[Math.floor(rng(s) * pool.length)] };
    }
    return { change: makeChange(s, POCKET[city(s).cur || "us"][0]) };
  }
  // where a sidewalk point lines up with the row of buildings (they scroll slower, so the mapping goes through the kid)
  const vpX = (s) => s.view.w * .5;   // vanishing point: the middle of the screen
  const toLotX = (s, x) => (x - vpX(s)) * PARALLAX + vpX(s);
  function crossOk(s, x) {
    const w = s.world, xc = x + 45, Xp = toLotX(s, xc), li = Math.floor(Xp / LOT), off = Xp - li * LOT;
    return li > 0 && lotAt(li) === "house" && !sideShop(li) && off > 40 && off < 150 && !w.machines.some((m) => Math.abs(m.x - xc) < 120) && !(w.stops || []).some((t) => Math.abs(t.x - xc) < 140);
  }
  // a machine must never stand where a shop door is, or "Go in" would be ambiguous
  function nearShopDoor(s, mx) { for (const d of [-40, 0, 40]) { const wx = (mx + d - kidX(s)) * PARALLAX + kidX(s), i = Math.floor(wx / LOT), off = wx - i * LOT; if (["coinshop", "store", "airport"].includes(lotAt(i)) && off > 30 && off < 160) return true; } return false; }
  function machineAt(s) { const kx = s.world.camX + kidX(s); return s.world.machines.find((m) => Math.abs(m.x - kx) < 36) || null; }
  // the crossing in front of you: if two are close together, the one you haven't crossed yet
  function crossingAhead(s) { const kx = kidWorldX(s); return s.world.crossings.filter((c) => kx > c.x - 80 && kx < c.x + c.w).sort((a, b) => (a.crossed - b.crossed) || (a.looked - b.looked) || a.x - b.x)[0] || null; }
  function carInCrossing(s, c) { return ((s.t + c.phase) % c.period) < 2.4; }
  // a car is in the crossing, or you can see it coming down the side street
  function carNear(s, c) { const u = (s.t + c.phase) % c.period; return u < 2.4 || u > c.period - 1.6; }   // a car comes out of the side street every few seconds
  // the curb before the next side street you haven't crossed yet: where walking stops
  const CURB = 12, LOOK_SECS = .7;
  function nextCurb(s) { const kx = kidWorldX(s), c = s.world.crossings.filter((c) => !c.crossed && c.x - kx > -CURB + .5).sort((a, b) => a.x - b.x)[0]; return c ? { cid: c.cid, stop: c.x - CURB } : null; }
  // standing at the curb and choosing to go on means you mean to cross this street
  function allowCross(s, careful) {
    const c = nextCurb(s); if (!c || c.stop - kidWorldX(s) >= 3) return;
    const cr = s.world.crossings.find((x) => x.cid === c.cid);
    if (careful && cr) { s.world.waitCid = c.cid; s.world.lookUntil = s.world.dayT + LOOK_SECS; return; }   // at the curb: look, then go when it's clear   // a car is coming: wait for the walk signal, then go
    s.world.passCid = c.cid;
  }
  const snackCode = (i) => "AB"[i >> 2] + ((i % 4) + 1);   // A1 A2 A3 A4 B1…
  // the time machine key turns up on the street from chapter 8 of the story (or day 3 if you play without the story)
  // the home town is small: its station is a bus station (nearby places, and a bus to the big city, whose airport flies everywhere)
  const HUB = "nyc";
  // a bus reaches anywhere on the same land; crossing an ocean takes a plane, and the home town has no airport
  const sameLand = (a, b) => !!a && !!b && a.land === b.land;
  const byBus = (p, c) => !!c.place || sameLand(cityById[p.city], c);
  const canGo = (p, c) => !(cityById[p.city] || {}).quiet || byBus(p, c);
  const keysOn = (s, p) => s.storyOn ? !!p.story && (p.story.finished || p.story.ch >= 7) : p.day >= 3;
  const machineHere = (s) => s.world && s.world.machines.find((x) => x.mid === s.world.machine);
  // every machine is different: its own size, its own mix of snacks (duplicates too), some slots already empty, and now and then one is broken
  const VEND_STYLES = 6;
  // what a machine counts in: the local money's smallest step (so two ¥100 coins really do buy a ¥200 drink)
  // what a snack costs at this machine, in US dollars: the usual price, scaled to what things cost there, snapped to the local money's step
  const snackPrice = (s, x) => { const M = MONEY[(city(s).cur) || "us"] || MONEY.us, u = Math.max(1, Math.round(x.price * (M.vend || 1) * M.rate / M.step)); return u * M.step / M.rate; };
  const vendUnits = (s, usd) => { const M = MONEY[(city(s).cur) || "us"] || MONEY.us; return Math.round(usd * M.rate / M.step + 1e-6); };
  function stockMachine(s, m) {
    if (m.stock) return m; const rows = rng(s) < .5 ? 2 : 3, cols = rng(s) < .5 ? 3 : 4; m.rows = rows; m.cols = cols; m.style = Math.floor(rng(s) * VEND_STYLES); m.broken = rng(s) < .1; m.stock = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) m.stock.push({ code: "ABC"[r] + (c + 1), id: SNACKS[Math.floor(rng(s) * SNACKS.length)].id, n: rng(s) < .2 ? 0 : 1 + Math.floor(rng(s) * 3) });
    return m;
  }
  function applySnack(s, x) { const b = s.world.boost; if (x.effect === "time") b.time = x.amount; else if (x.effect === "speed") b.speed = round2(b.speed * x.amount); else b[x.effect] = x.amount; }   // speed snacks add up: soda + coffee
  // a cat or dog with a name and a nose (how good it is at smelling coins). Coin-pun names (Penny, Nickel…) have the best noses
  function newAnimal(s, kind, x) {
    const pun = rng(s) < .25, list = pun ? PUN_NAMES[kind] : PET_NAMES[kind], name = list[Math.floor(rng(s) * list.length)];
    s.world.nextAid = (s.world.nextAid || 0) + 1;
    return { aid: s.world.nextAid, kind, x, look: Math.floor(rng(s) * 1e6), name, pun, nose: pun ? 1 : .25 + rng(s) * .5, follow: false, moving: false };
  }
  const BUMP_DROP = .25;   // a bump makes you drop a quarter of the pocket change you picked up today
  const SNIFF_RATE = .012;   // chances per second that a following dog smells a coin, times its nose
  const STINK_SECS = 25, STINK_SLOW = .75;   // stepping in poo: you're stinky and walk slower for a while (a trip home washes it off)
  function stopAt(s) { const kx = kidWorldX(s); return (s.world.stops || []).filter((t) => Math.abs(t.x - kx) < 40).sort((a, b) => Math.abs(a.x - kx) - Math.abs(b.x - kx))[0] || null; }   // the nearest stop
  // ways to get home (or to your hotel) to empty your pockets: walk, call a car, or a bus or subway if you're at a stop
  // where the bus can take you on this street: the next of each kind of door ahead, a few blocks at most
  function rideOptions(s) {
    const stop = stopAt(s); if (!stop) return []; const lot0 = Math.floor((s.world.camX * PARALLAX + kidX(s)) / LOT), out = [];
    for (const to of ["coinshop", "store", "airport"]) for (let i = lot0 + 1; i < lot0 + 40; i++) if (lotAt(i) === to) { const blocks = i - lot0; out.push({ to, lot: i, blocks, price: stop.kind === "bus" ? 1.85 : 2.75, secs: Math.min(20, 4 + blocks) }); break; }
    return out;
  }
  const SHOP_MARKUP = 1.25;
  function shopStock(s) {
    const p = me(s), y = yearOf(p), C = city(s); let h = (p.day * 2654435761 + [...C.id].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7)) >>> 0; const r = () => ((h = (h * 1664525 + 1013904223) >>> 0) / 4294967296);
    const show = isShowDay(p), pool = COINS.filter((c) => c.from <= y && c.r <= (show ? 4 : 3) && c.value < (show ? 1500 : 400)), pick = new Set();
    for (let k = 0; k < 40 && pick.size < (show ? 8 : 3); k++) pick.add(pool[Math.floor(r() * pool.length)].id);
    const ch = s.storyOn && p.story && !p.story.finished ? arcOf(p).chapters[p.story.ch] : null; if (ch && ch.goal.type === "find_coin" && byId[ch.goal.id] && byId[ch.goal.id].from <= y) pick.add(ch.goal.id);
    const sold = (s.world && s.world.bought) || {};
    const list = [...pick].filter((id) => !sold[id]).map((id) => { const sp = specimen(byId[id], y, p.day * 389 + id.length * 71 + id.charCodeAt(0)); return { id, y: sp.y, g: sp.g, value: coinValue(byId[id], sp), price: Math.max(.95, Math.ceil(coinValue(byId[id], sp) * SHOP_MARKUP * 20) / 20 - .05) }; });
    const dc = dateCoin(s); if (dc) list.push(dc); return list;
  }
  function tripOptions(s) {
    const p = me(s), C = city(s), own = inCar(p), stop = stopAt(s), past = yearOf(p) < 1910;
    const o = [{ by: "walk", price: 0, secs: HOME_TRIP }, { by: "car", price: own ? 0 : CAR_FARE[p.city === "home" ? "home" : C.place ? "place" : "city"], secs: 6, own, past }];
    if (stop && stop.kind === "bus") o.push({ by: "bus", price: 1.85, secs: 10 });
    if (stop && stop.kind === "subway") o.push({ by: "subway", price: 2.75, secs: 8, name: C.subwayName });
    return o;
  }
  function doorAt(s) { const t = stopAt(s); s.world.stop = t ? t.sid : null; if (t) return t.kind === "bus" ? "busstop" : "subway"; const m = machineAt(s); s.world.machine = m ? m.mid : null; if (m) return m.booth ? "booth" : "vending"; const wx = s.world.camX * PARALLAX + kidX(s), i = Math.floor(wx / LOT), off = wx - i * LOT, k = lotAt(i); return ["coinshop", "store", "airport"].includes(k) && off > 50 && off < 140 ? k : null; }

  const dayLength = (w) => (w.dayLen || DAY) + w.boost.time + (w.rest || 0);
  // rain slows walkers without an umbrella; snow slows everyone not in a car
  const stinky = (s) => !!(s.world && s.world.stinkUntil && s.world.dayT < s.world.stinkUntil);
  function weatherSlow(s) { const w = s.world, p = me(s), wx = WEATHER[w.weather], st = stinky(s) ? STINK_SLOW : 1; if (!wx.slow || inCar(p)) return st; if (w.weather === "rain" && p.items.umbrella) return st; return wx.slow * st; }
  function reachFor(s, o) { const w = s.world; return REACH * w.boost.reach * (w.weather === "rain" ? WEATHER.rain.shine : 1) * (o && o.hidden ? .45 : 1); }
  function tick(s, dt, events) {
    s.t += dt;
    if (s.mode !== "walk") return;   // the world waits while a card or shop is open
    const w = s.world, p = me(s);
    w.dayT += dt;
    if (w.waitCid) { const cr = w.crossings.find((x) => x.cid === w.waitCid); if (!cr || (!carNear(s, cr) && w.dayT >= (w.lookUntil || 0))) { w.passCid = w.waitCid; w.waitCid = null; if (w.target != null) { w.walking = true; events.push({ type: "walk-signal" }); } } }
    // zig-zag: drift toward where you tapped across the sidewalk; while just walking, wander a little on your own
    if (w.kidLane == null) w.kidLane = .5; if (w.laneTarget == null) w.laneTarget = w.kidLane;
    if (w.walking && w.target == null && Math.abs(w.laneTarget - w.kidLane) < .02 && rng(s) < dt * .5) w.laneTarget = .3 + rng(s) * .4;
    { const d = w.laneTarget - w.kidLane, mv = LANE_SPEED * dt; w.kidLane = Math.abs(d) <= mv ? w.laneTarget : w.kidLane + Math.sign(d) * mv; }
    if (w.walking && w.dir === -1) {   // walking back toward the left: same bursts, stops where you tapped (never back across a street)
      w.walkT = (w.walkT || 0) + dt; const kx0 = kidWorldX(s), lim = Math.max(backLimit(s), w.target != null ? w.target : -Infinity);
      let step = WALK * (bestRide(p) ? bestRide(p).speed : 1) * w.boost.speed * weatherSlow(s) * burst(w) * dt;
      if (kx0 - step <= lim) { step = Math.max(0, kx0 - lim); w.walking = false; w.dir = 1; w.target = null; events.push({ type: "arrived" }); }
      w.camX -= step;
    } else if (w.walking) {
      w.walkT = (w.walkT || 0) + dt;
      const kx0 = kidWorldX(s); let step = WALK * (bestRide(p) ? bestRide(p).speed : 1) * w.boost.speed * weatherSlow(s) * burst(w) * dt;
      // checkpoint: you always stop at the curb before a side street. Tap again to cross (only matters if a car is coming)
      const curb = nextCurb(s);
      if (curb && w.passCid !== curb.cid && kx0 + step > curb.stop) { step = Math.max(0, curb.stop - kx0); w.walking = false; const cr = w.crossings.find((x) => x.cid === curb.cid);
        // you tapped across: stop, look left and right, then go when the walk signal is white (wait if a car is coming)
        if (w.target != null && w.target > curb.stop + 1 && cr) { w.waitCid = curb.cid; w.lookUntil = w.dayT + LOOK_SECS; events.push({ type: carNear(s, cr) ? "wait-signal" : "look" }); }
        else { w.target = null; events.push({ type: "curb" }); } }
      // walking to a spot you tapped: stop when you get there
      if (w.target != null && kx0 + step >= w.target) { step = Math.max(0, w.target - kx0); w.walking = false; w.target = null; events.push({ type: "arrived" }); }
      w.camX += step;
    }
    while (w.camX + s.view.w + 200 > w.nextMachineAt) { while (nearShopDoor(s, w.nextMachineAt) || w.crossings.some((c) => Math.abs(c.x + c.w / 2 - w.nextMachineAt) < 160) || (w.stops || []).some((t) => Math.abs(t.x - w.nextMachineAt) < 110)) w.nextMachineAt += 60; const pp = me(s), boothP = pp.items.timekey ? (w.booths ? .2 : .45) : .12; const booth = !QUIET && rng(s) < boothP; if (QUIET) { w.nextMachineAt += 700 + Math.floor(rng(s) * 900); continue; }   /* home town: no vending machines, just the odd phone booth */ if (!booth && yearOf(pp) < 1950) { w.nextMachineAt += 500 + Math.floor(rng(s) * 700); continue; }   /* no vending machines on the street before the 1950s: only the odd phone booth (your way home) */ if (booth) w.booths = (w.booths || 0) + 1; w.machines.push({ mid: w.machines.length + 1, x: w.nextMachineAt, look: Math.floor(rng(s) * 4), checked: false, booth }); if (!booth) stockMachine(s, w.machines[w.machines.length - 1]); w.nextMachineAt += 700 + Math.floor(rng(s) * 900); }
    while (w.camX + s.view.w + 250 > w.nextCoinAt) {   /* a little past the screen edge, so a dog has something ahead to sniff out */ const sp = pickSpawn(s), o = { oid: w.nextOid++, x: w.nextCoinAt + 30 + rng(s) * 60, lane: rng(s), ...sp }; if (o.coin || o.change) o.face = rng(s) < .5 ? "heads" : "tails"; const h = rng(s); if (w.weather === "snow" && h < WEATHER.snow.hide) o.hidden = "snow"; else if (w.season === "fall" && h < SEASONS[2].hide) o.hidden = "leaves"; else if (me(s).items.detector && h > (city(s).id === "beach" || city(s).id === "park" ? .6 : .82)) { o.hidden = "ground"; if (!o.coin && !o.key) { const yr = yearOf(me(s)), pool = COINS.filter((c) => c.from <= yr && c.r >= 2 && c.r <= 3 && c.country === "USA"), c = pool[Math.floor(h * 9973) % pool.length]; if (c && Math.floor(h * 131) % 2 === 0) { delete o.change; delete o.junk; delete o.trash; o.coin = c; o.face = "heads"; } } }   /* a metal detector finds what is buried: half of those are old coins */ w.onWalk.push(o); w.nextCoinAt += 70 + rng(s) * 140; }
    if (!QUIET && keysOn(s, me(s)) && !me(s).items.timekey && !w.keyOut && w.camX > 400) { w.keyOut = true; w.onWalk.push({ oid: w.nextOid++, x: w.camX + s.view.w + 40, lane: .45, key: true }); events.push({ type: "key-out" }); }
    const quiet = !!city(s).quiet;
    if (rng(s) < dt * (quiet ? .2 : .25) && w.people.length < (quiet ? 4 : 4)) { const dir = rng(s) < .5 ? -1 : 1, ar = rng(s), age = ar < (quiet ? .35 : .12) ? "kid" : ar < (quiet ? .7 : .26) ? "elder" : "adult"; w.people.push({ age, x: w.camX + (dir < 0 ? s.view.w + 40 : -40), dir, speed: (30 + rng(s) * 25) * (age === "elder" ? .6 : age === "kid" ? 1.3 : 1), look: Math.floor(rng(s) * 1e6), dog: rng(s) < .25, h: .85 + rng(s) * .3, say: null, sayT: 0 }); }
    // a new car only enters a lane if there's room at the edge of the screen (cars never appear on top of each other)
    if (rng(s) < dt * (quiet ? .16 : .45) && w.cars.length < (quiet ? 2 : 5)) { const C = city(s), dir = quiet ? 1 : rng(s) < .5 ? 1 : -1, col = C.traffic[Math.floor(rng(s) * C.traffic.length)], sx = w.camX + (dir > 0 ? -120 : s.view.w + 120);
      if (!w.cars.some((v) => v.dir === dir && Math.abs(v.x - sx) < CAR_GAP * 1.5)) w.cars.push({ x: sx, dir, speed: 90 + rng(s) * 90, col, bus: !!C.bus && rng(s) < .35, taxi: col === "#f8c800" }); }
    while (w.camX + s.view.w + 300 > w.nextCrossAt) { for (let k = 0; k < 60 && !crossOk(s, w.nextCrossAt); k++) w.nextCrossAt += 30; w.crossings.push({ cid: w.crossings.length + 1, lot: Math.floor(toLotX(s, w.nextCrossAt + 45) / LOT), x: w.nextCrossAt, w: 90, looked: false, crossed: false, phase: rng(s) * 7, period: 5 + rng(s) * 4 }); w.nextCrossAt += 1500 + Math.floor(rng(s) * 1200); }
    // crossing the street: walking in without looking while a car comes out means a trip to the hospital
    const kx = kidWorldX(s);
    for (const c of w.crossings) {
      if (c.crossed || kx < c.x + 8 || kx > c.x + c.w) continue;
      c.crossed = true;
      // you only get hurt if a car is really there: watch the side street and stop when one is coming
      if (carInCrossing(s, c) && !inCar(p) && !c.looked) {
        w.hits = (w.hits || 0) + 1; w.walking = false; w.target = null;
        if (w.hits <= 2) {   // a bump: band-aids first, then an ice pack. It costs a little and some time, and you keep going
          // a bump: you sit down for a bit, drop some of today's pocket change, and patch yourself up (band-aids, then an ice pack)
          const care = w.hits === 1 ? { care: "bandaids", cost: 1.89, secs: 30 } : { care: "icepack", cost: 4.79, secs: 40 }, paid = round2(Math.min(funds(p), care.cost));
          const dropped = round2(Math.min(p.cash - Math.min(p.cash, paid), (w.today.cash || 0) * BUMP_DROP));
          spend(p, paid); takeCash(p, dropped); p.lost = round2((p.lost || 0) + paid + dropped); w.dayT += care.secs; c.crossed = true; touch(s, events); events.push({ type: "hit", care: care.care, cost: paid, dropped, secs: care.secs, hits: w.hits }); continue;
        }
        const bill = round2(Math.min(p.cash, Math.max(20, p.cash * HOSPITAL)));
        takeCash(p, bill); p.lost = round2((p.lost || 0) + bill); w.bill = { kind: "hospital", amount: bill }; touch(s, events);
        w.walking = false; s.mode = "hospital"; events.push({ type: "hit", care: "hospital", bill, hits: w.hits }); return;
      }
      events.push({ type: "crossed-safely" });
    }
    // pickpockets: the richer you look, the more often they come. A purse or a car protects you
    if (!w.thief && !inCar(p) && (p.cash > 5 || goalNow(s, p).type === "shoo") && rng(s) < dt * (.004 + .02 * Math.min(1, p.cash / 2000)) * (goalNow(s, p).type === "shoo" ? TARGET_BOOST : 1)) { const lv = thiefLevel(s, p), pick = Math.floor(rng(s) * 6), move = lv === 0 ? "tail" : ["tail", "ambush", "dash"][pick % 3], tell = lv === 0 ? "shirt" : lv === 1 ? ["scarf", "hat"][pick % 2] : ["hat", "pants", "sleeves", "socks"][pick % 4];   /* how it moves and which striped thing gives it away */
      w.thief = { x: move === "ambush" ? kx + s.view.w * .6 : kx - s.view.w * .55, state: "sneak", speed: WALK * 1.45, level: lv, guise: thiefGuise(s, p), move, tell, born: w.dayT, lastKx: kx }; }
    if (w.thief) {
      const th = w.thief;
      if (th.state === "sneak") {
        // three ways to sneak. tail: creeps up from behind, always a bit faster than you (even on a bike). ambush: waits ahead looking innocent, then lunges as you pass.
        // dash: from behind in bursts: scurry, freeze, scurry. One that falls far behind or is left behind gives up, so another can try.
        const vKid = Math.max(0, (kx - (th.lastKx == null ? kx : th.lastKx)) / Math.max(dt, 1e-6)); th.lastKx = kx; const gap = kx - th.x;
        if (th.move === "ambush") { if (Math.abs(gap) < 110 || th.lunge) { th.lunge = true; th.x += Math.sign(gap || 1) * Math.max(WALK * 1.6, vKid * 1.3) * dt; } else if (gap > s.view.w * .7) w.thief = null; }
        else if (th.move === "dash") { const on = Math.floor((w.dayT - th.born) / .9) % 2 === 0; if (on) th.x += Math.max(WALK * 2.3, vKid * 1.7) * dt; th.still = !on; }
        else th.x += Math.max(th.speed, vKid * 1.15) * dt;
        if (w.thief && th.move !== "ambush" && gap > s.view.w * 1.3) w.thief = null;
        if (!w.thief) { /* gave up */ } else if (Math.abs(th.x - kx) < 14) { const amt = takeCash(p, round2(p.cash * THIEF_STEALS * guard(p))); p.lost = round2((p.lost || 0) + amt); touch(s, events); th.state = "flee"; th.took = amt; events.push({ type: "pickpocket", amount: amt, guarded: guard(p) < 1 }); } }
      else { th.x -= th.speed * 1.6 * dt; if (th.x < w.camX - 120) w.thief = null; }
    }
    // bus stops everywhere (from 1920), subway entrances in big cities that had one in that year
    while (w.camX + s.view.w + 200 > w.nextStopAt) {
      while (nearShopDoor(s, w.nextStopAt) || w.crossings.some((c) => Math.abs(c.x + c.w / 2 - w.nextStopAt) < 170) || w.machines.some((m) => Math.abs(m.x - w.nextStopAt) < 110)) w.nextStopAt += 60;
      const C = city(s), y = yearOf(p), subway = C.subway && y >= C.subway && rng(s) < .5, kind = subway ? "subway" : y >= 1920 ? "bus" : null;
      if (kind) w.stops.push({ sid: w.stops.length + 1, x: w.nextStopAt, kind, waiting: kind === "bus" ? 1 + Math.floor(rng(s) * 3) : 0, busAt: null }); w.nextStopAt += (900 + Math.floor(rng(s) * 900)) * (city(s).quiet ? 2 : 1);
    }
    // cats and dogs sit on the sidewalk; pet one and it follows you for the rest of the day
    while (w.camX + s.view.w + 120 > w.nextPetAt) { while (w.crossings.some((c) => Math.abs(c.x + c.w / 2 - w.nextPetAt) < 110)) w.nextPetAt += 60; w.nextAid = (w.nextAid || 0) + 1; { const gp = goalNow(s, p), want = (gp.type === "pet" || gp.type === "adopt") && gp.kind, r0 = rng(s), r1 = rng(s); w.animals.push(newAnimal(s, want && r0 < .8 ? want : r0 < .5 ? "cat" : "dog", w.nextPetAt)); w.nextPetAt += Math.floor((1300 + r1 * 1500) / (want ? 2 : 1)); } }
    // dog poo on the sidewalk, now and then. Tap it to hop over; walk into it and you lose a few seconds cleaning your shoe
    while (w.camX + s.view.w + 150 > w.nextPooAt) { let x = w.nextPooAt; for (let k = 0; k < 30 && (w.crossings.some((c) => x > c.x - 60 && x < c.x + c.w + 60) || w.machines.some((m) => Math.abs(m.x - x) < 60) || (w.stops || []).some((t) => Math.abs(t.x - x) < 70)); k++) x += 40; { const r0 = rng(s), pr = Math.min(.8, OBSTACLES.poo.share * (city(s).pooRate ?? 1)), rest = Object.keys(OBSTACLES).filter((k) => k !== "poo" && !(k === "puddle" && w.weather === "snow")); let kind = "poo"; if (r0 >= pr) { const wet = w.weather === "rain" && rest.includes("puddle") && r0 < pr + (1 - pr) * .6; kind = wet ? "puddle" : rest[Math.floor(((r0 - pr) / (1 - pr)) * rest.length) % rest.length]; }   /* what's in the way: dog poo (how much depends on the city), or a puddle, gum, a banana peel, a cone */
      w.poos.push({ pid: w.poos.length + 1, x, kind, hopped: false, stepped: false }); } w.nextPooAt = x + Math.floor((700 + rng(s) * 1100) / (/^hop/.test(goalNow(s, p).type || "") ? 2.5 : 1)); }
    for (const po of w.poos) if (!po.stepped && !po.hopped && w.walking && !inCar(p) && Math.abs(kx - po.x) < 6) { po.stepped = true; const ob = OBSTACLES[po.kind || "poo"]; w.dayT += ob.delay; if (ob.stink) { w.stinkUntil = w.dayT + STINK_SECS; events.push({ type: "poo", secs: STINK_SECS }); } else events.push({ type: "oops", kind: po.kind, secs: ob.delay }); }
    w.poos = w.poos.filter((po) => po.x - w.camX > -100);
    // a dog walking with you sometimes smells a coin ahead: it runs to it (and digs it out of snow or leaves)
    const dogs = w.animals.filter((a) => a.follow && a.kind === "dog");
    if (dogs.length && !w.sniff && rng(s) < dt * SNIFF_RATE * dogs.reduce((a, d) => a + (d.nose || .5), 0)) {
      const tg = w.onWalk.filter((o) => !o.got && (o.coin || o.change) && o.x - kx > 60 && o.x - kx < 420).sort((a, b) => (b.hidden ? 1 : 0) - (a.hidden ? 1 : 0) || (b.coin ? 1 : 0) - (a.coin ? 1 : 0) || a.x - b.x)[0];
      if (tg) { const dg = dogs.slice().sort((a, b) => (b.nose || .5) - (a.nose || .5))[0]; w.sniff = { aid: dg.aid, oid: tg.oid, t0: w.dayT }; tg.hidden = null; tg.sniffed = true; events.push({ type: "sniff", aid: dg.aid, oid: tg.oid, rare: !!tg.coin, name: dg.name || null, pun: !!dg.pun }); }
    }
    if (dogs.length && w.walking && (w.fetchT == null || w.dayT - w.fetchT > 9)) {   // fetch: about every 9 seconds a following dog carries a nearby everyday coin to your feet
      const f = w.onWalk.find((o) => !o.got && o.change && !o.hidden && !o.fetched && Math.abs(o.x - kx) > 40 && Math.abs(o.x - kx) < 200 && !(w.sniff && w.sniff.oid === o.oid));
      if (f) { w.fetchT = w.dayT; f.x = kx + 22; f.lane = w.kidLane != null ? w.kidLane : .5; f.fetched = true; events.push({ type: "fetched", oid: f.oid, name: dogs[0].name || null }); } }
    if (w.sniff) { const o = w.onWalk.find((x) => x.oid === w.sniff.oid); if (!o || o.got || kx > o.x + 20 || w.dayT - w.sniff.t0 > 12) w.sniff = null; }
    w.animals.filter((a) => a.follow).forEach((a, i) => { const sn = w.sniff && w.sniff.aid === a.aid && w.onWalk.find((x) => x.oid === w.sniff.oid); a.sniffing = !!sn; const target = sn ? sn.x + 16 : kx - 38 * (i + 1), d = target - a.x; a.moving = Math.abs(d) > 3; a.x += d * Math.min(1, dt * 2.5); a.dir = d >= 0 ? 1 : -1; });
    w.animals = w.animals.filter((a) => a.follow || a.x - w.camX > -120);
    // little stories: a dog follows you, birds, a flying saucer…
    if (!w.story && w.dayT > w.nextStoryT) {
      const C = city(s), kinds = STORIES.filter((k) => (k === "icecream" ? !C.place || C.id === "beach" : k === "ufo" ? yearOf(me(s)) >= 1950 : true));
      const kind = rng(s) < .12 && yearOf(me(s)) >= 1950 ? "ufo" : kinds[Math.floor(rng(s) * kinds.length)];
      w.story = { kind, t0: w.dayT, x: kx + s.view.w * .4, dur: kind === "dog" ? 25 : kind === "ufo" ? 7 : kind === "crow" ? 10 : 9 }; events.push({ type: "story", kind });
    }
    if (w.story) {
      const st = w.story, age = w.dayT - st.t0;
      if (st.kind === "dog") st.x += (kx - 30 - st.x) * Math.min(1, dt * 2);
      if (st.kind === "ufo" && !st.dropped && age > 3.5) { st.dropped = true; w.onWalk.push({ oid: w.nextOid++, x: kx + 70, lane: .4, junk: junkById.spacetoken }); events.push({ type: "story-drop", kind: "ufo" }); }
      if (st.kind === "dropper") { st.x = kx + s.view.w * .42 + Math.sin(w.dayT * 3) * 10; if (age > .8 && (st.n || 0) < 6 && age > .8 + (st.n || 0) * 1.1) { st.n = (st.n || 0) + 1; w.onWalk.push({ oid: w.nextOid++, x: st.x - 14, lane: .35 + .1 * (st.n % 3), change: makeChange(s), face: st.n % 2 ? "heads" : "tails" }); if (st.n === 1) events.push({ type: "story-drop", kind: "dropper" }); } }   // one coin about every second, six in all
      if (st.kind === "crow") { if (!st.oid) { st.oid = w.nextOid++; st.x = kx + s.view.w * .55; w.onWalk.push({ oid: st.oid, x: st.x, lane: .3, change: makeChange(s, POCKET[city(s).cur || "us"].slice().sort((a, b) => b.v - a.v)[0]), face: "heads", crow: true }); }
        const o = w.onWalk.find((x) => x.oid === st.oid); if (o && o.got && !st.done) { st.done = "kid"; events.push({ type: "crow", got: true }); } else if (o && !o.got && age > 7 && !st.done) { st.done = "crow"; w.onWalk = w.onWalk.filter((x) => x.oid !== st.oid); events.push({ type: "crow", got: false }); } }
      if (st.kind === "dog" && !st.dropped && age > 18) { st.dropped = true; if (rng(s) < .5) { w.onWalk.push({ oid: w.nextOid++, x: kx + 50, lane: .5, change: makeChange(s) }); events.push({ type: "story-drop", kind: "dog" }); } }
      if (age > st.dur) { w.story = null; w.nextStoryT = w.dayT + 18 + rng(s) * 22; }
    }
    // people on the sidewalk stop at the curb while a car is coming, then cross
    for (const q of w.people) {
      const nx = q.x + q.dir * q.speed * dt, inside = (c, x, m) => x > c.x - m && x < c.x + c.w + m;
      const c = w.crossings.find((c) => !inside(c, q.x, 4) && inside(c, nx, 8));
      q.wait = !!(c && carNear(s, c)); if (!q.wait) q.x = nx;
      // passers-by flip you a coin: for looking sharp (more finery, more often), or right after they see you do a good deed. Never when you're stinky.
      if (!q.tipped && Math.abs(q.x - kx) < 26 && q.age !== "kid" && !stinky(s)) { q.tipped = true; const good = w.goodT != null && w.dayT - w.goodT < 4, st0 = styleOf(p), roll = rng(s);
        if (roll < (good ? .5 : Math.min(.45, st0 * .07))) { const c = makeChange(s), why = good ? (w.goodWhy || "deed") : "style"; p.purse.push(coinRec(c, "heads", 1)); p.cash = round2(p.cash + c.v); w.today.cash = round2(w.today.cash + c.v); bump(p, "tips"); q.say = good ? (w.goodWhy === "shoo" ? "My hero!" : "Thank you!") : ["Nice outfit!", "Looking sharp!", "Love the look!"][Math.floor(roll * 60) % 3]; q.sayT = s.t; if (good) w.goodT = null; touch(s, events); events.push({ type: "tip", why, d: c.d, v: c.v, kind: c.kind, year: c.year, x: q.x }); } }
    }
    for (const t of w.stops || []) {
      if (t.kind !== "bus" || t.x < w.camX - 150 || t.x > w.camX + s.view.w + 150) continue;
      if (t.busAt == null) t.busAt = w.dayT + 5 + rng(s) * 10;
      if (w.dayT >= t.busAt && !w.cars.some((v) => v.stopSid === t.sid)) { w.cars.push({ x: Math.min(t.x - 300, w.camX - 120), dir: 1, speed: 110, col: "#1a6ad0", bus: true, stopSid: t.sid, hold: 0 }); t.busAt = Infinity; }
    }
    for (const v of w.cars) {
      if (v.stopSid != null) { const t = (w.stops || []).find((x) => x.sid === v.stopSid);
        if (t && v.hold === 0 && v.x + v.speed * dt >= t.x) { v.x = t.x; v.hold = 3.5; v.speed0 = v.speed; v.speed = 0; const off = Math.floor(rng(s) * 3); events.push({ type: "bus-stop", sid: t.sid, on: t.waiting, off }); t.waiting = 0;
          for (let k = 0; k < off; k++) w.people.push({ age: rng(s) < .3 ? "kid" : rng(s) < .5 ? "elder" : "adult", x: t.x + (k ? 14 : -14), dir: k % 2 ? 1 : -1, speed: 30 + rng(s) * 20, look: Math.floor(rng(s) * 1e6), dog: false, h: .9 + rng(s) * .2, say: null, sayT: 0 }); }
        else if (t && v.hold > 0) { v.hold -= dt; if (v.hold <= 0) { v.hold = -1; v.speed = v.speed0 || 110; v.stopSid = null; t.busAt = w.dayT + 25 + rng(s) * 20; t.waiting = Math.floor(rng(s) * 3); } } }
      v.x += v.dir * v.speed * dt;
    }
    // traffic: a car that catches up with the one ahead slows down and follows it, a car length behind
    for (const dir of [1, -1]) { const lane = w.cars.filter((v) => v.dir === dir).sort((a, b) => (b.x - a.x) * dir); for (let i = 1; i < lane.length; i++) { const ahead = lane[i - 1], v = lane[i], gap = (ahead.x - v.x) * dir; if (gap < CAR_GAP) { v.x = ahead.x - CAR_GAP * dir; v.speed = Math.min(v.speed, ahead.speed); } } }
    w.people = w.people.filter((q) => q.x - w.camX > -80 && q.x - w.camX < s.view.w + 80);
    w.cars = w.cars.filter((v) => (v.stopSid != null && v.x < w.camX) || (v.x - w.camX > -200 && v.x - w.camX < s.view.w + 200));   // a bus on its way to a stop isn't dropped before it gets on screen
    w.onWalk = w.onWalk.filter((o) => !o.got && o.x - w.camX > -60);
    const door = doorAt(s); if (door !== w.door) { w.door = door; events.push({ type: "door", door }); }
    if (w.dayT >= dayLength(w)) { w.walking = false; s.mode = "night"; events.push({ type: "night", today: w.today }); }
  }

  // ---- the storyline: chapters in order, each one a goal. A small state machine that only moves forward ----
  // p.story = { ch: chapter index, base: the goal's counter when the chapter began, seen: chapter whose intro was shown, finished }
  function measure(p, g) {
    switch (g.type) {
      case "collect_change": return stat(p, "change");
      case "heads": return p.flips.heads; case "tails": return p.flips.tails;
      case "litter": return p.litter || 0; case "sell": return stat(p, "sold"); case "shoo": return stat(p, "shoo"); case "check_slot": return stat(p, "slots");
      case "find_any_rare": return Object.values(p.faces || {}).reduce((a, f) => a + f.heads + f.tails, 0);
      case "find_coin": { const f = (p.faces || {})[g.id]; return f ? f.heads + f.tails : 0; }
      case "junk": return (p.junk || {})[g.id] || 0;
      case "old_change": return stat(p, "oldchange"); case "pet": return stat(p, "pet_" + g.kind); case "hop": return stat(p, "hop"); case "hop_in": return stat(p, "hop@" + g.city); case "change_in": return stat(p, "change@" + g.city); case "change_season": return stat(p, "change#" + g.season);
      default: return 0;
    }
  }
  // how far along the current chapter is: { have, need, met }
  function goalState(p) {
    const st2 = p.story, ch = st2 && arcOf(p).chapters[st2.ch]; if (!ch) return null; const g = ch.goal;
    if (g.type === "visit") return { have: +(p.city === g.city), need: 1, met: p.city === g.city };
    if (g.type === "time_travel") { const ok = sameDecade(p.year, g.year); return { have: +ok, need: 1, met: ok }; }   // any year in that decade counts
    if (g.type === "buy") return { have: +!!p.items[g.item], need: 1, met: !!p.items[g.item] };
    if (g.type === "net_worth") { const w = netWorth(p); return { have: Math.floor(w), need: g.amount, met: w >= g.amount }; }
    if (g.type === "adopt") { const ok = (p.pets || []).some((x) => !g.kind || x.kind === g.kind); return { have: +ok, need: 1, met: ok }; }
    const need = g.count || 1, have = Math.max(0, measure(p, g) - (st2.base || 0)); return { have: Math.min(have, need), need, met: have >= need };
  }
  function startChapter(s, p, i) { const ch = arcOf(p).chapters[i]; p.story.ch = i; p.story.base = ch ? measure(p, ch.goal) : 0; }
  function nextArc(s, p, events) { p.story = { arc: (p.story.arc || 0) + 1, ch: 0, base: 0, seen: -1, finished: false }; startChapter(s, p, 0); events.push({ type: "arc-start", arc: p.story.arc, title: arcOf(p).title }); }
  function storyStep(s, events) {
    const p = me(s); if (!s.storyOn || !p) return;
    if (p.story && p.story.finished && (p.story.arc || 0) + 1 < ARCS.length) { nextArc(s, p, events); touch(s, events); }
    if (!p.story) { p.story = { ch: 0, base: 0, seen: -1, finished: false }; startChapter(s, p, 0); touch(s, events); }
    for (let guard = 0; guard < 20 && !p.story.finished; guard++) {
      const gs = goalState(p); if (!gs || !gs.met) break;
      const ch = arcOf(p).chapters[p.story.ch], r = ch.reward || {};
      if (r.cash) p.cash = round2(p.cash + r.cash); if (r.item && itemById[r.item]) p.items[r.item] = true;
      events.push({ type: "chapter-done", id: ch.id, title: ch.title, reward: r });
      s.talkQueue.push({ who: ch.giver, title: ch.title, lines: ch.done, kind: "done" });
      if (p.story.ch + 1 < arcOf(p).chapters.length) { startChapter(s, p, p.story.ch + 1); }
      else { const A = arcOf(p), ai = (p.story.arc || 0); s.talkQueue.push({ who: ai ? "juniper" : "pim", title: "The end", lines: A.ending, kind: "ending" }); events.push({ type: "story-finished", arc: ai, title: A.title });
        if (ai + 1 < ARCS.length) nextArc(s, p, events); else p.story.finished = true; }
      touch(s, events);
    }
    // the current chapter's intro, once
    const cur = arcOf(p).chapters[p.story.ch];
    if (!p.story.finished && cur && p.story.seen !== p.story.ch && !s.talkQueue.some((q) => q.kind === "intro") && !(s.talk && s.talk.kind === "intro" && s.talk.ch === p.story.ch)) s.talkQueue.push({ who: cur.giver, title: cur.title, lines: cur.intro, kind: "intro", ch: p.story.ch });
    // talk only out on the street, never in the middle of a shop
    if (s.talkQueue.length && s.mode === "walk") { if (s.world) s.world.walking = false; s.talk = Object.assign({ i: 0 }, s.talkQueue.shift()); s.mode = "talk"; events.push({ type: "talk", who: s.talk.who }); }
  }

  // ---- the state machine ----
  function dispatch(s, a) {
    const events = []; RNG_STATE = s; QUIET = !!(s.pid && s.players[s.pid] && (cityById[s.players[s.pid].city] || {}).quiet);
    if (!ALWAYS.includes(a.type) && !(MODES[s.mode] || []).includes(a.type)) { s.lastError = `${a.type} is not allowed while ${s.mode}`; return [{ type: "rejected", reason: s.lastError }]; }
    s.lastError = null;
    const reject = (reason) => { s.lastError = reason; events.push({ type: "rejected", reason }); return events; };
    const p = me(s);
    switch (a.type) {
      case "VIEW": s.view.w = Math.max(200, a.w || 390); break;
      case "TICK": tick(s, Math.min(.1, Math.max(0, a.dt || 0)), events); break;
      case "REMOTE_PLAYER": {
        const local = s.players[a.id], doc = normalize(a.doc);
        if (!local || doc.rev > local.rev) { s.players[a.id] = doc; events.push({ type: "remote-applied", pid: a.id }); }
        else events.push({ type: "remote-ignored", pid: a.id, local: local.rev, remote: doc.rev });
        break;
      }
      case "SELECT_PLAYER": if (!s.players[a.pid]) return reject("no such player"); s.pid = a.pid; startDay(s); events.push({ type: "day" }); break;
      case "ADD_PLAYER": { const name = String(a.name || "").trim().slice(0, 20); if (!name) return reject("needs a name"); const id = pid(name); if (!s.players[id]) s.players[id] = blank(name); s.pid = id; touch(s, events); startDay(s); events.push({ type: "day" }); break; }
      case "SWITCH_PLAYER": s.mode = "pick"; s.world && (s.world.walking = false); break;
      case "WALK": {
        const w = s.world; w.target = null; w.waitCid = null;
        if (a.on) { allowCross(s); w.walking = true; w.dir = a.dir === -1 ? -1 : 1; w.walkT = 0; break; }
        // letting go in the middle of a street: finish crossing to the far curb, never stop in the road
        const inSt = w.crossings.find((c) => kidWorldX(s) > c.x - CURB + 1 && kidWorldX(s) < c.x + c.w + 4);
        if (inSt && w.walking && kidWorldX(s) > inSt.x - CURB + 1) { w.target = inSt.x + inSt.w + 6; break; }
        w.walking = false; break;
      }
      case "WALK_TO": {   // tap a spot: walk there, either way (and across the sidewalk to `lane`), stopping at the curb if a street is in the way
        const kx = kidWorldX(s), x = +a.x; if (a.lane != null && isFinite(+a.lane)) s.world.laneTarget = Math.max(LANE_MIN, Math.min(LANE_MAX, +a.lane));
        if (x < kx - 4) { const tx = Math.max(x, backLimit(s)); s.world.dir = -1; s.world.walkT = 0; s.world.waitCid = null; if (tx < kx - 1) { s.world.target = tx; s.world.walking = true; events.push({ type: "walk-to", x: tx }); } else { s.world.walking = false; s.world.target = null; events.push({ type: "curb" }); } break; }
        s.world.dir = 1; s.world.walkT = 0;
        if (!(x > kx + 4)) { s.world.walking = false; s.world.target = null; break; }
        // a spot in the middle of a street means the other side of it
        const inSt = s.world.crossings.find((c) => x > c.x - CURB && x < c.x + c.w + 4); const tx = inSt ? inSt.x + inSt.w + 6 : x;
        allowCross(s, true); s.world.target = tx; s.world.walking = !s.world.waitCid; events.push({ type: s.world.waitCid ? "wait-signal" : "walk-to", x: tx }); break;
      }
      case "NEXT": { const t2 = s.talk; t2.i++; if (t2.i < t2.lines.length) break; if (t2.kind === "intro") p.story.seen = t2.ch; touch(s, events); s.talk = null; s.mode = "walk"; break; }
      case "HOP": { const po = s.world.poos.find((x) => x.pid === a.pid); if (!po) return reject("no poo there"); const d = po.x - kidWorldX(s); if (d < -6 || d > REACH * 1.6) { events.push({ type: "too-far" }); break; } po.hopped = true; events.push({ type: "hopped", kind: po.kind || "poo" }); bump(me(s), "hop"); bump(me(s), "hop@" + me(s).city); events.push({ type: "hop" }); break; }
      case "PET": {
        const an = s.world.animals.find((x) => x.aid === a.aid); if (!an) return reject("no animal there");
        if (Math.abs(an.x - kidWorldX(s)) > REACH * 1.3) { events.push({ type: "too-far" }); break; }
        const followers = s.world.animals.filter((x) => x.follow).length, now = !an.follow && followers < MAX_PETS;
        if (now) an.follow = true; an.pets = (an.pets || 0) + 1; bump(p, "pet_" + an.kind);
        events.push({ type: "pet", kind: an.kind, aid: an.aid, follow: now, full: !an.follow, x: an.x }); break;
      }
      case "TAP_COIN": {
        const o = s.world.onWalk.find((c) => c.oid === a.oid && !c.got);
        if (!o) return reject("no coin there");
        if (Math.abs(o.x - kidWorldX(s)) > reachFor(s, o)) { events.push({ type: "too-far", hidden: o.hidden || null }); break; }
        const T = s.world.today, wg = weightOf(o); if ((T.carry || 0) + wg > capacity(p)) { events.push({ type: "full", cap: capacity(p), carry: T.carry, g: wg }); break; }   // too heavy: go home and empty your pockets
        o.got = true; T.carry = Math.round(((T.carry || 0) + wg) * 10) / 10; T.count = (T.count || 0) + 1; p.taps = (p.taps || 0) + 1;
        if (o.trash) { s.world.goodT = s.world.dayT; s.world.goodWhy = "litter"; T.trash++; if (o.trash.recycle) { T.returnables = (T.returnables || 0) + 1; T.returnW = round2((T.returnW || 0) + (weightOf(o) || 0)); } T.recycle = round2(T.recycle + o.trash.recycle); p.litter = (p.litter || 0) + 1; touch(s, events); events.push({ type: "trash", id: o.trash.id, x: o.x, lane: o.lane, carry: T.carry, cap: capacity(p) }); break; }
        s.world.today.coins++;
        if (o.key) { p.items.timekey = true; touch(s, events); events.push({ type: "timekey", x: o.x, lane: o.lane }); break; }
        if (o.junk) { p.junk[o.junk.id] = (p.junk[o.junk.id] || 0) + 1; touch(s, events); events.push({ type: "junk", id: o.junk.id, x: o.x, lane: o.lane }); break; }
        const face = o.face || "heads"; if (o.coin || o.change) p.flips[face] = (p.flips[face] || 0) + 1;
        if (o.change) { bump(p, "change"); bump(p, "change@" + p.city); bump(p, "change#" + s.world.season); if (o.change.year < 1990) bump(p, "oldchange"); }
        if (o.change && o.change.kind) { const ck = p.changeKinds || (p.changeKinds = {}), e0 = ck[o.change.kind] || (ck[o.change.kind] = { n: 0, oldest: 9999 }); e0.n++; e0.oldest = Math.min(e0.oldest, o.change.year); }
        const cg = o.change ? gradeFor(h32(o.oid * 613 + p.day * 17 + 3), yearOf(p) - o.change.year) : 1; if (o.change) { p.purse.push(coinRec(o.change, face, cg)); p.cash = round2(p.cash + o.change.v); p.change = round2((p.change || 0) + o.change.v); s.world.today.cash = round2(s.world.today.cash + o.change.v); touch(s, events); events.push({ type: "pocket-change", d: o.change.d, kind: o.change.kind, year: o.change.year, grade: cg, face, x: o.x, lane: o.lane }); break; }
        const c = o.coin, isNew = !p.coins[c.id], sp = specimen(c, yearOf(p), o.oid * 7919 + p.day * 131 + Math.round(o.x));
        addCoin(p, c, sp); const fc = p.faces[c.id] || (p.faces[c.id] = { heads: 0, tails: 0 }); fc[face]++;
        if (!p.best || c.value > byId[p.best].value) p.best = c.id;
        touch(s, events);
        const near = s.world.people.find((q) => Math.abs(q.x - o.x) < 160); if (near && c.r >= 3) { near.say = ["Nice coin!", "Wow, rare!", "Lucky!", "Cool find!"][Math.floor(rng(s) * 4)]; near.sayT = s.t; }
        s.world.walking = false; s.prev = "walk"; s.mode = "card"; s.card = { id: c.id, found: isNew ? "new" : "again", face, landed: face, y: sp.y, g: sp.g };
        events.push({ type: "found", id: c.id, isNew, face, x: o.x, lane: o.lane, year: sp.y, grade: sp.g, value: coinValue(c, sp) });
        break;
      }
      case "OPEN_COIN": if (!byId[a.id]) return reject("no such coin"); s.prev = s.mode; s.mode = "card"; s.card = { id: a.id, found: null, face: "heads" }; if (s.world) s.world.walking = false; break;
      case "CLOSE": s.mode = s.prev || "walk"; s.card = null; break;
      case "FLIP": s.card.face = s.card.face === "tails" ? "heads" : "tails"; events.push({ type: "flip", face: s.card.face }); break;   // turn the coin over to see the other side
      case "TOGGLE_HAVE": if (!byId[a.id]) return reject("no such coin"); p.have[a.id] = !p.have[a.id]; touch(s, events); break;
      case "ENTER": if (!s.world.door) return reject("no door here"); s.world.walking = false; if (s.world.door === "booth" && !p.items.timekey) { events.push({ type: "booth-locked" }); break; } if (s.world.door === "store") { const wx = s.world.camX * PARALLAX + kidX(s); s.storeTab = storeKind(Math.floor(wx / LOT)); }
        s.mode = s.world.door === "coinshop" ? "shop" : s.world.door === "busstop" || s.world.door === "subway" ? "trip" : s.world.door; break;
      case "OPEN_TRIP": if (!s.world.today.carry) return reject("pockets are already empty"); s.world.walking = false; s.mode = "trip"; break;
      case "CHECK_SLOT": {
        const m = s.world.machines.find((x) => x.mid === s.world.machine); if (!m) return reject("no machine here"); if (m.checked) return reject("already checked this one");
        m.checked = true; bump(p, "slots"); const roll = rng(s);
        if (roll < .55) { events.push({ type: "slot", found: null }); break; }
        if (roll < .92) { const ch = makeChange(s); p.purse.push(coinRec(ch)); p.cash = round2(p.cash + ch.v); p.change = round2((p.change || 0) + ch.v); s.world.today.cash = round2(s.world.today.cash + ch.v); touch(s, events); events.push({ type: "slot", found: { change: ch.d } }); break; }
        const C = city(s), pool = COINS.filter((c) => c.r <= 3 && (C.coins.length ? C.coins.includes(c.id) || c.country === "USA" : c.country === "USA"));
        const c = pool[Math.floor(rng(s) * pool.length)], sf = rng(s) < .5 ? "heads" : "tails"; addCoin(p, c, specimen(c, yearOf(p), p.day * 977 + s.world.machine * 53 + 5)); (p.faces[c.id] || (p.faces[c.id] = { heads: 0, tails: 0 }))[sf]++; p.flips[sf]++; if (!p.best || c.value > byId[p.best].value) p.best = c.id; touch(s, events); events.push({ type: "slot", found: { coin: c.id } }); break;
      }
      // a real vending machine: put coins in, punch in a code (A1…), get your snack; leftover credit comes back from the coin return
      case "VEND_INSERT": {   /* (prices and credit are compared in the local money's own steps: ¥10s in Japan, pesos in Mexico) */
        // put in a dollar bill ({bill}), a coin from your purse ({idx}), or "a quarter" ({v}: your newest ordinary one). Old or silver coins get a warning first
        const m = machineHere(s); if (!m) return reject("no machine here"); let item = null;
        if (a.bill) return reject("this machine only takes coins");
        {
          let c = null;
          if (a.idx != null) c = p.purse[a.idx];
          else { const v = +a.v; const mine = p.purse.filter((x) => Math.abs(x.v - v) < 1e-9 && vendTakes(x)).sort((x, y) => (collectible(x) - collectible(y)) || (y.y - x.y)); c = mine[0]; if (!c) return reject(p.purse.some((x) => Math.abs(x.v - v) < 1e-9) ? "the machine doesn't take that" : "you don't have a coin like that"); }
          if (!c) return reject("you don't have a coin like that"); if (!vendTakes(c)) return reject("the machine doesn't take that");
          if (collectible(c) && !a.ok) { events.push({ type: "vend-warn", coin: c, idx: p.purse.indexOf(c) }); break; }
          p.purse.splice(p.purse.indexOf(c), 1); p.cash = round2(p.cash - c.v); item = c;
        }
        (m.inserted || (m.inserted = [])).push(item); m.credit = round2((m.credit || 0) + item.v); touch(s, events); events.push({ type: "vend-insert", v: item.v, coin: item.bill ? null : item, credit: m.credit }); break;
      }
      case "VEND_CODE": {
        const m = machineHere(s); if (!m) return reject("no machine here"); stockMachine(s, m); const code = String(a.code || "").toUpperCase(), slot = m.stock.find((z) => z.code === code), x = slot && snackById[slot.id];
        if (m.broken) { events.push({ type: "vend-broken", code }); break; }
        if (!x) { events.push({ type: "vend-bad", code }); break; }
        if (slot.n <= 0) { events.push({ type: "vend-sold-out", code, id: x.id }); break; }
        const px = snackPrice(s, x); if (vendUnits(s, m.credit || 0) < vendUnits(s, px)) { events.push({ type: "vend-short", code, need: round2(Math.max(0, px - (m.credit || 0))) }); break; }
        m.credit = Math.max(0, round2(m.credit - px)); m.inserted = []; slot.n--; (m.tray || (m.tray = [])).push(x.id); touch(s, events); events.push({ type: "vend-drop", id: x.id, code, credit: m.credit }); break;
      }
      // the snack fell into the flap at the bottom: reach in and grab it (the same snack twice in a day doesn't add up)
      case "GRAB_SNACK": {
        const m = machineHere(s); if (!m || !(m.tray || []).length) return reject("nothing in the flap"); const x = snackById[m.tray.shift()];
        const had = s.world.snacks || (s.world.snacks = {}); const fresh = !had[x.id]; if (fresh) applySnack(s, x); had[x.id] = true; touch(s, events); events.push({ type: "snack", id: x.id, again: !fresh, credit: m.credit || 0 }); break;
      }
      case "VEND_REFUND": { const m = machineHere(s); if (!m) return reject("no machine here"); const c = vendBack(p, m); if (c.amount) touch(s, events); events.push(Object.assign({ type: "vend-refund" }, c)); break; }
      case "BUY_SNACK": {
        const x = snackById[a.id]; if (!x) return reject("no such snack"); if (!afford(p, x.price)) return reject("not enough cash");
        const b = s.world.boost, had = s.world.snacks || (s.world.snacks = {}); if (had[x.id]) return reject("already had that today");
        spend(p, x.price); had[x.id] = true;
        applySnack(s, x); touch(s, events); events.push({ type: "snack", id: x.id }); break;
      }
      case "LEAVE": {
        if (s.mode === "vending") { const m = machineHere(s); if (m && m.credit) { events.push(Object.assign({ type: "vend-refund" }, vendBack(p, m))); touch(s, events); } }   // walking away: your coins come back
        s.mode = s.mode === "closet" ? (s.prev || "walk") : "walk"; break;
      }
      // file your best matching coins into a folder: each hole takes one, and a better one replaces a worse one (which goes back to you)
      case "FILL_FOLDER": {
        const f = folderById[a.id]; if (!f || !p) return reject("no such folder"); const alb = albumOf(p, f.id), plan = folderPlan(p, f.id); if (!plan.length) return reject("nothing to add");
        const wasDone = alb.every(Boolean); let added = 0, upgraded = 0;
        // take the coins out first (highest index first, so the positions stay right), then put back what they replace
        const takes = plan.map((q) => q.x), bagTakes = takes.filter((x) => x.src === "bag").sort((x, y) => y.i - x.i), purseTakes = takes.filter((x) => x.src === "purse").sort((x, y) => y.i - x.i);
        for (const x of bagTakes) { specsOf(p, x.id).splice(x.i, 1); p.coins[x.id]--; if (!p.coins[x.id]) { delete p.coins[x.id]; delete p.spec[x.id]; } }
        for (const x of purseTakes) { p.purse.splice(x.i, 1); p.cash = round2(p.cash - x.v); }
        for (const q of plan) { const old = alb[q.si], x = q.x; if (old) { upgraded++; if (old.src === "bag" && byId[old.id]) addCoin(p, byId[old.id], { y: old.y, g: old.g }); else if (old.rec) { p.purse.push(old.rec); p.cash = round2(p.cash + old.v); } } else added++;
          alb[q.si] = { src: x.src, id: x.id || null, k: x.k || null, d: x.d || null, key: x.key, name: x.name, y: x.y, g: x.g, v: x.v, rec: x.rec || null }; }
        touch(s, events); events.push({ type: "folder-filled", id: f.id, added, upgraded });
        if (!wasDone && alb.every(Boolean)) { p.cash = round2(p.cash + f.prize); (p.folders || (p.folders = {}))[f.id] = p.day; events.push({ type: "folder-done", id: f.id, name: f.name, prize: f.prize }); }
        break;
      }
      // coin show day: the judges look at one of your folders (how full, and what condition) and pin a ribbon on it
      case "EXHIBIT": {
        const f = folderById[a.id]; if (!f) return reject("no such folder"); if (!isShowDay(p)) return reject("no coin show today"); if (!albumOf(p, f.id).some(Boolean)) return reject("that folder is empty");
        if ((s.world.exhibited || {})[f.id]) return reject("already judged today"); const j = judge(p, f.id), order = RIBBONS.map((r) => r.id), had = (p.ribbons || {})[f.id];
        (s.world.exhibited || (s.world.exhibited = {}))[f.id] = true; p.cash = round2(p.cash + j.ribbon.prize); if (!had || order.indexOf(j.ribbon.id) < order.indexOf(had)) (p.ribbons || (p.ribbons = {}))[f.id] = j.ribbon.id;
        touch(s, events); events.push({ type: "exhibit", id: f.id, name: f.name, ribbon: j.ribbon.id, prize: j.ribbon.prize, score: j.score }); break;
      }
      // a roll of coins from the bank, at face value: 20 coins of one kind to search through. Most are ordinary; older ones turn up, and now and then a real find
      case "BUY_ROLL": {
        const cur = city(s).cur || "us", base = POCKET[cur].find((x) => x.d === a.d); if (!base) return reject("no such roll"); const cost = round2(base.v * ROLL_SIZE);
        if (((s.world.rolls || 0)) >= ROLLS_A_DAY) return reject("only " + ROLLS_A_DAY + " rolls a day"); if (!afford(p, cost)) return reject("not enough cash");
        spend(p, cost); s.world.rolls = (s.world.rolls || 0) + 1; const got = [], finds = [];
        for (let k = 0; k < ROLL_SIZE; k++) { const m = [makeChange(s, base, cur), makeChange(s, base, cur), makeChange(s, base, cur), makeChange(s, base, cur)].sort((x, y) => x.year - y.year)[0], g = gradeFor(rng(s), yearOf(p) - m.year);   /* the oldest of four draws: rolls are where old coins hide */
          const rare = cur === "us" && ROLL_FINDS[base.d] && rng(s) < .04 ? byId[ROLL_FINDS[base.d][Math.floor(rng(s) * ROLL_FINDS[base.d].length)]] : null;
          if (rare && rare.from <= yearOf(p)) { const sp = specimen(rare, yearOf(p), p.day * 7 + k * 31 + s.world.rolls); addCoin(p, rare, sp); (p.faces[rare.id] || (p.faces[rare.id] = { heads: 0, tails: 0 })).heads++; finds.push({ id: rare.id, y: sp.y, g: sp.g }); }
          else { p.purse.push(coinRec(m, "heads", g)); p.cash = round2(p.cash + m.v); got.push({ k: m.kind, y: m.year, g }); } }
        // a find replaces an ordinary coin: you paid face value for it, which is the whole fun
        touch(s, events); events.push({ type: "roll", d: base.d, cost, coins: got.length, oldest: got.reduce((m, c) => Math.min(m, c.y), 9999), old: got.filter((c) => collectible({ k: c.k, d: base.d, y: c.y })).length, finds }); break;
      }
      case "SELL": {
        const c = byId[a.id]; if (!c || !p.coins[a.id]) return reject("you don't have that coin");
        const sold1 = takeWorst(p, a.id);
        const pay = round2(coinValue(c, sold1) * SHOP_PAYS); p.cash = round2(p.cash + pay); s.world.today.cash = round2(s.world.today.cash + pay); touch(s, events); events.push({ type: "sold", id: a.id, pay }); bump(p, "sold"); break;
      }
      // the Coin Shop sells a few coins too, for 25% more than they're worth (the dealer's cut). The coin the story needs is always in stock
      case "BUY_COIN": {
        const it = shopStock(s).find((x) => x.id === a.id); if (!it) return reject("not for sale today"); if (!afford(p, it.price)) return reject("not enough cash");
        if (it.date) { spend(p, it.price); p.purse.push({ k: it.k, d: it.d, v: it.v, y: it.y, f: "heads", c: "us", g: it.g }); p.cash = round2(p.cash + it.v); (s.world.bought || (s.world.bought = {}))[it.id] = true; touch(s, events); events.push({ type: "bought-coin", id: it.id, date: true, name: it.name, era: it.era, price: it.price }); break; }
        spend(p, it.price); const c = byId[it.id]; addCoin(p, c, { y: it.y, g: it.g }); (p.faces[c.id] || (p.faces[c.id] = { heads: 0, tails: 0 })).heads++;
        if (!p.best || c.value > byId[p.best].value) p.best = c.id; (s.world.bought || (s.world.bought = {}))[c.id] = true; touch(s, events); events.push({ type: "bought-coin", id: c.id, price: it.price }); break;
      }
      case "SELL_ALL_BUT_BEST": {
        const bag = COINS.filter((c) => p.coins[c.id]); if (!bag.length) return reject("bag is empty");
        const top = (c) => Math.max(...specsOf(p, c.id).map((sp) => coinValue(c, sp))), best = bag.slice().sort((x, y) => top(y) - top(x))[0];
        for (const c of bag) { const keep = c === best ? 1 : 0; let pay = 0; while ((p.coins[c.id] || 0) > keep) pay += coinValue(c, takeWorst(p, c.id)) * SHOP_PAYS; pay = round2(pay); p.cash = round2(p.cash + pay); s.world.today.cash = round2(s.world.today.cash + pay); }
        bump(p, "sold", bag.reduce((a, c) => a + (c === best ? Math.max(0, (p.coins[c.id] || 0)) : 0), 0) || bag.length); touch(s, events); events.push({ type: "sold" }); break;
      }
      case "STORE_TAB": s.storeTab = ["style", "purse", "ride", "home"].includes(a.tab) ? a.tab : "style"; break;
      case "BUY": { const it = itemById[a.id]; if (!it) return reject("no such item"); if (p.items[it.id]) return reject("already yours"); if (!afford(p, it.price)) return reject("not enough cash"); spend(p, it.price); p.items[it.id] = true; touch(s, events); events.push({ type: "bought", id: it.id }); break; }
      case "FLY": { const c = cityById[a.city]; if (!c) return reject("no such city"); if (c.id === p.city) return reject("already here"); if (!canGo(p, c)) return reject("no bus crosses the ocean: take the bus to " + cityById[HUB].name + " and fly from there"); if (!afford(p, c.ticket)) return reject("not enough cash"); spend(p, c.ticket); p.city = c.id; p.visited[c.id] = true; touch(s, events); startDay(s, true); events.push({ type: "flew", city: c.id }); break; }
      case "TIME_TRAVEL": {
        const y = a.year == null ? null : +a.year, era = y === null ? null : eraFor(y);
        if (s.mode === "airport" && y !== null) return reject("the time machine is a phone booth on the street");
        if (y !== null && !(Number.isInteger(y) && y >= MIN_YEAR && y < NOW)) return reject("the time machine can't go there");
        if (y === p.year) return reject("already in that year");
        const price = era ? era.price : 0;   // coming back to today is free
        if (!afford(p, price)) return reject("not enough cash");
        const fare = y !== null ? yearCoins(p, y)[0] : null; if (y !== null && !fare) return reject("you need a coin dated " + y);   /* going back to today never takes a coin */
        if (fare) { if (fare.src === "bag") { specsOf(p, fare.id).splice(fare.i, 1); p.coins[fare.id]--; if (!p.coins[fare.id]) { delete p.coins[fare.id]; delete p.spec[fare.id]; } } else { p.purse.splice(fare.i, 1); p.cash = round2(p.cash - fare.v); } }   /* the booth keeps the coin */
        spend(p, price); p.year = y; touch(s, events); startDay(s, true); events.push({ type: "time-travel", year: y, coin: fare ? { src: fare.src, id: fare.id || null, k: fare.k || null, d: fare.d || null, y: fare.y, name: fare.name } : null }); break;
      }
      // ride the bus (or subway) along this street to the next Coin Shop, Store or Airport: you get off right at its door
      case "RIDE": {
        const w = s.world, stop = stopAt(s); if (!stop) return reject("no stop here"); const opt = rideOptions(s).find((o) => o.to === a.to); if (!opt) return reject("no " + a.to + " ahead");
        if (!afford(p, opt.price)) return reject("not enough cash"); spend(p, opt.price);
        const kx0 = kidWorldX(s); w.camX = (opt.lot * LOT + 95 - kidX(s)) / PARALLAX; const kx1 = kidWorldX(s);
        for (const c of w.crossings) if (c.x > kx0 - 20 && c.x < kx1 + 20) { c.crossed = true; c.looked = true; }   // the bus drove over these streets for you
        w.walking = false; w.target = null; w.dir = 1; w.dayT += opt.secs; s.mode = "walk"; touch(s, events); events.push({ type: "rode", by: stop.kind, to: opt.to, price: opt.price, secs: opt.secs }); break;
      }
      // the bottle machine at a store: feed it the cans and bottles you picked up, and it pays their deposit in coins, right now
      case "RETURN_BOTTLES": {
        const T = s.world.today, n = T.returnables || 0, amt = round2(T.recycle || 0); if (!n || amt <= 0) return reject("no cans or bottles to return");
        const coins = giveChange(p, amt); T.cash = round2(T.cash + amt); T.carry = Math.max(0, round2((T.carry || 0) - (T.returnW || 0))); T.recycle = 0; T.returnables = 0; T.returnW = 0; bump(p, "returned", n);
        touch(s, events); events.push({ type: "returned", n, amount: amt, coins: (coins || []).length }); break;
      }
      case "GO_HOME": {   // empty your pockets at home (or your hotel): cans and bottles pay their deposit, and the trip costs daylight
        const w = s.world, T = w.today; if (!T.carry) return reject("pockets are already empty");
        const opt = tripOptions(s).find((o) => o.by === (a.by || "walk")); if (!opt) return reject("no " + a.by + " here");
        if (!afford(p, opt.price)) return reject("not enough cash for the " + opt.by);
        spend(p, opt.price);
        const rec = round2(T.recycle || 0); giveChange(p, rec); T.cash = round2(T.cash + rec);
        const trash = T.trash, washed = stinky(s); w.stinkUntil = 0; T.carry = 0; T.count = 0; T.trash = 0; T.recycle = 0; T.returnables = 0; T.returnW = 0; const stashed = stash(p); w.walking = false; w.dayT += opt.secs; w.trips = (w.trips || 0) + 1; touch(s, events); s.mode = "walk";
        events.push({ type: "emptied", washed, recycled: rec, trash, stashed, hotel: p.city !== "home", by: opt.by, price: opt.price, secs: opt.secs });
        if (w.dayT >= dayLength(w)) { s.mode = "night"; events.push({ type: "night", today: T }); }
        break;
      }
      case "ADOPT": {   // a pet that followed you today comes home with you for good
        const an = (s.world.animals || []).find((x) => x.aid === a.aid && x.follow && !x.adopted); if (!an) return reject("no pet like that followed you");
        if (p.pets.length >= MAX_ADOPT) return reject("you already have " + MAX_ADOPT + " pets");
        const names = PET_NAMES[an.kind].filter((n) => !p.pets.some((q) => q.name === n)), name = an.name && !p.pets.some((q) => q.name === an.name) ? an.name : names[an.aid % names.length] || an.kind;
        p.pets.push({ kind: an.kind, look: an.look, name, pun: !!an.pun, nose: an.nose || .5 }); an.adopted = true; touch(s, events); events.push({ type: "adopted", kind: an.kind, name, food: PET_FOOD[an.kind] }); break;
      }
      case "REHOME": { const q = p.pets[a.i]; if (!q) return reject("no such pet"); p.pets.splice(a.i, 1); touch(s, events); events.push({ type: "rehomed", name: q.name }); break; }
      case "SLEEP": { const rec = round2((s.world && s.world.today.recycle) || 0); if (rec) { giveChange(p, rec); events.push({ type: "recycled", amount: rec }); } stash(p); const b = nightBills(p), paid = round2(Math.min(funds(p), b.total)); spend(p, paid); p.lost = round2((p.lost || 0) + paid); p.day++; touch(s, events); startDay(s); events.push({ type: "bills", ...b, paid }); events.push({ type: "day" }); break; }
      case "LOOK": { const c = crossingAhead(s); if (!c) return reject("no street to cross here"); c.looked = true; events.push({ type: "looked", car: carInCrossing(s, c) }); break; }
      case "SHOO": { const th = s.world.thief; if (!th || th.state !== "sneak") return reject("nobody to shoo"); if (Math.abs(th.x - kidWorldX(s)) > REACH * 1.6) { events.push({ type: "too-far" }); break; } th.state = "flee"; th.took = 0; s.world.goodT = s.world.dayT; s.world.goodWhy = "shoo"; bump(p, "shoo"); events.push({ type: "shoo" }); break; }
      case "OK": s.mode = "night"; s.world.walking = false; break;
      case "OPEN_CLOSET": s.prev = s.mode; s.mode = "closet"; if (s.world) s.world.walking = false; break;
      case "WEAR": {
        const w = p.wear, v = a.value;
        if (a.slot === "shirt" || a.slot === "pants") { if (!(v >= 0 && v < WARDROBE[a.slot].length)) return reject("no such colour"); w[a.slot] = v; }
        else if (a.slot === "hat") { if (!["auto", "none", "cap", "tophat", "crown"].includes(v) || (v !== "auto" && v !== "none" && !p.items[v])) return reject("you don't own that hat"); w.hat = v; }
        else if (["shades", "chain", "suit"].includes(a.slot)) w[a.slot] = !!v;
        else return reject("no such slot");
        touch(s, events); break;
      }
      default: return reject("unknown action " + a.type);
    }
    storyStep(s, events); dailyStep(s, events);
    return events;
  }

  // ---- the robot: a kid who plays by itself (type the name "Robot", "Autopilot" or "Automaton"). One move at a time, through the same actions a kid's taps make ----
  const ROBOT_NAMES = ["robot", "autopilot", "automaton"];
  const isRobot = (p) => !!p && ROBOT_NAMES.includes(String(p.name || "").trim().toLowerCase());
  // what the robot would like to buy next, if it can afford it and still keep `reserve`: things that help it play
  const BOT_WISH = ["backpack", "purse", "umbrella", "bike", "kicks", "safe", "apartment", "scooter", "zipwallet", "wagon", "house"];
  function botWant(s, p, reserve) { for (const id of BOT_WISH) { const it = itemById[id]; if (!it || p.items[id]) continue; if (id === "umbrella" && s.world.weather !== "rain") continue; if (spendable(p) - it.price >= reserve) return it; return null; } return null; }
  const purseLocal = (p) => p.purse.filter((x) => vendTakes(x) && !collectible(x)).reduce((a, c) => a + c.v, 0);
  function botStep(s) {
    const p = me(s); if (!p) return null; const w = s.world, m = s.mode;
    const ch = s.storyOn && p.story && !p.story.finished ? arcOf(p).chapters[p.story.ch] : null, g = ch ? ch.goal : {};
    // where the goal wants you to be: a city (visit, coins or hops there), or anywhere it's the right season (south of the equator the seasons are flipped)
    const seasonCity = g.type === "change_season" && w && w.season !== g.season ? CITIES.find((c) => !c.place && !c.quiet && c.id !== p.city && seasonOf(Object.assign({}, p, { city: c.id })).id === g.season) : null;
    const goCity = g.type === "visit" || g.type === "change_in" || g.type === "hop_in" ? g.city : seasonCity ? seasonCity.id : null;
    const era = g.type === "time_travel" ? ERAS.find((e) => e.year === g.year) : null, there = g.type === "time_travel" && sameDecade(p.year, g.year), needCash = goCity && p.city !== goCity ? cityById[goCity].ticket + 10 : era ? era.price + 30 : 0;
    const reserve = Math.max(15, needCash + (g.type === "find_coin" ? 5 : 0));   // money kept back for the story's next trip
    if (m === "talk") return { type: "NEXT" };
    if (m === "card") return { type: "CLOSE" };
    if (m === "hospital") return { type: "OK" };
    if (m === "night" && !w.botFiled) { w.botFiled = true; const fo = FOLDERS.find((f) => folderPlan(p, f.id).length); if (fo) return { type: "FILL_FOLDER", id: fo.id }; }
    if (m === "night") { const f = (w.animals || []).find((a) => a.follow && !a.adopted && (g.type === "adopt" ? a.kind === (g.kind || a.kind) : p.pets.length === 0 && afford(p, 40))); if (f && p.pets.length < MAX_ADOPT && !w.botAdopted) { w.botAdopted = true; return { type: "ADOPT", aid: f.aid }; } return { type: "SLEEP" }; }
    if (m === "booth") return g.type === "time_travel" && !there && afford(p, era.price) && eraCoins(p, g.year).length ? { type: "TIME_TRAVEL", year: eraCoins(p, g.year)[0].y } : p.year !== null && !era ? { type: "TIME_TRAVEL", year: null } : { type: "LEAVE" };
    if (m === "airport") { if (era && !there && cityById[p.city].quiet) { if (afford(p, cityById[HUB].ticket + era.price)) return { type: "FLY", city: HUB }; } if (goCity && p.city !== goCity) { const to = canGo(p, cityById[goCity]) ? goCity : HUB; if (afford(p, cityById[to].ticket)) return { type: "FLY", city: to }; } return { type: "LEAVE" }; }
    if (m === "shop" && g.type === "time_travel" && !there && !eraCoins(p, g.year).length) { const it = shopStock(s).find((x) => x.date && x.era === g.year); if (it && afford(p, it.price)) return { type: "BUY_COIN", id: it.id }; }
    if (m === "shop" && g.type === "find_coin") { const it = shopStock(s).find((x) => x.id === g.id); if (it && afford(p, it.price)) return { type: "BUY_COIN", id: it.id }; }
    if (m === "shop") return ((needCash && !afford(p, needCash) && coinWorth(p) > 5) || coinWorth(p) > 40) && !w.botSold ? (w.botSold = true, { type: "SELL_ALL_BUT_BEST" }) : { type: "LEAVE" };
    if (m === "store") { const it = botWant(s, p, reserve); if (it && it.kind === s.storeTab) { w.botBought = true; return { type: "BUY", id: it.id }; } return { type: "LEAVE" }; }
    if (m === "trip") return w.today.carry ? { type: "GO_HOME", by: (tripOptions(s).find((o) => o.price === 0 || afford(p, o.price)) || { by: "walk" }).by } : { type: "LEAVE" };
    if (m === "vending" && (machineHere(s).tray || []).length) return { type: "GRAB_SNACK" };
    if (m === "vending") { const mh = machineHere(s); if (mh && !mh.checked) return { type: "CHECK_SLOT" };
      if (mh && !mh.broken && !w.botSnack && mh.stock) { const slot = mh.stock.find((z) => z.n > 0 && !(w.snacks || {})[z.id]), price = slot && snackPrice(s, snackById[slot.id]);
        if (slot) { if (vendUnits(s, mh.credit || 0) >= vendUnits(s, price)) { w.botSnack = true; return { type: "VEND_CODE", code: slot.code }; } const c = p.purse.filter((x) => vendTakes(x) && !collectible(x)).sort((a, b) => b.v - a.v)[0]; if (c && purseLocal(p) + (mh.credit || 0) >= price) return { type: "VEND_INSERT", idx: p.purse.indexOf(c) }; } }
      return { type: "LEAVE" }; }
    if (m !== "walk") return MODES[m] && MODES[m].includes("LEAVE") ? { type: "LEAVE" } : null;
    const kx = kidWorldX(s), door = w.door, doorKey = door ? door + ":" + (w.machine || w.stop || Math.floor((w.camX * PARALLAX + kidX(s)) / LOT)) : null;
    if (w.botDoor && w.botDoor !== doorKey) w.botDoor = null;   // walked away from the last door: it can be used again
    const pick = botWalk(s, p, g, era, needCash, reserve, kx, door, goCity, there);
    if (pick && pick.type === "ENTER") { if (w.botDoor === doorKey) return w.walking ? null : { type: "WALK", on: true }; w.botDoor = doorKey; }
    return pick;
  }
  function botWalk(s, p, g, era, needCash, reserve, kx, door, goCity, there) {
    const w = s.world, followers = w.animals.filter((a2) => a2.follow).length;
    // step over poo: hop when it's just ahead
    const po = (w.poos || []).find((x) => !x.stepped && !x.hopped && x.x - kx > 4 && x.x - kx < 50); if (po) return { type: "HOP", pid: po.pid };
    // a store with something worth buying, a coin shop when the bag is full of value, a vending machine snack now and then
    if (door === "store" && !w.botBought && botWant(s, p, reserve)) return { type: "ENTER" };
    if (door === "coinshop" && coinWorth(p) > 40 && !w.botSold) return { type: "ENTER" };
    if (door === "vending" && machineHere(s) && machineHere(s).checked && !w.botSnack && purseLocal(p) > 1.5) return { type: "ENTER" };
    // say hi to a dog or cat now and then (they might follow you home)
    if ((!w.botPets || w.botPets < 2) && followers < MAX_PETS) { const an = w.animals.find((a2) => !a2.follow && Math.abs(a2.x - kx) < REACH * .8); if (an) { w.botPets = (w.botPets || 0) + 1; return { type: "PET", aid: an.aid }; } }
    if (door === "booth" && p.items.timekey && ((era && !there && afford(p, era.price) && eraCoins(p, g.year).length) || (p.year !== null && !era))) return { type: "ENTER" };
    if (door === "airport" && goCity && p.city !== goCity && afford(p, cityById[canGo(p, cityById[goCity]) ? goCity : HUB].ticket)) return { type: "ENTER" };
    if (door === "airport" && era && !there && cityById[p.city].quiet && afford(p, cityById[HUB].ticket + era.price)) return { type: "ENTER" };   // no phone booths at home: go to the city
    if (door === "coinshop" && g.type === "time_travel" && !there && !eraCoins(p, g.year).length && !w.botShopped && afford(p, 5)) { w.botShopped = true; return { type: "ENTER" }; }
    if (door === "coinshop" && g.type === "find_coin" && !w.botShopped && shopStock(s).some((x) => x.id === g.id && afford(p, x.price))) { w.botShopped = true; return { type: "ENTER" }; }
    if (door === "coinshop" && needCash && !afford(p, needCash) && coinWorth(p) > 5 && !w.botSold) return { type: "ENTER" };
    if (door === "vending" && machineHere(s) && !machineHere(s).checked) return { type: "ENTER" };
    if (followers < MAX_PETS && (w.botGoalPets || 0) < 6) for (const an of w.animals) if (!an.follow && Math.abs(an.x - kx) < REACH && (g.type === "pet" || g.type === "adopt") && an.kind === (g.kind || an.kind)) { w.botGoalPets = (w.botGoalPets || 0) + 1; return { type: "PET", aid: an.aid }; }
    const th = w.thief; if (th && th.state === "sneak" && Math.abs(th.x - kx) < REACH) return { type: "SHOO" };
    // pockets: only grab what still fits; nearly full, or something good won't fit → go home and empty them
    const room = capacity(p) - (w.today.carry || 0), near = w.onWalk.filter((c) => !c.got && Math.abs(c.x - kx) < 40);
    if (room < 8 || near.some((c) => weightOf(c) > room && (c.coin || c.change))) return { type: "GO_HOME" };
    const o = near.find((c) => weightOf(c) <= room); if (o) return { type: "TAP_COIN", oid: o.oid };
    const ahead = w.crossings.find((c) => !c.crossed && c.x - kx > -4 && c.x - kx < 40);
    if (ahead && carNear(s, ahead)) return w.walking ? { type: "WALK", on: false } : null;
    return w.walking ? null : { type: "WALK", on: true };
  }
  const API = { ARCS, arcOf, styleOf, hasCat, CAT_LUCK, OBSTACLES, dailyState, travelYears, byBus, sameLand, eraFor, yearCoins, MIN_YEAR, sameDecade, eraCoins, dateCoin, HISTORY, thiefLevel, thiefGuise, FOLDERS, folderState, folderPlan, albumOf, albumWorth, isShowDay, judge, lookOf, vendUnits, snackPrice, gradeMult, GRADES, coinValue, specsOf, specimen, yearsOf, vendTakes, curOf, makeChange, shopStock, SHOP_MARKUP, rideOptions, weightOf, dayLength, canGo, HUB, backLimit, burst, BURST, LANE_MIN, LANE_MAX, stockMachine, VEND_STYLES, isRobot, botStep, ROBOT_NAMES, keysOn, collectible, purseTotal, billsOf, spendable, OLD_KINDS, stinky, STINK_SECS, STINK_SLOW, SNIFF_RATE, newAnimal, snackCode, nextCurb, CURB, CAR_GAP, vpX, goalState, measure, storyStep, STORY, makeChange, crossOk, toLotX, POO_DELAY, storeKind, STORE_KINDS, sideShop, SIDE_SHOPS, funds, afford, weightOf, MAX_ADOPT, tripOptions, stopAt, CAR_FARE, capacity, POCKETS, HOME_TRIP, TRASH_WEIGHT, onboarded, ONBOARD_TAPS, MAX_PETS, restBonus, carNear, seasonOf, eraOf, yearOf, weatherSlow, reachFor, dayLength, PAST_LUCK, PAST_HOTEL, nightBills, guard, inCar, SHOP_PAYS, UPKEEP, THIEF_STEALS, HOSPITAL, carInCrossing, create, dispatch, MODES, ALWAYS, DAY, WALK, LOT, REACH, PARALLAX, pid, blank, normalize, netWorth, coinWorth, rankOf, owned, bestRide, homeLevel, lotAt, kidX, me, city, data: D };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else root.CoinEngine = API;
})(typeof window !== "undefined" ? window : globalThis);
