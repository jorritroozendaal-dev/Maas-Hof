// Load the YouTube player only after a visitor chooses to play the video.
export function initializeFundVideo(doc = document) {
  const preview = doc.getElementById('fund-video-preview');
  const player = doc.getElementById('fund-video-player');
  const play = doc.getElementById('fund-video-play');
  const status = doc.getElementById('fund-video-status');
  if (!preview || !player || !play || !status || preview.dataset.initialized) return;
  const id = preview.dataset.youtubeId;
  if (!/^[A-Za-z0-9_-]{11}$/.test(id ?? '')) return;
  let opened = false;

  function open(event) {
    if (opened) { event.preventDefault(); return; }
    const frame = doc.createElement('iframe');
    frame.setAttribute('src', `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`);
    frame.setAttribute('title', 'Toelichting op het Groen & Roozendaal fonds — Maas & Hof');
    frame.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture; fullscreen');
    frame.setAttribute('allowfullscreen', '');
    frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    frame.setAttribute('tabindex', '0');
    player.replaceChildren(frame);
    player.hidden = false;
    preview.hidden = true;
    opened = true;
    event.preventDefault();
    status.textContent = 'De YouTube-speler is geopend. Je kunt de video ook via de link op YouTube bekijken.';
    frame.focus();
  }

  play.addEventListener('click', open);
  play.addEventListener('keydown', event => { if (event.key === ' ') open(event); });
  play.setAttribute('role', 'button');
  play.setAttribute('aria-controls', 'fund-video-player');
  preview.dataset.initialized = 'true';
}

if (typeof document !== 'undefined') initializeFundVideo();
