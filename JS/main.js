/* =========================================================
   Portfolio Marko De Cespedes — script commun
   1. Bouton de traduction FR / EN (mémorisé entre les pages)
   2. Animation « réseau » en fond du hero (page d'accueil)
   ========================================================= */

/* ---------- 1. Traduction FR / EN ---------- */
(function () {
  const root = document.documentElement;

  function getSavedLang() {
    try { return localStorage.getItem("lang"); } catch (e) { return null; }
  }
  function saveLang(lang) {
    try { localStorage.setItem("lang", lang); } catch (e) { /* stockage indisponible */ }
  }

  function applyLang(lang) {
    root.setAttribute("data-lang", lang);
    root.setAttribute("lang", lang);

    // Titre de l'onglet
    const title = root.getAttribute("data-title-" + lang);
    if (title) document.title = title;

    // Bouton : affiche la langue vers laquelle on bascule
    document.querySelectorAll(".lang-toggle").forEach(function (btn) {
      const label = btn.querySelector(".lang-label");
      if (label) label.textContent = lang === "fr" ? "English" : "Français";
      btn.setAttribute("aria-label", lang === "fr" ? "Translate to English" : "Traduire en français");
    });
  }

  // Appliqué tout de suite pour éviter un clignotement
  applyLang(getSavedLang() === "en" ? "en" : "fr");

  document.addEventListener("DOMContentLoaded", function () {
    applyLang(root.getAttribute("data-lang"));
    document.querySelectorAll(".lang-toggle").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const next = root.getAttribute("data-lang") === "fr" ? "en" : "fr";
        saveLang(next);
        applyLang(next);
      });
    });
  });
})();

/* ---------- 2. Animation réseau (hero de l'accueil) ---------- */
document.addEventListener("DOMContentLoaded", function () {
  const canvas = document.getElementById("network");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const LINK_DIST = 150;
  let nodes = [];
  let packets = [];
  let width, height, dpr;

  function resize() {
    dpr = window.devicePixelRatio || 1;
    width = canvas.offsetWidth;
    height = canvas.offsetHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.round((width * height) / 14000);
    nodes = [];
    for (let i = 0; i < count; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        r: Math.random() < 0.12 ? 3 : 1.6
      });
    }
    packets = [];
  }

  function neighbours(a) {
    const list = [];
    for (const b of nodes) {
      if (a === b) continue;
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < LINK_DIST) list.push(b);
    }
    return list;
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    // Liens entre nœuds proches
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LINK_DIST) {
          ctx.strokeStyle = "rgba(127,178,229," + (0.22 * (1 - d / LINK_DIST)) + ")";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    // Nœuds
    for (const n of nodes) {
      ctx.fillStyle = n.r > 2 ? "rgba(232,237,244,.7)" : "rgba(127,178,229,.55)";
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Paquets qui circulent (ambre)
    for (const p of packets) {
      const x = p.from.x + (p.to.x - p.from.x) * p.t;
      const y = p.from.y + (p.to.y - p.from.y) * p.t;
      ctx.fillStyle = "rgba(242,179,61," + (1 - Math.abs(p.t - 0.5)) + ")";
      ctx.beginPath();
      ctx.arc(x, y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function step() {
    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > width) n.vx *= -1;
      if (n.y < 0 || n.y > height) n.vy *= -1;
    }

    if (packets.length < 6 && Math.random() < 0.05 && nodes.length) {
      const from = nodes[Math.floor(Math.random() * nodes.length)];
      const near = neighbours(from);
      if (near.length) packets.push({ from: from, to: near[Math.floor(Math.random() * near.length)], t: 0 });
    }
    packets = packets.filter(function (p) {
      p.t += 0.012;
      return p.t < 1;
    });

    draw();
    requestAnimationFrame(step);
  }

  resize();
  window.addEventListener("resize", resize);

  if (reduceMotion) draw();
  else requestAnimationFrame(step);
});
