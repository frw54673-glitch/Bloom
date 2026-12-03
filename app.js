'use strict';
const worlds = [
  { name: 'Roses', word: 'Roses.', flower: 'Rose', tag: 'Love in full bloom.', feeling: 'Love', quote: '“I choose you in every lifetime.”', occasion: 'Romance', c: ['#590D22', '#A4133C', '#FFB3C1'] },
  { name: 'Peonies', word: 'Peonies.', flower: 'Peony', tag: 'Softness in every petal.', feeling: 'Romance', quote: '“With you, even silence feels warm.”', occasion: 'Weddings', c: ['#864956', '#C98093', '#FFF0F5'] },
  { name: 'Sunflowers', word: 'Sunshine.', flower: 'Sunflower', tag: 'Send a little sunshine.', feeling: 'Happiness', quote: '“You are the light my heart turns toward.”', occasion: 'Birthdays', c: ['#79500D', '#C98B19', '#FFF1B8'] },
  { name: 'Lavender', word: 'Lavender.', flower: 'Lavender', tag: 'Beauty in the quiet.', feeling: 'Calm', quote: '“Peace begins wherever you hold my hand.”', occasion: 'Just because', c: ['#493267', '#9676BA', '#E8DDF5'] },
  { name: 'Lilies', word: 'Lilies.', flower: 'Lily', tag: 'Purity in every bloom.', feeling: 'Elegance', quote: '“Pure, timeless, and forever ours.”', occasion: 'Thank you', c: ['#52634B', '#879879', '#FFF9EE'] },
  { name: 'Tulips', word: 'Tulips.', flower: 'Tulip', tag: 'Every moment deserves flowers.', feeling: 'Affection', quote: '“A thousand small moments, all pointing to you.”', occasion: 'Celebrations', c: ['#A04440', '#D85C55', '#FFE5D5'] }
];

const $ = s => document.querySelector(s),
  $$ = s => [...document.querySelectorAll(s)],
  asset = (kind, i) => `assets/${kind}-${i}.webp`,
  pad = n => String(n).padStart(2, '0'),
  clamp = (n, min = 0, max = 1) => Math.max(min, Math.min(max, n)),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const hero = $('.hero'),
  bouquet = $('.hero-bouquet'),
  root = document.documentElement,
  canvas = $('#petals'),
  ctx = canvas.getContext('2d');

let active = 0,
  busy = false,
  direction = 1,
  storm = 0,
  particles = [],
  motes = [],
  bursts = [],
  heroVisible = true,
  width = 0,
  height = 0,
  lastFrame = 0,
  mouseX = 0,
  mouseY = 0,
  targetTiltX = 0,
  targetTiltY = 0,
  candleOn = false;

const preloads = worlds.map((_, i) => {
  const img = new Image();
  img.src = asset('bouquet', i);
  return img;
});

function resizeCanvas() {
  let r = canvas.getBoundingClientRect(),
    d = Math.min(devicePixelRatio || 1, 2);
  width = r.width;
  height = r.height;
  canvas.width = width * d;
  canvas.height = height * d;
  ctx.setTransform(d, 0, 0, d, 0, 0);
  particles = Array.from({ length: innerWidth < 600 ? 30 : 64 }, () => newParticle(true));
  motes = Array.from({ length: innerWidth < 600 ? 18 : 40 }, () => newMote(true));
}

function newParticle(anywhere = false) {
  let w = worlds[active];
  return {
    x: Math.random() * width,
    y: anywhere ? Math.random() * height : -24,
    s: 5 + Math.random() * 11,
    angle: Math.random() * 6.3,
    spin: (Math.random() - 0.5) * 0.048,
    speed: 0.42 + Math.random() * 1.25,
    drift: (Math.random() - 0.5) * 0.7,
    depth: 0.45 + Math.random() * 0.9,
    flip: Math.random() * 6.28,
    flipSpeed: 0.018 + Math.random() * 0.03,
    cLight: w.c[2],
    cDark: w.c[1]
  };
}

function newMote(anywhere = false) {
  return {
    x: Math.random() * width,
    y: anywhere ? Math.random() * height : height + 10,
    r: 1.2 + Math.random() * 2.8,
    vy: -(0.18 + Math.random() * 0.45),
    vx: (Math.random() - 0.5) * 0.3,
    phase: Math.random() * 6.28
  };
}

