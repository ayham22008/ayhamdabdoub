/* =========================================================
   Ayham Dabdoub — Branding & Logo Design Scripts
   app4.js
   ---------------------------------------------------------
   Standalone script for logo.html — reuses proven patterns
   from the main portfolio (theme toggle, nav, image fallback,
   lightbox, particle background) and adds page-specific
   pieces: loading screen, mouse-follow glow, active-section
   nav highlighting, animated stat counters, FAQ accordion,
   and the filterable logo gallery.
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
  setTimeout(hide, 2500); // safety net so it never traps the user
})();

/* ==========================================
   AMBIENT PARTICLE BACKGROUND
   Same technique as the rest of the portfolio, blue-toned here.
   ========================================== */
(function particles() {
  const canvas = document.createElement('canvas');
  canvas.id = 'bgParticles';
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d');
  let width, height, dots, rafId;
  const COLORS = ['rgba(59,130,246,', 'rgba(96,165,250,'];

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }
  function createDots() {
    const count = Math.min(70, Math.floor((width * height) / 22000));
    dots = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.6 + 0.6,
      vx: (Math.random() - 0.5) * 0.12,
      vy: (Math.random() - 0.5) * 0.12,
      alpha: Math.random() * 0.4 + 0.12,
      color: COLORS[Math.floor(Math.random() * COLORS.length)]
    }));
  }
  function tick() {
    ctx.clearRect(0, 0, width, height);
    dots.forEach(d => {
      d.x += d.vx; d.y += d.vy;
      if (d.x < 0) d.x = width; if (d.x > width) d.x = 0;
      if (d.y < 0) d.y = height; if (d.y > height) d.y = 0;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = d.color + d.alpha + ')';
      ctx.fill();
    });
    rafId = requestAnimationFrame(tick);
  }

  resize();
  createDots();
  window.addEventListener('resize', () => { resize(); createDots(); });

  if (reduceMotion) { tick(); cancelAnimationFrame(rafId); return; }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(rafId); else tick();
  });
  tick();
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
   Highlights the nav link matching whichever section is
   currently in view, using IntersectionObserver.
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
   LOGO GALLERY — injects tiles + wires up filters
   Update `logos` below to match your real file names/categories.
   ========================================== */
(function logoGallery() {
  const grid = document.getElementById('logoGrid');
  if (!grid) return;

  const logos = [
    { file: 'logo-1.png', category: 'wordmark', label: 'Drinkk wordmark' },
    { file: 'logo-2.png', category: 'symbol',   label: 'North Kingdom symbol' },
    { file: 'logo-3.png', category: 'emblem',   label: 'East Kingdom emblem' },
    { file: 'logo-4.png', category: 'wordmark', label: 'Ayham personal mark' },
    { file: 'logo-5.png', category: 'symbol',   label: '2D character icon' },
    { file: 'logo-6.png', category: 'emblem',   label: 'West Kingdom emblem' },
    { file: 'logo-7.png', category: 'wordmark', label: 'South Kingdom wordmark' },
    { file: 'logo-8.png', category: 'symbol',   label: 'War of Knowledge symbol' }
  ];

  logos.forEach(item => {
    const tile = document.createElement('div');
    tile.className = 'logo-tile';
    tile.dataset.category = item.category;
    tile.setAttribute('data-aos', 'fade-up');

    const img = document.createElement('img');
    img.src = `images/logos/${item.file}`;
    img.alt = item.label;
    attachImageFallback(img, '🖼️');

    tile.appendChild(img);
    tile.addEventListener('click', () => openLightbox(img.src, item.label));
    grid.appendChild(tile);
  });

  const buttons = document.querySelectorAll('.filter-btn');
  const tiles = () => document.querySelectorAll('.logo-tile');

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      tiles().forEach(tile => {
        const match = filter === 'all' || tile.dataset.category === filter;
        tile.classList.toggle('hidden', !match);
      });
    });
  });
})();

/* ==========================================
   ANIMATED STAT COUNTERS
   Counts up once each stat scrolls into view.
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
