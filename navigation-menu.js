(() => {
  const groups = [...document.querySelectorAll('[data-nav-group]')];
  if (!groups.length) return;
  const closeAll = (except = null) => {
    for (const group of groups) if (group !== except) group.open = false;
  };
  for (const group of groups) {
    group.addEventListener('toggle', () => { if (group.open) closeAll(group); });
    group.addEventListener('focusout', event => {
      if (!group.contains(event.relatedTarget)) group.open = false;
    });
    for (const link of group.querySelectorAll('a')) link.addEventListener('click', () => closeAll());
  }
  document.addEventListener('pointerdown', event => {
    if (!groups.some(group => group.contains(event.target))) closeAll();
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const focused = groups.find(group => group.open && group.contains(document.activeElement));
    closeAll();
    if (focused) { event.preventDefault(); focused.querySelector('summary').focus(); }
  });
  document.querySelector('.menu-toggle')?.addEventListener('click', () => closeAll());
  window.matchMedia('(min-width: 1101px)').addEventListener('change', () => closeAll());
})();
