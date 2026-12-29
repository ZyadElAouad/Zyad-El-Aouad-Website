// Finds dictionary words in Japanese text. No network, no storage, so it can be tested on its own.
const KANJI = /[\u4e00-\u9fff々]/, KATA = /[ァ-ヶー]/, DIGIT = /[0-9０-９.]/;
const NEXT = { "1": "るたてなまられよさずつ", i: "いくかけさ", く: "かきくけこい", ぐ: "がぎぐげごい", す: "さしすせそ", つ: "たちつてとっ", ぬ: "なにぬねのん", ぶ: "ばびぶべぼん", む: "まみむめもん", る: "らりるれろっ", う: "わいうえおっ" };
const PREFER = new Set(["行う", "用いる"]);                 // 行った is nearly always 行う in technical writing
const MAX = 14;

export function load(raw) {
  const exact = new Map(), stems = new Map();
  for (const line of raw.split("\n")) {
    const [w, r, type, flags, m] = line.split("\t"), e = { w, r, m, type, tech: flags.includes("t"), common: flags.includes("c") };
    exact.set(w, e);
    if (type !== "n") {
      const stem = w.slice(0, -1); if (!KANJI.test(stem)) continue;
      e.next = NEXT[type === "5" ? w.at(-1) : type]; if (!e.next) continue;
      if (stems.has(stem)) stems.get(stem).push(e); else stems.set(stem, [e]);
    }
  }
  return { exact, stems };
}
// PDFs and web pages break lines in the middle of words; put those back together.
export const tidy = t => t.normalize("NFKC").replace(/\r/g, "").replace(/[ \t\u3000]+/g, " ").replace(/([ぁ-ヿ一-鿿々、（「])[ ]?\n(?=[ぁ-ヿ一-鿿々])/g, "$1").replace(/([ぁ-ヿ一-鿿々、。]) (?=[ぁ-ヿ一-鿿々])/g, "$1").replace(/\n{3,}/g, "\n\n").trim();

const price = (e, bonus = 0) => 1 + (e.common || e.tech ? 0 : 0.6) - bonus - (PREFER.has(e.w) ? 0.2 : 0);
// Cheapest way to read one sentence: uncovered kanji cost most, then every extra word.
function segment(s, dict) {
  const n = s.length, cost = Array(n + 1).fill(Infinity), from = Array(n + 1); cost[0] = 0;
  const go = (i, j, c, e) => { if (cost[i] + c < cost[j]) { cost[j] = cost[i] + c; from[j] = { i, e }; } };
  for (let i = 0; i < n; i++) {
    const kan = KANJI.test(s[i]), kat = KATA.test(s[i]);
    go(i, i + 1, kan ? 3 : kat ? 1.2 : 0, null);
    if (!kan && !kat) continue;
    const midKata = kat && i && KATA.test(s[i - 1]);
    for (let L = Math.min(MAX, n - i); L > 0; L--) {
      const t = s.slice(i, i + L), after = s[i + L] || "", e = dict.exact.get(t);
      if (e) {
        const cut = (midKata || (KATA.test(t.at(-1)) && KATA.test(after))) && KATA.test(t[0]);
        const inRun = L === 1 && ((i && (KANJI.test(s[i - 1]) || DIGIT.test(s[i - 1]) || KATA.test(s[i - 1]))) || KANJI.test(after));
        if (!(cut && L < 4)) go(i, i + L, price(e) + (inRun ? 1.4 : 0) + (cut ? 1 : 0), inRun ? { skip: true } : e);
      }
      for (const v of dict.stems.get(t) || []) if (after && v.next.includes(after)) go(i, i + L + 1, price(v), v);
    }
  }
  const out = []; for (let j = n; j > 0; j = from[j].i) out.push({ t: s.slice(from[j].i, j), e: from[j].e?.skip ? null : from[j].e });
  return out.reverse();
}
export function read(text, dict) {
  const parts = [], found = new Map();
  for (const sentence of text.match(/[^。！？!?\n]*(?:[。！？!?]+|\n+|$)/g) || []) {
    if (!sentence) continue;
    for (const { t, e } of segment(sentence, dict)) {
      if (!e) { if (parts.length && !parts.at(-1).e) parts.at(-1).t += t; else parts.push({ t }); continue; }
      parts.push({ t, e }); const f = found.get(e.w);
      if (f) f.n++; else found.set(e.w, { ...e, n: 1, x: clip(sentence.trim(), t) });
    }
  }
  // Technical first, then uncommon, then everyday words; most frequent first inside each.
  const rank = w => w.tech ? 0 : w.common ? 2 : 1;
  return { parts, words: [...found.values()].sort((a, b) => rank(a) - rank(b) || b.n - a.n) };
}
const clip = (s, w) => { if (s.length <= 120) return s; const a = Math.max(0, s.indexOf(w) - 50); return (a ? "…" : "") + s.slice(a, a + 110) + (a + 110 < s.length ? "…" : ""); };

const esc = s => s.replace(/[\t\n]+/g, " ").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const anki = words => ["#separator:tab", "#html:true", "#notetype:Basic", "#deck:Kanjinaut", "#columns:Front\tBack", "#tags:kanjinaut",
  "# Meanings from JMdict, (c) EDRDG, CC BY-SA 4.0, https://www.edrdg.org/edrdg/licence.html",
  ...words.map(w => `${esc(w.w)}\t${[w.r && esc(w.r), esc(w.m), w.x && `<br>${esc(w.x)}`, w.s && `<small>${esc(w.s)}</small>`].filter(Boolean).join("<br>")}`)].join("\n") + "\n";
