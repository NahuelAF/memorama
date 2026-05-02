/**
 * ============================================================
 * MEMORAMA ROMÁNTICO — script.js v2
 * ============================================================
 *
 * ÍNDICE DE CONFIGURACIÓN:
 *   🔐 Línea ~25   → SECRET_CODE         (código secreto)
 *   🖼️  Línea ~40   → CARD_IMAGES         (rutas de imágenes + frases por par)
 *   💌  Línea ~85   → FINAL_MESSAGE       (mensaje final)
 *   ⚡  Línea ~105  → EFFECT CONFIG       (velocidades, conteos)
 */

'use strict';

/* ============================================================
   ⚙️  CONFIGURACIÓN — EDITA AQUÍ
============================================================ */

/**
 * 🔐 CÓDIGO SECRETO (6 dígitos — tu fecha especial)
 * Ejemplo: "140624" = 14 de junio de 2024
 */
const SECRET_CODE = '010226';

/**
 * 🖼️  IMÁGENES Y FRASES POR PAR
 *
 * Pon tus fotos en una carpeta /img/ junto al index.html.
 * Cada objeto es un par de cartas. La `phrase` aparecerá
 * escrita sobre la foto cuando se encuentre el par.
 *
 * ✏️ Cambia src, alt y phrase para cada foto.
 */
const CARD_IMAGES = [
  {
    src:    'img/foto1.jpeg',
    alt:    'Nunca rendirse',
    phrase: 'Con vos aprendí a no rendirme nunca. ⭐💖',
  },
  {
    src:    'img/foto2.jpeg',
    alt:    'Luz constante',
    phrase: 'Tu esfuerzo siempre encuentra su luz. 🌙✨',
  },
  {
    src:    'img/foto3.jpeg',
    alt:    'Fuerza que inspira',
    phrase: 'Tu fuerza me enseña a seguir. 💪⭐',
  },
  {
    src:    'img/foto4.jpeg',
    alt:    'Mi lugar',
    phrase: 'En tu amor encontré fuerza. 💖🌙',
  },
  {
    src:    'img/foto5.jpeg',
    alt:    'Seguir adelante',
    phrase: 'Con vos, siempre vale intentar. 🔥⭐',
  },
  {
    src:    'img/foto6.jpeg',
    alt:    'Elegir intentar',
    phrase: 'Caer y seguir, eso me enseñaste. 💫💪',
  },
  {
    src:    'img/foto7.jpeg',
    alt:    'Lo que sos',
    phrase: 'Sos fuerza y corazón. 💖⭐',
  },
  {
    src:    'img/foto8.jpeg',
    alt:    'Siempre un poco más',
    phrase: 'Siempre un paso más, con vos. 🌙💛',
  },
];

/**
 * 💌 MENSAJE FINAL
 * Aparece escrito dentro de la carta al completar el juego.
 * Usa \n para saltos de línea.
 *
 * ✏️ PERSONALIZA completamente este mensaje.
 */
const FINAL_MESSAGE =
  `Sabía que lo lograrías.\n\n` +
  `Tu sonrisa ilumina hasta los días más grises, ` +
  `cada vez que te veo recuerdo porque todo vale la pena.\n` +
  `Admiro tu esfuerzo, la constancia con la que das lo mejor, ` +
  `y cómo transformás los pequeños intentos en grandes logros.\n` +
  `Gracias por ser tan auténtica, por tus gestos y por esa risa que me calma.\n\n` +
  `Te amo más de lo que estas palabras alcanzan. 💖💖💖`;

/* ============================================================
   ⚡ AJUSTES DE EFECTOS
============================================================ */
const TYPING_SPEED_MS      = 36;   // ms por carácter (mensaje final)
const MODAL_TYPING_SPEED   = 72;   // ms por carácter (frase del par)
const FLOATING_HEARTS      = 45;   // corazones en pantalla final
const BG_PARTICLE_COUNT    = window.innerWidth < 600 ? 120 : 210; // partículas de fondo

