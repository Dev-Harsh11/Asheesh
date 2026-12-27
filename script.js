/* =========================================================
   CUSTOMIZATION CONFIG
   Edit these paths/extensions anytime to match your files.
   ========================================================= */
const CONFIG = {
  // Candidate paths for the Main Photo (checked in order)
  mainPhotoCandidates: [
    'images/main photo.png',
    'images/main photo.jpg',
    'Main Photo.png',
    'main photo.png',
    'main photo.jpg',
  ],
  // Candidate patterns for the 30 gallery photos (checked in order)
  getPhotoCandidates: (index) => [
    `images/photo${index}.png`,
    `images/photo${index}.jpg`,
    `${index}.png`,
    `${index}.jpg`,
  ],
  totalPhotos: 30,
};

/* =========================================================
   HELPER: LOAD IMAGE WITH FALLBACK CANDIDATES
   ========================================================= */
function loadImageWithFallback(imgEl, candidates, onSuccess, onAllFail) {
  let idx = 0;
  function tryNext() {
    if (idx >= candidates.length) {
      if (onAllFail) onAllFail();
      return;
    }
    const src = candidates[idx++];
    const tester = new Image();
    tester.onload = () => {
      imgEl.src = src;
      if (onSuccess) onSuccess(src);
    };
    tester.onerror = tryNext;
    tester.src = src;
  }
  tryNext();
}

/* =========================================================
   OPTIONAL WEB AUDIO CHIME (MUTED BY DEFAULT)
   ========================================================= */
let soundEnabled = false;
let audioCtx = null;

function playChime(freq = 587.33) {
  if (!soundEnabled) return;
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.5, audioCtx.currentTime + 0.14);

    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.26);
  } catch (_) {
    // Ignore audio errors if blocked by browser policy
  }
}

const toggleSoundBtn = document.getElementById('toggle-sound-btn');
toggleSoundBtn.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  toggleSoundBtn.setAttribute('aria-pressed', String(soundEnabled));
  toggleSoundBtn.innerHTML = soundEnabled
    ? '🔊 <span class="btn-label">Sound: On</span>'
    : '🔇 <span class="btn-label">Sound: Off</span>';
  if (soundEnabled) playChime(659.25);
});

/* =========================================================
   1. SNOWFALL CANVAS
   ========================================================= */
const snowCanvas = document.getElementById('snow-canvas');
const snowCtx = snowCanvas.getContext('2d');
let snowEnabled = true;
let snowflakes = [];

function resizeCanvases() {
  snowCanvas.width = window.innerWidth;
  snowCanvas.height = window.innerHeight;
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}

function initSnow() {
  const count = Math.min(90, Math.floor(window.innerWidth / 16));
  snowflakes = Array.from({ length: count }, () => ({
    x: Math.random() * snowCanvas.width,
    y: Math.random() * snowCanvas.height,
    r: Math.random() * 2.2 + 0.8,
    speedY: Math.random() * 0.8 + 0.35,
    speedX: (Math.random() - 0.5) * 0.4,
    alpha: Math.random() * 0.55 + 0.2,
  }));
}

function drawSnow() {
  snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
  if (snowEnabled) {
    for (const f of snowflakes) {
      snowCtx.beginPath();
      snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      snowCtx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
      snowCtx.fill();

      f.y += f.speedY;
      f.x += f.speedX;
      if (f.y > snowCanvas.height) {
        f.y = -5;
        f.x = Math.random() * snowCanvas.width;
      }
      if (f.x > snowCanvas.width) f.x = 0;
      if (f.x < 0) f.x = snowCanvas.width;
    }
  }
  requestAnimationFrame(drawSnow);
}

const toggleSnowBtn = document.getElementById('toggle-snow-btn');
toggleSnowBtn.addEventListener('click', () => {
  snowEnabled = !snowEnabled;
  snowCanvas.style.opacity = snowEnabled ? '1' : '0';
  toggleSnowBtn.setAttribute('aria-pressed', String(snowEnabled));
  toggleSnowBtn.innerHTML = snowEnabled
    ? '❄️ <span class="btn-label">Snow: On</span>'
    : '❄️ <span class="btn-label">Snow: Off</span>';
  playChime(523.25);
});