function spawnBurst(x, y, count = 14) {
  if (reduced) return;
  let w = worlds[active];
  for (let i = 0; i < count; i++) {
    let ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
    let spd = 1.6 + Math.random() * 3.8;
    bursts.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 1.2,
      s: 4 + Math.random() * 6,
      rot: Math.random() * 6.28,
      spin: (Math.random() - 0.5) * 0.14,
      life: 1,
      cLight: w.c[2],
      cDark: w.c[1]
    });
  }
  if (bursts.length > 140) bursts.splice(0, bursts.length - 140);
}

function drawPetal(p, alpha, scaleY = 1) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle !== undefined ? p.angle : p.rot);
  ctx.scale(p.depth || 1, (p.depth || 1) * scaleY);
  ctx.globalAlpha = alpha;
  let grad = ctx.createLinearGradient(-p.s, -p.s, p.s, p.s);
  grad.addColorStop(0, p.cLight);
  grad.addColorStop(0.65, p.cDark);
  grad.addColorStop(1, '#260812');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, -p.s);
  ctx.bezierCurveTo(p.s * 0.95, -p.s * 0.72, p.s * 0.85, p.s * 0.52, 0, p.s);
  ctx.bezierCurveTo(-p.s * 0.75, p.s * 0.45, -p.s * 0.65, -p.s * 0.72, 0, -p.s);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 0.6;
  ctx.stroke();
  ctx.restore();
}

function frame(t) {
  requestAnimationFrame(frame);
  if (!heroVisible || reduced || document.hidden) {
    lastFrame = t;
    return;
  }
  let dt = Math.min(2, (t - lastFrame) / 16.67 || 1);
  lastFrame = t;
  ctx.clearRect(0, 0, width, height);
  storm *= Math.pow(0.966, dt);

  mouseX += (targetTiltX - mouseX) * 0.07 * dt;
  mouseY += (targetTiltY - mouseY) * 0.07 * dt;
  hero.style.setProperty('--px', `${(mouseX * 18).toFixed(1)}px`);
  hero.style.setProperty('--py', `${(mouseY * 14).toFixed(1)}px`);

  // Warm golden bokeh motes (boosted in Candlelight mode)
  let glowBoost = candleOn ? 1.65 : 1;
  for (let m of motes) {
    m.x += (m.vx + Math.sin(t * 0.0008 + m.phase) * 0.25 + mouseX * 0.35) * dt;
    m.y += m.vy * dt;
    if (m.y < -15 || m.x < -20 || m.x > width + 20) Object.assign(m, newMote(false));
    let pulse = clamp((0.22 + 0.28 * (0.5 + 0.5 * Math.sin(t * 0.002 + m.phase))) * glowBoost, 0.1, 0.85);
    let r = m.r * (candleOn ? 4.4 : 3.2);
    let g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, r);
    g.addColorStop(0, candleOn ? `rgba(255, 224, 158, ${pulse})` : `rgba(255, 244, 214, ${pulse})`);
    g.addColorStop(1, 'rgba(255, 244, 214, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(m.x, m.y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let p of particles) {
    let dx = p.x - width * 0.5,
      dy = p.y - height * 0.42;
    let radius = Math.max(45, Math.hypot(dx, dy));
    p.x += (p.drift + Math.sin(t * 0.001 + p.angle) * 0.28 + mouseX * 0.5 + storm * (direction * 6 - (dy / radius) * 13)) * p.depth * dt;
    p.y += (p.speed + storm * (dx / radius) * 10) * p.depth * dt;
    p.angle += (p.spin + storm * 0.13) * dt;
    p.flip += p.flipSpeed * dt;
    if (p.y > height + 35 || p.y < -45 || p.x < -45 || p.x > width + 45) Object.assign(p, newParticle(false));
    let tilt = 0.48 + 0.52 * Math.abs(Math.cos(p.flip));
    drawPetal(p, clamp(0.32 + p.depth * 0.28 + 0.25 * storm, 0.2, 0.85), tilt);
  }

  // Interactive click/trail bursts
  for (let i = bursts.length - 1; i >= 0; i--) {
    let b = bursts[i];
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.vy += 0.06 * dt;
    b.vx *= Math.pow(0.985, dt);
    b.rot += b.spin * dt;
    b.life -= 0.017 * dt;
    if (b.life <= 0) {
      bursts.splice(i, 1);
      continue;
    }
    drawPetal(b, b.life * 0.9, 0.8);
  }
}

