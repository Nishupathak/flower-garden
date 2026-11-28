import { FilesetResolver, HandLandmarker } from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";

const CAPTION = "Look at this beautiful garden you have created.";   // edit me
const stage = document.getElementById("stage"), video = document.getElementById("cam");
const canvas = document.getElementById("fx"), ctx = canvas.getContext("2d");
const msg = document.getElementById("msg");
let W = 1, H = 1, dpr = 1;
function resize() {
  dpr = Math.min(devicePixelRatio || 1, 2); W = stage.clientWidth; H = stage.clientHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
}
addEventListener("resize", resize); resize();

/*SPRITES*/
/* Flowers are painted once with gradients, veins and seed spirals, then reused as sprites. */
const hsl = (h, s, l) => `hsl(${h} ${s}% ${l}%)`;
const mk = f => { const c = document.createElement("canvas"); c.width = c.height = 160; const x = c.getContext("2d"); x.translate(80, 80); f(x); return c; };
function dot(x, px, py, r, fill) { x.beginPath(); x.arc(px, py, r, 0, 6.2832); x.fillStyle = fill; x.fill(); }
function petal(x, a, len, w, c0, c1, round) {
  x.save(); x.rotate(a); x.beginPath(); x.moveTo(0, 0);
  if (round) {
    x.bezierCurveTo(w * 1.2, -len * .3, w * 1.4, -len * .95, w * .35, -len); x.lineTo(0, -len * .9); x.lineTo(-w * .35, -len);
    x.bezierCurveTo(-w * 1.4, -len * .95, -w * 1.2, -len * .3, 0, 0);
  } else {
    x.bezierCurveTo(w, -len * .25, w * .9, -len * .8, 0, -len); x.bezierCurveTo(-w * .9, -len * .8, -w, -len * .25, 0, 0);
  }
  const g = x.createLinearGradient(0, 0, 0, -len); g.addColorStop(0, c0); g.addColorStop(1, c1);
  x.fillStyle = g; x.fill(); x.strokeStyle = "rgba(0,0,0,.14)"; x.lineWidth = 1; x.stroke();
  x.beginPath(); x.moveTo(0, -len * .12); x.lineTo(0, -len * .78); x.strokeStyle = "rgba(255,255,255,.22)"; x.stroke(); x.restore();
}
const DRAW = [
  // 0 gem
  (x, h) => {
    const F = [[[-34,-14],[-18,-32],[-10,-14],70],[[-18,-32],[18,-32],[10,-14],[-10,-14],86],[[18,-32],[34,-14],[10,-14],58],
               [[-34,-14],[-10,-14],[0,38],54],[[-10,-14],[10,-14],[0,38],74],[[10,-14],[34,-14],[0,38],44]];
    x.shadowColor = hsl(h, 90, 60); x.shadowBlur = 14;
    F.forEach(f => {
      const L = f.pop(); x.beginPath();
      f.forEach((p, i) => i ? x.lineTo(p[0] * 1.5, p[1] * 1.5) : x.moveTo(p[0] * 1.5, p[1] * 1.5));
      x.closePath(); x.fillStyle = hsl(h, 85, L); x.fill(); x.strokeStyle = "rgba(255,255,255,.75)"; x.lineWidth = 1.2; x.stroke();
    });
    x.shadowBlur = 0; x.fillStyle = "#fff"; x.beginPath();
    x.moveTo(-22,-52); x.lineTo(-19,-44); x.lineTo(-11,-42); x.lineTo(-19,-40); x.lineTo(-22,-32); x.lineTo(-25,-40); x.lineTo(-33,-42); x.lineTo(-25,-44); x.closePath(); x.fill();
  },
  // 1 cosmos
  (x, h) => {
    for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 8; i++)
      petal(x, (i / 8) * 6.2832 + ring * .39, 70 - ring * 12, 22 - ring * 2, hsl(h, 70, 36 + ring * 6), hsl(h, 75, 78 - ring * 4), true);
    const g = x.createRadialGradient(0, 0, 0, 0, 0, 12); g.addColorStop(0, "#ffe27a"); g.addColorStop(1, "#e59a00"); dot(x, 0, 0, 12, g);
    for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 2 + i * .7; dot(x, Math.cos(a) * r, Math.sin(a) * r, 1.1, "rgba(120,60,0,.55)"); }
  },
  // 2 rose
  (x, h) => {
    [[5,36,32,0],[5,26,26,.6],[4,16,19,.3],[3,7,13,.9]].forEach(([n, d, r, off], li) => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.2832 + off, px = Math.cos(a) * d, py = Math.sin(a) * d;
        const g = x.createRadialGradient(px * .6, py * .6, r * .1, px, py, r);
        g.addColorStop(0, hsl(h, 78, 20 + li * 3)); g.addColorStop(.7, hsl(h, 76, 38 + li * 3)); g.addColorStop(1, hsl(h, 70, 56));
        x.beginPath(); x.arc(px, py, r, 0, 6.2832); x.fillStyle = g; x.fill(); x.strokeStyle = "rgba(60,0,10,.35)"; x.lineWidth = 1.2; x.stroke();
      }
    });
    x.beginPath(); for (let a = 0; a < 9.5; a += .2) { const r = a * 1.7; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    x.strokeStyle = "rgba(50,0,10,.5)"; x.lineWidth = 1.4; x.stroke();
  },
  // 3 sunflower
  (x, h) => {
    for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 21; i++)
      petal(x, (i / 21) * 6.2832 + ring * .15, 76 - ring * 10, 9 - ring, hsl(h - 6, 95, 40 + ring * 4), hsl(h + 4, 100, 60 + ring * 4));
    const g = x.createRadialGradient(0, 0, 2, 0, 0, 28); g.addColorStop(0, "#2b160a"); g.addColorStop(.8, "#5a3216"); g.addColorStop(1, "#7a4a1f"); dot(x, 0, 0, 28, g);
    for (let i = 1; i < 150; i++) { const a = i * 2.39996, r = Math.sqrt(i) * 2.1; dot(x, Math.cos(a) * r, Math.sin(a) * r, 1.2, i % 2 ? "rgba(255,190,100,.28)" : "rgba(0,0,0,.35)"); }
  },
  // 4 lotus
  (x, h) => {
    [[8, 0, 68, 21], [8, .39, 56, 19], [6, .2, 42, 16]].forEach(([n, off, len, w], li) => {
      for (let i = 0; i < n; i++) petal(x, (i / n) * 6.2832 + off, len, w, hsl(h, 30, 92 - li * 4), hsl(h, 78, 70 - li * 8));
    });
    dot(x, 0, 0, 9, "#ffd84d");
    for (let i = 0; i < 16; i++) { const a = i * .393, r = 12 + (i % 2) * 3; dot(x, Math.cos(a) * r, Math.sin(a) * r, 1.8, "#f6a800"); }
  }
];
const VAR = [[195, 215, 275, 330], [330, 345, 310, 285], [350, 0, 330, 45], [42, 38, 46, 34], [335, 320, 350, 300]];
const SPR = DRAW.map((fn, ti) => VAR[ti].map(h => mk(c => fn(c, h))));
/*END SPRITES*/

