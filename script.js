(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = document.querySelector('.hero');
  const glow = document.querySelector('.hero-glow');

  if (hero && glow && !reducedMotion) {
    let frame = 0;
    hero.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = hero.getBoundingClientRect();
        glow.style.left = `${event.clientX - rect.left}px`;
        glow.style.top = `${event.clientY - rect.top}px`;
        glow.style.opacity = '1';
      });
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { glow.style.opacity = '0'; });
  }

  document.querySelectorAll('.glow-card').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`);
      card.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`);
    }, { passive: true });
  });

  const workflow = document.querySelector('[data-workflow-demo]');
  if (workflow && !reducedMotion) {
    const steps = [...workflow.querySelectorAll('[data-flow-step]')];
    let active = 0;
    window.setInterval(() => {
      active = (active + 1) % steps.length;
      steps.forEach((step, index) => step.classList.toggle('is-current', index === active));
    }, 2400);
  }

  const topbar = document.querySelector('.topbar');
  let scrollFrame = 0;
  const updateScrollProgress = () => {
    if (!topbar) return;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)) : 0;
    topbar.style.setProperty('--scroll-progress', `${progress}%`);
  };
  window.addEventListener('scroll', () => {
    if (scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => {
      updateScrollProgress();
      scrollFrame = 0;
    });
  }, { passive: true });
  updateScrollProgress();

  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });

    revealItems.forEach((item, index) => {
      item.style.transitionDelay = `${Math.min(index % 4, 3) * 65}ms`;
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach((item) => item.classList.add('visible'));
  }

  const navLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
  const sections = [...document.querySelectorAll('main section[id]')];
  if ('IntersectionObserver' in window && navLinks.length) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          const active = link.getAttribute('href') === `#${entry.target.id}`;
          link.classList.toggle('active', active);
          if (active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-34% 0px -56% 0px', threshold: 0 });
    sections.forEach((section) => navObserver.observe(section));
  }

  document.querySelectorAll('.magnetic').forEach((button) => {
    if (reducedMotion) return;
    button.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      const rect = button.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) * 0.1;
      const y = (event.clientY - rect.top - rect.height / 2) * 0.1;
      button.style.transform = `translate3d(${x}px, ${y}px, 0)`;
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
      const area = document.createElement('textarea');
      area.value = email;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    if (toast) {
      toast.textContent = 'Copied to clipboard';
      window.setTimeout(() => { toast.textContent = ''; }, 3200);
    }
  });
})();