// World quick dots
const dotsWrap = $('#world-dots');
if (dotsWrap) {
  worlds.forEach((w, i) => {
    dotsWrap.insertAdjacentHTML(
      'beforeend',
      `<button class="world-dot ${i === 0 ? 'active' : ''}" data-world="${i}" aria-label="Show ${w.name}" title="${w.name}" style="--dot:${w.c[2]}"></button>`
    );
  });
  dotsWrap.addEventListener('click', e => {
    let btn = e.target.closest('[data-world]');
    if (!btn) return;
    let target = +btn.dataset.world;
    if (target !== active) showWorld(target, target > active ? 1 : -1);
  });
}

function showWorld(index, dir) {
  if (busy) return;
  busy = true;
  direction = dir || 1;
  let next = (index + 6) % 6;
  hero.style.setProperty('--travel', `${direction * -55}vw`);
  hero.classList.add('changing');
  bouquet.classList.remove('in');
  bouquet.classList.add('out');
  storm = 1;
  for (let p of particles) {
    p.y = Math.random() * height;
    p.x = Math.random() * width;
  }
  setTimeout(() => {
    active = next;
    let w = worlds[active];
    root.style.setProperty('--bg', w.c[0]);
    root.style.setProperty('--accent', w.c[1]);
    root.style.setProperty('--pale', w.c[2]);
    bouquet.src = asset('bouquet', active);
    bouquet.alt = `Photorealistic bouquet of ${w.flower.toLowerCase()}s`;
    $('#hero-title').textContent = w.name;
    $('#hero-tag').textContent = w.tag;
    $('#counter').textContent = pad(active + 1);
    $('.hero-caption .eyebrow').textContent = `${pad(active + 1)} / THE COLLECTION`;
    $$('.world-dot').forEach((d, idx) => d.classList.toggle('active', idx === active));
    hero.classList.remove('changing');
    bouquet.classList.remove('out');
    bouquet.classList.add('in');
    particles.forEach(p => {
      p.cLight = w.c[2];
      p.cDark = w.c[1];
    });
    setTimeout(() => {
      bouquet.classList.remove('in');
      busy = false;
    }, reduced ? 10 : 800);
  }, reduced ? 10 : 520);
}

let lastTrail = 0;
hero.addEventListener('pointermove', e => {
  if (reduced || e.pointerType === 'touch') return;
  let r = hero.getBoundingClientRect();
  targetTiltX = ((e.clientX - r.left) / r.width - 0.5) * 2;
  targetTiltY = ((e.clientY - r.top) / r.height - 0.5) * 2;
  let now = performance.now();
  if (now - lastTrail > 65) {
    lastTrail = now;
    let cr = canvas.getBoundingClientRect();
    spawnBurst(e.clientX - cr.left, e.clientY - cr.top, 1);
  }
});
hero.addEventListener('pointerleave', () => {
  targetTiltX = 0;
  targetTiltY = 0;
});

$('#prev').onclick = () => showWorld(active - 1, -1);
$('#next').onclick = () => showWorld(active + 1, 1);

let start = null;
hero.addEventListener('pointerdown', e => {
  if (e.target.closest('button,a,.love-player')) return;
  start = [e.clientX, e.clientY];
});
hero.addEventListener('pointerup', e => {
  if (!start) return;
  let dx = e.clientX - start[0],
    dy = e.clientY - start[1];
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
    showWorld(active + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  } else if (Math.hypot(dx, dy) < 10) {
    let cr = canvas.getBoundingClientRect();
    spawnBurst(e.clientX - cr.left, e.clientY - cr.top, 14);
  }
  start = null;
});
hero.addEventListener('pointercancel', () => (start = null));

// Candlelight mode toggle
const candleBtn = $('#candle-toggle');
if (candleBtn) {
  candleBtn.onclick = () => {
    candleOn = !candleOn;
    document.body.classList.toggle('candlelight', candleOn);
    candleBtn.setAttribute('aria-pressed', String(candleOn));
    candleBtn.textContent = candleOn ? '✦ Candlelight On' : '✦ Candlelight';
  };
}

document.addEventListener('keydown', e => {
  if (!heroVisible || e.target.matches('button,input,textarea')) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    let d = e.key === 'ArrowRight' ? 1 : -1;
    showWorld(active + d, d);
  }
});

new IntersectionObserver(entries => {
  heroVisible = entries[0].isIntersecting;
}, { threshold: 0.1 }).observe(hero);

resizeCanvas();
requestAnimationFrame(frame);

