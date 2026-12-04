// penguin-game/combat.js — Musée 2030-2036 : Hallucinations IA, BCI 2032, Superposition Quantique 2034 & Boss 2036

const FALLBACK_WORDS = ['sudo', '<div>', '200_OK', 'BCI', 'Qubit', 'KPS', 'HTML5', 'patch()'];
const HALLUCINATIONS = [
  '6_DOIGTS.jpg',
  '[HALLUCINATION]',
  'DEEPFAKE_2031',
  'CHAT_3_TÊTES',
  '404_VÉRITÉ',
  'PROMPT_INJECT',
  'FAKE_ARCHIVE'
];

export function createCombatSystem(api, onHudChange) {
  let act = 1;
  let enemies = [];
  let projectiles = [];
  let enemyShots = [];
  let powerups = [];
  let ammo = [];

  let savedTextNodes = new Map();
  let corruptedParents = new Set();

  // Superposition Quantique 2034 (temps réel en ms + position fluide garantie visible)
  let quantumEndTime = 0;
  let lastQuantumSec = 0;
  let quantumCloneEl = null;
  let cloneState = { x: 0, y: 0, facing: 1, isSliding: false };
  let timelineBannerEl = null;

  let kills = 0;
  let wordsStolen = 0;
  let hp = 3;
  let invulnTimer = 0;
  let nootCooldown = 0;
  let finished = false;
  let victoryEl = null;

  function isQuantumActive() {
    return performance.now() < quantumEndTime;
  }

  function getQuantumSecondsLeft() {
    return Math.max(0, Math.ceil((quantumEndTime - performance.now()) / 1000));
  }

  function getQuestText() {
    if (finished) return '🏆 Page sauvée ! Toutes les vagues sont terminées !';
    const alive = enemies.length;
    if (act === 1) {
      return `📜 Vague 1/3 : Purifie les Hallucinations IA & Deepfakes ! [E] BCI · [F] Tir (${alive} restant${alive > 1 ? 's' : ''})`;
    }
    if (act === 2) {
      return `📜 Vague 2/3 : Attrape ⚛️ QUBIT 2034 (Superposition Quantique) et détruis les virus (${alive} restant${alive > 1 ? 's' : ''})`;
    }
    if (act === 3) {
      const boss = enemies[0];
      return boss
        ? `🔥 Vague 3/3 : BOSS FINAL — SINGULARITÉ_2036 (${boss.hp}/${boss.maxHp} PV)`
        : '🏆 Victoire !';
    }
    return '';
  }

  function notifyHud() {
    onHudChange?.({
      act,
      hp,
      ammo: [...ammo],
      quantum: getQuantumSecondsLeft(),
      nootReady: nootCooldown === 0,
      quest: getQuestText(),
      kills,
      wordsStolen,
      finished
    });
  }

  // --- BANNIÈRE CHRONOLOGIQUE DU MUSÉE (4,5 secondes) ---
  function showTimelineBanner(years, subtitle) {
    timelineBannerEl?.remove();
    const el = document.createElement('div');
    el.className = 'kps-timeline-banner';
    el.innerHTML = `<div class="kps-tl-year">${years}</div><div class="kps-tl-sub">${subtitle}</div>`;
    document.body.appendChild(el);
    timelineBannerEl = el;
    setTimeout(() => {
      el.remove();
      if (timelineBannerEl === el) timelineBannerEl = null;
    }, 4500);
  }

  // --- EFFETS VISUELS ---
  function spawnParticles(x, y, text, color = '#38bdf8', count = 8) {
    const layer = api.getLayer();
    if (!layer) return;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'kps-particle';
      p.textContent = text;
      p.style.color = color;
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const dist = 35 + Math.random() * 55;
      p.style.left = `${x}px`;
      p.style.top = `${y}px`;
      p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      p.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
      layer.appendChild(p);
      setTimeout(() => p.remove(), 550);
    }
  }

  function spawnSuckedWordAnim(word, fromX, fromY, toX, toY) {
    const layer = api.getLayer();
    if (!layer) return;
    const el = document.createElement('span');
    el.className = 'kps-sucked-word';
    el.textContent = word;
    el.style.left = `${fromX}px`;
    el.style.top = `${fromY}px`;
    layer.appendChild(el);

    requestAnimationFrame(() => {
      el.style.transform = `translate(${toX - fromX}px, ${toY - fromY}px) scale(0.3)`;
      el.style.opacity = '0';
    });
    setTimeout(() => el.remove(), 360);
  }

  function showNeuralBeam(fromX, fromY, toX, toY) {
    const layer = api.getLayer();
    if (!layer) return;
    const dx = toX - fromX;
    const dy = toY - fromY;
    const len = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);

    const beam = document.createElement('div');
    beam.className = 'kps-bci-beam';
    beam.style.left = `${fromX}px`;
    beam.style.top = `${fromY}px`;
    beam.style.width = `${len}px`;
    beam.style.transform = `rotate(${angle}rad)`;
    layer.appendChild(beam);
    setTimeout(() => beam.remove(), 280);
  }

  function showBciPulse(player) {
    const layer = api.getLayer();
    if (!layer) return;
    const halo = document.createElement('div');
    halo.className = 'kps-bci-halo';
    halo.style.left = `${player.x + player.w / 2}px`;
    halo.style.top = `${player.y + 16}px`;
    layer.appendChild(halo);
    setTimeout(() => halo.remove(), 350);
  }

  function findNearestTextNode(cx, cy, maxDist = 450, filterFn = null) {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'INPUT', 'TEXTAREA'].includes(parent.tagName)) {
          return NodeFilter.FILTER_REJECT;
        }
        if (parent.closest('#kps-penguin-layer, #kps-hud, #kps-quest-bar, #kps-launcher, #kps-victory-modal, #kps-controls-card, .kps-timeline-banner')) {
          return NodeFilter.FILTER_REJECT;
        }
        const rect = parent.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return NodeFilter.FILTER_REJECT;
        if (filterFn && !filterFn(node, parent)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    let best = null;
    let bestDist = maxDist;
    let node;
    while ((node = walker.nextNode())) {
      const rect = node.parentElement.getBoundingClientRect();
      const nx = rect.left + window.scrollX + rect.width / 2;
      const ny = rect.top + window.scrollY + rect.height / 2;
      const dist = Math.hypot(nx - cx, ny - cy);
      if (dist < bestDist) {
        bestDist = dist;
        best = { node, x: nx, y: ny, parent: node.parentElement };
      }
    }
    return best;
  }

  // --- INNOVATION 2031 : HALLUCINATION IA ---
  function triggerAiHallucination(enemy) {
    const ex = enemy.x + enemy.w / 2;
    const ey = enemy.y + enemy.h / 2;
    const target = findNearestTextNode(ex, ey, 360, (node, parent) => !parent.classList.contains('kps-ai-corrupted'));
    if (!target) return;

    if (!savedTextNodes.has(target.node)) {
      savedTextNodes.set(target.node, target.node.nodeValue);
    }

    const words = target.node.nodeValue.trim().split(/\s+/);
    if (words.length === 0) return;

    const idx = Math.floor(Math.random() * words.length);
    const fake = HALLUCINATIONS[Math.floor(Math.random() * HALLUCINATIONS.length)];
    words[idx] = fake;
    target.node.nodeValue = words.join(' ');

    target.parent.classList.add('kps-ai-corrupted');
    corruptedParents.add(target.parent);
    enemy.corruptedList.push({ node: target.node, parent: target.parent });

    spawnParticles(target.x, target.y, 'FAKE!', '#f43f5e', 5);
  }

  function healEnemyCorruptions(enemy) {
    if (!enemy.corruptedList?.length) return;
    for (const item of enemy.corruptedList) {
      if (savedTextNodes.has(item.node)) {
        item.node.nodeValue = savedTextNodes.get(item.node);
      }
      item.parent.classList.remove('kps-ai-corrupted');
      item.parent.classList.add('kps-ai-healed');
      setTimeout(() => item.parent.classList.remove('kps-ai-healed'), 500);
    }
    enemy.corruptedList = [];
  }

  // --- INNOVATION 2032 : INTERFACE CERVEAU-MACHINE (BCI) ---
  function stealOneWord(player) {
    const px = player.x + player.w / 2;
    const py = player.y + 16;
    const best = findNearestTextNode(px, py, 480);

    if (best) {
      if (!savedTextNodes.has(best.node)) {
        savedTextNodes.set(best.node, best.node.nodeValue);
      }
      const match = best.node.nodeValue.match(/^([\s\S]*?)(\S+)(\s*)$/);
      if (match) {
        const word = match[2].slice(0, 14);
        best.node.nodeValue = match[1];
        best.parent.classList.remove('kps-text-stolen');
        void best.parent.offsetWidth;
        best.parent.classList.add('kps-text-stolen');

        showNeuralBeam(px, py, best.x, best.y);
        spawnSuckedWordAnim(word, best.x, best.y, px, py);
        return word;
      }
    }

    const fallback = FALLBACK_WORDS[Math.floor(Math.random() * FALLBACK_WORDS.length)];
    showNeuralBeam(px, py, px + player.facing * 90, py);
    spawnSuckedWordAnim(fallback, px + player.facing * 90, py, px, py);
    return fallback;
  }

  function suckText(player) {
    if (finished) return;
    if (ammo.length >= 8) {
      api.say('🧠 Mémoire BCI pleine ! Tire avec [F] !', 1300);
      return;
    }
    showBciPulse(player);
    api.sound.playVacuum();

    const count = Math.min(2, 8 - ammo.length);
    const stolen = [];
    for (let i = 0; i < count; i++) {
      const w = stealOneWord(player);
      ammo.push(w);
      wordsStolen++;
      stolen.push(w);
    }
    api.say(`🧠 BCI 2032 : "${stolen.join(' ')}" extrait !`, 1300);
    notifyHud();
  }

  // --- INNOVATION 2034 : CLONE DE SUPERPOSITION QUANTIQUE (100% fiable) ---
  function activateQuantum(player) {
    quantumEndTime = performance.now() + 12000; // 12 vraies secondes
    lastQuantumSec = 12;

    // Positionne immédiatement le clone derrière l'épaule de Pingu
    cloneState.x = Math.max(0, player.x - player.facing * 56);
    cloneState.y = Math.max(10, player.y - 8);
    cloneState.facing = player.facing;
    cloneState.isSliding = false;

    ensureQuantumClone();
    syncQuantumCloneDom();
    api.getTuxEl()?.classList.add('kps-overclocked');
    notifyHud();
  }

  function ensureQuantumClone() {
    if (quantumCloneEl) return;
    const layer = api.getLayer();
    const tuxEl = api.getTuxEl();
    if (!layer || !tuxEl) return;

    const spriteHtml = tuxEl.querySelector('.kps-tux-sprite')?.innerHTML || '';
    const clone = document.createElement('div');
    clone.id = 'kps-quantum-clone';
    clone.innerHTML = `
      <div class="kps-quantum-tag">⚛️ |ψ⟩</div>
      <div class="kps-clone-sprite">${spriteHtml}</div>
    `;
    layer.appendChild(clone);
    quantumCloneEl = clone;
  }

  function syncQuantumCloneDom() {
    if (!quantumCloneEl) return;
    quantumCloneEl.style.transform = `translate3d(${cloneState.x}px, ${cloneState.y}px, 0)`;
    const cloneSprite = quantumCloneEl.querySelector('.kps-clone-sprite');
    cloneSprite?.classList.toggle('kps-flip', cloneState.facing === -1);
    cloneSprite?.classList.toggle('kps-slide', cloneState.isSliding);
  }

  function removeQuantumClone() {
    if (quantumCloneEl) {
      spawnParticles(cloneState.x + 22, cloneState.y + 25, '⚛️', '#a855f7', 10);
      quantumCloneEl.remove();
      quantumCloneEl = null;
    }
  }

  // --- CANON À MOTS (Touche F ou X) + TIR SYSTÉMATIQUE DU CLONE QUANTIQUE ---
  function spawnWordProjectile(x, y, vx, vy, word, isQuantum = false) {
    const layer = api.getLayer();
    if (!layer) return;
    const el = document.createElement('div');
    el.className = `kps-word-bullet${isQuantum ? ' kps-bullet-quantum' : ''}`;
    el.textContent = word;
    layer.appendChild(el);
    projectiles.push({ el, x, y, vx, vy, w: Math.max(48, word.length * 9), h: 28, life: 110, word });
  }

  function fireWord(player) {
    if (finished) return;
    const isQuantum = isQuantumActive();

    if (!isQuantum && ammo.length === 0) {
      api.say('🧠 Chargeur vide ! Appuie sur [E] (BCI) pour extraire des mots !', 1600);
      return;
    }

    const word = isQuantum
      ? (ammo[0] || FALLBACK_WORDS[Math.floor(Math.random() * FALLBACK_WORDS.length)])
      : ammo.shift();

    const startX = player.x + (player.facing === 1 ? player.w : -36);
    const startY = player.y + 10;
    const speed = isQuantum ? 14 : 11.5;

    api.sound.playShoot();

    if (isQuantum) {
      // 1. Tir principal de Pingu
      spawnWordProjectile(startX, startY, player.facing * speed, -0.8, word, true);
      spawnWordProjectile(startX, startY, player.facing * speed, 1.2, `⚛️${word}`, true);

      // 2. Tir systématique et bien visible du Clone Quantique depuis sa propre position
      ensureQuantumClone();
      const cx = cloneState.x + (player.facing === 1 ? player.w : -36);
      const cy = cloneState.y + 6;
      spawnWordProjectile(cx, cy, player.facing * speed, 0, `|${word}⟩`, true);

      if (quantumCloneEl) {
        quantumCloneEl.classList.remove('kps-clone-shoot');
        void quantumCloneEl.offsetWidth;
        quantumCloneEl.classList.add('kps-clone-shoot');
      }
    } else {
      spawnWordProjectile(startX, startY, player.facing * speed, 0, word, false);
    }

    notifyHud();
  }

  // --- ONDE DE CHOC NOOT NOOT (Touche N) ---
  function nootShockwave(player) {
    if (finished || nootCooldown > 0) return;
    nootCooldown = 240;

    const layer = api.getLayer();
    const cx = player.x + player.w / 2;
    const cy = player.y + player.h / 2;

    if (layer) {
      const ring = document.createElement('div');
      ring.className = 'kps-shockwave';
      ring.style.left = `${cx}px`;
      ring.style.top = `${cy}px`;
      layer.appendChild(ring);
      setTimeout(() => ring.remove(), 550);
    }

    if (ammo.length < 8) {
      ammo.push(stealOneWord(player));
      wordsStolen++;
    }

    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      const dist = Math.hypot((e.x + e.w / 2) - cx, (e.y + e.h / 2) - cy);
      if (dist < 260) {
        damageEnemy(e, i, 2, 'NOOT!');
      }
    }
    notifyHud();
  }

  // --- PLACEMENT DES ENNEMIS SUR LES VRAIES PLATEFORMES HTML ---
  function getWalkablePlatforms() {
    api.rescan();
    const solids = api.getSolids();
    const stable = solids.filter(
      b => ['platform', 'bridge-input', 'goal'].includes(b.type) && b.w >= 110 && b.y >= 60
    );
    if (stable.length > 0) return stable;
    return solids.filter(b => b.type !== 'ladder' && b.type !== 'switch' && b.w >= 60);
  }

  function pickPlatformAt(targetRatio, usedPlatforms, preferFooter = false) {
    const platforms = getWalkablePlatforms();
    if (platforms.length === 0) return null;

    if (preferFooter) {
      const footer = platforms.find(b => b.type === 'goal');
      if (footer) return footer;
      return platforms.reduce((lowest, b) => (b.y > lowest.y ? b : lowest), platforms[0]);
    }

    const docH = Math.max(document.documentElement.scrollHeight, window.innerHeight);
    const targetY = docH * targetRatio;
    const available = platforms.filter(
      b => !usedPlatforms.some(u => u.el === b.el || Math.abs(u.y - b.y) < 55)
    );
    const pool = available.length > 0 ? available : platforms;

    let best = pool[0];
    let bestDist = Math.abs(best.y - targetY);
    for (const b of pool) {
      const dist = Math.abs(b.y - targetY);
      if (dist < bestDist) {
        best = b;
        bestDist = dist;
      }
    }
    usedPlatforms.push(best);
    return best;
  }

  function createEnemyOnPlatform({ label, platform, hp: maxHp, speed, isBoss = false, isAiCorruptor = false }) {
    const layer = api.getLayer();
    if (!layer) return;

    const w = isBoss ? 210 : 145;
    const h = isBoss ? 64 : 42;
    const docW = Math.max(document.documentElement.scrollWidth, window.innerWidth);
    const docH = Math.max(document.documentElement.scrollHeight, window.innerHeight);
    const player = api.getPlayer();

    let x, y, minX, maxX;
    if (platform) {
      y = Math.max(20, platform.y - h);
      if (platform.w >= w + 30) {
        minX = Math.max(10, platform.x);
        maxX = Math.min(docW - w - 10, platform.x + platform.w - w);
      } else {
        const center = platform.x + platform.w / 2 - w / 2;
        minX = Math.max(10, center - 50);
        maxX = Math.min(docW - w - 10, center + 50);
      }
      if (maxX < minX) maxX = minX;

      const midX = (minX + maxX) / 2;
      if (Math.abs(y - player.y) < 90 && Math.abs(midX - player.x) < 150) {
        x = player.x < midX ? maxX : minX;
      } else {
        x = midX;
      }
    } else {
      y = docH - h;
      minX = 40;
      maxX = Math.max(40, docW - w - 40);
      x = Math.min(maxX, Math.max(minX, docW * 0.6));
    }

    const icon = isBoss ? '💀' : isAiCorruptor ? '🤖' : '👾';
    const el = document.createElement('div');
    el.className = `kps-enemy${isBoss ? ' kps-boss' : ''}${isAiCorruptor ? ' kps-ai-enemy' : ''}`;
    el.innerHTML = `
      <div class="kps-enemy-hp"><div class="kps-enemy-hp-fill" style="width:100%"></div></div>
      <div class="kps-enemy-body">${icon} ${label}</div>
    `;
    layer.appendChild(el);

    enemies.push({
      el,
      hpFill: el.querySelector('.kps-enemy-hp-fill'),
      label, x, y, w, h,
      minX, maxX,
      vx: speed,
      baseSpeed: Math.abs(speed),
      hp: maxHp,
      maxHp,
      isBoss,
      isAiCorruptor,
      corruptTimer: 90 + Math.floor(Math.random() * 60),
      corruptedList: [],
      shootTimer: 90
    });
  }

  function spawnQuantumPowerup(platform) {
    const layer = api.getLayer();
    if (!layer) return;
    const player = api.getPlayer();
    const docW = Math.max(document.documentElement.scrollWidth, window.innerWidth);

    const x = platform
      ? Math.max(20, Math.min(docW - 160, platform.x + platform.w / 2 - 70))
      : Math.max(40, Math.min(docW - 160, player.x + 110));
    const y = platform ? Math.max(40, platform.y - 46) : Math.max(80, player.y - 20);

    const el = document.createElement('div');
    el.className = 'kps-powerup kps-qubit-orb';
    el.textContent = '⚛️ QUBIT 2034';
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    layer.appendChild(el);
    powerups.push({ el, x, y, w: 135, h: 36 });
  }

  // --- LES 3 ACTES DU MUSÉE (2030 → 2036) ---
  // --- LES 3 ACTES DU MUSÉE (2030 → 2036) ---
  // --- LES 3 VAGUES ---
  function startAct(num) {
    act = num;
    const used = [];

    if (num === 1) {
      showTimelineBanner('VAGUE 1', 'ALERTE : Hallucinations IA & Deepfakes sur la page !');
      createEnemyOnPlatform({
        label: 'HALLUCINATION_IA',
        platform: pickPlatformAt(0.16, used),
        hp: 2,
        speed: 1.6,
        isAiCorruptor: true
      });
      createEnemyOnPlatform({
        label: 'DEEPFAKE_2031',
        platform: pickPlatformAt(0.4, used),
        hp: 2,
        speed: -1.8,
        isAiCorruptor: true
      });
      api.say('🤖 Des IA hallucinent le texte ! Extrais des mots [E] (BCI) et tire [F] !', 4200);
    } else if (num === 2) {
      api.triggerGlitch();
      api.sound.playPowerup();
      showTimelineBanner('VAGUE 2', 'INNOVATION : BCI Neuronal & Superposition Quantique ⚛️');

      // Le Qubit apparaît immédiatement devant Pingu au début de la vague 2 uniquement
      spawnQuantumPowerup();

      createEnemyOnPlatform({ label: 'DEEPFAKE_V2', platform: pickPlatformAt(0.42, used), hp: 3, speed: 2.2, isAiCorruptor: true });
      createEnemyOnPlatform({ label: 'NEURAL_LEAK', platform: pickPlatformAt(0.62, used), hp: 3, speed: -2.1 });
      createEnemyOnPlatform({ label: 'DRIFT_IA_2033', platform: pickPlatformAt(0.78, used), hp: 3, speed: 2.0, isAiCorruptor: true });

      api.say('⚛️ QUBIT 2034 apparu devant toi ! Attrape-le pour activer ton Clone Quantique !', 4200);
    } else if (num === 3) {
      api.triggerGlitch();
      api.sound.playNootNoot();
      showTimelineBanner('VAGUE 3', '⚠️ BOSS FINAL : SINGULARITÉ_2036 (KERNEL PANIC)');

      const bossPlatform = pickPlatformAt(0.9, used, true);
      createEnemyOnPlatform({
        label: 'SINGULARITÉ_2036',
        platform: bossPlatform,
        hp: 9,
        speed: 2.7,
        isBoss: true,
        isAiCorruptor: true
      });

      api.say('⚠️ SINGULARITÉ_2036 attaque le footer ! Utilise ton BCI [E] et [F] !', 4500);
    }
    notifyHud();
  }

  function damageEnemy(enemy, index, dmg, hitWord = 'FIX!') {
    enemy.hp -= dmg;
    enemy.hpFill.style.width = `${Math.max(0, (enemy.hp / enemy.maxHp) * 100)}%`;
    enemy.el.classList.remove('kps-enemy-hit');
    void enemy.el.offsetWidth;
    enemy.el.classList.add('kps-enemy-hit');

    if (enemy.hp <= 0) {
      api.sound.playExplosion();
      healEnemyCorruptions(enemy);
      spawnParticles(
        enemy.x + enemy.w / 2,
        enemy.y + enemy.h / 2,
        enemy.isBoss ? '200 OK' : 'VÉRIFIÉ ✓',
        '#22c55e',
        enemy.isBoss ? 18 : 10
      );
      enemy.el.remove();
      enemies.splice(index, 1);
      kills++;

      if (enemies.length === 0) {
        if (act === 1) setTimeout(() => startAct(2), 900);
        else if (act === 2) setTimeout(() => startAct(3), 1000);
        else if (act === 3) triggerVictory();
      }
    } else {
      api.sound.playHit();
      spawnParticles(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, hitWord, '#f59e0b', 5);
    }
    notifyHud();
  }

  function triggerVictory() {
    finished = true;
    api.sound.playVictory();
    setTimeout(() => api.sound.playNootNoot(), 500);
    api.say('NOOT NOOT ! Toutes les vagues vaincues, page sauvée ! 🏆', 6000);

    victoryEl = document.createElement('div');
    victoryEl.id = 'kps-victory-modal';
    victoryEl.innerHTML = `
      <div class="kps-victory-card">
        <h2>🐧 200 OK — PAGE SAUVÉE !</h2>
        <p>Grâce au <b>BCI 2032</b> et à la <b>Superposition Quantique (QUBIT 2034)</b>, Pingu a purifié le site des Hallucinations IA et de la Singularité !</p>
        <div class="kps-victory-stats">
          <span>🤖 Menaces IA neutralisées : <b>${kills}</b></span>
          <span>🧠 Mots extraits (BCI) : <b>${wordsStolen}</b></span>
        </div>
        <div class="kps-victory-actions">
          <button id="kps-btn-continue" type="button">Continuer à explorer</button>
          <button id="kps-btn-quit-win" type="button">Quitter & restaurer le site</button>
        </div>
      </div>
    `;
    document.body.appendChild(victoryEl);
    victoryEl.querySelector('#kps-btn-continue').addEventListener('click', () => {
      victoryEl.remove();
      victoryEl = null;
    });
    victoryEl.querySelector('#kps-btn-quit-win').addEventListener('click', () => api.stop());
    notifyHud();
  }

  // --- BOUCLE TEMPS RÉEL ---
  function update(player) {
    if (invulnTimer > 0) invulnTimer--;
    if (nootCooldown > 0) {
      nootCooldown--;
      if (nootCooldown === 0) notifyHud();
    }

    const tuxEl = api.getTuxEl();

    // Suivi fluide du Clone Quantique (toujours décalé derrière l'épaule de Pingu)
    if (isQuantumActive()) {
      ensureQuantumClone();
      tuxEl?.classList.add('kps-overclocked');

      const docW = Math.max(document.documentElement.scrollWidth, window.innerWidth);
      const targetX = Math.max(0, Math.min(docW - player.w, player.x - player.facing * 56));
      const targetY = Math.max(10, player.y - 8);

      cloneState.x += (targetX - cloneState.x) * 0.16;
      cloneState.y += (targetY - cloneState.y) * 0.16;
      cloneState.facing = player.facing;
      cloneState.isSliding = player.isSliding;
      syncQuantumCloneDom();

      const secLeft = getQuantumSecondsLeft();
      if (secLeft !== lastQuantumSec) {
        lastQuantumSec = secLeft;
        notifyHud();
      }
    } else if (quantumCloneEl) {
      tuxEl?.classList.remove('kps-overclocked');
      removeQuantumClone();
      lastQuantumSec = 0;
      api.say('⚛️ Décohérence quantique : retour à un seul Pingu !', 1800);
      notifyHud();
    }

    tuxEl?.classList.toggle('kps-invuln', invulnTimer > 0);

    // 1. Collecte des orbes ⚛️ QUBIT 2034
    for (let i = powerups.length - 1; i >= 0; i--) {
      const pu = powerups[i];
      if (rectsOverlap(player, pu)) {
        pu.el.remove();
        powerups.splice(i, 1);
        activateQuantum(player);
        api.sound.playPowerup();
        spawnParticles(pu.x + 60, pu.y, '⚛️', '#c084fc', 14);
        api.say('⚛️ SUPERPOSITION QUANTIQUE ! Ton clone tire avec toi pendant 12s !', 3400);
      }
    }

    // 2. Projectiles mots
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life--;
      p.el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;

      let hit = false;
      for (let j = enemies.length - 1; j >= 0; j--) {
        if (rectsOverlap(p, enemies[j])) {
          damageEnemy(enemies[j], j, 1, p.word);
          hit = true;
          break;
        }
      }

      if (hit || p.life <= 0) {
        p.el.remove();
        projectiles.splice(i, 1);
      }
    }

    // 3. Ennemis IA & Boss
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];

      if (e.maxX > e.minX + 4) {
        e.x += e.vx;
        if (e.x <= e.minX) { e.x = e.minX; e.vx = e.baseSpeed; }
        if (e.x >= e.maxX) { e.x = e.maxX; e.vx = -e.baseSpeed; }
      }

      if (e.isAiCorruptor && e.corruptedList.length < 2) {
        e.corruptTimer--;
        if (e.corruptTimer <= 0) {
          e.corruptTimer = 170;
          triggerAiHallucination(e);
        }
      }

      if (e.isBoss) {
        e.shootTimer--;
        if (e.shootTimer <= 0) {
          e.shootTimer = 95;
          spawnBossShot(e, player);
        }
      }

      e.el.style.transform = `translate3d(${e.x}px, ${e.y}px, 0)`;

      if (rectsOverlap(player, e)) {
        if (player.isSliding) {
          damageEnemy(e, i, 2, 'SLIDE!');
          api.bounce(-9);
        } else if (invulnTimer === 0) {
          hurtPlayer(player, e.x);
        }
      }
    }

    // 4. Tirs du Boss
    for (let i = enemyShots.length - 1; i >= 0; i--) {
      const s = enemyShots[i];
      s.x += s.vx;
      s.y += s.vy;
      s.life--;
      s.el.style.transform = `translate3d(${s.x}px, ${s.y}px, 0)`;

      if (invulnTimer === 0 && rectsOverlap(player, s)) {
        hurtPlayer(player, s.x);
        s.el.remove();
        enemyShots.splice(i, 1);
      } else if (s.life <= 0) {
        s.el.remove();
        enemyShots.splice(i, 1);
      }
    }
  }

  function spawnBossShot(boss, player) {
    const layer = api.getLayer();
    if (!layer) return;
    const sx = boss.x + boss.w / 2;
    const sy = boss.y + boss.h / 2;
    const angle = Math.atan2((player.y + 20) - sy, (player.x + 20) - sx);
    const el = document.createElement('div');
    el.className = 'kps-boss-shot';
    el.textContent = Math.random() > 0.5 ? 'DEEPFAKE' : '500';
    layer.appendChild(el);
    enemyShots.push({ el, x: sx, y: sy, vx: Math.cos(angle) * 5.2, vy: Math.sin(angle) * 5.2, w: 54, h: 22, life: 160 });
  }

  function hurtPlayer(player, sourceX) {
    hp--;
    invulnTimer = 75;
    api.sound.playHurt();
    api.triggerGlitch();
    api.bounce(-10);
    player.vx = player.x < sourceX ? -8 : 8;

    if (hp <= 0) {
      hp = 3;
      api.say('Reboot express ! Pingu repart au combat ! 🔄', 2200);
    } else {
      api.say('Aïe ! Hallucination reçue !', 1200);
    }
    notifyHud();
  }

  function rectsOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function cleanup() {
    savedTextNodes.forEach((originalValue, node) => {
      node.nodeValue = originalValue;
    });
    savedTextNodes.clear();

    corruptedParents.forEach(p => p.classList.remove('kps-ai-corrupted', 'kps-ai-healed'));
    corruptedParents.clear();

    quantumEndTime = 0;
    lastQuantumSec = 0;
    removeQuantumClone();
    timelineBannerEl?.remove();
    timelineBannerEl = null;

    enemies.forEach(e => e.el.remove());
    projectiles.forEach(p => p.el.remove());
    enemyShots.forEach(s => s.el.remove());
    powerups.forEach(pu => pu.el.remove());
    victoryEl?.remove();

    enemies = [];
    projectiles = [];
    enemyShots = [];
    powerups = [];
    ammo = [];
    victoryEl = null;
  }

  return {
    start() {
      cleanup();
      kills = 0;
      wordsStolen = 0;
      hp = 3;
      invulnTimer = 0;
      quantumEndTime = 0;
      lastQuantumSec = 0;
      nootCooldown = 0;
      finished = false;
      startAct(1);
    },
    update,
    suckText,
    fireWord,
    nootShockwave,
    cleanup
  };
}