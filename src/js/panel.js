// The Chrome extension's side panel. Bundled into extension/panel.js by tools/build-extension.sh.
import { load, tidy, read, anki } from "./words.js";
import { pdfText } from "./pdftext.js";
const SITE = "https://www.zyadelaouad.com/kanjinaut-app.html";
const $ = id => document.getElementById(id), dict = load(self.KANJINAUT_DICTIONARY); self.KANJINAUT_DICTIONARY = null;
const el = (tag, text, cls, lang) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; if (lang) e.lang = lang; return e; };
let saved = [], known = [], result = null, tab = 0, all = false, port, turn = 0, source = {};
const status = (t, bad) => { $("status").textContent = t; $("status").hidden = !t; $("status").classList.toggle("bad", !!bad); };
const run = async (func, ...args) => (await chrome.scripting.executeScript({ target: { tabId: tab }, func, args }))[0].result;
const send = m => chrome.runtime.sendMessage(m);

async function start(job) {
  const mine = ++turn; tab = job.tab; result = null; $("words").replaceChildren(); $("tools").hidden = true; $("again").hidden = true; $("title").textContent = job.title || "This page"; status("Reading the page"); choose("page");
  let got = null;
  try {
    await chrome.scripting.insertCSS({ target: { tabId: tab }, files: ["page.css"] }); await chrome.scripting.executeScript({ target: { tabId: tab }, files: ["page.js"] });
    got = await run(s => kanjinaut.collect(s), !!job.selection);
  } catch { if (!/\.pdf($|[?#])/i.test(job.url)) { if (mine === turn) status(job.quiet ? "New page. Click the Kanjinaut icon in the toolbar to read it." : "Chrome doesn't let extensions read this page. Try a normal website or a PDF."); return; } got = { pdf: true }; }
  if (mine !== turn) return;
  if (got.pdf) return pdf(() => fetch(job.url).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }), /^(about:|https?:|$)/.test(job.title) ? decodeURIComponent(job.url.split(/[?#]/)[0].split("/").pop()) : job.title, job.url, mine);
  $("again").hidden = false; source = { s: got.title, u: got.url, live: true }; $("title").textContent = got.title || "This page";
  if (!/[ぁ-ヿ一-鿿]/.test(got.text)) return status("There's no Japanese text here.");
  result = read(got.text, dict); port?.disconnect(); port = chrome.tabs.connect(tab, { name: "kanjinaut" }); list(); await paint();
}
async function pdf(get, name, url, mine = ++turn) {
  $("title").textContent = name; $("tools").hidden = true; $("words").replaceChildren(); result = null; let data;
  try { status("Opening the PDF"); data = await get(); } catch { if (mine === turn) status("I can't reach this PDF from here. Save it, then use Open a PDF below.", true); return; }
  try {
    const t = tidy(await pdfText(data, chrome.runtime.getURL("pdfjs/"), (i, n) => mine === turn && status(`Reading page ${i} of ${n}`))); if (mine !== turn) return;
    source = { s: name, u: url }; if (!/[ぁ-ヿ一-鿿]/.test(t)) return status("There's no Japanese text in this PDF.");
    result = read(t.slice(0, 200000), dict); list();
  } catch (e) { if (mine === turn) status(e.message, true); }
}
async function paint() {
  if (!result || !source.live) return; const hide = new Set(known), index = new Map(result.words.map((w, i) => [w.w, i])), marks = []; let at = 0;
  for (const p of result.parts) { if (p.e && !hide.has(p.e.w)) marks.push([at, at + p.t.length, index.get(p.e.w)]); at += p.t.length; }
  try { await run((m, w, a, s) => { kanjinaut.saved(s); kanjinaut.paint(m, w, a); }, marks, result.words.map(({ w, r, m, x, tech }) => ({ w, r, m, x, tech })), all, saved.map(w => w.w)); } catch { /* the user has left the page */ }
}
function list() {
  if (!result) return; const hide = new Set(known), have = new Set(saved.map(w => w.w)), left = result.words.filter(w => !hide.has(w.w)), rows = left.filter(w => all || w.tech);
  $("tools").hidden = false; const n = left.filter(w => w.tech).length;
  status(rows.length ? `${n} technical ${n === 1 ? "word" : "words"}, ${left.length} in all.${source.live ? " Point at an underlined word to see what it means." : ""}` : all ? "You know every word I found here." : "No technical words left here. Switch to all words to see the rest.");
  $("words").replaceChildren(...rows.slice(0, 300).map(w => {
    const li = el("li"), b = el(source.live ? "button" : "div", "", "word"), acts = el("div", "", "acts"), s = el("button", have.has(w.w) ? "Saved" : "Save", "btn"), k = el("button", "I know it", "link");
    b.append(el("b", w.w, "", "ja"), el("small", w.r, "", "ja"), el("span", w.m, "m")); if (source.live) { b.title = "Show it on the page"; b.onclick = () => run(i => kanjinaut.show(i), result.words.indexOf(w)).catch(() => status("That page is closed. Click the Kanjinaut icon to read a new one.")); }
    s.setAttribute("aria-label", `Save ${w.w}`); s.disabled = have.has(w.w); s.onclick = () => send({ do: "save", word: { w: w.w, r: w.r, m: w.m, x: w.x, s: source.s, u: source.u } });
    k.setAttribute("aria-label", `I know ${w.w}`); k.onclick = () => send({ do: "know", w: w.w }); acts.append(s, k); li.append(b, acts); return li;
  }));
}
function mine() {
  $("n").textContent = saved.length; $("empty").hidden = saved.length > 0; $("export").hidden = !saved.length;
  $("mine").replaceChildren(...saved.map(w => {
    const li = el("li"), b = el("div", "", "word"), x = el("button", "Remove", "link"); b.append(el("b", w.w, "", "ja"), el("small", w.r, "", "ja"), el("span", w.m, "m")); x.setAttribute("aria-label", `Remove ${w.w}`); x.onclick = () => send({ do: "remove", w: w.w });
    li.append(b, x); if (w.s) { const a = el(/^https?:/.test(w.u) ? "a" : "span", w.s, "src"); if (a.href !== undefined) { a.href = w.u; a.target = "_blank"; } li.append(a); } return li;
  }));
}
function choose(id) { for (const t of ["page", "saved"]) { const on = t === id; $(t).hidden = !on; $("tab-" + t).setAttribute("aria-selected", on); $("tab-" + t).tabIndex = on ? 0 : -1; } }
for (const t of ["page", "saved"]) { $("tab-" + t).onclick = () => choose(t); $("tab-" + t).onkeydown = e => { if (/^Arrow(Left|Right)$/.test(e.key)) { const o = t === "page" ? "saved" : "page"; choose(o); $("tab-" + o).focus(); } }; }
document.querySelectorAll("[name=show]").forEach(r => { r.onchange = () => { all = r.value === "all"; list(); paint(); }; });
$("again").onclick = () => start({ tab, title: source.s, url: source.u }); $("file").onchange = e => { const f = e.target.files[0]; e.target.value = ""; if (f) { $("again").hidden = true; pdf(() => f.arrayBuffer(), f.name, ""); } };
$("anki").onclick = () => { const a = el("a"); a.href = URL.createObjectURL(new Blob([anki(saved)], { type: "text/plain;charset=utf-8" })); a.download = "kanjinaut-anki.txt"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); $("note").textContent = "In Anki, choose File, then Import, and pick kanjinaut-anki.txt."; };
$("practise").onclick = () => chrome.tabs.create({ url: SITE + "#add=" + encodeURIComponent(JSON.stringify(saved.slice(0, 500).map(w => [w.w, w.r, w.m, w.x]))) });

chrome.storage.onChanged.addListener((c, area) => {
  if (area === "session" && c.job?.newValue) start(c.job.newValue);
  if (area === "local") { if (c.saved) { saved = c.saved.newValue || []; mine(); } if (c.known) known = c.known.newValue || []; const y = scrollY; list(); scrollTo(0, y); paint(); }
});
// Moving within the same site keeps Chrome's permission, so follow along. Elsewhere, ask for a click.
const follow = async id => { const [t] = await chrome.tabs.query({ active: true, currentWindow: true }); if (t && t.id === id) start({ tab: id, url: t.url || "", title: t.title || "", quiet: true }); };
chrome.tabs.onUpdated.addListener((id, c) => { if (c.status === "complete" && turn) follow(id); }); chrome.tabs.onActivated.addListener(({ tabId }) => { if (turn) follow(tabId); });
(async () => { const l = await chrome.storage.local.get(["saved", "known"]); saved = l.saved || []; known = l.known || []; mine(); const { job } = await chrome.storage.session.get("job"); if (job && Date.now() - job.at < 15000) start(job); })();
