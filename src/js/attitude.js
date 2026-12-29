// Rigid-body attitude dynamics with a sliding mode controller.
// Quaternions are [w, x, y, z], body to inertial. Rates are in the body frame, SI units.
export const DEFAULTS = {
  J: [0.5, 0.35, 0.65],   // kg m^2, roughly a 25 kg satellite
  extra: 0,               // 0..2, extra inertia the controller does not know about
  lambda: 0.6,            // slope of the sliding surface, 1/s
  K: 0.08,                // reaching gain, N m
  phi: 0.08,              // boundary layer, rad/s
  tmax: 0.1,              // torque limit per axis, N m
};

const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const clamp = (x, m) => Math.max(-m, Math.min(m, x));
export const norm = v => Math.hypot(...v);

export class Attitude {
  constructor(p = {}) {
    this.p = { ...DEFAULTS, ...p };
    this.q = [1, 0, 0, 0]; this.w = [0, 0, 0]; this.u = [0, 0, 0];
    this.on = true; this.t = 0;
  }
  // The captured mass is lopsided, so it changes each axis differently.
  inertia() { const e = this.p.extra; return this.p.J.map((j, i) => j * (1 + e * [0.4, 1, 0.7][i])); }
  control(q, w) {
    if (!this.on) return [0, 0, 0];
    const { J, lambda, K, phi, tmax } = this.p, s0 = q[0] < 0 ? -1 : 1;
    const v = q.slice(1), wxv = cross(w, v);
    const dv = v.map((_, i) => 0.5 * (q[0]*w[i] - wxv[i]));           // d/dt of the vector part
    const gyro = cross(w, J.map((j, i) => j * w[i]));
    return v.map((x, i) => {
      const s = w[i] + lambda * s0 * x;
      return clamp(gyro[i] - J[i] * lambda * s0 * dv[i] - K * clamp(s / phi, 1), tmax);
    });
  }
  deriv(q, w, u, J) {
    const g = cross(w, J.map((j, i) => j * w[i]));
    return [[
      0.5*(-q[1]*w[0]-q[2]*w[1]-q[3]*w[2]), 0.5*(q[0]*w[0]+q[2]*w[2]-q[3]*w[1]),
      0.5*(q[0]*w[1]+q[3]*w[0]-q[1]*w[2]), 0.5*(q[0]*w[2]+q[1]*w[1]-q[2]*w[0]),
    ], w.map((_, i) => (u[i] - g[i]) / J[i])];
  }
  step(h) {                                                          // RK4, torque held over the step
    const { q, w } = this, J = this.inertia(), u = this.u = this.control(q, w);
    const add = (a, b, k) => a.map((x, i) => x + k * b[i]);
    const [a, A] = this.deriv(q, w, u, J);
    const [b, B] = this.deriv(add(q, a, h/2), add(w, A, h/2), u, J);
    const [c, C] = this.deriv(add(q, b, h/2), add(w, B, h/2), u, J);
    const [d, D] = this.deriv(add(q, c, h), add(w, C, h), u, J);
    const n = q.map((x, i) => x + h/6 * (a[i] + 2*b[i] + 2*c[i] + d[i])), m = norm(n);
    this.q = n.map(x => x / m);
    this.w = w.map((x, i) => x + h/6 * (A[i] + 2*B[i] + 2*C[i] + D[i]));
    this.t += h;
  }
  advance(dt, h = 1/200) { for (let n = Math.round(dt / h); n-- > 0;) this.step(h); }
  kick(size = 0.9, rnd = Math.random) {
    const v = [rnd()-0.5, rnd()-0.5, rnd()-0.5], n = norm(v) || 1;
    this.w = this.w.map((x, i) => clamp(x + size * v[i] / n, 1.6));
  }
  get spin() { return norm(this.w) * 180 / Math.PI; }                // deg/s
  get error() { return 2 * Math.acos(Math.min(1, Math.abs(this.q[0]))) * 180 / Math.PI; } // deg
}
