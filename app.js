(() => {
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = Array.from(document.querySelectorAll('.doc-section[id]'));
  const scrollTopBtn = document.getElementById('scroll-top');
  const toastEl = document.getElementById('toast');
  let toastTimer = 0;

  function showToast(text) {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  function setActive(id) {
    for (const link of navLinks) {
      const href = link.getAttribute('href') || '';
      link.classList.toggle('active', href === `#${id}`);
    }
  }

  if ('IntersectionObserver' in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0 && visible[0].target.id) {
          setActive(visible[0].target.id);
        }
      },
      { rootMargin: '-20% 0px -65% 0px', threshold: 0.01 },
    );
    for (const sec of sections) observer.observe(sec);
  }

  window.addEventListener('hashchange', () => {
    const id = window.location.hash.replace(/^#/, '');
    if (id) setActive(id);
  });

  if (window.location.hash) {
    setActive(window.location.hash.replace(/^#/, ''));
  } else if (sections[0]) {
    setActive(sections[0].id);
  }

  const isEn = (document.documentElement.lang || '').toLowerCase().startsWith('en');

  for (const link of document.querySelectorAll('.lang-btn[href]')) {
    link.addEventListener('click', (e) => {
      const target = link.getAttribute('href');
      if (!target) return;
      const hash = window.location.hash || '';
      if (hash) {
        e.preventDefault();
        window.location.href = `${target}${hash}`;
      }
    });
  }

  for (const btn of document.querySelectorAll('.anchor-btn[data-anchor]')) {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-anchor');
      if (!id) return;
      const url = `${window.location.origin}${window.location.pathname}#${id}`;
      window.history.replaceState(null, '', `#${id}`);
      setActive(id);
      const copiedMsg = isEn ? `Link #${id} copied` : `Ссылка #${id} скопирована`;
      const fallbackMsg = isEn ? `Section #${id}` : `Раздел #${id}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(
          () => showToast(copiedMsg),
          () => showToast(fallbackMsg),
        );
      } else {
        showToast(fallbackMsg);
      }
    });
  }

  if (scrollTopBtn) {
    const toggleScrollTop = () => {
      scrollTopBtn.classList.toggle('hidden', window.scrollY < 320);
    };
    window.addEventListener('scroll', toggleScrollTop, { passive: true });
    toggleScrollTop();
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
})();
