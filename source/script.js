/**
 * script.js — Dave Cordova Pornel Portfolio
 * Handles: Navbar scroll, mobile menu, typed effect, scroll reveal
 */

/* ============================================================
   1. NAVBAR — Frosted glass on scroll + active link highlight
   ============================================================ */
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  // Frosted glass class on scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 30) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    updateActiveNavLink();
  }, { passive: true });

  // Hamburger toggle
  hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen.toString());
  });

  // Close mobile menu on link click
  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });

  // Active link highlight based on scroll position
  function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const navItems = document.querySelectorAll('.nav-links a');
    const scrollY = window.scrollY + 120;

    sections.forEach(section => {
      const top    = section.offsetTop;
      const height = section.offsetHeight;
      const id     = section.getAttribute('id');

      if (scrollY >= top && scrollY < top + height) {
        navItems.forEach(a => {
          a.classList.remove('active');
          if (a.getAttribute('href') === `#${id}`) {
            a.classList.add('active');
          }
        });
      }
    });
  }
})();


/* ============================================================
   2. TYPED EFFECT — Hero title cycles through roles
   ============================================================ */
(function initTypedEffect() {
  const el = document.getElementById('typed-title');
  if (!el) return;

  const phrases = [
    'IT Assistant',
    'Web Design UI/UX / AI Tool',
    'IT Troubleshooter',
    'Fast Learner',
    'Tech Enthusiast',
  ];

  let phraseIndex  = 0;
  let charIndex    = 0;
  let isDeleting   = false;
  let pauseCounter = 0;

  const TYPING_SPEED   = 70;   // ms per char (forward)
  const DELETING_SPEED = 40;   // ms per char (backward)
  const PAUSE_AFTER    = 28;   // ticks to pause after full phrase
  const PAUSE_BEFORE   = 6;    // ticks to pause before typing next

  function tick() {
    const current = phrases[phraseIndex];

    if (!isDeleting) {
      // Typing forward
      if (charIndex < current.length) {
        el.textContent = current.slice(0, charIndex + 1);
        charIndex++;
        setTimeout(tick, TYPING_SPEED);
      } else {
        // Finished typing — pause then delete
        pauseCounter++;
        if (pauseCounter < PAUSE_AFTER) {
          setTimeout(tick, TYPING_SPEED);
        } else {
          pauseCounter  = 0;
          isDeleting    = true;
          setTimeout(tick, DELETING_SPEED);
        }
      }
    } else {
      // Deleting
      if (charIndex > 0) {
        el.textContent = current.slice(0, charIndex - 1);
        charIndex--;
        setTimeout(tick, DELETING_SPEED);
      } else {
        // Finished deleting — brief pause then move to next phrase
        isDeleting    = false;
        phraseIndex   = (phraseIndex + 1) % phrases.length;
        pauseCounter  = 0;
        setTimeout(tick, PAUSE_BEFORE * TYPING_SPEED);
      }
    }
  }

  // Start after hero entrance animation finishes
  setTimeout(tick, 1800);
})();


/* ============================================================
   3. SCROLL REVEAL — IntersectionObserver fades in sections
   ============================================================ */
(function initScrollReveal() {
  const revealEls = document.querySelectorAll('.reveal');

  if (!revealEls.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // Stagger siblings that appear at the same time
          const siblings = entry.target.closest('.about-grid, .edu-grid, .skills-grid, .contact-grid, .timeline, .section-header');
          let delay = 0;

          if (siblings) {
            const allRevealInGroup = Array.from(siblings.querySelectorAll('.reveal'));
            const idx = allRevealInGroup.indexOf(entry.target);
            delay = idx * 80; // 80ms stagger
          }

          setTimeout(() => {
            entry.target.classList.add('visible');
          }, delay);

          // Unobserve once revealed
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -48px 0px',
    }
  );

  revealEls.forEach(el => observer.observe(el));
})();


/* ============================================================
   4. FOOTER YEAR — Keeps copyright current
   ============================================================ */
(function setYear() {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();


/* ============================================================
   5. SMOOTH SCROLL — Polyfill for older browsers
   ============================================================ */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      const navbarHeight = document.getElementById('navbar')?.offsetHeight || 68;
      const targetTop    = target.getBoundingClientRect().top + window.scrollY - navbarHeight;

      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    });
  });
})();