// Scroll-controlled botanical bloom
const bloomArt = $('#bloom-art');
let petalDefs = '',
  petalMarkup = '',
  petalData = [];
for (let layer = 0; layer < 5; layer++) {
  let count = 12 - layer * 2,
    L = 145 - layer * 25,
    W = 85 - layer * 12;
  for (let i = 0; i < count; i++) {
    let a = (i * 360) / count + layer * 21;
    let id = `petal-${layer}-${i}`;
    petalMarkup += `<g id="${id}"><path d="M0 8 C ${-W},${-L * 0.15} ${-W * 0.85},${-L * 0.82} ${-W * 0.35},${-L * 0.92} Q 0,${-L * 1.15} ${W * 0.35},${-L * 0.92} C ${W * 0.85},${-L * 0.82} ${W},${-L * 0.15} 0,8Z" fill="url(#petalGradient${layer})" stroke="#e7a1b1" stroke-opacity=".55" stroke-width=".7"/></g>`;
    petalData.push({ id, a, layer });
  }
  petalDefs += `<radialGradient id="petalGradient${layer}" cx="35%" cy="16%" r="90%"><stop stop-color="${['#ffbdcb', '#f7a1b7', '#ffb6c5', '#f9a1b7', '#ffd0d9'][layer]}"/><stop offset=".48" stop-color="#c94d70"/><stop offset="1" stop-color="#6f1938"/></radialGradient>`;
}

bloomArt.innerHTML = `
  <div class="bloom-aura" id="bloom-aura"></div>
  <svg id="bloom-svg" viewBox="0 0 400 420" xmlns="http://www.w3.org/2000/svg">
    <defs>${petalDefs}<radialGradient id="budGradient"><stop stop-color="#ef9eb0"/><stop offset="1" stop-color="#792b43"/></radialGradient></defs>
    <path d="M200 394Q174 308 200 205" stroke="#50684a" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M194 338Q102 327 102 272Q178 266 194 338M193 310Q263 245 307 277Q281 334 193 310" fill="#657c59"/>
    <g transform="translate(200 192)">${petalMarkup}<ellipse id="bud" cx="0" cy="0" rx="26" ry="52" fill="url(#budGradient)"/></g>
  </svg>
  <img id="bloom-photo" class="bloom-photo" src="assets/flower-0.webp" alt="Blooming crimson velvet rose" loading="lazy">
`;
petalData.forEach(p => (p.el = document.getElementById(p.id)));

function updateBloom(p) {
  for (let item of petalData) {
    let q = clamp((p - item.layer * 0.045) / (0.82 - item.layer * 0.045));
    let scale = 0.1 + q * 0.9;
    let offset = q * (5 - item.layer) * 2;
    let a = item.a;
    let rad = (a * Math.PI) / 180;
    item.el.setAttribute(
      'transform',
      `translate(${Math.sin(rad) * offset} ${-Math.cos(rad) * offset}) rotate(${a * q + item.layer * 12 * (1 - q)}) scale(${scale} ${0.3 + q * 0.7})`
    );
  }
  $('#bud').setAttribute('opacity', Math.max(0, 1 - p * 2.1));

  let photoReveal = clamp((p - 0.35) / 0.55);
  let photo = $('#bloom-photo');
  let svg = $('#bloom-svg');
  let aura = $('#bloom-aura');
  if (photo && svg && aura) {
    photo.style.opacity = photoReveal.toFixed(3);
    photo.style.transform = `scale(${(0.74 + photoReveal * 0.28).toFixed(3)}) rotate(${((1 - photoReveal) * -8).toFixed(2)}deg)`;
    svg.style.opacity = (1 - clamp((p - 0.55) / 0.38)).toFixed(3);
    aura.style.opacity = (0.25 + p * 0.75).toFixed(3);
    aura.style.transform = `translate(-50%, -50%) scale(${(0.6 + p * 0.55).toFixed(3)})`;
  }

  $('#bloom-progress').style.width = `${Math.round(p * 100)}%`;
  $('#bloom-percent').textContent = `${Math.round(p * 100)}% IN BLOOM`;
}

// Horizontal collection gallery
const track = $('#collection-track');
worlds.forEach((w, i) => {
  track.insertAdjacentHTML(
    'beforeend',
    `<article class="collection-slide" style="--c1:${w.c[0]};--c2:${w.c[1]};--c3:${w.c[2]}"><div class="gallery-top"><span>BLOOM / THE COLLECTION</span><span>${pad(i + 1)} / 06</span></div><div class="gallery-halo"></div><img src="${asset('bouquet', i)}" alt="${w.name} bouquet" loading="lazy"><div class="gallery-caption"><h3>${w.name}</h3><p>${w.tag}</p></div></article>`
  );
});