/* ---------- Garden state ---------- */
const PASTEL = ["#9be08a", "#ffb3d9", "#b9a2ff", "#ffe58a", "#8fd3ff", "#7ee0c0", "#ffc4a3"];
const SIZE = [50, 60, 66, 78, 70];                                   // flower diameter at full depth
const FINGER_COL = ["#a5d8ff", "#ffb3d9", "#ff6b81", "#ffd43b", "#f3a6ff"];
const MAX = 360;
const plants = [], flies = [], sparks = [], tips = [], last = {};
let pid = 0, capT = -1, capDone = false, t = 0;
const ease = u => 1 - Math.pow(1 - u, 3);
const back = u => 1 + 2.70158 * Math.pow(u - 1, 3) + 1.70158 * Math.pow(u - 1, 2);

function plant(fi, tip) {
  const z = 0.45 + Math.random() * 0.55, hy = Math.min(H - 70, Math.max(70, tip.y));
  const bx = tip.x + (Math.random() - .5) * 50;
  plants.push({
    id: pid++, type: fi, v: Math.floor(Math.random() * 4), z, sz: 0.55 + 0.6 * z,
    bx, by: H + 8, hx: tip.x, hy, cx: (bx + tip.x) / 2 + (Math.random() - .5) * 90, cy: H + (hy - H) * 0.55,
    g: 0, ph: Math.random() * 6.28, sway: 6 + Math.random() * 10, col: PASTEL[Math.floor(Math.random() * PASTEL.length)],
    w: 1.4 + 2 * z, rot: Math.random() * 6.28, fade: 1, bloomed: false, dying: false, size: SIZE[fi],
    hxc: tip.x, hyc: hy,
    leaves: [{ u: .25 + Math.random() * .2, side: 1, s: 9 + Math.random() * 7 }, { u: .5 + Math.random() * .2, side: -1, s: 9 + Math.random() * 7 }]
  });
  plants.sort((a, b) => a.z - b.z);
  let live = 0; for (const p of plants) if (!p.dying) live++;
  if (live > MAX) { let o = null; for (const p of plants) if (!p.dying && (!o || p.id < o.id)) o = p; o.dying = true; }
}
function stemPoint(p, u) {
  const m = 1 - u;
  return [m * m * p.bx + 2 * m * u * p.cx + u * u * p.hx + Math.sin(t * 1.3 + p.ph + u * 2) * p.sway * u * u,
          m * m * p.by + 2 * m * u * p.cy + u * u * p.hy];
}
function drawPlant(p) {
  const e = ease(p.g);
  ctx.globalAlpha = Math.max(0, p.fade) * (0.55 + 0.45 * p.z);
  ctx.strokeStyle = p.col; ctx.lineWidth = p.w; ctx.lineCap = "round"; ctx.beginPath();
  for (let i = 0; i <= 14; i++) { const q = stemPoint(p, e * i / 14); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
  ctx.stroke(); ctx.fillStyle = "#78c27d";
  for (const L of p.leaves) {
    if (e <= L.u) continue;
    const q = stemPoint(p, L.u), s = L.s * p.sz * Math.min(1, (e - L.u) * 5);
    ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(-Math.PI / 2 + L.side * 0.9);
    ctx.beginPath(); ctx.ellipse(s, 0, s, s * .38, 0, 0, 6.2832); ctx.fill(); ctx.restore();
  }
  const h = stemPoint(p, e); p.hxc = h[0]; p.hyc = h[1];
  const b = Math.max(0, (p.g - .6) / .4);
  if (b > 0) {
    const d = p.size * p.sz * back(Math.min(1, b));
    ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(p.rot + Math.sin(t * .9 + p.ph) * .12);
    ctx.drawImage(SPR[p.type][p.v], -d / 2, -d / 2, d, d); ctx.restore();
  }
}

/* ---------- Sparkles, butterflies ---------- */
function addSpark(x, y) {
  if (sparks.length > 300) return;
  sparks.push({ x, y, vx: (Math.random() - .5) * 40, vy: -20 - Math.random() * 40, age: 0, life: .9 + Math.random() * .8, r: 4 + Math.random() * 5 });
}
function newFly(p) {
  return { x: p.hxc, y: p.hyc, vx: 0, vy: 0, ang: -1.57, ph: Math.random() * 6.28, s: 9 + Math.random() * 5,
           h: [205, 215, 28, 320, 265][Math.floor(Math.random() * 5)], tgt: p, rt: 3 + Math.random() * 4 };
}
function updateFlies(dt) {
  for (const b of flies) {
    b.rt -= dt;
    if (b.rt <= 0 || b.tgt.dying) {
      const c = plants.filter(q => q.bloomed && !q.dying);
      if (c.length) b.tgt = c[Math.floor(Math.random() * c.length)];
      b.rt = 3 + Math.random() * 4;
    }
    const tx = b.tgt.hxc + Math.cos(t * 2 + b.ph) * 20, ty = b.tgt.hyc - 14 + Math.sin(t * 3 + b.ph) * 10;
    b.vx += ((tx - b.x) * 3 - b.vx * 2.2) * dt; b.vy += ((ty - b.y) * 3 - b.vy * 2.2) * dt;
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (Math.hypot(b.vx, b.vy) > 10) b.ang = Math.atan2(b.vy, b.vx);
  }
}
function drawFly(b) {
  const f = 0.25 + 0.75 * Math.abs(Math.sin(t * 13 + b.ph)), s = b.s;
  ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.ang + Math.PI / 2); ctx.globalAlpha = 1;
  for (const side of [-1, 1]) {
    ctx.save(); ctx.scale(side * f, 1);
    const g = ctx.createRadialGradient(s * .3, 0, 1, s * .5, 0, s * 1.1); g.addColorStop(0, hsl(b.h, 90, 78)); g.addColorStop(1, hsl(b.h, 85, 48));
    ctx.fillStyle = g; ctx.strokeStyle = "rgba(10,10,40,.6)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(s * .7, -s * .3, s * .8, s * .55, -.5, 0, 6.2832); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(s * .5, s * .5, s * .5, s * .38, .5, 0, 6.2832); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = "#1c1c2e"; ctx.beginPath(); ctx.ellipse(0, 0, s * .09, s * .55, 0, 0, 6.2832); ctx.fill(); ctx.restore();
}
function drawStar(x, y, r, a) {
  ctx.globalAlpha = a; ctx.fillStyle = "#fff6c7"; ctx.beginPath();
  for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * .28 : r, ang = i * Math.PI / 4; ctx.lineTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr); }
  ctx.closePath(); ctx.fill();
}

