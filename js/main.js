/**
 * Bellagio Pizzeria — Template Site v2
 * Emanoil Studio
 */
(function () {
  'use strict';

  /* ---- Mobile nav ---- */
  var toggle = document.querySelector('.nav-toggle');
  var overlayNav = document.getElementById('overlay-menu');
  var overlayBackdrop = document.querySelector('.overlay-backdrop');

  function setOverlayOpen(isOpen) {
    if (!toggle || !overlayNav) return;
    overlayNav.classList.toggle('is-open', isOpen);
    toggle.classList.toggle('is-active', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
    overlayNav.setAttribute('aria-hidden', String(!isOpen));
    document.body.classList.toggle('nav-open', isOpen);
  }

  if (toggle && overlayNav) {
    toggle.addEventListener('click', function () {
      var isOpen = !overlayNav.classList.contains('is-open');
      setOverlayOpen(isOpen);
    });

    overlayNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setOverlayOpen(false);
      });
    });

    if (overlayBackdrop) {
      overlayBackdrop.addEventListener('click', function () {
        setOverlayOpen(false);
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && overlayNav.classList.contains('is-open')) {
        setOverlayOpen(false);
        toggle.focus();
      }
    });
  }

  /* ---- Legacy mobile nav fallback ---- */
  var mobileNav = document.getElementById('mobile-nav');
  if (toggle && mobileNav && !overlayNav) {
    toggle.addEventListener('click', function () {
      var isOpen = mobileNav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
      mobileNav.setAttribute('aria-hidden', String(!isOpen));
    });
    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileNav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        mobileNav.setAttribute('aria-hidden', 'true');
      });
    });
    document.addEventListener('click', function (e) {
      if (!toggle.contains(e.target) && !mobileNav.contains(e.target)) {
        mobileNav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        mobileNav.setAttribute('aria-hidden', 'true');
      }
    });
  }

  /* ---- Header shadow on scroll ---- */
  var header = document.querySelector('.site-header');
  if (header) {
    window.addEventListener('scroll', function () {
      header.style.boxShadow = window.scrollY > 10
        ? '0 4px 20px rgba(0,0,0,.14)'
        : '';
    }, { passive: true });
  }

  /* ---- Active nav link ---- */
  var sections = document.querySelectorAll('section[id]');
  var navLinks = document.querySelectorAll('.overlay-links a[href^="#"]');
  if (sections.length && navLinks.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          navLinks.forEach(function (link) {
            link.removeAttribute('aria-current');
            if (link.getAttribute('href') === '#' + entry.target.id) {
              link.setAttribute('aria-current', 'page');
            }
          });
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach(function (s) { observer.observe(s); });
  }

  /* ---- Smooth scroll ---- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var id = this.getAttribute('href').slice(1);
      var target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  });

  /* ---- Fade-in on scroll ---- */
  var fadeEls = document.querySelectorAll(
    '.card, .menu-item, .feature, .review, .faq-item, .contact-list li'
  );
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reducedMotion) {
    fadeEls.forEach(function (el) {
      el.style.opacity = '0';
      el.style.transform = 'translateY(20px)';
      el.style.transition = 'opacity .5s ease, transform .5s ease';
    });
    var fadeObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          fadeObs.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -60px 0px', threshold: 0.08 });
    fadeEls.forEach(function (el) { fadeObs.observe(el); });
  }

  /* ---- 3D Card Tilt ---- */
  if (!reducedMotion) {
    document.querySelectorAll('[data-tilt]').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var rect = card.getBoundingClientRect();
        var x = (e.clientX - rect.left) / rect.width - 0.5;
        var y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transition = 'none';
        card.style.transform = [
          'perspective(700px)',
          'rotateY(' + (x * 14) + 'deg)',
          'rotateX(' + (-y * 14) + 'deg)',
          'translateZ(10px)'
        ].join(' ');
        // Inner glow follow
        card.style.background = [
          'radial-gradient(circle at',
          Math.round((x + 0.5) * 100) + '%',
          Math.round((y + 0.5) * 100) + '%,',
          'rgba(255,255,255,.18) 0%,',
          'rgba(255,255,255,.72) 60%)'
        ].join(' ');
      });
      card.addEventListener('mouseleave', function () {
        card.style.transition = 'transform .5s ease, background .5s ease, box-shadow .2s';
        card.style.transform = 'perspective(700px) rotateY(0deg) rotateX(0deg) translateZ(0)';
        card.style.background = '';
      });
    });
  }

  /* ---- Parallax hero pizza ---- */
  var heroPizza = document.querySelector('.hero-pizza-3d');
  if (heroPizza && !reducedMotion) {
    var desktopHeroMotion = window.matchMedia('(min-width: 961px)');

    function updateHeroParallax() {
      if (!desktopHeroMotion.matches) {
        heroPizza.style.transform = '';
        return;
      }
      heroPizza.style.transform = 'translateY(' + (window.scrollY * 0.18) + 'px)';
    }

    window.addEventListener('scroll', function () {
      updateHeroParallax();
    }, { passive: true });

    if (desktopHeroMotion.addEventListener) {
      desktopHeroMotion.addEventListener('change', updateHeroParallax);
    }
  }

  /* ---- FAQ keyboard ---- */
  document.querySelectorAll('.faq-item summary').forEach(function (s) {
    s.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); s.click(); }
    });
  });

  /* ---- Menu item stagger delay ---- */
  if (!reducedMotion) {
    document.querySelectorAll('.menu-item').forEach(function (item, i) {
      item.style.transitionDelay = (i * 60) + 'ms';
    });
  }

})();
