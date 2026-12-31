(() => {
  // src/js/attitude.js
  var DEFAULTS = {
    J: [0.5, 0.35, 0.65],
    // kg m^2, roughly a 25 kg satellite
    extra: 0,
    // 0..2, extra inertia the controller does not know about
    lambda: 0.6,
    // slope of the sliding surface, 1/s
    K: 0.08,
    // reaching gain, N m
    phi: 0.08,
    // boundary layer, rad/s
    tmax: 0.1
    // torque limit per axis, N m
  };
  var cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  var clamp = (x, m) => Math.max(-m, Math.min(m, x));
  var norm = (v) => Math.hypot(...v);
  var Attitude = class {
    constructor(p = {}) {
      this.p = { ...DEFAULTS, ...p };
      this.q = [1, 0, 0, 0];
      this.w = [0, 0, 0];
      this.u = [0, 0, 0];
      this.on = true;
      this.t = 0;
    }
    // The captured mass is lopsided, so it changes each axis differently.
    inertia() {
      const e = this.p.extra;
      return this.p.J.map((j, i) => j * (1 + e * [0.4, 1, 0.7][i]));
    }
    control(q, w) {
      if (!this.on) return [0, 0, 0];
      const { J, lambda, K, phi, tmax } = this.p, s0 = q[0] < 0 ? -1 : 1;
      const v = q.slice(1), wxv = cross(w, v);
      const dv = v.map((_, i) => 0.5 * (q[0] * w[i] - wxv[i]));
      const gyro = cross(w, J.map((j, i) => j * w[i]));
      return v.map((x, i) => {
        const s = w[i] + lambda * s0 * x;
        return clamp(gyro[i] - J[i] * lambda * s0 * dv[i] - K * clamp(s / phi, 1), tmax);
      });
    }
    deriv(q, w, u, J) {
      const g = cross(w, J.map((j, i) => j * w[i]));
      return [[
        0.5 * (-q[1] * w[0] - q[2] * w[1] - q[3] * w[2]),
        0.5 * (q[0] * w[0] + q[2] * w[2] - q[3] * w[1]),
        0.5 * (q[0] * w[1] + q[3] * w[0] - q[1] * w[2]),
        0.5 * (q[0] * w[2] + q[1] * w[1] - q[2] * w[0])
      ], w.map((_, i) => (u[i] - g[i]) / J[i])];
    }
    step(h) {
      const { q, w } = this, J = this.inertia(), u = this.u = this.control(q, w);
      const add = (a2, b2, k) => a2.map((x, i) => x + k * b2[i]);
      const [a, A] = this.deriv(q, w, u, J);
      const [b, B] = this.deriv(add(q, a, h / 2), add(w, A, h / 2), u, J);
      const [c, C] = this.deriv(add(q, b, h / 2), add(w, B, h / 2), u, J);
      const [d, D] = this.deriv(add(q, c, h), add(w, C, h), u, J);
      const n = q.map((x, i) => x + h / 6 * (a[i] + 2 * b[i] + 2 * c[i] + d[i])), m = norm(n);
      this.q = n.map((x) => x / m);
      this.w = w.map((x, i) => x + h / 6 * (A[i] + 2 * B[i] + 2 * C[i] + D[i]));
      this.t += h;
    }
    advance(dt, h = 1 / 200) {
      for (let n = Math.round(dt / h); n-- > 0; ) this.step(h);
    }
    kick(size = 0.9, rnd = Math.random) {
      const v = [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5], n = norm(v) || 1;
      this.w = this.w.map((x, i) => clamp(x + size * v[i] / n, 1.6));
    }
    get spin() {
      return norm(this.w) * 180 / Math.PI;
    }
    // deg/s
    get error() {
      return 2 * Math.acos(Math.min(1, Math.abs(this.q[0]))) * 180 / Math.PI;
    }
    // deg
  };

  // src/js/stage.js
  var INK = "#000000";
  var PAPER = "#ffffff";
  var CELL = "#a6d8f4";
  var TAU = Math.PI * 2;
  var calm = matchMedia("(prefers-reduced-motion: reduce)");
  var dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  var cross2 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  var turn = (q, v) => {
    const u = [q[1], q[2], q[3]], t = cross2(u, v).map((x) => 2 * x), c = cross2(u, t);
    return v.map((x, i) => x + q[0] * t[i] + c[i]);
  };
  var cy = Math.cos(-0.62);
  var sy = Math.sin(-0.62);
  var cx = Math.cos(0.42);
  var sx = Math.sin(0.42);
  var view = ([x, y, z]) => {
    const a = cy * x + sy * z, b = -sy * x + cy * z;
    return [a, cx * y - sx * b, sx * y + cx * b];
  };
  var LIGHT = [-0.45, 0.72, 0.53];
  var box = (x, y, z, ox = 0, oy = 0, oz = 0) => {
    const p = (a, b, c) => [ox + a * x, oy + b * y, oz + c * z];
    return [
      [p(1, -1, -1), p(1, 1, -1), p(1, 1, 1), p(1, -1, 1)],
      [p(-1, -1, 1), p(-1, 1, 1), p(-1, 1, -1), p(-1, -1, -1)],
      [p(-1, 1, 1), p(1, 1, 1), p(1, 1, -1), p(-1, 1, -1)],
      [p(-1, -1, -1), p(1, -1, -1), p(1, -1, 1), p(-1, -1, 1)],
      [p(-1, -1, 1), p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1)],
      [p(1, -1, -1), p(-1, -1, -1), p(-1, 1, -1), p(1, 1, -1)]
    ];
  };
  var ring = (r, z, n = 20) => Array.from({ length: n }, (_, i) => [r * Math.cos(i / n * TAU), r * Math.sin(i / n * TAU), z]);
  var wing = (s) => [[s * 0.95, -0.42, 0], [s * 2.75, -0.42, 0], [s * 2.75, 0.42, 0], [s * 0.95, 0.42, 0]];
  var rim = ring(0.52, 1.16);
  var base = ring(0.14, 0.86);
  var PARTS = [
    box(0.62, 0.62, 0.8).map((p, i) => ({ p, detail: i })),
    [{ p: wing(1), two: 1, cells: 1 }],
    [{ p: wing(-1), two: 1, cells: 1 }],
    [{ line: [[0.62, 0, 0], [0.95, 0, 0]] }],
    [{ line: [[-0.62, 0, 0], [-0.95, 0, 0]] }],
    [...rim.map((a, i) => {
      const j = (i + 1) % rim.length;
      return { p: [base[i], base[j], rim[j], a], two: 1, bare: 1 };
    }), { p: rim, two: 1, dish: 1 }],
    ring(0.26, -1.12, 12).map((a, i, r) => {
      const j = (i + 1) % 12, b = ring(0.12, -0.8, 12);
      return { p: [a, r[j], b[j], b[i]], two: 1, bare: 1, dark: 1 };
    })
  ];
  var lerp = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
  var at = (q, u, v) => lerp(lerp(q[0], q[1], u), lerp(q[3], q[2], u), v);
  var Stage = class {
    constructor(el) {
      this.el = el;
      this.canvas = el.querySelector("canvas");
      this.g = this.canvas.getContext("2d");
      this.root = el.closest("section");
      this.hero = el.dataset.stage === "hero";
      this.sat = new Attitude(this.hero ? { lambda: 0.8, K: 0.16, tmax: 0.2 } : {});
      this.listeners = [];
      this.last = 0;
      this.visible = false;
      this.moved = false;
      this.text = 0;
      const $ = (s) => this.root.querySelector(s);
      this.out = { spin: this.root.querySelectorAll("[data-spin]"), error: this.root.querySelectorAll("[data-error]") };
      $("[data-kick]").onclick = () => {
        this.moved = true;
        this.sat.kick(1.3);
        this.wake();
      };
      $("[data-on]").onchange = (e) => {
        this.sat.on = e.target.checked;
        this.wake();
      };
      this.sat.on = $("[data-on]").checked;
      this.drag();
      new ResizeObserver(() => {
        this.fit();
        this.draw();
      }).observe(el);
      new IntersectionObserver(([e]) => {
        this.visible = e.isIntersecting;
        this.wake();
      }).observe(el);
      document.addEventListener("visibilitychange", () => this.wake());
      if (!calm.matches) {
        this.moved = true;
        this.sat.w = [0.75, 1, -0.55];
      }
    }
    fit() {
      const r = Math.min(devicePixelRatio || 1, 2), b = this.canvas.getBoundingClientRect();
      this.W = b.width;
      this.H = b.height;
      this.canvas.width = b.width * r;
      this.canvas.height = b.height * r;
      this.g.setTransform(r, 0, 0, r, 0, 0);
      const t = document.createElement("canvas"), n = Math.round(6 * r);
      t.width = t.height = n;
      const c = t.getContext("2d");
      c.fillStyle = PAPER;
      c.fillRect(0, 0, n, n);
      c.fillStyle = INK;
      for (const [x, y] of [[0.25, 0.25], [0.75, 0.75]]) {
        c.beginPath();
        c.arc(x * n, y * n, n * 0.17, 0, TAU);
        c.fill();
      }
      this.tone = this.g.createPattern(t, "repeat");
      this.tone.setTransform(new DOMMatrix().scale(1 / r));
    }
    drag() {
      const c = this.canvas;
      let p = null;
      c.onpointerdown = (e) => {
        p = [e.clientX, e.clientY];
        c.setPointerCapture(e.pointerId);
      };
      c.onpointermove = (e) => {
        if (!p) return;
        const dx = e.clientX - p[0], dy = e.clientY - p[1];
        p = [e.clientX, e.clientY];
        const q = this.sat.q, inv = [q[0], -q[1], -q[2], -q[3]], add = turn(inv, [dy * 0.012, dx * 0.012, 0]);
        this.sat.w = this.sat.w.map((x, i) => Math.max(-3, Math.min(3, x + add[i])));
        this.moved = true;
        this.wake();
      };
      c.onpointerup = c.onpointercancel = () => {
        p = null;
      };
    }
    onFrame(f) {
      this.listeners.push(f);
    }
    wake() {
      if (!this.raf && this.visible && !document.hidden) {
        this.last = 0;
        this.raf = requestAnimationFrame((t) => this.frame(t));
      }
    }
    frame(t) {
      this.raf = 0;
      const dt = this.last ? Math.min(0.05, (t - this.last) / 1e3) : 1 / 60;
      this.last = t;
      this.sat.advance(dt);
      this.draw(t);
      this.listeners.forEach((f) => f(dt));
      const still = this.sat.on && this.sat.spin < 0.02 && this.sat.error < 0.05;
      if (this.visible && !document.hidden && (!still || !this.hero)) this.raf = requestAnimationFrame((x) => this.frame(x));
    }
    project(v) {
      const s = 9 / (9 - v[2]);
      return [this.X + v[0] * this.S * s, this.Y - v[1] * this.S * s];
    }
    path(pts) {
      const g = this.g;
      g.beginPath();
      pts.forEach((p, i) => g[i ? "lineTo" : "moveTo"](...this.project(p)));
      g.closePath();
    }
    draw(t = 0) {
      const { g, W, H, sat: sat2 } = this;
      if (!W) return;
      this.X = W * (this.hero && W > 480 ? document.dir === "rtl" ? 0.46 : 0.53 : 0.5);
      this.Y = H * 0.5;
      this.S = Math.min(W, H * 1.25) * 0.15;
      const spin = sat2.spin, err = sat2.error;
      g.fillStyle = INK;
      g.fillRect(0, 0, W, H);
      this.lines(Math.min(1, spin / 70), t);
      if (err > 4) this.ghost();
      const parts = PARTS.map((f) => {
        const faces = f.map((o) => ({ ...o, v: (o.p || o.line).map((p) => view(turn(sat2.q, p))) }));
        const all = faces.flatMap((o) => o.v);
        return { faces, z: all.reduce((s, p) => s + p[2], 0) / all.length };
      }).sort((a, b) => a.z - b.z);
      g.lineJoin = g.lineCap = "round";
      g.strokeStyle = PAPER;
      g.lineWidth = Math.max(10, this.S * 0.17);
      for (const part of parts) for (const f of part.faces) {
        this.path(f.v);
        g.stroke();
      }
      g.strokeStyle = INK;
      for (const part of parts) {
        part.faces.forEach((f) => {
          f.z = f.v.reduce((s, p) => s + p[2], 0) / f.v.length;
        });
        part.faces.sort((a, b) => a.z - b.z).forEach((f) => this.face(f));
      }
      const state = spin > 9 ? "spin" : this.moved && sat2.on && spin < 0.6 && err < 1.5 ? "held" : "";
      if (this.el.dataset.state !== state) this.el.dataset.state = state;
      if (t - this.text > 90 || !t) {
        this.text = t;
        this.out.spin.forEach((e) => {
          e.textContent = spin.toFixed(1) + "°/s";
        });
        this.out.error.forEach((e) => {
          e.textContent = err.toFixed(1) + "°";
        });
      }
    }
    face(f) {
      const g = this.g, w = Math.max(2, this.S * 0.04);
      if (f.line) {
        g.lineWidth = w * 2.6;
        g.beginPath();
        f.v.forEach((p, i) => g[i ? "lineTo" : "moveTo"](...this.project(p)));
        g.stroke();
        return;
      }
      let n = cross2(f.v[1].map((x, i) => x - f.v[0][i]), f.v[2].map((x, i) => x - f.v[1][i]));
      const m = Math.hypot(...n) || 1;
      n = n.map((x) => x / m);
      const seen = n[2] * 9 - dot(n, f.v[0]) > 0;
      if (!f.two && !seen) return;
      if (!seen) n = n.map((x) => -x);
      const l = dot(n, LIGHT);
      this.path(f.v);
      g.fillStyle = f.dark ? INK : f.cells ? CELL : l > 0.3 ? PAPER : l > -0.35 ? this.tone : INK;
      g.fill();
      g.lineWidth = f.bare ? w * 0.45 : w;
      g.stroke();
      const inner = g.fillStyle === INK ? PAPER : INK;
      const seg = (a, b) => {
        g.beginPath();
        g.moveTo(...this.project(a));
        g.lineTo(...this.project(b));
        g.stroke();
      };
      g.strokeStyle = inner;
      g.lineWidth = w * 0.5;
      if (f.cells) {
        for (const u of [1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6]) seg(at(f.v, u, 0.05), at(f.v, u, 0.95));
        seg(at(f.v, 0.02, 0.5), at(f.v, 0.98, 0.5));
      }
      if (f.detail === 0 || f.detail === 1) {
        for (const k of [0.25, 0.75]) seg(at(f.v, 0.1, k), at(f.v, 0.9, k));
      }
      if (f.detail === 2 || f.detail === 3) {
        this.path([at(f.v, 0.18, 0.18), at(f.v, 0.82, 0.18), at(f.v, 0.82, 0.55), at(f.v, 0.18, 0.55)]);
        g.stroke();
        seg(at(f.v, 0.18, 0.75), at(f.v, 0.82, 0.75));
      }
      g.strokeStyle = INK;
      if (f.dish) {
        const c = f.v.reduce((s, p) => s.map((x, i) => x + p[i] / f.v.length), [0, 0, 0]);
        g.lineWidth = w;
        const r = this.project(c);
        g.fillStyle = INK;
        g.beginPath();
        g.arc(r[0], r[1], w * 1.5, 0, TAU);
        g.fill();
      }
    }
    ghost() {
      const g = this.g;
      g.save();
      g.setLineDash([5, 7]);
      g.lineWidth = 1.5;
      g.strokeStyle = PAPER;
      for (const s of [1, -1]) {
        this.path(wing(s).map(view));
        g.stroke();
      }
      this.path(box(0.62, 0.62, 0.8)[4].map(view));
      g.stroke();
      g.restore();
    }
    lines(k, t) {
      const g = this.g, { W, H, X, Y } = this, far = Math.hypot(W, H), n = 150, tick = calm.matches ? 0 : Math.floor(t / 70);
      const rnd = (i) => {
        const x = Math.sin((i + (k > 0.02 ? tick * 17 : 0)) * 127.1) * 43758.5453;
        return x - Math.floor(x);
      };
      g.fillStyle = PAPER;
      for (let i = 0; i < n; i++) {
        const a = (i + rnd(i) * 0.9) / n * TAU, ex = Math.abs(Math.cos(a)), ey = Math.abs(Math.sin(a));
        const edge = Math.min(W * 0.5 / (ex || 1e-6), H * 0.5 / (ey || 1e-6));
        const r = edge * (1 - (0.07 + 0.36 * k) * (0.35 + rnd(i + 500) * 0.65)), th = (2e-3 + 9e-3 * rnd(i + 900)) * (0.5 + k);
        g.beginPath();
        g.moveTo(X + r * Math.cos(a), Y + r * Math.sin(a));
        g.lineTo(X + far * Math.cos(a - th), Y + far * Math.sin(a - th));
        g.lineTo(X + far * Math.cos(a + th), Y + far * Math.sin(a + th));
        g.fill();
      }
    }
  };
  var stages = [...document.querySelectorAll("[data-stage]")].map((el) => new Stage(el));

  // src/js/lab.js
  var stage = stages.find((s) => !s.hero);
  var { sat } = stage;
  var form = document.querySelector(".dials");
  var dials = [...form.querySelectorAll("input[type=range]")];
  var show = (d) => {
    const o = d.closest("label").querySelector("output");
    o.textContent = `${+d.value} ${o.dataset.unit}`;
  };
  dials.forEach((d) => {
    d.value = d.defaultValue = DEFAULTS[d.name];
    show(d);
    d.oninput = () => {
      sat.p[d.name] = +d.value;
      show(d);
    };
  });
  form.addEventListener("reset", () => setTimeout(() => {
    dials.forEach((d) => {
      sat.p[d.name] = +d.value;
      show(d);
    });
    sat.on = true;
  }));
  var SPAN = 30;
  var log = [];
  var torque = document.querySelector("[data-torque]");
  var plots = [...document.querySelectorAll("[data-plot]")].map((c) => ({ c, k: c.dataset.plot, floor: { spin: 20, error: 45, torque: 0.05 }[c.dataset.plot] }));
  var next = 0;
  stage.onFrame(() => {
    log.push({ t: sat.t, spin: sat.spin, error: sat.error, torque: norm(sat.u) });
    while (log[0].t < sat.t - SPAN) log.shift();
    if (sat.t < next) return;
    next = sat.t + 0.08;
    torque.textContent = norm(sat.u).toFixed(3) + " N·m";
    for (const { c, k, floor } of plots) {
      const r = Math.min(devicePixelRatio || 1, 2), W = c.clientWidth, H = c.clientHeight, g = c.getContext("2d");
      if (c.width !== Math.round(W * r)) {
        c.width = Math.round(W * r);
        c.height = Math.round(H * r);
      }
      g.setTransform(r, 0, 0, r, 0, 0);
      g.clearRect(0, 0, W, H);
      const top = Math.max(floor, ...log.map((p) => p[k])) * 1.1, y = (v) => H - 8 - v / top * (H - 30);
      const nice = top > 100 ? 100 : top > 40 ? 40 : top > 20 ? 20 : top > 10 ? 10 : top > 0.2 ? 0.2 : top > 0.1 ? 0.1 : 0.05;
      g.strokeStyle = "#ffffff66";
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(0, y(nice));
      g.lineTo(W, y(nice));
      g.moveTo(0, y(0));
      g.lineTo(W, y(0));
      g.stroke();
      g.fillStyle = "#fff";
      g.font = '14px "Archivo Variable","Archivo",sans-serif';
      g.fillText(k === "torque" ? nice : nice + "°", 8, y(nice) - 5);
      g.strokeStyle = "#fff";
      g.lineWidth = 3;
      g.lineJoin = "round";
      g.beginPath();
      log.forEach((p, i) => g[i ? "lineTo" : "moveTo"](W - (sat.t - p.t) / SPAN * W, y(p[k])));
      g.stroke();
    }
  });
})();
