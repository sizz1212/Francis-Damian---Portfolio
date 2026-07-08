document.addEventListener('DOMContentLoaded', () => {

  const reducedMotionMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  const prefersReducedMotion = reducedMotionMQ.matches;

  /* ---------- Page loader (brief intro before anything else) ---------- */
  const loader = document.getElementById('pageLoader');
  const hideLoader = () => {
    if (!loader) return;
    loader.classList.add('loader-hidden');
    setTimeout(() => loader.remove(), 600);
  };
  if (prefersReducedMotion) {
    hideLoader();
  } else {
    window.addEventListener('load', () => setTimeout(hideLoader, 700));
    // Safety net in case 'load' is slow to fire (e.g. fonts/CDN).
    setTimeout(hideLoader, 1800);
  }

  /* ---------- Page transitions: distinct, elaborated wipe per section ---------- */
  const ptEl = document.getElementById('pageTransition');
  const ptLabel = document.getElementById('ptLabel');
  const ptIndex = document.getElementById('ptIndex');
  const ptSub = document.getElementById('ptSub');

  const SECTION_TRANSITIONS = {
    home:      'pt-fade',
    profile:   'pt-curtain',
    projects:  'pt-diagonal',
    skills:    'pt-stripes',
    education: 'pt-iris',
    contact:   'pt-slide'
  };

  const SECTION_LABELS = {
    home:      'Home',
    profile:   'Profile',
    projects:  'Projects',
    skills:    'Skills',
    education: 'Education',
    contact:   'Contact'
  };

  const SECTION_INDEX = {
    home:      '00',
    profile:   '01',
    projects:  '02',
    skills:    '03',
    education: '04',
    contact:   '05'
  };

  const SECTION_SUB = {
    home:      'Back to the top',
    profile:   'Who I am',
    projects:  'Selected work',
    skills:    'What I work with',
    education: 'Academic background',
    contact:   "Let's talk"
  };

  // Splits label text into per-letter spans so it can stagger in, letter by letter.
  function setSplitLabel(el, text) {
    if (!el) return;
    el.innerHTML = '';
    text.split('').forEach((ch, i) => {
      const span = document.createElement('span');
      span.className = 'pt-char';
      span.style.transitionDelay = `${i * 28}ms`;
      span.textContent = ch === ' ' ? '\u00A0' : ch;
      el.appendChild(span);
    });
  }

  let isTransitioning = false;

  function runPageTransition(targetId) {
    const target = document.getElementById(targetId);
    if (!target) return;

    if (reducedMotionMQ.matches) {
      target.scrollIntoView({ behavior: 'auto', block: 'start' });
      return;
    }

    if (isTransitioning) return;
    isTransitioning = true;

    const type = SECTION_TRANSITIONS[targetId] || 'pt-fade';
    const coverMs = type === 'pt-stripes' ? 690 : type === 'pt-fade' ? 400 : 600;
    const holdMs = 160;
    const uncoverMs = coverMs;
    const labelDelay = Math.round(coverMs * 0.4);

    if (ptLabel) {
      setSplitLabel(ptLabel, SECTION_LABELS[targetId] || '');
      ptLabel.classList.remove('pt-label-visible');
    }
    if (ptIndex) {
      ptIndex.textContent = SECTION_INDEX[targetId] || '';
      ptIndex.classList.remove('pt-label-visible');
    }
    if (ptSub) {
      ptSub.textContent = SECTION_SUB[targetId] || '';
      ptSub.classList.remove('pt-label-visible');
    }

    ptEl.className = 'page-transition pt-on ' + type;
    void ptEl.offsetWidth;
    ptEl.classList.add('pt-cover');

    setTimeout(() => {
      if (ptIndex) ptIndex.classList.add('pt-label-visible');
      if (ptLabel) ptLabel.classList.add('pt-label-visible');
      if (ptSub) ptSub.classList.add('pt-label-visible');
    }, labelDelay);

    setTimeout(() => {
      target.scrollIntoView({ behavior: 'auto', block: 'start' });

      setTimeout(() => {
        if (ptIndex) ptIndex.classList.remove('pt-label-visible');
        if (ptLabel) ptLabel.classList.remove('pt-label-visible');
        if (ptSub) ptSub.classList.remove('pt-label-visible');
        ptEl.classList.remove('pt-cover');
        ptEl.classList.add('pt-uncover');

        setTimeout(() => {
          ptEl.classList.remove('pt-on', 'pt-uncover', type);
          isTransitioning = false;
        }, uncoverMs + 60);
      }, holdMs);
    }, coverMs);
  }

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    const id = link.getAttribute('href').slice(1);
    if (!SECTION_TRANSITIONS.hasOwnProperty(id)) return;
    link.addEventListener('click', (e) => {
      e.preventDefault();
      runPageTransition(id);
    });
  });

  /* ---------- Ambient cursor glow (tints toward hovered accent) ---------- */
  const cursorGlow = document.getElementById('cursorGlow');
  const glowCapable = cursorGlow && !prefersReducedMotion && window.matchMedia('(min-width:721px)').matches;
  if (glowCapable) {
    window.addEventListener('mousemove', (e) => {
      cursorGlow.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%,-50%)`;
      cursorGlow.classList.add('active');
    }, { passive: true });
    window.addEventListener('mouseleave', () => cursorGlow.classList.remove('active'));

    const tealTargets = document.querySelectorAll('.skill-chip, .tab-btn');
    const blackTargets = document.querySelectorAll('.project-card, .edu-square, .btn-primary');
    tealTargets.forEach(el => {
      el.addEventListener('mouseenter', () => cursorGlow.style.background = 'radial-gradient(circle, rgba(18,113,122,.18), transparent 70%)');
      el.addEventListener('mouseleave', () => cursorGlow.style.background = '');
    });
    blackTargets.forEach(el => {
      el.addEventListener('mouseenter', () => cursorGlow.style.background = 'radial-gradient(circle, rgba(10,10,10,.14), transparent 70%)');
      el.addEventListener('mouseleave', () => cursorGlow.style.background = '');
    });
  }

  /* ---------- Year ---------- */
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---------- Navbar scroll state + scroll progress ---------- */
  const navbar = document.getElementById('navbar');
  const progressFill = document.getElementById('progressFill');
  const toTopBtn = document.getElementById('toTop');

  const onScroll = () => {
    const scrollY = window.scrollY;
    navbar.classList.toggle('scrolled', scrollY > 30);
    toTopBtn.classList.toggle('visible', scrollY > 600);

    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;
    progressFill.style.width = pct + '%';
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  toTopBtn.addEventListener('click', () => runPageTransition('home'));

  /* ---------- Mobile nav toggle ---------- */
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  navToggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    navToggle.classList.toggle('open');
  });
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => navLinks.classList.remove('open'));
  });

  /* ---------- Active nav link + progress dots on scroll ---------- */
  const navAnchors = document.querySelectorAll('.nav-link');
  const progressDots = document.querySelectorAll('.progress-dot');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navAnchors.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
        progressDots.forEach(dot => {
          dot.classList.toggle('active', dot.dataset.section === id);
        });
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

  document.querySelectorAll('section[id]').forEach(sec => sectionObserver.observe(sec));

  /* ---------- Reveal on scroll (sections) ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => revealObserver.observe(el));

  /* ---------- "Messy → ordered" staggered reveal for grid items ---------- */
  function randomizeMessy(item) {
    if (prefersReducedMotion) return;
    const mx = (Math.random() * 76 - 38).toFixed(1) + 'px';
    const my = (Math.random() * 50 + 14).toFixed(1) + 'px';
    const mr = (Math.random() * 18 - 9).toFixed(1) + 'deg';
    const ms = (0.76 + Math.random() * 0.12).toFixed(2);
    item.style.setProperty('--mx', mx);
    item.style.setProperty('--my', my);
    item.style.setProperty('--mr', mr);
    item.style.setProperty('--ms', ms);
  }

  const staggerGroups = document.querySelectorAll(
    '.bento-grid, .project-grid, .skill-chip-row, .edu-grid'
  );
  staggerGroups.forEach(group => {
    const items = group.querySelectorAll('.reveal-item');
    items.forEach((item, i) => {
      randomizeMessy(item);
      item.style.transitionDelay = `${Math.min(i * 70, 560)}ms`;
    });
  });

  const itemObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        itemObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal-item').forEach(el => itemObserver.observe(el));

  /* ---------- Tilt effect on bento cells & project cards ---------- */
  if (!prefersReducedMotion) {
    const tiltEls = document.querySelectorAll('.bento-cell, .project-card');
    tiltEls.forEach(el => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        const rotateX = (-y * 6).toFixed(2);
        const rotateY = (x * 6).toFixed(2);
        el.style.transform = `translateY(-6px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });
  }

  /* ---------- Magnetic buttons ---------- */
  if (!prefersReducedMotion && window.matchMedia('(hover:hover)').matches) {
    document.querySelectorAll('.btn').forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        btn.style.transition = 'box-shadow .25s var(--ease)';
        btn.style.transform = `translate(${(x * 0.18).toFixed(1)}px, ${(y * 0.4 - 2).toFixed(1)}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transition = 'transform .35s var(--ease), box-shadow .25s var(--ease)';
        btn.style.transform = '';
      });
    });
  }

  /* ---------- Project thumbnail grid parallax ---------- */
  if (!prefersReducedMotion) {
    document.querySelectorAll('.project-card').forEach(card => {
      const grid = card.querySelector('.thumb-grid');
      if (!grid) return;
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        grid.style.transform = `translate(${(-x * 14).toFixed(1)}px, ${(-y * 14).toFixed(1)}px)`;
      });
      card.addEventListener('mouseleave', () => {
        grid.style.transform = '';
      });
    });
  }

  /* ---------- Animated stat counters ---------- */
  const statEls = document.querySelectorAll('.stat-number');
  const animateCount = (el) => {
    const target = parseInt(el.dataset.count, 10);
    const duration = 1200;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target;
    };
    requestAnimationFrame(step);
  };
  const statObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        statObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });
  statEls.forEach(el => statObserver.observe(el));

  /* ---------- Skills tab filter (replays chaos→order on every switch) ---------- */
  const tabBtns = document.querySelectorAll('.tab-btn');
  const skillGroups = document.querySelectorAll('.skill-group');

  function replayGroupReveal(group) {
    const chips = group.querySelectorAll('.skill-chip');
    chips.forEach((chip, i) => {
      chip.classList.remove('is-visible');
      randomizeMessy(chip);
      chip.style.transitionDelay = `${Math.min(i * 55, 420)}ms`;
    });
    void group.offsetWidth; // force reflow
    requestAnimationFrame(() => {
      chips.forEach(chip => chip.classList.add('is-visible'));
    });
  }

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const target = btn.dataset.target;

      skillGroups.forEach(group => {
        const match = target === 'all' || group.dataset.group === target;
        group.classList.toggle('hidden', !match);
        if (match) replayGroupReveal(group);
      });
    });
  });

  /* ---------- Education: diamond → credentials connector lines ---------- */
  const eduGrid = document.getElementById('eduGrid');
  const eduSvg = document.getElementById('eduConnector');

  function drawEduConnectors() {
    if (!eduGrid || !eduSvg) return;
    const diamond = eduGrid.querySelector('.edu-diamond');
    const squares = eduGrid.querySelectorAll('.edu-square:not(.edu-add)');
    if (!diamond || !squares.length) return;

    const gw = eduGrid.offsetWidth;
    const gh = eduGrid.offsetHeight;
    eduSvg.setAttribute('viewBox', `0 0 ${gw} ${gh}`);
    eduSvg.innerHTML = '';

    const dx = diamond.offsetLeft + diamond.offsetWidth / 2;
    const dy = diamond.offsetTop + diamond.offsetHeight / 2;

    squares.forEach(sq => {
      const sx = sq.offsetLeft + sq.offsetWidth / 2;
      const sy = sq.offsetTop + sq.offsetHeight / 2;
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', `M${dx} ${dy} L${sx} ${sy}`);
      path.setAttribute('pathLength', '1');
      path.style.strokeDasharray = '1';
      path.style.strokeDashoffset = '1';
      eduSvg.appendChild(path);
    });
  }

  function revealEduConnectors() {
    document.querySelectorAll('#eduConnector path').forEach((p, i) => {
      setTimeout(() => { p.style.strokeDashoffset = '0'; }, 300 + i * 130);
    });
  }

  if (eduGrid && eduSvg) {
    drawEduConnectors();
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(drawEduConnectors, 200);
    });

    const eduObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          drawEduConnectors();
          revealEduConnectors();
          eduObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25 });
    eduObserver.observe(eduGrid);
  }

  /* ---------- Contact form (front-end only demo handling) ---------- */
  const form = document.getElementById('contactForm');
  const note = document.getElementById('formNote');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      note.textContent = 'Please fill in all fields before sending.';
      note.style.color = 'var(--blue)';
      return;
    }
    note.textContent = 'Message ready — connect this form to your email service or backend to send it live.';
    note.style.color = 'var(--coral)';
    form.reset();
  });

});