/* =========================================================
   2. CONFETTI BURST CANVAS
   ========================================================= */
const confettiCanvas = document.getElementById('confetti-canvas');
const confettiCtx = confettiCanvas.getContext('2d');
let confettiPieces = [];

function launchConfetti(count = 110) {
  const colors = ['#f5b942', '#ff2a5f', '#ffffff', '#4ade80', '#60a5fa'];
  for (let i = 0; i < count; i++) {
    confettiPieces.push({
      x: window.innerWidth / 2 + (Math.random() - 0.5) * 260,
      y: window.innerHeight * 0.45 + (Math.random() - 0.5) * 120,
      vx: (Math.random() - 0.5) * 12,
      vy: Math.random() * -11 - 3,
      size: Math.random() * 7 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * 360,
      vRot: (Math.random() - 0.5) * 12,
      life: 1,
    });
  }
}

function drawConfetti() {
  confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  confettiPieces = confettiPieces.filter((p) => p.life > 0.02);

  for (const p of confettiPieces) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.28; // gravity
    p.rot += p.vRot;
    p.life -= 0.008;

    confettiCtx.save();
    confettiCtx.translate(p.x, p.y);
    confettiCtx.rotate((p.rot * Math.PI) / 180);
    confettiCtx.globalAlpha = Math.max(0, p.life);
    confettiCtx.fillStyle = p.color;
    confettiCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
    confettiCtx.restore();
  }
  requestAnimationFrame(drawConfetti);
}

/* =========================================================
   BACKGROUND MUSIC (audio/song.mp3 at 30% volume, looped)
   ========================================================= */
const bgMusic = document.getElementById('bg-music');
const musicPlayBtn = document.getElementById('music-play-btn');
const musicMuteBtn = document.getElementById('music-mute-btn');
bgMusic.volume = 0.3;

function updateMusicUI() {
  musicPlayBtn.textContent = bgMusic.paused ? '▶' : '⏸';
  musicMuteBtn.textContent = bgMusic.muted ? '🔇' : '🔊';
}

musicPlayBtn.addEventListener('click', () => {
  if (bgMusic.paused) {
    bgMusic.play().catch(() => {});
  } else {
    bgMusic.pause();
  }
  updateMusicUI();
});

musicMuteBtn.addEventListener('click', () => {
  bgMusic.muted = !bgMusic.muted;
  updateMusicUI();
});

/* =========================================================
   PREMIERE SPLASH SCREEN
   ========================================================= */
const premiereSplash = document.getElementById('premiere-splash');
const watchPremiereBtn = document.getElementById('watch-premiere-btn');

watchPremiereBtn.addEventListener('click', () => {
  premiereSplash.classList.add('hidden');
  launchConfetti(130);
  playChime(783.99);
  bgMusic.volume = 0.3;
  bgMusic.play().then(updateMusicUI).catch(() => {});
});

/* =========================================================
   FLOATING BACKGROUND FRAMED PHOTOS
   ========================================================= */
