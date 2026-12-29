import { stages } from "./stage.js";
import { DEFAULTS, norm } from "./attitude.js";

const stage = stages.find(s => !s.hero), { sat } = stage, form = document.querySelector(".dials");
const dials = [...form.querySelectorAll("input[type=range]")];
const show = d => { const o = d.closest("label").querySelector("output"); o.textContent = `${+d.value} ${o.dataset.unit}`; };
dials.forEach(d => { d.value = d.defaultValue = DEFAULTS[d.name]; show(d); d.oninput = () => { sat.p[d.name] = +d.value; show(d); }; });
form.addEventListener("reset", () => setTimeout(() => { dials.forEach(d => { sat.p[d.name] = +d.value; show(d); }); sat.on = true; }));

const SPAN = 30, log = [], torque = document.querySelector("[data-torque]");
const plots = [...document.querySelectorAll("[data-plot]")].map(c => ({ c, k: c.dataset.plot, floor: { spin: 20, error: 45, torque: 0.05 }[c.dataset.plot] }));
let next = 0;
stage.onFrame(() => {
  log.push({ t: sat.t, spin: sat.spin, error: sat.error, torque: norm(sat.u) });
  while (log[0].t < sat.t - SPAN) log.shift();
  if (sat.t < next) return; next = sat.t + 0.08;
  torque.textContent = norm(sat.u).toFixed(3) + " N·m";
  for (const { c, k, floor } of plots) {
    const r = Math.min(devicePixelRatio || 1, 2), W = c.clientWidth, H = c.clientHeight, g = c.getContext("2d");
    if (c.width !== Math.round(W*r)) { c.width = Math.round(W*r); c.height = Math.round(H*r); }
    g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H);
    const top = Math.max(floor, ...log.map(p => p[k])) * 1.1, y = v => H - 8 - v/top*(H - 30);
    const nice = top > 100 ? 100 : top > 40 ? 40 : top > 20 ? 20 : top > 10 ? 10 : top > 0.2 ? 0.2 : top > 0.1 ? 0.1 : 0.05;
    g.strokeStyle = "#0d163855"; g.lineWidth = 1; g.beginPath(); g.moveTo(0, y(nice)); g.lineTo(W, y(nice)); g.moveTo(0, y(0)); g.lineTo(W, y(0)); g.stroke();
    g.fillStyle = "#0d1638"; g.font = '14px "Archivo Variable","Archivo",sans-serif'; g.fillText(k === "torque" ? nice : nice + "°", 8, y(nice) - 5);
    g.strokeStyle = "#ff5a1f"; g.lineWidth = 3; g.lineJoin = "round"; g.beginPath();
    log.forEach((p, i) => g[i ? "lineTo" : "moveTo"](W - (sat.t - p.t)/SPAN*W, y(p[k]))); g.stroke();
  }
});
