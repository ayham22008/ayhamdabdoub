/* =========================================================
   Ayham Dabdoub — 3D Art Showcase Scripts
   app3.js
   ---------------------------------------------------------
   Reuses the same proven modules from the main portfolio
   (mobile nav, image fallback, lightbox, GLTF model viewer),
   plus one new piece: injecting the render-result tiles into
   the grid. Lighting on the viewer is recolored red/amber to
   match style3.css; everything else behaves the same way it
   does on the main portfolio.
========================================================= */
 
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 
/* ==========================================
   AMBIENT STARFIELD
   Same particle-canvas technique as the main portfolio
   (app1.js), kept purple on purpose to match that page's look
   even though this page's own accent is red/amber. Denser
   count than the original (90 vs 60) for a fuller starfield.
   ========================================== */
(function starfield() {
  const canvas = document.createElement('canvas');
  canvas.id = 'wokParticles';
  document.body.prepend(canvas);
 
  const ctx = canvas.getContext('2d');
  let width, height, stars, rafId;
  const COLORS = ['rgba(255, 59, 59,', 'rgba(255, 176, 32,'];
 
  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }
  function createStars() {
    const count = Math.min(90, Math.floor((width * height) / 18000));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.6 + 0.6,
      vx: (Math.random() - 0.5) * 0.12,
      vy: (Math.random() - 0.5) * 0.12,
      alpha: Math.random() * 0.5 + 0.15,
      color: COLORS[Math.floor(Math.random() * COLORS.length)]
    }));
  }
  function tick() {
    ctx.clearRect(0, 0, width, height);
    stars.forEach(s => {
      s.x += s.vx; s.y += s.vy;
      if (s.x < 0) s.x = width; if (s.x > width) s.x = 0;
      if (s.y < 0) s.y = height; if (s.y > height) s.y = 0;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = s.color + s.alpha + ')';
      ctx.fill();
    });
    rafId = requestAnimationFrame(tick);
  }
 
  resize();
  createStars();
  window.addEventListener('resize', () => { resize(); createStars(); });
 
  if (reduceMotion) { tick(); cancelAnimationFrame(rafId); return; }
 
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(rafId); else tick();
  });
  tick();
})();
 
/* ==========================================
   MOBILE NAV
   ========================================== */
(function nav() {
  const burger = document.getElementById('nav-burger');
  const links = document.querySelectorAll('#nav-links a');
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
 
lightbox.addEventListener('click', e => {
  if (e.target === lightbox) closeLightbox();
});
 
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeLightbox();
});
 
function openLightbox(src, alt) {
  lightboxImage.src = src;
  lightboxImage.alt = alt || '';
  lightbox.classList.add('open');
}
 
function closeLightbox() {
  lightbox.classList.remove('open');
}
 
/* ==========================================
   RENDER RESULTS GRID
   Injects tiles from images/models/render-1.png ... render-8.png,
   same pattern as the designs grid on the main portfolio.
   Update the `count` below to match how many renders you have.
   ========================================== */
(function rendersGrid() {
  const grid = document.getElementById('rendersGrid');
  if (!grid) return;
 
  const count = 8;
 
  for (let i = 1; i <= count; i++) {
    const tile = document.createElement('div');
    tile.className = 'render-tile';
    tile.setAttribute('data-aos', 'fade-up');
 
  const video = document.createElement('video');
video.src = `https://media.githubusercontent.com/media/ayham22008/ayhamdabdoub/main/images/${i}.mp4`;

video.autoplay = true;
video.loop = true;
video.muted = true;          // Required for autoplay
video.playsInline = true;    // Better mobile support
video.preload = "auto";

// Optional: hide controls
video.controls = false;

// Start playback (helps in some browsers)
video.play().catch(() => {});
    tile.appendChild(video);
 
   
  
 
    grid.appendChild(tile);
  }
})();
 
/* ==========================================
   3D MODEL VIEWER — GLB / GLTF
   Six independent viewers, one per .viewer-canvas-box[data-model].
   Same loading/fitting/animation-mixer logic as the main
   portfolio's single-model viewer, just wrapped in a
   createViewer() function so it can be called once per box
   instead of copy-pasted six times.

   Performance note: 6 simultaneous WebGL contexts is heavy,
   especially on phones — so each viewer's render loop pauses
   automatically via IntersectionObserver whenever its box
   scrolls out of view, and resumes when it scrolls back in.
   ========================================== */