/* ============================================================
   🗂️  ESTADO
============================================================ */
const state = {
  flippedCards:  [],
  matchedPairs:  0,
  attempts:      0,
  isLocked:      false,
  timerInterval: null,
  timerSeconds:  0,
  gameStarted:   false,
  musicPlaying:  false,
};

/* ============================================================
   📌  DOM
============================================================ */
const $ = id => document.getElementById(id);

const dom = {
  lockScreen:       $('lock-screen'),
  gameScreen:       $('game-screen'),
  finalScreen:      $('final-screen'),
  secretInput:      $('secret-input'),
  codeDots:         $('code-dots'),
  errorMsg:         $('error-msg'),
  unlockBtn:        $('unlock-btn'),
  lockBody:         $('lock-body'),
  gameBoard:        $('game-board'),
  attemptsCount:    $('attempts-count'),
  timerDisplay:     $('timer-display'),
  pairsFound:       $('pairs-found'),
  // Modal
  pairModal:        $('pair-modal'),
  modalBackdrop:    $('pair-modal-backdrop'),
  modalConfetti:    $('modal-confetti'),
  pairModalImg:     $('pair-modal-img'),
  overlayPhrase:    $('overlay-phrase'),
  overlayCursor:    document.querySelector('.overlay-cursor'),
  modalContinueBtn: $('modal-continue-btn'),
  polaroidFrame:    $('polaroid-frame'),
  polaroidLabelTxt: $('polaroid-label-text'),
  // Final
  typingText:       $('typing-text'),
  typingCursor:     document.querySelector('.typing-cursor'),
  overlayCursor:    document.querySelector('.overlay-cursor'),
  finalAttempts:    $('final-attempts'),
  finalTime:        $('final-time'),
  replayBtn:        $('replay-btn'),
  envelope:         $('envelope'),
  envelopeFlapTop:  $('envelope-flap-top'),
  letterCard:       $('letter-card'),
  heartsContainer:  $('hearts-container'),
  confettiCanvas:   $('confetti-canvas'),
  bgCanvas:         $('bg-canvas'),
  musicBtn:         $('music-btn'),
  musicIcon:        $('music-icon'),
  bgMusic:          $('bg-music'),
};

/* ============================================================
   🚀  INIT
============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  initBackground();
  initCodeDots();
  initLockScreen();
  initMusicBtn();
});

/* ============================================================
   🌸  FONDO MASIVO DE PARTÍCULAS
   Partículas más densas, más variadas, con distintos tamaños
   y trayectorias suavizadas para efecto Premium
============================================================ */
function initBackground() {
  const canvas = dom.bgCanvas;
  const ctx    = canvas.getContext('2d');
  const pts    = [];

  // Símbolos románticos variados
  const SYMBOLS = ['♥','♡','✦','✧','✿','❀','✸','·','★','✺','❋','✱','✲'];

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  // Crear partícula con propiedades ricas
  function mkParticle(randomY) {
    const layer = Math.random(); // 0=fondo/lento, 1=frente/rápido → parallax visual
    return {
      x:        Math.random() * canvas.width,
      y:        randomY ? Math.random() * canvas.height : canvas.height + 30,
      symbol:   SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
      size:     layer * 16 + 5,
      speedY:   layer * 0.8 + 0.12,
      speedX:   (Math.random() - 0.5) * (layer * 0.6 + 0.1),
      opacity:  layer * 0.4 + 0.06,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.022 * (layer + 0.3),
      wobble:   Math.random() * Math.PI * 2,   // fase del wobble horizontal
      wobbleAmp:Math.random() * 0.5 + 0.1,    // amplitud del wobble
      hue:      Math.random() * 35 + 320,      // rosa/magenta range
      sat:      Math.random() * 20 + 60,
      lig:      Math.random() * 18 + 60,
    };
  }

  for (let i = 0; i < BG_PARTICLE_COUNT; i++) pts.push(mkParticle(true));

  let frame = 0;

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    frame++;

    pts.forEach((p, i) => {
      p.y        -= p.speedY;
      p.wobble   += 0.018;
      p.x        += p.speedX + Math.sin(p.wobble) * p.wobbleAmp;
      p.rotation += p.rotSpeed;

      if (p.y < -35) {
        pts[i] = mkParticle(false);
        return;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = p.opacity;
      ctx.fillStyle   = `hsl(${p.hue},${p.sat}%,${p.lig}%)`;
      ctx.font        = `${p.size}px serif`;
      ctx.textAlign   = 'center';
      ctx.textBaseline= 'middle';
      ctx.fillText(p.symbol, 0, 0);
      ctx.restore();
    });

    requestAnimationFrame(animate);
  }

  animate();
}