let galleryPos = 0,
  scrollPending = false;

function scrollUpdate() {
  let b = $('#bloom-scroll'),
    r = b.getBoundingClientRect();
  updateBloom(clamp(-r.top / Math.max(1, b.offsetHeight - innerHeight)));
  let h = $('#horizontal'),
    hr = h.getBoundingClientRect(),
    p = clamp(-hr.top / Math.max(1, h.offsetHeight - innerHeight));
  galleryPos = p * 5;
  track.style.transform = `translate3d(${-galleryPos * 100}vw,0,0)`;
  $('#gallery-index').textContent = `${pad(Math.round(galleryPos) + 1)} / 06`;
  scrollPending = false;
}

function queueScroll() {
  if (!scrollPending) {
    scrollPending = true;
    requestAnimationFrame(scrollUpdate);
  }
}

function gotoGallery(i) {
  let h = $('#horizontal');
  window.scrollTo({
    top: h.offsetTop + Math.max(0, h.offsetHeight - innerHeight) * clamp(i / 5),
    behavior: reduced ? 'instant' : 'smooth'
  });
}

$('#gallery-prev').onclick = () => gotoGallery(Math.round(galleryPos) - 1);
$('#gallery-next').onclick = () => gotoGallery(Math.round(galleryPos) + 1);
window.addEventListener('scroll', queueScroll, { passive: true });
window.addEventListener('resize', () => {
  resizeCanvas();
  queueScroll();
});
scrollUpdate();

// Bouquet builder: presets, love note, shareable couple link, and luxury keepsake PNG export
const options = $('#flower-options'),
  arranged = $('#arranged'),
  wrapping = $('#wrapping'),
  wrapBtn = $('#wrap-button'),
  saveBtn = $('#save-button'),
  shareBtn = $('#share-button'),
  giftInput = $('#gift-note'),
  giftTag = $('#gift-tag'),
  presetRow = $('#preset-row');

let stems = [],
  sequence = 0,
  wrapIndex = 0,
  wrapped = false;
const wraps = [
  ['#e9d8b7', '#a88b50'],
  ['#ebbac3', '#792b43'],
  ['#758669', '#f0dfb9']
];

const presets = [
  { label: 'First Date', stems: [1, 1, 0, 1, 5, 1, 0], wrap: 1 },
  { label: 'Deep Love', stems: [0, 0, 0, 0, 0, 0, 0, 0, 0], wrap: 1 },
  { label: 'Sunshine', stems: [2, 2, 5, 2, 2, 5, 2], wrap: 0 },
  { label: 'Pure Grace', stems: [4, 4, 3, 4, 3, 4, 1], wrap: 2 }
];

if (presetRow) {
  presets.forEach((pr, idx) => {
    presetRow.insertAdjacentHTML('beforeend', `<button class="preset-chip" data-preset="${idx}">${pr.label}</button>`);
  });
  presetRow.addEventListener('click', e => {
    let b = e.target.closest('[data-preset]');
    if (!b) return;
    let pr = presets[+b.dataset.preset];
    loadBouquetState(pr.stems, pr.wrap, false, giftInput ? giftInput.value : '');
    celebrateWrap();
  });
}

worlds.forEach((w, i) => {
  options.insertAdjacentHTML(
    'beforeend',
    `<div class="flower-option"><img src="${asset('flower', i)}" alt="" loading="lazy"><span>${w.flower}</span><button data-remove="${i}" aria-label="Remove ${w.flower}" disabled>−</button><button data-add="${i}" aria-label="Add ${w.flower}">+</button></div>`
  );
});

function stemLayout(i, n) {
  let spread = n <= 1 ? 0 : (i - (n - 1) / 2) * Math.min(16, 94 / Math.max(1, n - 1));
  return { x: spread * 0.66, y: Math.abs(spread) * 0.4 - ((i % 3) - 1) * 8, rot: spread * 0.78 };
}

function unWrap() {
  wrapped = false;
  wrapping.classList.remove('active');
  arranged.classList.remove('wrapped');
  wrapBtn.innerHTML = 'Wrap my bouquet <span>↗</span>';
}

