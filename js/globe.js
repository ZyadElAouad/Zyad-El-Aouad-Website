(() => {
  // src/js/globe.js
  var MAP = "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH/8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHf//8AAf///wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB////H///////+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////7////////wAAAAAbwAABwAAAAAAP4AAAAAAAAAAAAAAAAAAAAAAAAAAA///+A///////+AAAAB//wAAAAAAAAAAH8AAAAAAAAAAAAAAAAAAAAAAAAIH3P//x////////8AAAAA/kAAAAAAAAAAAAD4AAAAAAAAAAAAAAAAAAAAAA8YAAgP/Af///////+AAAAAPCAAAAAAAAAAAAAYAAAAAAAAAAAAAAAAAAAAAD4DAc+f+AP///////8AAAAAAAAAAAAAD4AAAAH/8AAAAAAAAAAAAAAAAAAAAAH/wc3/8AAAf/////8AAAAAAAAAAAAH8AAAB////AAAB/gAAAAAAAAAAAAAAAAYAAQ/4AAAH/////8AAAAAAAAAAAAeAAAAP///4AAAAAAAAAAAAAAAAAAAAP8AIe+c3gAAD/////4AAAAAAAAAAAA4AAAH/////+HgAOAAAAAAAAAAAAAAAf/+4+w//wAAB/////wAAAAAAAAAAADwAHkH///////4AfwAAAAAwAAAAAAAAef/4O4//9AAB/////wAAAAAAAAAAADwAfP////////4///gAAAAAAAf/gAACAP/+B8f//4AB////+wAAAAAAB/gAAAAAfv/////////////8AAAAAB///+H//H//neD4f+AA3////AAAAAAA//8AAAA8fv///////////////P+wAf////////R4Dfz4P8AAf///4AAAAAAD///4IDf/nn/////////////////8AH////////////34Z/wA///4AAAAAAAP///+M////v//////////////////4F/////////////gD/8A///wAAYAAAAf//9+v////f/////////////////f4/////////////+AH8YAf/4AA/8AAAA/8f+D///////////////////////BgP////////////zw//gAP/gAAf8AAAD/4/+f//////////////////////+AAA////////////DIA/gAP/gAABAAAAP/z/////////////////////////+AAH///////////8AwwPAAD/AAAAAAAA//H/////////////////////////+AAP///////////wAA/AAAB/AAAAAAAB/+H//////////////////////3P/AAAH//z////////wAA/4AAAOAAAAAAAB//D/////////////////////+A/4AAAA/7AD///////gAA/4wAAAAAAAAAAB//A/////////////////////eDwAAAAADwAA///////4AA/94AAAAAAAAAQA5+A///////////////////4AAHgAAAAADcAAD//////8AAf/8AAAAAAAAA8AA+C///////////////////wAAfgAAAAAMAAAB///////wAf/+AAAAAAAAA8AO8H///////////////////AAA/gAAAABwAAAA///////+A///AAAAAAAAAcANwH//////////////////+AAB/AAAAAAAAAAAf///////x///4AAAAAAAHOAOD///////////////////+AAA+AAAAAAAAAABP///////x///8AAAAAAAPPA//////////////////////6AA8AAAAAAAAAAAH///////x///8AAAAAAAOfz//////////////////////+AA4AAAAAAAAAAAD///////////8AAAAAAAAfn//////////////////////6AAwAAAAAAAAAAAD///////////sAAAAAAAAcf//////////////////////7AAAAAAAAAAAAAAB/////////+EPAAAAAAAAD///////////////////////7AAAAAAAAAAAAAAAX/////////wfgAAAAAAAP///////////////////////yAAAAAAAAAAAAAAAP/////////gbgAAAAAAAH///////////////////////iAAAAAAAAAAAAAAAP/////////5AAAAAAAAAD//////P/x//////////////CAAAAAAAAAAAAAAAP//////////AAAAAAAAAB/////Hf/B/////////////+AAAAAAAAAAAAAAAAP////////+wAAAAAAAAAD//n/+CP+H/////////////8HAAAAAAAAAAAAAAAP////////wgAAAAAAAAH//jz/8AD+H/////////////4HwAAAAAAAAAAAAAAf////////gAAAAAAAAAH/4F4/8AB/B////////////+APAAAAAAAAAAAAAAAP////////wAAAAAAAAAH/4A8f+Ph/g////////////8AIAAAAAAAAAAAAAAAP///////8AAAAAAAAAAH/gMPfP///x///////////v4AMAAAAAAAAAAAAAAAP///////8AAAAAAAAAAH/AMCOP///h//////////+ZwAMAAAAAAAAAAAAAAAH///////4AAAAAAAAAAH/AACHP///g//////////8BwAYAAAAAAAAAAAAAAAH///////wAAAAAAAAAAH+AAYGH///w//////////+w4A4AAAAAAAAAAAAAAAD///////wAAAAAAAAAAAwf+ACBv//////////////g8D4AAAAAAAAAAAAAAAB///////wAAAAAAAAAAAz/+AAAA//////////////A4f4AAAAAAAAAAAAAAAA///////gAAAAAAAAAAB//+AAAA//////////////AR+AAAAAAAAAAAAAAAAAP/////+AAAAAAAAAAAD//+AAAB//////////////gD4AAAAAAAAAAAAAAAAAH/////8AAAAAAAAAAAH///4OAB//////////////gDAAAAAAAAAAAAAAAAAAH/////4AAAAAAAAAAAP///8P4j//////////////wCAAAAAAAAAAAAAAAAAACf////4AAAAAAAAAAAP/////////////////////wAAAAAAAAAAAAAAAAAAABf//zgYAAAAAAAAAAAP/////////P///////////wAAAAAAAAAAAAAAAAAAAAv//AAYAAAAAAAAAAAf/////////n///////////wAAAAAAAAAAAAAAAAAAAB3/+AAcAAAAAAAAAAB///////9//j///////////gAAAAAAAAAAAAAAAAAAAAb/+AAMgAAAAAAAAAD///////8//wn//////////AAAAAAAAAAAAAAAAAAAAAJ/+AAEAAAAAAAAAAH///////+f/8T//////////AAAAAAAAAAAAAAAAAAAAAM/8AAAAAAAAAAAAAH///////+f/84Af///////+QAAAAAAAAAAAAAAAAAAAAEf8AAAAAAAAAAAAAP////////P//+AP///////4wAAAAAAAAAAAAAAAAAAAAAP8AAvAAAAAAAAAAf////////H///AH///////ggAAAAAAAAAAAAAAAAAAAAAP+AYBgAAAAAAAAAf////////n//+AD//8P//cAAAAAAAAAAAAAAAAAAAAAAAP+B4A8AAAAAAAAAf////////j//8AAf/4P/+IAAAAAAAAAAAAAAAgAAAAAAAH/B4ABwAAAAAAAAP////////h//8AAf/gH/8YAAAAAAAAAAAAAAAAAAAAAAAD/vwAj5AAAAAAAAP////////x//4AAf/AD/8QAQAAAAAAAAAAAAAAAAAAAAAA//wAAAAAAAAAAAP////////4//wAAf+AD/+AAwAAAAAAAAAAAAAAAAAAAAAAH/wAAAAAAAAAAAf////////4f+AAAf8AD//AAwAAAAAAAAAAAAAAAAAAAAAAAH/AAAAAAAAAAAf////////8f8AAAPwAAP/gAwAAAAAAAAAAAAAAAAAAAAAAAD/gAAAAAAAAAAf////////+fwAAAPwAAP/gAwAAAAAAAAAAAAAAAAAAAAAAAA/gAAAAAAAAAAf/////////eAAAAHwAAP/gAcAAAAAAAAAAAAAAAAAAAAAAAAHgAAAAAAAAAAf/////////wAAAAHwAAM/gAAAAAAAAAAAAAAAAAAAAAAAAAADAB4AAAAAAAAP/////////gYAAAHwAAEfgALAAAAAAAAAAAAAAAAAAAAAAAADgP/eAAAAAAAH//////////4AAADwAAIPABMAAAAAAAAAAAAAAAAAAAAAAAAByP/+AAAAAAAD//////////4AAADoAAIEACAAAAAAAAAAAAAAAAAAAAAAAAAA9///AAAAAAAB//////////wAAABIAAMAAAHgAAAAAAAAAAAAAAAAAAAAAAAAE///gAAAAAAB//////////wAAAAMAAGAAAPgAAAAAAAAAAAAAAAAAAAAAAAAA///wAAAAAAAf/////////gAAAAMAADAAMDAAAAAAAAAAAAAAAAAAAAAAAAAA////gAAAAAAP/B///////gAAAAAAADgAeAAAAAAAAAAAAAAAAAAAAAAAAAAA////wAAAAAAGAA///////AAAAAAAAzwA8AAAAAAAAAAAAAAAAAAAAAAAAAAA////4AAAAAAAAAH/////+AAAAAAAAZwB8AAAAAAAAAAAAAAAAAAAAAAAAAAB////4AAAAAAAAAD/////8AAAAAAAAMwH8AAAAAAAAAAAAAAAAAAAAAAAAAAB////8AAAAAAAAAH/////4AAAAAAAAHwf8AYAAAAAAAAAAAAAAAAAAAAAAAAD////8AAAAAAAAAH/////wAAAAAAAAHgf8+YAAAAAAAAAAAAAAAAAAAAAAAAH/////AAAAAAAAAH/////gAAAAAAAADwf9AAgAAAAAAAAAAAAAAAAAAAAAAAH/////4AAAAAAAAH/////AAAAAAAAAD4P54BwAAAAAAAAAAAAAAAAAAAAAAAH/////+AAAAAAAAD////+AAAAAAAAAB8P5wA74AAAAAAAAAAAAAAAAAAAAAAH//////4AAAAAAAD////8AAAAAAAAAA8Ax4of/AAAAAAAAAAAAAAAAAAAAAAH//////+AAAAAAAB////8AAAAAAAAAAcAB4AH/wIAAAAAAAAAAAAAAAAAAAAH///////gAAAAAAA////4AAAAAAAAAAMAAIAA/xwAAAAAAAAAAAAAAAAAAAAH///////gAAAAAAA////4AAAAAAAAAADAAAAI/8BAAAAAAAAAAAAAAAAAAAAD///////gAAAAAAAf///4AAAAAAAAAAB+AAAA/8AAAAAAAAAAAAAAAAAAAAAB///////gAAAAAAAf///4AAAAAAAAAAAAmpgAvMAAAAAAAAAAAAAAAAAAAAAB///////gAAAAAAAf///8AAAAAAAAAAAABCAAAHAAAAAAAAAAAAAAAAAAAAAA///////AAAAAAAAf///8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//////+AAAAAAAAP///+AAAAAAAAAAAAAAAgCAAAAAAAAAAAAAAAAAAAAAAAf/////8AAAAAAAAf///+AQAAAAAAAAAAAAB+CAAAAAAAAAAAAAAAAAAAAAAAf/////4AAAAAAAA////+AwAAAAAAAAAAAAD8HAAAAAAAAAAAAAAAAAAAAAAAP/////4AAAAAAAA////+AwAAAAAAAAAAAB38DgAAAAAAAAAAAAAAAAAAAAAAH/////4AAAAAAAA////+D4AAAAAAAAAAAD/8HgAAAAAAAAAAAAAAAAAAAAAAB/////4AAAAAAAA////8PwAAAAAAAAAAAH//HwAAAABAAAAAAAAAAAAAAAAAA/////4AAAAAAAA////wPwAAAAAAAAAAAP///wAAAAAAAAAAAAAAAAAAAAAAAf////4AAAAAAAA////gPgAAAAAAAAAAAP///wAAAAAAAAAAAAAAAAAAAAAAAP////wAAAAAAAAf//+APgAAAAAAAAAAAf///8AAAAAAAAAAAAAAAAAAAAAAAP////wAAAAAAAAf//+APgAAAAAAAAAAH////+AAIAAAAAAAAAAAAAAAAAAAAP////gAAAAAAAAP//+AfAAAAAAAAAAAf////+AAEAAAAAAAAAAAAAAAAAAAAP////AAAAAAAAAP///AfAAAAAAAAAAA//////gAAAAAAAAAAAAAAAAAAAAAAf///4AAAAAAAAAP///AfAAAAAAAAAAA//////gAAAAAAAAAAAAAAAAAAAAAAf///gAAAAAAAAAP//+AOAAAAAAAAAAB//////wAAAAAAAAAAAAAAAAAAAAAAf///AAAAAAAAAAH//4AEAAAAAAAAAAA//////4AAAAAAAAAAAAAAAAAAAAAAf///AAAAAAAAAAH//4AAAAAAAAAAAAB//////4AAAAAAAAAAAAAAAAAAAAAAf///AAAAAAAAAAH//4AAAAAAAAAAAAA//////4AAAAAAAAAAAAAAAAAAAAAAf//+AAAAAAAAAAD//wAAAAAAAAAAAAA//////8AAAAAAAAAAAAAAAAAAAAAAf//8AAAAAAAAAAB//gAAAAAAAAAAAAAf/////4AAAAAAAAAAAAAAAAAAAAAA///8AAAAAAAAAAB//gAAAAAAAAAAAAAf/////4AAAAAAAAAAAAAAAAAAAAAA///4AAAAAAAAAAA//AAAAAAAAAAAAAAP/////4AAAAAAAAAAAAAAAAAAAAAA///wAAAAAAAAAAA/+AAAAAAAAAAAAAAP/AP//4AAAAAAAAAAAAAAAAAAAAAA///gAAAAAAAAAAA/4AAAAAAAAAAAAAAf8AH//wAAAAAAAAAAAAAAAAAAAAAA///AAAAAAAAAAAAYAAAAAAAAAAAAAAAeAAF//gAAAAAAAAAAAAAAAAAAAAAB//4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//gAABAAAAAAAAAAAAAAAAAAB//4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/AAAAgAAAAAAAAAAAAAAAAAD//4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/AAAAQAAAAAAAAAAAAAAAAAD//wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADYAAAA8AAAAAAAAAAAAAAAAAD/8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAAAAAAAAAAAAAAAD/8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAAAAAAAD/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcAAADQAAAAAAAAAAAAAAAAAD/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcAAAHAAAAAAAAAAAAAAAAAAB/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAOAAAAAAAAAAAAAAAAAAD/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAAAAAAAAAAAAAAAAH+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB4AAAAAAAAAAAAAAAAAAH+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAH/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH4BwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAB4AAAAAAAAAAAAAAAAAAH4AAAAAAB8HgMj8AAAAAAAAAAAAAAAAAAAAAAAAADgAAAAAAAAAAAAAAAAAA//CAAH//////////wAAAAAAAAAAAAAAAAAAAAAAADgAAAAAAAAAAAAAAAAA////4Af///////////AAAAAAAAAAAAAAAAAAAAAAA/4AAAAAAAAAAAAAAAP3////8D/////////////4AAAAAAAAAAAAAAAAAAAAA/8AAAAAAAAAAB+/8///////4f//////////////AAAAAAAAAAAAAAAAAAAAH/+AAAAAAAAf////////////4////////////////4AAAAAAAAAAAAAA+AAAAz+AAAAAAAB//////////////////////////////4AAAAAAAAAACAAB///Hh/+AAAAAAAP//////////////////////////////wAAAAAAAAf///4Af/////8AAAAAAAP/////////////////////////////8AAAAAAAD/////////////gAAAAAAD//////////////////////////////wAAAAAAAP////////////wAAAAAAP///////////////////////////////wAAAAAD/////////////8AAAAAAD////////////////////////////////wAAAABh/////////////AAAAD8A/////////////////////////////////+AAAAAwAf///////////gAAAH+Aw///////////////////////////////+AAAAAAAAH////////////AfA/wAA///////////////////////////////8AAAAAAAf//////////////wAAA//////////////////////////////////AAAAAAAH///////////////h////////////////////////////////////wAAAAAAH/////////////////////////////////////////////////////gAGfAAB/////////////////////////////////////////////////////8AAAAAA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";
  var LAND = Uint8Array.from(atob(MAP), (c) => c.charCodeAt(0));
  var TAU = Math.PI * 2;
  var RAD = Math.PI / 180;
  var land = (lat, lon) => {
    const y = Math.min(179, Math.max(0, Math.floor(90 - lat))), x = (Math.floor(lon + 180) % 360 + 360) % 360, i = y * 360 + x;
    return LAND[i >> 3] >> 7 - (i & 7) & 1;
  };
  var canvas = document.querySelector("[data-globe]");
  if (canvas) {
    let size = function() {
      const box = canvas.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), edge = parseFloat(getComputedStyle(title.parentNode).paddingInlineStart) || 40;
      W = box.width;
      H = box.height;
      canvas.width = W * d;
      canvas.height = H * d;
      g.setTransform(d, 0, 0, d, 0, 0);
      limit = title.getBoundingClientRect().top - box.top;
      R = Math.min((limit - 44) / 2, W * 0.36);
      if (limit < 150) R = 0;
      CELL = Math.max(3.6, R / 42);
      cy = limit - 30 - R;
      cx = Math.min(edge + R * 1.1, W - R * 1.25);
      if (rtl) cx = W - cx;
      dots = [];
      for (let j = Math.ceil(-R / CELL); j <= R / CELL; j++) for (let i = Math.ceil(-R / CELL); i <= R / CELL; i++) {
        const x = i * CELL / R, y = -j * CELL / R, q = x * x + y * y;
        if (q >= 1) continue;
        const z = Math.sqrt(1 - q), Y = y * ct + z * st, Z = -y * st + z * ct;
        const light = Math.max(0, (rtl ? 1 : -1) * -0.34 * x + 0.34 * y + 0.877 * z);
        dots.push([cx + i * CELL, cy + j * CELL, Math.asin(Y) / RAD, Math.atan2(x, Z) / RAD, light]);
      }
    }, draw = function() {
      g.clearRect(0, 0, W, H);
      if (!R) return;
      g.fillStyle = "#fff";
      g.beginPath();
      for (const [x, y, lat, lon, light] of dots) {
        if (y < -CELL) continue;
        const r = CELL * (land(lat, lon + spin) ? 0.2 + 0.28 * light : 0.085 + 0.045 * light);
        g.moveTo(x + r, y);
        g.arc(x, y, r, 0, TAU);
      }
      g.fill();
      const at = (p) => [cx + p[0] * R, cy - p[1] * R];
      g.lineWidth = 1;
      g.strokeStyle = "rgba(255,255,255,.4)";
      g.beginPath();
      g.arc(cx, cy, R + 2, 0, TAU);
      g.stroke();
      for (let k = 0; k < 180; k++) {
        const p = place(main, k * TAU / 180), q = place(main, (k + 1) * TAU / 180);
        if (hidden(p) || hidden(q)) continue;
        g.strokeStyle = Math.hypot(p[0], p[1]) < 1 ? "rgba(255,255,255,.3)" : "rgba(255,255,255,.75)";
        g.beginPath();
        g.moveTo(...at(p));
        g.lineTo(...at(q));
        g.stroke();
      }
      g.fillStyle = "rgba(255,255,255,.8)";
      g.beginPath();
      for (const o of debris) {
        const p = place(o, o.at + t * o.speed);
        if (Math.hypot(p[0], p[1]) < 1.03) continue;
        const [x, y] = at(p);
        if (y > limit - 8) continue;
        g.moveTo(x + o.size, y);
        g.arc(x, y, o.size, 0, TAU);
      }
      g.fill();
      const marks = [];
      for (const [id, lat, lon, side] of places) {
        const a = lat * RAD, b = (lon - spin) * RAD, Y = Math.sin(a), Z = Math.cos(a) * Math.cos(b), z = Y * st + Z * ct;
        if (z > 0.08) marks.push({ id, side, show: Math.min(1, (z - 0.08) / 0.25), x: cx + Math.cos(a) * Math.sin(b) * R, y: cy - (Y * ct - Z * st) * R });
      }
      const big = Math.max(13, Math.min(17, R / 13)), gap2 = big + 8, left = marks.filter((m) => m.side < 0);
      for (const m of marks) m.ty = m.y;
      for (let n = 0; n < 4; n++) for (let k = 1; k < left.length; k++) {
        const miss = gap2 - (left[k].ty - left[k - 1].ty);
        if (miss > 0) {
          left[k - 1].ty -= miss / 2;
          left[k].ty += miss / 2;
        }
      }
      g.font = `600 ${big}px ${font}`;
      g.textBaseline = "middle";
      for (const m of marks) {
        const w = g.measureText(names[m.id]).width, reach = Math.max(26, R * 0.3), x = m.side < 0 ? Math.max(8, m.x - reach - w) : Math.min(W - w - 8, m.x + reach);
        g.globalAlpha = m.show;
        g.strokeStyle = "#000";
        g.lineWidth = 5;
        const line = () => {
          g.beginPath();
          g.moveTo(m.x, m.y);
          g.lineTo(m.side < 0 ? x + w + 6 : x - 6, m.ty);
          g.stroke();
        };
        line();
        g.strokeStyle = PIN;
        g.lineWidth = 1.75;
        line();
        g.fillStyle = "#000";
        g.beginPath();
        g.roundRect(x - 7, m.ty - big * 0.8, w + 14, big * 1.6, 3);
        g.fill();
        g.fillStyle = "#fff";
        g.textAlign = "left";
        g.direction = "ltr";
        g.fillText(names[m.id], x, m.ty + 1);
        const s = Math.max(4, R / 42), ring = t * 0.45 % 1;
        if (!calm.matches) {
          g.globalAlpha = m.show * (1 - ring);
          g.strokeStyle = PIN;
          g.lineWidth = 1.5;
          g.beginPath();
          g.arc(m.x, m.y, s + ring * s * 2.2, 0, TAU);
          g.stroke();
          g.globalAlpha = m.show;
        }
        g.fillStyle = PIN;
        g.strokeStyle = "#000";
        g.lineWidth = 2;
        g.beginPath();
        g.arc(m.x, m.y, s, 0, TAU);
        g.fill();
        g.stroke();
      }
      g.globalAlpha = 1;
      const go = 5.35 + t * 0.07, gap = 0.2 + 0.07 * Math.cos(t * 0.25);
      for (const [when, s, turn] of [[go + gap, 4.5, t * 0.9], [go, 6, 0]]) {
        const p = place(main, when), q = place(main, when + 0.02);
        if (hidden(p)) continue;
        const [x, y] = at(p), [x2, y2] = at(q);
        g.save();
        g.translate(x, y);
        g.rotate(Math.atan2(y2 - y, x2 - x) + turn);
        g.fillStyle = "#fff";
        g.strokeStyle = "#000";
        g.lineWidth = 2;
        if (!turn && s === 6) {
          g.fillRect(-2.5, -13, 5, 26);
          g.strokeRect(-s, -s, 2 * s, 2 * s);
        }
        g.fillRect(-s, -s, 2 * s, 2 * s);
        g.restore();
      }
    }, frame = function(now) {
      if (!seen || calm.matches) {
        last = 0;
        return;
      }
      if (!last) last = now;
      if (now - last > 30) {
        if (held === null) {
          const dt = Math.min(0.1, (now - last) / 1e3);
          t += dt;
          tour(dt);
        }
        last = now;
        draw();
      }
      requestAnimationFrame(frame);
    };
    const g = canvas.getContext("2d"), title = document.querySelector(".lead h1"), rtl = document.documentElement.dir === "rtl";
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const TILT = 22 * RAD, ct = Math.cos(TILT), st = Math.sin(TILT);
    let W = 0, H = 0, R = 0, cx = 0, cy = 0, limit = 0, CELL = 5, dots = [], seen = true, last = 0, t = 0, push = 0, held = null;
    let spin = -4, leg = 0, from = spin, clock = 5;
    let seed = 7;
    const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const debris = Array.from({ length: 70 }, () => {
      const a = 1.09 + 0.3 * rnd() ** 1.6;
      return { a, inc: Math.acos(1 - 2 * rnd()), node: TAU * rnd(), at: TAU * rnd(), speed: 0.16 / a ** 1.5, size: 0.7 + 0.9 * rnd() };
    });
    const main = { a: 1.2, inc: 1.02, node: 0.62, flip: rtl };
    const names = JSON.parse(canvas.dataset.places), PIN = "#ff4d2e", font = getComputedStyle(document.body).fontFamily;
    const places = [["netherlands", 52.2, 4.4, -1], ["spain", 40.4, -3.7, -1], ["morocco", 32, -6.5, -1], ["japan", 35.2, 136, 1]];
    const STOPS = [-4, 134], REST = 7, GLIDE = 5;
    const tour = (dt) => {
      if (Math.abs(push) > 0.03) {
        spin -= push;
        push *= 0.94;
        from = spin;
        clock = -4;
        return;
      }
      clock += dt;
      if (clock < 0) {
        from = spin;
        return;
      }
      const k = Math.min(1, clock / GLIDE), turn = ((STOPS[leg] - from) % 360 + 540) % 360 - 180;
      spin = from + turn * k * k * (3 - 2 * k);
      if (clock > GLIDE + REST) {
        leg = 1 - leg;
        from = spin;
        clock = 0;
      }
    };
    const place = (o, at) => {
      const u = Math.cos(at), v = Math.sin(at), x = o.a * (Math.cos(o.node) * u - Math.sin(o.node) * v * Math.cos(o.inc)), z = o.a * (Math.sin(o.node) * u + Math.cos(o.node) * v * Math.cos(o.inc)), y = o.a * v * Math.sin(o.inc);
      return [o.flip ? -x : x, y * ct - z * st, y * st + z * ct];
    };
    const hidden = ([x, y, z]) => z < 0 && x * x + y * y < 1;
    const over = (e) => {
      const b = canvas.getBoundingClientRect();
      return R && Math.hypot(e.clientX - b.left - cx, e.clientY - b.top - cy) < R * 1.05;
    };
    canvas.addEventListener("pointerdown", (e) => {
      if (!over(e)) return;
      held = e.clientX;
      push = 0;
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = "grabbing";
    });
    canvas.addEventListener("pointermove", (e) => {
      if (held === null) {
        canvas.style.cursor = over(e) ? "grab" : "";
        return;
      }
      push = (e.clientX - held) / R / RAD;
      spin -= push;
      held = e.clientX;
      if (calm.matches) draw();
    });
    const drop = () => {
      if (held !== null) {
        from = spin;
        clock = -4;
      }
      held = null;
      canvas.style.cursor = "";
    };
    canvas.addEventListener("pointerup", drop);
    canvas.addEventListener("pointercancel", drop);
    const start = () => {
      size();
      draw();
    };
    new ResizeObserver(start).observe(canvas.parentNode);
    new IntersectionObserver(([e]) => {
      const was = seen;
      seen = e.isIntersecting;
      if (seen && !was) requestAnimationFrame(frame);
    }).observe(canvas);
    calm.addEventListener("change", () => requestAnimationFrame(frame));
    document.fonts?.ready.then(start);
    start();
    requestAnimationFrame(frame);
  }
})();