/* ============================================================
   🔐  LOCK SCREEN
============================================================ */
function initCodeDots() {
  dom.codeDots.innerHTML = '';
  for (let i = 0; i < 6; i++) {
    const d = document.createElement('div');
    d.className = 'code-dot';
    dom.codeDots.appendChild(d);
  }
}

function initLockScreen() {
  const inp  = dom.secretInput;
  const dots = dom.codeDots;

  dots.addEventListener('click', () => { inp.focus(); dots.classList.add('focused'); });
  dots.setAttribute('tabindex', '0');
  dots.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') inp.focus(); });

  inp.addEventListener('input', () => {
    const val = inp.value.replace(/\D/g, '').slice(0, 6);
    inp.value = val;
    updateDots(val);
    clearErr();
    if (val.length === 6) validateCode(val);
  });

  inp.addEventListener('blur', () => dots.classList.remove('focused'));

  dom.unlockBtn.addEventListener('click', () => {
    const val = inp.value.replace(/\D/g, '');
    if (val.length < 6) { showErr('Ingresa los 6 dígitos 💕'); shake(); return; }
    validateCode(val);
  });

  inp.addEventListener('keydown', e => { if (e.key === 'Enter') dom.unlockBtn.click(); });

  setTimeout(() => { inp.focus(); dots.classList.add('focused'); }, 700);
}

function updateDots(v) {
  dom.codeDots.querySelectorAll('.code-dot').forEach((d, i) => {
    d.classList.toggle('filled', i < v.length);
  });
}

function validateCode(code) {
  if (code === SECRET_CODE) {
    dom.lockBody.classList.add('unlocked');
    clearErr();
    setTimeout(() => { transitionTo(dom.lockScreen, dom.gameScreen); initGame(); }, 680);
  } else {
    showErr('Código incorrecto, intenta de nuevo 💔');
    shake();
    setTimeout(() => { dom.secretInput.value = ''; updateDots(''); }, 620);
  }
}

function showErr(m) { dom.errorMsg.textContent = m; }
function clearErr()  { dom.errorMsg.textContent = ''; }
function shake() {
  dom.codeDots.classList.remove('error');
  void dom.codeDots.offsetWidth;
  dom.codeDots.classList.add('error');
  setTimeout(() => dom.codeDots.classList.remove('error'), 600);
}

/* ============================================================
   🎬  TRANSICIÓN DE PANTALLAS
============================================================ */
function transitionTo(from, to) {
  from.classList.add('exit');
  setTimeout(() => {
    from.classList.remove('active', 'exit');
    to.classList.add('active');
  }, 420);
}

/* ============================================================
   🃏  JUEGO
============================================================ */
function initGame() {
  Object.assign(state, {
    flippedCards: [], matchedPairs: 0, attempts: 0,
    isLocked: false, gameStarted: false, timerSeconds: 0,
  });
  clearInterval(state.timerInterval);
  updateStats();
  dom.timerDisplay.textContent = '00:00';
  renderBoard();
}

function renderBoard() {
  dom.gameBoard.innerHTML = '';
  const deck = shuffle([...CARD_IMAGES, ...CARD_IMAGES]);
  deck.forEach((img, i) => dom.gameBoard.appendChild(mkCard(img, i)));
}

