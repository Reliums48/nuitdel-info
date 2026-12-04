import { sound } from './sound.js';

const TUX_SVG = `
<svg viewBox="0 0 64 64" width="44" height="50" xmlns="http://www.w3.org/2000/svg">
  <rect x="12" y="24" width="8" height="18" rx="3" fill="#ef4444" />
  <rect x="10" y="28" width="3" height="10" rx="1" fill="#3b82f6" />
  <ellipse cx="32" cy="34" rx="19" ry="22" fill="#1e293b"/>
  <ellipse cx="32" cy="38" rx="12" ry="16" fill="#f8fafc"/>
  <ellipse cx="12" cy="28" rx="4" ry="7" fill="#ef4444" />
  <ellipse cx="52" cy="28" rx="4" ry="7" fill="#ef4444" />
  <path d="M12 26 C 12 10, 52 10, 52 26" fill="none" stroke="#ef4444" stroke-width="4" stroke-linecap="round" />
  <path d="M14 24 C 14 12, 50 12, 50 24" fill="none" stroke="#fca5a5" stroke-width="1.5" />
  <rect x="18" y="20" width="28" height="9" rx="3" fill="#06b6d4" stroke="#1d4ed8" stroke-width="1.5" />
  <rect x="22" y="22" width="6" height="2" rx="0.5" fill="#caf0f8" />
  <rect x="36" y="22" width="6" height="2" rx="0.5" fill="#caf0f8" />
  <circle cx="23" cy="26" r="1" fill="#3b82f6" />
  <circle cx="41" cy="26" r="1" fill="#3b82f6" />
  <polygon points="32,29 27,34 37,34" fill="#f59e0b" stroke="#d97706" stroke-width="1" />
  <ellipse cx="22" cy="54" rx="6" ry="3.5" fill="#f59e0b"/>
  <ellipse cx="42" cy="54" rx="6" ry="3.5" fill="#f59e0b"/>
  <path d="M32 38 L34 42 L30 42 Z" fill="#ef4444" />
  <circle cx="32" cy="45" r="1.5" fill="#3b82f6" />
</svg>`;