function setWrapPalette(idx) {
  wrapIndex = clamp(idx, 0, wraps.length - 1);
  $$('.wrap-swatch').forEach((x, k) => {
    let sel = k === wrapIndex;
    x.classList.toggle('selected', sel);
    x.setAttribute('aria-pressed', sel ? 'true' : 'false');
  });
  root.style.setProperty('--paper', wraps[wrapIndex][0]);
  root.style.setProperty('--ribbon', wraps[wrapIndex][1]);
}

function updateGiftTag() {
  if (!giftTag) return;
  let note = giftInput && giftInput.value.trim();
  giftTag.innerHTML = note ? `with love<br><b>${note.replace(/[<>&"]/g, '')}</b>` : 'with love<br><b>bloom.</b>';
}
if (giftInput) giftInput.addEventListener('input', updateGiftTag);

function celebrateWrap() {
  if (reduced) return;
  const stage = $('.arrangement');
  if (!stage) return;
  for (let i = 0; i < 16; i++) {
    let sp = document.createElement('span');
    sp.className = 'wrap-sparkle';
    sp.textContent = i % 3 === 0 ? '♥' : '✿';
    sp.style.setProperty('--dx', `${(Math.random() - 0.5) * 260}px`);
    sp.style.setProperty('--dy', `${-90 - Math.random() * 190}px`);
    sp.style.setProperty('--rot', `${(Math.random() - 0.5) * 160}deg`);
    sp.style.setProperty('--delay', `${(Math.random() * 0.2).toFixed(2)}s`);
    stage.appendChild(sp);
    setTimeout(() => sp.remove(), 1400);
  }
}

function syncBuilder() {
  const n = stems.length;
  $('#empty-state').style.opacity = n ? 0 : 1;
  $('#stem-count').textContent = `${n} / 12 stems`;
  wrapBtn.disabled = !n;
  saveBtn.disabled = !n;
  if (shareBtn) shareBtn.disabled = !n;
  $$('[data-add]').forEach(b => (b.disabled = n >= 12));
  $$('[data-remove]').forEach(b => (b.disabled = !stems.some(s => s.kind === +b.dataset.remove)));
  $('#arrangement-message').textContent = n ? (wrapped ? 'Wrapped with love.' : 'Every stem tells a story.') : 'A blank canvas for your feelings.';
  stems.forEach((s, i) => {
    let el = s.el,
      l = stemLayout(i, n);
    el.style.setProperty('--x', `${l.x}px`);
    el.style.setProperty('--y', `${l.y}px`);
    el.style.setProperty('--rot', `${l.rot}deg`);
    el.style.zIndex = String(Math.abs(i - Math.floor(n / 2)) === 0 ? 20 : 10 + i);
  });
}

function addStem(i, skipUnwrap = false) {
  if (stems.length >= 12) return;
  if (!skipUnwrap) unWrap();
  let el = new Image();
  el.src = asset('flower', i);
  el.alt = worlds[i].flower;
  el.dataset.id = String(++sequence);
  arranged.appendChild(el);
  stems.push({ kind: i, el });
  if (!skipUnwrap) syncBuilder();
}

function removeStem(i) {
  let j = stems.map(s => s.kind).lastIndexOf(i);
  if (j < 0) return;
  unWrap();
  stems[j].el.remove();
  stems.splice(j, 1);
  syncBuilder();
}

function loadBouquetState(stemList, wIdx = 0, isWrapped = false, noteText = '') {
  unWrap();
  stems = [];
  arranged.replaceChildren();
  stemList.slice(0, 12).forEach(kind => {
    if (kind >= 0 && kind < worlds.length) addStem(kind, true);
  });
  setWrapPalette(wIdx);
  if (giftInput) giftInput.value = noteText || '';
  updateGiftTag();
  if (isWrapped && stems.length) {
    wrapped = true;
    wrapping.classList.add('active');
    arranged.classList.add('wrapped');
    wrapBtn.innerHTML = 'Unwrap bouquet <span>↗</span>';
  }
  syncBuilder();
}

options.addEventListener('click', e => {
  let b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.add !== undefined) addStem(+b.dataset.add);
  else if (b.dataset.remove !== undefined) removeStem(+b.dataset.remove);
});

$('#reset').onclick = () => {
  unWrap();
  stems = [];
  arranged.replaceChildren();
  syncBuilder();
};

$('#wrap-options').addEventListener('click', e => {
  let b = e.target.closest('[data-wrap]');
  if (!b) return;
  setWrapPalette(+b.dataset.wrap);
});

