import { load, tidy, read, anki } from "./words.js";
import { pdfText } from "./pdftext.js";
import { el, say } from "./speak.js";
const $ = id => document.getElementById(id), MINE = "engineer-japanese-v1-mine", KNOWN = "engineer-japanese-v1-known", LIMIT = 200000, SHOW = 15000;
const PDF = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/";
const get = k => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const units = new Set(JSON.parse($("have").textContent));
let dict, result = null, picked = new Set(), all = false;
const status = (t, bad) => { $("status").textContent = t; $("status").classList.toggle("bad", !!bad); };

const dictionary = () => dict ||= new Promise((ok, no) => {
  const s = document.createElement("script"); s.src = $("dictionary").href;
  s.onload = () => { ok(load(self.KANJINAUT_DICTIONARY)); self.KANJINAUT_DICTIONARY = null; }; s.onerror = () => { dict = null; no(new Error("The dictionary didn't load. Check your connection and try again.")); };
  document.head.append(s);
});
async function open(text, name) {
  text = tidy(text);
  if (!/[ぁ-ヿ一-鿿]/.test(text)) return status(text ? "There's no Japanese in that text. Paste something written in Japanese." : "Paste some Japanese text first, or open a file.", true);
  const cut = text.length > LIMIT; if (cut) text = text.slice(0, LIMIT);
  status("Opening the dictionary. The first time takes a few seconds."); $("go").disabled = true;
  try {
    const d = await dictionary(); await new Promise(r => setTimeout(r, 30));
    result = read(text, d); const known = new Set(get(KNOWN)), mine = new Set(get(MINE).map(w => w.w));
    picked = new Set(result.words.filter(w => w.tech && !known.has(w.w) && !mine.has(w.w) && !units.has(w.w)).slice(0, 20).map(w => w.w));
    all = !result.words.some(w => w.tech); document.querySelectorAll("[name=show]").forEach(r => { r.checked = (r.value === "all") === all; });
    status(cut ? `That's a long one. I read the first ${LIMIT.toLocaleString("en")} characters.` : "");
    $("name").textContent = name || "Your text"; page(); list(); $("out").hidden = false; $("gloss").replaceChildren(el("p", "Tap an underlined word to see what it means."));
    $("out").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  } catch (e) { status(e.message, true); }
  $("go").disabled = false;
}
function page() {
  const box = document.createDocumentFragment(); let n = 0;
  for (const p of result.parts) {
    if (n > SHOW) { box.append(el("p", "The rest of the text is long, so only its words are shown in the list.", "hint")); break; }
    n += p.t.length; if (!p.e) { box.append(p.t); continue; }
    const s = el("span", p.t, p.e.tech ? "w tech" : "w"); s.dataset.w = p.e.w; box.append(s);
  }
  $("page").replaceChildren(box);
}
const shown = () => { const known = new Set(get(KNOWN)); return result.words.filter(w => (all || w.tech) && !known.has(w.w)); };
function list() {
  const mine = new Set(get(MINE).map(w => w.w)), rows = shown();
  $("words").replaceChildren(...rows.slice(0, 300).map(w => {
    const li = el("li"), l = el("label"), c = el("input"), t = el("span"), has = mine.has(w.w) || units.has(w.w); c.type = "checkbox"; c.checked = picked.has(w.w);
    c.onchange = () => { c.checked ? picked.add(w.w) : picked.delete(w.w); count(); };
    t.append(el("b", w.w, "", "ja"), el("span", w.r, "r", "ja"), el("small", has ? "In your trainer" : w.n > 1 ? `${w.n} times` : ""), el("span", w.m, "m")); l.append(c, t);
    const k = el("button", "I know it", "more"); k.setAttribute("aria-label", `I know ${w.w}`); k.onclick = () => { put(KNOWN, [...new Set([...get(KNOWN), w.w])]); picked.delete(w.w); const next = li.nextElementSibling?.querySelector("button"); li.remove(); next?.focus({ preventScroll: true }); count(); };
    li.append(l, k); return li;
  }));
  if (rows.length > 300) $("words").append(el("li", `And ${rows.length - 300} more. Try the technical words first.`, "hint"));
  if (!rows.length) $("words").append(el("li", all ? "You know every word I found here." : "No technical words left. Switch to all words to see the rest.", "hint"));
  count();
}
const chosen = () => result.words.filter(w => picked.has(w.w));
function count(note = "") {
  const n = picked.size; $("count").textContent = `${n} ${n === 1 ? "word" : "words"} selected`; $("add").disabled = $("anki").disabled = !n; $("saved").replaceChildren(note);
}
$("page").onclick = e => {
  const w = e.target.dataset?.w && result.words.find(x => x.w === e.target.dataset.w); if (!w) return;
  document.querySelector(".w.on")?.classList.remove("on"); e.target.classList.add("on");
  const b = el("button", picked.has(w.w) ? "Selected" : "Select this word", "btn"); b.disabled = picked.has(w.w); b.onclick = () => { picked.add(w.w); b.textContent = "Selected"; b.disabled = true; list(); };
  const p = el("p"); p.append(el("b", w.w, "", "ja"), el("span", w.r, "r", "ja"), el("span", w.m, "m")); $("gloss").replaceChildren(p, b); say(w.w);
};
document.querySelectorAll("[name=show]").forEach(r => { r.onchange = () => { all = r.value === "all"; list(); }; });
$("all").onclick = () => { shown().slice(0, 300).forEach(w => picked.add(w.w)); list(); }; $("none").onclick = () => { picked.clear(); list(); };
$("add").onclick = () => {
  const mine = get(MINE), have = new Set(mine.map(w => w.w)), fresh = chosen().filter(w => !have.has(w.w) && !units.has(w.w)), old = picked.size - fresh.length;
  if (!put(MINE, [...mine, ...fresh.map(({ w, r, m, x }) => ({ w, r, m, x }))])) return count("Your browser is blocking storage, so I can't save words here. The Anki download still works.");
  picked.clear(); list(); const a = el("a", "Practise them now", "more"); a.href = $("trainer").href;
  $("saved").replaceChildren(`${fresh.length} added to your trainer${old ? `, ${old} already there` : ""}. `, a);
};
$("anki").onclick = () => {
  const n = picked.size, a = el("a"); a.href = URL.createObjectURL(new Blob([anki(chosen())], { type: "text/plain;charset=utf-8" })); a.download = "kanjinaut-anki.txt"; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  $("saved").textContent = `Downloaded ${n} ${n === 1 ? "card" : "cards"}. In Anki, choose File, then Import, and pick kanjinaut-anki.txt.`;
};
async function file(f) {
  if (!f) return; const pdf = /\.pdf$/i.test(f.name) || f.type === "application/pdf";
  if (!pdf && !/\.(txt|md|html?)$/i.test(f.name) && !f.type.startsWith("text/")) return status("I can open PDF and text files. For anything else, copy the text and paste it here.", true);
  status(`Opening ${f.name}`);
  try {
    let t;
    if (!pdf) { t = await f.text(); if (/\.html?$/i.test(f.name)) t = new DOMParser().parseFromString(t, "text/html").body.innerText; }
    else {
      t = await pdfText(await f.arrayBuffer(), PDF, (i, n) => status(`Reading page ${i} of ${n}`));
    }
    await open(t, f.name);
  } catch (e) { status(e.message, true); }
}
$("file").onchange = e => { file(e.target.files[0]); e.target.value = ""; };
const drop = $("drop"); addEventListener("dragover", e => { if (e.dataTransfer?.types.includes("Files")) { e.preventDefault(); drop.classList.add("over"); } }); addEventListener("dragleave", e => { if (!e.relatedTarget) drop.classList.remove("over"); });
addEventListener("drop", e => { if (e.dataTransfer?.files.length) { e.preventDefault(); drop.classList.remove("over"); file(e.dataTransfer.files[0]); } });
$("go").onclick = () => open($("text").value); $("example").onclick = () => { $("text").value = $("sample").textContent.trim(); open($("text").value, "Example: stopping a piece of debris"); };
// The bookmark sends a page's text here after the #, which browsers never send to a server.
if (location.protocol.startsWith("http")) $("mark").href = `javascript:(()=>{const s=String(getSelection()),t=s.trim()||document.body.innerText;open(${JSON.stringify(location.href.split("#")[0])}+"#n="+encodeURIComponent(document.title.slice(0,100))+"&t="+encodeURIComponent(t.slice(0,30000)))})()`;
else { $("mark").removeAttribute("href"); $("marknote").textContent = "This button works once the site is online."; }
$("mark").onclick = e => { e.preventDefault(); $("marknote").textContent = "Drag it to your bookmarks bar instead of clicking it here."; };
function hash() { if (!location.hash.startsWith("#n=")) return; const q = new URLSearchParams(location.hash.slice(1)), t = q.get("t") || ""; try { history.replaceState(null, "", location.pathname + location.search); } catch { /* fine */ } $("text").value = t; open(t, q.get("n")); }
addEventListener("hashchange", hash); hash();
