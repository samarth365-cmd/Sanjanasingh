// ============================================================
// Sanjana Bhabhi's Birthday Surprise — interactions
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------
     1. Ambient floating hearts / sparkles (opening + throughout)
  --------------------------------------------------------- */
  const petalCanvas = document.getElementById('petal-canvas');
  const pctx = petalCanvas.getContext('2d');
  let petals = [];
  const petalGlyphs = ['❤️', '✨', '🌸'];

  function resizePetalCanvas(){
    petalCanvas.width = window.innerWidth;
    petalCanvas.height = window.innerHeight;
  }
  resizePetalCanvas();
  window.addEventListener('resize', resizePetalCanvas);

  function makePetal(){
    return {
      x: Math.random() * petalCanvas.width,
      y: petalCanvas.height + 40 + Math.random() * 200,
      size: 12 + Math.random() * 14,
      speed: 0.35 + Math.random() * 0.6,
      drift: (Math.random() - 0.5) * 0.6,
      glyph: petalGlyphs[Math.floor(Math.random() * petalGlyphs.length)],
      opacity: 0.35 + Math.random() * 0.4,
      sway: Math.random() * Math.PI * 2
    };
  }

  const PETAL_COUNT = prefersReducedMotion ? 0 : (window.innerWidth < 500 ? 10 : 16);
  for (let i = 0; i < PETAL_COUNT; i++){
    const p = makePetal();
    p.y = Math.random() * petalCanvas.height; // spread initial positions
    petals.push(p);
  }

  function animatePetals(){
    pctx.clearRect(0, 0, petalCanvas.width, petalCanvas.height);
    petals.forEach(p => {
      p.y -= p.speed;
      p.sway += 0.02;
      p.x += Math.sin(p.sway) * 0.4 + p.drift * 0.2;
      if (p.y < -40){
        Object.assign(p, makePetal());
        p.y = petalCanvas.height + 20;
      }
      pctx.globalAlpha = p.opacity;
      pctx.font = `${p.size}px sans-serif`;
      pctx.fillText(p.glyph, p.x, p.y);
    });
    pctx.globalAlpha = 1;
    if (!prefersReducedMotion) requestAnimationFrame(animatePetals);
  }
  if (!prefersReducedMotion) animatePetals();

  /* ---------------------------------------------------------
     2. Opening -> Surprise reveal + confetti
  --------------------------------------------------------- */
  const openBtn = document.getElementById('open-btn');
  const openingScreen = document.getElementById('opening');
  const surprise = document.getElementById('surprise');

  openBtn.addEventListener('click', () => {
    openingScreen.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
    openingScreen.style.opacity = '0';
    openingScreen.style.transform = 'translateY(-24px)';

    setTimeout(() => {
      openingScreen.style.display = 'none';
      surprise.classList.remove('hidden');
      window.scrollTo(0, 0);
      launchConfetti();
      revealFirstBlock();
      initScrollReveal();
    }, 650);
  });

  function revealFirstBlock(){
    const first = document.querySelector('.reveal-block');
    if (first) requestAnimationFrame(() => first.classList.add('in-view'));
  }

  /* ---------------------------------------------------------
     3. Scroll-triggered reveal for each section
  --------------------------------------------------------- */
  function initScrollReveal(){
    const blocks = document.querySelectorAll('.reveal-block');
    if ('IntersectionObserver' in window){
      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting){
            entry.target.classList.add('in-view');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.18 });
      blocks.forEach(b => io.observe(b));
    } else {
      blocks.forEach(b => b.classList.add('in-view'));
    }
  }

  /* ---------------------------------------------------------
     4. Lightweight confetti animation
  --------------------------------------------------------- */
  function launchConfetti(){
    if (prefersReducedMotion) return;
    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas.getContext('2d');

    function resize(){
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
    }
    resize();

    const colors = ['#E88AA0', '#C15C74', '#C9A15E', '#FFE1E9', '#FFFFFF'];
    const pieces = [];
    const count = window.innerWidth < 500 ? 60 : 100;

    for (let i = 0; i < count; i++){
      pieces.push({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * canvas.height * 0.5,
        w: 6 + Math.random() * 6,
        h: 8 + Math.random() * 8,
        color: colors[Math.floor(Math.random() * colors.length)],
        speedY: 2 + Math.random() * 3,
        speedX: (Math.random() - 0.5) * 2,
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 10
      });
    }

    let frame = 0;
    const maxFrames = 220;

    function tick(){
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach(p => {
        p.y += p.speedY;
        p.x += p.speedX;
        p.rotation += p.rotSpeed;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      frame++;
      if (frame < maxFrames){
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    tick();
    window.addEventListener('resize', resize, { once: true });
  }

  /* ---------------------------------------------------------
     5. Soft original piano-style melody via Web Audio API
        (no external audio files — generated in-browser)
  --------------------------------------------------------- */
  let audioCtx = null;
  let isPlaying = false;
  let melodyTimeouts = [];
  const musicBtn = document.getElementById('music-btn');
  const musicBtnText = document.getElementById('music-btn-text');

  // A gentle, simple melody in C major pentatonic-ish scale (soft & warm)
  const melody = [
    { note: 'C4', beat: 1 },
    { note: 'E4', beat: 1 },
    { note: 'G4', beat: 1 },
    { note: 'E4', beat: 1 },
    { note: 'A4', beat: 1 },
    { note: 'G4', beat: 1 },
    { note: 'E4', beat: 2 },
    { note: 'D4', beat: 1 },
    { note: 'E4', beat: 1 },
    { note: 'G4', beat: 1 },
    { note: 'F4', beat: 1 },
    { note: 'D4', beat: 1 },
    { note: 'C4', beat: 2 },
  ];

  const noteFreq = {
    'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23,
    'G4': 392.00, 'A4': 440.00, 'B4': 493.88, 'C5': 523.25
  };

  function playNote(freq, startTime, duration, ctx){
    // Soft piano-like tone: layered sine + triangle with gentle envelope
    const gainNode = ctx.createGain();
    gainNode.connect(ctx.destination);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = freq;

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = freq * 2; // soft overtone

    const oscGain2 = ctx.createGain();
    oscGain2.gain.value = 0.06;

    osc1.connect(gainNode);
    osc2.connect(oscGain2);
    oscGain2.connect(gainNode);

    const peak = 0.16;
    gainNode.gain.setValueAtTime(0.0001, startTime);
    gainNode.gain.exponentialRampToValueAtTime(peak, startTime + 0.04);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.05);
    osc2.stop(startTime + duration + 0.05);
  }

  function scheduleMelodyLoop(){
    if (!audioCtx || !isPlaying) return;
    const beatDuration = 0.62; // seconds per beat — slow & peaceful
    let t = audioCtx.currentTime + 0.1;
    let loopLength = 0;

    melody.forEach(step => {
      const freq = noteFreq[step.note];
      const dur = step.beat * beatDuration;
      playNote(freq, t, dur * 0.95, audioCtx);
      t += dur;
      loopLength += dur;
    });

    const timeoutId = setTimeout(() => {
      if (isPlaying) scheduleMelodyLoop();
    }, loopLength * 1000);
    melodyTimeouts.push(timeoutId);
  }

  function startMusic(){
    if (!audioCtx){
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended'){
      audioCtx.resume();
    }
    isPlaying = true;
    musicBtn.classList.add('playing');
    musicBtnText.textContent = 'Pause Soft Music';
    scheduleMelodyLoop();
  }

  function stopMusic(){
    isPlaying = false;
    musicBtn.classList.remove('playing');
    musicBtnText.textContent = 'Play Soft Music';
    melodyTimeouts.forEach(id => clearTimeout(id));
    melodyTimeouts = [];
  }

  musicBtn.addEventListener('click', () => {
    if (isPlaying){
      stopMusic();
    } else {
      startMusic(); // only ever starts on direct user tap — never autoplay
    }
  });
});
