(function () {
  const doc = document;

  // Mark ready for smooth page transitions
  window.addEventListener('load', () => {
    document.documentElement.classList.add('is-ready');
    const intro = document.getElementById('intro');
    if (intro) {
      // small delay to ensure assets settle for a smooth reveal
      setTimeout(() => {
        intro.style.opacity = '0';
        intro.style.visibility = 'hidden';
        document.body.classList.remove('no-scroll');
        document.body.classList.remove('preload');
      }, 400);
    } else {
      document.body.classList.remove('preload');
    }
  });

  // Mobile nav toggle
  const navToggle = doc.querySelector('.nav-toggle');
  const mobileMenu = doc.getElementById('mobile-menu');
  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isOpen));
      mobileMenu.hidden = isOpen;
    });
  }

  // FAQ accordion
  doc.querySelectorAll('.faq-q').forEach((button) => {
    button.addEventListener('click', () => {
      const expanded = button.getAttribute('aria-expanded') === 'true';
      const answer = doc.getElementById(button.getAttribute('aria-controls'));
      button.setAttribute('aria-expanded', String(!expanded));
      if (answer) answer.hidden = expanded;
    });
  });

  // Intersection Observer for reveal-on-scroll
  const revealEls = doc.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // Year in footer
  const yearEl = doc.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Smooth scroll for [data-cta]
  doc.querySelectorAll('[data-cta]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        const target = doc.querySelector(href);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // Smooth scroll for navbar links
  doc.querySelectorAll('.primary-nav a, .mobile-menu a').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href') || '';
      if (href.startsWith('#')) {
        e.preventDefault();
        const el = doc.querySelector(href);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // Close mobile menu after click
        if (mobileMenu && !mobileMenu.hidden) {
          mobileMenu.hidden = true;
          navToggle?.setAttribute('aria-expanded', 'false');
        }
      }
    });
  });

  // Scroll-spy to highlight active section
  const navLinks = Array.from(doc.querySelectorAll('.primary-nav a'));
  const mobileLinks = Array.from(doc.querySelectorAll('.mobile-menu a'));
  const sectionIds = navLinks.map((a) => a.getAttribute('href')).filter((h) => h && h.startsWith('#'));
  const sections = sectionIds.map((id) => doc.querySelector(id)).filter(Boolean);
  const setActiveLink = (id) => {
    [...navLinks, ...mobileLinks].forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === id));
  };
  if (sections.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActiveLink(`#${entry.target.id}`);
      });
    }, { rootMargin: '-30% 0px -60% 0px', threshold: 0.01 });
    sections.forEach((s) => spy.observe(s));
  }

  // A/B test-ready CTA variant selection (client-side, non-persistent)
  const abCta = doc.querySelector('.ab-cta');
  if (abCta) {
    try {
      const storageKey = 'abHeroCtaV1';
      let variant = sessionStorage.getItem(storageKey);
      if (variant !== 'a' && variant !== 'b') {
        variant = Math.random() < 0.5 ? 'a' : 'b';
        sessionStorage.setItem(storageKey, variant);
      }
      const label = abCta.getAttribute(`data-${variant}`);
      if (label) abCta.textContent = label;
      abCta.setAttribute('data-variant', variant.toUpperCase());
    } catch (_) {}
  }

  // Optional urgency countdown (hidden by default). To enable, set a deadline.
  const urgencyWrap = doc.getElementById('hero-urgency');
  const countdownEl = urgencyWrap ? urgencyWrap.querySelector('[data-countdown]') : null;
  if (urgencyWrap && countdownEl && urgencyWrap.getAttribute('data-enable') === 'true') {
    let deadlineMs = Date.now() + 6 * 60 * 60 * 1000;
    const deadlineAttr = urgencyWrap.getAttribute('data-deadline');
    if (deadlineAttr) {
      const parsed = Date.parse(deadlineAttr);
      if (!Number.isNaN(parsed)) deadlineMs = parsed;
      else if (!Number.isNaN(Number(deadlineAttr))) deadlineMs = Number(deadlineAttr);
    }
    urgencyWrap.hidden = false;
    const tick = () => {
      const remaining = Math.max(0, deadlineMs - Date.now());
      const hrs = String(Math.floor(remaining / 3_600_000)).padStart(2, '0');
      const mins = String(Math.floor((remaining % 3_600_000) / 60_000)).padStart(2, '0');
      const secs = String(Math.floor((remaining % 60_000) / 1000)).padStart(2, '0');
      countdownEl.textContent = `${hrs}:${mins}:${secs}`;
      if (remaining > 0) requestAnimationFrame(() => setTimeout(tick, 250));
    };
    tick();
  }

  // Subtle parallax for media frame
  const parallaxEl = doc.querySelector('.parallax');
  if (parallaxEl) {
    const depth = Number(parallaxEl.getAttribute('data-parallax-depth') || 10);
    const onScroll = () => {
      const rect = parallaxEl.getBoundingClientRect();
      const viewportH = window.innerHeight || doc.documentElement.clientHeight;
      const progress = Math.min(1, Math.max(0, (viewportH - rect.top) / (viewportH + rect.height)));
      const translate = (progress - 0.5) * depth; // center around 0
      parallaxEl.style.transform = `translateY(${translate}px)`;
    };
    onScroll();
    document.addEventListener('scroll', onScroll, { passive: true });
  }

  // Showcase interactivity
  const grid = doc.getElementById('product-grid');
  const search = doc.getElementById('search');
  const category = doc.getElementById('category');
  const sort = doc.getElementById('sort');
  const compareDrawer = doc.getElementById('compare-drawer');
  const compareList = doc.getElementById('compare-list');
  const clearCompare = doc.getElementById('clear-compare');
  const openCompare = doc.getElementById('open-compare');
  const compareModal = doc.getElementById('compare-modal');
  const compareTable = doc.getElementById('compare-table');
  const quickview = doc.getElementById('quickview');
  const qvClose = quickview ? quickview.querySelector('.modal-close') : null;
  const qvImage = doc.getElementById('qv-image');
  const qvTitle = doc.getElementById('qv-title');
  const qvRating = doc.getElementById('qv-rating');
  const qvPrice = doc.getElementById('qv-price');
  const qvAdd = doc.getElementById('qv-add');
  const qvLearn = doc.getElementById('qv-learn');

  const getCards = () => Array.from(grid?.querySelectorAll('.product-card') || []);

  const applyFilters = () => {
    if (!grid) return;
    grid.classList.add('is-loading');
    const term = (search?.value || '').trim().toLowerCase();
    const cat = category?.value || 'all';
    const cards = getCards();
    cards.forEach((card) => {
      const title = String(card.getAttribute('data-title') || '').toLowerCase();
      const inCat = cat === 'all' || card.getAttribute('data-category') === cat;
      const matches = title.includes(term);
      card.style.display = inCat && matches ? '' : 'none';
    });
    if (sort) {
      const sorted = cards
        .filter((c) => c.style.display !== 'none')
        .sort((a, b) => {
          const va = Number(a.getAttribute('data-price'));
          const vb = Number(b.getAttribute('data-price'));
          const ra = Number(a.getAttribute('data-rating'));
          const rb = Number(b.getAttribute('data-rating'));
          switch (sort.value) {
            case 'price-asc': return va - vb;
            case 'price-desc': return vb - va;
            case 'rating-desc': return rb - ra;
            default: return 0; // popularity: keep order
          }
        });
      sorted.forEach((card) => grid.appendChild(card));
    }
    setTimeout(() => grid.classList.remove('is-loading'), 250);
  };

  search?.addEventListener('input', applyFilters);
  category?.addEventListener('change', applyFilters);
  sort?.addEventListener('change', applyFilters);

  // Wishlist toggle
  doc.addEventListener('click', (e) => {
    const btn = e.target.closest?.('.wishlist');
    if (!btn) return;
    const pressed = btn.getAttribute('aria-pressed') === 'true';
    btn.setAttribute('aria-pressed', String(!pressed));
  });

  // Compare drawer logic
  const updateCompareDrawer = () => {
    const selected = getCards().filter((c) => c.querySelector('.compare-toggle')?.checked);
    if (!compareDrawer || !compareList) return;
    if (selected.length === 0) { compareDrawer.hidden = true; return; }
    compareDrawer.hidden = false;
    compareList.innerHTML = '';
    selected.forEach((c) => {
      const id = c.getAttribute('data-id');
      const title = c.getAttribute('data-title');
      const chip = doc.createElement('div');
      chip.className = 'drawer-chip';
      chip.innerHTML = `<span>${title}</span><button class="btn btn-ghost" data-remove-compare="${id}">×</button>`;
      compareList.appendChild(chip);
    });
  };

  doc.addEventListener('change', (e) => {
    const toggle = e.target.closest?.('.compare-toggle');
    if (!toggle) return;
    updateCompareDrawer();
  });

  compareList?.addEventListener('click', (e) => {
    const btn = e.target.closest?.('[data-remove-compare]');
    if (!btn) return;
    const id = btn.getAttribute('data-remove-compare');
    const card = grid?.querySelector(`.product-card[data-id="${id}"]`);
    const input = card?.querySelector('.compare-toggle');
    if (input) { input.checked = false; updateCompareDrawer(); }
  });

  clearCompare?.addEventListener('click', () => {
    getCards().forEach((c) => { const i = c.querySelector('.compare-toggle'); if (i) i.checked = false; });
    updateCompareDrawer();
  });

  const openModal = (modal) => { if (!modal) return; modal.hidden = false; };
  const closeModal = (modal) => { if (!modal) return; modal.hidden = true; };

  openCompare?.addEventListener('click', () => {
    if (!compareTable) return;
    compareTable.innerHTML = '';
    const selected = getCards().filter((c) => c.querySelector('.compare-toggle')?.checked);
    selected.forEach((c) => {
      const col = doc.createElement('div');
      col.className = 'compare-col';
      const title = c.getAttribute('data-title');
      const price = c.getAttribute('data-price');
      const rating = c.getAttribute('data-rating');
      const img = c.querySelector('img')?.getAttribute('src') || '';
      col.innerHTML = `<img src="${img}" alt="" style="width:100%;border-radius:10px;margin-bottom:8px;border:1px solid var(--border)"><div style="font-weight:700">${title}</div><div style="opacity:.8">$${price}</div><div>Rating ${rating}</div>`;
      compareTable.appendChild(col);
    });
    openModal(compareModal);
  });

  // Quick view
  doc.addEventListener('click', (e) => {
    const btn = e.target.closest?.('.quick-view');
    if (!btn) return;
    const id = btn.getAttribute('data-id');
    const card = grid?.querySelector(`.product-card[data-id="${id}"]`);
    if (!card) return;
    const title = card.getAttribute('data-title') || '';
    const price = card.getAttribute('data-price') || '';
    const rating = card.getAttribute('data-rating') || '';
    const img = card.querySelector('img')?.getAttribute('src') || '';
    if (qvImage) qvImage.src = img;
    if (qvTitle) qvTitle.textContent = title;
    if (qvPrice) qvPrice.textContent = `$${price}`;
    if (qvRating) qvRating.textContent = rating;
    openModal(quickview);
  });

  qvClose?.addEventListener('click', () => closeModal(quickview));
  compareModal?.querySelector('.modal-close')?.addEventListener('click', () => closeModal(compareModal));
  doc.addEventListener('click', (e) => {
    if (e.target.classList?.contains('modal-backdrop')) {
      closeModal(e.target.closest('.modal'));
    }
  });

  // Add to cart simulation + micro-interaction
  doc.addEventListener('click', (e) => {
    const btn = e.target.closest?.('.add-to-cart');
    if (!btn) return;
    btn.disabled = true;
    const original = btn.textContent;
    btn.textContent = 'Adding…';
    setTimeout(() => { btn.textContent = 'Added ✓'; btn.disabled = false; setTimeout(() => btn.textContent = original, 1200); }, 800);
  });

  // Initialize filters once DOM is ready
  applyFilters();

  // Social Proof: testimonial carousel
  const carousel = document.querySelector('.testimonial-carousel');
  if (carousel) {
    const track = carousel.querySelector('.carousel-track');
    const slides = Array.from(carousel.querySelectorAll('.t-slide'));
    const dots = Array.from(carousel.querySelectorAll('.dot'));
    const prev = carousel.querySelector('.prev');
    const next = carousel.querySelector('.next');
    let index = 0;
    let autoTimer = null;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const shouldAutoplay = carousel.getAttribute('data-autoplay') === 'true' && !prefersReducedMotion;

    const setActive = (i) => {
      index = (i + slides.length) % slides.length;
      slides.forEach((s, idx) => {
        s.classList.toggle('is-active', idx === index);
        s.setAttribute('aria-selected', String(idx === index));
      });
      dots.forEach((d, idx) => d.classList.toggle('is-active', idx === index));
      const target = slides[index];
      if (target) target.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    };
    prev?.addEventListener('click', () => setActive(index - 1));
    next?.addEventListener('click', () => setActive(index + 1));
    dots.forEach((d, i) => d.addEventListener('click', () => setActive(i)));

    // Basic swipe for carousel on touch devices
    let startX = 0; let isTouch = false;
    track.addEventListener('touchstart', (e) => { isTouch = true; startX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchmove', (e) => { if (!isTouch) return; }, { passive: true });
    track.addEventListener('touchend', (e) => {
      if (!isTouch) return; isTouch = false; const endX = e.changedTouches[0].clientX; const dx = endX - startX;
      if (Math.abs(dx) > 40) { setActive(index + (dx < 0 ? 1 : -1)); }
    });

    // Auto-rotate (disabled by default; enable with data-autoplay="true")
    const startAuto = () => {
      if (!shouldAutoplay || autoTimer) return;
      autoTimer = setInterval(() => setActive(index + 1), 5000);
    };
    const stopAuto = () => { if (autoTimer) { clearInterval(autoTimer); autoTimer = null; } };

    // Pause on hover/focus/when not visible
    carousel.addEventListener('pointerenter', stopAuto);
    carousel.addEventListener('pointerleave', startAuto);
    carousel.addEventListener('focusin', stopAuto);
    carousel.addEventListener('focusout', startAuto);
    document.addEventListener('visibilitychange', () => { if (document.hidden) stopAuto(); else startAuto(); });

    // Only start if explicitly enabled
    startAuto();

    // Review modal
    const reviewModal = document.getElementById('review-modal');
    const reviewClose = reviewModal?.querySelector('.modal-close');
    const reviewTitle = document.getElementById('review-title');
    const reviewBody = document.getElementById('review-body');
    carousel.addEventListener('click', (e) => {
      const btn = e.target.closest?.('.t-more');
      if (!btn) return;
      const slide = e.target.closest('.t-slide');
      const title = btn.getAttribute('data-review-title') || 'Customer review';
      const full = slide?.getAttribute('data-full') || '';
      if (reviewTitle) reviewTitle.textContent = title;
      if (reviewBody) reviewBody.textContent = full;
      if (reviewModal) reviewModal.hidden = false;
    });
    reviewClose?.addEventListener('click', () => { if (reviewModal) reviewModal.hidden = true; });
  }

  // Animated counters
  const counters = document.querySelectorAll('.stats-grid .count');
  if (counters.length) {
    const animate = (el) => {
      const target = Number(el.getAttribute('data-target')) || 0;
      const start = 0;
      const duration = 1200;
      const startTime = performance.now();
      const step = (t) => {
        const p = Math.min(1, (t - startTime) / duration);
        const eased = p < 0.5 ? 2*p*p : -1 + (4 - 2*p) * p; // easeInOut
        const val = Math.round(start + (target - start) * eased);
        el.textContent = String(val);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => io.observe(el));
  }

  // Case study expand/collapse
  document.querySelectorAll('.case-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      const body = document.getElementById(btn.getAttribute('aria-controls'));
      btn.setAttribute('aria-expanded', String(!expanded));
      if (body) body.hidden = expanded;
    });
  });

  // Share buttons
  document.querySelectorAll('[data-share]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const platform = btn.getAttribute('data-platform');
      const url = location.href;
      const text = document.title;
      if (platform === 'native' && navigator.share) {
        try { await navigator.share({ url, text, title: text }); } catch (_) {}
        return;
      }
      if (platform === 'twitter') window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,'_blank');
      if (platform === 'facebook') window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,'_blank');
      if (platform === 'link') { await navigator.clipboard.writeText(url); btn.textContent = 'Link Copied ✓'; setTimeout(()=> btn.textContent='Copy Link', 1400); }
    });
  });

  // Newsletter submit (mock)
  const nlForm = document.getElementById('nl-form');
  nlForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = nlForm.querySelector('button');
    const original = btn.textContent;
    const email = (nlForm.querySelector('#nl-email')?.value || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { alert('Please enter a valid email.'); return; }
    btn.disabled = true; btn.textContent = 'Submitting…';
    setTimeout(()=>{ btn.textContent = 'Check your inbox ✓'; setTimeout(()=>{ btn.textContent = original; btn.disabled = false; }, 1600); }, 900);
  });

  // Exit intent (desktop mouse leave top)
  const exitModal = document.getElementById('exit-intent');
  let exitShown = false;
  const showExit = () => { if (!exitShown) { exitShown = true; if (exitModal) exitModal.hidden = false; } };
  document.addEventListener('mouseout', (e) => {
    if (e.clientY <= 0) showExit();
  });
  exitModal?.querySelector('.modal-close')?.addEventListener('click', () => { exitModal.hidden = true; });
  const exitForm = document.getElementById('exit-form');
  exitForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = (exitForm.querySelector('#exit-email')?.value || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { alert('Please enter a valid email.'); return; }
    exitModal.hidden = true; alert('Discount code sent!');
  });

  // Live chat toggle
  const chatToggle = document.getElementById('chat-toggle');
  const chatWidget = document.getElementById('chat-widget');
  chatToggle?.addEventListener('click', () => { if (chatWidget) chatWidget.hidden = !chatWidget.hidden; });

  // Cookie consent banner
  const cookieBanner = doc.getElementById('cookie-consent');
  const cookieAccept = doc.getElementById('cookie-accept');
  const cookieReject = doc.getElementById('cookie-reject');
  const cookieManage = doc.getElementById('cookie-manage');
  const cookieOpen = doc.getElementById('open-cookie');
  const consentKey = 'consent.v1';
  const hasConsent = localStorage.getItem(consentKey);
  if (!hasConsent) cookieBanner.hidden = false;
  cookieAccept?.addEventListener('click', () => { localStorage.setItem(consentKey, 'all'); cookieBanner.hidden = true; /* init analytics here if needed */ });
  cookieReject?.addEventListener('click', () => { localStorage.setItem(consentKey, 'none'); cookieBanner.hidden = true; });
  cookieManage?.addEventListener('click', () => { alert('Granular cookie settings coming soon.'); });
  cookieOpen?.addEventListener('click', (e) => { e.preventDefault(); cookieBanner.hidden = false; });

  // Analytics hooks (placeholders)
  const track = (eventName, payload = {}) => { /* window.dataLayer?.push({event: eventName, ...payload}); */ };
  // Example conversion tracking on add-to-cart
  doc.addEventListener('click', (e) => {
    const btn = e.target.closest?.('.add-to-cart');
    if (!btn) return;
    const card = btn.closest('.product-card');
    if (!card) return;
    const id = card.getAttribute('data-id');
    const title = card.getAttribute('data-title');
    const price = Number(card.getAttribute('data-price'));
    track('add_to_cart', { id, title, price });
  });

  // Performance monitoring hooks (Web Vitals-lite without external libs)
  if ('PerformanceObserver' in window) {
    try {
      const poLcp = new PerformanceObserver((entryList) => {
        const entries = entryList.getEntries();
        const last = entries[entries.length - 1];
        if (last) track('web_vitals', { name: 'LCP', value: Math.round(last.startTime), id: last.id || '' });
      });
      poLcp.observe({ type: 'largest-contentful-paint', buffered: true });

      let clsValue = 0;
      const poCls = new PerformanceObserver((entryList) => {
        entryList.getEntries().forEach((entry) => { if (!entry.hadRecentInput) clsValue += entry.value; });
        track('web_vitals', { name: 'CLS', value: Number(clsValue.toFixed(3)) });
      });
      poCls.observe({ type: 'layout-shift', buffered: true });

      const poFid = new PerformanceObserver((entryList) => {
        const first = entryList.getEntries()[0];
        if (first) track('web_vitals', { name: 'FID', value: Math.round(first.processingStart - first.startTime) });
      });
      poFid.observe({ type: 'first-input', buffered: true });
    } catch (_) {}
  }
})();


