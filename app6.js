/* =========================================================
   Ayham Dabdoub — Script Writing & Storytelling Scripts
   app6.js
   ---------------------------------------------------------
   Standalone script for story.html. Reuses the same proven
   patterns as the other portfolio pages (loader, mouse glow,
   theme, nav, image fallback, lightbox, counters, FAQ,
   scroll-to-top) and adds what's specific to a writing page:
   a gold starfield for the cinematic feel, a typing-text
   effect in the hero, and the story gallery grid.
========================================================= */

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================
   LOADING SCREEN
   ========================================== */
(function loader() {
  const screen = document.getElementById('loadingScreen');
  if (!screen) return;
  const hide = () => screen.classList.add('loaded');
  window.addEventListener('load', () => setTimeout(hide, 500));
  setTimeout(hide, 2500);
})();

/* ==========================================
   AMBIENT STARFIELD (gold-toned, for the
   "cinematic lighting / animated stars" brief)
   ========================================== */
(function starfield() {
  const canvas = document.createElement('canvas');
  canvas.id = 'bgParticles';
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d');
  let width, height, stars, rafId;
  const COLORS = ['rgba(250,204,21,', 'rgba(234,179,8,'];

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }
  function createStars() {
    const count = Math.min(90, Math.floor((width * height) / 18000));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.5 + 0.5,
      vx: (Math.random() - 0.5) * 0.08,
      vy: (Math.random() - 0.5) * 0.08,
      alpha: Math.random() * 0.5 + 0.15,
      twinkleSpeed: Math.random() * 0.02 + 0.01,
      twinklePhase: Math.random() * Math.PI * 2,
      color: COLORS[Math.floor(Math.random() * COLORS.length)]
    }));
  }
  function tick(time) {
    ctx.clearRect(0, 0, width, height);
    stars.forEach(s => {
      s.x += s.vx; s.y += s.vy;
      if (s.x < 0) s.x = width; if (s.x > width) s.x = 0;
      if (s.y < 0) s.y = height; if (s.y > height) s.y = 0;
      const twinkle = 0.6 + Math.sin(time * s.twinkleSpeed + s.twinklePhase) * 0.4;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = s.color + (s.alpha * twinkle) + ')';
      ctx.fill();
    });
    rafId = requestAnimationFrame(tick);
  }

  resize();
  createStars();
  window.addEventListener('resize', () => { resize(); createStars(); });

  if (reduceMotion) { tick(0); cancelAnimationFrame(rafId); return; }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(rafId); else tick(0);
  });
  tick(0);
})();

/* ==========================================
   MOUSE-FOLLOW GLOW
   ========================================== */
(function mouseGlow() {
  const glow = document.getElementById('mouseGlow');
  if (!glow || reduceMotion) return;
  window.addEventListener('mousemove', e => {
    glow.style.left = e.clientX + 'px';
    glow.style.top = e.clientY + 'px';
    glow.classList.add('active');
  });
  window.addEventListener('mouseleave', () => glow.classList.remove('active'));
})();

/* ==========================================
   THEME TOGGLE
   ========================================== */
(function theme() {
  const btn = document.getElementById('theme-btn');
  if (!btn) return;
  const saved = localStorage.getItem('ayham-theme');
  if (saved === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
    btn.textContent = '☀️';
  }
  btn.addEventListener('click', () => {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    if (isLight) {
      document.documentElement.removeAttribute('data-theme');
      btn.textContent = '🌙';
      localStorage.setItem('ayham-theme', 'dark');
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
      btn.textContent = '☀️';
      localStorage.setItem('ayham-theme', 'light');
    }
  });
})();

/* ==========================================
   MOBILE NAV
   ========================================== */
(function nav() {
  const burger = document.getElementById('nav-burger');
  const links = document.querySelectorAll('#nav-links a');
  if (!burger) return;
  burger.addEventListener('click', () => {
    document.body.classList.toggle('nav-open');
  });
  links.forEach(a => {
    a.addEventListener('click', () => {
      document.body.classList.remove('nav-open');
    });
  });
})();

/* ==========================================
   ACTIVE-SECTION NAV HIGHLIGHT
   ========================================== */
(function activeNav() {
  const navLinks = document.querySelectorAll('.nav-link');
  if (!navLinks.length) return;
  const sections = Array.from(navLinks)
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(sec => observer.observe(sec));
})();

