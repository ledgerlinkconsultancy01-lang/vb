// Navbar scroll state
const navbar = document.getElementById('navbar');
if (navbar) {
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  }, {passive:true});
}

// Reveal on scroll
const revealEls = document.querySelectorAll('.reveal, .reveal-scale');
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  });
}, {threshold:0.15, rootMargin:'0px 0px -60px 0px'});
revealEls.forEach(el => io.observe(el));

// Parallax on hero (home page only)
const bottle = document.getElementById('parallaxBottle');
const blob1 = document.getElementById('parallaxBlob1');
const blob2 = document.getElementById('parallaxBlob2');
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  if (y < window.innerHeight) {
    if(bottle) bottle.style.transform = `translateY(${y*0.18}px)`;
    if(blob1) blob1.style.transform = `translateY(${y*0.12}px)`;
    if(blob2) blob2.style.transform = `translateY(${-y*0.1}px)`;
  }
}, {passive:true});

// Contact form (no backend — demo confirmation only)
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', function(e){
    e.preventDefault();
    const btn = this.querySelector('.form-submit');
    const original = btn.textContent;
    btn.textContent = 'Enquiry Sent ✓';
    btn.style.opacity = '0.8';
    setTimeout(() => { btn.textContent = original; btn.style.opacity = '1'; this.reset(); }, 2400);
  });
}

// Cursor-following ambient glow
const glow = document.getElementById('cursorGlow');
if (glow) {
  let gx = window.innerWidth/2, gy = window.innerHeight/2, tx = gx, ty = gy;
  window.addEventListener('mousemove', e => { tx = e.clientX; ty = e.clientY; });
  function animGlow(){
    gx += (tx-gx)*0.08; gy += (ty-gy)*0.08;
    glow.style.transform = `translate(${gx}px, ${gy}px) translate(-50%,-50%)`;
    requestAnimationFrame(animGlow);
  }
  animGlow();
}

// Scroll-spy active pill in nav (only for in-page anchors on the current page)
const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');
if (navAnchors.length) {
  const spySections = Array.from(navAnchors)
    .map(a => document.getElementById(a.getAttribute('href').slice(1)))
    .filter(Boolean);
  function updateSpy(){
    const probe = window.scrollY + window.innerHeight * 0.35;
    let current = spySections[0];
    spySections.forEach(sec => {
      if (sec.offsetTop <= probe) current = sec;
    });
    if (current) {
      navAnchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#'+current.id));
    }
  }
  window.addEventListener('scroll', updateSpy, {passive:true});
  updateSpy();
}