function initFloatingBgPhotos() {
  const layer = document.getElementById('floating-bg-layer');
  const sampleIndices = [2, 6, 11, 17, 22, 27];
  const positions = [
    { top: '8%', left: '4%', rot: '-8deg', dur: '19s', dx: '22px', dy: '-26px' },
    { top: '18%', right: '5%', rot: '6deg', dur: '22s', dx: '-18px', dy: '24px' },
    { top: '46%', left: '3%', rot: '5deg', dur: '20s', dx: '20px', dy: '20px' },
    { top: '55%', right: '4%', rot: '-6deg', dur: '24s', dx: '-24px', dy: '-20px' },
    { top: '78%', left: '8%', rot: '-4deg', dur: '18s', dx: '16px', dy: '-22px' },
    { top: '82%', right: '9%', rot: '7deg', dur: '21s', dx: '-16px', dy: '18px' },
  ];

  sampleIndices.forEach((photoNum, i) => {
    const pos = positions[i];
    const frame = document.createElement('div');
    frame.className = 'floating-frame';
    Object.assign(frame.style, {
      top: pos.top || 'auto',
      left: pos.left || 'auto',
      right: pos.right || 'auto',
    });
    frame.style.setProperty('--rot', pos.rot);
    frame.style.setProperty('--dur', pos.dur);
    frame.style.setProperty('--dx', pos.dx);
    frame.style.setProperty('--dy', pos.dy);

    const img = document.createElement('img');
    img.alt = '';
    loadImageWithFallback(img, CONFIG.getPhotoCandidates(photoNum), null, () => {
      frame.style.display = 'none';
    });

    frame.appendChild(img);
    layer.appendChild(frame);
  });
}

/* =========================================================
   3. MAIN PHOTO (3D TILT + LIGHTBOX)
   ========================================================= */
const mainPhotoCard = document.getElementById('main-photo-card');
const mainPhotoImg = document.getElementById('main-photo-img');
let resolvedMainPhotoSrc = '';

loadImageWithFallback(
  mainPhotoImg,
  CONFIG.mainPhotoCandidates,
  (src) => {
    resolvedMainPhotoSrc = src;
  },
  () => {
    mainPhotoImg.alt = 'Main Photo not found';
  }
);

