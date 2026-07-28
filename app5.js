/**
 * PAGE 2 JAVASCRIPT - VIDEO EDITING & MOTION GRAPHICS
 * Interactivity, Particle Canvas, Controls, and Modal Events
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize AOS (Animate on Scroll)
  AOS.init({
    duration: 800,
    easing: 'ease-in-out',
    once: true,
    offset: 100
  });

  /* ==========================================================================
     1. PRELOADER & LOADING BAR
     ========================================================================== */
  const preloader = document.getElementById('preloader');
  const loaderBar = document.getElementById('loaderBar');
  let progress = 0;

  const progressInterval = setInterval(() => {
    progress += Math.floor(Math.random() * 15) + 5;
    if (progress >= 100) {
      progress = 100;
      loaderBar.style.width = `${progress}%`;
      clearInterval(progressInterval);
      
      setTimeout(() => {
        preloader.classList.add('hidden');
      }, 400);
    } else {
      loaderBar.style.width = `${progress}%`;
    }
  }, 100);

  /* ==========================================================================
     2. CUSTOM MOUSE CURSOR
     ========================================================================== */
  const cursorDot = document.getElementById('cursorDot');
  const cursorGlow = document.getElementById('cursorGlow');

  window.addEventListener('mousemove', (e) => {
    const { clientX: x, clientY: y } = e;
    
    cursorDot.style.left = `${x}px`;
    cursorDot.style.top = `${y}px`;
    
    cursorGlow.animate({
      left: `${x}px`,
      top: `${y}px`
    }, { duration: 500, fill: "forwards" });
  });

  /* ==========================================================================
     3. BACKGROUND PARTICLES GENERATOR
     ========================================================================== */
  const particlesContainer = document.getElementById('particles-js');
  if (particlesContainer) {
    const particleCount = 35;
    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement('div');
      particle.className = 'bg-particle';
      
      // Randomize particle CSS properties
      const size = Math.random() * 4 + 1;
      const posX = Math.random() * 100;
      const posY = Math.random() * 100;
      const opacity = Math.random() * 0.5 + 0.1;
      const duration = Math.random() * 10 + 10;

      particle.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        background: #22C55E;
        border-radius: 50%;
        top: ${posY}%;
        left: ${posX}%;
        opacity: ${opacity};
        box-shadow: 0 0 10px #22C55E;
        animation: floatParticle ${duration}s ease-in-out infinite alternate;
      `;
      particlesContainer.appendChild(particle);
    }
  }

  // Inject Particle Keyframe CSS
  const styleSheet = document.createElement('style');
  styleSheet.type = 'text/css';
  styleSheet.innerText = `
    @keyframes floatParticle {
      0% { transform: translateY(0) translateX(0); }
      100% { transform: translateY(-40px) translateX(20px); }
    }
  `;
  document.head.appendChild(styleSheet);

  /* ==========================================================================
     4. STICKY NAVBAR & MOBILE MENU
     ========================================================================== */
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    
    // Active Link Scroll Spy
    let current = '';
    const sections = document.querySelectorAll('section');
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      if (pageYOffset >= (sectionTop - 150)) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  });

  hamburger.addEventListener('click', () => {
    navMenu.classList.toggle('active');
  });

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('active');
    });
  });

  /* ==========================================================================
     5. DARK / LIGHT MODE TOGGLE
     ========================================================================== */
  const themeToggle = document.getElementById('themeToggle');
  const html = document.documentElement;

  const savedTheme = localStorage.getItem('theme') || 'dark';
  html.setAttribute('data-theme', savedTheme);

  themeToggle.addEventListener('click', () => {
    const currentTheme = html.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    html.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  });

  /* ==========================================================================
     6. VIDEO POPUP PLAYER MODAL
     ========================================================================== */
  const videoModal = document.getElementById('videoModal');
  const modalOverlay = document.getElementById('modalOverlay');
  const modalClose = document.getElementById('modalClose');
  const videoModalTitle = document.getElementById('videoModalTitle');
  const heroPlayBtn = document.getElementById('heroPlayBtn');
  const playBtns = document.querySelectorAll('.play-overlay-btn');

  const openModal = (title) => {
    if (videoModalTitle) videoModalTitle.innerText = `Playing: ${title}`;
    videoModal.classList.add('active');
  };

  const closeModal = () => {
    videoModal.classList.remove('active');
  };

  if (heroPlayBtn) {
    heroPlayBtn.addEventListener('click', () => openModal("2026 Showreel Cut"));
  }

  playBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const cardTitle = btn.closest('.video-card').querySelector('h3').innerText;
      openModal(cardTitle);
    });
  });

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modalOverlay) modalOverlay.addEventListener('click', closeModal);

  /* ==========================================================================
     7. ANIMATED COUNTERS (INTERSECTION OBSERVER)
     ========================================================================== */
  const statNumbers = document.querySelectorAll('.stat-number');
  
  const counterObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = +entry.target.getAttribute('data-target');
        let count = 0;
        const speed = target / 50;

        const updateCount = () => {
          count += speed;
          if (count < target) {
            entry.target.innerText = Math.ceil(count);
            setTimeout(updateCount, 30);
          } else {
            entry.target.innerText = target + '+';
          }
        };

        updateCount();
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  statNumbers.forEach(stat => counterObserver.observe(stat));

  /* ==========================================================================
     8. FAQ ACCORDION
     ========================================================================== */
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');

    question.addEventListener('click', () => {
      const isOpen = item.classList.contains('active');

      faqItems.forEach(i => {
        i.classList.remove('active');
        i.querySelector('.faq-answer').style.maxHeight = null;
      });

      if (!isOpen) {
        item.classList.add('active');
        answer.style.maxHeight = answer.scrollHeight + "px";
      }
    });
  });

  /* ==========================================================================
     9. SCROLL TO TOP BUTTON
     ========================================================================== */
  const scrollTopBtn = document.getElementById('scrollTopBtn');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      scrollTopBtn.classList.add('visible');
    } else {
      scrollTopBtn.classList.remove('visible');
    }
  });

  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});