// 27 East | Judge Dean LLC
// Register three paintings to the same viewport: sky, unoccupied beach and key art.
(() => {
  const scene = document.querySelector('#scene');
  const art = scene.querySelector('.artwork');
  const poster = document.querySelector('#cover');
  const button = document.querySelector('#motion');
  const portrait = matchMedia(art.querySelector('source').media);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!CSS.supports('mask-image', 'url(a.svg)') &&
      !CSS.supports('-webkit-mask-image', 'url(a.svg)')) return;
  if (!CSS.supports('width', '1cqw')) return;

  // Relative travel, by depth. The contact patch stays with the spray.
  const depths = [
    ['sky', 0.05, 0.22],
    ['sea', 0.17, 0.18],
    ['breakers', 0.28, 0.15],
    ['birds', 0.41, 0.13],
    ['truck', 0.62, 0.10],
    ['trees', 1, 0]
  ];
  const planes = depths.map(([name]) => {
    const layer = document.createElement('div');
    layer.className = 'plane ' + name;
    return layer;
  });
  let wanted = !reduced.matches && !navigator.connection?.saveData;
  let live = false, visible = false, frame = 0, generation = 0;
  let x = 0, y = 0, aimX = 0, aimY = 0, at = 0;

  function request() {
    if (!frame && live && visible && !document.hidden && !document.querySelector('dialog[open]')) {
      frame = requestAnimationFrame(render);
    }
  }
  function render(now) {
    frame = 0;
    if (!live || !visible || document.hidden) return;
    const delta = Math.min(50, now - at);
    at = now;
    const ease = 1 - Math.exp(-delta / 115);
    x += (aimX - x) * ease;
    y += (aimY - y) * ease;
    const bounds = scene.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, -bounds.top / bounds.height));
    const range = Math.min(31, bounds.width * .024);
    for (let i = 0; i < depths.length; i++) {
      const [name, depth, scroll] = depths[i];
      const dx = (-x * depth - (name === 'truck' ? progress : 0)) * range;
      const dy = progress * scroll * bounds.height - y * depth * range * .52;
      planes[i].style.transform = 'translate3d(' + dx.toFixed(2) + 'px,' + dy.toFixed(2) + 'px,0)';
    }
    if (Math.abs(x - aimX) + Math.abs(y - aimY) > .001) request();
  }

  function stop() {
    live = false;
    cancelAnimationFrame(frame);
    frame = 0;
    art.classList.remove('depth-active');
    for (const plane of planes) plane.remove();
  }
  function load(src) {
    const image = new Image();
    image.src = src;
    return image.decode().then(() => image.src);
  }
  async function configure() {
    const token = ++generation;
    stop();
    button.hidden = false;
    button.setAttribute('aria-pressed', String(wanted));
    button.title = wanted ? 'Pause scene motion' : 'Enable scene motion';
    if (!wanted) return;
    const suffix = portrait.matches ? '-tall' : '';
    try {
      const [painting, plate, sky] = await Promise.all([
        load('assets/art/point' + suffix + '.webp'),
        load('assets/art/sea' + suffix + '.webp'),
        load('assets/art/sky' + suffix + '.webp'),
        load('assets/art/point' + suffix + '-mask.svg'),
        load('assets/art/rig' + suffix + '-mask.svg')
      ]);
      if (token !== generation) return;
      art.style.setProperty('--painting', 'url("' + painting + '")');
      art.style.setProperty('--plate', 'url("' + plate + '")');
      art.style.setProperty('--sky', 'url("' + sky + '")');
      art.classList.toggle('tall', portrait.matches);
      art.append(...planes);
      art.classList.add('depth-active');
      live = true;
      request();
    } catch {
      // Network interruptions should never leave the cover blank or half drawn.
      if (token === generation) { stop(); button.hidden = true; }
    }
  }
  const hero = scene.parentElement;
  hero.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || !live) return;
    const rect = scene.getBoundingClientRect();
    aimX = 2 * (event.clientX - rect.left) / rect.width - 1;
    aimY = 2 * (event.clientY - rect.top) / rect.height - 1;
    request();
  }, {passive: true});
  hero.addEventListener('pointerleave', () => { aimX = aimY = 0; request(); });
  window.addEventListener('scroll', request, {passive: true});
  window.addEventListener('resize', request);
  window.addEventListener('pageshow', request);
  new IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting;
    art.classList.toggle('in-view', visible);
    request();
  }).observe(scene);
  button.addEventListener('click', () => { wanted = !wanted; configure(); });
  document.addEventListener('visibilitychange', request);
  document.querySelector('#cinema').addEventListener('close', request);
  reduced.addEventListener('change', () => { wanted = !reduced.matches; configure(); });
  portrait.addEventListener('change', configure);
  configure();
})();
