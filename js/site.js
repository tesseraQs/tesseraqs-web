/* ==========================================================================
   tesseraQs Shared Site Shell (Navigation, Language Toggle, Copy, Toasts)
   ========================================================================== */
(function () {
  'use strict';

  function showToast(msg) {
    let toast = document.getElementById('site-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'site-toast';
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('show'), 2400);
  }

  function applyLanguage(lang) {
    const safeLang = lang === 'en' ? 'en' : 'ms';
    document.documentElement.setAttribute('lang', safeLang);
    localStorage.setItem('tesseraqs_lang', safeLang);

    document.querySelectorAll('[data-ms][data-en]').forEach((el) => {
      const text = el.getAttribute('data-' + safeLang);
      if (text !== null) el.textContent = text;
    });

    document.querySelectorAll('[data-placeholder-ms][data-placeholder-en]').forEach((el) => {
      const ph = el.getAttribute('data-placeholder-' + safeLang);
      if (ph !== null) el.setAttribute('placeholder', ph);
    });

    const langBtn = document.getElementById('lang-toggle-btn');
    if (langBtn) {
      langBtn.textContent = safeLang === 'ms' ? 'BM | EN' : 'EN | BM';
      langBtn.setAttribute('aria-pressed', safeLang === 'en' ? 'true' : 'false');
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const yearEl = document.getElementById('portal-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    // Mobile nav toggle
    const navToggle = document.getElementById('nav-toggle-btn');
    const navLinks = document.getElementById('primary-nav-links');
    if (navToggle && navLinks) {
      navToggle.addEventListener('click', () => {
        const open = navLinks.classList.toggle('open');
        navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      navLinks.querySelectorAll('a').forEach((a) => {
        a.addEventListener('click', () => {
          navLinks.classList.remove('open');
          navToggle.setAttribute('aria-expanded', 'false');
        });
      });
    }

    // Language toggle
    const savedLang = localStorage.getItem('tesseraqs_lang') || 'ms';
    applyLanguage(savedLang);
    const langBtn = document.getElementById('lang-toggle-btn');
    if (langBtn) {
      langBtn.addEventListener('click', () => {
        const cur = document.documentElement.getAttribute('lang') || 'ms';
        const next = cur === 'ms' ? 'en' : 'ms';
        applyLanguage(next);
        showToast(next === 'en' ? 'Language switched to English' : 'Bahasa ditukar ke Bahasa Melayu');
      });
    }

    // Copy buttons for <pre> blocks or custom [data-copy-target]
    document.querySelectorAll('[data-copy-text], [data-copy-target]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        let content = btn.getAttribute('data-copy-text');
        if (!content) {
          const targetSel = btn.getAttribute('data-copy-target');
          const el = targetSel ? document.querySelector(targetSel) : null;
          content = el ? el.textContent : '';
        }
        if (!content) return;
        try {
          await navigator.clipboard.writeText(content.trim());
          const orig = btn.textContent;
          btn.textContent = 'Disalin!';
          showToast('Teks disalin ke papan keratan');
          setTimeout(() => {
            btn.textContent = orig;
          }, 1500);
        } catch (_err) {
          showToast('Sila salin secara manual');
        }
      });
    });

    // Back to top button
    const topBtn = document.getElementById('back-to-top-btn');
    if (topBtn) {
      window.addEventListener(
        'scroll',
        () => {
          if (window.scrollY > 380) topBtn.classList.add('visible');
          else topBtn.classList.remove('visible');
        },
        { passive: true }
      );
      topBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  });

  window.TesseraSite = { showToast, applyLanguage };
})();
