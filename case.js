// ─── Theme toggle ─────────────────────────────────────
(function () {
  var STORAGE_KEY = 'gc-theme';
  var html = document.documentElement;

  function moonSVG() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  }
  function sunSVG() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';
  }

  function applyTheme(theme, btn) {
    html.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEY, theme);
    if (btn) btn.innerHTML = theme === 'dark' ? sunSVG() : moonSVG();
    if (btn) btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  }

  var saved = localStorage.getItem(STORAGE_KEY) || 'light';
  html.setAttribute('data-theme', saved);

  function injectToggle() {
    var actions = document.querySelector('.hero-actions');
    if (!actions) return;
    var btn = document.createElement('button');
    btn.className = 'theme-toggle';
    btn.innerHTML = saved === 'dark' ? sunSVG() : moonSVG();
    btn.setAttribute('aria-label', saved === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    btn.addEventListener('click', function () {
      var current = html.getAttribute('data-theme') || 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark', btn);
    });
    actions.insertBefore(btn, actions.firstChild);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectToggle);
  } else {
    injectToggle();
  }
})();

// ─── Case study carousel (scoped per group) ───────────

function restartAnimations(panel) {
  panel.querySelectorAll('.case-cycle-modal, .case-cycle-img').forEach(img => {
    img.style.animation = 'none';
    img.offsetHeight;
    img.style.animation = '';
  });
}

document.querySelectorAll('.case-carousel-group').forEach(group => {
  const subnav = group.querySelectorAll('.case-subnav-btn');
  const panels = group.querySelectorAll('.case-carousel-panel');

  function showPanel(view) {
    subnav.forEach(btn => btn.classList.toggle('active', btn.dataset.view === view));
    panels.forEach(panel => {
      const isActive = panel.dataset.view === view;
      panel.classList.toggle('active', isActive);
      if (isActive) {
        restartAnimations(panel);
        panel.querySelectorAll('video').forEach(v => v.play());
      } else {
        panel.querySelectorAll('video').forEach(v => { v.pause(); v.currentTime = 0; });
      }
    });
  }

  subnav.forEach(btn => {
    btn.addEventListener('click', () => showPanel(btn.dataset.view));
  });

  if (subnav.length) showPanel(subnav[0].dataset.view);
});

// ─── Research triptych: fade in once on scroll ───────

const triptych = document.querySelector('.dp-research-triptych');
if (triptych) {
  const ioT = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      triptych.classList.add('in-view');
      ioT.disconnect();
    }
  }, { threshold: 0.25 });
  ioT.observe(triptych);
}

// ─── Pillars diagram: animate on scroll (once) ───────

const pillars = document.querySelector('.dp-pillars-diagram');
if (pillars) {
  const ioP = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      pillars.classList.add('in-view');
      ioP.disconnect();
    }
  }, { threshold: 0.2 });
  ioP.observe(pillars);
}

// ─── Content pipeline diagram: animate on scroll ─────

const pipeline = document.querySelector('.disney-pipeline');
if (pipeline) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      pipeline.classList.toggle('in-view', entry.isIntersecting);
    });
  }, { threshold: 0.3 });
  io.observe(pipeline);
}

// ─── Lightbox ────────────────────────────────────────

const lightbox = document.createElement('div');
lightbox.className = 'lightbox-overlay';
lightbox.innerHTML = '<img class="lightbox-img" src="" alt="">';
document.body.appendChild(lightbox);

const lightboxImg = lightbox.querySelector('.lightbox-img');

function openLightbox(img) {
  lightboxImg.src = img.src;
  lightboxImg.alt = img.alt || '';
  lightbox.classList.add('active');
  lightbox.scrollTop = 0;
  lightbox.scrollLeft = 0;
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  lightbox.classList.remove('active');
  document.body.style.overflow = '';
}

