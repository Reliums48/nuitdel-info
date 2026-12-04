import { createPenguinEngine } from './engine.js';
import { createCombatSystem } from './combat.js';

let hudEl = null;
let questBarEl = null;
let launcherEl = null;
let controlsCardEl = null;
let controlsDockTimer = null;
let combat = null;
let fragments = 0;
const imageHits = new WeakMap();

const engine = createPenguinEngine({
  onStart(api) {
    fragments = 0;
    showHud();
    showControlsCard();
    api.nootNoot();
    bindDynamicInputs(api);

    combat = createCombatSystem(api, updateCombatHud);
    combat.start();
  },

  onUpdate(player) {
    combat?.update(player);
  },

  onAction(action, player) {
    if (action === 'suck') combat?.suckText(player);
    if (action === 'fire') combat?.fireWord(player);
    if (action === 'noot') combat?.nootShockwave(player);
  },

  onCollide(player, block, api) {
    const { el, type } = block;

    if (type === 'trampoline') {
      api.bounce(-16);
      api.sound.playBoing();
      el.classList.remove('kps-boing');
      void el.offsetWidth;
      el.classList.add('kps-boing');
    }

    if (type === 'switch') {
      el.checked = !el.checked;
      api.sound.playSwitch();
      if (el.checked) {
        fragments++;
        api.say('Interrupteur activé ! (+1 fragment)', 1600);
      }
    }

    if (type === 'breakable') {
      const hits = player.isSliding ? 2 : (imageHits.get(el) || 0) + 1;
      imageHits.set(el, hits);
      api.sound.playBreak();

      if (hits === 1) {
        el.classList.add('kps-cracked');
        api.bounce(-9);
      } else {
        el.classList.add('kps-broken');
        fragments++;
        api.rescan();
        api.say(player.isSliding ? 'SMASH en glissade ! 💥' : 'Image détruite !', 1500);
      }
    }

    if (type === 'bridge-input') {
      api.say('Tape dans ce champ pour allonger le pont !', 2000);
    }
  },

  onStop() {
    clearTimeout(controlsDockTimer);
    combat?.cleanup();
    combat = null;
    hudEl?.remove();
    questBarEl?.remove();
    hudEl = null;
    questBarEl = null;
    controlsCardEl = null;

    document.querySelectorAll('.kps-broken, .kps-cracked').forEach(el => {
      el.classList.remove('kps-broken', 'kps-cracked');
      imageHits.delete(el);
    });
    document.querySelectorAll('input[data-kps-bound="1"]').forEach(input => {
      input.style.width = '';
    });

    if (launcherEl) launcherEl.style.display = 'flex';
  }
});

function bindDynamicInputs(api) {
  document.querySelectorAll('input[type="text"], input[type="search"]').forEach(input => {
    if (input.dataset.kpsBound) return;
    input.dataset.kpsBound = '1';
    input.addEventListener('input', () => {
      const newWidth = Math.min(140 + input.value.length * 14, 550);
      input.style.width = `${newWidth}px`;
      api.rescan();
    });
  });
}

function showHud() {
  questBarEl = document.createElement('div');
  questBarEl.id = 'kps-quest-bar';
  questBarEl.textContent = '📜 Préparation de la Vague 1...';
  document.body.appendChild(questBarEl);

  hudEl = document.createElement('div');
  hudEl.id = 'kps-hud';
  hudEl.innerHTML = `
    <div class="kps-hud-row">
      <span id="kps-hp">❤️❤️❤️</span>
      <span id="kps-ammo">🧠 BCI : <i>vide ([E])</i></span>
      <span id="kps-overclock"></span>
      <button id="kps-quit" type="button">Quitter</button>
    </div>
  `;
  document.body.appendChild(hudEl);
  hudEl.querySelector('#kps-quit').addEventListener('click', () => engine.stop());
}

