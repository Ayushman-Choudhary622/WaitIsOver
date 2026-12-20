/* =====================================================================
 * AyuEdu — WaitIsOver Launch Experience
 * Phase 1: Countdown to 4:50:00 PM IST (Dec 20, 2026)
 * Phase 2: Looping Launch Video (4:50:00 PM – 5:00:00 PM IST)
 * Phase 3: Grand Launch Reveal + Party Poppers (5:00:00 PM IST+)
 * Optional preview override: ?preview=countdown | video | live
 * ===================================================================== */

(function () {
  'use strict';

  const OFFICIAL_URL = 'https://ayuedu3.vercel.app';
  const PAGE_LOAD_TS = Date.now();

  // Exact IST timestamps for Dec 20, 2026
  const PREMIERE_START = Date.parse('2026-12-20T16:50:00+05:30'); // 4:50 PM IST
  const LAUNCH_TIME = Date.parse('2026-12-20T17:00:00+05:30');    // 5:00 PM IST
  const PROGRESS_BASELINE = Date.parse('2026-12-20T14:45:00+05:30');

  const params = new URLSearchParams(window.location.search);
  const previewMode = (params.get('preview') || '').toLowerCase();

  // Elements
  const phaseCountdown = document.getElementById('phase-countdown');
  const phaseVideo = document.getElementById('phase-video');
  const phaseLive = document.getElementById('phase-live');

  const cdHours = document.getElementById('cd-hours');
  const cdMinutes = document.getElementById('cd-minutes');
  const cdSeconds = document.getElementById('cd-seconds');
  const cdProgress = document.getElementById('cd-progress');
  const vidCountdown = document.getElementById('vid-countdown');
  const istClock = document.getElementById('ist-clock');

  const launchVideo = document.getElementById('launch-video');
  const unmuteOverlay = document.getElementById('unmute-overlay');

  const globalSoundBtn = document.getElementById('global-sound-btn');
  const globalSoundIcon = document.getElementById('global-sound-icon');
  const globalSoundLabel = document.getElementById('global-sound-label');
  const cdSoundBtn = document.getElementById('cd-sound-btn');
  const vidSoundBtn = document.getElementById('vid-sound-btn');

  const toastEl = document.getElementById('toast');
  const videoModal = document.getElementById('video-modal');
  const modalVideo = document.getElementById('modal-video');

  let currentPhase = null;
  let userSoundEnabled = false;
  let audioCtx = null;
  let prevSecStr = '';
  let toastTimer = null;
  let confettiInterval = null;

  // ==================== AMBIENT STARS ====================
  (function initStars() {
    const layer = document.getElementById('stars-layer');
    if (!layer) return;
    const count = window.innerWidth < 600 ? 28 : 48;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const s = document.createElement('span');
      s.className = 'star-dot';
      const size = (Math.random() * 2.4 + 1.2).toFixed(1);
      s.style.width = `${size}px`;
      s.style.height = `${size}px`;
      s.style.left = `${(Math.random() * 100).toFixed(2)}%`;
      s.style.top = `${(Math.random() * 100).toFixed(2)}%`;
      s.style.setProperty('--dur', `${(Math.random() * 3.5 + 2.5).toFixed(2)}s`);
      s.style.setProperty('--delay', `${(-Math.random() * 4).toFixed(2)}s`);
      frag.appendChild(s);
    }
    layer.appendChild(frag);
  })();

  // ==================== TOAST ====================
  function showToast(msg, duration = 2600) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), duration);
  }

  // ==================== WEB AUDIO CELEBRATION SFX ====================
  function ensureAudioCtx() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    } catch {
      return null;
    }
  }

  function playPopSound() {
    if (!userSoundEnabled) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Crisp party-popper snap (filtered noise burst)
    const bufferSize = Math.floor(ctx.sampleRate * 0.14);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.16));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.Q.setValueAtTime(0.9, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);

    // Subtle sparkle chime
    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = 'triangle';
    const note = [587.33, 659.25, 783.99, 880, 1046.5][Math.floor(Math.random() * 5)];
    osc.frequency.setValueAtTime(note, now + 0.02);
    osc.frequency.exponentialRampToValueAtTime(note * 1.15, now + 0.18);
    oGain.gain.setValueAtTime(0.07, now + 0.02);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(oGain);
    oGain.connect(ctx.destination);
    osc.start(now + 0.02);
    osc.stop(now + 0.26);
  }

  function playLaunchFanfare() {
    if (!userSoundEnabled) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51]; // C5 E5 G5 C6 E6
    notes.forEach((freq, i) => {
      const t = now + i * 0.085;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.72);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.75);
    });
  }

  function updateSoundUI() {
    globalSoundBtn.setAttribute('aria-pressed', String(userSoundEnabled));
    globalSoundBtn.classList.toggle('sound-on', userSoundEnabled);
    globalSoundIcon.textContent = userSoundEnabled ? '🔊' : '🔇';
    globalSoundLabel.textContent = userSoundEnabled ? 'Sound On' : 'Enable Sound';
    if (cdSoundBtn) {
      cdSoundBtn.querySelector('span').textContent = userSoundEnabled
        ? '✅ Premiere Sound Ready'
        : '🔔 Turn On Premiere Sound';
    }
    if (vidSoundBtn) {
      vidSoundBtn.querySelector('span').textContent =
        userSoundEnabled && !launchVideo.muted ? '🔇 Mute Video' : '🔊 Unmute Video';
    }
  }

  function toggleSound(forceOn) {
    userSoundEnabled = typeof forceOn === 'boolean' ? forceOn : !userSoundEnabled;
    if (userSoundEnabled) {
      ensureAudioCtx();
      if (currentPhase === 'video') {
        launchVideo.muted = false;
        launchVideo.play().catch(() => {});
        unmuteOverlay.hidden = true;
      }
      playPopSound();
      showToast('🔊 Sound enabled! You’re ready for the premiere.');
    } else {
      launchVideo.muted = true;
      showToast('🔇 Sound muted');
    }
    updateSoundUI();
  }

  // ==================== PARTY POPPER & CONFETTI ENGINE ====================
  const canvas = document.getElementById('confetti-canvas');
  const ctx2d = canvas.getContext('2d');
  let particles = [];
  let rafId = null;

  const COLORS = [
    '#38bdf8', '#2563eb', '#60a5fa',
    '#facc15', '#fb923c', '#f472b6',
    '#34d399', '#a78bfa', '#ffffff',
  ];

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  function spawnParticle(x, y, vx, vy, opts = {}) {
    const shapes = ['ribbon', 'ribbon', 'circle', 'star', 'square'];
    particles.push({
      x,
      y,
      vx,
      vy,
      size: opts.size || (Math.random() * 6 + 5),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      shape: opts.shape || shapes[Math.floor(Math.random() * shapes.length)],
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.28,
      tilt: Math.random() * Math.PI * 2,
      vTilt: Math.random() * 0.14 + 0.08,
      gravity: opts.gravity || 0.24,
      drag: opts.drag || 0.985,
      alpha: 1,
      decay: opts.decay || (Math.random() * 0.004 + 0.0045),
    });
  }

  function popCannon(side, count = 58, power = 1) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const originX = side === 'left' ? 12 : side === 'right' ? w - 12 : w * 0.5;
    const originY = side === 'center' ? h * 0.28 : h * 0.92;

    for (let i = 0; i < count; i++) {
      let angle;
      if (side === 'left') {
        angle = (-Math.PI * 0.44) + (Math.random() - 0.42) * 0.72;
      } else if (side === 'right') {
        angle = (-Math.PI * 0.56) + (Math.random() - 0.58) * 0.72;
      } else {
        angle = Math.random() * Math.PI * 2;
      }
      const speed = (Math.random() * 11 + 8.5) * power * (side === 'center' ? 0.85 : 1);
      spawnParticle(
        originX,
        originY,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed,
        {
          gravity: side === 'center' ? 0.18 : 0.26,
          drag: 0.982,
          decay: Math.random() * 0.0038 + 0.0032,
        }
      );
    }
    startLoop();
  }

  function burstAt(x, y, count = 42) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 9 + 3;
      spawnParticle(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed - 3.5);
    }
    playPopSound();
    startLoop();
  }

  function fireDualPoppers(count = 64, power = 1.05, sound = true) {
    popCannon('left', count, power);
    popCannon('right', count, power);
    if (sound) playPopSound();
  }

  function fireGrandCelebration() {
    playLaunchFanfare();
    fireDualPoppers(85, 1.18, false);
    setTimeout(() => fireDualPoppers(75, 1.05, true), 420);
    setTimeout(() => popCannon('center', 95, 1.15), 880);
    setTimeout(() => fireDualPoppers(65, 1.1, false), 1550);

    // Keep gentle festive confetti falling periodically while on the reveal page
    clearInterval(confettiInterval);
    confettiInterval = setInterval(() => {
      if (document.hidden || currentPhase !== 'live') return;
      const w = window.innerWidth;
      for (let i = 0; i < 6; i++) {
        spawnParticle(
          Math.random() * w,
          -14,
          (Math.random() - 0.5) * 2.2,
          Math.random() * 2.6 + 1.8,
          { gravity: 0.06, drag: 0.996, decay: 0.0022 }
        );
      }
      startLoop();
    }, 320);
  }

  function drawStar(c, r) {
    c.beginPath();
    for (let i = 0; i < 5; i++) {
      const a1 = (i * 2 * Math.PI) / 5 - Math.PI / 2;
      const a2 = a1 + Math.PI / 5;
      c.lineTo(Math.cos(a1) * r, Math.sin(a1) * r);
      c.lineTo(Math.cos(a2) * (r * 0.45), Math.sin(a2) * (r * 0.45));
    }
    c.closePath();
    c.fill();
  }

  function stepParticles() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx2d.clearRect(0, 0, w, h);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vx *= p.drag;
      p.vy *= p.drag;
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vRot;
      p.tilt += p.vTilt;
      p.alpha -= p.decay;

      if (p.alpha <= 0 || p.y > h + 40) {
        particles.splice(i, 1);
        continue;
      }

      ctx2d.save();
      ctx2d.globalAlpha = Math.max(0, Math.min(1, p.alpha));
      ctx2d.translate(p.x, p.y);
      ctx2d.rotate(p.rot);
      ctx2d.fillStyle = p.color;

      if (p.shape === 'ribbon') {
        const wScale = Math.max(0.2, Math.abs(Math.cos(p.tilt)));
        ctx2d.fillRect((-p.size * 0.9) * wScale, -p.size * 0.35, p.size * 1.8 * wScale, p.size * 0.7);
      } else if (p.shape === 'circle') {
        ctx2d.beginPath();
        ctx2d.arc(0, 0, p.size * 0.48, 0, Math.PI * 2);
        ctx2d.fill();
      } else if (p.shape === 'star') {
        drawStar(ctx2d, p.size * 0.68);
      } else {
        ctx2d.fillRect(-p.size * 0.45, -p.size * 0.45, p.size * 0.9, p.size * 0.9);
      }
      ctx2d.restore();
    }

    if (particles.length > 0) {
      rafId = requestAnimationFrame(stepParticles);
    } else {
      rafId = null;
    }
  }

  function startLoop() {
    if (!rafId) {
      rafId = requestAnimationFrame(stepParticles);
    }
  }

  // ==================== TIME & PHASE MANAGEMENT ====================
  function getNowPhase(nowTs) {
    if (previewMode === 'countdown') return 'countdown';
    if (previewMode === 'video') return 'video';
    if (previewMode === 'live') return 'live';
    if (nowTs < PREMIERE_START) return 'countdown';
    if (nowTs < LAUNCH_TIME) return 'video';
    return 'live';
  }

  function formatISTClock(ts) {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }).format(new Date(ts));
  }

  function pad2(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, '0');
  }

  function startPremiereVideo() {
    launchVideo.loop = true;
    launchVideo.currentTime = 0;

    if (userSoundEnabled) {
      launchVideo.muted = false;
      launchVideo.play().then(() => {
        unmuteOverlay.hidden = true;
        updateSoundUI();
      }).catch(() => {
        launchVideo.muted = true;
        launchVideo.play().catch(() => {});
        unmuteOverlay.hidden = false;
        updateSoundUI();
      });
    } else {
      // Try unmuted first; fall back cleanly to muted + glowing Tap for Sound button
      launchVideo.muted = false;
      launchVideo.play().then(() => {
        userSoundEnabled = true;
        unmuteOverlay.hidden = true;
        updateSoundUI();
      }).catch(() => {
        launchVideo.muted = true;
        launchVideo.play().catch(() => {});
        unmuteOverlay.hidden = false;
        updateSoundUI();
      });
    }
  }

  function switchPhase(nextPhase, isInitial) {
    if (currentPhase === nextPhase) return;
    currentPhase = nextPhase;

    phaseCountdown.hidden = nextPhase !== 'countdown';
    phaseVideo.hidden = nextPhase !== 'video';
    phaseLive.hidden = nextPhase !== 'live';

    if (nextPhase === 'countdown') {
      launchVideo.pause();
      clearInterval(confettiInterval);
      if (isInitial) {
        setTimeout(() => fireDualPoppers(38, 0.85, false), 450);
      }
    } else if (nextPhase === 'video') {
      clearInterval(confettiInterval);
      startPremiereVideo();
      fireDualPoppers(58, 1.0, userSoundEnabled);
      if (!isInitial) {
        showToast('🎬 It’s 4:50 PM! Launch film premiere is LIVE!');
      }
    } else if (nextPhase === 'live') {
      launchVideo.pause();
      unmuteOverlay.hidden = true;
      fireGrandCelebration();
      if (!isInitial) {
        showToast('🎉 5:00 PM IST — THE WAIT IS OVER!');
      }
    }
  }

  function tick() {
    const now = Date.now();
    istClock.textContent = `IST ${formatISTClock(now)}`;

    const targetPhase = getNowPhase(now);
    if (currentPhase !== targetPhase) {
      switchPhase(targetPhase, currentPhase === null);
    }

    if (currentPhase === 'countdown') {
      const remaining = previewMode === 'countdown'
        ? Math.max(0, 7245000 - ((now - PAGE_LOAD_TS) % 7245000)) // 02:00:45 live demo tick
        : Math.max(0, PREMIERE_START - now);

      const totalSec = Math.ceil(remaining / 1000);
      const h = Math.floor(totalSec / 3600);
      const m = Math.floor((totalSec % 3600) / 60);
      const s = totalSec % 60;

      const sStr = pad2(s);
      cdHours.textContent = pad2(h);
      cdMinutes.textContent = pad2(m);
      cdSeconds.textContent = sStr;

      if (sStr !== prevSecStr) {
        prevSecStr = sStr;
        cdSeconds.classList.add('tick');
        setTimeout(() => cdSeconds.classList.remove('tick'), 150);
      }

      const span = Math.max(1, PREMIERE_START - PROGRESS_BASELINE);
      const pct = previewMode === 'countdown'
        ? 38
        : Math.max(5, Math.min(100, ((now - PROGRESS_BASELINE) / span) * 100));
      cdProgress.style.width = `${pct.toFixed(1)}%`;

      // Preload video smoothly when within 3 minutes of premiere
      if (remaining < 180000 && launchVideo.preload !== 'auto') {
        launchVideo.preload = 'auto';
        launchVideo.load();
      }
    } else if (currentPhase === 'video') {
      const rem = previewMode === 'video'
        ? Math.max(0, 600000 - ((now - PAGE_LOAD_TS) % 600000)) // 10:00 live demo tick
        : Math.max(0, LAUNCH_TIME - now);
      const sec = Math.ceil(rem / 1000);
      vidCountdown.textContent = `${pad2(Math.floor(sec / 60))}:${pad2(sec % 60)}`;
    }
  }

  // Ensure looping never stalls during Phase 2
  launchVideo.addEventListener('ended', () => {
    if (currentPhase === 'video') {
      launchVideo.currentTime = 0;
      launchVideo.play().catch(() => {});
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && currentPhase === 'video' && launchVideo.paused) {
      launchVideo.play().catch(() => {});
    }
  });

  // ==================== EVENT HANDLERS ====================
  globalSoundBtn.addEventListener('click', () => toggleSound());
  if (cdSoundBtn) cdSoundBtn.addEventListener('click', () => toggleSound(true));
  if (vidSoundBtn) {
    vidSoundBtn.addEventListener('click', () => {
      if (launchVideo.muted) {
        toggleSound(true);
      } else {
        toggleSound(false);
      }
    });
  }

  unmuteOverlay.addEventListener('click', () => {
    userSoundEnabled = true;
    ensureAudioCtx();
    launchVideo.muted = false;
    launchVideo.play().catch(() => {});
    unmuteOverlay.hidden = true;
    updateSoundUI();
    showToast('🔊 Audio ON — enjoy the premiere!');
  });

  document.getElementById('floating-pop-btn').addEventListener('click', () => fireDualPoppers(68, 1.12, true));
  document.getElementById('cd-pop-btn').addEventListener('click', () => fireDualPoppers(66, 1.08, true));
  document.getElementById('vid-pop-btn').addEventListener('click', () => fireDualPoppers(56, 1.0, true));
  document.getElementById('live-pop-btn').addEventListener('click', () => {
    fireDualPoppers(82, 1.18, true);
    setTimeout(() => popCannon('center', 72, 1.05), 320);
  });

  // Copy official link
  document.getElementById('copy-link-btn').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(OFFICIAL_URL);
      showToast('📋 Link copied! Share AyuEdu with friends 🎉');
    } catch {
      const tmp = document.createElement('textarea');
      tmp.value = OFFICIAL_URL;
      document.body.appendChild(tmp);
      tmp.select();
      document.execCommand('copy');
      tmp.remove();
      showToast('📋 Link copied! Share AyuEdu with friends 🎉');
    }
    fireDualPoppers(34, 0.85, true);
  });

  // Replay Launch Film modal
  document.getElementById('replay-video-btn').addEventListener('click', () => {
    videoModal.hidden = false;
    modalVideo.currentTime = 0;
    modalVideo.muted = false;
    modalVideo.play().catch(() => {});
  });

  function closeModal() {
    videoModal.hidden = true;
    modalVideo.pause();
  }
  document.getElementById('close-modal-btn').addEventListener('click', closeModal);
  videoModal.addEventListener('click', (e) => {
    if (e.target === videoModal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !videoModal.hidden) closeModal();
  });

  // Clicking on empty background pops a cute confetti burst!
  document.addEventListener('click', (e) => {
    if (e.target.closest('button, a, video, .modal-card, .reveal-card, .countdown-card')) return;
    burstAt(e.clientX, e.clientY, 26);
  });

  // Boot!
  updateSoundUI();
  tick();
  setInterval(tick, 250);
})();