function createViewer(box) {
  const canvas = box.querySelector('canvas');
  const overlay = box.querySelector('.viewer-overlay');
  const autoRotateBtn = box.querySelector('.auto-rotate-btn');
  const resetBtn = box.querySelector('.reset-view-btn');
  const modelPath = box.dataset.model;
  if (!canvas || !window.THREE) return;

  let model = null;
  let mixer = null;
  let controls = null;
  let rafId = null;

  /* SCENE */
  const scene = new THREE.Scene();
  scene.background = null;

  /* CAMERA */
  const camera = new THREE.PerspectiveCamera(45, 1, 0.01, 1000);
  camera.position.set(0, 1, 5);

  /* RENDERER — pixel ratio capped a bit tighter than the
     single-viewer version since six of these run at once */
  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true,
    alpha: true
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

  /* LIGHTING — red key accent, amber rim accent */
  const ambient = new THREE.AmbientLight(0xffffff, 0.5);
  scene.add(ambient);

  const key = new THREE.DirectionalLight(0xffffff, 1.5);
  key.position.set(5, 8, 5);
  scene.add(key);

  const accentLight = new THREE.PointLight(0xff3b3b, 2, 20);
  accentLight.position.set(-4, 3, -4);
  scene.add(accentLight);

  const rimLight = new THREE.PointLight(0xffb020, 1.4, 20);
  rimLight.position.set(4, -2, 3);
  scene.add(rimLight);

  /* FLOOR GRID */
  const grid = new THREE.GridHelper(10, 20, 0xff3b3b, 0x222222);
  grid.material.transparent = true;
  grid.material.opacity = 0.22;

  /* 🔴 GRID POSITION */
  grid.position.y = -4;
  grid.position.x = 0.2;
  grid.position.z = 2.1;
  scene.add(grid);

  /* CONTROLS */
  if (THREE.OrbitControls) {
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.0;
    controls.minDistance = 1;
    controls.maxDistance = 20;
  }

  /* LOAD MODEL */
  function loadModel() {
    if (!THREE.GLTFLoader) {
      console.error("GLTFLoader missing");
      return;
    }

    const loader = new THREE.GLTFLoader();

    if (overlay) {
      overlay.style.display = 'block';
      overlay.innerHTML = 'Loading Model 0%';
    }

    /* 🔴 MODEL PATH — comes from this box's data-model attribute */
    loader.load(
      modelPath,
      function (gltf) {
        if (model) {
          scene.remove(model);
        }

        model = gltf.scene;
        scene.add(model);

        /* 🔴 MODEL SCALE PLACE */
        /*
        Example:
        model.scale.set(0.5,0.5,0.5);
        model.scale.set(2,2,2);
        */

        model.traverse(child => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });

        if (gltf.animations.length) {
          mixer = new THREE.AnimationMixer(model);
          gltf.animations.forEach(anim => {
            mixer.clipAction(anim).play();
          });
        }

        fitModel(model);

        if (overlay) {
          overlay.style.display = 'none';
        }
      },
      function (progress) {
        if (progress.total) {
          let percent = Math.round((progress.loaded / progress.total) * 100);
          if (overlay) {
            overlay.innerHTML = 'Loading Model ' + percent + '%';
          }
        }
      },
      function (error) {
        console.error("Model loading error:", error, modelPath);
        if (overlay) {
          overlay.innerHTML = "Model failed to load";
        }
      }
    );
  }

  /* CAMERA FIT */
  function fitModel(object) {
    const box3 = new THREE.Box3().setFromObject(object);
    const size = box3.getSize(new THREE.Vector3());
    const center = box3.getCenter(new THREE.Vector3());

    object.position.sub(center);

    const max = Math.max(size.x, size.y, size.z);

    /* 🔴 CAMERA DISTANCE */
    const distance = max * 2.5;

    camera.position.set(distance, distance * 0.7, distance);
    camera.near = max / 100;
    camera.far = max * 100;
    camera.updateProjectionMatrix();

    if (controls) {
      controls.target.set(0, 0, 0);
      controls.update();
    }
  }

  /* BUTTONS */
  if (autoRotateBtn) {
    autoRotateBtn.onclick = () => {
      if (!controls) return;
      controls.autoRotate = !controls.autoRotate;
      autoRotateBtn.classList.toggle('active', controls.autoRotate);
    };
  }

  if (resetBtn) {
    resetBtn.onclick = () => {
      if (model) {
        fitModel(model);
      }
    };
  }

  /* RESIZE — this box only */
  function resize() {
    const w = canvas.parentElement.clientWidth;
    const h = canvas.parentElement.clientHeight;

    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  window.addEventListener('resize', resize);
  resize();

  /* ANIMATION */
  const clock = new THREE.Clock();

  function animate() {
    rafId = requestAnimationFrame(animate);
    const delta = clock.getDelta();

    if (mixer) {
      mixer.update(delta);
    }

    if (controls) {
      controls.update();
    }

    renderer.render(scene, camera);
  }

  /* Pause/resume this viewer's render loop based on whether its
     box is actually on screen, so 6 boxes don't all burn GPU
     cycles for the ones you've scrolled past. */
  const visibilityObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        if (!rafId) animate();
      } else {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    });
  }, { threshold: 0.1 });
  visibilityObserver.observe(box);

  /* START VIEWER */
  loadModel();
}

document.querySelectorAll('.viewer-canvas-box[data-model]').forEach(createViewer);

