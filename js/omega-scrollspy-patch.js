'use strict';

(function initOmegaScrollSpy() {
  const navLinks = document.querySelectorAll('header nav a[href^="#"], nav a[href^="#"]');
  const railLinks = document.querySelectorAll('.side-rail a[href^="#"], aside a[href^="#"]');
  const allLinks = [...navLinks, ...railLinks];
  const sections = document.querySelectorAll('section[id]');
  if (!sections.length || !allLinks.length || typeof IntersectionObserver === 'undefined') return;

  const syncActive = (id) => {
    allLinks.forEach((a) => {
      const active = a.getAttribute('href') === `#${id}`;
      a.classList.toggle('is-active', active);
      a.setAttribute('aria-current', active ? 'true' : 'false');
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries.find((e) => e.isIntersecting);
      if (visible && visible.target && visible.target.id) {
        syncActive(visible.target.id);
      }
    },
    { rootMargin: '-25% 0px -60% 0px', threshold: 0.05 }
  );

  sections.forEach((s) => observer.observe(s));
})();
