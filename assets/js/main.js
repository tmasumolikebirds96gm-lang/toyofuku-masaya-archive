(() => {
  'use strict';

  // 1. Preserve photo copyright protection (block right-click & drag on images)
  document.addEventListener('contextmenu', (e) => {
    if (e.target && e.target.nodeName === 'IMG') {
      e.preventDefault();
    }
  }, false);

  document.addEventListener('dragstart', (e) => {
    if (e.target && e.target.nodeName === 'IMG') {
      e.preventDefault();
    }
  }, false);

  // 2. Sticky navigation scroll elevation
  const navBar = document.getElementById('site-nav-bar');
  const backToTopBtn = document.getElementById('back-to-top');
  const progressBar = document.getElementById('reading-progress-bar');
  const articleEl = document.querySelector('.post-article');

  const updateScrollUI = () => {
    const scrollY = window.scrollY || window.pageYOffset;

    if (navBar) {
      navBar.classList.toggle('is-scrolled', scrollY > 40);
    }

    if (backToTopBtn) {
      backToTopBtn.classList.toggle('is-visible', scrollY > 420);
    }

    if (progressBar && articleEl) {
      const rect = articleEl.getBoundingClientRect();
      const total = Math.max(1, articleEl.offsetHeight - window.innerHeight * 0.45);
      const passed = Math.min(total, Math.max(0, -rect.top + window.innerHeight * 0.2));
      const pct = Math.min(100, Math.max(0, (passed / total) * 100));
      progressBar.style.width = `${pct.toFixed(1)}%`;
    }
  };

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 3. Accessible mobile navigation drawer
  const navToggle = document.getElementById('nav-toggle');
  const siteNav = document.getElementById('site-nav-menu');

  if (navToggle && siteNav) {
    const closeMenu = () => {
      navToggle.setAttribute('aria-expanded', 'false');
      siteNav.classList.remove('is-open');
    };

    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      siteNav.classList.toggle('is-open', !expanded);
    });

    siteNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && siteNav.classList.contains('is-open')) {
        closeMenu();
        navToggle.focus();
      }
    });

    document.addEventListener('click', (e) => {
      if (siteNav.classList.contains('is-open') && !navBar.contains(e.target)) {
        closeMenu();
      }
    });
  }

  // 4. Scroll-reveal animations (non-blocking if reduced-motion or unsupported)
  const revealItems = document.querySelectorAll('.reveal-item');
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (revealItems.length > 0 && 'IntersectionObserver' in window && !reducedMotion) {
    revealItems.forEach((el) => el.classList.add('is-pending'));
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('is-pending');
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

    revealItems.forEach((el) => revealObserver.observe(el));
  }

  // 5. Wrap wide markdown tables inside .post-content for mobile horizontal scrolling
  const postContent = document.querySelector('.post-content');
  if (postContent) {
    postContent.querySelectorAll('table').forEach((table) => {
      if (!table.parentElement.classList.contains('table-wrap')) {
        const wrapper = document.createElement('div');
        wrapper.className = 'table-wrap';
        table.parentNode.insertBefore(wrapper, table);
        wrapper.appendChild(table);
      }
    });
  }

  // 6. Active Table of Contents highlighting on scroll
  const tocLinks = document.querySelectorAll('.post-toc a[href^="#"]');
  if (tocLinks.length > 0 && 'IntersectionObserver' in window) {
    const headingMap = new Map();
    tocLinks.forEach((link) => {
      const id = decodeURIComponent(link.getAttribute('href').slice(1));
      const heading = document.getElementById(id);
      if (heading) {
        headingMap.set(heading, link);
      }
    });

    if (headingMap.size > 0) {
      const tocObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            tocLinks.forEach((l) => l.classList.remove('is-active-toc'));
            const activeLink = headingMap.get(entry.target);
            if (activeLink) activeLink.classList.add('is-active-toc');
          }
        });
      }, { rootMargin: '-80px 0px -65% 0px', threshold: 0 });

      headingMap.forEach((_, heading) => tocObserver.observe(heading));
    }
  }
})();