/* ---------- Sound ---------- */
let ac = null, recDest = null, soundOn = true, lastChime = 0;
const NOTES = [523.25, 587.33, 659.25, 783.99, 880];
function chime() {
  const now = performance.now();
  if (!ac || !soundOn || now - lastChime < 140) return;
  lastChime = now;
  const o = ac.createOscillator(), g = ac.createGain(), tt = ac.currentTime;
  o.type = "sine"; o.frequency.value = NOTES[Math.floor(Math.random() * 5)] * (Math.random() < .3 ? 2 : 1);
  g.gain.setValueAtTime(.0001, tt); g.gain.exponentialRampToValueAtTime(.06, tt + .02); g.gain.exponentialRampToValueAtTime(.0001, tt + 1.2);
  o.connect(g); g.connect(ac.destination); if (recDest) g.connect(recDest); o.start(tt); o.stop(tt + 1.3);
}

/* ---------- Fingertip tracking ---------- */
let landmarker = null, lastVT = -1, downSince = null, clearing = false, clearAcc = 0, clearStart = 0, clearProg = 0, clearPos = { x: 0, y: 0 };
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function toScreen(p) {                                  // mirrored, matches object-fit: cover
  const vw = video.videoWidth || 1280, vh = video.videoHeight || 960, s = Math.max(W / vw, H / vh), dw = vw * s, dh = vh * s;
  return { x: W - (p.x * dw + (W - dw) / 2), y: p.y * dh + (H - dh) / 2 };
}
function vec(lm, i) { const vw = video.videoWidth || 1280, vh = video.videoHeight || 960; return [lm[i].x * vw, lm[i].y * vh, lm[i].z * vw]; }
function cosAt(lm, a, b, c) {                           // cosine of the joint angle at b (-1 = straight, +1 = folded)
  const A = vec(lm, a), B = vec(lm, b), C = vec(lm, c);
  const u = [A[0] - B[0], A[1] - B[1], A[2] - B[2]], v = [C[0] - B[0], C[1] - B[1], C[2] - B[2]];
  return (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / ((Math.hypot(...u) * Math.hypot(...v)) || 1);
}
function palmSize(lm) { const a = vec(lm, 0), b = vec(lm, 9); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) || 1; }
function extended(lm, fi) {
  if (fi === 0) {
    const a = vec(lm, 4), b = vec(lm, 5);
    return cosAt(lm, 2, 3, 4) < -0.75 && Math.hypot(a[0] - b[0], a[1] - b[1]) > palmSize(lm) * 0.6;
  }
  const mcp = [0, 5, 9, 13, 17][fi], pip = [0, 6, 10, 14, 18][fi], tip = [0, 8, 12, 16, 20][fi];
  return cosAt(lm, mcp, pip, tip) < -0.7;               // finger is nearly straight
}
function crossed(lm) {                                  // index + middle crossed, ring + pinky curled
  if (!extended(lm, 1) || !extended(lm, 2) || extended(lm, 3) || extended(lm, 4)) return false;
  const a = vec(lm, 8), b = vec(lm, 12), c = vec(lm, 5), d = vec(lm, 9);
  return Math.sign(a[0] - b[0]) !== Math.sign(c[0] - d[0]) && Math.hypot(a[0] - b[0], a[1] - b[1]) < palmSize(lm) * 0.4;
}
function liveCount() { let n = 0; for (const p of plants) if (!p.dying) n++; return n; }
function track(now) {
  if (!landmarker || video.readyState < 2 || video.currentTime === lastVT) return;
  lastVT = video.currentTime;
  const hands = landmarker.detectForVideo(video, now).landmarks;
  tips.length = 0; let planted = 0, down = null;
  hands.forEach((lm, hi) => {
    if (crossed(lm)) { down = toScreen(lm[8]); for (let fi = 0; fi < 5; fi++) delete last[hi + "-" + fi]; return; }
    [4, 8, 12, 16, 20].forEach((li, fi) => {
      const key = hi + "-" + fi;
      if (!extended(lm, fi)) { delete last[key]; return; }
      const s = toScreen(lm[li]); tips.push({ x: s.x, y: s.y, fi });
      const l = last[key];
      if ((!l || Math.hypot(s.x - l.x, s.y - l.y) > 34) && planted < 6) { plant(fi, s); last[key] = s; planted++; }
    });
  });
  if (down) {                                           // hold crossed fingers: clears slowly
    if (downSince === null) downSince = now;
    clearPos = down;
    if (!clearing && now - downSince > 300) { clearing = true; clearStart = liveCount(); clearAcc = 0; }
  } else { downSince = null; clearing = false; clearProg = 0; }
}

