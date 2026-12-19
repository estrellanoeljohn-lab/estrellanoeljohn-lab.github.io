/* ============================================================
   JJK Cursed Energy Portfolio — script.js
   Pure vanilla JS · No dependencies
   ============================================================ */
(function () {
  'use strict';

  /* ----------------------------------------------------------
     Helpers
     ---------------------------------------------------------- */
  const $ = (s, ctx) => (ctx || document).querySelector(s);
  const $$ = (s, ctx) => [...(ctx || document).querySelectorAll(s)];
  const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----------------------------------------------------------
     1. Theme Toggle  (Limitless ↔ Shrine)
     ---------------------------------------------------------- */
  function initThemeToggle() {
    const root = document.documentElement;
    const saved = localStorage.getItem('jjk-theme');

    // Apply saved theme before paint
    if (saved === 'shrine') {
      root.setAttribute('data-theme', 'shrine');
    }

    // Find or create toggle button in header
    const header = $('.top .wrap');
    if (!header) return;

    let btn = $('.theme-toggle');
    if (!btn) {
      btn = document.createElement('button');
      btn.className = 'theme-toggle';
      btn.type = 'button';
      btn.setAttribute('aria-label', 'Toggle theme between Limitless and Shrine');
      header.appendChild(btn);
    }

    function applyLabel() {
      const isShrine = root.getAttribute('data-theme') === 'shrine';
      btn.textContent = isShrine ? '宿' : '∞';
      btn.title = isShrine ? 'Switch to Limitless' : 'Switch to Shrine';

      // Update <meta name="theme-color">
      const metaTheme = $('meta[name="theme-color"]');
      if (metaTheme) {
        metaTheme.setAttribute('content', isShrine ? '#1a0005' : '#07070b');
        metaTheme.removeAttribute('media');
      }
    }

    applyLabel();

    btn.addEventListener('click', () => {
      const isShrine = root.getAttribute('data-theme') === 'shrine';
      if (isShrine) {
        root.removeAttribute('data-theme');
        localStorage.removeItem('jjk-theme');
      } else {
        root.setAttribute('data-theme', 'shrine');
        localStorage.setItem('jjk-theme', 'shrine');
      }
      applyLabel();

      // Let the canvas pick up new colors
      refreshWispColors();
    });
  }

  /* ----------------------------------------------------------
     1a. Compact Mobile Navigation Drawer
     ---------------------------------------------------------- */
  function initMobileNav() {
    const header = $('.top');
    const toggle = $('.menu-toggle', header);
    const nav = $('#mainNav', header);
    if (!header || !toggle || !nav) return;

    function setOpen(isOpen) {
      header.classList.toggle('nav-open', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    }

    toggle.addEventListener('click', () => {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) setOpen(false);
    });

    document.addEventListener('click', (event) => {
      if (header.classList.contains('nav-open') && !header.contains(event.target)) {
        setOpen(false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && header.classList.contains('nav-open')) {
        setOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 768) setOpen(false);
    });
  }

  /* ----------------------------------------------------------
     2. Black Flash Click Effect (Event delegation)
     ---------------------------------------------------------- */
  function initBlackFlash() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.btn.primary');
      if (btn) {
        btn.classList.add('black-flash');
        setTimeout(() => btn.classList.remove('black-flash'), 300);
      }
    });
  }

  /* ----------------------------------------------------------
     3. Cursed Energy Wisps  (Hero Canvas)
     ---------------------------------------------------------- */
  let wispColors = { accent: '#00f0ff', accentAlt: '#5a189a' };
  let animFrameId = null;

  function refreshWispColors() {
    const style = getComputedStyle(document.documentElement);
    wispColors.accent = style.getPropertyValue('--accent-primary').trim() || style.getPropertyValue('--accent').trim() || '#00f0ff';
    wispColors.accentAlt =
      style.getPropertyValue('--accent-alt').trim() || '#5a189a';
  }

  function initWisps() {
    if (prefersReducedMotion()) return;

    const hero = $('.hero');
    if (!hero) return;

    refreshWispColors();

    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    Object.assign(canvas.style, {
      position: 'absolute',
      inset: '0',
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
      zIndex: '0',
    });

    // Insert canvas as first child so text layers sit above it
    hero.prepend(canvas);

    const ctx = canvas.getContext('2d');
    const PARTICLE_COUNT = 30;
    let particles = [];

    function resize() {
      const rect = hero.getBoundingClientRect();
      canvas.width = rect.width * devicePixelRatio;
      canvas.height = rect.height * devicePixelRatio;
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    }

    function createParticle(fullHeight) {
      const rect = hero.getBoundingClientRect();
      return {
        x: Math.random() * rect.width,
        y: fullHeight
          ? Math.random() * rect.height
          : rect.height + Math.random() * 20,
        r: 1 + Math.random() * 2,
        speed: 0.2 + Math.random() * 0.3,
        drift: Math.random() * Math.PI * 2,
        driftSpeed: 0.003 + Math.random() * 0.005,
        alpha: 0.3 + Math.random() * 0.5,
        color: Math.random() > 0.5 ? 'accent' : 'accentAlt',
      };
    }

    function resetParticle(p) {
      const rect = hero.getBoundingClientRect();
      p.x = Math.random() * rect.width;
      p.y = rect.height + Math.random() * 20;
      p.alpha = 0.3 + Math.random() * 0.5;
      p.r = 1 + Math.random() * 2;
      p.speed = 0.2 + Math.random() * 0.3;
    }

    function draw() {
      const rect = hero.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);

      for (const p of particles) {
        p.y -= p.speed;
        p.drift += p.driftSpeed;
        p.x += Math.sin(p.drift) * 0.3;
        p.alpha -= 0.001;

        if (p.y < -10 || p.alpha <= 0) {
          resetParticle(p);
        }

        const color =
          p.color === 'accent' ? wispColors.accent : wispColors.accentAlt;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      animFrameId = requestAnimationFrame(draw);
    }

    // Build initial particle set
    resize();
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push(createParticle(true));
    }
    animFrameId = requestAnimationFrame(draw);

    // Resize handler (debounced)
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 150);
    });
  }

  /* ----------------------------------------------------------
     4. Domain Expansion Scroll Reveal
     ---------------------------------------------------------- */
  function initScrollReveal() {
    const targets = $$('section, .proj-card, .proj, .help div, .skills div');
    if (!targets.length) return;

    // If reduced motion, make everything visible immediately
    if (prefersReducedMotion()) {
      targets.forEach((el) => {
        el.classList.add('reveal', 'visible');
      });
      return;
    }

    targets.forEach((el) => el.classList.add('reveal'));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    targets.forEach((el) => observer.observe(el));
  }

  /* ----------------------------------------------------------
     5. Japanese Watermarks Injection
     ---------------------------------------------------------- */
  function initWatermarks() {
    const kanji = ['領域展開', '術式', '呪力', '無量空処', '黒閃'];
    const sections = $$('section');

    sections.forEach((section, i) => {
      // Avoid duplicate watermarks
      if (section.querySelector('.watermark')) return;

      if (getComputedStyle(section).position === 'static') {
        section.style.position = 'relative';
      }

      const mark = document.createElement('div');
      mark.className = 'watermark';
      mark.textContent = kanji[i % kanji.length];
      mark.setAttribute('aria-hidden', 'true');

      Object.assign(mark.style, {
        position: 'absolute',
        writingMode: 'vertical-rl',
        right: '1rem',
        top: '50%',
        transform: 'translateY(-50%)',
      });

      section.appendChild(mark);
    });
  }

  /* ----------------------------------------------------------
     6. Hero Corner Reticles
     ---------------------------------------------------------- */
  function initHeroReticles() {
    const hero = $('.hero');
    if (hero) {
      hero.style.position = 'relative';
    }
  }

  /* ----------------------------------------------------------
     7. Dynamic Navbar Active Section Tracking
     ---------------------------------------------------------- */
  function initNavHighlight() {
    const sections = $$('section[id]');
    const navLinks = $$('header nav a');
    if (!sections.length || !navLinks.length) return;

    function updateActiveNav() {
      const scrollPos = window.scrollY + 140; // account for header offset
      let currentSectionId = '';

      for (const section of sections) {
        const top = section.offsetTop;
        const height = section.offsetHeight;
        if (scrollPos >= top && scrollPos < top + height) {
          currentSectionId = section.getAttribute('id');
          break;
        }
      }

      // If scrolled to near the bottom of the page, activate the contact link
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 60) {
        currentSectionId = 'contact';
      }

      navLinks.forEach((link) => {
        const href = link.getAttribute('href');
        if (currentSectionId && href === `#${currentSectionId}`) {
          link.classList.add('active');
          link.setAttribute('aria-current', 'true');
        } else {
          link.classList.remove('active');
          link.removeAttribute('aria-current');
        }
      });
    }

    let ticking = false;
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          requestAnimationFrame(() => {
            updateActiveNav();
            ticking = false;
          });
          ticking = true;
        }
      },
      { passive: true }
    );

    updateActiveNav();
  }

  /* ----------------------------------------------------------
     8. Project Coverflow Showcase
     ---------------------------------------------------------- */
  function initProjectShowcase() {
    const section = $('#projects');
    const grid = $('#projectGrid');
    const details = $('#showcaseDetails');
    const dotsHost = $('#showcaseDots');
    const counter = $('#showcaseCounter');
    const toggle = $('#projectsViewToggle');
    if (!section || !grid || !details || !dotsHost) return;
    const cards = $$('.project-card', grid);
    cards.forEach((card) => card.querySelectorAll('.proj-carousel img').forEach((img) => img.setAttribute('draggable', 'false')));
    const visibleCards = cards;
    let activeIndex = 0;
    const modulo = (n, length) => ((n % length) + length) % length;

    function updateActiveSlide(index = activeIndex) {
      if (!visibleCards.length) return;
      activeIndex = modulo(index, visibleCards.length);
      const length = visibleCards.length;
      visibleCards.forEach((card, idx) => {
        const raw = modulo(idx - activeIndex, length);
        const offset = raw > Math.floor(length / 2) ? raw - length : raw;
        card.dataset.offset = String(offset);
        card.classList.toggle('is-active', offset === 0);
        card.classList.toggle('is-neighbor', Math.abs(offset) === 1);
        card.classList.toggle('is-outer', Math.abs(offset) >= 2);
        card.setAttribute('aria-current', offset === 0 ? 'true' : 'false');
      });
      grid.querySelector('.project-slide-duplicate')?.remove();
      if (length === 4) {
        const outerCard = visibleCards[modulo(activeIndex + 2, length)];
        const duplicate = outerCard.cloneNode(true);
        duplicate.classList.add('project-slide-duplicate', 'is-outer');
        duplicate.classList.remove('is-active', 'is-neighbor');
        duplicate.dataset.offset = '-2';
        duplicate.setAttribute('aria-hidden', 'true');
        duplicate.removeAttribute('aria-current');
        duplicate.querySelector('.proj-card-top')?.setAttribute('aria-hidden', 'true');
        duplicate.querySelector('.proj-card-content')?.remove();
        duplicate.querySelector('.card-footer')?.remove();
        duplicate.querySelector('.proj-carousel')?.removeAttribute('data-carousel');
        duplicate.querySelectorAll('.carousel-arrow,.carousel-dots').forEach((control) => control.remove());
        grid.append(duplicate);
      }
      dotsHost.replaceChildren(...visibleCards.map((card, idx) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = `showcase-dot${idx === activeIndex ? ' active' : ''}`;
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-label', `Show ${$('.proj-card-title', card).textContent}`);
        dot.setAttribute('aria-selected', String(idx === activeIndex));
        dot.addEventListener('click', () => updateActiveSlide(idx));
        return dot;
      }));
      if (counter) counter.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(length).padStart(2, '0')}`;
      const card = visibleCards[activeIndex];
      const badge = $('.proj-card-top .proj-badge', card);
      const title = $('.proj-card-title', card);
      const description = $('.proj-card-desc', card);
      const tags = $('.proj-tags', card);
      const actions = $('.proj-card-actions', card);
      details.replaceChildren();
      [badge, title, description, tags, actions].forEach((node) => { if (node) details.append(node.cloneNode(true)); });
    }

    function step(direction) {
      if (section.classList.contains('is-overview') || !visibleCards.length) return;
      updateActiveSlide(activeIndex + direction);
    }
    $('#showcasePrev')?.addEventListener('click', () => step(-1));
    $('#showcaseNext')?.addEventListener('click', () => step(1));
    toggle?.addEventListener('click', () => {
      const expanded = section.classList.toggle('is-overview');
      if (expanded) grid.querySelector('.project-slide-duplicate')?.remove();
      toggle.setAttribute('aria-expanded', String(expanded));
      toggle.textContent = expanded ? '← Back to Showcase' : 'View All Projects ↗';
      if (!expanded) updateActiveSlide(activeIndex);
    });
    let suppressClickUntil = 0;
    grid.addEventListener('click', (event) => {
      if (Date.now() < suppressClickUntil) return;
      const card = event.target.closest('.project-card');
      if (!card) return;
      if (section.classList.contains('is-overview')) {
        if (event.target.closest('button, a')) return;
        const caseStudyButton = $('.proj-case-btn', card);
        if (caseStudyButton) caseStudyButton.click();
        return;
      }
      if (card.classList.contains('is-active')) {
        const caseStudyButton = $('.proj-case-btn', card);
        if (caseStudyButton) caseStudyButton.click();
        return;
      }
      const index = visibleCards.indexOf(card);
      if (index >= 0) updateActiveSlide(index);
    });
    document.addEventListener('keydown', (event) => {
      const box = section.getBoundingClientRect();
      if (section.classList.contains('is-overview') || $('#caseStudyModal.is-open') || $('#imageLightbox.is-open') || box.bottom <= 0 || box.top >= innerHeight || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
      if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); step(1); }
    });
    let touchStartX = null;
    grid.addEventListener('touchstart', (event) => { touchStartX = event.changedTouches[0].clientX; }, { passive:true });
    grid.addEventListener('touchend', (event) => {
      if (touchStartX === null) return;
      const delta = event.changedTouches[0].clientX - touchStartX;
      if (Math.abs(delta) > 45) {
        updateActiveSlide(activeIndex + (delta < 0 ? 1 : -1));
        suppressClickUntil = Date.now() + 500;
      }
      touchStartX = null;
    }, { passive:true });
    updateActiveSlide(0);
  }

  /* ----------------------------------------------------------
     9. Horizontal Screenshot Carousels
     ---------------------------------------------------------- */
  function initCarousels() {
    const carousels = $$('[data-carousel]');

    carousels.forEach((carousel) => {
      const track = carousel.querySelector('.carousel-track');
      if (!track) return;

      const items = $$('.carousel-item', track);
      if (items.length === 0) return;

      const prevBtn = carousel.querySelector('.carousel-prev');
      const nextBtn = carousel.querySelector('.carousel-next');
      const dots = $$('.carousel-dot', carousel);

      function getActiveIndex() {
        if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 10) {
          return items.length - 1;
        }
        const trackRect = track.getBoundingClientRect();
        const trackPaddingLeft = parseFloat(window.getComputedStyle(track).paddingLeft) || 0;
        const targetX = trackRect.left + trackPaddingLeft;
        let closestIdx = 0;
        let minDiff = Infinity;
        items.forEach((item, idx) => {
          const itemRect = item.getBoundingClientRect();
          const diff = Math.abs(itemRect.left - targetX);
          if (diff < minDiff) {
            minDiff = diff;
            closestIdx = idx;
          }
        });
        return closestIdx;
      }

      function updateDots() {
        const activeIdx = getActiveIndex();
        dots.forEach((dot, idx) => {
          dot.classList.toggle('active', idx === activeIdx);
        });
      }

      function scrollToItem(targetIndex) {
        const clampedIndex = Math.max(0, Math.min(items.length - 1, targetIndex));
        const targetItem = items[clampedIndex];
        if (!targetItem) return;

        const trackRect = track.getBoundingClientRect();
        const itemRect = targetItem.getBoundingClientRect();
        const trackPaddingLeft = parseFloat(window.getComputedStyle(track).paddingLeft) || 0;
        const targetLeft = track.scrollLeft + (itemRect.left - (trackRect.left + trackPaddingLeft));

        track.scrollTo({
          left: Math.max(0, targetLeft),
          behavior: prefersReducedMotion() ? 'auto' : 'smooth'
        });
      }

      if (prevBtn) {
        prevBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const current = getActiveIndex();
          let nextIndex = current - 1;
          if (nextIndex < 0) {
            nextIndex = items.length - 1;
          }
          scrollToItem(nextIndex);
        });
      }

      if (nextBtn) {
        nextBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const current = getActiveIndex();
          let nextIndex = current + 1;
          if (nextIndex >= items.length) {
            nextIndex = 0;
          }
          scrollToItem(nextIndex);
        });
      }

      dots.forEach((dot, idx) => {
        dot.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          scrollToItem(idx);
        });
      });

      let ticking = false;
      track.addEventListener('scroll', () => {
        if (!ticking) {
          window.requestAnimationFrame(() => {
            updateDots();
            ticking = false;
          });
          ticking = true;
        }
      }, { passive: true });

      updateDots();
    });
  }

  /* ----------------------------------------------------------
     10. Domain Expansion Case Study Modal
     ---------------------------------------------------------- */
  function initCaseStudyModal() {
    const modal = $('#caseStudyModal');
    const closeBtn = $('#caseStudyCloseBtn');
    const backdrop = $('#caseStudyBackdrop');
    if (!modal || !closeBtn) return;

    const panels = $$('.case-study-panel', modal);
    let triggerSource = null;

    function openModal(panelId, triggerEl) {
      triggerSource = triggerEl;
      panels.forEach((p) => {
        const isTarget = p.id === panelId;
        p.hidden = !isTarget;

        if (isTarget) {
          // Conditionally hide action links if no valid URL is defined
          p.querySelectorAll('.case-study-actions a').forEach((link) => {
            const href = (link.getAttribute('href') || '').trim();
            if (!href || href === '#' || href === 'javascript:void(0)') {
              link.style.display = 'none';
            } else {
              link.style.display = '';
            }
          });

          // Hide case-study-actions container if it has no visible children
          p.querySelectorAll('.case-study-actions').forEach((actions) => {
            const visibleChildren = [...actions.children].filter(
              (el) => el.style.display !== 'none'
            );
            actions.style.display = visibleChildren.length ? '' : 'none';
          });

          // Reset carousel scroll and active dot inside active panel
          p.querySelectorAll('[data-carousel]').forEach((car) => {
            const track = car.querySelector('.carousel-track');
            if (track) track.scrollLeft = 0;
            const dots = car.querySelectorAll('.carousel-dot');
            dots.forEach((d, i) => d.classList.toggle('active', i === 0));
          });
        }
      });

      modal.hidden = false;
      modal.setAttribute('aria-hidden', 'false');
      void modal.offsetWidth; // Force layout recalculation for smooth transition
      modal.classList.add('is-open');
      document.body.style.overflow = 'hidden';

      closeBtn.focus();
    }

    function closeModal() {
      if (!modal.classList.contains('is-open')) return;

      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';

      setTimeout(() => {
        if (!modal.classList.contains('is-open')) {
          modal.hidden = true;
          panels.forEach((p) => (p.hidden = true));
          if (triggerSource && typeof triggerSource.focus === 'function') {
            triggerSource.focus();
          }
        }
      }, 260);
    }

    document.addEventListener('click', (event) => {
      const btn = event.target.closest('.proj-case-btn');
      if (btn) {
        const modalId = btn.dataset.modal;
        if (modalId) {
          openModal(modalId, btn);
        }
      }
    });

    closeBtn.addEventListener('click', closeModal);

    if (backdrop) {
      backdrop.addEventListener('click', closeModal);
    }

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeModal();
      }
    });

    document.addEventListener('keydown', (e) => {
      const lightbox = $('#imageLightbox');
      if (lightbox && lightbox.classList.contains('is-open')) {
        return; // Lightbox handles Escape
      }
      if (e.key === 'Escape' && modal.classList.contains('is-open')) {
        closeModal();
      }
    });
  }

  /* ----------------------------------------------------------
     10. Lightweight Vanilla Image Lightbox
     ---------------------------------------------------------- */
  function initImageLightbox() {
    const lightbox = $('#imageLightbox');
    const lightboxImg = $('#lightboxImg');
    const lightboxCap = $('#lightboxCap');
    const closeBtn = $('#lightboxCloseBtn');
    const backdrop = $('#lightboxBackdrop');
    if (!lightbox || !lightboxImg) return;

    let previousFocus = null;

    function openLightbox(src, alt, caption, triggerEl) {
      previousFocus = triggerEl;
      lightboxImg.src = src;
      lightboxImg.alt = alt || '';
      if (lightboxCap) {
        lightboxCap.textContent = caption || alt || '';
        lightboxCap.style.display = caption || alt ? 'block' : 'none';
      }

      lightbox.hidden = false;
      lightbox.setAttribute('aria-hidden', 'false');
      void lightbox.offsetWidth; // Force reflow
      lightbox.classList.add('is-open');

      if (closeBtn) closeBtn.focus();
    }

    function closeLightbox() {
      if (!lightbox.classList.contains('is-open')) return;

      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');

      setTimeout(() => {
        if (!lightbox.classList.contains('is-open')) {
          lightbox.hidden = true;
          lightboxImg.src = 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\'/%3E';
          if (previousFocus && typeof previousFocus.focus === 'function') {
            previousFocus.focus();
          }
        }
      }, 250);
    }

    // Attach to all screenshot triggers in the Case Study gallery
    $$('.case-study-gallery .shot-trigger').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const img = btn.querySelector('img');
        if (!img) return;
        const cap = btn.querySelector('.cap');
        let capText = '';
        if (cap) {
          const clone = cap.cloneNode(true);
          clone.querySelectorAll('.sr, [aria-hidden="true"]').forEach((el) => el.remove());
          capText = clone.textContent.trim();
        }
        openLightbox(img.src, img.alt, capText, btn);
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (backdrop) backdrop.addEventListener('click', closeLightbox);

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('is-open')) {
        e.stopImmediatePropagation();
        closeLightbox();
      }
    });
  }

  /* ----------------------------------------------------------
     Boot
     ---------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initMobileNav();
    initBlackFlash();
    initWisps();
    initScrollReveal();
    initWatermarks();
    initHeroReticles();
    initNavHighlight();
    initProjectShowcase();
    initCarousels();
    initCaseStudyModal();
    initImageLightbox();
  });
})();