// Cadre récapitulatif des touches : s'ouvre au centre puis glisse sur le côté
function showControlsCard() {
  if (!hudEl) return;

  controlsCardEl = document.createElement('div');
  controlsCardEl.id = 'kps-controls-card';
  controlsCardEl.innerHTML = `
    <div class="kps-ctrl-header">
      <span>🎮 COMMANDES DE PINGU</span>
      <button id="kps-ctrl-toggle" type="button" title="Plier / Déplier">−</button>
    </div>
    <div class="kps-ctrl-list">
      <div><kbd>←</kbd> <kbd>→</kbd> ou <kbd>Q</kbd> <kbd>D</kbd> <span>Se déplacer</span></div>
      <div><kbd>Espace</kbd> / <kbd>↑</kbd> <span>Sauter · <b>Maintenir = Jetpack</b></span></div>
      <div><kbd>↓</kbd> / <kbd>S</kbd> <span>Descendre / Traverser les blocs</span></div>
      <div><kbd>Shift</kbd> / <kbd>C</kbd> <span>Glissade Smash 💥</span></div>
      <div><kbd>E</kbd> <span>🧠 BCI 2032 : Aspirer le texte HTML</span></div>
      <div><kbd>F</kbd> / <kbd>X</kbd> <span>🔫 Tirer les mots aspirés</span></div>
      <div><kbd>N</kbd> <span>🐧 Onde de choc NOOT NOOT</span></div>
      <div><kbd>Échap</kbd> <span>Quitter & restaurer le site</span></div>
    </div>
    <button id="kps-ctrl-ok" type="button">C'est parti ! (Mettre sur le côté)</button>
  `;

  // Placé dans #kps-hud pour que le moteur de collision l'ignore automatiquement
  hudEl.appendChild(controlsCardEl);

  const dockToSide = () => {
    if (!controlsCardEl) return;
    clearTimeout(controlsDockTimer);
    controlsCardEl.classList.add('kps-ctrl-docked');
  };

  controlsCardEl.querySelector('#kps-ctrl-ok').addEventListener('click', dockToSide);
  controlsCardEl.querySelector('#kps-ctrl-toggle').addEventListener('click', (e) => {
    const collapsed = controlsCardEl.classList.toggle('kps-ctrl-collapsed');
    e.currentTarget.textContent = collapsed ? '+' : '−';
  });

  // Se range automatiquement sur le côté après 6 secondes
  controlsDockTimer = setTimeout(dockToSide, 6000);
}

function updateCombatHud(state) {
  if (questBarEl) questBarEl.textContent = state.quest;
  const hpEl = document.getElementById('kps-hp');
  const ammoEl = document.getElementById('kps-ammo');
  const overEl = document.getElementById('kps-overclock');

  if (hpEl) hpEl.textContent = '❤️'.repeat(state.hp) + '🖤'.repeat(Math.max(0, 3 - state.hp));
  if (ammoEl) {
    if (state.ammo.length === 0) {
      ammoEl.innerHTML = '🧠 BCI : <i>vide ([E])</i>';
    } else {
      const preview = state.ammo.slice(0, 3).map(w => `<code>${w}</code>`).join(' ');
      const extra = state.ammo.length > 3 ? ` +${state.ammo.length - 3}` : '';
      ammoEl.innerHTML = `🧠 ${preview}${extra}`;
    }
  }
  if (overEl) {
    overEl.textContent = state.quantum > 0 ? `⚛️ QUANTIQUE ${state.quantum}s` : '';
  }
}

function mountLauncher() {
  launcherEl = document.createElement('button');
  launcherEl.id = 'kps-launcher';
  launcherEl.type = 'button';
  launcherEl.textContent = '🐧 Lancer Pingu';
  launcherEl.addEventListener('click', () => {
    launcherEl.style.display = 'none';
    engine.start();
  });
  document.body.appendChild(launcherEl);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountLauncher);
} else {
  mountLauncher();
}