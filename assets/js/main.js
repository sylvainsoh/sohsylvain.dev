/**
 * Sylvain SOH — sohsylvain.dev
 * Main behaviours: nav, i18n toggle, reveal on scroll, counters, filters, lightbox
 */
(function () {
  "use strict";

  const $ = (sel, all = false) => all ? [...document.querySelectorAll(sel)] : document.querySelector(sel);

  /* ---------------- Header scroll state + progress bar ---------------- */
  const header = $('#header');
  const progressBar = $('#scrollProgress');
  const backToTop = $('#backToTop');

  function onScroll() {
    const scrollY = window.scrollY;
    header.classList.toggle('scrolled', scrollY > 20);
    backToTop.classList.toggle('show', scrollY > 500);

    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;
    progressBar.style.width = progress + '%';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------------- Mobile nav ---------------- */
  const navbar = $('#navbar');
  const mobileToggle = $('#mobileNavToggle');

  mobileToggle.addEventListener('click', () => {
    navbar.classList.toggle('navbar-mobile');
    const icon = mobileToggle.querySelector('i');
    icon.classList.toggle('bx-menu');
    icon.classList.toggle('bx-x');
  });

  $('.nav-link', true).forEach(link => {
    link.addEventListener('click', () => {
      navbar.classList.remove('navbar-mobile');
      const icon = mobileToggle.querySelector('i');
      icon.classList.add('bx-menu');
      icon.classList.remove('bx-x');
    });
  });

  /* ---------------- Scrollspy ---------------- */
  const sections = $('main section[id]', true);
  const navLinks = $('.nav-link', true);

  function updateActiveLink() {
    let current = 'hero';
    const offset = window.scrollY + 140;
    sections.forEach(sec => {
      if (sec.offsetTop <= offset) current = sec.id;
    });
    navLinks.forEach(link => {
      const targetId = link.getAttribute('href').replace('#', '');
      const isMatch = targetId === current || (current === 'hero' && targetId === 'header');
      link.classList.toggle('active', isMatch);
    });
  }
  window.addEventListener('scroll', updateActiveLink, { passive: true });
  updateActiveLink();

  /* ---------------- Reveal on scroll ---------------- */
  const revealItems = $('[data-reveal]', true);
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
  revealItems.forEach(item => revealObserver.observe(item));

  /* ---------------- Animated counters ---------------- */
  const counters = $('[data-count]', true);
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.getAttribute('data-count'), 10);
      const duration = 1200;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target);
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.4 });
  counters.forEach(el => counterObserver.observe(el));

  /* ---------------- Typed role effect ---------------- */
  let typedTimer = null;
  function startTyped(lang) {
    const el = $('#typedRole');
    if (!el) return;
    if (typedTimer) clearTimeout(typedTimer);

    const roles = (window.I18N.typedRoles && window.I18N.typedRoles[lang]) || [];
    if (!roles.length) return;

    let roleIndex = 0, charIndex = 0, deleting = false;

    function loop() {
      const word = roles[roleIndex];
      if (!deleting) {
        charIndex++;
        el.textContent = word.slice(0, charIndex);
        if (charIndex === word.length) {
          deleting = true;
          typedTimer = setTimeout(loop, 1800);
          return;
        }
        typedTimer = setTimeout(loop, 55);
      } else {
        charIndex--;
        el.textContent = word.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          typedTimer = setTimeout(loop, 300);
          return;
        }
        typedTimer = setTimeout(loop, 28);
      }
    }
    loop();
  }

  /* ---------------- i18n ---------------- */
  const langToggle = $('#langToggle');

  function applyLanguage(lang) {
    const dict = window.I18N[lang];
    if (!dict) return;

    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (dict[key] !== undefined) el.innerHTML = dict[key];
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (dict[key] !== undefined) el.setAttribute('placeholder', dict[key]);
    });

    langToggle.classList.remove('lang-fr', 'lang-en');
    langToggle.classList.add('lang-' + lang);
    localStorage.setItem('lang', lang);
    startTyped(lang);
  }

  langToggle.addEventListener('click', () => {
    const current = document.documentElement.lang === 'en' ? 'en' : 'fr';
    applyLanguage(current === 'fr' ? 'en' : 'fr');
  });

  const savedLang = localStorage.getItem('lang');
  const browserLang = (navigator.language || 'fr').toLowerCase().startsWith('en') ? 'en' : 'fr';
  applyLanguage(savedLang || browserLang);

  /* ---------------- Projects filter ---------------- */
  const filterButtons = $('.filter-btn', true);
  const projectCards = $('.project-card', true);

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterButtons.forEach(b => b.classList.remove('filter-active'));
      btn.classList.add('filter-active');

      const filter = btn.getAttribute('data-filter');
      projectCards.forEach(card => {
        const match = filter === '*' || card.getAttribute('data-category') === filter;
        card.classList.toggle('hidden', !match);
      });
    });
  });

  /* ---------------- Lightbox ---------------- */
  if (window.GLightbox) {
    GLightbox({ selector: '.glightbox' });
  }

  /* ---------------- Footer year ---------------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

})();
