import { sayButton, el } from "./speak.js";
const words = JSON.parse(document.getElementById("units").textContent).flatMap(u => u.words), cap = document.getElementById("caption");
const tags = [...document.querySelectorAll("[data-word]")];
tags.forEach(t => {
  const w = words.find(x => x.w === t.dataset.word); t.setAttribute("aria-label", `${w.w}, ${w.r}`);
  const open = () => {
    tags.forEach(x => x.setAttribute("aria-pressed", x === t));
    const head = el("p"); head.append(el("strong", w.w, "", "ja"), " ", el("span", w.r, "", "ja"), el("b", w.m));
    const ex = el("p", w.x, "", "ja"); cap.replaceChildren(head, ex, el("p", w.k, "read", "ja"), el("p", w.y), sayButton(w.x));
  };
  if (t.dataset.word === "公差") open();
  t.onclick = open; t.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } };
});
// The live demo at the top: every tapped word becomes a card, and the cards really go to the trainer.
const demo = JSON.parse(document.getElementById("demo").textContent), picks = [...document.querySelectorAll("[data-pick]")], cards = document.getElementById("cards"), keep = document.getElementById("keep");
let chosen = ["剛体"], body = document.querySelector("[data-body=paper]");
document.querySelectorAll("[data-src]").forEach((b, i, tabs) => { b.onclick = () => {
  tabs.forEach(x => x.setAttribute("aria-pressed", x === b)); document.querySelectorAll("[data-body]").forEach(x => { x.hidden = x.dataset.body !== b.dataset.src; if (!x.hidden) body = x; });
  chosen = [body.querySelector("[data-pick]").dataset.pick]; deal();
}; });
function deal() {
  picks.forEach(b => b.setAttribute("aria-pressed", chosen.includes(b.dataset.pick)));
  cards.replaceChildren(...chosen.slice(-3).map(w => { const d = demo.find(x => x[0] === w), c = el("div"); c.append(el("strong", d[0], d[0].length > 7 ? "long" : "", "ja"), el("span", d[1], "", "ja"), el("b", d[2])); return c; }));
  keep.textContent = chosen.length === 1 ? "Practise this card" : `Practise these ${chosen.length} cards`; keep.hidden = !chosen.length;
  if (!chosen.length) cards.append(el("p", "Tap a word and its card appears here."));
}
picks.forEach(b => { b.onclick = () => { const w = b.dataset.pick; chosen = chosen.includes(w) ? chosen.filter(x => x !== w) : [...chosen, w]; deal(); }; });
keep.onclick = () => {
  const key = "engineer-japanese-v1-mine", x = body.textContent.split("。");
  try {
    const mine = JSON.parse(localStorage.getItem(key)) || [], have = new Set([...mine, ...words].map(w => w.w));
    localStorage.setItem(key, JSON.stringify([...mine, ...chosen.filter(w => !have.has(w)).map(w => { const d = demo.find(y => y[0] === w); return { w, r: d[1], m: d[2], x: x.find(y => y.includes(w)) + "。" }; })]));
  } catch { /* storage blocked: the trainer still opens */ }
};
deal();
const gloss = document.getElementById("gloss"), keys = [...document.querySelectorAll("[data-k]")], english = document.getElementById("english");
keys.forEach(b => { b.onclick = () => {
  const w = words.find(x => x.w === b.dataset.k); keys.forEach(x => x.setAttribute("aria-pressed", x === b));
  gloss.replaceChildren(el("strong", w.w, "", "ja"), " ", el("span", w.r, "", "ja"), " ", el("b", w.m), " ", sayButton(w.w));
}; });
english.onclick = () => {
  const open = english.getAttribute("aria-expanded") !== "true"; english.setAttribute("aria-expanded", open); english.textContent = open ? "Hide the English" : "Show the English";
  document.querySelectorAll(".says .en").forEach(p => { p.hidden = !open; });
};
const form = document.getElementById("join");
if (form) {
  const cfg = JSON.parse(document.getElementById("join-config").textContent), status = form.querySelector(".status");
  form.addEventListener("submit", async e => {
    e.preventDefault(); const f = new FormData(form), btn = form.querySelector("button"); if (f.get("website")) return;
    btn.disabled = true; status.textContent = "";
    try {
      const r = await fetch(`${cfg.url.replace(/\/$/, "")}/rest/v1/early_list`, { method: "POST", headers: { apikey: cfg.key, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify({ email: f.get("email").trim().toLowerCase(), level: f.get("level"), wish: f.get("wish").trim() }) });
      if (!r.ok && r.status !== 409) throw new Error(r.status);   // 409: this email is already on the list
      form.reset(); status.textContent = "You're on the list. I'll email you when the course opens.";
    } catch { status.textContent = "That didn't go through. Check your connection and try again."; }
    btn.disabled = false;
  });
}