export function createPenguinEngine(hooks = {}) {
  let running = false;
  let rafId = null;
  let rescanTimer = null;
  let lastTime = 0;
  let lastDocHeight = 0;
  let solids = [];
  const cooldowns = new WeakMap();

  const keys = { left: false, right: false, up: false, down: false };
  const player = {
    x: 100, y: 100, w: 44, h: 50,
    vx: 0, vy: 0,
    facing: 1,
    onGround: false,
    onLadder: false,
    jumpsLeft: 2,
    coyoteTimer: 0,
    jetpackDelay: 0,
    isJetpacking: false,
    slideTimer: 0,
    slideCooldown: 0,
    isSliding: false
  };

  let layerEl, tuxEl, spriteEl, bubbleEl, jetFlameEl, bubbleTimeout;

  function resetKeys() {
    keys.left = false;
    keys.right = false;
    keys.up = false;
    keys.down = false;
  }

  function scanWorld() {
    const selectors = 'h1, h2, h3, h4, p, button, a, img, input, li, footer, [data-penguin]';
    const nodes = document.querySelectorAll(selectors);
    const list = [];

    for (const el of nodes) {
      if (el.closest('#kps-penguin-layer, #kps-hud, #kps-quest-bar, #kps-victory-modal') || el.id === 'kps-launcher') continue;
      if (el.classList.contains('kps-broken')) continue;

      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') continue;

      const rect = el.getBoundingClientRect();
      if (rect.width < 12 || rect.height < 8) continue;

      const tag = el.tagName.toLowerCase();
      if (rect.height > 400 && tag !== 'footer' && tag !== 'img') continue;

      list.push({
        el,
        type: el.dataset.penguin || classifyTag(el, tag),
        x: rect.left + window.scrollX,
        y: rect.top + window.scrollY,
        w: rect.width,
        h: rect.height
      });
    }
    solids = list;
    lastDocHeight = document.documentElement.scrollHeight;
  }

  function classifyTag(el, tag) {
    if (tag === 'footer') return 'goal';
    if (tag === 'button' || tag === 'a') return 'trampoline';
    if (tag === 'li') return 'ladder';
    if (tag === 'img') return 'breakable';
    if (tag === 'input' && el.type === 'checkbox') return 'switch';
    if (tag === 'input' && (el.type === 'text' || el.type === 'search')) return 'bridge-input';
    return 'platform';
  }

  function triggerGlitch() {
    const glitch = document.createElement('div');
    glitch.className = 'kps-glitch-overlay';
    document.body.appendChild(glitch);
    setTimeout(() => glitch.remove(), 450);
  }

  const api = {
    sound,
    triggerGlitch,
    getPlayer: () => player,
    getLayer: () => layerEl,
    getTuxEl: () => tuxEl,
    getSolids: () => solids,
    say(text, duration = 2500) {
      if (!bubbleEl) return;
      bubbleEl.textContent = text;
      bubbleEl.classList.add('kps-visible');
      clearTimeout(bubbleTimeout);
      bubbleTimeout = setTimeout(() => bubbleEl.classList.remove('kps-visible'), duration);
    },
    nootNoot() {
      sound.playNootNoot();
      api.say('NOOT NOOT ! 🐧', 1400);
      if (spriteEl) {
        spriteEl.classList.remove('kps-noot');
        void spriteEl.offsetWidth;
        spriteEl.classList.add('kps-noot');
      }
    },
    bounce(force = -15) {
      player.vy = force;
      player.onGround = false;
      player.jumpsLeft = 1;
      player.jetpackDelay = 10;
    },
    rescan: scanWorld,
    stop
  };

  function onKeyDown(e) {
    if (!running) return;
    const active = document.activeElement?.tagName;
    if (active === 'INPUT' || active === 'TEXTAREA') {
      if (e.key === 'Escape') document.activeElement.blur();
      return;
    }

    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
      e.preventDefault();
    }

    if (e.key === 'ArrowLeft' || e.key === 'q' || e.key === 'Q') keys.left = true;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
    if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keys.down = true;

    // Saut, double saut, puis maintien = Jetpack pour remonter n'importe où !
    if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'z' || e.key === 'Z') {
      keys.up = true;
      if (!e.repeat && !player.onLadder && (player.jumpsLeft > 0 || player.coyoteTimer > 0)) {
        const isDouble = player.jumpsLeft === 1 && player.coyoteTimer <= 0;
        player.vy = -12.5;
        player.onGround = false;
        player.coyoteTimer = 0;
        player.jumpsLeft = isDouble ? 0 : 1;
        player.jetpackDelay = 12;
        sound.playJump(isDouble);
      }
    }

    // Glissade (Shift ou C)
    if ((e.key === 'Shift' || e.key === 'c' || e.key === 'C') && !e.repeat) {
      if (player.slideCooldown <= 0 && player.slideTimer <= 0) {
        player.slideTimer = 20;
        player.slideCooldown = 32;
        player.vx = player.facing * 14.5;
        sound.playSlide();
      }
    }

    if ((e.key === 'e' || e.key === 'E') && !e.repeat) hooks.onAction?.('suck', player, api);
    if ((e.key === 'f' || e.key === 'F' || e.key === 'x' || e.key === 'X') && !e.repeat) hooks.onAction?.('fire', player, api);
    if ((e.key === 'n' || e.key === 'N') && !e.repeat) {
      api.nootNoot();
      hooks.onAction?.('noot', player, api);
    }

    if (e.key === 'Escape') stop();
  }

  function onKeyUp(e) {
    if (e.key === 'ArrowLeft' || e.key === 'q' || e.key === 'Q') keys.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
    if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keys.down = false;
    if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'z' || e.key === 'Z') keys.up = false;
  }

  function triggerCollision(block) {
    const now = performance.now();
    if (now - (cooldowns.get(block.el) || 0) < 350) return;
    cooldowns.set(block.el, now);
    hooks.onCollide?.(player, block, api);
  }

  function update(now) {
    if (!running) return;

    // Delta-time normalisé à 60 FPS (mouvements identiques sur 60Hz, 120Hz et 144Hz)
    const dt = lastTime ? Math.min((now - lastTime) / 16.667, 2) : 1;
    lastTime = now;

    const prevY = player.y;
    const isOver = tuxEl?.classList.contains('kps-overclocked');

    if (player.slideCooldown > 0) player.slideCooldown -= dt;
    if (player.coyoteTimer > 0) player.coyoteTimer -= dt;
    if (player.jetpackDelay > 0) player.jetpackDelay -= dt;

    // 1. Mouvement horizontal progressif et fluide (vraie inertie)
    if (player.slideTimer > 0) {
      player.slideTimer -= dt;
      player.isSliding = true;
      player.vx *= Math.pow(0.94, dt);
    } else {
      player.isSliding = false;
      const maxSpeed = isOver ? 8.8 : 6.6;
      const accel = player.onGround ? 1.0 : 0.7;
      const friction = player.onGround ? 0.82 : 0.91;

      if (keys.left) {
        player.vx = Math.max(player.vx - accel * dt, -maxSpeed);
        player.facing = -1;
      } else if (keys.right) {
        player.vx = Math.min(player.vx + accel * dt, maxSpeed);
        player.facing = 1;
      } else {
        player.vx *= Math.pow(friction, dt);
        if (Math.abs(player.vx) < 0.08) player.vx = 0;
      }
    }

    // 2. Échelles (<li>) + Jetpack libre pour remonter toute la page !
    player.onLadder = solids.some(b =>
      b.type === 'ladder' &&
      player.x + player.w > b.x && player.x < b.x + b.w &&
      player.y + player.h > b.y && player.y < b.y + b.h
    );

    player.isJetpacking = false;

    if (player.onLadder && (keys.up || keys.down)) {
      player.vy = keys.up ? -5.2 : 5.2;
      player.jumpsLeft = 2;
    } else if (player.onLadder && !keys.left && !keys.right) {
      player.vy *= Math.pow(0.7, dt);
    } else if (keys.up && !player.onGround && player.jetpackDelay <= 0) {
      // Maintenir Espace / Flèche Haut = Jetpack pour voler et remonter librement !
      player.vy = Math.max(player.vy - 1.15 * dt, -8.5);
      player.isJetpacking = true;
    } else {
      // Gravité douce (descend plus vite si on maintient Flèche Bas)
      const grav = keys.down ? 0.85 : 0.52;
      player.vy = Math.min(player.vy + grav * dt, 15);
    }

    player.x += player.vx * dt;
    player.y += player.vy * dt;

    // Limites du document (ne peut jamais sortir en haut ni sur les côtés)
    const maxX = Math.max(document.documentElement.scrollWidth - player.w, 0);
    const maxY = Math.max(document.documentElement.scrollHeight - player.h, window.innerHeight - player.h);
    if (player.x < 0) { player.x = 0; player.vx = 0; }
    if (player.x > maxX) { player.x = maxX; player.vx = 0; }
    if (player.y < 10) { player.y = 10; player.vy = Math.max(0, player.vy); }

    // 3. Collisions souples (maintenir Bas = traverse les blocs sans s'accrocher)
    const wasOnGround = player.onGround;
    player.onGround = false;

    for (const b of solids) {
      const overlapX = player.x + player.w > b.x + 6 && player.x < b.x + b.w - 6;
      if (!overlapX) continue;
      const overlapY = player.y + player.h > b.y && player.y < b.y + b.h;

      if (overlapY && (b.type === 'switch' || b.type === 'goal' || (b.type === 'breakable' && player.isSliding))) {
        triggerCollision(b);
      }

      if (
        !keys.down &&
        !player.isJetpacking &&
        player.vy >= 0 &&
        prevY + player.h <= b.y + 14 &&
        player.y + player.h >= b.y
      ) {
        player.y = b.y - player.h;
        player.vy = 0;
        player.onGround = true;
        player.jumpsLeft = 2;
        triggerCollision(b);
      }
    }

    // Sol tout en bas de la page
    if (player.y >= maxY) {
      player.y = maxY;
      player.vy = 0;
      player.onGround = true;
      player.jumpsLeft = 2;
    }

    // Coyote time : petite tolérance de saut juste après avoir quitté un bord
    if (wasOnGround && !player.onGround && player.vy >= 0) {
      player.coyoteTimer = 7;
    }

    hooks.onUpdate?.(player, api);

    // 4. Caméra fluide sans conflit avec un éventuel scroll-behavior: smooth du site
    const targetScrollY = Math.max(0, player.y - window.innerHeight * 0.45);
    const nextScrollY = window.scrollY + (targetScrollY - window.scrollY) * Math.min(0.14 * dt, 1);
    window.scrollTo({ top: nextScrollY, behavior: 'instant' });

    // 5. Rendu fluide (inclinaison naturelle selon la vitesse + flamme Jetpack)
    tuxEl.style.transform = `translate3d(${player.x}px, ${player.y}px, 0)`;
    spriteEl.classList.toggle('kps-flip', player.facing === -1);
    spriteEl.classList.toggle('kps-slide', player.isSliding);
    spriteEl.classList.toggle('kps-jetpack', player.isJetpacking);
    spriteEl.style.rotate = player.isSliding ? '0deg' : `${(player.vx * 1.5).toFixed(1)}deg`;
    if (jetFlameEl) jetFlameEl.classList.toggle('kps-flame-on', player.isJetpacking);

    rafId = requestAnimationFrame(update);
  }

  function start() {
    if (running) return;
    running = true;
    resetKeys();
    lastTime = 0;
    triggerGlitch();

    // Toujours repartir proprement en haut de la page entre deux parties
    window.scrollTo({ top: 0, behavior: 'instant' });

    layerEl = document.createElement('div');
    layerEl.id = 'kps-penguin-layer';
    layerEl.innerHTML = `
      <div id="kps-tux">
        <div class="kps-bubble"></div>
        <div class="kps-tux-sprite">${TUX_SVG}</div>
        <div class="kps-jet-flame"></div>
      </div>
    `;
    document.body.appendChild(layerEl);

    tuxEl = layerEl.querySelector('#kps-tux');
    spriteEl = layerEl.querySelector('.kps-tux-sprite');
    bubbleEl = layerEl.querySelector('.kps-bubble');
    jetFlameEl = layerEl.querySelector('.kps-jet-flame');

    player.x = Math.min(window.innerWidth / 2, 220);
    player.y = 60;
    player.vx = 0;
    player.vy = 0;
    player.slideTimer = 0;
    player.slideCooldown = 0;
    player.coyoteTimer = 0;
    player.jetpackDelay = 0;

    scanWorld();
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', resetKeys);
    window.addEventListener('resize', scanWorld);
    rescanTimer = setInterval(() => {
      if (document.documentElement.scrollHeight !== lastDocHeight) scanWorld();
    }, 1000);

    hooks.onStart?.(api);
    rafId = requestAnimationFrame(update);
  }

  function stop() {
    if (!running) return;
    running = false;
    resetKeys();
    cancelAnimationFrame(rafId);
    clearInterval(rescanTimer);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', resetKeys);
    window.removeEventListener('resize', scanWorld);
    hooks.onStop?.();
    layerEl?.remove();
  }

  return { start, stop, api };
}