function mkCard(img, index) {
  const card = document.createElement('div');
  card.className = 'memory-card';
  card.setAttribute('role', 'button');
  card.setAttribute('tabindex', '0');
  card.setAttribute('aria-label', 'Carta oculta');
  card.dataset.src    = img.src;
  card.dataset.alt    = img.alt;
  card.dataset.phrase = img.phrase;
  card.style.setProperty('--i', index);

  card.innerHTML = `
    <div class="card-inner">
      <div class="card-face card-back">
        <div class="card-back-pattern">
          <span class="card-back-heart">💕</span>
        </div>
      </div>
      <div class="card-face card-front">
        <img src="${img.src}" alt="${img.alt}" loading="lazy" decoding="async"
          onerror="this.parentElement.style.background='linear-gradient(135deg,#fce4ec,#f8bbd0)'" />
      </div>
    </div>`;

  card.addEventListener('click', () => flipCard(card));
  card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flipCard(card); } });
  return card;
}

function flipCard(card) {
  if (
    state.isLocked ||
    card.classList.contains('flipped') ||
    card.classList.contains('matched') ||
    state.flippedCards.length >= 2
  ) return;

  if (!state.gameStarted) { state.gameStarted = true; startTimer(); }

  card.classList.add('flipped');
  card.setAttribute('aria-label', card.dataset.alt);
  state.flippedCards.push(card);
  playFlipSound();

  if (state.flippedCards.length === 2) {
    state.attempts++;
    updateStats();
    state.isLocked = true;

    const [a, b] = state.flippedCards;
    if (a.dataset.src === b.dataset.src) {
      handleMatch(a, b);
    } else {
      handleMismatch(a, b);
    }
  }
}

function handleMatch(a, b) {
  state.matchedPairs++;
  state.flippedCards = [];

  a.classList.add('matched');
  b.classList.add('matched');
  a.setAttribute('aria-label', 'Par encontrado: ' + a.dataset.alt);
  b.setAttribute('aria-label', 'Par encontrado: ' + b.dataset.alt);

  updateStats();

  // 🌟 MOSTRAR MODAL CON LA FOTO Y LA FRASE
  setTimeout(() => {
    openPairModal(a.dataset.src, a.dataset.alt, a.dataset.phrase);
  }, 350);
}

function handleMismatch(a, b) {
  setTimeout(() => {
    a.classList.remove('flipped');
    b.classList.remove('flipped');
    a.setAttribute('aria-label', 'Carta oculta');
    b.setAttribute('aria-label', 'Carta oculta');
    state.flippedCards = [];
    state.isLocked = false;
  }, 980);
}

/* ============================================================
   🖼️  MODAL DE PAR ENCONTRADO
   — La foto se "revela" como un polaroid con la frase escrita
============================================================ */
function openPairModal(src, alt, phrase) {
  // Configurar imagen
  dom.pairModalImg.src = src;
  dom.pairModalImg.alt = alt;
  dom.overlayPhrase.textContent = '';
  // Reset cursor to visible
  if (dom.overlayCursor) {
    dom.overlayCursor.style.transition = '';
    dom.overlayCursor.style.opacity = '1';
    dom.overlayCursor.style.display = 'inline';
  }

  // Configurar etiqueta inferior
  dom.polaroidLabelTxt.textContent = alt;

  // Mostrar modal
  dom.pairModal.removeAttribute('hidden');
  document.body.style.overflow = 'hidden';

  // Lanzar mini confetti del modal
  launchModalConfetti();

  // Escribir la frase sobre la foto con delay para que entre la animación
  setTimeout(() => {
    typeOnPhoto(phrase, () => {
      // Al terminar de escribir, el cursor desaparece suavemente
      if (dom.overlayCursor) {
        setTimeout(() => {
          dom.overlayCursor.style.transition = 'opacity 0.5s';
          dom.overlayCursor.style.opacity = '0';
        }, 1400);
      }
    });
  }, 750);

  // Cerrar al hacer click en backdrop o botón
  dom.modalContinueBtn.onclick = closePairModal;
  dom.modalBackdrop.onclick    = closePairModal;
}