/* ---------- Controls: photo + record ---------- */
function drawComposite(x, w, h) {
  const vw = video.videoWidth || 1280, vh = video.videoHeight || 960, sc = Math.max(w / vw, h / vh), dw = vw * sc, dh = vh * sc;
  x.save(); x.translate(w, 0); x.scale(-1, 1); x.filter = "brightness(.7) saturate(.9)";
  x.drawImage(video, (w - dw) / 2, (h - dh) / 2, dw, dh); x.restore(); x.filter = "none";
  x.drawImage(canvas, 0, 0, w, h);
}
function download(url, name) { const a = document.createElement("a"); a.download = name; a.href = url; a.click(); }
const soundBtn = document.getElementById("sound"), recBtn = document.getElementById("rec");
soundBtn.onclick = () => { soundOn = !soundOn; soundBtn.setAttribute("aria-pressed", soundOn); soundBtn.textContent = soundOn ? "Sound on" : "Sound off"; };
document.getElementById("clear").onclick = () => { plants.length = 0; flies.length = 0; sparks.length = 0; capDone = false; capT = -1; };
document.getElementById("photo").onclick = () => {
  const c = Object.assign(document.createElement("canvas"), { width: 1280, height: 960 });
  drawComposite(c.getContext("2d"), 1280, 960); download(c.toDataURL("image/png"), "my-fingertip-garden.png");
};
const recCanvas = Object.assign(document.createElement("canvas"), { width: 1280, height: 960 }), recCtx = recCanvas.getContext("2d");
let recorder = null, chunks = [];
recBtn.onclick = () => {
  if (recorder) { recorder.stop(); return; }
  const stream = recCanvas.captureStream(30);
  if (recDest) recDest.stream.getAudioTracks().forEach(tr => stream.addTrack(tr));
  const mime = ["video/mp4;codecs=avc1", "video/webm;codecs=vp9,opus", "video/webm"].find(m => MediaRecorder.isTypeSupported(m));
  recorder = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 6e6 } : {});
  chunks = [];
  recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
  recorder.onstop = () => {
    const type = recorder.mimeType, ext = type.includes("mp4") ? "mp4" : "webm";
    download(URL.createObjectURL(new Blob(chunks, { type })), "fingertip-garden." + ext);
    recorder = null; recBtn.textContent = "Record"; recBtn.setAttribute("aria-pressed", "false");
  };
  recorder.start(); recBtn.textContent = "Stop and save"; recBtn.setAttribute("aria-pressed", "true");
};