mainPhotoCard.addEventListener('mousemove', (e) => {
  const rect = mainPhotoCard.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width - 0.5;
  const y = (e.clientY - rect.top) / rect.height - 0.5;
  mainPhotoCard.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 14}deg) scale(1.02)`;
});

mainPhotoCard.addEventListener('mouseleave', () => {
  mainPhotoCard.style.transform = 'rotateY(0deg) rotateX(0deg) scale(1)';
});

mainPhotoCard.addEventListener('click', () => {
  openLightbox(-1); // -1 represents Main Photo
});

/* =========================================================
   4. 3D CURVED CYLINDER SHOWCASE
   ========================================================= */
const MILESTONES = [
  {
    tag: 'YEAR 1',
    title: 'Hitting Record',
    desc: 'Starting from scratch, learning the ropes, and uploading those very first videos.',
  },
  {
    tag: 'YEAR 2–3',
    title: 'Edits & Sound Design',
    desc: 'Dialing in pacing, cuts, and sound effects so every second feels intentional.',
  },
  {
    tag: 'CREATIVE RISK',
    title: 'The Gawx-Style Era',
    desc: 'Not afraid to try bold, high-effort visual styles and pull them off.',
  },
  {
    tag: '@ASHEIT',
    title: 'Main Channel',
    desc: 'Home to the flagship projects, creative experiments, and 7 years of growth.',
  },
  {
    tag: '@ASHEESHIT',
    title: 'Second Channel',
    desc: 'More raw moments, side quests, and extra personality.',
  },
  {
    tag: 'YEAR 7',
    title: 'Still Creating',
    desc: 'Seven years strong—consistent, evolving, and inspiring everyone watching.',
  },
];

const cylinderRing = document.getElementById('cylinder-ring');
const cylinderStage = document.getElementById('cylinder-stage');
let cylAngle = 0;
let cylPaused = false;
let cylHovering = false;
let isDragging = false;
let dragStartX = 0;

function buildCylinder() {
  const count = MILESTONES.length;
  const radius = window.innerWidth < 600 ? 230 : 300;

  MILESTONES.forEach((m, i) => {
    const panel = document.createElement('div');
    panel.className = 'cylinder-panel';
    const angle = (360 / count) * i;
    panel.style.transform = `rotateY(${angle}deg) translateZ(${radius}px)`;
    panel.innerHTML = `
      <div>
        <span class="year-tag">${m.tag}</span>
        <h3>${m.title}</h3>
      </div>
      <p>${m.desc}</p>
    `;
    cylinderRing.appendChild(panel);
  });
}

function animateCylinder() {
  if (!cylPaused && !cylHovering && !isDragging) {
    cylAngle -= 0.18;
    cylinderRing.style.transform = `rotateY(${cylAngle}deg)`;
  }
  requestAnimationFrame(animateCylinder);
}

cylinderStage.addEventListener('mouseenter', () => { cylHovering = true; });
cylinderStage.addEventListener('mouseleave', () => { cylHovering = false; isDragging = false; });

cylinderStage.addEventListener('pointerdown', (e) => {
  isDragging = true;
  dragStartX = e.clientX;
});

window.addEventListener('pointermove', (e) => {
  if (!isDragging) return;
  const dx = e.clientX - dragStartX;
  dragStartX = e.clientX;
  cylAngle += dx * 0.35;
  cylinderRing.style.transform = `rotateY(${cylAngle}deg)`;
});

window.addEventListener('pointerup', () => { isDragging = false; });

document.getElementById('cyl-prev').addEventListener('click', () => {
  cylAngle += 60;
  cylinderRing.style.transform = `rotateY(${cylAngle}deg)`;
  playChime(440);
});

document.getElementById('cyl-next').addEventListener('click', () => {
  cylAngle -= 60;
  cylinderRing.style.transform = `rotateY(${cylAngle}deg)`;
  playChime(493.88);
});

const cylPauseBtn = document.getElementById('cyl-pause');
cylPauseBtn.addEventListener('click', () => {
  cylPaused = !cylPaused;
  cylPauseBtn.setAttribute('aria-pressed', String(cylPaused));
  cylPauseBtn.textContent = cylPaused ? '▶ Resume' : '⏸ Pause';
});

/* =========================================================
   5. DROP A HYPE BUTTON
   ========================================================= */
const hypeBtn = document.getElementById('hype-btn');
const hypeCountEl = document.getElementById('hype-count');
let hypeCount = 0;
const HYPE_EMOJIS = ['🎉', '🎂', '🔥', '❤️', '🎬'];

hypeBtn.addEventListener('click', (e) => {
  hypeCount += 1;
  hypeCountEl.textContent = hypeCount;
  playChime(587.33 + (hypeCount % 6) * 45);

  const rect = hypeBtn.getBoundingClientRect();
  for (let i = 0; i < 6; i++) {
    const span = document.createElement('span');
    span.className = 'floating-emoji';
    span.textContent = HYPE_EMOJIS[Math.floor(Math.random() * HYPE_EMOJIS.length)];
    span.style.left = `${rect.left + rect.width / 2 + (Math.random() - 0.5) * 140}px`;
    span.style.top = `${rect.top + (Math.random() - 0.5) * 30}px`;
    document.body.appendChild(span);
    setTimeout(() => span.remove(), 1600);
  }
});

/* =========================================================
   6. 30-PHOTO GALLERY & LIGHTBOX
   ========================================================= */
const galleryGrid = document.getElementById('gallery-grid');
const resolvedPhotos = new Array(CONFIG.totalPhotos).fill('');

function buildGallery() {
  for (let i = 1; i <= CONFIG.totalPhotos; i++) {
    const idx = i - 1;
    const item = document.createElement('div');
    item.className = 'gallery-item';
    item.tabIndex = 0;
    item.setAttribute('role', 'button');
    item.setAttribute('aria-label', `Open Frame ${i} of ${CONFIG.totalPhotos}`);
    item.style.setProperty('--tilt', `${((i % 5) - 2) * 2.4}deg`);

    const img = document.createElement('img');
    img.alt = `Asheesh Memory Frame ${i}`;
    img.loading = 'lazy';

    const label = document.createElement('span');
    label.className = 'frame-label';
    label.textContent = `Frame ${i}`;

    loadImageWithFallback(
      img,
      CONFIG.getPhotoCandidates(i),
      (src) => {
        resolvedPhotos[idx] = src;
      },
      () => {
        img.remove();
        const placeholder = document.createElement('div');
        placeholder.className = 'photo-placeholder';
        placeholder.innerHTML = `<span>Frame ${i}</span>Add photo${i}.png or .jpg`;
        item.prepend(placeholder);
      }
    );

    item.appendChild(img);
    item.appendChild(label);
    item.addEventListener('click', () => openLightbox(idx));
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(idx);
      }
    });

    galleryGrid.appendChild(item);
  }
}

// View Mode Toggle (Mosaic vs Polaroid)
const modeMosaicBtn = document.getElementById('mode-mosaic-btn');
const modePolaroidBtn = document.getElementById('mode-polaroid-btn');

modeMosaicBtn.addEventListener('click', () => {
  galleryGrid.classList.remove('mode-polaroid');
  galleryGrid.classList.add('mode-mosaic');
  modeMosaicBtn.classList.add('active');
  modePolaroidBtn.classList.remove('active');
  modeMosaicBtn.setAttribute('aria-selected', 'true');
  modePolaroidBtn.setAttribute('aria-selected', 'false');
});

modePolaroidBtn.addEventListener('click', () => {
  galleryGrid.classList.remove('mode-mosaic');
  galleryGrid.classList.add('mode-polaroid');
  modePolaroidBtn.classList.add('active');
  modeMosaicBtn.classList.remove('active');
  modePolaroidBtn.setAttribute('aria-selected', 'true');
  modeMosaicBtn.setAttribute('aria-selected', 'false');
});

// Lightbox
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');
let currentLightboxIdx = 0;

function openLightbox(idx) {
  currentLightboxIdx = idx;
  if (idx === -1) {
    lightboxImg.src = resolvedMainPhotoSrc || mainPhotoImg.src;
    lightboxCaption.textContent = 'FEATURED / MAIN FRAME';
  } else {
    const src = resolvedPhotos[idx];
    if (!src) return; // Don't open empty placeholder
    lightboxImg.src = src;
    lightboxCaption.textContent = `Frame ${idx + 1} / ${CONFIG.totalPhotos}`;
  }
  lightbox.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  lightbox.hidden = true;
  document.body.style.overflow = '';
}

function stepLightbox(dir) {
  if (currentLightboxIdx === -1) {
    openLightbox(dir > 0 ? 0 : CONFIG.totalPhotos - 1);
    return;
  }
  const next = (currentLightboxIdx + dir + CONFIG.totalPhotos) % CONFIG.totalPhotos;
  openLightbox(next);
}

document.getElementById('lightbox-close').addEventListener('click', closeLightbox);
document.getElementById('lightbox-backdrop').addEventListener('click', closeLightbox);
document.getElementById('lightbox-prev').addEventListener('click', () => stepLightbox(-1));
document.getElementById('lightbox-next').addEventListener('click', () => stepLightbox(1));

window.addEventListener('keydown', (e) => {
  if (lightbox.hidden) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') stepLightbox(-1);
  if (e.key === 'ArrowRight') stepLightbox(1);
});

/* =========================================================
   7. CLOSING ACTIONS (COPY LINK & REPLAY FX)
   ========================================================= */
const copyLinkBtn = document.getElementById('copy-link-btn');
copyLinkBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(window.location.href);
    const original = copyLinkBtn.textContent;
    copyLinkBtn.textContent = '✅ Link Copied!';
    setTimeout(() => { copyLinkBtn.textContent = original; }, 2000);
  } catch (_) {
    copyLinkBtn.textContent = '🔗 Copy from Address Bar';
  }
});

document.getElementById('replay-fx-btn').addEventListener('click', () => {
  snowEnabled = true;
  snowCanvas.style.opacity = '1';
  toggleSnowBtn.innerHTML = '❄️ <span class="btn-label">Snow: On</span>';
  launchConfetti(140);
  playChime(783.99);
});

/* =========================================================
   INIT
   ========================================================= */
window.addEventListener('resize', () => {
  resizeCanvases();
  initSnow();
});

resizeCanvases();
initSnow();
drawSnow();
drawConfetti();
initFloatingBgPhotos();
buildCylinder();
animateCylinder();
buildGallery();