function closePairModal() {
  const content = dom.pairModal.querySelector('.pair-modal-content');
  if (content) {
    content.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
    content.style.opacity    = '0';
    content.style.transform  = 'scale(0.9) translateY(20px)';
  }

  if (dom.modalBackdrop) {
    dom.modalBackdrop.style.transition = 'opacity 0.3s ease';
    dom.modalBackdrop.style.opacity    = '0';
  }

  setTimeout(() => {
    dom.pairModal.setAttribute('hidden', '');
    document.body.style.overflow = '';

    // Limpiar COMPLETAMENTE el canvas de confetti del modal
    // para que no deje residuos visuales en móviles Android
    if (dom.modalConfetti) {
      const ctx = dom.modalConfetti.getContext('2d');
      ctx.clearRect(0, 0, dom.modalConfetti.width, dom.modalConfetti.height);
      dom.modalConfetti.width = 1; // forzar reset de contexto
      dom.modalConfetti.height = 1;
    }

    // Reset estilos
    if (content) {
      content.style.opacity = '';
      content.style.transform = '';
      content.style.transition = '';
    }
    if (dom.modalBackdrop) { dom.modalBackdrop.style.opacity = ''; }

    // Desbloquear el juego
    state.isLocked = false;

    // Si ya están todos los pares, ir a pantalla final
    if (state.matchedPairs === CARD_IMAGES.length) {
      setTimeout(handleGameComplete, 300);
    }
  }, 320);
}

/** Escribir la frase sobre la foto, carácter por carácter */
function typeOnPhoto(text, onDone) {
  const el     = dom.overlayPhrase;
  const cursor = dom.overlayCursor;
  el.textContent = '';
  // Make cursor visible while typing
  if (cursor) { cursor.style.opacity = '1'; cursor.style.display = 'inline'; }
  let i = 0;

  function next() {
    if (i < text.length) {
      el.textContent += text[i++];
      const delay = MODAL_TYPING_SPEED + (Math.random() * 25 - 12);
      setTimeout(next, delay);
    } else {
      if (onDone) onDone();
    }
  }

  next();
}

