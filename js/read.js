(() => {
  // src/js/words.js
  var KANJI = /[\u4e00-\u9fff々]/;
  var KATA = /[ァ-ヶー]/;
  var DIGIT = /[0-9０-９.]/;
  var NEXT = { "1": "るたてなまられよさずつ", i: "いくかけさ", く: "かきくけこい", ぐ: "がぎぐげごい", す: "さしすせそ", つ: "たちつてとっ", ぬ: "なにぬねのん", ぶ: "ばびぶべぼん", む: "まみむめもん", る: "らりるれろっ", う: "わいうえおっ" };
  var PREFER = /* @__PURE__ */ new Set(["行う", "用いる"]);
  var MAX = 14;
  function load(raw) {
    const exact = /* @__PURE__ */ new Map(), stems = /* @__PURE__ */ new Map();
    for (const line of raw.split("\n")) {
      const [w, r, type, flags, m] = line.split("	"), e = { w, r, m, type, tech: flags.includes("t"), common: flags.includes("c") };
      exact.set(w, e);
      if (type !== "n") {
        const stem = w.slice(0, -1);
        if (!KANJI.test(stem)) continue;
        e.next = NEXT[type === "5" ? w.at(-1) : type];
        if (!e.next) continue;
        if (stems.has(stem)) stems.get(stem).push(e);
        else stems.set(stem, [e]);
      }
    }
    return { exact, stems };
  }
  var tidy = (t) => t.normalize("NFKC").replace(/\r/g, "").replace(/[ \t\u3000]+/g, " ").replace(/([ぁ-ヿ一-鿿々、（「])[ ]?\n(?=[ぁ-ヿ一-鿿々])/g, "$1").replace(/([ぁ-ヿ一-鿿々、。]) (?=[ぁ-ヿ一-鿿々])/g, "$1").replace(/\n{3,}/g, "\n\n").trim();
  var price = (e, bonus = 0) => 1 + (e.common || e.tech ? 0 : 0.6) - bonus - (PREFER.has(e.w) ? 0.2 : 0);
  function segment(s, dict2) {
    const n = s.length, cost = Array(n + 1).fill(Infinity), from = Array(n + 1);
    cost[0] = 0;
    const go = (i, j, c, e) => {
      if (cost[i] + c < cost[j]) {
        cost[j] = cost[i] + c;
        from[j] = { i, e };
      }
    };
    for (let i = 0; i < n; i++) {
      const kan = KANJI.test(s[i]), kat = KATA.test(s[i]);
      go(i, i + 1, kan ? 3 : kat ? 1.2 : 0, null);
      if (!kan && !kat) continue;
      const midKata = kat && i && KATA.test(s[i - 1]);
      for (let L = Math.min(MAX, n - i); L > 0; L--) {
        const t = s.slice(i, i + L), after = s[i + L] || "", e = dict2.exact.get(t);
        if (e) {
          const cut = (midKata || KATA.test(t.at(-1)) && KATA.test(after)) && KATA.test(t[0]);
          const inRun = L === 1 && (i && (KANJI.test(s[i - 1]) || DIGIT.test(s[i - 1]) || KATA.test(s[i - 1])) || KANJI.test(after));
          if (!(cut && L < 4)) go(i, i + L, price(e) + (inRun ? 1.4 : 0) + (cut ? 1 : 0), inRun ? { skip: true } : e);
        }
        for (const v of dict2.stems.get(t) || []) if (after && v.next.includes(after)) go(i, i + L + 1, price(v), v);
      }
    }
    const out = [];
    for (let j = n; j > 0; j = from[j].i) out.push({ t: s.slice(from[j].i, j), e: from[j].e?.skip ? null : from[j].e });
    return out.reverse();
  }
  function read(text, dict2) {
    const parts = [], found = /* @__PURE__ */ new Map();
    for (const sentence of text.match(/[^。！？!?\n]*(?:[。！？!?]+|\n+|$)/g) || []) {
      if (!sentence) continue;
      for (const { t, e } of segment(sentence, dict2)) {
        if (!e) {
          if (parts.length && !parts.at(-1).e) parts.at(-1).t += t;
          else parts.push({ t });
          continue;
        }
        parts.push({ t, e });
        const f = found.get(e.w);
        if (f) f.n++;
        else found.set(e.w, { ...e, n: 1, x: clip(sentence.trim(), t) });
      }
    }
    const rank = (w) => w.tech ? 0 : w.common ? 2 : 1;
    return { parts, words: [...found.values()].sort((a, b) => rank(a) - rank(b) || b.n - a.n) };
  }
  var clip = (s, w) => {
    if (s.length <= 120) return s;
    const a = Math.max(0, s.indexOf(w) - 50);
    return (a ? "…" : "") + s.slice(a, a + 110) + (a + 110 < s.length ? "…" : "");
  };
  var esc = (s) => s.replace(/[\t\n]+/g, " ").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  var anki = (words) => [
    "#separator:tab",
    "#html:true",
    "#notetype:Basic",
    "#deck:Kanjinaut",
    "#columns:Front	Back",
    "#tags:kanjinaut",
    "# Meanings from JMdict, (c) EDRDG, CC BY-SA 4.0, https://www.edrdg.org/edrdg/licence.html",
    ...words.map((w) => `${esc(w.w)}	${[w.r && esc(w.r), esc(w.m), w.x && `<br>${esc(w.x)}`, w.s && `<small>${esc(w.s)}</small>`].filter(Boolean).join("<br>")}`)
  ].join("\n") + "\n";

  // src/js/pdftext.js
  async function pdfText(data, base, step = () => {
  }) {
    let lib;
    try {
      lib = await import(base + "legacy/build/pdf.min.mjs");
    } catch {
      throw new Error("The PDF reader didn't load. Check your connection, or copy the text out of the PDF and paste it.");
    }
    lib.GlobalWorkerOptions.workerSrc = base + "legacy/build/pdf.worker.min.mjs";
    let doc;
    try {
      doc = await lib.getDocument({ data, cMapUrl: base + "cmaps/", cMapPacked: true, standardFontDataUrl: base + "standard_fonts/", isEvalSupported: false }).promise;
    } catch (e) {
      throw new Error(e.name === "PasswordException" ? "This PDF is locked with a password. Save an unlocked copy and open that." : e.name === "InvalidPDFException" ? "That file isn't a PDF I can read." : e.message);
    }
    const pages = Math.min(doc.numPages, 80), out = [];
    for (let i = 1; i <= pages; i++) {
      step(i, pages);
      const c = await (await doc.getPage(i)).getTextContent();
      out.push(c.items.map((x) => x.str + (x.hasEOL ? "\n" : "")).join(""));
    }
    const t = out.join("\n");
    if (t.replace(/\s/g, "").length < 20 * pages && !/[ぁ-ヿ一-鿿]/.test(t)) throw new Error("This PDF is made of pictures, so there's no text to read. A PDF where you can select the words will work.");
    return t;
  }

  // src/js/speak.js
  var synth = window.speechSynthesis;
  var voice = null;
  var pick = () => {
    voice = synth?.getVoices().find((v) => /^ja/i.test(v.lang)) || null;
    document.documentElement.classList.toggle("voice", !!voice);
  };
  pick();
  synth?.addEventListener?.("voiceschanged", pick);
  var say = (text) => {
    if (!voice) return;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = "ja-JP";
    u.rate = 0.9;
    synth.speak(u);
  };
  var el = (tag, text, cls, lang) => {
    const e = document.createElement(tag);
    if (text) e.textContent = text;
    if (cls) e.className = cls;
    if (lang) e.lang = lang;
    return e;
  };

  // src/js/read.js
  var $ = (id) => document.getElementById(id);
  var MINE = "engineer-japanese-v1-mine";
  var KNOWN = "engineer-japanese-v1-known";
  var LIMIT = 2e5;
  var SHOW = 15e3;
  var PDF = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/";
  var get = (k) => {
    try {
      return JSON.parse(localStorage.getItem(k)) || [];
    } catch {
      return [];
    }
  };
  var put = (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
      return true;
    } catch {
      return false;
    }
  };
  var units = new Set(JSON.parse($("have").textContent));
  var dict;
  var result = null;
  var picked = /* @__PURE__ */ new Set();
  var all = false;
  var status = (t, bad) => {
    $("status").textContent = t;
    $("status").classList.toggle("bad", !!bad);
  };
  var dictionary = () => dict ||= new Promise((ok, no) => {
    const s = document.createElement("script");
    s.src = $("dictionary").href;
    s.onload = () => {
      ok(load(self.KANJINAUT_DICTIONARY));
      self.KANJINAUT_DICTIONARY = null;
    };
    s.onerror = () => {
      dict = null;
      no(new Error("The dictionary didn't load. Check your connection and try again."));
    };
    document.head.append(s);
  });
  async function open(text, name) {
    text = tidy(text);
    if (!/[ぁ-ヿ一-鿿]/.test(text)) return status(text ? "There's no Japanese in that text. Paste something written in Japanese." : "Paste some Japanese text first, or open a file.", true);
    const cut = text.length > LIMIT;
    if (cut) text = text.slice(0, LIMIT);
    status("Opening the dictionary. The first time takes a few seconds.");
    $("go").disabled = true;
    try {
      const d = await dictionary();
      await new Promise((r) => setTimeout(r, 30));
      result = read(text, d);
      const known = new Set(get(KNOWN)), mine = new Set(get(MINE).map((w) => w.w));
      picked = new Set(result.words.filter((w) => w.tech && !known.has(w.w) && !mine.has(w.w) && !units.has(w.w)).slice(0, 20).map((w) => w.w));
      all = !result.words.some((w) => w.tech);
      document.querySelectorAll("[name=show]").forEach((r) => {
        r.checked = r.value === "all" === all;
      });
      status(cut ? `That's a long one. I read the first ${LIMIT.toLocaleString("en")} characters.` : "");
      $("name").textContent = name || "Your text";
      page();
      list();
      $("out").hidden = false;
      $("gloss").replaceChildren(el("p", "Tap an underlined word to see what it means."));
      $("out").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    } catch (e) {
      status(e.message, true);
    }
    $("go").disabled = false;
  }
  function page() {
    const box = document.createDocumentFragment();
    let n = 0;
    for (const p of result.parts) {
      if (n > SHOW) {
        box.append(el("p", "The rest of the text is long, so only its words are shown in the list.", "hint"));
        break;
      }
      n += p.t.length;
      if (!p.e) {
        box.append(p.t);
        continue;
      }
      const s = el("span", p.t, p.e.tech ? "w tech" : "w");
      s.dataset.w = p.e.w;
      box.append(s);
    }
    $("page").replaceChildren(box);
  }
  var shown = () => {
    const known = new Set(get(KNOWN));
    return result.words.filter((w) => (all || w.tech) && !known.has(w.w));
  };
  function list() {
    const mine = new Set(get(MINE).map((w) => w.w)), rows = shown();
    $("words").replaceChildren(...rows.slice(0, 300).map((w) => {
      const li = el("li"), l = el("label"), c = el("input"), t = el("span"), has = mine.has(w.w) || units.has(w.w);
      c.type = "checkbox";
      c.checked = picked.has(w.w);
      c.onchange = () => {
        c.checked ? picked.add(w.w) : picked.delete(w.w);
        count();
      };
      t.append(el("b", w.w, "", "ja"), el("span", w.r, "r", "ja"), el("small", has ? "In your trainer" : w.n > 1 ? `${w.n} times` : ""), el("span", w.m, "m"));
      l.append(c, t);
      const k = el("button", "I know it", "more");
      k.setAttribute("aria-label", `I know ${w.w}`);
      k.onclick = () => {
        put(KNOWN, [.../* @__PURE__ */ new Set([...get(KNOWN), w.w])]);
        picked.delete(w.w);
        const next = li.nextElementSibling?.querySelector("button");
        li.remove();
        next?.focus({ preventScroll: true });
        count();
      };
      li.append(l, k);
      return li;
    }));
    if (rows.length > 300) $("words").append(el("li", `And ${rows.length - 300} more. Try the technical words first.`, "hint"));
    if (!rows.length) $("words").append(el("li", all ? "You know every word I found here." : "No technical words left. Switch to all words to see the rest.", "hint"));
    count();
  }
  var chosen = () => result.words.filter((w) => picked.has(w.w));
  function count(note = "") {
    const n = picked.size;
    $("count").textContent = `${n} ${n === 1 ? "word" : "words"} selected`;
    $("add").disabled = $("anki").disabled = !n;
    $("saved").replaceChildren(note);
  }
  $("page").onclick = (e) => {
    const w = e.target.dataset?.w && result.words.find((x) => x.w === e.target.dataset.w);
    if (!w) return;
    document.querySelector(".w.on")?.classList.remove("on");
    e.target.classList.add("on");
    const b = el("button", picked.has(w.w) ? "Selected" : "Select this word", "btn");
    b.disabled = picked.has(w.w);
    b.onclick = () => {
      picked.add(w.w);
      b.textContent = "Selected";
      b.disabled = true;
      list();
    };
    const p = el("p");
    p.append(el("b", w.w, "", "ja"), el("span", w.r, "r", "ja"), el("span", w.m, "m"));
    $("gloss").replaceChildren(p, b);
    say(w.w);
  };
  document.querySelectorAll("[name=show]").forEach((r) => {
    r.onchange = () => {
      all = r.value === "all";
      list();
    };
  });
  $("all").onclick = () => {
    shown().slice(0, 300).forEach((w) => picked.add(w.w));
    list();
  };
  $("none").onclick = () => {
    picked.clear();
    list();
  };
  $("add").onclick = () => {
    const mine = get(MINE), have = new Set(mine.map((w) => w.w)), fresh = chosen().filter((w) => !have.has(w.w) && !units.has(w.w)), old = picked.size - fresh.length;
    if (!put(MINE, [...mine, ...fresh.map(({ w, r, m, x }) => ({ w, r, m, x }))])) return count("Your browser is blocking storage, so I can't save words here. The Anki download still works.");
    picked.clear();
    list();
    const a = el("a", "Practise them now", "more");
    a.href = $("trainer").href;
    $("saved").replaceChildren(`${fresh.length} added to your trainer${old ? `, ${old} already there` : ""}. `, a);
  };
  $("anki").onclick = () => {
    const n = picked.size, a = el("a");
    a.href = URL.createObjectURL(new Blob([anki(chosen())], { type: "text/plain;charset=utf-8" }));
    a.download = "kanjinaut-anki.txt";
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5e3);
    $("saved").textContent = `Downloaded ${n} ${n === 1 ? "card" : "cards"}. In Anki, choose File, then Import, and pick kanjinaut-anki.txt.`;
  };
  async function file(f) {
    if (!f) return;
    const pdf = /\.pdf$/i.test(f.name) || f.type === "application/pdf";
    if (!pdf && !/\.(txt|md|html?)$/i.test(f.name) && !f.type.startsWith("text/")) return status("I can open PDF and text files. For anything else, copy the text and paste it here.", true);
    status(`Opening ${f.name}`);
    try {
      let t;
      if (!pdf) {
        t = await f.text();
        if (/\.html?$/i.test(f.name)) t = new DOMParser().parseFromString(t, "text/html").body.innerText;
      } else {
        t = await pdfText(await f.arrayBuffer(), PDF, (i, n) => status(`Reading page ${i} of ${n}`));
      }
      await open(t, f.name);
    } catch (e) {
      status(e.message, true);
    }
  }
  $("file").onchange = (e) => {
    file(e.target.files[0]);
    e.target.value = "";
  };
  var drop = $("drop");
  addEventListener("dragover", (e) => {
    if (e.dataTransfer?.types.includes("Files")) {
      e.preventDefault();
      drop.classList.add("over");
    }
  });
  addEventListener("dragleave", (e) => {
    if (!e.relatedTarget) drop.classList.remove("over");
  });
  addEventListener("drop", (e) => {
    if (e.dataTransfer?.files.length) {
      e.preventDefault();
      drop.classList.remove("over");
      file(e.dataTransfer.files[0]);
    }
  });
  $("go").onclick = () => open($("text").value);
  $("example").onclick = () => {
    $("text").value = $("sample").textContent.trim();
    open($("text").value, "Example: stopping a piece of debris");
  };
  if (location.protocol.startsWith("http")) $("mark").href = `javascript:(()=>{const s=String(getSelection()),t=s.trim()||document.body.innerText;open(${JSON.stringify(location.href.split("#")[0])}+"#n="+encodeURIComponent(document.title.slice(0,100))+"&t="+encodeURIComponent(t.slice(0,30000)))})()`;
  else {
    $("mark").removeAttribute("href");
    $("marknote").textContent = "This button works once the site is online.";
  }
  $("mark").onclick = (e) => {
    e.preventDefault();
    $("marknote").textContent = "Drag it to your bookmarks bar instead of clicking it here.";
  };
  function hash() {
    if (!location.hash.startsWith("#n=")) return;
    const q = new URLSearchParams(location.hash.slice(1)), t = q.get("t") || "";
    try {
      history.replaceState(null, "", location.pathname + location.search);
    } catch {
    }
    $("text").value = t;
    open(t, q.get("n"));
  }
  addEventListener("hashchange", hash);
  hash();
})();
