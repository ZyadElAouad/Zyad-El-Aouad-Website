// Draws the satellite in manga ink and connects it to the simulation in attitude.js.
import { Attitude } from "./attitude.js";

const INK = "#000000", PAPER = "#ffffff", CELL = "#a6d8f4", TAU = Math.PI * 2;
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const turn = (q, v) => {                                   // rotate v by quaternion q
  const u = [q[1], q[2], q[3]], t = cross(u, v).map(x => 2*x), c = cross(u, t);
  return v.map((x, i) => x + q[0]*t[i] + c[i]);
};
const cy = Math.cos(-0.62), sy = Math.sin(-0.62), cx = Math.cos(0.42), sx = Math.sin(0.42);
const view = ([x, y, z]) => { const a = cy*x + sy*z, b = -sy*x + cy*z; return [a, cx*y - sx*b, sx*y + cx*b]; };
const LIGHT = [-0.45, 0.72, 0.53];

// Model: polygons in the body frame. "two" marks faces seen from both sides.
const box = (x, y, z, ox = 0, oy = 0, oz = 0) => {
  const p = (a, b, c) => [ox + a*x, oy + b*y, oz + c*z];
  return [[p(1,-1,-1),p(1,1,-1),p(1,1,1),p(1,-1,1)], [p(-1,-1,1),p(-1,1,1),p(-1,1,-1),p(-1,-1,-1)],
    [p(-1,1,1),p(1,1,1),p(1,1,-1),p(-1,1,-1)], [p(-1,-1,-1),p(1,-1,-1),p(1,-1,1),p(-1,-1,1)],
    [p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1)], [p(1,-1,-1),p(-1,-1,-1),p(-1,1,-1),p(1,1,-1)]];
};
const ring = (r, z, n = 20) => Array.from({ length: n }, (_, i) => [r*Math.cos(i/n*TAU), r*Math.sin(i/n*TAU), z]);
const wing = s => [[s*0.95,-0.42,0],[s*2.75,-0.42,0],[s*2.75,0.42,0],[s*0.95,0.42,0]];
const rim = ring(0.52, 1.16), base = ring(0.14, 0.86);
const PARTS = [
  box(0.62, 0.62, 0.8).map((p, i) => ({ p, detail: i })),
  [{ p: wing(1), two: 1, cells: 1 }], [{ p: wing(-1), two: 1, cells: 1 }],
  [{ line: [[0.62,0,0],[0.95,0,0]] }], [{ line: [[-0.62,0,0],[-0.95,0,0]] }],
  [...rim.map((a, i) => { const j = (i+1) % rim.length; return { p: [base[i], base[j], rim[j], a], two: 1, bare: 1 }; }), { p: rim, two: 1, dish: 1 }],
  ring(0.26, -1.12, 12).map((a, i, r) => { const j = (i+1) % 12, b = ring(0.12, -0.8, 12); return { p: [a, r[j], b[j], b[i]], two: 1, bare: 1, dark: 1 }; }),
];
const lerp = (a, b, t) => a.map((x, i) => x + (b[i]-x)*t);
const at = (q, u, v) => lerp(lerp(q[0], q[1], u), lerp(q[3], q[2], u), v);

