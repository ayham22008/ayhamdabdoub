/* =========================================================
   Ayham Dabdoub — Video Editing & Motion Graphics Scripts
   app5.js
   ---------------------------------------------------------
   Standalone script for video.html. Reuses the same proven
   patterns as the other portfolio pages (loader, particles,
   mouse glow, theme, nav, image fallback, counters, FAQ,
   scroll-to-top) and adds what's specific to a video page:
   the popup video player and the portfolio grid that opens it.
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
   AMBIENT PARTICLE BACKGROUND (green/orange)
   ========================================== */
(function particles() {
  const canvas = document.createElement('canvas');
  canvas.id = 'bgParticles';
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d');
  let width, height, dots, rafId;
  const COLORS = ['rgba(34,197,94,', 'rgba(255,122,61,'];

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
   VIDEO POPUP PLAYER
   Shared modal used by both the hero "Watch Showreel" button
   and every card in the portfolio grid.
   ========================================== */
const videoModal = document.getElementById('videoModal');
const videoModalPlayer = document.getElementById('videoModalPlayer');
document.getElementById('videoModalClose').addEventListener('click', closeVideoModal);
videoModal.addEventListener('click', e => { if (e.target === videoModal) closeVideoModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeVideoModal(); });

function openVideoModal(src) {
  videoModalPlayer.src = src;
  videoModal.classList.add('open');
  videoModalPlayer.play().catch(() => {});
}
function closeVideoModal() {
  videoModal.classList.remove('open');
  videoModalPlayer.pause();
  videoModalPlayer.src = '';
}

/* Hero showreel button */
(function heroPlay() {
  const btn = document.getElementById('heroPlayBtn');
  if (!btn) return;
  /* 🔴 SHOWREEL PATH */
  btn.addEventListener('click', () => openVideoModal('images/videos/showreel.mp4'));
})();

/* ==========================================
   VIDEO PORTFOLIO GRID
   Injects cards from images/videos/*.mp4 with a poster
   thumbnail — update `videos` below with your real project list.
   ========================================== */
(function videoGrid() {
  const grid = document.getElementById('videoGrid');
  if (!grid) return;

  const videos = [
    { file: 'project-1.mp4', poster: 'project-1.jpg', title: 'Commercial Ad — Drinkk Launch' },
    { file: 'project-2.mp4', poster: 'project-2.jpg', title: 'YouTube Edit — Travel Vlog' },
    { file: 'project-3.mp4', poster: 'project-3.jpg', title: 'Motion Graphics — Brand Intro' },
    { file: 'project-4.mp4', poster: 'project-4.jpg', title: 'Short Film — Color Grade' },
    { file: 'project-5.mp4', poster: 'project-5.jpg', title: 'Social Media Ad' },
    { file: 'project-6.mp4', poster: 'project-6.jpg', title: 'Documentary Excerpt' }
  ];

  videos.forEach(item => {
    const card = document.createElement('div');
    card.className = 'video-card';
    card.setAttribute('data-aos', 'fade-up');

    const img = document.createElement('img');
    img.src = `images/videos/${item.poster}`;
    img.alt = item.title;
    attachImageFallback(img, '🎬');

    const play = document.createElement('div');
    play.className = 'video-card-play';
    play.innerHTML = '<i class="fa-solid fa-play"></i>';

    const title = document.createElement('div');
    title.className = 'video-card-title';
    title.textContent = item.title;

    card.append(img, play, title);
    card.addEventListener('click', () => openVideoModal(`images/videos/${item.file}`));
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
