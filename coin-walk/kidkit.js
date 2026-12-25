// KidKit: the Clax page SDK (window.claude.use("db")), cut down to four things a kids' game needs.
//   const kit = KidKit.start({ game: "coinwalk", version: "30", player: () => "Player 1" });
//   kit.ask({ q: "How was today?", faces: true, words: "Anything you want in the game?", where: "night" })  -> Promise<answer | null>
//   kit.tell({ mood, words, where })   save feedback without showing a card
//   kit.replies((text, doc) => ...)    the game maker's answers, each delivered once
//   kit.due(key, ms)                   true at most once per `ms` per player (so the game doesn't nag)
// Feedback is a document in the page's "feedback" collection: { game, version, player, mood, words, where, extra, at }.
// The game maker (a person, or Claude reading the collection) answers by adding `reply` to that document.
// With no Clax database (a plain file, a test), everything still works and is kept on this device.
(function (root) {
  const FACES = [{ v: 3, e: "😀", label: "Great" }, { v: 2, e: "😐", label: "OK" }, { v: 1, e: "😞", label: "Not fun" }];
  const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (_) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} } };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function start(opts) {
    const game = opts.game, player = () => (opts.player && opts.player()) || "player", pkey = (k) => `kidkit-${game}-${player().toLowerCase()}-${k}`;
    let db = null; const ready = (async () => { try { db = root.claude && await root.claude.use("db"); } catch (_) { db = null; } return db; })();
    async function tell(fb) {
      const doc = Object.assign({ game, version: String(opts.version || ""), player: player(), mood: null, words: "", where: "", extra: null, at: new Date().toISOString() }, fb);
      doc.words = String(doc.words || "").slice(0, 500);
      const id = `${player().toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`;
      const mine = ls.get(pkey("sent"), []); mine.push(id); ls.set(pkey("sent"), mine.slice(-50));
      await ready; if (db) { try { await db.collection("feedback").doc(id).set(doc); } catch (_) { const q = ls.get(`kidkit-${game}-outbox`, []); q.push([id, doc]); ls.set(`kidkit-${game}-outbox`, q.slice(-30)); } }
      return id;
    }
    function due(key, ms) { const k = pkey("due-" + key), last = ls.get(k, 0); if (Date.now() - last < ms) return false; ls.set(k, Date.now()); return true; }
    // a big friendly card: faces, a few words (typed, or said out loud where the browser can listen), Send / Not now
    function ask(o) {
      return new Promise((resolve) => {
        const el = document.createElement("div"); el.className = "kidkit"; let mood = null, choice = null;
        const Rec = root.SpeechRecognition || root.webkitSpeechRecognition;
        el.innerHTML = `<div class="kkcard" role="dialog" aria-label="${esc(o.q)}"><h3>${esc(o.q)}</h3>
          ${o.faces ? `<div class="kkfaces">${FACES.map((f) => `<button data-mood="${f.v}" aria-label="${f.label}"><span>${f.e}</span>${f.label}</button>`).join("")}</div>` : ""}
          ${o.choices ? `<div class="kkfaces">${o.choices.map((c, i) => `<button data-choice="${i}"><span>${esc(c.e || "")}</span>${esc(c.label)}</button>`).join("")}</div>` : ""}
          ${o.words ? `<label class="kkwords">${esc(o.words)}<div><textarea rows="2" maxlength="500" placeholder="Type here…"></textarea>${Rec ? '<button class="kkmic" aria-label="Say it">🎤</button>' : ""}</div></label>` : ""}
          <div class="kkrow"><button class="kkno">Not now</button><button class="kkgo" ${o.faces || o.choices ? "disabled" : ""}>Send</button></div></div>`;
        document.body.appendChild(el);
        const go = el.querySelector(".kkgo"), ta = el.querySelector("textarea");
        const pick = (b, attr) => { el.querySelectorAll(`[data-${attr}]`).forEach((x) => x.classList.toggle("on", x === b)); go.disabled = false; };
        el.querySelectorAll("[data-mood]").forEach((b) => (b.onclick = () => { mood = +b.dataset.mood; pick(b, "mood"); }));
        el.querySelectorAll("[data-choice]").forEach((b) => (b.onclick = () => { choice = o.choices[+b.dataset.choice].label; pick(b, "choice"); }));
        if (ta && !o.faces && !o.choices) ta.oninput = () => { go.disabled = !ta.value.trim(); };
        const mic = el.querySelector(".kkmic");
        if (mic) mic.onclick = (ev) => { ev.preventDefault(); try { const r = new Rec(); r.lang = "en-US"; r.interimResults = false; mic.classList.add("on"); r.onresult = (e2) => { ta.value = (ta.value + " " + e2.results[0][0].transcript).trim(); go.disabled = false; }; r.onend = () => mic.classList.remove("on"); r.start(); } catch (_) { mic.remove(); } };
        const close = (ans) => { el.remove(); resolve(ans); };
        el.querySelector(".kkno").onclick = () => close(null);
        go.onclick = async () => { const ans = { mood, choice, words: ta ? ta.value.trim() : "" }; el.querySelector(".kkcard").innerHTML = `<h3>Thank you! 💌</h3><p>The game maker reads every one.</p>`; await tell({ mood, words: ans.words, where: o.where || "", extra: Object.assign({ q: o.q }, choice ? { choice } : {}, o.extra || {}) }); setTimeout(() => close(ans), 1100); };
      });
    }
    // answers from the game maker: a `reply` on one of this player's feedback documents, delivered once each
    function replies(cb) {
      ready.then((d) => { if (!d) return; d.collection("feedback").onSnapshot((snap) => {
        const seen = ls.get(pkey("replies-seen"), []), mineSet = new Set(ls.get(pkey("sent"), []));
        for (const x of snap.docs) { const v = x.data() || {}; if (!v.reply || seen.includes(x.id)) continue; if (!mineSet.has(x.id) && String(v.player || "").toLowerCase() !== player().toLowerCase()) continue; seen.push(x.id); cb(String(v.reply).slice(0, 400), v); }
        ls.set(pkey("replies-seen"), seen.slice(-100));
      }, () => {}); });
    }
    return { ask, tell, replies, due, ready };
  }
  root.KidKit = { start, FACES };
})(typeof window !== "undefined" ? window : globalThis);