let _lbDragging = false;
let _lbStartX = 0, _lbStartY = 0;
lightbox.addEventListener('mousedown', e => { _lbStartX = e.clientX; _lbStartY = e.clientY; _lbDragging = false; });
lightbox.addEventListener('mousemove', e => { if (Math.abs(e.clientX - _lbStartX) > 4 || Math.abs(e.clientY - _lbStartY) > 4) _lbDragging = true; });
lightbox.addEventListener('click', () => { if (!_lbDragging) closeLightbox(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });

document.querySelectorAll('.case-carousel-img, .case-phone-img').forEach(img => {
  const wrap = document.createElement('div');
  wrap.className = 'zoom-wrap';
  img.parentNode.insertBefore(wrap, img);
  wrap.appendChild(img);

  const btn = document.createElement('button');
  btn.className = 'zoom-btn';
  btn.setAttribute('aria-label', 'Enlarge image');
  btn.innerHTML = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="6.5" cy="6.5" r="4"/><line x1="9.5" y1="9.5" x2="14" y2="14"/></svg>';
  wrap.appendChild(btn);

  wrap.addEventListener('click', () => openLightbox(img));
});

// ─── Shadow loads after hero image ───────────────────

document.querySelectorAll('.case-hero-img-wrap').forEach(wrap => {
  const shadow = wrap.querySelector('.case-hero-shadow');
  if (!shadow) return;
  const media = wrap.querySelector('img, video');
  if (!media) return;
  if (media.tagName === 'IMG') {
    if (media.complete && media.naturalWidth) {
      shadow.classList.add('loaded');
    } else {
      media.addEventListener('load', () => shadow.classList.add('loaded'), { once: true });
    }
  } else {
    media.addEventListener('loadeddata', () => shadow.classList.add('loaded'), { once: true });
    if (media.readyState >= 2) shadow.classList.add('loaded');
  }
});

// ─── Chrome Extension dark/light toggle ──────────────

const chromeModebtns = document.querySelectorAll('.chrome-mode-btn');
const chromePanels = document.querySelectorAll('.chrome-mode-panel');

chromeModebtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.mode;
    chromeModebtns.forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
    chromePanels.forEach(p => p.classList.toggle('active', p.dataset.mode === mode));
  });
});

// ─── Universal scroll-parallax (nv-sec + nv-hero) ────
(function () {
  var els = Array.from(document.querySelectorAll('.nv-sec, .nv-hero'));
  if (!els.length) return;

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    els.forEach(function (el) { el.style.opacity = '1'; });
    return;
  }

  var items = els.map(function (el) {
    el.style.transition = 'none';
    el.style.willChange = 'transform, opacity';
    el.style.position   = 'relative';
    return { el: el };
  });

  var raf = null;
  var FADE_IN_VH   = 0.40;
  var FADE_OUT_OWN = 0.15;
  var MAX_TY       = 40;
  var TY_RATE      = 0.05;

  function update() {
    raf = null;
    var scrollY = window.scrollY;
    var vh      = window.innerHeight;

    var pos = items.map(function (item) {
      return {
        natTop: item.el.offsetTop - scrollY,
        natH:   item.el.offsetHeight
      };
    });

    items.forEach(function (item, i) {
      var natTop    = pos[i].natTop;
      var natH      = pos[i].natH;
      var natBottom = natTop + natH;
      var visiblePx = Math.max(0, Math.min(vh, natBottom) - Math.max(0, natTop));

      var opacity;
      if (natTop >= 0) {
        var refH       = Math.max(1, Math.min(natH, vh));
        var enterRatio = visiblePx / refH;
        opacity = Math.min(1, enterRatio / FADE_IN_VH);
      } else {
        var ownRatio = visiblePx / Math.max(1, natH);
        opacity = ownRatio > FADE_OUT_OWN ? 1 : ownRatio / FADE_OUT_OWN;
      }

      var rawTy = natTop <= 0 ? -natTop * TY_RATE : natTop * TY_RATE;
      var ty    = Math.min(MAX_TY, rawTy);
      var zi    = natTop <= 0 ? i : i + items.length;

      item.el.style.opacity   = opacity;
      item.el.style.transform = 'translateY(' + ty + 'px)';
      item.el.style.zIndex    = zi;
    });
  }

  window.addEventListener('scroll', function () {
    if (!raf) raf = requestAnimationFrame(update);
  }, { passive: true });

  window.addEventListener('resize', function () {
    if (!raf) raf = requestAnimationFrame(update);
  }, { passive: true });

  update();
}());
