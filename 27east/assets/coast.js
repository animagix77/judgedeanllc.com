// 27 East | Judge Dean LLC
(() => {
  const $ = query => document.querySelector(query);
  const sound = $('#surf');
  const audioButton = $('#audio');
  const film = $('#cinema');
  const video = film.querySelector('video');
  const watch = $('.watch');
  let oceanOn = false;
  $('.transport').hidden = false;

  function updateSound() {
    audioButton.setAttribute('aria-pressed', String(oceanOn));
    audioButton.title = oceanOn ? 'Mute ocean sound' : 'Turn on ocean sound';
    if (!oceanOn || film.open || document.hidden) {
      sound.pause();
    } else {
      sound.play().catch(error => {
        if (error.name === 'AbortError') return;
        oceanOn = false;
        updateSound();
        $('#sound-status').textContent = 'Ocean audio unavailable.';
      });
    }
  }
  audioButton.addEventListener('click', () => {
    oceanOn = !oceanOn;
    $('#sound-status').textContent = '';
    updateSound();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) video.pause();
    updateSound();
  });
  window.addEventListener('pagehide', () => { sound.pause(); video.pause(); });
  window.addEventListener('pageshow', updateSound);
  if (typeof film.showModal === 'function') {
    watch.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      film.showModal();
      updateSound();
      video.play().catch(() => { if (video.error) $('.film-backup').hidden = false; });
    });
    video.addEventListener('error', () => { $('.film-backup').hidden = false; });
    film.querySelector('button').addEventListener('click', () => film.close());
    film.addEventListener('click', event => {
      if (event.target === film) film.close();
    });
    film.addEventListener('close', () => {
      video.pause();
      if (video.readyState) video.currentTime = 0;
      updateSound();
      watch.focus({ preventScroll: true });
    });
  }

  const frames = [
    ['water', 'A green pickup cutting a foamy wake through turquoise shallows.'],
    ['cast', 'An angler fights a fish with a dog waiting on the beach.'],
    ['convoy', 'Four rigs follow each other down the beach with their lights on.']
  ];
  const stories = Array.from(document.querySelectorAll('.stories details'));
  stories.forEach((story, index) => {
    story.addEventListener('toggle', () => {
      if (!story.open) return;
      stories.forEach(other => { if (story !== other) other.open = false; });
      $('.reel img').src = 'assets/media/' + frames[index][0] + '.webp';
      $('.reel img').alt = frames[index][1];
      $('.frame-number').textContent = '0' + (index + 1) + ' / 03';
    });
  });

  const gear = {
    surf: 'Surf rods',
    day: 'Surf rods, two chairs and awning',
    night: 'Surf rods, two chairs, awning and rooftop tent'
  };
  const kit = $('#kit');
  const image = $('#vehicle');
  let selection = 0;
  async function preview() {
    const version = ++selection;
    const rig = kit.querySelector('input[name=rig]:checked');
    const gearKey = kit.elements.gear.value;
    const deployed = kit.elements.open.checked;
    const pose = deployed ? 'open' : 'packed';
    const status = $('#preview-status');
    const name = rig.labels[0].textContent;
    const file = [rig.value, gearKey, pose].join('-') + '.webp';
    const description = name + '. ' + gear[gearKey] + (deployed ? ' deployed.' : ' packed.');
    const next = new Image();
    next.src = 'assets/garage/' + file;
    $('#equipment').textContent = gear[gearKey];
    try {
      await next.decode();
      if (version !== selection) return;
      image.src = next.src;
      image.alt = description;
      status.textContent = description;
    } catch {
      if (version !== selection) return;
      $('#equipment').textContent = 'Preview unavailable. Try another loadout.';
    }
  }
  kit.addEventListener('submit', event => event.preventDefault());
  kit.addEventListener('change', preview);

  const stops = $('#stops');
  const pins = document.querySelectorAll('[data-site]');
  function choosePlace(id) {
    stops.value = id;
    for (const pin of pins) {
      const selected = pin.dataset.site === id;
      pin.setAttribute('aria-pressed', String(selected));
      document.getElementById(pin.dataset.site).hidden = !selected;
    }
  }
  pins.forEach(pin => pin.addEventListener('click', () => choosePlace(pin.dataset.site)));
  stops.addEventListener('change', () => choosePlace(stops.value));
  window.addEventListener('pageshow', () => {
    choosePlace(stops.value);
    if (kit.elements.rig.value !== 'pickup' || kit.elements.gear.value !== 'night' || !kit.elements.open.checked) preview();
  });
})();
