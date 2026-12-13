// Judge Dean LLC
(() => {
  const mast = document.querySelector('.mast');
  const menu = mast.querySelector('#nav');
  const toggle = mast.querySelector('.menu-toggle');
  const mobile = matchMedia('(max-width: 849px)');

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('expanded', open);
  }
  function sync() {
    setMenu(false);
    toggle.hidden = !mobile.matches;
  }
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    setMenu(open);
    if (open) menu.querySelector('a').focus({ preventScroll: true });
  });
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) setMenu(false);
  });
  mast.addEventListener('focusout', event => {
    if (event.relatedTarget && !mast.contains(event.relatedTarget)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('expanded')) {
      setMenu(false);
      toggle.focus();
    }
  });
  mobile.addEventListener('change', sync);
  document.documentElement.classList.add('js');
  sync();
})();
