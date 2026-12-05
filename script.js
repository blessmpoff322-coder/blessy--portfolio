(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer = window.matchMedia('(pointer: fine)').matches;

  /* ---------- CINEMATIC INTRO CURTAIN ---------- */
  const introCurtain = document.getElementById('introCurtain');
  const dismissIntro = () => {
    if (!introCurtain || introCurtain.classList.contains('done')) return;
    introCurtain.classList.add('done');
    document.querySelectorAll('.hero .reveal').forEach((el, idx) => {
      el.style.setProperty('--stagger', `${idx * 75}ms`);
      el.classList.add('visible');
    });
  };

  if (introCurtain) {
    if (prefersReducedMotion) {
      dismissIntro();
    } else {
      setTimeout(dismissIntro, 780);
      introCurtain.addEventListener('click', dismissIntro);
    }
  }

  /* ---------- THEME TOGGLE ---------- */
  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const savedTheme = localStorage.getItem('blessy-theme');
  if (savedTheme === 'light' || savedTheme === 'dark') {
    root.setAttribute('data-theme', savedTheme);
  }

  const toggleTheme = () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('blessy-theme', next);
    return next;
  };

  themeToggle?.addEventListener('click', toggleTheme);

  /* ---------- DESKTOP CURSOR AMBIENT GLOW ---------- */
  const cursorGlow = document.getElementById('cursorGlow');
  if (cursorGlow && hasFinePointer && !prefersReducedMotion) {
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let glowActive = false;

    window.addEventListener('mousemove', (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!glowActive) {
        glowActive = true;
        document.body.classList.add('has-pointer');
      }
    }, { passive: true });

    const animateGlow = () => {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      cursorGlow.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
      requestAnimationFrame(animateGlow);
    };
    requestAnimationFrame(animateGlow);
  }

  /* ---------- SCROLL PROGRESS, ACTIVE NAV & TIMELINE RAIL ---------- */
  const scrollProgress = document.getElementById('scrollProgress');
  const navbar = document.getElementById('navbar');
  const timeline = document.getElementById('experienceTimeline');
  const timelineProgress = document.getElementById('timelineProgress');

  const updateScrollUI = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (scrollProgress) scrollProgress.style.width = `${Math.min(100, pct)}%`;
    navbar?.classList.toggle('scrolled', scrollTop > 24);

    if (timeline && timelineProgress) {
      const rect = timeline.getBoundingClientRect();
      const viewportMid = window.innerHeight * 0.65;
      const progressed = Math.max(0, Math.min(rect.height, viewportMid - rect.top));
      const railPct = rect.height > 0 ? (progressed / rect.height) * 100 : 0;
      timelineProgress.style.height = `${Math.min(100, railPct)}%`;
    }
  };

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const railDots = Array.from(document.querySelectorAll('.rail-dot'));
  const railSections = Array.from(document.querySelectorAll('main > section[id]'));

  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute('id');
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
        railDots.forEach((dot) => {
          dot.classList.toggle('active', dot.getAttribute('href') === `#${id}`);
        });
        if (typeof updateBotSection === 'function') updateBotSection(id);
      });
    },
    { rootMargin: '-40% 0px -50% 0px' }
  );

  railSections.forEach((sec) => navObserver.observe(sec));

  /* ---------- MENU HOVER DESCRIPTION TOOLTIP ---------- */
  const navTooltip = document.getElementById('navTooltip');
  const navTooltipNum = document.getElementById('navTooltipNum');
  const navTooltipText = document.getElementById('navTooltipText');
  let tooltipTimer = null;

  const showNavTooltip = (link) => {
    if (!navTooltip || !navTooltipNum || !navTooltipText) return;
    clearTimeout(tooltipTimer);
    navTooltipNum.textContent = link.dataset.num || '01';
    navTooltipText.textContent = link.dataset.desc || '';
    navTooltip.classList.add('visible');
    navTooltip.setAttribute('aria-hidden', 'false');
  };

  const hideNavTooltip = () => {
    if (!navTooltip) return;
    tooltipTimer = setTimeout(() => {
      navTooltip.classList.remove('visible');
      navTooltip.setAttribute('aria-hidden', 'true');
    }, 120);
  };

  navLinks.forEach((link) => {
    link.addEventListener('mouseenter', () => showNavTooltip(link));
    link.addEventListener('focus', () => showNavTooltip(link));
    link.addEventListener('mouseleave', hideNavTooltip);
    link.addEventListener('blur', hideNavTooltip);
  });

  /* ---------- MOBILE DRAWER ---------- */
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const setDrawer = (open) => {
    menuToggle?.classList.toggle('open', open);
    menuToggle?.setAttribute('aria-expanded', String(open));
    mobileDrawer?.classList.toggle('open', open);
    mobileDrawer?.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  menuToggle?.addEventListener('click', () => {
    setDrawer(!mobileDrawer?.classList.contains('open'));
  });

  mobileDrawer?.addEventListener('click', (e) => {
    if (e.target === mobileDrawer || e.target.closest('.mobile-link')) {
      setDrawer(false);
    }
  });

  /* ---------- COMMAND PALETTE / MENU DIRECTORY (Ctrl+K / Cmd+K) ---------- */
  const cmdTrigger = document.getElementById('cmdTrigger');
  const cmdPalette = document.getElementById('commandPalette');
  const cmdInput = document.getElementById('cmdInput');
  const cmdClose = document.getElementById('cmdClose');
  const cmdItems = Array.from(document.querySelectorAll('.cmd-item'));

  const openCmdPalette = () => {
    if (!cmdPalette) return;
    cmdPalette.classList.add('open');
    cmdPalette.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (cmdInput) {
      cmdInput.value = '';
      cmdItems.forEach((item) => item.classList.remove('is-hidden'));
      setTimeout(() => cmdInput.focus(), 60);
    }
  };

  const closeCmdPalette = () => {
    cmdPalette?.classList.remove('open');
    cmdPalette?.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  cmdTrigger?.addEventListener('click', openCmdPalette);
  cmdClose?.addEventListener('click', closeCmdPalette);
  cmdPalette?.addEventListener('click', (e) => {
    if (e.target === cmdPalette) closeCmdPalette();
  });

  cmdInput?.addEventListener('input', () => {
    const q = cmdInput.value.trim().toLowerCase();
    cmdItems.forEach((item) => {
      const text = item.textContent.toLowerCase();
      item.classList.toggle('is-hidden', q.length > 0 && !text.includes(q));
    });
  });

  cmdItems.forEach((item) => {
    item.addEventListener('click', () => {
      const jump = item.dataset.jump;
      const action = item.dataset.action;
      if (jump) {
        closeCmdPalette();
        document.querySelector(jump)?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      } else if (action === 'theme') {
        const next = toggleTheme();
        closeCmdPalette();
        showToast(`Switched to ${next} theme`);
      } else if (action === 'copy-email') {
        copyText('blessmpoff322@gmail.com');
        closeCmdPalette();
      } else if (action === 'open-resume') {
        closeCmdPalette();
        openResumeModal();
      } else {
        closeCmdPalette();
      }
    });
  });

  /* ---------- MAGNETIC BUTTONS ---------- */
  if (hasFinePointer && !prefersReducedMotion) {
    document.querySelectorAll('.magnetic-btn').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.18;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.18;
        btn.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* ---------- NEURAL CONSTELLATION CANVAS ---------- */
  const canvas = document.getElementById('neuralCanvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    const pointer = { x: null, y: null };
    let particles = [];
    let animId = null;

    const resizeCanvas = () => {
      const hero = canvas.parentElement;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = hero.clientWidth * dpr;
      canvas.height = hero.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(64, Math.max(24, Math.floor(hero.clientWidth / 22)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * hero.clientWidth,
        y: Math.random() * hero.clientHeight,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: Math.random() * 1.8 + 1.2
      }));
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    canvas.parentElement.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    });

    canvas.parentElement.addEventListener('mouseleave', () => {
      pointer.x = null;
      pointer.y = null;
    });

    canvas.parentElement.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI * 2 * i) / 6;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * 1.4,
          vy: Math.sin(angle) * 1.4,
          r: 2.4
        });
      }
      if (particles.length > 90) particles.splice(0, particles.length - 90);
    });

    const render = () => {
      const w = canvas.parentElement.clientWidth;
      const h = canvas.parentElement.clientHeight;
      const isLight = root.getAttribute('data-theme') === 'light';
      const nodeColor = isLight ? 'rgba(2, 132, 199, 0.55)' : 'rgba(34, 211, 238, 0.65)';
      const lineRGB = isLight ? '79, 70, 229' : '99, 102, 241';

      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        if (pointer.x !== null) {
          const dx = pointer.x - p.x;
          const dy = pointer.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 140 && dist > 1) {
            p.x -= (dx / dist) * 0.35;
            p.y -= (dy / dist) * 0.35;
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = nodeColor;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(${lineRGB}, ${(1 - dist / 130) * 0.25})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      animId = requestAnimationFrame(render);
    };

    render();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && animId) {
        cancelAnimationFrame(animId);
        animId = null;
      } else if (!document.hidden && !animId) {
        render();
      }
    });
  }

  /* ---------- TYPEWRITER ROLE CYCLER ---------- */
  const typedRoleEl = document.getElementById('typedRole');
  const roles = [
    'AI & Data Analytics Engineer',
    'LLM & Chatbot Workflow Builder',
    'Industrial Data Quality Specialist',
    'Python & Full-Stack Developer'
  ];

  if (typedRoleEl && !prefersReducedMotion) {
    let roleIdx = 0;
    let charIdx = roles[0].length;
    let deleting = true;

    const tick = () => {
      const current = roles[roleIdx];
      if (deleting) {
        charIdx--;
        typedRoleEl.textContent = current.slice(0, charIdx);
        if (charIdx === 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          setTimeout(tick, 350);
          return;
        }
        setTimeout(tick, 28);
      } else {
        charIdx++;
        typedRoleEl.textContent = current.slice(0, charIdx);
        if (charIdx === current.length) {
          deleting = true;
          setTimeout(tick, 2100);
          return;
        }
        setTimeout(tick, 52);
      }
    };

    setTimeout(tick, 2200);
  }

  /* ---------- 3D HOLOGRAPHIC TILT HERO CARD ---------- */
  const tiltCard = document.getElementById('heroTiltCard');
  const tiltSheen = document.getElementById('tiltSheen');

  if (tiltCard && !prefersReducedMotion) {
    tiltCard.addEventListener('mousemove', (e) => {
      const rect = tiltCard.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const x = px - 0.5;
      const y = py - 0.5;
      tiltCard.style.transform = `rotateY(${x * 15}deg) rotateX(${-y * 15}deg)`;
      if (tiltSheen) {
        tiltSheen.style.setProperty('--sheen-x', `${px * 100}%`);
        tiltSheen.style.setProperty('--sheen-y', `${py * 100}%`);
      }
    });

    tiltCard.addEventListener('mouseleave', () => {
      tiltCard.style.transform = 'rotateY(0deg) rotateX(0deg)';
    });
  }

  /* ---------- CURSOR SPOTLIGHT ON CARDS ---------- */
  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
      card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
    });
  });

  /* ---------- LIVE DATA QUALITY PIPELINE SIMULATOR ---------- */
  const pipelineCard = document.querySelector('.bento-pipeline');
  const sensorValEl = document.getElementById('pipeSensorVal');
  const ruleValEl = document.getElementById('pipeRuleVal');
  const storeValEl = document.getElementById('pipeStoreVal');
  const countValidEl = document.getElementById('countValid');
  const countWarnEl = document.getElementById('countWarn');
  const countInvalidEl = document.getElementById('countInvalid');
  const lastStatusEl = document.getElementById('pipeLastStatus');
  const simulateBurstBtn = document.getElementById('simulateBurstBtn');
  const togglePipeBtn = document.getElementById('togglePipeBtn');

  if (pipelineCard) {
    let validCount = 128;
    let warnCount = 14;
    let invalidCount = 5;
    let pipePaused = false;

    const emitPacket = (forceAnomaly = false) => {
      const roll = forceAnomaly ? Math.random() * 0.35 + 0.65 : Math.random();
      const kwh = (220 + Math.random() * 65).toFixed(1);
      const temp = (36 + Math.random() * 14).toFixed(1);

      if (roll < 0.72) {
        validCount++;
        if (sensorValEl) sensorValEl.textContent = `kWh: ${kwh} · Temp: ${temp}°C`;
        if (ruleValEl) ruleValEl.textContent = 'Schema & range check OK';
        if (storeValEl) storeValEl.textContent = 'InfluxDB · Zoho EMS Synced';
        if (lastStatusEl) lastStatusEl.textContent = 'LAST PACKET: VALID';
      } else if (roll < 0.9) {
        warnCount++;
        if (sensorValEl) sensorValEl.textContent = `kWh: ${kwh} · Temp: ${(56 + Math.random() * 8).toFixed(1)}°C`;
        if (ruleValEl) ruleValEl.textContent = 'Threshold drift flagged';
        if (storeValEl) storeValEl.textContent = 'Tagged WARNING · Audited';
        if (lastStatusEl) lastStatusEl.textContent = 'LAST PACKET: WARNING';
      } else {
        invalidCount++;
        if (sensorValEl) sensorValEl.textContent = 'kWh: NULL · Duplicate TS';
        if (ruleValEl) ruleValEl.textContent = 'Missing / duplicate blocked';
        if (storeValEl) storeValEl.textContent = 'Quarantined before InfluxDB';
        if (lastStatusEl) lastStatusEl.textContent = 'LAST PACKET: INVALID';
      }

      if (countValidEl) countValidEl.textContent = String(validCount);
      if (countWarnEl) countWarnEl.textContent = String(warnCount);
      if (countInvalidEl) countInvalidEl.textContent = String(invalidCount);
    };

    const pipeTimer = setInterval(() => {
      if (!pipePaused && !document.hidden) emitPacket(false);
    }, 2200);

    simulateBurstBtn?.addEventListener('click', () => {
      emitPacket(true);
      showToast('Simulated sensor anomaly inspected by Data Quality Engine');
    });

    togglePipeBtn?.addEventListener('click', () => {
      pipePaused = !pipePaused;
      pipelineCard.classList.toggle('is-paused', pipePaused);
      togglePipeBtn.textContent = pipePaused ? 'Resume' : 'Pause';
      togglePipeBtn.setAttribute('aria-pressed', String(pipePaused));
    });

    window.addEventListener('beforeunload', () => clearInterval(pipeTimer));
  }

  /* ---------- SCROLL REVEAL WITH STAGGER & COUNT-UP STATS ---------- */
  document.querySelectorAll('.bento-about, .timeline, .projects-bento, .skills-grid, .cert-grid, .edu-grid').forEach((group) => {
    group.querySelectorAll(':scope > .reveal').forEach((child, idx) => {
      child.style.setProperty('--stagger', `${Math.min(idx, 6) * 70}ms`);
    });
  });

  if (hasFinePointer && !prefersReducedMotion) {
    document.querySelectorAll('.project-card, .cert-card, .edu-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `translateY(-4px) perspective(900px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  const revealEls = document.querySelectorAll('.reveal');
  const animateStat = (el) => {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const suffix = el.dataset.suffix || '';
    if (Number.isNaN(target)) return;

    if (prefersReducedMotion) {
      el.textContent = `${target.toFixed(decimals)}${suffix}`;
      return;
    }

    const duration = 1100;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = `${(target * eased).toFixed(decimals)}${suffix}`;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        entry.target.querySelectorAll('.stat-number').forEach(animateStat);
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.12 }
  );

  revealEls.forEach((el) => revealObserver.observe(el));

  /* ---------- PROJECT ANALYTICS DASHBOARD (FILTER, SEARCH, VIEW SWITCH) ---------- */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = Array.from(document.querySelectorAll('.project-card'));
  const projectsGrid = document.getElementById('projectsGrid');
  const projectsTableWrap = document.getElementById('projectsTableWrap');
  const projectsTableBody = document.getElementById('projectsTableBody');
  const projectSearch = document.getElementById('projectSearch');
  const dashResultCount = document.getElementById('dashResultCount');
  const dashEmptyState = document.getElementById('dashEmptyState');
  const viewBtns = document.querySelectorAll('.view-btn');

  let activeFilter = 'all';
  let activeView = 'grid';

  /* ---------- PROJECT DASHBOARD DATA & INSPECTOR MODAL ---------- */
  const PROJECT_DATA = {
    'dq-engine': {
      category: 'AI & DATA PIPELINE · SUSTAINABYTE TECHNOLOGIES',
      domain: 'AI & Data Pipeline',
      org: 'Sustainabyte Technologies',
      status: 'PRODUCTION',
      title: 'Industrial Data Quality & Analytics Engine',
      desc: 'Designed and supported an industrial telemetry validation system that inspects incoming sensor streams, eliminates corrupted records, and routes trusted time-series data for Energy Management System (EMS) reporting.',
      kpis: [
        { label: 'VALIDATION TIERS', value: 'Valid / Warn / Invalid' },
        { label: 'TIME-SERIES STORE', value: 'Local InfluxDB' },
        { label: 'BI REPORTING', value: 'Python + Zoho EMS' }
      ],
      arch: ['Raw Sensor Stream', 'Missing & Duplicate Check', '3-Tier Classifier', 'InfluxDB Storage', 'EMS Dashboard'],
      highlights: [
        'Validated raw industrial sensor streams for missing, duplicate, inconsistent, and out-of-range values.',
        'Implemented classification workflows separating records into valid, warning, and invalid tiers.',
        'Stored verified telemetry into local InfluxDB and audited schema and storage accuracy.',
        'Supported EMS analytical dashboards using Python, InfluxDB, and Zoho Analytics.'
      ],
      tags: ['Python', 'InfluxDB', 'Zoho Analytics', 'Sensor Validation', 'EMS']
    },
    'ai-chatbot': {
      category: 'GENERATIVE AI · SUSTAINABYTE TECHNOLOGIES',
      domain: 'Generative AI',
      org: 'Sustainabyte Technologies',
      status: 'PRODUCTION',
      title: 'AI-Powered Chatbot Workflows',
      desc: 'Contributed to conversational AI pipelines enabling natural-language exploration of operational metrics and structured analytical queries.',
      kpis: [
        { label: 'ORCHESTRATION', value: 'LangChain + LangGraph' },
        { label: 'LLM ENGINE', value: 'Google GenAI' },
        { label: 'API LAYER', value: 'FastAPI Python' }
      ],
      arch: ['User Query', 'Intent & Schema Router', 'Data Analysis Pipeline', 'Grounded Response'],
      highlights: [
        'Built intelligent chatbot workflows integrated with backend data processing steps.',
        'Connected user query parsing with structured data retrieval and analysis routines.',
        'Applied modern orchestration concepts with LangChain, LangGraph, and Google GenAI.'
      ],
      tags: ['LangChain', 'LangGraph', 'Google GenAI', 'FastAPI', 'Python']
    },
    'cnn-image': {
      category: 'DEEP LEARNING · IMAGECON INDIA',
      domain: 'Deep Learning',
      org: 'Imagecon India',
      status: 'EVALUATED',
      title: 'Deep Learning Image Classification (CNN)',
      desc: 'Built a Convolutional Neural Network image classification pipeline capable of categorizing images into predefined classes from large labeled datasets.',
      kpis: [
        { label: 'ARCHITECTURE', value: 'Multi-Layer CNN' },
        { label: 'FRAMEWORK', value: 'TensorFlow / Keras' },
        { label: 'METRICS', value: 'Accuracy · Precision · Recall' }
      ],
      arch: ['Labeled Images', 'Conv2D + Pooling', 'Dense Classifier', 'Confusion Matrix Eval'],
      highlights: [
        'Designed CNN layers for spatial feature extraction and multi-class prediction.',
        'Trained and validated on labeled image benchmarks.',
        'Evaluated generalization rigorously using accuracy, precision, and recall.'
      ],
      tags: ['TensorFlow', 'CNN', 'Computer Vision', 'Python']
    },
    'fake-news': {
      category: 'NLP & CLASSIFICATION',
      domain: 'Data & ML (NLP)',
      org: 'Academic ML',
      status: 'CLASSIFIER',
      title: 'Fake News Detection System',
      desc: 'Machine learning text classification pipeline built to distinguish authentic journalism from fabricated news articles.',
      kpis: [
        { label: 'VECTORIZATION', value: 'TF-IDF Matrix' },
        { label: 'TASK', value: 'Binary Text Classification' },
        { label: 'TOOLKIT', value: 'Scikit-learn NLP' }
      ],
      arch: ['News Corpus', 'Tokenize & Clean', 'TF-IDF Vectorizer', 'Supervised ML Classifier'],
      highlights: [
        'Preprocessed text corpora with tokenization, stop-word removal, and TF-IDF vectorization.',
        'Benchmarked supervised classification algorithms for high precision on unseen articles.'
      ],
      tags: ['NLP', 'TF-IDF', 'Scikit-learn', 'Python']
    },
    sarimax: {
      category: 'TIME SERIES FORECASTING',
      domain: 'Time Series ML',
      org: 'Analytics Lab',
      status: 'FORECAST',
      title: 'Predictive Forecasting Guide (SARIMAX)',
      desc: 'End-to-end time-series modeling solution capturing trend and seasonal components from historical operational records.',
      kpis: [
        { label: 'MODEL FAMILY', value: 'Seasonal SARIMAX' },
        { label: 'DIAGNOSTICS', value: 'ADF Stationarity' },
        { label: 'OUTPUT', value: 'Confidence Intervals' }
      ],
      arch: ['Historical Series', 'Differencing & ACF/PACF', 'SARIMAX Fit', 'Forward Forecast'],
      highlights: [
        'Performed stationarity diagnostics, differencing, and seasonal parameter tuning.',
        'Generated forward forecasts with confidence intervals for planning decisions.'
      ],
      tags: ['SARIMAX', 'Statsmodels', 'Pandas', 'Time Series']
    },
    'spotify-genre': {
      category: 'MACHINE LEARNING · CORIZO MAJOR PROJECT',
      domain: 'Data & ML',
      org: 'Corizo',
      status: 'MAJOR PROJECT',
      title: 'Spotify Song Genre Segmentation',
      desc: 'Multi-class machine learning classifier categorizing Spotify tracks into music genres from acoustic features and track metadata.',
      kpis: [
        { label: 'FEATURES', value: 'Tempo · Energy · Valence' },
        { label: 'SCOPE', value: 'Corizo Major Project' },
        { label: 'APPROACH', value: 'Multi-Genre ML' }
      ],
      arch: ['Track Audio Metadata', 'EDA & Scaling', 'Feature Selection', 'Genre Classifier'],
      highlights: [
        'Engineered features across tempo, energy, valence, danceability, and instrumentalness.',
        'Compared classification algorithms and tuned hyperparameters for balanced multi-genre accuracy.'
      ],
      tags: ['Scikit-learn', 'Pandas', 'EDA', 'Classification']
    },
    'cvd-prediction': {
      category: 'HEALTHCARE ML · CORIZO MINOR PROJECT',
      domain: 'Healthcare ML',
      org: 'Corizo',
      status: 'MINOR PROJECT',
      title: 'Cardiovascular Disease Prediction',
      desc: 'Clinical risk-prediction model designed to identify individuals at elevated cardiovascular risk to aid early preventive screening.',
      kpis: [
        { label: 'DOMAIN', value: 'Clinical Risk Screening' },
        { label: 'SCOPE', value: 'Corizo Minor Project' },
        { label: 'PRIORITY', value: 'High Recall Detection' }
      ],
      arch: ['Clinical Indicators', 'Normalization & Clean', 'Risk Scoring Model', 'Preventive Flag'],
      highlights: [
        'Cleaned and normalized clinical patient attributes.',
        'Trained supervised models optimizing recall for high-risk patient detection.'
      ],
      tags: ['Python', 'Machine Learning', 'Healthcare Analytics']
    },
    'powerbi-dashboard': {
      category: 'BUSINESS INTELLIGENCE',
      domain: 'Business Intelligence',
      org: 'Analytics BI',
      status: 'BI SUITE',
      title: 'Data Analytics KPI Dashboard',
      desc: 'Interactive Power BI executive reporting suite turning raw transactional spreadsheets into visual KPI scorecards and trend drill-downs.',
      kpis: [
        { label: 'PLATFORM', value: 'Microsoft Power BI' },
        { label: 'CALCULATIONS', value: 'Custom DAX Measures' },
        { label: 'INTERACTIVITY', value: 'Multi-Axis Slicers' }
      ],
      arch: ['Raw Business Tables', 'Star Schema Model', 'DAX KPI Engine', 'Executive Visuals'],
      highlights: [
        'Modeled multi-table relationships and custom DAX measures.',
        'Built interactive slicers for region, time-period, and category performance.'
      ],
      tags: ['Power BI', 'DAX', 'Data Visualization', 'BI']
    },
    'task-app': {
      category: 'FULL STACK · IDM TECH PARK',
      domain: 'Full Stack Web',
      org: 'IDM Tech Park',
      status: 'DEPLOYED',
      title: 'Full-Stack Task Management App',
      desc: 'Full-stack productivity application allowing users to create, organize, prioritize, and track daily tasks with persistent database storage.',
      kpis: [
        { label: 'FRONTEND', value: 'React.js Responsive UI' },
        { label: 'BACKEND', value: 'Node.js REST API' },
        { label: 'DATABASE', value: 'MySQL Persistence' }
      ],
      arch: ['React UI Views', 'REST API Endpoints', 'Validation Logic', 'MySQL Database'],
      highlights: [
        'Built responsive frontend views and modular UI components.',
        'Implemented RESTful backend logic and relational MySQL persistence.'
      ],
      tags: ['React.js', 'Node.js', 'MySQL', 'HTML/CSS']
    }
  };

  const renderDashboardTable = (visibleKeys) => {
    if (!projectsTableBody) return;
    projectsTableBody.innerHTML = visibleKeys
      .map((key) => {
        const p = PROJECT_DATA[key];
        if (!p) return '';
        return `<tr data-project="${key}">
          <td><strong>${p.title}</strong></td>
          <td>${p.domain}</td>
          <td>${p.org}</td>
          <td><span class="font-mono">${p.tags.slice(0, 3).join(' · ')}</span></td>
          <td><span class="project-status status-val font-mono">● ${p.status}</span></td>
          <td><button type="button" class="project-expand">Inspect ↗</button></td>
        </tr>`;
      })
      .join('');

    projectsTableBody.querySelectorAll('tr').forEach((row) => {
      row.addEventListener('click', () => openProjectModal(row.dataset.project));
    });
  };

  const applyDashboardFilters = () => {
    const query = (projectSearch?.value || '').trim().toLowerCase();
    const visibleKeys = [];

    projectCards.forEach((card) => {
      const matchesCat = activeFilter === 'all' || card.dataset.category === activeFilter;
      const matchesQuery = !query || card.textContent.toLowerCase().includes(query);
      const show = matchesCat && matchesQuery;

      card.classList.toggle('is-hidden', !show);
      card.classList.remove('filter-enter');
      if (show) {
        visibleKeys.push(card.dataset.project);
        card.classList.add('visible');
        void card.offsetWidth;
        card.classList.add('filter-enter');
      }
    });

    renderDashboardTable(visibleKeys);

    if (dashResultCount) {
      dashResultCount.textContent = `Showing ${visibleKeys.length} of ${projectCards.length} builds`;
    }

    const hasResults = visibleKeys.length > 0;
    dashEmptyState?.classList.toggle('is-hidden', hasResults);
    projectsGrid?.classList.toggle('is-hidden', !hasResults || activeView !== 'grid');
    projectsTableWrap?.classList.toggle('is-hidden', !hasResults || activeView !== 'table');
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filter || 'all';
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      applyDashboardFilters();
    });
  });

  projectSearch?.addEventListener('input', applyDashboardFilters);

  viewBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeView = btn.dataset.view || 'grid';
      viewBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      applyDashboardFilters();
    });
  });

  const projectModal = document.getElementById('projectModal');
  const modalCategory = document.getElementById('modalCategory');
  const modalStatus = document.getElementById('modalStatus');
  const modalTitle = document.getElementById('modalTitle');
  const modalDesc = document.getElementById('modalDesc');
  const modalKpis = document.getElementById('modalKpis');
  const modalArch = document.getElementById('modalArch');
  const modalHighlights = document.getElementById('modalHighlights');
  const modalTags = document.getElementById('modalTags');

  const openProjectModal = (key) => {
    const data = PROJECT_DATA[key];
    if (!data || !projectModal) return;
    modalCategory.textContent = data.category;
    if (modalStatus) modalStatus.textContent = `● ${data.status || 'ACTIVE'}`;
    modalTitle.textContent = data.title;
    modalDesc.textContent = data.desc;
    if (modalKpis && data.kpis) {
      modalKpis.innerHTML = data.kpis
        .map((k) => `<div class="modal-kpi"><small>${k.label}</small><strong>${k.value}</strong></div>`)
        .join('');
    }
    if (modalArch && data.arch) {
      modalArch.innerHTML = data.arch
        .map((step, i) => `${i > 0 ? '<span class="arch-arrow">→</span>' : ''}<span>${step}</span>`)
        .join('');
    }
    modalHighlights.innerHTML = data.highlights.map((item) => `<li>${item}</li>`).join('');
    modalTags.innerHTML = data.tags.map((tag) => `<span>${tag}</span>`).join('');
    projectModal.classList.add('open');
    projectModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeProjectModal = () => {
    projectModal?.classList.remove('open');
    projectModal?.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  projectCards.forEach((card) => {
    card.addEventListener('click', () => openProjectModal(card.dataset.project));
  });

  document.getElementById('projectModalClose')?.addEventListener('click', closeProjectModal);
  projectModal?.addEventListener('click', (e) => {
    if (e.target === projectModal) closeProjectModal();
  });

  applyDashboardFilters();

  /* ---------- AI & DS RESUME + COVER LETTER MODAL ---------- */
  const resumeModal = document.getElementById('resumeModal');
  const resumeTabs = document.querySelectorAll('.resume-tab');
  const paneResume = document.getElementById('paneResume');
  const paneCover = document.getElementById('paneCover');

  const openResumeModal = () => {
    if (!resumeModal) return;
    setDrawer(false);
    resumeModal.classList.add('open');
    resumeModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeResumeModal = () => {
    resumeModal?.classList.remove('open');
    resumeModal?.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('[data-open-resume]').forEach((btn) => {
    btn.addEventListener('click', openResumeModal);
  });

  document.getElementById('resumeModalClose')?.addEventListener('click', closeResumeModal);
  resumeModal?.addEventListener('click', (e) => {
    if (e.target === resumeModal) closeResumeModal();
  });

  resumeTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.rtab;
      resumeTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      paneResume?.classList.toggle('active', target === 'resume');
      paneCover?.classList.toggle('active', target === 'cover');
    });
  });

  document.getElementById('printResumeBtn')?.addEventListener('click', () => {
    window.print();
  });

  /* ---------- CERTIFICATE LIGHTBOX ---------- */
  const certButtons = Array.from(document.querySelectorAll('.cert-card'));
  const lightbox = document.getElementById('certLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxDesc = document.getElementById('lightboxDesc');
  let activeCertIdx = 0;

  const showCert = (idx) => {
    activeCertIdx = (idx + certButtons.length) % certButtons.length;
    const btn = certButtons[activeCertIdx];
    lightboxImg.src = btn.dataset.certSrc;
    lightboxImg.alt = btn.dataset.certTitle;
    lightboxTitle.textContent = btn.dataset.certTitle;
    if (lightboxDesc) lightboxDesc.textContent = btn.dataset.certDesc || '';
  };

  const openLightbox = (idx) => {
    if (!lightbox) return;
    showCert(idx);
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    lightbox?.classList.remove('open');
    lightbox?.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  certButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => openLightbox(idx));
  });

  document.getElementById('lightboxClose')?.addEventListener('click', closeLightbox);
  document.getElementById('lightboxPrev')?.addEventListener('click', () => showCert(activeCertIdx - 1));
  document.getElementById('lightboxNext')?.addEventListener('click', () => showCert(activeCertIdx + 1));
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  /* ---------- KEYBOARD SHORTCUTS ---------- */
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdPalette?.classList.contains('open')) {
        closeCmdPalette();
      } else {
        openCmdPalette();
      }
      return;
    }

    if (e.key === 'Escape') {
      setDrawer(false);
      closeCmdPalette();
      closeResumeModal();
      closeProjectModal();
      closeLightbox();
      closeBotPanel();
    }
    if (lightbox?.classList.contains('open')) {
      if (e.key === 'ArrowLeft') showCert(activeCertIdx - 1);
      if (e.key === 'ArrowRight') showCert(activeCertIdx + 1);
    }
  });

  /* ---------- COPY TO CLIPBOARD & TOAST ---------- */
  const toast = document.getElementById('toast');
  let toastTimer = null;

  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
  };

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`Copied: ${text}`);
    } catch {
      showToast(text);
    }
  };

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => copyText(btn.dataset.copy));
  });

  /* ---------- CONTACT FORM (MAILTO) ---------- */
  const contactForm = document.getElementById('contactForm');
  contactForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('senderName')?.value.trim() || '';
    const email = document.getElementById('senderEmail')?.value.trim() || '';
    const message = document.getElementById('senderMessage')?.value.trim() || '';

    const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
    const body = encodeURIComponent(`Hi Blessy,\n\n${message}\n\nFrom: ${name}\nEmail: ${email}`);
    window.location.href = `mailto:blessmpoff322@gmail.com?subject=${subject}&body=${body}`;
    showToast('Opening your email client...');
  });

  /* ---------- SMART MINI BLESSY AVATAR GUIDE ---------- */
  const botBubble = document.getElementById('botBubble');
  const botBubbleClose = document.getElementById('botBubbleClose');
  const botSectionTag = document.getElementById('botSectionTag');
  const botSectionText = document.getElementById('botSectionText');
  const botPanel = document.getElementById('botPanel');
  const botTrigger = document.getElementById('botTrigger');
  const botPanelClose = document.getElementById('botPanelClose');
  const botMessages = document.getElementById('botMessages');
  const botQuickChips = document.getElementById('botQuickChips');
  const botForm = document.getElementById('botForm');
  const botInput = document.getElementById('botInput');

  let botBubbleDismissed = false;

  const BOT_SECTION_TIPS = {
    hero: {
      tag: '00 · WELCOME',
      text: "Hi! I'm Mini Blessy. Scroll down for a guided tour, or click me anytime to ask about my AI & Data work!"
    },
    about: {
      tag: '01 · ABOUT & TELEMETRY',
      text: 'Here is my 8.7 CGPA profile plus a live interactive simulation of the Industrial Data Quality Engine I built!'
    },
    experience: {
      tag: '02 · EXPERIENCE',
      text: 'I worked 6 months at Sustainabyte building AI chatbots & InfluxDB sensor pipelines, and mentored at Goxler Ed Tech.'
    },
    projects: {
      tag: '03 · PROJECT DASHBOARD',
      text: 'Use the Grid/Table toggle, search bar, or click any of my 9 AI, ML, BI & Web cards to inspect its architecture!'
    },
    skills: {
      tag: '04 · TECH ARSENAL',
      text: 'My core stack covers Python, LangChain, LangGraph, Google GenAI, PyTorch, InfluxDB, Power BI, and FastAPI.'
    },
    certificates: {
      tag: '05 · CERTIFICATIONS',
      text: 'Click any of these 8 verified certificates to view them in full high resolution!'
    },
    education: {
      tag: '06 · EDUCATION',
      text: 'I graduated in B.Tech Artificial Intelligence & Data Science (2021–2025) with an 8.7 / 10 CGPA.'
    },
    contact: {
      tag: '07 · CONNECT',
      text: 'Want to hire or collaborate? Click my email or phone to copy, or open my LinkedIn profile directly!'
    }
  };

  function updateBotSection(id) {
    const tip = BOT_SECTION_TIPS[id];
    if (!tip || !botSectionTag || !botSectionText) return;
    botSectionTag.textContent = tip.tag;
    botSectionText.textContent = tip.text;
  }

  const openBotPanel = () => {
    if (!botPanel || !botTrigger) return;
    botPanel.classList.add('open');
    botPanel.setAttribute('aria-hidden', 'false');
    botTrigger.setAttribute('aria-expanded', 'true');
    botBubble?.classList.add('is-hidden');
    setTimeout(() => botInput?.focus(), 60);
  };

  function closeBotPanel() {
    if (!botPanel || !botTrigger) return;
    botPanel.classList.remove('open');
    botPanel.setAttribute('aria-hidden', 'true');
    botTrigger.setAttribute('aria-expanded', 'false');
    if (!botBubbleDismissed) botBubble?.classList.remove('is-hidden');
  }

  botTrigger?.addEventListener('click', () => {
    if (botPanel?.classList.contains('open')) {
      closeBotPanel();
    } else {
      openBotPanel();
    }
  });

  botPanelClose?.addEventListener('click', closeBotPanel);
  botBubbleClose?.addEventListener('click', () => {
    botBubbleDismissed = true;
    botBubble?.classList.add('is-hidden');
  });

  const BOT_KB = {
    who: {
      text: "I'm Blessy Margreat Priscilla J, a B.Tech AI & Data Science graduate (8.7 CGPA) specializing in AI chatbots, industrial Data Quality Engines, InfluxDB time-series pipelines, and Python analytics.",
      actionLabel: 'Jump to About Section ↓',
      jump: '#about'
    },
    sustainabyte: {
      text: 'At Sustainabyte Technologies (May–Nov 2026), I built AI-powered chatbot workflows and an industrial Data Quality Engine that validates sensor streams into valid/warning/invalid tiers, stores them in InfluxDB, and powers Zoho Analytics EMS dashboards.',
      actionLabel: 'View Experience Timeline ↓',
      jump: '#experience'
    },
    projects: {
      text: 'I have 9 projects across AI & GenAI (Data Quality Engine, AI Chatbots, CNN Image Classifier), Data & ML (Fake News NLP, SARIMAX Forecasting, Spotify Genre, Cardiovascular Prediction, Power BI KPIs), and Full Stack (Task Manager).',
      actionLabel: 'Open Projects Dashboard ↓',
      jump: '#projects'
    },
    skills: {
      text: 'My core stack: Python, C++, PHP, LangChain, LangGraph, Google GenAI, PyTorch, TensorFlow, FastAPI, Flask, Laravel, InfluxDB, MySQL, Power BI, Tableau, and Zoho Analytics.',
      actionLabel: 'Explore Technical Skills ↓',
      jump: '#skills'
    },
    resume: {
      text: 'You can download my latest 2026 AI & DS Resume (.docx) or view & print my Resume + Cover Letter directly here.',
      actionLabel: 'Preview / Print AI & DS Resume ↗',
      action: 'resume'
    },
    linkedin: {
      text: 'Connect with me on LinkedIn at linkedin.com/in/blessy-mp-072239349 or email blessmpoff322@gmail.com.',
      actionLabel: 'Open LinkedIn Profile ↗',
      href: 'https://www.linkedin.com/in/blessy-mp-072239349'
    }
  };

  const appendBotMsg = (text, sender = 'ai', extra = null) => {
    if (!botMessages) return;
    const div = document.createElement('div');
    div.className = `bot-msg bot-msg-${sender}`;
    const p = document.createElement('p');
    p.textContent = text;
    div.appendChild(p);

    if (extra?.actionLabel) {
      if (extra.href) {
        const a = document.createElement('a');
        a.className = 'bot-msg-action';
        a.href = extra.href;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = extra.actionLabel;
        div.appendChild(a);
      } else {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bot-msg-action';
        btn.textContent = extra.actionLabel;
        btn.addEventListener('click', () => {
          if (extra.action === 'resume') {
            closeBotPanel();
            openResumeModal();
          } else if (extra.jump) {
            closeBotPanel();
            document.querySelector(extra.jump)?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
          }
        });
        div.appendChild(btn);
      }
    }

    botMessages.appendChild(div);
    botMessages.scrollTop = botMessages.scrollHeight;
  };

  const answerQuery = (raw) => {
    const q = raw.toLowerCase();
    if (q.includes('sustaina') || q.includes('intern') || q.includes('work') || q.includes('exp') || q.includes('influx')) {
      return BOT_KB.sustainabyte;
    }
    if (q.includes('project') || q.includes('dash') || q.includes('cnn') || q.includes('spotify') || q.includes('sarimax')) {
      return BOT_KB.projects;
    }
    if (q.includes('skill') || q.includes('stack') || q.includes('python') || q.includes('langchain') || q.includes('tool')) {
      return BOT_KB.skills;
    }
    if (q.includes('resume') || q.includes('cv') || q.includes('pdf') || q.includes('docx') || q.includes('download')) {
      return BOT_KB.resume;
    }
    if (q.includes('linkedin') || q.includes('contact') || q.includes('email') || q.includes('phone') || q.includes('hire')) {
      return BOT_KB.linkedin;
    }
    if (q.includes('who') || q.includes('blessy') || q.includes('about') || q.includes('edu') || q.includes('cgpa')) {
      return BOT_KB.who;
    }
    return {
      text: "Great question! I'm Blessy, an AI & Data Analytics Engineer (8.7 CGPA) experienced in AI chatbots, industrial Data Quality Engines, InfluxDB, and ML. Try clicking a topic below or check my Projects Dashboard!",
      actionLabel: 'Open Projects Dashboard ↓',
      jump: '#projects'
    };
  };

  botQuickChips?.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.q;
      appendBotMsg(btn.textContent, 'user');
      const reply = BOT_KB[key] || BOT_KB.who;
      setTimeout(() => appendBotMsg(reply.text, 'ai', reply), 180);
    });
  });

  botForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = botInput?.value.trim() || '';
    if (!val) return;
    appendBotMsg(val, 'user');
    botInput.value = '';
    const reply = answerQuery(val);
    setTimeout(() => appendBotMsg(reply.text, 'ai', reply), 220);
  });
})();
