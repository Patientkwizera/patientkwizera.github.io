(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = document.querySelector('.hero');
  const aura = document.querySelector('.hero-aura');

  if (hero && aura && !reduceMotion && matchMedia('(pointer: fine)').matches) {
    let pointerFrame = 0;
    hero.addEventListener('pointermove', (event) => {
      cancelAnimationFrame(pointerFrame);
      pointerFrame = requestAnimationFrame(() => {
        const bounds = hero.getBoundingClientRect();
        aura.style.left = `${event.clientX - bounds.left}px`;
        aura.style.top = `${event.clientY - bounds.top}px`;
        aura.style.opacity = '1';
      });
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { aura.style.opacity = '0'; });
  }

  document.querySelectorAll('.glow-card').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      const bounds = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${event.clientX - bounds.left}px`);
      card.style.setProperty('--my', `${event.clientY - bounds.top}px`);
    }, { passive: true });
  });

  const reveals = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach((element) => element.classList.add('visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -32px 0px' });
    reveals.forEach((element, index) => {
      element.style.transitionDelay = `${Math.min(index % 3, 2) * 70}ms`;
      revealObserver.observe(element);
    });
  }

  const navLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
  const sections = [...document.querySelectorAll('main section[id]')];
  if ('IntersectionObserver' in window && navLinks.length) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          const current = link.getAttribute('href') === `#${entry.target.id}`;
          link.classList.toggle('active', current);
          if (current) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-34% 0px -56% 0px', threshold: 0 });
    sections.forEach((section) => navObserver.observe(section));
  }

  const topbar = document.querySelector('.topbar');
  let scrollFrame = 0;
  const updateProgress = () => {
    const total = document.documentElement.scrollHeight - window.innerHeight;
    const percent = total > 0 ? Math.min(100, Math.max(0, window.scrollY / total * 100)) : 0;
    topbar?.style.setProperty('--progress', `${percent}%`);
    scrollFrame = 0;
  };
  window.addEventListener('scroll', () => {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateProgress);
  }, { passive: true });
  updateProgress();

  document.querySelectorAll('.magnetic').forEach((button) => {
    if (reduceMotion || !matchMedia('(pointer: fine)').matches) return;
    button.addEventListener('pointermove', (event) => {
      const bounds = button.getBoundingClientRect();
      const dx = (event.clientX - bounds.left - bounds.width / 2) * 0.07;
      const dy = (event.clientY - bounds.top - bounds.height / 2) * 0.07;
      button.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    });
    button.addEventListener('pointerleave', () => { button.style.transform = ''; });
  });

  const copyButton = document.getElementById('copy-email');
  const toast = document.getElementById('copy-toast');
  const email = 'patientkwizera82@gmail.com';
  copyButton?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const field = document.createElement('textarea');
      field.value = email;
      field.setAttribute('readonly', '');
      field.style.cssText = 'position:fixed;opacity:0;';
      document.body.appendChild(field);
      field.select();
      document.execCommand('copy');
      field.remove();
    }
    if (toast) {
      toast.textContent = 'Copied to clipboard';
      window.setTimeout(() => { toast.textContent = ''; }, 3000);
    }
  });
})();
