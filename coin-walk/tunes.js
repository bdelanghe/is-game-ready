// Coin Walk's tunes, as data: the game plays them (music.js) and the analysis tool measures them (qa/music.ts).
// Every place has a hand-written melody in three sections (A, B, C). A song is a form built from the sections, e.g. A A' B A'.
//
// How a bar is written: one character per eighth note. A digit or letter starts a note on that step of the place's scale
// (0 = the home note, 7 = the same note an octave up in a 7-note scale; a = 10, b = 11, c = 12), "-" holds it, "." is a rest.
// "4-234---" = sol (a quarter), mi, fa (eighths), sol (a half). Waltz places have 6 characters in a bar, the others 8.
// Each section also says which chord each bar sits on (prog: the scale step of the chord's bottom note).
(function (root) {
  const THEMES = {
    home:    { bpm: 100, root: 60, scale: [0, 2, 4, 5, 7, 9, 11], lead: "triangle" },                              // easy-going major
    nyc:     { bpm: 116, root: 58, scale: [0, 2, 3, 5, 7, 9, 10], lead: "square", swing: .22, vol: .5 },           // jazzy, swung
    toronto: { bpm: 104, root: 62, scale: [0, 2, 4, 5, 7, 9, 11], lead: "triangle" },
    mexico:  { bpm: 132, root: 65, scale: [0, 2, 4, 5, 7, 9, 10], lead: "triangle", waltz: true },                 // mariachi-ish waltz
    london:  { bpm: 96, root: 62, scale: [0, 2, 4, 5, 7, 9, 11], lead: "sine", bells: true },                      // stately, with chimes
    paris:   { bpm: 108, root: 57, scale: [0, 2, 3, 5, 7, 8, 11], lead: "sawtooth", waltz: true, vol: .35 },       // accordion musette
    tokyo:   { bpm: 110, root: 62, scale: [0, 2, 4, 7, 9], lead: "sine", bells: true },                            // five-note scale
    sydney:  { bpm: 104, root: 64, scale: [0, 2, 4, 5, 7, 9, 10], lead: "triangle" },
    beach:   { bpm: 86, root: 64, scale: [0, 2, 4, 7, 9], lead: "triangle", swing: .15 },                          // lazy ukulele
    park:    { bpm: 94, root: 67, scale: [0, 2, 4, 5, 7, 9, 11], lead: "sine" },
    fair:    { bpm: 140, root: 60, scale: [0, 2, 4, 5, 7, 9, 11], lead: "square", waltz: true, vol: .4 },          // calliope
  };
  // A = three bars + a first ending (it leaves you hanging); A' = the same three bars + a second ending (it comes home).
  const TUNES = {
    home:    { A: "2-234--- 5-457--- 7-655---", end1: "4-321---", end2: "4-320---", pA: [0, 5, 3, 4], pA2: [0, 5, 3, 0],
               B: "3-4-5-3- 4-----3- 3-4-5-3- 4-6-8---", pB: [3, 0, 3, 4], C: "7-767-5- 5-545-3- 4-234-5- 7-6-4---", pC: [5, 3, 0, 4] },
    nyc:     { A: "0.23--4- 3.56--5- 5-4-3-1-", end1: "4--21---", end2: "2--10---", pA: [0, 3, 1, 4], pA2: [0, 3, 1, 0],
               B: "7-6-5-4- 5--35--- 4-2-0-2- 4-------", pB: [3, 3, 0, 0], C: "1.35--3- 4.68--6- 7--6-5-4 2-1-0---", pC: [1, 4, 0, 0] },
    toronto: { A: "2--34-2- 1--23-1- 0--12-0-", end1: "3-2-1---", end2: "2-1-0---", pA: [0, 4, 5, 4], pA2: [0, 4, 5, 0],
               B: "5--67-5- 4--32--- 5--67-5- 6--54---", pB: [3, 0, 3, 4], C: "7-5-7-5- 5-3-5-3- 4--32-4- 4-6-8---", pC: [5, 3, 0, 4] },
    mexico:  { A: "4-4-5- 4---2- 1-1-2-", end1: "1-----", end2: "0-----", pA: [0, 0, 4, 4], pA2: [0, 0, 4, 0],
               B: "5-5-7- 5---3- 4-4-5- 4-----", pB: [3, 3, 0, 0], C: "7-6-5- 5-4-3- 4-3-1- 0-----", pC: [0, 3, 4, 0] },
    london:  { A: "0-1-2--- 3-2-3--- 4-5-4-6-", end1: "8-------", end2: "7-------", pA: [0, 3, 4, 4], pA2: [0, 3, 4, 0],
               B: "7-6-5--- 5-4-3--- 4-3-2--- 1-2-1---", pB: [5, 3, 0, 4], C: "3-4-5-7- 4-----2- 3-4-5-7- 6-----4-", pC: [3, 0, 3, 4] },
    paris:   { A: "0-1-2- 3---2- 4-3-2-", end1: "1-----", end2: "0-----", pA: [0, 3, 4, 4], pA2: [0, 3, 4, 0],
               B: "4-5-6- 7---4- 3-4-5- 6---4-", pB: [0, 0, 3, 4], C: "5-4-3- 2-3-2- 1-2-1- 0-----", pC: [3, 0, 4, 0] },
    tokyo:   { A: "2-34--3- 5-43--2- 4-56--4-", end1: "2-------", end2: "0-------", pA: [0, 3, 4, 2], pA2: [0, 3, 4, 0],
               B: "5-5-7-5- 4-2-4--- 5-5-7-5- 6-----4-", pB: [3, 0, 3, 4], C: "4-6-4-3- 2-4-2-1- 3-5-3-2- 0-------", pC: [4, 2, 3, 0] },
    sydney:  { A: "0-1-2-12 1-2-3-23 5-4-3-45", end1: "4-------", end2: "2-1-0---", pA: [0, 6, 3, 4], pA2: [0, 6, 3, 0],
               B: "5-6-5-3- 4-3-4--- 3-4-3-1- 2-------", pB: [3, 0, 6, 0], C: "4-5-4-2- 3-4-5-3- 6-5-3-1- 2-1-0---", pC: [0, 3, 6, 0] },
    beach:   { A: "2--12--- 3--23--- 2--10-3-", end1: "3-------", end2: "0-------", pA: [0, 3, 0, 3], pA2: [0, 3, 0, 0],
               B: "4--54--- 5--23--- 4--56--- 5--43---", pB: [4, 3, 4, 3], C: "5-3-4-2- 4--34--- 3-2-1-2- 0-------", pC: [0, 4, 3, 0] },
    park:    { A: "4---2-3- 5---3-4- 4-5-6-5-", end1: "4-------", end2: "7-------", pA: [0, 3, 4, 4], pA2: [0, 3, 4, 0],
               B: "7-6-5-7- 5-4-3-5- 4-3-2-3- 1-------", pB: [5, 3, 0, 4], C: "2-3-4--- 2-1-0--- 3-4-5--- 4-3-1---", pC: [0, 5, 3, 4] },
    fair:    { A: "0-1-2- 4-3-2- 1-2-1-", end1: "4-----", end2: "0-----", pA: [0, 0, 4, 4], pA2: [0, 0, 4, 0],
               B: "3-4-5- 4-3-2- 1-2-3- 2-----", pB: [3, 0, 4, 0], C: "4-5-4- 3-4-5- 4-3-2- 1-----", pC: [0, 3, 0, 4] },
  };
  // three songs per place: the tune itself, a bouncy one that visits the C section, and a dreamy one that starts in the middle
  const FORMS = [["A", "A2", "B", "A2"], ["A", "A2", "C", "A2"], ["B", "A2", "C", "A2"]];
  const SONGS = FORMS.length, DIGITS = "0123456789abc";
  function parseBars(text) {   // "4-234--- …" → bars of slots; a slot is null (rest or held) or { d: scale step, len: eighth notes }
    return text.trim().split(/\s+/).map((bar) => { const slots = []; for (let i = 0; i < bar.length; i++) { const ch = bar[i]; if (ch === "." || ch === "-") { slots.push(null); continue; } let len = 1; while (bar[i + len] === "-") len++; slots.push({ d: DIGITS.indexOf(ch), len }); } return slots; });
  }
  function sections(place) { const T = TUNES[place] || TUNES.home; return { A: { bars: parseBars(T.A + " " + T.end1), prog: T.pA }, A2: { bars: parseBars(T.A + " " + T.end2), prog: T.pA2 }, B: { bars: parseBars(T.B), prog: T.pB }, C: { bars: parseBars(T.C), prog: T.pC } }; }
  // a whole song: the melody slot by slot, the chord for each bar, how fast, and which of the three songs it is
  function song(place, variant) {
    const th = THEMES[place] || THEMES.home, S = sections(place), form = FORMS[variant % SONGS], mel = [], prog = [], sect = [];
    for (const name of form) { for (const bar of S[name].bars) mel.push(...bar); prog.push(...S[name].prog); sect.push(name); }
    return { place, variant: variant % SONGS, form, beats: th.waltz ? 6 : 8, mel, prog, tempo: variant % SONGS === 1 ? 1.1 : variant % SONGS === 2 ? .88 : 1 };
  }
  // the old way, kept only so the analysis tool can compare: a seeded random walk over the chord's notes, all eighth notes
  function randomSong(key, place, v, oldProg) {
    const th = THEMES[place] || THEMES.home; let seed = [...key].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7 + v * 101); const r = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    const beats = th.waltz ? 6 : 8, prog0 = v === 1 ? [...oldProg.slice(1), oldProg[0]] : oldProg, rest = v === 2 ? .45 : .28;
    const part = (lift) => { const m = []; let deg = 4 + lift; for (let bar = 0; bar < 4; bar++) for (let i = 0; i < beats; i++) { if (r() < rest && i % 2) { m.push(null); continue; } deg = Math.max(0, Math.min(11, deg + [-2, -1, -1, 0, 1, 1, 2][Math.floor(r() * 7)])); if (i === 0) { const c = prog0[bar]; deg = [c, c + 2, c + 4, c + 7].reduce((a, b) => (Math.abs(b - deg) < Math.abs(a - deg) ? b : a)); } m.push({ d: deg, len: 1 }); } return m; };
    const A = part(0), Bp = part(2);
    return { place, variant: v, form: ["A", "A", "B", "A"], beats, mel: [...A, ...A, ...Bp, ...A], prog: [...prog0, ...prog0, ...prog0.map((c) => (c + 3) % 7), ...prog0], tempo: 1 };
  }
  const OLD_PROG = { home: [0, 5, 3, 4], nyc: [0, 3, 1, 4], toronto: [0, 4, 5, 3], mexico: [0, 4, 4, 0], london: [0, 3, 4, 0], paris: [0, 3, 4, 0], tokyo: [0, 3, 4, 2], sydney: [0, 6, 3, 0], beach: [0, 3, 0, 4], park: [0, 3, 4, 0], fair: [0, 0, 4, 4] };
  const pitch = (place, d) => { const th = THEMES[place] || THEMES.home, sc = th.scale; return th.root + sc[((d % sc.length) + sc.length) % sc.length] + 12 * Math.floor(d / sc.length); };
  const API = { THEMES, TUNES, FORMS, SONGS, parseBars, sections, song, randomSong, OLD_PROG, pitch };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else root.CoinTunes = API;
})(typeof window !== "undefined" ? window : globalThis);