/** Mini confetti dentro del modal */
function launchModalConfetti() {
  const canvas = dom.modalConfetti;
  if (!canvas) return;
  const ctx    = canvas.getContext('2d');

  // Always resize fresh (canvas may have been reset to 1x1 on close)
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;

  const COLORS = ['#f06292','#f9a8c9','#e91e8c','#ffffff','#ffcdd2','#ffd6e8','#f48fb1'];
  const pieces = [];
  for (let i = 0; i < 70; i++) {
    pieces.push({
      x:       Math.random() * canvas.width,
      y:       canvas.height * 0.3 + Math.random() * canvas.height * 0.4,
      w:       Math.random() * 8 + 4,
      h:       Math.random() * 5 + 2,
      color:   COLORS[Math.floor(Math.random() * COLORS.length)],
      vx:      (Math.random() - 0.5) * 5,
      vy:      -(Math.random() * 4 + 2),
      rot:     Math.random() * 360,
      rotV:    (Math.random() - 0.5) * 8,
      opacity: 1,
      gravity: 0.12,
    });
  }

  let f = 0;
  function step() {
    if (f >= 120) { ctx.clearRect(0, 0, canvas.width, canvas.height); return; }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach(p => {
      p.x   += p.vx;
      p.y   += p.vy;
      p.vy  += p.gravity;
      p.rot += p.rotV;
      if (f > 60) p.opacity -= 0.016;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot * Math.PI / 180);
      ctx.globalAlpha = Math.max(0, p.opacity);
      ctx.fillStyle   = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    f++;
    requestAnimationFrame(step);
  }
  step();
}

/* ============================================================
   ⏱️  TIMER Y STATS
============================================================ */
function startTimer() {
  state.timerInterval = setInterval(() => {
    state.timerSeconds++;
    const m = String(Math.floor(state.timerSeconds / 60)).padStart(2, '0');
    const s = String(state.timerSeconds % 60).padStart(2, '0');
    dom.timerDisplay.textContent = `${m}:${s}`;
  }, 1000);
}

function updateStats() {
  dom.attemptsCount.textContent = state.attempts;
  dom.pairsFound.textContent    = state.matchedPairs;
}

/* ============================================================
   🎉  FIN DEL JUEGO
============================================================ */
function handleGameComplete() {
  clearInterval(state.timerInterval);

  dom.finalAttempts.textContent = state.attempts;
  dom.finalTime.textContent     = dom.timerDisplay.textContent;

  transitionTo(dom.gameScreen, dom.finalScreen);

  // Efectos visuales
  setTimeout(() => {
    launchMainConfetti();
    spawnHearts();
  }, 400);

  // Animación del sobre: abrir solapa → carta sale
  setTimeout(() => animateEnvelope(), 500);

  // Botón replay
  dom.replayBtn.addEventListener('click', handleReplay, { once: true });
}

function handleReplay() {
  dom.heartsContainer.innerHTML    = '';
  dom.typingText.textContent       = '';
  dom.timerDisplay.textContent     = '00:00';

  // Reset cursor
  const cursor = dom.typingCursor;
  if (cursor) { cursor.style.transition = ''; cursor.style.opacity = '1'; cursor.style.display = 'inline'; }

  // Reset envelope state
  dom.letterCard.style.transition  = 'none';
  dom.letterCard.classList.remove('revealed');
  dom.envelopeFlapTop.classList.remove('open');
  if (dom.envelope) dom.envelope.style.perspective = '';

  transitionTo(dom.finalScreen, dom.gameScreen);
  setTimeout(() => { initGame(); }, 500);
}

/* ============================================================
   💌  ANIMACIÓN DEL SOBRE
   DOM order: carta (arriba) → sobre (abajo)
   Tiempos más lentos y cinematográficos
============================================================ */
function animateEnvelope() {
  const flap   = dom.envelopeFlapTop;
  const letter = dom.letterCard;
  const env    = dom.envelope;

  if (env) env.style.perspective = '700px';

  // 1. Pausa breve, luego la solapa se abre lentamente (1.4s CSS)
  setTimeout(() => {
    flap.classList.add('open');
  }, 300);

  // 2. La carta empieza a subir cuando la solapa lleva ~0.8s abierta
  setTimeout(() => {
    letter.classList.add('revealed'); // 1.6s CSS transition
  }, 1000);

  // 3. Escribir mensaje cuando la carta ya está totalmente visible
  setTimeout(() => {
    typeMessage(FINAL_MESSAGE);
  }, 2800);
}

/* ============================================================
   ✍️  TYPING EFFECT — MENSAJE FINAL
============================================================ */
function typeMessage(msg) {
  const el     = dom.typingText;
  const cursor = dom.typingCursor;
  el.textContent = '';
  // Cursor is inline — just ensure it's visible
  if (cursor) { cursor.style.display = 'inline'; cursor.style.opacity = '1'; }

  let i = 0;
  function next() {
    if (i < msg.length) {
      el.textContent += msg[i++];
      const delay = msg[i - 1] === '\n'
        ? TYPING_SPEED_MS * 7
        : TYPING_SPEED_MS + (Math.random() * 22 - 11);
      setTimeout(next, delay);
    } else {
      // Fade out cursor once done
      setTimeout(() => {
        if (cursor) { cursor.style.transition = 'opacity 0.6s'; cursor.style.opacity = '0'; }
      }, 2500);
    }
  }
  next();
}

/* ============================================================
   🎊  CONFETTI PRINCIPAL (pantalla final)
============================================================ */
function launchMainConfetti() {
  const canvas = dom.confettiCanvas;
  const ctx    = canvas.getContext('2d');
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;

  const COLORS = [
    '#f06292','#f48fb1','#fce4ec','#f9a8c9',
    '#ff8a80','#ffcdd2','#e91e8c','#ffffff','#ffd6e8','#c2185b',
  ];
  const pieces = [];
  const N = window.innerWidth < 600 ? 120 : 220;

  for (let i = 0; i < N; i++) {
    const isHeart = Math.random() < 0.2;
    pieces.push({
      x:       Math.random() * canvas.width,
      y:       -Math.random() * canvas.height * 0.5 - 10,
      w:       Math.random() * 11 + 4,
      h:       Math.random() * 7 + 3,
      color:   COLORS[Math.floor(Math.random() * COLORS.length)],
      vx:      (Math.random() - 0.5) * 3.5,
      vy:      Math.random() * 3.5 + 1.5,
      rot:     Math.random() * 360,
      rotV:    (Math.random() - 0.5) * 7,
      opacity: Math.random() * 0.4 + 0.6,
      isHeart,
    });
  }

  let frame = 0;
  const MAX  = 340;

  function step() {
    if (frame >= MAX) { ctx.clearRect(0, 0, canvas.width, canvas.height); return; }
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    pieces.forEach(p => {
      p.x   += p.vx;
      p.y   += p.vy;
      p.rot += p.rotV;
      if (frame > MAX * 0.65) p.opacity -= 0.004;
      if (p.y > canvas.height + 20) { p.y = -20; p.x = Math.random() * canvas.width; }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot * Math.PI / 180);
      ctx.globalAlpha = Math.max(0, p.opacity);

      if (p.isHeart) {
        ctx.font = `${p.w * 1.8}px serif`;
        ctx.fillText('♥', 0, 0);
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      ctx.restore();
    });

    frame++;
    requestAnimationFrame(step);
  }
  step();
}

/* ============================================================
   💖  CORAZONES FLOTANTES
============================================================ */
function spawnHearts() {
  const c = dom.heartsContainer;
  c.innerHTML = '';
  const EMOJIS = ['💖','💕','🌸','✨','💗','💝','🌺','💞','🌷','✦','♥','💓'];

  for (let i = 0; i < FLOATING_HEARTS; i++) {
    setTimeout(() => {
      const el       = document.createElement('span');
      el.className   = 'floating-heart';
      el.textContent = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];

      const size = Math.random() * 1.6 + 0.7;
      const dur  = Math.random() * 5 + 5;
      const left = Math.random() * 100;

      el.style.cssText = `
        left: ${left}%;
        font-size: ${size}rem;
        animation-duration: ${dur}s;
      `;

      c.appendChild(el);
      setTimeout(() => el.remove(), dur * 1000 + 300);
    }, i * 160);
  }
}

