// ============================================================================
//  VERRASSING. Wil je er zelf achter komen, op 19 januari of 23 juni? Lees dan niet verder.
// ============================================================================

// Ballonnen om te prikken en snippers papier, over de hele pagina heen.

import { maakVel, meng } from "../dorp/papier.js?v=2";

const RUSTIG = matchMedia("(prefers-reduced-motion: reduce)").matches;

function ballonVel(kleur) {
  return maakVel(56, 78, (p, c) => {
    c.translate(28, -44);
    p.veel(meng(kleur, "#1c1a30", 0.2), [[-4, 34], [4, 34], [0, 27]], { diep: 0.4 });
    p.vorm(kleur, (q) => {
      q.moveTo(0, 30);
      q.bezierCurveTo(-18, 18, -24, 4, -24, -7);
      q.bezierCurveTo(-24, -40, 24, -40, 24, -7);
      q.bezierCurveTo(24, 4, 18, 18, 0, 30);
    }, { diep: 1.1 });
    c.fillStyle = "rgba(255,255,255,0.42)";
    c.beginPath();
    c.ellipse(-10, -16, 4, 8.5, 0.5, 0, 7);
    c.fill();
  }, { res: 2, onder: 4 });
}

export function maakLucht(kleuren, { bijPrik } = {}) {
  const doek = document.createElement("canvas");
  doek.id = "feest-lucht";
  doek.setAttribute("aria-hidden", "true");
  document.body.append(doek);
  const c = doek.getContext("2d");
  const vellen = kleuren.map(ballonVel);
  let [W, H, D] = [0, 0, 1];
  let ballonnen = [];
  let snippers = [];
  let volgende = 1.2;
  let vorige = 0;
  let loopt = 0;
  let slikKlik = false;

  function maat() {
    D = Math.min(2, devicePixelRatio || 1);
    [W, H] = [innerWidth, innerHeight];
    doek.width = W * D;
    doek.height = H * D;
  }
  maat();
  addEventListener("resize", maat);

  function ballon(x = Math.random() * W, y = H + 90, snel = 0) {
    ballonnen.push({ x, y, v: 26 + Math.random() * 26 + snel, fase: Math.random() * 7, vel: vellen[Math.floor(Math.random() * vellen.length)], groot: 0.72 + Math.random() * 0.4, s: Math.floor(Math.random() * kleuren.length) });
    start();
  }

  function snipper(x, y, aantal = 40, kracht = 320, omhoog = 0.5, { kleuren: eigen = kleuren, rond = false } = {}) {
    if (RUSTIG) aantal = Math.min(aantal, 14);
    for (let i = 0; i < aantal; i++) {
      const h = Math.random() * Math.PI * 2;
      const v = kracht * (0.25 + Math.random() * 0.75);
      snippers.push({ x, y, vx: Math.cos(h) * v, vy: Math.sin(h) * v - kracht * omhoog, d: Math.random() * 7, vd: (Math.random() - 0.5) * 12, b: 4 + Math.random() * 6, l: 6 + Math.random() * 8, kleur: eigen[i % eigen.length], leeft: 2.6 + Math.random() * 1.8, rond: rond || i % 5 === 0 });
    }
    if (snippers.length > 700) snippers.splice(0, snippers.length - 700);
    start();
  }

  function prik(b) {
    ballonnen = ballonnen.filter((q) => q !== b);
    snipper(b.x, b.y - 40 * b.groot, 26, 230, 0.2);
    bijPrik?.();
  }

  function teken(nu) {
    loopt = 0;
    const dt = Math.min(0.05, (nu - (vorige || nu)) / 1000);
    vorige = nu;
    c.setTransform(D, 0, 0, D, 0, 0);
    c.clearRect(0, 0, W, H);
    if (!RUSTIG && !api.stil) {
      volgende -= dt;
      if (volgende < 0 && ballonnen.length < 5) {
        volgende = 3.5 + Math.random() * 5;
        ballon();
      }
    }
    for (const b of ballonnen) {
      b.fase += dt;
      b.y -= b.v * dt;
      b.x += Math.sin(b.fase * 0.9) * 10 * dt;
      c.save();
      c.translate(b.x, b.y);
      c.rotate(Math.sin(b.fase * 0.9) * 0.07);
      c.scale(b.groot, b.groot);
      c.strokeStyle = "rgba(120,110,110,0.7)";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(0, -10);
      c.bezierCurveTo(6, 14, -8, 30, Math.sin(b.fase * 1.4) * 5, 54);
      c.stroke();
      c.drawImage(b.vel.basis, -28 - 9, -78 - 9, b.vel.basis.width / 2, b.vel.basis.height / 2);
      c.restore();
    }
    ballonnen = ballonnen.filter((b) => b.y > -80);
    for (const s of snippers) {
      s.leeft -= dt;
      s.vy += 420 * dt;
      s.vx *= 1 - 1.6 * dt;
      s.vy *= 1 - (s.vy > 0 ? 3.1 : 0.9) * dt;
      s.x += s.vx * dt + Math.sin(s.d) * 22 * dt;
      s.y += s.vy * dt;
      s.d += s.vd * dt;
      c.save();
      c.globalAlpha = Math.min(1, s.leeft * 1.6);
      c.translate(s.x, s.y);
      c.rotate(s.d);
      c.scale(1, Math.cos(s.d * 1.7) * 0.8 + 0.2);
      c.fillStyle = s.kleur;
      if (s.rond) {
        c.beginPath();
        c.arc(0, 0, s.b * 0.55, 0, 7);
        c.fill();
      } else c.fillRect(-s.b / 2, -s.l / 2, s.b, s.l);
      c.restore();
    }
    snippers = snippers.filter((s) => s.leeft > 0 && s.y < H + 30);
    if (ballonnen.length || snippers.length || (!RUSTIG && !api.stil)) start();
    else vorige = 0;
  }
  function start() {
    if (!loopt && !document.hidden) loopt = requestAnimationFrame(teken);
  }
  document.addEventListener("visibilitychange", () => {
    vorige = 0;
    start();
  });

  // Prikken gaat voor op wat eronder zit
  window.addEventListener("pointerdown", (e) => {
    slikKlik = false;
    if (api.stil) return;
    const b = [...ballonnen].reverse().find((q) => Math.hypot(e.clientX - q.x, (e.clientY - (q.y - 50 * q.groot)) * 0.85) < 27 * q.groot);
    if (!b) return;
    e.stopPropagation();
    e.preventDefault();
    slikKlik = true;
    prik(b);
  }, true);
  window.addEventListener("click", (e) => {
    if (!slikKlik) return;
    slikKlik = false;
    e.stopPropagation();
    e.preventDefault();
  }, true);

  const api = {
    doek,
    stil: false,
    snipper,
    ballon,
    /** Alles tegelijk: voor de grote momenten. */
    feest() {
      const n = RUSTIG ? 0 : Math.min(16, Math.round(W / 30));
      for (let i = 0; i < n; i++) ballon((i + 0.5 + Math.random() * 0.6) * (W / n), H + 60 + Math.random() * 380, 70 + Math.random() * 70);
      for (const x of [0.12, 0.5, 0.88]) snipper(W * x, H * 0.55, 70, 620, 0.7);
    },
    wis() {
      ballonnen = [];
      snippers = [];
    },
  };
  start();
  return api;
}
