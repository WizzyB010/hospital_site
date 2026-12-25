/* ── CURSOR ──────────────────────────────────────────────── */
const cur = document.getElementById('cursor');
const ring = document.getElementById('cursor-ring');
if (cur && ring) {
  let mx = 0, my = 0, rx = 0, ry = 0;
  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    cur.style.left = mx + 'px';
    cur.style.top = my + 'px';
  });
  (function animRing() {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    ring.style.left = rx + 'px';
    ring.style.top = ry + 'px';
    requestAnimationFrame(animRing);
  })();
}

/* ── YEAR ─────────────────────────────────────────────────── */
const yearEl = document.getElementById('fyear');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ── SCROLL: NAVBAR ──────────────────────────────────────── */
const navbar = document.getElementById('navbar');
if (navbar) {
  const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ── MOBILE MENU ──────────────────────────────────────────── */
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const navOverlay = document.getElementById('nav-overlay');
const navElement = document.querySelector('header nav');

function openMenu() {
  if (!navElement || !navOverlay || !mobileMenuBtn) return;
  navElement.classList.add('mobile-open');
  navOverlay.classList.add('active');
  mobileMenuBtn.classList.add('open');
  mobileMenuBtn.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
}

function closeMenu() {
  if (!navElement || !navOverlay || !mobileMenuBtn) return;
  navElement.classList.remove('mobile-open');
  navOverlay.classList.remove('active');
  mobileMenuBtn.classList.remove('open');
  mobileMenuBtn.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

if (mobileMenuBtn && navElement && navOverlay) {
  mobileMenuBtn.addEventListener('click', () => {
    navElement.classList.contains('mobile-open') ? closeMenu() : openMenu();
  });
  navOverlay.addEventListener('click', closeMenu);
  document.querySelectorAll('header nav .nav-link, header nav .nav-book-btn').forEach(link => {
    link.addEventListener('click', () => closeMenu());
  });
}

/* ── GSAP REVEALS ────────────────────────────────────────── */
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (window.gsap && !reducedMotion) {
  gsap.registerPlugin(ScrollTrigger);

  gsap.from('.about-hero-animate', {
    y: 28,
    opacity: 0,
    duration: 0.85,
    ease: 'power3.out',
    stagger: 0.09,
    clearProps: 'transform,opacity',
  });

  gsap.from('#our-story .story-body > *', {
    scrollTrigger: { trigger: '#our-story', start: 'top 78%' },
    y: 30,
    opacity: 0,
    duration: 0.8,
    ease: 'power3.out',
    stagger: 0.1,
    clearProps: 'transform,opacity',
  });

  gsap.from('#our-story .story-visual-card', {
    scrollTrigger: { trigger: '#our-story', start: 'top 78%' },
    x: 40,
    opacity: 0,
    duration: 0.9,
    ease: 'power3.out',
    clearProps: 'transform,opacity',
  });

  gsap.from('#mission-vision .pillar-card', {
    scrollTrigger: { trigger: '#mission-vision', start: 'top 78%' },
    y: 45,
    opacity: 0,
    duration: 0.85,
    ease: 'power3.out',
    stagger: 0.12,
    clearProps: 'transform,opacity',
  });

  gsap.from('#core-values .service-card', {
    scrollTrigger: { trigger: '#core-values', start: 'top 78%' },
    y: 45,
    opacity: 0,
    duration: 0.8,
    ease: 'power3.out',
    stagger: 0.1,
    clearProps: 'transform,opacity',
  });

  gsap.from('#our-team .staff-card', {
    scrollTrigger: { trigger: '#our-team', start: 'top 78%' },
    y: 45,
    opacity: 0,
    duration: 0.85,
    ease: 'power3.out',
    stagger: 0.1,
    clearProps: 'transform,opacity',
  });

  gsap.from('#departments-overview .dept-group', {
    scrollTrigger: { trigger: '#departments-overview', start: 'top 78%' },
    y: 35,
    opacity: 0,
    duration: 0.8,
    ease: 'power3.out',
    stagger: 0.12,
    clearProps: 'transform,opacity',
  });

  gsap.from('#environment-section .env-grid > *', {
    scrollTrigger: { trigger: '#environment-section', start: 'top 78%' },
    y: 35,
    opacity: 0,
    duration: 0.85,
    ease: 'power3.out',
    stagger: 0.14,
    clearProps: 'transform,opacity',
  });

  gsap.from('#about-cta .about-cta-panel', {
    scrollTrigger: { trigger: '#about-cta', start: 'top 85%' },
    y: 30,
    opacity: 0,
    duration: 0.85,
    ease: 'power3.out',
    clearProps: 'transform,opacity',
  });
}

/* ── MAGNETIC BUTTON EFFECT ──────────────────────────────── */
if (window.gsap && window.matchMedia('(hover: hover)').matches && !reducedMotion) {
  document.querySelectorAll('.btn-primary-glow, .btn-ghost, .nav-book-btn').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r = btn.getBoundingClientRect();
      const dx = (e.clientX - r.left - r.width / 2) * 0.25;
      const dy = (e.clientY - r.top - r.height / 2) * 0.25;
      gsap.to(btn, { x: dx, y: dy, duration: 0.3, ease: 'power2.out' });
    });
    btn.addEventListener('mouseleave', () => {
      gsap.to(btn, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.6)' });
    });
  });
}

/* ── SMOOTH ANCHOR SCROLL ────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const href = a.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});