wrapBtn.onclick = () => {
  if (!stems.length) return;
  if (wrapped) {
    unWrap();
  } else {
    wrapped = true;
    updateGiftTag();
    wrapping.classList.add('active');
    arranged.classList.add('wrapped');
    wrapBtn.innerHTML = 'Unwrap bouquet <span>↗</span>';
    celebrateWrap();
  }
  syncBuilder();
};

if (shareBtn) {
  shareBtn.onclick = async () => {
    if (!stems.length) return;
    let params = new URLSearchParams();
    params.set('b', stems.map(s => s.kind).join(','));
    params.set('w', String(wrapIndex));
    params.set('wr', wrapped ? '1' : '0');
    let note = giftInput && giftInput.value.trim();
    if (note) params.set('n', note);
    let url = `${location.origin}${location.pathname}?${params.toString()}#atelier`;
    try {
      await navigator.clipboard.writeText(url);
      $('#arrangement-message').textContent = 'Love link copied! Send it to your partner ♥';
    } catch (_) {
      history.replaceState(null, '', `?${params.toString()}#atelier`);
      $('#arrangement-message').textContent = 'Love link ready in address bar — share URL ♥';
    }
    celebrateWrap();
  };
}

// Check if opened via a partner's shared bouquet link
(function checkSharedBouquet() {
  let sp = new URLSearchParams(location.search);
  let bParam = sp.get('b');
  if (!bParam) return;
  let parsed = bParam
    .split(',')
    .map(n => parseInt(n, 10))
    .filter(n => !Number.isNaN(n) && n >= 0 && n < worlds.length);
  if (!parsed.length) return;
  let wIdx = parseInt(sp.get('w') || '0', 10) || 0;
  let isWrapped = sp.get('wr') !== '0';
  let note = (sp.get('n') || '').slice(0, 26);
  loadBouquetState(parsed, wIdx, isWrapped, note);

  let modal = $('#love-modal');
  let modalNote = $('#love-modal-note');
  let modalOpen = $('#love-modal-open');
  if (modal && modalOpen) {
    if (modalNote) modalNote.textContent = note ? `“${note}” ♥` : 'Picked with love just for you ♥';
    modal.hidden = false;
    modalOpen.onclick = () => {
      modal.hidden = true;
      $('#atelier').scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' });
      celebrateWrap();
      if (typeof window.bloomStartMusic === 'function') window.bloomStartMusic();
    };
  }
})();

// Export luxury botanical keepsake card PNG (1080x1350)
saveBtn.onclick = async () => {
  if (!stems.length) return;
  saveBtn.disabled = true;
  try {
    let c = document.createElement('canvas');
    c.width = 1080;
    c.height = 1350;
    let g = c.getContext('2d');
    let grad = g.createRadialGradient(540, 520, 120, 540, 560, 920);
    grad.addColorStop(0, '#fffaf4');
    grad.addColorStop(1, '#e6c6c4');
    g.fillStyle = grad;
    g.fillRect(0, 0, 1080, 1350);

    // Double gold hairline keepsake border
    g.strokeStyle = 'rgba(168, 139, 80, 0.45)';
    g.lineWidth = 2;
    g.strokeRect(36, 36, 1008, 1278);
    g.strokeStyle = 'rgba(121, 89, 87, 0.2)';
    g.lineWidth = 1;
    g.strokeRect(48, 48, 984, 1254);

    g.fillStyle = '#795957';
    g.font = '46px Georgia';
    g.textAlign = 'center';
    g.fillText('bloom.', 540, 114);

    g.fillStyle = 'rgba(121, 89, 87, 0.65)';
    g.font = 'bold 14px sans-serif';
    g.fillText('THE ART OF FLOWERS', 540, 146);

    for (let i = 0; i < stems.length; i++) {
      let s = stems[i];
      await s.el.decode();
      let l = stemLayout(i, stems.length);
      g.save();
      g.shadowColor = 'rgba(60, 20, 24, 0.24)';
      g.shadowBlur = 22;
      g.shadowOffsetX = 8;
      g.shadowOffsetY = 12;
      g.translate(540 + l.x * 2.4, 990 + l.y * 2.4 - (wrapped ? 28 : 0));
      g.rotate((l.rot * Math.PI) / 180);
      g.drawImage(s.el, -168, -720, 336, 744);
      g.restore();
    }

    if (wrapped) {
      let [paper, ribbon] = wraps[wrapIndex];
      g.fillStyle = paper;
      g.beginPath();
      g.moveTo(240, 740);
      g.lineTo(840, 704);
      g.lineTo(612, 1040);
      g.lineTo(468, 1040);
      g.closePath();
      g.fill();
      g.fillStyle = ribbon;
      g.beginPath();
      g.ellipse(482, 942, 76, 30, 0.35, 0, Math.PI * 2);
      g.ellipse(598, 942, 76, 30, -0.35, 0, Math.PI * 2);
      g.fill();
      g.fillRect(522, 932, 36, 36);
    }

    // Flower breakdown line
    const plurals = { Rose: 'Roses', Peony: 'Peonies', Sunflower: 'Sunflowers', Lavender: 'Lavender', Lily: 'Lilies', Tulip: 'Tulips' };
    let counts = {};
    stems.forEach(s => {
      let fn = worlds[s.kind].flower;
      counts[fn] = (counts[fn] || 0) + 1;
    });
    let summary = Object.entries(counts)
      .map(([k, v]) => `${v} ${v > 1 ? plurals[k] || k + 's' : k}`)
      .join(' · ');

    let note = giftInput && giftInput.value.trim();
    g.fillStyle = '#592034';
    g.font = 'italic 44px Georgia';
    g.fillText(note || (wrapped ? 'Wrapped with love.' : 'Made with love.'), 540, 1188);

    g.fillStyle = 'rgba(121, 89, 87, 0.72)';
    g.font = '15px sans-serif';
    g.fillText(summary.toUpperCase(), 540, 1236);

    let a = document.createElement('a');
    a.download = 'my-bloom-bouquet.png';
    a.href = c.toDataURL('image/png');
    a.click();
  } catch (e) {
    $('#arrangement-message').textContent = 'Could not export. Try again.';
    console.error(e);
  } finally {
    saveBtn.disabled = false;
  }
};
syncBuilder();