/* ============================================================
   6. SKILL PILLS — Staggered entrance animation on scroll
   ============================================================ */
(function initPillAnimations() {
  const pillGroups = document.querySelectorAll('.skill-pills');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const pills = entry.target.querySelectorAll('.pill');
          pills.forEach((pill, i) => {
            pill.style.transitionDelay = `${i * 60}ms`;
            pill.style.opacity = '1';
            pill.style.transform = 'translateY(0) scale(1)';
          });
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  pillGroups.forEach(group => {
    // Set initial state
    const pills = group.querySelectorAll('.pill');
    pills.forEach(pill => {
      pill.style.opacity = '0';
      pill.style.transform = 'translateY(12px) scale(0.95)';
      pill.style.transition = 'opacity 0.4s ease, transform 0.4s ease, box-shadow 0.3s ease, background 0.3s ease, border-color 0.3s ease';
    });
    observer.observe(group);
  });
})();


/* ============================================================
   7. HERO PARALLAX — Premium cinematic multi-layer system
   ============================================================
   Layer depth stack (back → front):
     grid bg        0.04x  — barely moves, anchors the space
     orb-2          0.12x  — slow atmospheric drift
     orb-1          0.20x  — medium atmospheric drift
     hero text      0.30x  + fade + subtle scale
     photo frame    0.56x  + fade + scale + glitch + distort CSS vars

   Photo scroll effects:
     - Faster Y travel (feels "lifted" off the page)
     - Scale-up slightly as it exits (zoom-out illusion)
     - Glitch chromatic burst at scroll trigger points
     - CSS custom properties drive a live distortion overlay
     - Rings counter-accelerate for depth contrast
     - Bracket corners stretch outward as you scroll

   All lerped at 60fps via rAF. Paused when hero off-screen.
   Reduced-motion + touch: skips all transforms.
   ============================================================ */
