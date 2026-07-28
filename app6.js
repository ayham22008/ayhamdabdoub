/**
 * PAGE 3 JAVASCRIPT - 3D ART & GAME DEVELOPMENT
 * Interactive 3D Modal Simulator, Particles & Controls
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
     1. PRELOADER
     ========================================================================== */
  const preloader = document.getElementById('preloader');
  const loaderBar = document.getElementById('loaderBar');
  let progress = 0;

  const progressInterval = setInterval(() => {
    progress += Math.floor(Math.random() * 20) + 5;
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
  }, 90);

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
    const particleCount = 40;
    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement('div');
      particle.className = 'bg-particle';
      
      const size = Math.random() * 3 + 1;
      const posX = Math.random() * 100;
      const posY = Math.random() * 100;
      const opacity = Math.random() * 0.6 + 0.1;
      const duration = Math.random() * 12 + 8;

      particle.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        background: #06B6D4;
        border-radius: 50%;
        top: ${posY}%;
        left: ${posX}%;
        opacity: ${opacity};
        box-shadow: 0 0 8px #06B6D4;
        animation: float3D ${duration}s ease-in-out infinite alternate;
      `;
      particlesContainer.appendChild(particle);
    }
  }

  // Keyframe for float3D
  const styleSheet = document.createElement('style');
  styleSheet.type = 'text/css';
  styleSheet.innerText = `
    @keyframes float3D {
      0% { transform: translateY(0) scale(1); }
      100% { transform: translateY(-50px) scale(1.3); }
    }
  `;
  document.head.appendChild(styleSheet);

  /* ==========================================================================
     4. NAVBAR & NAVIGATION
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

  hamburger.addEventListener('click', () => navMenu.classList.toggle('active'));
  navLinks.forEach(link => link.addEventListener('click', () => navMenu.classList.remove('active')));

  /* ==========================================================================
     5. THEME TOGGLE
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
     6. INTERACTIVE 3D MODEL INSPECTOR MODAL
     ========================================================================== */
  const modal3D = document.getElementById('modal3D');
  const modalOverlay = document.getElementById('modalOverlay');
  const modalClose = document.getElementById('modalClose');
  const modal3DTitle = document.getElementById('modal3DTitle');
  const modal3DDesc = document.getElementById('modal3DDesc');
  const heroInspectBtn = document.getElementById('heroInspectBtn');
  const inspectBtns = document.querySelectorAll('.inspect-overlay-btn');

  const open3DModal = (title, desc) => {
    if (modal3DTitle) modal3DTitle.innerText = title;
    if (modal3DDesc) modal3DDesc.innerText = desc || "Rendering real-time 3D PBR viewport inspection.";
    modal3D.classList.add('active');
  };

  const close3DModal = () => modal3D.classList.remove('active');

  if (heroInspectBtn) {
    heroInspectBtn.addEventListener('click', () => open3DModal("Mecha Sentinel Rig", "Exploring 60.2k polygon geometry and material shaders."));
  }

  inspectBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.project-3d-card');
      const title = card.querySelector('h3').innerText;
      const desc = card.querySelector('p').innerText;
      open3DModal(title, desc);
    });
  });

  if (modalClose) modalClose.addEventListener('click', close3DModal);
  if (modalOverlay) modalOverlay.addEventListener('click', close3DModal);

  /* Modal Control Toggles */
  const wireframeToggle = document.getElementById('wireframeToggle');
  const lightingToggle = document.getElementById('lightingToggle');
  const simCubeIcon = document.querySelector('.viewport-icon-spin');

  if (wireframeToggle && simCubeIcon) {
    wireframeToggle.addEventListener('click', () => {
      simCubeIcon.classList.toggle('fa-cube');
      simCubeIcon.classList.toggle('fa-vector-square');
    });
  }

  if (lightingToggle && simCubeIcon) {
    lightingToggle.addEventListener('click', () => {
      simCubeIcon.style.color = simCubeIcon.style.color === 'rgb(139, 92, 246)' ? '#06B6D4' : '#8B5CF6';
    });
  }

  /* ==========================================================================
     7. ANIMATED STAT COUNTERS
     ========================================================================== */
  const statNumbers = document.querySelectorAll('.stat-number');
  
  const counterObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = +entry.target.getAttribute('data-target');
        let count = 0;
        const speed = target / 40;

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
     8. SCROLL TO TOP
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