// Editorial campaign content with interactive poetic quotes on Meaning Cards
worlds.forEach((w, i) => {
  $('#meaning-grid').insertAdjacentHTML(
    'beforeend',
    `<article class="meaning-card reveal" style="--delay:${i * 70}ms" tabindex="0" role="button" aria-expanded="false"><img src="${asset('flower', i)}" alt="${w.flower}" loading="lazy"><h3>${w.flower}</h3><p>${w.feeling}</p><span class="meaning-quote">${w.quote}</span></article>`
  );
  $('#occasion-grid').insertAdjacentHTML(
    'beforeend',
    `<article class="occasion-card reveal" style="--c1:${w.c[0]};--c2:${w.c[1]};--delay:${i * 80}ms"><img src="${asset('bouquet', i)}" alt="" loading="lazy"><small>0${i + 1} / FOR THE FEELING</small><h3>${w.occasion}</h3></article>`
  );
  let positions = [[-10, -20, -30], [17, -32, -10], [52, -28, 18], [79, -7, 30], [-7, 57, -28], [70, 55, 28]],
    [x, y, r] = positions[i];
  $('#finale-art').insertAdjacentHTML(
    'beforeend',
    `<img src="${asset('bouquet', i)}" alt="" style="--left:${x}%;--top:${y}%;--rot:${r}deg" loading="lazy">`
  );
});

$('#meaning-grid').addEventListener('click', e => {
  let card = e.target.closest('.meaning-card');
  if (!card) return;
  let open = card.classList.toggle('expanded');
  card.setAttribute('aria-expanded', String(open));
});
$('#meaning-grid').addEventListener('keydown', e => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  let card = e.target.closest('.meaning-card');
  if (!card) return;
  e.preventDefault();
  let open = card.classList.toggle('expanded');
  card.setAttribute('aria-expanded', String(open));
});

for (let i = 0; i < (innerWidth < 600 ? 18 : 36); i++) {
  let p = document.createElement('i');
  p.style.setProperty('--x', `${Math.random() * 100}%`);
  p.style.setProperty('--duration', `${7 + Math.random() * 10}s`);
  p.style.setProperty('--delay', `${-Math.random() * 15}s`);
  $('.finale-petals').append(p);
}

new IntersectionObserver(e => ($('.finale-petals').style.visibility = e[0].isIntersecting ? 'visible' : 'hidden')).observe($('#finale'));

// Smooth scroll reveal observer
$$('.manifesto-inner, .story-text, .section-head, .atelier-head').forEach(el => el.classList.add('reveal'));
const revealObs = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObs.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);
$$('.reveal').forEach(el => revealObs.observe(el));
