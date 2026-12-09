document.addEventListener('DOMContentLoaded', () => {
  const buttons = [...document.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('.experiment-card')];

  // Read the visible category label from each card instead of maintaining a
  // second list of slugs that can become outdated when experiments are added.
  cards.forEach((card) => {
    const category = card.querySelector('.meta span')?.textContent?.trim() || '';
    card.dataset.category = category;
  });

  const setFilter = (value) => {
    cards.forEach((card) => {
      const visible = value === 'all' || card.dataset.category === value;
      card.hidden = !visible;
      if (visible) card.classList.add('is-visible');
    });
    buttons.forEach((button) => {
      const active = button.dataset.filter === value;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  };

  buttons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button.classList.contains('active')));
    button.addEventListener('click', () => setFilter(button.dataset.filter || 'all'));
  });

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reducedMotion) {
    const revealItems = [...document.querySelectorAll(
      '.experiment-card,.article-card,.topic-row>a,.section-heading,.filter-row'
    )];
    revealItems.forEach((item, index) => {
      item.classList.add('reveal-item');
      item.style.setProperty('--reveal-delay', `${(index % 6) * 55}ms`);
    });
    document.documentElement.classList.add('has-reveal');

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -35px 0px' });

    revealItems.forEach((item) => observer.observe(item));
  }
});