/* ---------- Main loop ---------- */
let lastT = 0;
function loop(ms) {
  requestAnimationFrame(loop);
  const dt = Math.min(.05, (ms - lastT) / 1000); lastT = ms; t = ms / 1000;
  track(ms);
  for (let i = plants.length - 1; i >= 0; i--) {
    const p = plants[i];
    if (p.dying) p.fade -= dt * 1.5; else p.g = Math.min(1, p.g + dt / 1.2);
    if (p.fade <= 0) { plants.splice(i, 1); continue; }
    if (!p.bloomed && p.g >= .95) {
      p.bloomed = true; chime();
      for (let k = 0; k < 6; k++) addSpark(p.hxc, p.hyc);
      if (flies.length < 10 && Math.random() < .3) flies.push(newFly(p));
    }
  }
  if (plants.length) { const p = plants[Math.floor(Math.random() * plants.length)]; if (p.bloomed && Math.random() < .25) addSpark(p.hxc, p.hyc); }
  if (clearing) {
    clearAcc += dt * 8;                                 // about 8 plants removed per second
    while (clearAcc >= 1) {
      clearAcc -= 1; let o = null;
      for (const p of plants) if (!p.dying && (!o || p.id < o.id)) o = p;
      if (o) o.dying = true;
    }
    const left = liveCount();
    clearProg = clearStart ? Math.min(1, Math.max(0.02, 1 - left / clearStart)) : 0.02;
    if (clearStart) flies.length = Math.min(flies.length, Math.ceil(10 * left / clearStart));
  }
  updateFlies(dt);
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i]; s.age += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy -= 10 * dt;
    if (s.age > s.life) sparks.splice(i, 1);
  }
  if (!capDone && plants.length >= 20 && capT < 0) capT = 0;
  if (capT >= 0) { capT += dt; if (capT > 7.2) { capT = -1; capDone = true; } }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
  for (const p of plants) drawPlant(p);
  ctx.globalAlpha = 1; flies.forEach(drawFly);
  ctx.globalCompositeOperation = "lighter";
  for (const s of sparks) drawStar(s.x, s.y, s.r, Math.max(0, 1 - s.age / s.life));
  for (const tp of tips) {
    const r = 20 + Math.sin(t * 6) * 3, g = ctx.createRadialGradient(tp.x, tp.y, 0, tp.x, tp.y, r);
    g.addColorStop(0, FINGER_COL[tp.fi]); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = .75; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(tp.x, tp.y, r, 0, 6.2832); ctx.fill();
  }
  ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
  if (clearProg > 0) {
    ctx.lineWidth = 5; ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.beginPath(); ctx.arc(clearPos.x, clearPos.y - 44, 28, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = "#ff6b81"; ctx.beginPath(); ctx.arc(clearPos.x, clearPos.y - 44, 28, -Math.PI / 2, -Math.PI / 2 + clearProg * 6.2832); ctx.stroke();
    ctx.font = "600 14px Trebuchet MS, sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.fillText("Clearing...", clearPos.x, clearPos.y - 88);
  }
  if (capT >= 0) {
    const a = capT < 1.2 ? capT / 1.2 : capT > 6 ? Math.max(0, (7.2 - capT) / 1.2) : 1;
    ctx.globalAlpha = a; ctx.font = `italic ${Math.round(W * .032)}px Georgia, serif`; ctx.textAlign = "center";
    ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 8; ctx.fillStyle = "#fff"; ctx.fillText(CAPTION, W / 2, H * .14);
    ctx.shadowBlur = 0; ctx.globalAlpha = 1;
  }
  if (recorder) drawComposite(recCtx, 1280, 960);
}

/* ---------- Start ---------- */
async function start() {
  msg.textContent = "Loading hand tracking...";
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)(); recDest = ac.createMediaStreamDestination();
    const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 960 } });
    video.srcObject = stream; await video.play();
    const fileset = await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm");
    landmarker = await HandLandmarker.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task", delegate: "GPU" },
      runningMode: "VIDEO", numHands: 2
    });
    document.getElementById("start").remove();
    requestAnimationFrame(loop);
  } catch (e) {
    msg.textContent = "Could not start: " + e.message + ". Run this page from localhost and allow camera access.";
  }
}
document.getElementById("go").addEventListener("click", start);