/* ==========================================
   TYPING TEXT EFFECT
   Cycles through a few taglines in the hero, one character
   at a time, matching the brief's "typing animation" ask.
   ========================================== */
(function typingEffect() {
  const el = document.getElementById('typingLine');
  if (!el) return;

  const lines = [
    'A world worth exploring.',
    'A character worth following.',
    'A line worth remembering.'
  ];

  if (reduceMotion) { el.textContent = lines[0]; return; }

  let lineIndex = 0;
  let charIndex = 0;
  let deleting = false;

  function step() {
    const current = lines[lineIndex];
    if (!deleting) {
      charIndex++;
      el.textContent = current.slice(0, charIndex);
      if (charIndex === current.length) {
        deleting = true;
        setTimeout(step, 1400);
        return;
      }
    } else {
      charIndex--;
      el.textContent = current.slice(0, charIndex);
      if (charIndex === 0) {
        deleting = false;
        lineIndex = (lineIndex + 1) % lines.length;
      }
    }
    setTimeout(step, deleting ? 35 : 65);
  }
  step();
})();

/* ==========================================
   IMAGE FALLBACK
   ========================================== */
function attachImageFallback(img, emoji, extraClass) {
  img.addEventListener('error', () => {
    const fallback = document.createElement('div');
    fallback.className = extraClass || 'fallback';
    fallback.textContent = emoji || '🖼️';
    img.replaceWith(fallback);
  }, { once: true });
}
document.querySelectorAll('img[data-fallback]').forEach(img => {
  attachImageFallback(img, img.dataset.fallback, 'img-fallback-emoji');
});

/* ==========================================
   LIGHTBOX
   ========================================== */
const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightboxImage');
document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });
function openLightbox(src, alt) {
  lightboxImage.src = src;
  lightboxImage.alt = alt || '';
  lightbox.classList.add('open');
}
function closeLightbox() {
  lightbox.classList.remove('open');
}

/* ==========================================
   STORY GALLERY GRID
   Injects scene cards from images/story/scene-1.png ...
   scene-6.png — update `scenes` below with your real files.
   ========================================== */
(function sceneGrid() {
  const grid = document.getElementById('sceneGrid');
  if (!grid) return;

  const scenes = [
    { file: 'scene-1.png', label: 'War of Knowledge — council scene' },
    { file: 'scene-2.png', label: 'The Last Signal — radio room' },
    { file: 'scene-3.png', label: 'War of Knowledge — battle concept' },
    { file: 'scene-4.png', label: 'Drinkk spot — storyboard frame' },
    { file: 'scene-5.png', label: 'War of Knowledge — kingdom map' },
    { file: 'scene-6.png', label: 'The Last Signal — final frame' }
  ];

  scenes.forEach(item => {
    const card = document.createElement('div');
    card.className = 'scene-card';
    card.setAttribute('data-aos', 'fade-up');

    const img = document.createElement('img');
    img.src = `images/story/${item.file}`;
    img.alt = item.label;
    attachImageFallback(img, '📖');

    card.appendChild(img);
    card.addEventListener('click', () => openLightbox(img.src, item.label));
    grid.appendChild(card);
  });
})();

/* ==========================================
   ANIMATED STAT COUNTERS
   ========================================== */
(function statCounters() {
  const counters = document.querySelectorAll('.stat-number');
  if (!counters.length) return;
  function animate(el) {
    const target = parseInt(el.dataset.count, 10) || 0;
    if (reduceMotion) { el.textContent = target; return; }
    const duration = 1400;
    const start = performance.now();
    function frame(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target);
      if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animate(entry.target);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(el => observer.observe(el));
})();

/* ==========================================
   FAQ ACCORDION
   ========================================== */
(function faq() {
  const items = document.querySelectorAll('.faq-item');
  items.forEach(item => {
    const question = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    question.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      items.forEach(other => {
        other.classList.remove('open');
        other.querySelector('.faq-answer').style.maxHeight = null;
      });
      if (!isOpen) {
        item.classList.add('open');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });
})();

/* ==========================================
   SCROLL TO TOP
   ========================================== */
(function scrollTop() {
  const btn = document.getElementById('scrollTopBtn');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 600);
  }, { passive: true });
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });
})();

/* ==========================================
   FOOTER YEAR
   ========================================== */
(function footerYear() {
  const el = document.getElementById('footerYear');
  if (el) el.textContent = new Date().getFullYear();
})();
