(() => {
  "use strict";

  // =====================================================
  //  RÉGLAGES PRINCIPAUX  (à modifier ici)
  // =====================================================

  // Nombre maximum de popups présentes en même temps à l'écran
  const MAX_POPUPS = 15;

  // Délai (en millisecondes) entre deux apparitions de popups.
  // Petit = elles apparaissent vite à la suite, grand = elles apparaissent lentement.
  const SPAWN_INTERVAL = 600;

  // Dégâts infligés par un clic de souris sur une popup
  const DAMAGE = 0;

  // Dégâts infligés par la balle quand elle touche une popup
  const BALL_DAMAGE = 1;

  // Nombre de petites balles (attirées par la balle joueur) qui naissent
  // des éclats de verre à la destruction de CHAQUE popup
  const BALLS_PER_POPUP = 25;

  // Nombre de popups à détruire au niveau 1
  const POPUPS_PER_LEVEL = 20;
  // À chaque niveau, cet objectif est multiplié par 1,5 (20, 30, 45)
  const GOAL_FACTOR = 1.5;

  // Nombre total de niveaux
  const MAX_LEVEL = 3;

  // À chaque nouveau niveau la balle va plus vite (les dégâts ne changent pas)
  const LEVEL_SPEED_FACTOR = 1.3;    // +30 % de vitesse par niveau

  // Image de fond de chaque niveau (dans l'ordre)
  const BACKGROUNDS = ["fond1.png", "fond2.png", "fond3.png"];

  // Nombre de clics (n'importe où) pour briser la vitre et entrer dans un niveau
  const START_CLICKS = 5;

  // Rayon de la balle joueur (px)
  const PLAYER_RADIUS = 10;

  // =====================================================
  //  POINTS DE VIE PAR TYPE DE POPUP  (à modifier ici)
  //  Chaque type de popup a une vie fixe, jamais aléatoire.
  // =====================================================
  const HP_BY_TYPE = {
    erreur:       5,
    maj:          4,
    batterie:     4,
    stockage:     3,
    notification: 3,
    offre:        3,
    rappel:       2,
    sondage:      2,
    cookies:      2,
    newsletter:   1,
    bienvenue:    1,
    astuce:       1
  };

  // Couleur de la popup selon sa vie (1 PV = vert ... 5 PV = rouge)
  const COLOR_BY_HP = ["#008080", "#000080", "#808000", "#b85c00", "#800000"];  // teintes rétro
  const colorFor = hp => COLOR_BY_HP[Math.min(hp, COLOR_BY_HP.length) - 1];

  // Taille selon la solidité : 1 PV = 88 % de la taille de base, 5 PV = 120 %
  const sizeFactor = hp => 0.88 + 0.08 * (Math.min(Math.max(hp, 1), 5) - 1);

  const MIN_HP = 1, MAX_HP = 9;
  const POPUP_H = 124;          // hauteur de base d'une popup (px), multipliée par sizeFactor
  const POPUP_GAP = 1.5 * (PLAYER_RADIUS * 2); // espace minimal entre deux popups : 1,5 diamètre de balle
  const BOTTOM_MARGIN = 110;    // zone libre en bas de l'écran pour la barre du joueur (px)
  const clamp = (v, a, b) => Math.max(a, Math.min(b, Math.round(v) || a));
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const rand = (a, b) => a + Math.random() * (b - a);

  // =====================================================
  //  Types de popups : id (clé de HP_BY_TYPE), titre, texte, bouton
  // =====================================================
  const POPUPS = [
    { id: "erreur",       title: "Erreur 404",   text: "Cette popup n'existe pas.",          btn: "Fermer" },
    { id: "maj",          title: "Mise à jour",  text: "Une nouvelle version est prête.",    btn: "Installer" },
    { id: "batterie",     title: "Batterie",     text: "Il reste 3 % de batterie.",          btn: "OK" },
    { id: "stockage",     title: "Stockage",     text: "Votre espace est presque plein.",    btn: "Libérer" },
    { id: "notification", title: "Notification", text: "Autoriser les notifications ?",      btn: "Autoriser" },
    { id: "offre",        title: "Offre",        text: "-10 % sur votre première visite",    btn: "Profiter" },
    { id: "rappel",       title: "Rappel",       text: "Vous avez un rendez-vous.",          btn: "Voir" },
    { id: "sondage",      title: "Sondage",      text: "Notez votre expérience.",            btn: "Répondre" },
    { id: "cookies",      title: "Cookies",      text: "Accepter tous les cookies ?",        btn: "Accepter" },
    { id: "newsletter",   title: "Newsletter",   text: "Recevez nos actualités !",           btn: "S'abonner" },
    { id: "bienvenue",    title: "Bienvenue",    text: "Voulez-vous faire la visite ?",      btn: "Commencer" },
    { id: "astuce",       title: "Astuce",       text: "Saviez-vous qu'on peut cliquer ?",   btn: "Ah bon ?" }
  ];

  // Vie d'un type de popup (toujours la même valeur)
  const hpOf = type => clamp(HP_BY_TYPE[type.id], MIN_HP, MAX_HP);

  // ---------- Éléments ----------
  const $ = id => document.getElementById(id);
  const board = $("board");

  // ---------- État ----------
  const active = new Set();   // popups actuellement à l'écran (lu aussi par la balle)
  let destroyed = 0;          // popups détruites dans le niveau en cours
  let level = 1;
  let paused = true;          // vrai sur les écrans et pendant la casse de la fenêtre

  const speedMultiplier = () => Math.pow(LEVEL_SPEED_FACTOR, level - 1);
  const goal = () => Math.round(POPUPS_PER_LEVEL * Math.pow(GOAL_FACTOR, level - 1));

  const backgroundImages = BACKGROUNDS.map(src => {
    const img = new Image();
    img.src = src;
    return img;
  });

  function setBackground(n) {
    document.body.style.background = `#fff url("${BACKGROUNDS[n - 1]}") top center / cover no-repeat`;
  }

  // ---------- Son ----------
  let ctx = null;
  function beep(freq, dur = .08, type = "square", vol = .05) {
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(vol, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + dur);
      o.connect(g); g.connect(ctx.destination);
      o.start(); o.stop(ctx.currentTime + dur);
    } catch (e) {}
  }

  // ---------- SVG (calque de fissures) ----------
  const SVG_NS = "http://www.w3.org/2000/svg";
  function svgEl(name, attrs) {
    const n = document.createElementNS(SVG_NS, name);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }

  // ---------- Création d'une popup ----------
  function makePopup(type, x, y, w, h) {
    const maxHp = hpOf(type);
    const el = document.createElement("div");
    el.className = "popup";
    el.style.setProperty("--c", colorFor(maxHp));
    el.style.left = x + "px";
    el.style.top = y + "px";
    el.style.width = w + "px";
    el.style.height = h + "px";
    el._hp = maxHp;
    el._maxHp = maxHp;
    // rectangle de la popup (coordonnées écran), utilisé pour les collisions
    el._x = x; el._y = y; el._w = w; el._h = h;
    el.innerHTML =
      `<div class="bar"><span class="title">${type.title}</span><span class="x">✕</span></div>` +
      `<div class="body"><div>${type.text}</div><div class="btn">${type.btn}</div></div>`;

    // Calque "vitre" : les fissures s'y accumulent à chaque coup
    const svg = svgEl("svg", { viewBox: `0 0 ${w} ${h}`, preserveAspectRatio: "none" });
    svg.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:5;";
    const frost = svgEl("rect", { x: 0, y: 0, width: w, height: h, fill: "#fff", opacity: 0 });
    svg.appendChild(frost);
    el.appendChild(svg);
    el._svg = svg;
    el._frost = frost;

    el.addEventListener("pointerdown", e => {
      e.preventDefault();
      damage(el, e.clientX - el._x, e.clientY - el._y, DAMAGE);
    });
    return el;
  }

  // ---------- Apparition aléatoire ----------
  function spawnPopup() {
    if (paused || active.size >= MAX_POPUPS) return;

    const type = pick(POPUPS);
    const f = sizeFactor(hpOf(type));          // plus solide = un peu plus grande
    const baseW = window.innerWidth < 600 ? 130 : 160;
    const w = Math.round(baseW * f);
    const h = Math.round(POPUP_H * f);

    const minX = 8, maxX = window.innerWidth - w - 8;
    const minY = 8;
    const maxY = window.innerHeight - h - BOTTOM_MARGIN;
    if (maxX < minX || maxY < minY) return;

    // On cherche un emplacement libre (sans chevaucher une autre popup)
    for (let tries = 0; tries < 40; tries++) {
      const x = minX + Math.random() * (maxX - minX);
      const y = minY + Math.random() * (maxY - minY);
      let free = true;
      for (const o of active) {
        if (x < o._x + o._w + POPUP_GAP && x + w + POPUP_GAP > o._x &&
            y < o._y + o._h + POPUP_GAP && y + h + POPUP_GAP > o._y) {
          free = false; break;
        }
      }
      if (!free) continue;

      const el = makePopup(type, x, y, w, h);
      board.appendChild(el);
      active.add(el);
      beep(300 + Math.random() * 300, .05, "triangle", .03);
      return;
    }
  }

  // ---------- Dégâts (clic ou balle) ----------
  // x, y : position du coup à l'intérieur de la popup (point d'impact de la fissure)
  function damage(el, x, y, amount) {
    if (paused || el.classList.contains("break")) return;

    el._hp = Math.max(0, el._hp - amount);

    if (el._hp > 0) {
      // la vitre se fissure un peu plus à chaque coup
      addCracks(el, x, y);
      el.classList.remove("shake");
      void el.offsetWidth;
      el.classList.add("shake");
      spawnShards(el._x + x, el._y + y, 4, 55, 9, el);
      beep(210, .09, "sawtooth", .05);
      beep(1300 + Math.random() * 500, .06, "triangle", .035); // petit "tic" de verre
      return;
    }

    // destruction complète : la vitre explose en éclats
    el.classList.add("break");
    active.delete(el);
    destroyed++;
    beep(520, .13, "square", .06);
    beep(900, .18, "triangle", .05);
    // la popup disparaît d'un coup et les éclats prennent sa place à la même image
    shatter(el);
    el.remove();

    if (destroyed >= goal()) endLevel();
  }

  // ---------- Niveaux et game over ----------
  function showScreen(title, text, button, onClick) {
    $("screenTitle").textContent = title;
    $("screenText").textContent = text;
    const btn = $("screenBtn");
    btn.textContent = button;
    btn.onclick = onClick;
    $("screen").hidden = false;
  }

  // remet tout à zéro pour le niveau demandé
  function startLevel(n) {
    level = n;
    destroyed = 0;
    setBackground(n);
    for (const el of active) el.remove();
    active.clear();
    for (const p of document.querySelectorAll(".shard")) {
      p.getAnimations().forEach(a => a.cancel()); // aucune petite balle ne naîtra de l'ancien niveau
      p.remove();
    }
    window.BallGame.reset();
    $("screen").hidden = true;
    paused = false;
    spawnPopup();
  }

  function endLevel() {
    paused = true;
    // petit délai pour voir exploser la dernière popup
    setTimeout(() => breakWindow(() => {
      if (level >= MAX_LEVEL) {
        showScreen("Victoire !", `Tu as terminé les ${MAX_LEVEL} niveaux.`, "Rejouer", showStart);
        return;
      }
      showGate(level + 1);
    }), 600);
  }

  function gameOver() {
    if (paused) return;
    paused = true;
    setTimeout(() => breakWindow(() => {
      showScreen("Game Over",
        `Niveau ${level} · ${destroyed} popups détruites`,
        "Rejouer", showStart);
    }), 600);
  }

  // ---------- La fenêtre entière se casse ----------
  // On redessine le jeu dans une image, on la découpe en morceaux triangulaires,
  // on la fissure puis les morceaux tombent et laissent voir l'écran suivant.
  function breakWindow(showNext) {
    const W = window.innerWidth, H = window.innerHeight;

    // 1. image du jeu tel qu'il est
    const snap = document.createElement("canvas");
    snap.width = W; snap.height = H;
    const s = snap.getContext("2d");
    s.fillStyle = "#fff";
    s.fillRect(0, 0, W, H);
    const bg = backgroundImages[level - 1];
    if (bg.complete && bg.naturalWidth) {
      // même cadrage que le CSS : « cover », centré en haut
      const k = Math.max(W / bg.naturalWidth, H / bg.naturalHeight);
      s.drawImage(bg, (W - bg.naturalWidth * k) / 2, 0, bg.naturalWidth * k, bg.naturalHeight * k);
    }
    s.drawImage($("gameCanvas"), 0, 0);
    for (const el of active) {
      s.fillStyle = "#c0c0c0";
      s.fillRect(el._x, el._y, el._w, el._h);
      s.fillStyle = el.style.getPropertyValue("--c");
      s.fillRect(el._x + 3, el._y + 3, el._w - 6, 22);
    }

    // 2. découpage en triangles irréguliers
    const cols = Math.max(4, Math.round(W / 130)), rows = Math.max(4, Math.round(H / 130));
    const pts = [];
    for (let r = 0; r <= rows; r++) {
      pts.push([]);
      for (let c = 0; c <= cols; c++) {
        const jx = c > 0 && c < cols ? rand(-.35, .35) * W / cols : 0;
        const jy = r > 0 && r < rows ? rand(-.35, .35) * H / rows : 0;
        pts[r].push([c * W / cols + jx, r * H / rows + jy]);
      }
    }
    const pieces = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const a = pts[r][c], b = pts[r][c + 1], d = pts[r + 1][c], e = pts[r + 1][c + 1];
        for (const tri of [[a, b, e], [a, e, d]]) {
          const x = (tri[0][0] + tri[1][0] + tri[2][0]) / 3;
          const y = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
          pieces.push({ tri, x, y, delay: rand(0, 350), vx: (x - W / 2) * rand(.1, .5), spin: rand(-2.5, 2.5) });
        }
      }
    }

    const cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    cv.style.cssText = "position:fixed;inset:0;z-index:10000;";
    document.body.appendChild(cv);
    const g = cv.getContext("2d");

    beep(120, .5, "sawtooth", .09);
    beep(1500, .3, "triangle", .05);

    const CRACK = 500, FALL = 1100;
    let start = null, revealed = false;
    function frame(t) {
      if (start === null) start = t;
      const time = t - start;
      g.clearRect(0, 0, W, H);

      // l'écran suivant est placé dessous dès que les morceaux commencent à tomber
      if (time >= CRACK && !revealed) {
        revealed = true;
        showNext();
        beep(80, .6, "square", .08);
      }

      pieces.forEach((p, i) => {
        const k = Math.max(0, time - CRACK - p.delay) / 1000;
        g.save();
        g.translate(p.x + p.vx * k, p.y + 1.6 * H * k * k);
        g.rotate(p.spin * k);
        g.translate(-p.x, -p.y);
        g.beginPath();
        g.moveTo(...p.tri[0]);
        g.lineTo(...p.tri[1]);
        g.lineTo(...p.tri[2]);
        g.closePath();
        g.save();
        g.clip();
        g.drawImage(snap, 0, 0);
        g.restore();
        // les fissures apparaissent petit à petit
        if (i / pieces.length < time / (CRACK * .8) || k > 0) {
          g.strokeStyle = "rgba(255,255,255,.8)";
          g.lineWidth = 1.5;
          g.stroke();
        }
        g.restore();
      });

      if (time < CRACK + 350 + FALL) requestAnimationFrame(frame);
      else cv.remove();
    }
    requestAnimationFrame(frame);
  }

  // ---------- Fissures (effet vitre brisée) ----------
  function addCracks(el, x, y) {
    const ratio = 1 - el._hp / el._maxHp;            // 0 = intacte ... 1 = presque cassée
    const rays = 5 + Math.round(ratio * 4);
    const reach = Math.max(el._w, el._h) * (0.45 + ratio * 0.55);
    const base = Math.random() * Math.PI * 2;

    const lines = [];   // chaque rayon : liste de points
    for (let i = 0; i < rays; i++) {
      const a = base + i * (Math.PI * 2 / rays) + rand(-.3, .3);
      const len = reach * rand(.5, 1.1);
      const steps = 4 + Math.floor(Math.random() * 3);
      const pts = [[x, y]];
      for (let s = 1; s <= steps; s++) {
        const r = len * s / steps;
        pts.push([
          x + Math.cos(a) * r + rand(-4, 4),
          y + Math.sin(a) * r + rand(-4, 4)
        ]);
      }
      lines.push(pts);
    }

    let d = "";
    // rayons qui partent du point d'impact
    for (const pts of lines) {
      d += "M" + pts.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L");
    }
    // anneaux irréguliers entre les rayons (toile d'araignée)
    for (const k of [1, 2, 3]) {
      if (k > 1 && Math.random() < .35) continue;
      for (let i = 0; i < lines.length; i++) {
        if (Math.random() < .3) continue;              // segments manquants = plus réaliste
        const p1 = lines[i][Math.min(k, lines[i].length - 1)];
        const p2 = lines[(i + 1) % lines.length][Math.min(k, lines[(i + 1) % lines.length].length - 1)];
        d += `M${p1[0].toFixed(1)} ${p1[1].toFixed(1)}L${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
      }
    }

    // trait sombre dessous + trait clair dessus = fissure visible sur tous les fonds
    const shadow = svgEl("path", { d, fill: "none", stroke: "rgba(0,0,0,.65)", "stroke-width": 2.6, "stroke-linecap": "round", "stroke-linejoin": "round" });
    const light  = svgEl("path", { d, fill: "none", stroke: "rgba(255,255,255,.95)", "stroke-width": 1.1, "stroke-linecap": "round", "stroke-linejoin": "round" });
    el._svg.appendChild(shadow);
    el._svg.appendChild(light);

    // la vitre devient de plus en plus givrée
    el._frost.setAttribute("opacity", (ratio * 0.3).toFixed(2));

    // flash au point d'impact
    const flash = svgEl("circle", { cx: x, cy: y, r: 4, fill: "rgba(255,255,255,.95)" });
    el._svg.appendChild(flash);
    if (flash.animate) {
      flash.animate([
        { opacity: 1, transform: "scale(1)", transformOrigin: `${x}px ${y}px` },
        { opacity: 0, transform: "scale(4)", transformOrigin: `${x}px ${y}px` }
      ], { duration: 260, easing: "ease-out" }).onfinish = () => flash.remove();
    } else {
      setTimeout(() => flash.remove(), 260);
    }
  }

  // ---------- Éclats de verre ----------
  const GLASS = "rgba(190,225,255,.6)";

  // un éclat : triangle irrégulier qui part vers (tx, ty), rétrécit et disparaît.
  // onEnd(x, y) est appelé à l'endroit où il disparaît (sert à y faire naître une balle)
  function shard(cx, cy, size, tint, tx, ty, dur, onEnd) {
    const p = document.createElement("div");
    p.className = "shard";
    const a = Math.round(rand(20, 80)), b = Math.round(rand(30, 90)), c = Math.round(rand(0, 50));
    p.style.cssText =
      `position:fixed;left:${cx}px;top:${cy}px;width:${size}px;height:${size}px;` +
      `pointer-events:none;z-index:9999;` +
      `background:linear-gradient(135deg, rgba(255,255,255,.95), ${tint});` +
      `clip-path:polygon(${a}% 0%, 100% ${b}%, ${c}% 100%);`;
    document.body.appendChild(p);
    const rot = rand(-360, 360);
    // L'éclat reste bien visible pendant tout son vol, puis s'efface très vite : la balle naît donc pile quand le verre disparaît.
    const end = `translate(${tx}px, ${ty}px) rotate(${rot}deg)`;
    p.animate([
      { transform: "translate(0,0) rotate(0deg) scale(1)", opacity: 1, easing: "cubic-bezier(.1,.7,.3,1)" },
      { transform: end + " scale(.9)", opacity: 1, offset: .85 },
      { transform: end + " scale(.3)", opacity: 0 }
    ], { duration: dur, easing: "linear" }).onfinish = () => {
      p.remove();
      if (onEnd) onEnd(cx + tx + size / 2, cy + ty + size / 2);
    };
  }

  // petits éclats au point d'impact
  function spawnShards(cx, cy, count, spread, size, el) {
    const tints = [GLASS, getComputedStyle(el).getPropertyValue("--c") || GLASS];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = spread * rand(.4, 1);
      shard(cx, cy, size * rand(.6, 1.5), tints[i % 2],
        Math.cos(a) * d, Math.sin(a) * d, rand(500, 900));
    }
  }

  // explosion finale : des éclats partent de toute la surface de la popup.
  // BALLS_PER_POPUP d'entre eux font naître une petite balle quand ils disparaissent.
  function shatter(el) {
    const color = getComputedStyle(el).getPropertyValue("--c") || GLASS;
    const mx = el._x + el._w / 2, my = el._y + el._h / 2;
    const count = Math.max(26, BALLS_PER_POPUP);
    const withBall = new Set();
    while (withBall.size < Math.min(BALLS_PER_POPUP, count)) withBall.add(Math.floor(Math.random() * count));

    for (let i = 0; i < count; i++) {
      const sx = el._x + Math.random() * el._w;
      const sy = el._y + Math.random() * el._h;
      let vx = sx - mx, vy = sy - my;
      const n = Math.hypot(vx, vy) || 1;
      const push = rand(50, 150);
      vx = vx / n * push + rand(-20, 20);
      vy = vy / n * push + rand(-20, 20);
      shard(sx, sy, rand(10, 28), i % 3 === 0 ? color : GLASS, vx, vy, rand(400, 650),
        withBall.has(i) ? (x, y) => window.spawnBall(x, y) : null);
    }
  }

  // ---------- Vitre d'entrée d'un niveau : chaque clic la fissure à l'endroit cliqué ----------
  const startScreen = $("start"), crackCanvas = $("crackCanvas");
  let startClicks = 0;
  let gateLevel = 1;
  let gateOpen = false;      // vrai tant que la vitre attend des clics

  // retour au début (premier lancement et « Rejouer »)
  const showStart = () => showGate(1);

  function showGate(n) {
    paused = true;
    gateLevel = n;
    gateOpen = true;
    startClicks = 0;
    // on prépare le niveau derrière la vitre
    level = n;
    destroyed = 0;
    for (const el of active) el.remove();
    active.clear();
    window.BallGame.reset();
    setBackground(n);

    $("screen").hidden = true;
    startScreen.hidden = false;
    crackCanvas.width = window.innerWidth;
    crackCanvas.height = window.innerHeight;
    $("gateTitle").textContent = n === 1 ? "Pop-Up Breaker" : `Niveau ${n}`;
    $("clicksLeft").textContent = `Clique n'importe où ${START_CLICKS} fois pour briser l'écran`;
  }

  // une fissure en étoile qui part du point (x, y)
  function screenCrack(x, y) {
    const g = crackCanvas.getContext("2d");
    const reach = Math.max(crackCanvas.width, crackCanvas.height) * (.2 + .1 * startClicks);
    const rays = 9 + startClicks;
    const lines = [];
    for (let i = 0; i < rays; i++) {
      const a = i * Math.PI * 2 / rays + rand(-.25, .25);
      const len = reach * rand(.4, 1);
      const pts = [[x, y]];
      for (let s = 1; s <= 6; s++) {
        pts.push([x + Math.cos(a) * len * s / 6 + rand(-9, 9), y + Math.sin(a) * len * s / 6 + rand(-9, 9)]);
      }
      lines.push(pts);
    }
    g.beginPath();
    for (const pts of lines) {
      g.moveTo(x, y);
      for (const p of pts) g.lineTo(p[0], p[1]);
    }
    for (const k of [1, 2, 3]) {           // anneaux de la toile
      lines.forEach((pts, i) => {
        if (Math.random() < .3) return;
        g.moveTo(...pts[k]);
        g.lineTo(...lines[(i + 1) % rays][k]);
      });
    }
    g.strokeStyle = "rgba(220,240,255,.85)";
    g.lineWidth = 1.4;
    g.stroke();
  }

  function hitGlass(x, y) {
    if (!gateOpen) return;
    startClicks++;
    screenCrack(x, y);
    beep(1100 + startClicks * 180, .12, "triangle", .07);
    beep(180, .1, "sawtooth", .06);
    startScreen.classList.remove("shake");
    void startScreen.offsetWidth;
    startScreen.classList.add("shake");

    const left = START_CLICKS - startClicks;
    if (left > 0) {
      $("clicksLeft").textContent = `Encore ${left} clic${left > 1 ? "s" : ""}`;
      return;
    }
    gateOpen = false;
    explodeScreen(x, y, () => startLevel(gateLevel));
  }

  startScreen.addEventListener("pointerdown", e => {
    if (e.button === 0) hitGlass(e.clientX, e.clientY);
  });
  // au clavier (Entrée ou Espace) : fissure à un endroit au hasard
  document.addEventListener("keydown", e => {
    if (!e.repeat && (e.key === "Enter" || e.key === " ") && gateOpen) {
      e.preventDefault();
      hitGlass(rand(.1, .9) * window.innerWidth, rand(.1, .9) * window.innerHeight);
    }
  });

  // Animation d'entrée, différente de celle de fin de niveau : la vitre éclate
  // depuis le dernier clic et les morceaux sont projetés vers le joueur.
  function explodeScreen(ox, oy, done) {
    const W = window.innerWidth, H = window.innerHeight;
    const snap = document.createElement("canvas");
    snap.width = W; snap.height = H;
    const s = snap.getContext("2d");
    s.fillStyle = "#08090f";
    s.fillRect(0, 0, W, H);
    s.textAlign = "center";
    s.fillStyle = "#ff6b81";
    s.font = `bold ${Math.min(72, W * .09)}px system-ui, sans-serif`;
    s.fillText($("gateTitle").textContent, W / 2, H / 2);
    s.drawImage(crackCanvas, 0, 0);

    // morceaux en anneaux autour du point d'impact
    const R = Math.hypot(W, H);
    const radii = [0, .06, .15, .3, .55, 1.05].map(v => v * R);
    const sectors = 14;
    const angles = Array.from({ length: sectors }, (_, i) => i * Math.PI * 2 / sectors + rand(-.15, .15));
    const point = (r, i) => {
      const a = angles[i % sectors];
      return [ox + Math.cos(a) * radii[r], oy + Math.sin(a) * radii[r]];
    };
    const pieces = [];
    for (let r = 0; r < radii.length - 1; r++) {
      for (let i = 0; i < sectors; i++) {
        const poly = [point(r, i), point(r + 1, i), point(r + 1, i + 1), point(r, i + 1)];
        const x = poly.reduce((t, p) => t + p[0], 0) / 4;
        const y = poly.reduce((t, p) => t + p[1], 0) / 4;
        pieces.push({ poly, x, y, delay: r * 70, spin: rand(-1.6, 1.6), zoom: rand(.6, 2.2) });
      }
    }

    const cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    cv.style.cssText = "position:fixed;inset:0;z-index:10000;";
    document.body.appendChild(cv);
    const g = cv.getContext("2d");

    beep(70, .7, "sawtooth", .1);
    beep(2000, .35, "triangle", .06);

    const DURATION = 1100;
    let start = null;
    function frame(t) {
      if (start === null) { start = t; startScreen.hidden = true; }
      const time = t - start;
      g.clearRect(0, 0, W, H);

      for (const p of pieces) {
        const k = Math.max(0, Math.min(1, (time - p.delay) / (DURATION - 350)));
        const e = k * k;
        g.save();
        g.globalAlpha = 1 - e;
        g.translate(p.x + (p.x - ox) * e * 2.5, p.y + (p.y - oy) * e * 2.5);
        g.rotate(p.spin * e);
        g.scale(1 + p.zoom * e, (1 + p.zoom * e) * Math.cos(k * p.spin * 3));
        g.translate(-p.x, -p.y);
        g.beginPath();
        for (const q of p.poly) g.lineTo(q[0], q[1]);
        g.closePath();
        g.save();
        g.clip();
        g.drawImage(snap, 0, 0);
        g.restore();
        g.strokeStyle = "rgba(200,235,255,.9)";
        g.lineWidth = 1.5;
        g.stroke();
        g.restore();
      }

      // éclair blanc au moment de l'explosion
      if (time < 250) {
        g.fillStyle = `rgba(255,255,255,${.85 * (1 - time / 250)})`;
        g.fillRect(0, 0, W, H);
      }

      if (time < DURATION) requestAnimationFrame(frame);
      else { cv.remove(); done(); }
    }
    requestAnimationFrame(frame);
  }

  // ---------- Interface avec la balle (utilisée par le mini-jeu canvas plus bas) ----------
  window.PopupGame = {
    active,
    BALL_DAMAGE,
    PLAYER_RADIUS,
    speedMultiplier,
    isPaused: () => paused,
    gameOver,
    beep,
    hitByBall: (el, x, y, amount) => damage(el, x, y, amount)
  };

  $("screen").hidden = true;

  // ---------- Démarrage : une popup toutes les SPAWN_INTERVAL ms, jusqu'à MAX_POPUPS ----------
  setInterval(spawnPopup, SPAWN_INTERVAL);
  // la balle est créée par le script suivant : on affiche le départ juste après
  setTimeout(showStart, 0);
})();

// =====================================================
// MINI-JEU CANVAS
// =====================================================
(() => {
  const canvas = document.getElementById("gameCanvas");
  const canvasCtx = canvas.getContext("2d");

  let mouseX = 0;
  let attraction = false;
  let repulsion = false;
  const balls = [];

  // =====================================================
  //  RÉGLAGES DE LA BALLE  (à modifier ici)
  // =====================================================
  const MAX_BALLS = 200;            // maximum de petites balles : une fois atteint, la balle évolue
  const BASE_SPEED = Math.hypot(5, 5);
  const EVOLUTION_SPEED = 1.05;     // +5 % de vitesse à chaque évolution
  const SPEED_LIMIT = 20;           // vitesse maximale (px par image)
  const MAX_HOLES = 3;              // nombre d'échecs avant le game over
  const PLAYER_COLOR = "rgb(200,0,0)";

  let evolution = 0;                // nombre d'évolutions de la balle
  let absorbFrame = -1;             // -1 = pas d'absorption en cours
  const holes = [];                 // trous dans la fenêtre

  // dégâts de la balle : base + 1 par évolution (identiques à tous les niveaux)
  function playerDamage(game) {
    return game.BALL_DAMAGE + evolution;
  }

  function playerSpeed() {
    return Math.min(SPEED_LIMIT,
      BASE_SPEED * window.PopupGame.speedMultiplier() * Math.pow(EVOLUTION_SPEED, evolution));
  }

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  document.addEventListener("mousemove", e => {
    mouseX = e.clientX;
  });

  document.addEventListener("mousedown", e => {
    // Évite de créer une balle lorsqu'on clique sur une popup
    if (e.target.closest(".popup")) return;

    if (e.button === 2) repulsion = true;
  });

  document.addEventListener("mouseup", e => {
    if (e.button === 0) attraction = false;
    if (e.button === 2) repulsion = false;
  });

  document.addEventListener("contextmenu", e => e.preventDefault());

  // La barre est une barre de défilement à l'ancienne : un rail sur toute la
  // largeur, une flèche fixe à chaque bout et un curseur bleu qui suit la souris.
  const ARROW_W = 28;   // largeur des deux boutons fléchés

  // rectangle avec dégradé vertical et bordure
  function box(x, y, w, h, top, bottom, border, radius) {
    const g = canvasCtx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    canvasCtx.beginPath();
    canvasCtx.roundRect(x + .5, y + .5, w - 1, h - 1, radius);
    canvasCtx.fillStyle = g;
    canvasCtx.fill();
    canvasCtx.strokeStyle = border;
    canvasCtx.lineWidth = 1;
    canvasCtx.stroke();
  }

  class bar {
    constructor(x, y, lenght, width) {
      this.x = x;
      this.y = y;
      this.lenght = lenght;
      this.width = width;
    }

    // le curseur suit la souris, entre les deux flèches
    update() {
      const half = this.lenght / 2;
      this.x = Math.max(ARROW_W + half, Math.min(mouseX, canvas.width - ARROW_W - half));
      this.y = canvas.height - 60; // la barre reste toujours en bas de l'écran
    }

    // zone qui renvoie la balle. En butée, elle va jusqu'au bord de la page
    // (sinon la balle serait impossible à rattraper dans les coins)
    left() {
      const l = this.x - this.lenght / 2;
      return l <= ARROW_W ? 0 : l;
    }
    right() {
      const r = this.x + this.lenght / 2;
      return r >= canvas.width - ARROW_W ? canvas.width : r;
    }

    drawTrack() {
      box(0, this.y, canvas.width, this.width, "#dcdcdc", "#f6f6f6", "#b4b4b4", 0);
    }

    // boutons fléchés : fixes, un à chaque bout de la page
    drawArrows() {
      for (const [x, dir] of [[0, -1], [canvas.width - ARROW_W, 1]]) {
        box(x, this.y, ARROW_W, this.width, "#fdfdfd", "#c9c9c9", "#8e8f8f", 3);
        const cx = x + ARROW_W / 2, cy = this.y + this.width / 2;
        canvasCtx.beginPath();
        canvasCtx.moveTo(cx + dir * 5, cy);
        canvasCtx.lineTo(cx - dir * 3, cy - 6);
        canvasCtx.lineTo(cx - dir * 3, cy + 6);
        canvasCtx.closePath();
        canvasCtx.fillStyle = "#4d4d4d";
        canvasCtx.fill();
      }
    }

    draw() {
      const x = this.x - this.lenght / 2;
      box(x, this.y, this.lenght, this.width, "#e8f6fd", "#9fd3f0", "#3c7fb1", 3);
      // reflet sur la moitié haute
      canvasCtx.fillStyle = "rgba(255,255,255,.45)";
      canvasCtx.fillRect(x + 2, this.y + 2, this.lenght - 4, this.width / 2 - 2);
      // les trois stries au centre
      canvasCtx.fillStyle = "#2c628b";
      for (const k of [-1, 0, 1]) {
        canvasCtx.fillRect(this.x + k * 5 - 1, this.y + 7, 2, this.width - 14);
      }
    }
  }

  class Ball {
    constructor(x, y, radius, color) {
      this.x = x;
      this.y = y;
      this.radius = radius;
      this.color = color;
      this.dx = Math.random() < 0.5 ? -3 : 3;
      this.dy = Math.random() < 0.5 ? -3 : 3;
    }

    move(targetX, targetY) {
      const tx = targetX - this.x;
      const ty = targetY - this.y;
      const distance = Math.hypot(tx, ty) || 1;
      const nx = tx / distance;
      const ny = ty / distance;

      // Attraction sur tout l'écran, plus forte quand on est proche
      const range = Math.hypot(canvas.width, canvas.height);
      const strength = 0.15 + 0.6 * (1 - Math.min(distance / range, 1));
      const direction = repulsion ? -1 : 1;

      this.dx += direction * nx * strength;
      this.dy += direction * ny * strength;

      // Amortissement léger et constant
      this.dx *= 0.99;
      this.dy *= 0.99;

      const speed = Math.hypot(this.dx, this.dy);
      if (speed > 15) {
        this.dx = this.dx / speed * 15;
        this.dy = this.dy / speed * 15;
      }

      this.x += this.dx;
      this.y += this.dy;

      // Murs : on replace la balle et on force le sens, pour éviter qu'elle reste collée
      if (this.x < this.radius) {
        this.x = this.radius;
        this.dx = Math.abs(this.dx) * 0.9;
      } else if (this.x > canvas.width - this.radius) {
        this.x = canvas.width - this.radius;
        this.dx = -Math.abs(this.dx) * 0.9;
      }

      if (this.y < this.radius) {
        this.y = this.radius;
        this.dy = Math.abs(this.dy) * 0.9;
      } else if (this.y > canvas.height - this.radius) {
        this.y = canvas.height - this.radius;
        this.dy = -Math.abs(this.dy) * 0.9;
      }
    }

    draw() {
      canvasCtx.beginPath();
      canvasCtx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      canvasCtx.fillStyle = this.color;
      canvasCtx.fill();
    }
  }

  window.spawnBall = (x, y) => {
    // pendant l'absorption (ou entre deux niveaux), on ne crée plus de balles
    if (absorbFrame >= 0 || window.PopupGame.isPaused()) return;

    const color = `rgb(${50 + Math.random() * 205},
                    ${50 + Math.random() * 205},
                    ${50 + Math.random() * 205})`;
    balls.push(new Ball(x, y, 2, color));

    if (balls.length >= MAX_BALLS) startAbsorption();
  };

  // ---------- Absorption et évolution ----------
  function startAbsorption() {
    absorbFrame = 0;
    for (const ball of balls) ball.color = PLAYER_COLOR; // même couleur que la boule principale
    window.PopupGame.beep(440, .25, "triangle", .05);
  }

  function updateAbsorption() {
    absorbFrame++;
    const pull = Math.max(0, absorbFrame - 40) / 600; // 40 images pour voir le changement de couleur

    for (let i = balls.length - 1; i >= 0; i--) {
      const ball = balls[i];
      if (pull === 0) {
        ball.move(player.x, player.y);
      } else {
        const k = Math.min(1, pull * 1.5);
        ball.x += (player.x - ball.x) * k;
        ball.y += (player.y - ball.y) * k;
        if (Math.hypot(player.x - ball.x, player.y - ball.y) <= player.radius) balls.splice(i, 1);
      }
    }

    if (balls.length === 0) evolve();
  }

  function evolve() {
    absorbFrame = -1;
    evolution++;
    player.flash = 30;
    window.PopupGame.beep(660, .18, "square", .06);
    window.PopupGame.beep(990, .3, "triangle", .06);
  }

  // Forme selon l'évolution : rond, triangle, carré, pentagone, hexagone, puis étoiles
  function drawPlayer() {
    const r = player.radius;
    canvasCtx.save();
    canvasCtx.translate(player.x, player.y);
    player.angle += 0.08;
    canvasCtx.rotate(player.angle);
    canvasCtx.beginPath();

    if (evolution === 0) {
      canvasCtx.arc(0, 0, r, 0, Math.PI * 2);
    } else {
      const star = evolution >= 5;
      const n = star ? (evolution) * 2 : evolution + 2; // nombre de sommets
      for (let i = 0; i < n; i++) {
        const a = i * Math.PI * 2 / n;
        const d = (star && i % 2) ? r * 0.55 : r * (star ? 1.35 : 1.2);
        canvasCtx.lineTo(Math.cos(a) * d, Math.sin(a) * d);
      }
      canvasCtx.closePath();
    }

    canvasCtx.fillStyle = PLAYER_COLOR;
    canvasCtx.fill();
    if (evolution > 0) {
      canvasCtx.strokeStyle = "#fff";
      canvasCtx.lineWidth = 1.5;
      canvasCtx.stroke();
    }
    canvasCtx.restore();

    // onde lumineuse au moment de l'évolution
    if (player.flash > 0) {
      player.flash--;
      canvasCtx.beginPath();
      canvasCtx.arc(player.x, player.y, r + (30 - player.flash) * 2, 0, Math.PI * 2);
      canvasCtx.strokeStyle = `rgba(255,120,120,${player.flash / 30})`;
      canvasCtx.lineWidth = 3;
      canvasCtx.stroke();
    }
  }

  // ---------- Trous dans la fenêtre ----------
  // chaque trou est dessiné une seule fois (blanc texturé, bords déchirés, fissures)
  function makeHole(x) {
    const size = 200, c = size / 2;
    const img = document.createElement("canvas");
    img.width = img.height = size;
    const g = img.getContext("2d");

    const edge = [];
    const n = 22;
    for (let i = 0; i < n; i++) {
      const a = i * Math.PI * 2 / n;
      const d = (i % 2 ? 36 : 52) + Math.random() * 12;
      edge.push([c + Math.cos(a) * d, c + Math.sin(a) * d * 0.75]);
    }
    const outline = () => {
      g.beginPath();
      for (const p of edge) g.lineTo(p[0], p[1]);
      g.closePath();
    };

    // fissures autour du trou
    g.strokeStyle = "rgba(30,32,55,.85)";
    g.lineWidth = 1.6;
    for (let i = 0; i < n; i += 2) {
      let [px, py] = edge[i];
      const a = Math.atan2(py - c, px - c);
      g.beginPath();
      g.moveTo(px, py);
      for (let s = 0; s < 3; s++) {
        px += Math.cos(a) * 11 + (Math.random() - .5) * 10;
        py += Math.sin(a) * 11 + (Math.random() - .5) * 10;
        g.lineTo(px, py);
      }
      g.stroke();
    }

    outline();
    g.fillStyle = "#fff";
    g.fill();
    g.strokeStyle = "#1d1f33";      // contour sombre : visible aussi sur fond blanc
    g.lineWidth = 6;
    g.stroke();
    g.fill();

    // texture : grain et fibres, puis ombre sur les bords
    g.save();
    outline();
    g.clip();
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(90,100,130,${Math.random() * .22})`;
      g.fillRect(Math.random() * size, Math.random() * size, 1 + Math.random() * 2, 1);
    }
    outline();
    g.shadowColor = "rgba(0,0,0,.7)";
    g.shadowBlur = 12;
    g.shadowOffsetY = 4;
    g.strokeStyle = "#6b6f8f";
    g.lineWidth = 3;
    g.stroke();
    g.restore();

    holes.push({ ratio: x / canvas.width, img });
  }

  function drawHoles() {
    for (const h of holes) {
      canvasCtx.drawImage(h.img, h.ratio * canvas.width - 100, canvas.height - 40 - 100);
    }
  }

  // la balle a raté la barre : un trou se forme, 3 trous = game over
  function miss() {
    const x = Math.max(60, Math.min(player.x, canvas.width - 60));
    makeHole(x);
    window.PopupGame.beep(90, .35, "sawtooth", .09);
    if (holes.length >= MAX_HOLES) window.PopupGame.gameOver();
    resetPlayer();
  }

  function resetPlayer() {
    player.x = canvas.width / 2;
    player.y = 100;
    player.dx = 5;
    player.dy = 5;
  }

  const player = {
    x: 100,
    y: 100,
    dx: 5,
    dy: 5,
    radius: window.PopupGame.PLAYER_RADIUS,
    angle: 0,
    flash: 0
  };

  const barJ = new bar(400, 750, 200, 24);

  // Replace la balle joueur dans l'écran et force le sens de sa vitesse
  // (évite qu'elle reste coincée dans un mur en inversant dx/dy à chaque image)
  function keepPlayerInBounds() {
    if (player.x - player.radius < 0) {
      player.x = player.radius;
      player.dx = Math.abs(player.dx);
    } else if (player.x + player.radius > canvas.width) {
      player.x = canvas.width - player.radius;
      player.dx = -Math.abs(player.dx);
    }

    if (player.y - player.radius < 0) {
      player.y = player.radius;
      player.dy = Math.abs(player.dy);
    }
  }

  // Collision cercle (balle) / rectangle (popup) : rebond + dégâts sur la popup
  function collideWithPopups() {
    const game = window.PopupGame;
    if (!game) return;

    for (const el of game.active) {
      if (el.classList.contains("break")) continue;

      // point du rectangle le plus proche du centre de la balle
      const cx = Math.max(el._x, Math.min(player.x, el._x + el._w));
      const cy = Math.max(el._y, Math.min(player.y, el._y + el._h));
      let nx = player.x - cx;
      let ny = player.y - cy;
      let dist = Math.hypot(nx, ny);

      if (dist >= player.radius) continue; // pas de contact

      if (dist === 0) {
        // centre de la balle à l'intérieur de la popup : on sort par le côté le plus proche
        const left = player.x - el._x, right = el._x + el._w - player.x;
        const top = player.y - el._y, bottom = el._y + el._h - player.y;
        const m = Math.min(left, right, top, bottom);
        nx = 0; ny = 0;
        if (m === left) nx = -1;
        else if (m === right) nx = 1;
        else if (m === top) ny = -1;
        else ny = 1;
        dist = 1;
        player.x = cx + nx * player.radius;
        player.y = cy + ny * player.radius;
      } else {
        nx /= dist; ny /= dist;
        // on repousse la balle hors de la popup
        player.x = cx + nx * player.radius;
        player.y = cy + ny * player.radius;
      }

      // rebond : on ne réfléchit la vitesse que si la balle fonce vers la popup
      const dot = player.dx * nx + player.dy * ny;
      if (dot < 0) {
        player.dx -= 2 * dot * nx;
        player.dy -= 2 * dot * ny;
      }

      // la popup encaisse le coup à l'endroit du contact
      game.hitByBall(el, cx - el._x, cy - el._y, playerDamage(game));
      if (game.isPaused()) break;
    }
  }

  const FPS_LIMIT = 60;
  const FRAME_DURATION = 1000 / FPS_LIMIT;
  let previousTime = 0;

  // déplace la balle joueur d'une image. On avance par petits pas pour qu'une
  // balle rapide ne traverse pas la barre ou une popup.
  function updatePlayer() {
    const speed = playerSpeed();
    const current = Math.hypot(player.dx, player.dy) || 1;
    player.dx *= speed / current;
    player.dy *= speed / current;

    const steps = Math.ceil(speed / 5);
    for (let i = 0; i < steps; i++) {
      player.x += player.dx / steps;
      player.y += player.dy / steps;

      // murs : replacement + sens forcé (plus de balle coincée)
      keepPlayerInBounds();

      // la balle est passée sous la barre et touche le bas de la fenêtre
      if (player.y + player.radius >= canvas.height) {
        miss();
        return;
      }

      if (
        player.dy > 0 &&
        player.y + player.radius >= barJ.y &&
        player.y - player.radius <= barJ.y + barJ.width &&
        player.x + player.radius >= barJ.left() &&
        player.x - player.radius <= barJ.right()
      ) {
        // Position du point d'impact entre -1 et 1 (limitée)
        const impact = Math.max(-1, Math.min(1, (player.x - barJ.x) / (barJ.lenght / 2)));
        const angle = impact * (Math.PI / 3);

        // Nouvelle direction
        player.dx = speed * Math.sin(angle);
        player.dy = -speed * Math.cos(angle);

        // Évite que la balle reste dans la barre
        player.y = barJ.y - player.radius;
      }

      // collisions avec les popups
      collideWithPopups();
      keepPlayerInBounds(); // la popup a pu repousser la balle dans un mur
      if (window.PopupGame.isPaused()) return;
    }
  }

  function loop(timestamp) {
    if (timestamp - previousTime >= FRAME_DURATION) {
      previousTime = timestamp - ((timestamp - previousTime) % FRAME_DURATION);

      // en pause (casse de la fenêtre, écrans) : l'image reste figée
      if (!window.PopupGame.isPaused()) {
        barJ.update();
        updatePlayer();

        canvasCtx.clearRect(0, 0, canvas.width, canvas.height);
        barJ.drawTrack();
        drawHoles();       // les trous percent le rail
        barJ.drawArrows();

        if (absorbFrame >= 0) {
          updateAbsorption();
        } else {
          for (const ball of balls) ball.move(player.x, player.y);
        }

        drawPlayer();
        barJ.draw();
        for (const ball of balls) ball.draw();
      }
    }

    requestAnimationFrame(loop);
  }

  // remise à zéro pour un nouveau niveau ou une nouvelle partie
  window.BallGame = {
    reset() {
      balls.length = 0;
      holes.length = 0;
      evolution = 0;
      absorbFrame = -1;
      player.flash = 0;
      repulsion = false;
      resetPlayer();
      canvasCtx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  requestAnimationFrame(loop);
})();