(function initHeroParallax() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.matchMedia('(hover: none) and (pointer: coarse)').matches) return;

  const hero       = document.getElementById('hero');
  if (!hero) return;

  const grid       = hero.querySelector('.hero-grid');
  const orb1       = hero.querySelector('.orb-1');
  const orb2       = hero.querySelector('.orb-2');
  const heroText   = hero.querySelector('.hero-text');
  const photoWrap  = hero.querySelector('.hero-photo-wrap');
  const photoFrame = hero.querySelector('.hero-photo-frame');
  const photoInner = hero.querySelector('.hero-photo-inner');
  const ring1      = hero.querySelector('.photo-ring-1');
  const ring2      = hero.querySelector('.photo-ring-2');
  const bracketTL  = hero.querySelector('.photo-bracket-tl');
  const bracketBR  = hero.querySelector('.photo-bracket-br');
  const tintLayer  = hero.querySelector('.photo-overlay-tint');
  const glitchR    = hero.querySelector('.glitch-r');
  const glitchB    = hero.querySelector('.glitch-b');

  // ── will-change for GPU compositing ──
  [grid, orb1, orb2, heroText, photoWrap, photoFrame, ring1, ring2].forEach(el => {
    if (el) el.style.willChange = 'transform, opacity';
  });

  // ── Lerp state ──
  const LERP_FAST  = 0.085;   // snappy (photo)
  const LERP_MED   = 0.065;   // default
  const LERP_SLOW  = 0.045;   // silky (bg layers)

  // Per-element current/target Y
  const S = {
    grid:  { cur: 0, tgt: 0 },
    orb1:  { cur: 0, tgt: 0 },
    orb2:  { cur: 0, tgt: 0 },
    text:  { cur: 0, tgt: 0 },
    photo: { cur: 0, tgt: 0 },
    ring1: { cur: 0, tgt: 0 },
    ring2: { cur: 0, tgt: 0 },
    // chromatic glitch offsets
    glitchX: { cur: 0, tgt: 0 },
    glitchY: { cur: 0, tgt: 0 },
  };

  let raf = null;
  let lastGlitchAt = -999;  // track last glitch trigger scroll position
  let photoIsGlitching = false;

  function lerp(a, b, t) { return a + (b - a) * t; }

  // ── Fire a scroll-triggered glitch burst on the photo ──
  function firePhotoGlitch(intensity) {
    if (photoIsGlitching) return;
    photoIsGlitching = true;
    if (photoInner) photoInner.classList.add('photo-scroll-glitch');
    if (intensity === 'hard' && photoInner) photoInner.classList.add('photo-scroll-glitch-hard');
    setTimeout(() => {
      if (photoInner) {
        photoInner.classList.remove('photo-scroll-glitch', 'photo-scroll-glitch-hard');
      }
      photoIsGlitching = false;
    }, intensity === 'hard' ? 420 : 220);
  }

  function tick() {
    const scrollY   = window.scrollY;
    const heroH     = hero.offsetHeight;
    const progress  = Math.min(scrollY / heroH, 1);   // 0 → 1
    const active    = scrollY < heroH * 1.15;

    // ── Targets ──
    if (active) {
      S.grid.tgt  = scrollY * 0.04;
      S.orb2.tgt  = scrollY * 0.12;
      S.orb1.tgt  = scrollY * 0.20;
      S.text.tgt  = scrollY * 0.30;
      S.photo.tgt = scrollY * 0.56;
      // Rings move slightly against photo for depth contrast
      S.ring1.tgt = scrollY * 0.38;
      S.ring2.tgt = scrollY * 0.42;
      // Chromatic aberration grows with scroll
      S.glitchX.tgt = progress * 6;    // max 6px spread
      S.glitchY.tgt = progress * 3;
    }

    // ── Lerp ──
    S.grid.cur  = lerp(S.grid.cur,  S.grid.tgt,  LERP_SLOW);
    S.orb1.cur  = lerp(S.orb1.cur,  S.orb1.tgt,  LERP_SLOW);
    S.orb2.cur  = lerp(S.orb2.cur,  S.orb2.tgt,  LERP_SLOW);
    S.text.cur  = lerp(S.text.cur,  S.text.tgt,  LERP_MED);
    S.photo.cur = lerp(S.photo.cur, S.photo.tgt, LERP_FAST);
    S.ring1.cur = lerp(S.ring1.cur, S.ring1.tgt, LERP_MED);
    S.ring2.cur = lerp(S.ring2.cur, S.ring2.tgt, LERP_MED);
    S.glitchX.cur = lerp(S.glitchX.cur, S.glitchX.tgt, LERP_MED);
    S.glitchY.cur = lerp(S.glitchY.cur, S.glitchY.tgt, LERP_MED);

    // ── Apply transforms ──
    const p2 = progress * progress; // ease curve

    if (grid)  grid.style.transform  = `translateY(${S.grid.cur.toFixed(2)}px)`;
    if (orb2)  orb2.style.transform  = `translateY(${S.orb2.cur.toFixed(2)}px)`;
    if (orb1)  orb1.style.transform  = `translateY(${S.orb1.cur.toFixed(2)}px)`;

    // Hero text: drift up + fade + very slight scale-down
    if (heroText) {
      const textScale = 1 - progress * 0.055;
      heroText.style.transform = `translateY(${S.text.cur.toFixed(2)}px) scale(${textScale.toFixed(4)})`;
      heroText.style.opacity   = Math.max(0, 1 - progress * 1.8).toFixed(3);
    }

    // Photo wrap: faster drift + zoom-out as exits
    if (photoWrap) {
      const photoScale  = 1 - progress * 0.08;  // scale down slightly as scroll up
      const photoOpacity = Math.max(0, 1 - progress * 1.4);
      photoWrap.style.transform = `translateY(${S.photo.cur.toFixed(2)}px) scale(${photoScale.toFixed(4)})`;
      photoWrap.style.opacity   = photoOpacity.toFixed(3);
    }

    // Rings: independent speed for dimensional depth feel
    if (ring1) ring1.style.transform = `translateY(${(S.ring1.cur * -0.18).toFixed(2)}px)`;
    if (ring2) ring2.style.transform = `translateY(${(S.ring2.cur * -0.22).toFixed(2)}px)`;

    // Bracket corners: stretch outward slightly as photo moves
    const bStretch = (progress * 10).toFixed(1);
    if (bracketTL) bracketTL.style.transform = `translate(${-bStretch}px, ${-bStretch}px)`;
    if (bracketBR) bracketBR.style.transform = `translate(${bStretch}px, ${bStretch}px)`;

    // Live chromatic aberration via CSS vars on photo inner
    if (photoInner && !photoIsGlitching) {
      photoInner.style.setProperty('--chr-x', `${S.glitchX.cur.toFixed(2)}px`);
      photoInner.style.setProperty('--chr-y', `${S.glitchY.cur.toFixed(2)}px`);
      photoInner.style.setProperty('--chr-opacity', (progress * 0.55).toFixed(3));
    }

    // Tint layer intensifies with scroll
    if (tintLayer) {
      tintLayer.style.opacity = (0.3 + progress * 0.7).toFixed(3);
    }

    // ── Scroll-triggered glitch bursts ──
    const glitchZones = [0.15, 0.35, 0.60];
    glitchZones.forEach(zone => {
      const triggerScroll = heroH * zone;
      if (
        scrollY > triggerScroll &&
        scrollY < triggerScroll + 80 &&
        Math.abs(scrollY - lastGlitchAt) > 60
      ) {
        lastGlitchAt = scrollY;
        firePhotoGlitch(zone > 0.4 ? 'hard' : 'soft');
      }
    });

    raf = requestAnimationFrame(tick);
  }

  raf = requestAnimationFrame(tick);
  window.addEventListener('scroll', () => {}, { passive: true });

  // Pause when hero fully off-screen
  const sentinel = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        if (!raf) raf = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(raf);
        raf = null;
      }
    },
    { rootMargin: '200px' }
  );
  sentinel.observe(hero);

  // ── Mouse-parallax: subtle 3D tilt on the photo frame ──
  hero.addEventListener('mousemove', (e) => {
    if (!photoFrame) return;
    const rect   = hero.getBoundingClientRect();
    const cx     = rect.left + rect.width  / 2;
    const cy     = rect.top  + rect.height / 2;
    const dx     = (e.clientX - cx) / (rect.width  / 2); // -1 → 1
    const dy     = (e.clientY - cy) / (rect.height / 2); // -1 → 1
    const rotX   = dy * -5;    // max ±5deg
    const rotY   = dx *  6;    // max ±6deg
    const moveX  = dx * 8;     // photo drifts ±8px
    const moveY  = dy * 6;

    photoFrame.style.transition = 'transform 0.12s ease-out';
    photoFrame.style.transform  =
      `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translate(${moveX.toFixed(2)}px, ${moveY.toFixed(2)}px)`;

    // Parallax move orbs on mouse too
    if (orb1) orb1.style.transform = `translate(${(dx * 18).toFixed(1)}px, ${(S.orb1.cur + dy * 12).toFixed(1)}px)`;
    if (orb2) orb2.style.transform = `translate(${(dx * -12).toFixed(1)}px, ${(S.orb2.cur + dy * -8).toFixed(1)}px)`;
  });

  hero.addEventListener('mouseleave', () => {
    if (photoFrame) {
      photoFrame.style.transition = 'transform 0.6s cubic-bezier(0.4,0,0.2,1)';
      photoFrame.style.transform  = '';
    }
  });
})();


