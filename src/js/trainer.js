import { answer, plan, level, dayNumber } from "./srs.js";
import { say, sayButton, el } from "./speak.js";
const $ = id => document.getElementById(id), KEY = "engineer-japanese-v1", MINE = KEY + "-mine";
const units = JSON.parse($("units").textContent);
let mine = []; try { mine = JSON.parse(localStorage.getItem(MINE)) || []; } catch { /* storage blocked: no saved words */ }
// The Chrome extension sends saved words here after the #, which browsers never send to a server.
if (location.hash.startsWith("#add=")) {
  try {
    const have = new Set([...mine, ...units.flatMap(u => u.words)].map(w => w.w)), str = (v, n) => typeof v === "string" ? v.slice(0, n) : "";
    for (const [w, r, m, x] of JSON.parse(decodeURIComponent(location.hash.slice(5))).slice(0, 1000)) if (str(w, 40) && str(m, 200) && !have.has(w)) { have.add(w); mine.push({ w: str(w, 40), r: str(r, 60), m: str(m, 200), x: str(x, 200) }); }
    localStorage.setItem(MINE, JSON.stringify(mine));
  } catch { /* a broken link adds nothing */ }
  try { history.replaceState(null, "", location.pathname + location.search); } catch { /* fine */ }
}
if (mine.length) units.unshift({ name: "My words", ja: "自分の単語", words: mine, own: true });   // words saved from the reader come first
let words = units.flatMap((u, i) => u.words.map(w => ({ ...w, unit: i })));
let state = {}, queue = [], seen = 0, missed = new Set(), shown = false, saved = true;
try { state = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { saved = false; }
let start = "N5"; try { start = localStorage.getItem(KEY + "-level") || "N5"; } catch { /* storage blocked: beginners first */ }
// Beginners meet the N5 unit first; at N3 or above it moves to the end.
const ordered = () => start === "N5" ? words : [...words].sort((a, b) => (units[a.unit].level === "N5") - (units[b.unit].level === "N5"));
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { saved = false; } };
const view = id => ["home", "session", "done"].forEach(x => { $(x).hidden = x !== id; });

function home() {
  const p = plan(ordered(), state, dayNumber()), n = p.queue.length;
  $("today").textContent = n ? [p.due.length && `${p.due.length} to review`, p.fresh.length && `${p.fresh.length} new`].filter(Boolean).join(" and ") + ". About " + Math.max(1, Math.round(n*0.25)) + " min."
    : "Nothing due right now. Come back tomorrow, or open a unit to look through its words.";
  if (!saved) $("today").textContent += " Your browser is blocking storage, so progress won't be kept.";
  $("start").disabled = !n;
  $("shelf").replaceChildren(...units.map((u, i) => {
    const d = el("details"), s = el("summary"), known = u.words.filter(w => level(state[w.w]) === "known").length, got = u.words.filter(w => state[w.w]).length;
    const dots = el("span", "", "dots"); dots.append(...u.words.map(w => el("i", "", level(state[w.w]))));
    s.append(el("span", u.ja, "", "ja"), el("strong", u.own ? u.name : `${u.name} (${u.level === "N5" ? "N5" : "N3+"})`), dots, el("small", `${got} of ${u.words.length} started, ${known} known well`));
    const l = el("dl"); l.append(...u.words.map(w => { const r = el("div"), t = el("dt", w.w, "", "ja"), m = el("dd", `${w.m} `); m.prepend(el("span", w.r + "  ", "", "ja")); r.append(t, m);
      if (u.own) { const x = el("button", "Remove", "more"); x.setAttribute("aria-label", `Remove ${w.w}`); x.onclick = () => drop(w.w); m.append(" ", x); } return r; }));
    const b = el("button", "Practise this unit", "more"); b.onclick = () => begin(i); b.disabled = !plan(words, state, dayNumber(), i).queue.length; if (b.disabled) b.textContent = "Nothing due in this unit";
    d.append(s, b, l); return d;
  }));
  view("home");
}
function drop(w) {
  try { localStorage.setItem(MINE, JSON.stringify(mine.filter(x => x.w !== w))); } catch { return; }
  mine.splice(mine.findIndex(x => x.w === w), 1); delete state[w]; save(); if (!mine.length) return location.reload();
  words = words.filter(x => !(units[x.unit].own && x.w === w)); home(); $("shelf").firstElementChild.open = true;
}
function begin(unit = null) { queue = plan(ordered(), state, dayNumber(), unit).queue; if (!queue.length) return home(); seen = 0; missed = new Set(); view("session"); card(); }
function card() {
  if (!queue.length) return finish();
  const w = queue[0], flip = $("flip").checked; shown = false;
  $("left").textContent = `${queue.length} left`;
  const c = $("card"); c.replaceChildren(el("small", state[w.w] ? "Review" : "New word"));
  c.append(flip ? el("p", w.m, "word en") : el("p", w.w, "word", "ja"));
  const b = el("button", "Show answer", "btn"); b.onclick = reveal; $("answers").replaceChildren(b); b.focus({ preventScroll: true });
}
function reveal() {
  const w = queue[0]; if (!w || shown) return; shown = true;
  const c = $("card"); if ($("flip").checked) c.append(el("p", w.w, "word", "ja"));
  if (w.r) c.append(el("p", w.r, "kana", "ja")); if (!$("flip").checked) c.append(el("p", w.m, "mean"));
  c.append(...[w.x && el("p", w.x, "ex", "ja"), w.k && el("p", w.k, "read", "ja"), w.y && el("p", w.y), sayButton(w.w, "Hear the word"), w.x && sayButton(w.x, "Hear the sentence")].filter(Boolean)); say(w.w);
  const no = el("button", "Didn't know it", "btn quiet"), yes = el("button", "Knew it", "btn"); no.onclick = () => mark(false); yes.onclick = () => mark(true);
  $("answers").replaceChildren(no, yes); yes.focus({ preventScroll: true });
}
function mark(knew) {
  const w = queue.shift();
  if (!knew) { missed.add(w.w); queue.splice(Math.min(4, queue.length), 0, w); state[w.w] = answer(state[w.w], false, dayNumber()); }
  else {                                                     // a word missed today comes back tomorrow, however far along it was
    state[w.w] = answer(missed.has(w.w) ? { ...state[w.w], box: 0 } : state[w.w], true, dayNumber()); seen++;
  }
  save(); card();
}
function finish() {
  const next = Object.values(state).filter(c => c.due === dayNumber() + 1).length;
  $("sum").textContent = `You practised ${seen} ${seen === 1 ? "word" : "words"}${missed.size ? ` and ${missed.size} needed another go` : ""}. ${next} ${next === 1 ? "is" : "are"} waiting for you tomorrow.`; view("done");
}
document.querySelectorAll("[name=level]").forEach(r => { r.checked = r.value === start; r.onchange = () => { start = r.value; try { localStorage.setItem(KEY + "-level", start); } catch { /* fine */ } home(); }; });
$("start").onclick = () => begin(); $("quit").onclick = $("again").onclick = home;
let armed = 0; $("wipe").onclick = () => { if (Date.now() - armed > 5000) { armed = Date.now(); $("wipe").textContent = "Press again to erase everything"; setTimeout(() => { $("wipe").textContent = "Erase my progress"; }, 5000); return; } state = {}; save(); armed = 0; $("wipe").textContent = "Erase my progress"; home(); };
addEventListener("keydown", e => { if ($("session").hidden || !shown || e.target.matches("input")) return; if (e.key === "1") mark(false); if (e.key === "2") mark(true); });
home();