// 3D tilt on cards
function attachTilt(el, strength=8){
  el.addEventListener('mousemove', e => {
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left)/r.width - 0.5;
    const py = (e.clientY - r.top)/r.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${(-py*strength).toFixed(2)}deg) rotateY(${(px*strength).toFixed(2)}deg) translateY(-6px)`;
  });
  el.addEventListener('mouseleave', () => { el.style.transform = ''; });
}
document.querySelectorAll('.p-card').forEach(c => attachTilt(c, 7));
document.querySelectorAll('.about-visual').forEach(c => attachTilt(c, 4));

// =========================================================
// SCROLL IMAGE SEQUENCE — mobile / portrait only
// Images live in /scrollmobile/ next to this site's HTML files.
// Naming: gsap00.jpg, gsap01.jpg ... gsap83.jpg  (84 frames total)
// Adjust FRAME_PREFIX / FRAME_START / FRAME_COUNT / FRAME_EXT below
// if your actual filenames differ.
(function () {
  const canvas = document.getElementById('scrollCanvas');
  const section = document.getElementById('scrollSequence');
  if (!canvas || !section) return; // only present on the home page

  const FRAME_FOLDER = 'scrollmobile';
  const FRAME_PREFIX = 'gsap';
  const FRAME_START = 0;     // gsap00
  const FRAME_COUNT = 84;    // 84 total images -> gsap00 ... gsap83
  const FRAME_DIGITS = 2;    // zero-padding width, e.g. 00, 01 ... 83
  const FRAME_EXT = 'jpg';

  const mql = window.matchMedia('(max-width:760px) and (orientation:portrait)');
  const ctx = canvas.getContext('2d');

  let images = [];
  let loaded = false;
  let loading = false;
  let currentFrame = -1;
  let scrollHandlerAttached = false;
  let ticking = false;

  function frameUrl(i) {
    const num = String(FRAME_START + i).padStart(FRAME_DIGITS, '0');
    return `${FRAME_FOLDER}/${FRAME_PREFIX}${num}.${FRAME_EXT}`;
  }

  function preloadImages() {
    if (loading || loaded) return;
    loading = true;
    let loadedCount = 0;
    images = new Array(FRAME_COUNT);
    for (let i = 0; i < FRAME_COUNT; i++) {
      const img = new Image();
      img.src = frameUrl(i);
      img.onload = img.onerror = () => {
        loadedCount++;
        if (loadedCount === FRAME_COUNT) {
          loaded = true;
          loading = false;
          resizeCanvas();
          drawFrame(0);
        }
      };
      images[i] = img;
    }
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    currentFrame = -1; // force redraw at new size
  }

  function drawCover(img, cw, ch) {
    if (!img || !img.naturalWidth) return;
    const ir = img.naturalWidth / img.naturalHeight;
    const cr = cw / ch;
    let sx, sy, sw, sh;
    if (ir > cr) {
      sh = img.naturalHeight;
      sw = sh * cr;
      sx = (img.naturalWidth - sw) / 2;
      sy = 0;
    } else {
      sw = img.naturalWidth;
      sh = sw / cr;
      sx = 0;
      sy = (img.naturalHeight - sh) / 2;
    }
    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);
  }

  function drawFrame(index) {
    if (index === currentFrame) return;
    const img = images[index];
    if (!img || !img.complete) return;
    const rect = canvas.getBoundingClientRect();
    drawCover(img, rect.width, rect.height);
    currentFrame = index;
  }

  function updateFrameFromScroll() {
    ticking = false;
    if (!loaded) return;
    const rect = section.getBoundingClientRect();
    const scrollableDistance = section.offsetHeight - window.innerHeight;
    if (scrollableDistance <= 0) return;
    const scrolled = -rect.top;
    const progress = Math.min(Math.max(scrolled / scrollableDistance, 0), 1);
    const frameIndex = Math.round(progress * (FRAME_COUNT - 1));
    drawFrame(frameIndex);
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateFrameFromScroll);
    }
  }

  function attachScrollHandler() {
    if (scrollHandlerAttached) return;
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', resizeCanvas, { passive: true });
    scrollHandlerAttached = true;
  }

  function detachScrollHandler() {
    if (!scrollHandlerAttached) return;
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', resizeCanvas);
    scrollHandlerAttached = false;
  }

  function enable() {
    preloadImages();
    resizeCanvas();
    attachScrollHandler();
    updateFrameFromScroll();
  }

  function disable() {
    detachScrollHandler();
  }

  function handleMqlChange(e) {
    if (e.matches) {
      enable();
    } else {
      disable();
    }
  }

  if (mql.matches) enable();
  if (mql.addEventListener) {
    mql.addEventListener('change', handleMqlChange);
  } else if (mql.addListener) {
    mql.addListener(handleMqlChange); // Safari < 14 fallback
  }
})();

// =========================================================
// MOBILE MENU (hamburger + slide-in panel)
// =========================================================
(function () {
  const navToggle = document.getElementById('navToggle');
  const panel = document.getElementById('mobileMenuPanel');
  const overlay = document.getElementById('mobileMenuOverlay');
  if (!navToggle || !panel || !overlay) return;

  function openMenu() {
    navToggle.classList.add('open');
    navToggle.setAttribute('aria-expanded', 'true');
    panel.classList.add('open');
    panel.setAttribute('aria-hidden', 'false');
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeMenu() {
    navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    panel.classList.remove('open');
    panel.setAttribute('aria-hidden', 'true');
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  navToggle.addEventListener('click', () => {
    panel.classList.contains('open') ? closeMenu() : openMenu();
  });
  overlay.addEventListener('click', closeMenu);
  panel.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  window.addEventListener('resize', () => {
    if (window.innerWidth > 980) closeMenu();
  }, { passive: true });
})();