/* ============================================================
   🔊  SONIDO DE FLIP (Web Audio API)
============================================================ */
let audioCtx = null;

function playFlipSound() {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();

    const osc  = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(480, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(700, audioCtx.currentTime + 0.09);

    gain.gain.setValueAtTime(0.07, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.2);

    osc.start(audioCtx.currentTime);
    osc.stop(audioCtx.currentTime + 0.2);
  } catch (e) { /* silenciar */ }
}

/* ============================================================
   🎵  MÚSICA
============================================================ */
function initMusicBtn() {
  const btn   = dom.musicBtn;
  const audio = dom.bgMusic;
  if (!btn || !audio) return;

  btn.addEventListener('click', () => {
    if (state.musicPlaying) {
      audio.pause();
      state.musicPlaying = false;
      dom.musicIcon.textContent = '🎵';
      btn.classList.remove('playing');
    } else {
      audio.volume = 0.32;
      audio.play()
        .then(() => {
          state.musicPlaying = true;
          dom.musicIcon.textContent = '🔇';
          btn.classList.add('playing');
        })
        .catch(() => console.info('Agrega music.mp3 para activar la música.'));
    }
  });
}

/* ============================================================
   🌐  RESIZE
============================================================ */
window.addEventListener('resize', () => {
  if (dom.confettiCanvas) {
    dom.confettiCanvas.width  = window.innerWidth;
    dom.confettiCanvas.height = window.innerHeight;
  }
  if (dom.modalConfetti) {
    dom.modalConfetti.width  = window.innerWidth;
    dom.modalConfetti.height = window.innerHeight;
  }
}, { passive: true });

/* ============================================================
   🔀  FISHER-YATES SHUFFLE
============================================================ */
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* Touch fix para iOS */
document.addEventListener('touchstart', () => {}, { passive: true });