/* ============================================================
   8. SCROLL PROGRESS BAR — Premium thin line at top of page
   ============================================================ */
(function initScrollProgress() {
  const bar = document.createElement('div');
  bar.id = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  bar.style.cssText = `
    position: fixed;
    top: 0; left: 0;
    height: 2px;
    width: 0%;
    background: linear-gradient(90deg, #00d2dc, #0ea5e9);
    z-index: 9999;
    transition: width 0.1s linear;
    pointer-events: none;
    box-shadow: 0 0 8px rgba(0, 210, 220, 0.6);
  `;
  document.body.prepend(bar);

  window.addEventListener('scroll', () => {
    const docH    = document.documentElement.scrollHeight - window.innerHeight;
    const pct     = docH > 0 ? (window.scrollY / docH) * 100 : 0;
    bar.style.width = `${pct.toFixed(2)}%`;
  }, { passive: true });
})();


/* ============================================================
   9. TIMELINE CARDS — Subtle parallax tilt on mouse move
   ============================================================ */
(function initCardTilt() {
  // Only on non-touch devices
  if (window.matchMedia('(hover: none)').matches) return;

  const cards = document.querySelectorAll('.timeline-card, .edu-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect   = card.getBoundingClientRect();
      const x      = e.clientX - rect.left;
      const y      = e.clientY - rect.top;
      const midX   = rect.width  / 2;
      const midY   = rect.height / 2;
      const rotX   = ((y - midY) / midY) * -3;  // max ±3 deg
      const rotY   = ((x - midX) / midX) * 3;

      card.style.transform = `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(4px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();

/* ============================================================
   10. INTRO LOADER — removed
   ============================================================ */
if (false) (function initLoader() {
  const loader   = document.getElementById('intro-loader');
  const barFill  = document.getElementById('loaderBarFill');
  const statusEl = document.getElementById('loaderStatus');
  const pctEl    = document.getElementById('loaderPct');
  const logoWrap = loader?.querySelector('.loader-logo-wrap');
  const logoEl   = loader?.querySelector('.loader-logo');
  const bgEl     = loader?.querySelector('.loader-bg');

  if (!loader) return;

  document.body.classList.add('loading');

  // --- Inject hex row element for data-corruption effect ---
  const hexRow = document.createElement('div');
  hexRow.className = 'loader-hex-row';
  hexRow.textContent = '0x3F A2 00 FF D2 DC 0E A5 E9 00 B4 D8';
  logoWrap && logoWrap.appendChild(hexRow);

  // --- Hex scramble: randomize hex values during glitch ---
  function scrambleHex() {
    const chars = '0123456789ABCDEF';
    let out = '';
    for (let i = 0; i < 36; i++) {
      if (i > 0 && i % 3 === 2) { out += ' '; continue; }
      out += chars[Math.floor(Math.random() * 16)];
    }
    hexRow.textContent = out;
  }
  let hexInterval = null;
  function startHexScramble() {
    hexInterval = setInterval(scrambleHex, 60);
  }
  function stopHexScramble() {
    clearInterval(hexInterval);
    hexRow.textContent = '0x3F A2 00 FF D2 DC 0E A5 E9 00 B4 D8';
  }

  // --- Status label scramble during hard glitch ---
  const STATUS_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
  let savedStatus = '';
  let statusScrambleInterval = null;
  function startStatusScramble(len) {
    statusScrambleInterval = setInterval(() => {
      let s = '';
      for (let i = 0; i < len; i++) {
        s += STATUS_CHARS[Math.floor(Math.random() * STATUS_CHARS.length)];
      }
      if (statusEl) statusEl.textContent = s;
    }, 50);
  }
  function stopStatusScramble(restore) {
    clearInterval(statusScrambleInterval);
    if (statusEl && restore) statusEl.textContent = restore;
  }

  // --- Progress stages (spread over ~5.0s) ---
  const stages = [
    { pct:  4,  label: 'Initializing...',          delay:   0  },
    { pct: 12,  label: 'Loading kernel...',         delay: 350  },
    { pct: 24,  label: 'Mounting filesystem...',    delay: 700  },
    { pct: 37,  label: 'Loading assets...',         delay: 1100 },
    { pct: 51,  label: 'Building interface...',     delay: 1550 },
    { pct: 63,  label: 'Connecting modules...',     delay: 2000 },
    { pct: 74,  label: 'Compiling shaders...',      delay: 2450 },
    { pct: 83,  label: 'Patching system...',        delay: 2900 },
    { pct: 91,  label: 'Almost ready...',           delay: 3400 },
    { pct: 97,  label: 'Finalizing...',             delay: 3900 },
    { pct: 100, label: 'ACCESS GRANTED.',           delay: 4400 },
  ];

  stages.forEach(({ pct, label, delay }) => {
    setTimeout(() => {
      if (barFill) barFill.style.width = pct + '%';
      if (pctEl)   pctEl.textContent   = pct + '%';
      if (statusEl) {
        statusEl.style.color         = pct === 100 ? 'var(--accent)' : '';
        statusEl.style.letterSpacing = pct === 100 ? '0.28em' : '';
        statusEl.textContent         = label;
        savedStatus = label;
      }
    }, delay);
  });

  // --- Core glitch burst fire ---
  function fireGlitch(intensity, duration) {
    if (!logoEl) return;

    const isHard = intensity === 'hard';

    // Apply classes to logo-wrap (not the logo itself) for shake
    logoEl.classList.add('loader-glitch-burst');
    if (isHard) logoEl.classList.add('loader-glitch-hard');
    if (bgEl) bgEl.classList.add('loader-bg-flash');

    // Hex scramble always
    startHexScramble();
    // Status scramble only on hard
    if (isHard && savedStatus) {
      startStatusScramble(savedStatus.length);
    }

    setTimeout(() => {
      logoEl.classList.remove('loader-glitch-burst', 'loader-glitch-hard');
      if (bgEl) bgEl.classList.remove('loader-bg-flash');
      stopHexScramble();
      if (isHard) stopStatusScramble(savedStatus);
    }, duration);
  }

  // --- Glitch schedule: more frequent, escalating ---
  // Early soft pops
  setTimeout(() => fireGlitch('soft',  140),  550);
  setTimeout(() => fireGlitch('soft',  180),  900);
  // First hard hit
  setTimeout(() => fireGlitch('hard',  280), 1350);
  // Mid-load rhythm
  setTimeout(() => fireGlitch('soft',  120), 1700);
  setTimeout(() => fireGlitch('hard',  320), 2050);
  setTimeout(() => fireGlitch('soft',  160), 2400);
  // Heavy cascade
  setTimeout(() => fireGlitch('hard',  380), 2800);
  setTimeout(() => fireGlitch('soft',  100), 3150);
  setTimeout(() => fireGlitch('hard',  420), 3500);
  // Pre-finale bursts
  setTimeout(() => fireGlitch('soft',  180), 3850);
  setTimeout(() => fireGlitch('hard',  460), 4150);

  // --- Final glitch storm ---
  setTimeout(() => {
    if (!loader) return;
    loader.classList.add('loader-final-glitch');
    fireGlitch('hard', 700);
    // Rapid double-tap
    setTimeout(() => fireGlitch('hard', 300), 350);
  }, 4650);

  // --- Dismiss ---
  setTimeout(() => {
    document.body.classList.remove('loading');
    loader.classList.remove('loader-final-glitch');
    loader.classList.add('loader-exit');
    setTimeout(() => loader.classList.add('loader-done'), 900);
  }, 5600);
})();


/* ============================================================
   11. GLITCH NAV LOGO — handled automatically via CSS
   ============================================================ */
// Nav logo glitch is now fully CSS-driven (no JS needed)

/* ============================================================
   12. SECTION GLITCH SYSTEM
   About, Experience, Education, Skills, Creations
   ============================================================ */
(function initSectionGlitch() {

  /* ── 1. Stamp data-text on every section-title so CSS ::before/::after
          can use attr(data-text) for the ghost layers ── */
  document.querySelectorAll('.section-title').forEach(el => {
    el.setAttribute('data-text', el.textContent.trim());
  });

  /* ── 2. Stamp data-text on every section-tag too ── */
  document.querySelectorAll('.section-tag').forEach(el => {
    el.setAttribute('data-text', el.textContent.trim());
  });

  /* ── 3. Inject a scan-line div into each target section ── */
  const SECTIONS = ['about','experience','education','skills','creations'];
  SECTIONS.forEach(id => {
    const sec = document.getElementById(id);
    if (!sec) return;
    sec.style.position = 'relative'; // ensure scan line positions correctly
    const scan = document.createElement('div');
    scan.className = 'section-glitch-scan';
    scan.setAttribute('aria-hidden', 'true');
    sec.prepend(scan);
  });

  /* ── 4. Helper: fire class then remove it after animation ── */
  function flashClass(el, cls, duration) {
    el.classList.remove(cls);
    void el.offsetWidth; // reflow to restart
    el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), duration);
  }

  /* ── 5. Per-section entry burst ── */
  function onSectionEnter(section) {
    const id = section.id;

    // Sweep scan line across the top
    const scan = section.querySelector('.section-glitch-scan');
    if (scan) flashClass(scan, 'fire', 800);

    // Section-specific card/element bursts
    if (id === 'about') {
      const card = section.querySelector('.about-card');
      if (card) setTimeout(() => flashClass(card, 'glitch-enter', 550), 120);
    }

    if (id === 'experience') {
      // Support both new premium cards and legacy timeline cards
      const cards = section.querySelectorAll('.exp-card, .timeline-card');
      cards.forEach((card, i) => {
        setTimeout(() => flashClass(card, 'glitch-enter', 560), 80 + i * 200);
      });
      // Idle periodic glitch on exp cards
      const expCards = section.querySelectorAll('.exp-card');
      expCards.forEach((card, i) => {
        setTimeout(() => {
          if (!card._idleGlitch) {
            card._idleGlitch = setInterval(() => {
              card.style.animation = 'none';
              void card.offsetWidth;
              card.style.animation = 'excCardIdleGlitch 0.5s steps(1) 1';
              setTimeout(() => { card.style.animation = ''; }, 600);
            }, 9000 + i * 3000 + Math.random() * 4000);
          }
        }, 1200);
      });
    }

    if (id === 'education') {
      const cards = section.querySelectorAll('.edu-card');
      cards.forEach((card, i) => {
        setTimeout(() => flashClass(card, 'glitch-enter', 480), 100 + i * 160);
      });
    }

    if (id === 'skills') {
      const groups = section.querySelectorAll('.skills-group');
      groups.forEach((g, i) => {
        setTimeout(() => flashClass(g, 'glitch-enter', 450), 60 + i * 120);
      });
    }

    if (id === 'creations') {
      const cards = section.querySelectorAll('.creation-card');
      cards.forEach((card, i) => {
        setTimeout(() => flashClass(card, 'glitch-enter', 580), 80 + i * 150);
      });
    }
  }

  /* ── 6. IntersectionObserver — fires once when section enters view ── */
  const secObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          onSectionEnter(entry.target);
          secObserver.unobserve(entry.target); // one-shot
        }
      });
    },
    { threshold: 0.08 }
  );

  SECTIONS.forEach(id => {
    const sec = document.getElementById(id);
    if (sec) secObserver.observe(sec);
  });

  /* ── 7. Periodic re-glitch on section titles while in view ── */
  // Every ~8s, fire a subtle double-flash on whichever title is visible
  const titleObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        const title = entry.target.querySelector('.section-title');
        if (!title) return;

        if (entry.isIntersecting) {
          // Start periodic micro-flash
          if (title._glitchTimer) return;
          title._glitchTimer = setInterval(() => {
            // Brief brightness pop to make CSS glitch layers more visible
            title.style.transition = 'filter 0.05s steps(1)';
            title.style.filter = 'brightness(1.15) hue-rotate(8deg)';
            setTimeout(() => {
              title.style.filter = 'brightness(0.85) hue-rotate(-4deg)';
              setTimeout(() => {
                title.style.filter = '';
              }, 60);
            }, 60);
          }, 8000 + Math.random() * 4000);
        } else {
          clearInterval(title._glitchTimer);
          title._glitchTimer = null;
          title.style.filter = '';
        }
      });
    },
    { threshold: 0.2 }
  );

  SECTIONS.forEach(id => {
    const sec = document.getElementById(id);
    if (sec) titleObserver.observe(sec);
  });

})();

/* ============================================================
   13. CONTACT FORM — Validation + mailto + glitch effects
   ============================================================ */
(function initContactForm() {
  const form       = document.getElementById('contactForm');
  const submitBtn  = document.getElementById('cfSubmitBtn');
  const successEl  = document.getElementById('cfSuccess');
  if (!form) return;

  // ── Field references ──
  const fields = {
    name:    { input: document.getElementById('cf-name'),    err: document.getElementById('cf-name-err'),    msg: 'ERR: name required' },
    email:   { input: document.getElementById('cf-email'),   err: document.getElementById('cf-email-err'),   msg: 'ERR: valid email required' },
    subject: { input: document.getElementById('cf-subject'), err: document.getElementById('cf-subject-err'), msg: 'ERR: subject required' },
    message: { input: document.getElementById('cf-message'), err: document.getElementById('cf-message-err'), msg: 'ERR: message required' },
  };

  // ── Validate single field ──
  function validateField(key) {
    const { input, err, msg } = fields[key];
    let valid = input.value.trim() !== '';
    if (key === 'email' && valid) {
      valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
    }
    err.textContent = valid ? '' : msg;
    input.classList.toggle('cf-input-error', !valid);
    return valid;
  }

  // ── Live validation on blur ──
  Object.keys(fields).forEach(key => {
    const { input } = fields[key];
    input.addEventListener('blur', () => validateField(key));
    input.addEventListener('input', () => {
      if (input.classList.contains('cf-input-error')) validateField(key);
    });
  });

  // ── Glitch burst helper on form panel ──
  function glitchFormPanel() {
    const panel = document.querySelector('.contact-form-panel');
    if (!panel) return;
    panel.style.filter = 'brightness(1.05) hue-rotate(8deg)';
    setTimeout(() => { panel.style.filter = 'brightness(0.97) hue-rotate(-3deg)'; }, 60);
    setTimeout(() => { panel.style.filter = 'brightness(1.02) hue-rotate(4deg)'; }, 120);
    setTimeout(() => { panel.style.filter = ''; }, 200);
    // Corner flash
    document.querySelectorAll('.cf-corner').forEach(c => {
      c.style.borderColor = 'rgba(255,40,110,0.9)';
      setTimeout(() => { c.style.borderColor = ''; }, 220);
    });
  }

  // ── Submit handler ──
  form.addEventListener('submit', function(e) {
    e.preventDefault();

    // Validate all
    const allValid = Object.keys(fields).map(validateField).every(Boolean);

    if (!allValid) {
      glitchFormPanel();
      // Shake invalid inputs
      Object.keys(fields).forEach(key => {
        const { input } = fields[key];
        if (input.classList.contains('cf-input-error')) {
          input.style.animation = 'none';
          void input.offsetWidth;
          input.style.animation = 'inputShake 0.3s ease';
          setTimeout(() => { input.style.animation = ''; }, 350);
        }
      });
      return;
    }

    // Build mailto
    const name    = fields.name.input.value.trim();
    const email   = fields.email.input.value.trim();
    const subject = fields.subject.input.value.trim();
    const message = fields.message.input.value.trim();

    const mailtoSubject = encodeURIComponent(subject);
    const mailtoBody    = encodeURIComponent(`From: ${name} <${email}>\n\n${message}`);
    const mailto = `mailto:pdeybdeyb@gmail.com?subject=${mailtoSubject}&body=${mailtoBody}`;

    // Glitch burst on success
    glitchFormPanel();
    submitBtn.disabled = true;
    submitBtn.querySelector('.cf-btn-text').textContent = 'Sending...';

    setTimeout(() => {
      window.location.href = mailto;

      // Show success message
      if (successEl) {
        successEl.hidden = false;
      }
      submitBtn.querySelector('.cf-btn-text').textContent = 'Sent ✓';
    }, 300);
  });

  // ── Periodic subtle glitch on the form panel while in view ──
  const panel = document.querySelector('.contact-form-panel');
  if (panel) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          if (panel._glitchTimer) return;
          panel._glitchTimer = setInterval(() => {
            glitchFormPanel();
          }, 7000 + Math.random() * 5000);
        } else {
          clearInterval(panel._glitchTimer);
          panel._glitchTimer = null;
          panel.style.filter = '';
        }
      });
    }, { threshold: 0.15 });
    obs.observe(panel);
  }

  // ── Add contact section to glitch system ──
  const contactSec = document.getElementById('contact');
  if (contactSec) {
    contactSec.style.position = 'relative';
    const scan = contactSec.querySelector('.section-glitch-scan');
    // stamp data-text on heading
    const title = contactSec.querySelector('.section-title');
    const tag   = contactSec.querySelector('.section-tag');
    if (title) title.setAttribute('data-text', title.textContent.trim());
    if (tag)   tag.setAttribute('data-text',   tag.textContent.trim());

    const secObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          if (scan) {
            scan.classList.remove('fire');
            void scan.offsetWidth;
            scan.classList.add('fire');
            setTimeout(() => scan.classList.remove('fire'), 800);
          }
          secObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    secObs.observe(contactSec);
  }

})();