export class Stage {
  constructor(el) {
    this.el = el; this.canvas = el.querySelector("canvas"); this.g = this.canvas.getContext("2d");
    this.root = el.closest("section"); this.hero = el.dataset.stage === "hero";
    this.sat = new Attitude(this.hero ? { lambda: 0.8, K: 0.16, tmax: 0.2 } : {});
    this.listeners = []; this.last = 0; this.visible = false; this.moved = false; this.text = 0;
    const $ = s => this.root.querySelector(s);
    this.out = { spin: this.root.querySelectorAll("[data-spin]"), error: this.root.querySelectorAll("[data-error]") };
    $("[data-kick]").onclick = () => { this.moved = true; this.sat.kick(1.3); this.wake(); };
    $("[data-on]").onchange = e => { this.sat.on = e.target.checked; this.wake(); };
    this.sat.on = $("[data-on]").checked;
    this.drag();
    new ResizeObserver(() => { this.fit(); this.draw(); }).observe(el);
    new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; this.wake(); }).observe(el);
    document.addEventListener("visibilitychange", () => this.wake());
    if (!calm.matches) { this.moved = true; this.sat.w = [0.75, 1.0, -0.55]; }
  }
  fit() {
    const r = Math.min(devicePixelRatio || 1, 2), b = this.canvas.getBoundingClientRect();
    this.W = b.width; this.H = b.height; this.canvas.width = b.width*r; this.canvas.height = b.height*r;
    this.g.setTransform(r, 0, 0, r, 0, 0);
    const t = document.createElement("canvas"), n = Math.round(6*r); t.width = t.height = n;
    const c = t.getContext("2d"); c.fillStyle = PAPER; c.fillRect(0, 0, n, n); c.fillStyle = INK;
    for (const [x, y] of [[0.25,0.25],[0.75,0.75]]) { c.beginPath(); c.arc(x*n, y*n, n*0.17, 0, TAU); c.fill(); }
    this.tone = this.g.createPattern(t, "repeat"); this.tone.setTransform(new DOMMatrix().scale(1/r));
  }
  drag() {
    const c = this.canvas; let p = null;
    c.onpointerdown = e => { p = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId); };
    c.onpointermove = e => {
      if (!p) return;
      const dx = e.clientX - p[0], dy = e.clientY - p[1]; p = [e.clientX, e.clientY];
      const q = this.sat.q, inv = [q[0], -q[1], -q[2], -q[3]], add = turn(inv, [dy*0.012, dx*0.012, 0]);
      this.sat.w = this.sat.w.map((x, i) => Math.max(-3, Math.min(3, x + add[i]))); this.moved = true; this.wake();
    };
    c.onpointerup = c.onpointercancel = () => { p = null; };
  }
  onFrame(f) { this.listeners.push(f); }
  wake() { if (!this.raf && this.visible && !document.hidden) { this.last = 0; this.raf = requestAnimationFrame(t => this.frame(t)); } }
  frame(t) {
    this.raf = 0;
    const dt = this.last ? Math.min(0.05, (t - this.last)/1000) : 1/60; this.last = t;
    this.sat.advance(dt); this.draw(t); this.listeners.forEach(f => f(dt));
    const still = this.sat.on && this.sat.spin < 0.02 && this.sat.error < 0.05;
    if (this.visible && !document.hidden && (!still || !this.hero)) this.raf = requestAnimationFrame(x => this.frame(x));
  }
  project(v) { const s = 9 / (9 - v[2]); return [this.X + v[0]*this.S*s, this.Y - v[1]*this.S*s]; }
  path(pts) { const g = this.g; g.beginPath(); pts.forEach((p, i) => g[i ? "lineTo" : "moveTo"](...this.project(p))); g.closePath(); }
  draw(t = 0) {
    const { g, W, H, sat } = this; if (!W) return;
    this.X = W * (this.hero && W > 480 ? (document.dir === "rtl" ? 0.46 : 0.53) : 0.5); this.Y = H * 0.5; this.S = Math.min(W, H*1.25) * 0.15;
    const spin = sat.spin, err = sat.error;
    g.fillStyle = INK; g.fillRect(0, 0, W, H);
    this.lines(Math.min(1, spin/70), t);
    if (err > 4) this.ghost();
    const parts = PARTS.map(f => {
      const faces = f.map(o => ({ ...o, v: (o.p || o.line).map(p => view(turn(sat.q, p))) }));
      const all = faces.flatMap(o => o.v); return { faces, z: all.reduce((s, p) => s + p[2], 0)/all.length };
    }).sort((a, b) => a.z - b.z);
    g.lineJoin = g.lineCap = "round";
    g.strokeStyle = PAPER; g.lineWidth = Math.max(10, this.S*0.17);      // white edge that lifts the drawing off the black
    for (const part of parts) for (const f of part.faces) { this.path(f.v); g.stroke(); }
    g.strokeStyle = INK;
    for (const part of parts) {
      part.faces.forEach(f => { f.z = f.v.reduce((s, p) => s + p[2], 0)/f.v.length; });
      part.faces.sort((a, b) => a.z - b.z).forEach(f => this.face(f));
    }
    const state = spin > 9 ? "spin" : this.moved && sat.on && spin < 0.6 && err < 1.5 ? "held" : "";
    if (this.el.dataset.state !== state) this.el.dataset.state = state;
    if (t - this.text > 90 || !t) { this.text = t;
      this.out.spin.forEach(e => { e.textContent = spin.toFixed(1) + "°/s"; }); this.out.error.forEach(e => { e.textContent = err.toFixed(1) + "°"; }); }
  }
  face(f) {
    const g = this.g, w = Math.max(2, this.S*0.04);
    if (f.line) { g.lineWidth = w*2.6; g.beginPath(); f.v.forEach((p, i) => g[i ? "lineTo" : "moveTo"](...this.project(p))); g.stroke(); return; }
    let n = cross(f.v[1].map((x, i) => x-f.v[0][i]), f.v[2].map((x, i) => x-f.v[1][i]));
    const m = Math.hypot(...n) || 1; n = n.map(x => x/m);
    const seen = n[2]*9 - dot(n, f.v[0]) > 0;
    if (!f.two && !seen) return;
    if (!seen) n = n.map(x => -x);
    const l = dot(n, LIGHT);
    this.path(f.v);
    g.fillStyle = f.dark ? INK : f.cells ? CELL : l > 0.3 ? PAPER : l > -0.35 ? this.tone : INK;
    g.fill(); g.lineWidth = f.bare ? w*0.45 : w; g.stroke();
    const inner = g.fillStyle === INK ? PAPER : INK;
    const seg = (a, b) => { g.beginPath(); g.moveTo(...this.project(a)); g.lineTo(...this.project(b)); g.stroke(); };
    g.strokeStyle = inner; g.lineWidth = w*0.5;
    if (f.cells) { for (const u of [1/6,2/6,3/6,4/6,5/6]) seg(at(f.v, u, 0.05), at(f.v, u, 0.95)); seg(at(f.v, 0.02, 0.5), at(f.v, 0.98, 0.5)); }
    if (f.detail === 0 || f.detail === 1) { for (const k of [0.25, 0.75]) seg(at(f.v, 0.1, k), at(f.v, 0.9, k)); }
    if (f.detail === 2 || f.detail === 3) { this.path([at(f.v,0.18,0.18), at(f.v,0.82,0.18), at(f.v,0.82,0.55), at(f.v,0.18,0.55)]); g.stroke(); seg(at(f.v,0.18,0.75), at(f.v,0.82,0.75)); }
    g.strokeStyle = INK;
    if (f.dish) { const c = f.v.reduce((s, p) => s.map((x, i) => x + p[i]/f.v.length), [0,0,0]); g.lineWidth = w; const r = this.project(c); g.fillStyle = INK; g.beginPath(); g.arc(r[0], r[1], w*1.5, 0, TAU); g.fill(); }
  }
  ghost() {                                                // dashed outline of the target attitude
    const g = this.g; g.save(); g.setLineDash([5, 7]); g.lineWidth = 1.5; g.strokeStyle = PAPER;
    for (const s of [1, -1]) { this.path(wing(s).map(view)); g.stroke(); }
    this.path(box(0.62, 0.62, 0.8)[4].map(view)); g.stroke(); g.restore();
  }
  lines(k, t) {                                            // focus lines: the faster it spins, the closer they press in
    const g = this.g, { W, H, X, Y } = this, far = Math.hypot(W, H), n = 150, tick = calm.matches ? 0 : Math.floor(t/70);
    const rnd = i => { const x = Math.sin((i + (k > 0.02 ? tick*17 : 0)) * 127.1) * 43758.5453; return x - Math.floor(x); };
    g.fillStyle = PAPER;
    for (let i = 0; i < n; i++) {
      const a = (i + rnd(i)*0.9)/n*TAU, ex = Math.abs(Math.cos(a)), ey = Math.abs(Math.sin(a));
      const edge = Math.min(W*0.5/(ex || 1e-6), H*0.5/(ey || 1e-6));
      const r = edge * (1.0 - (0.07 + 0.36*k) * (0.35 + rnd(i+500)*0.65)), th = (0.002 + 0.009*rnd(i+900)) * (0.5 + k);
      g.beginPath(); g.moveTo(X + r*Math.cos(a), Y + r*Math.sin(a));
      g.lineTo(X + far*Math.cos(a-th), Y + far*Math.sin(a-th)); g.lineTo(X + far*Math.cos(a+th), Y + far*Math.sin(a+th)); g.fill();
    }
  }
}
export const stages = [...document.querySelectorAll("[data-stage]")].map(el => new Stage(el));
