/* ==========================================================================
   Donald Harris, Ph.D., Site Behavior
   Version 1.0

   Modules
     1. Page load state (hero line reveal)
     2. Header scroll state
     3. Mobile navigation drawer
     4. Active nav link
     5. Scroll reveal
     6. Accordion
     7. Marquee duplication
     8. Contact form (POSTs to FORM_ENDPOINT, falls back to mailto)
    8a. Evidence library filter
    8b. Booking embed (Calendly, with fallback)
     9. Current year stamp
    10. Smooth in-page anchors

   Every module is defensive: if its markup is absent the module does
   nothing. Safe to include on every page.
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     CONFIGURATION, contact form delivery

     The form tries three delivery methods, in order, and needs no
     configuration for the common cases:

       1. FORM_ENDPOINT, if you paste a URL below. Use this for a Google
          Apps Script web app, Formspree, or anything else that accepts a
          POST. Takes priority over everything else.

       2. Netlify Forms, automatic. If the page is served by Netlify and the
          form carries data-netlify="true", the submission is posted back to
          Netlify and appears under Site configuration, Forms. Nothing to
          set up here.

       3. mailto fallback. Opens the visitor's email client with every field
          pre-filled. Used on GitHub Pages, on a local file, or if either
          method above fails. A message is never silently lost.
     ---------------------------------------------------------------------- */

  var FORM_ENDPOINT  = '';   // optional, e.g. an Apps Script /exec URL
  var FALLBACK_EMAIL = 'dharris@strategraphllc.com';

  function endpointReady() {
    return /^https?:\/\/.+/.test(FORM_ENDPOINT);
  }

  /* Netlify serves the site from *.netlify.app, or from a custom domain with
     a build that has processed the form. We can't sniff the platform from a
     custom domain, so we attempt the Netlify POST whenever the form is
     marked for it and we're on a real http(s) origin, then fall back to
     mailto if the POST is rejected. On GitHub Pages that POST 404s and the
     visitor lands on the mailto path, which is the correct outcome. */
  function netlifyCandidate(form) {
    return form.hasAttribute('data-netlify') && /^https?:$/.test(window.location.protocol);
  }

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


  /* 1. PAGE LOAD STATE ---------------------------------------------------- */

  function initLoaded() {
    // Delay one frame so the initial transform is painted before it animates.
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        document.body.classList.add('is-loaded');
      });
    });
  }


  /* 2. HEADER SCROLL STATE ------------------------------------------------ */

  function initHeader() {
    var header = document.querySelector('.site-header');
    if (!header) return;

    var onScroll = function () {
      if (window.scrollY > 12) header.classList.add('is-scrolled');
      else header.classList.remove('is-scrolled');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }


  /* 3. MOBILE NAVIGATION DRAWER ------------------------------------------- */

  function initNav() {
    var toggle = document.querySelector('.nav-toggle');
    var drawer = document.querySelector('.nav-drawer');
    if (!toggle || !drawer) return;

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      drawer.classList.toggle('is-open', open);
      document.body.classList.toggle('nav-open', open);
      drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    }

    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    drawer.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });

    // Reset when resizing back up to desktop.
    window.addEventListener('resize', function () {
      if (window.innerWidth > 900) setOpen(false);
    });

    setOpen(false);
  }


  /* 4. ACTIVE NAV LINK ---------------------------------------------------- */

  function initActiveNav() {
    var path = window.location.pathname.split('/').pop() || 'index.html';
    var links = document.querySelectorAll('.nav__link, .nav-drawer__link');
    Array.prototype.forEach.call(links, function (a) {
      var href = (a.getAttribute('href') || '').split('#')[0];
      if (!href) return;
      if (href === path || (path === 'index.html' && href === './')) {
        a.classList.add('is-active');
        a.setAttribute('aria-current', 'page');
      }
    });
  }


  /* 5. SCROLL REVEAL ------------------------------------------------------ */

  function initReveal() {
    var items = document.querySelectorAll('[data-reveal]');
    if (!items.length) return;

    if (reduceMotion || !('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(items, function (el) { el.classList.add('is-in'); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    Array.prototype.forEach.call(items, function (el) { io.observe(el); });
  }


  /* 6. ACCORDION ---------------------------------------------------------- */

  function initAccordion() {
    var triggers = document.querySelectorAll('.acc-trigger');
    if (!triggers.length) return;

    Array.prototype.forEach.call(triggers, function (btn) {
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      if (!panel) return;

      var inner = panel.querySelector('.acc-panel__inner');
      var open  = btn.getAttribute('aria-expanded') === 'true';
      panel.style.height = open ? 'auto' : '0px';

      btn.addEventListener('click', function () {
        var isOpen = btn.getAttribute('aria-expanded') === 'true';

        if (isOpen) {
          panel.style.height = inner.offsetHeight + 'px';
          requestAnimationFrame(function () { panel.style.height = '0px'; });
          btn.setAttribute('aria-expanded', 'false');
        } else {
          panel.style.height = inner.offsetHeight + 'px';
          btn.setAttribute('aria-expanded', 'true');
          panel.addEventListener('transitionend', function handler(e) {
            if (e.propertyName !== 'height') return;
            panel.style.height = 'auto';
            panel.removeEventListener('transitionend', handler);
          });
        }
      });
    });

    window.addEventListener('resize', function () {
      Array.prototype.forEach.call(triggers, function (btn) {
        if (btn.getAttribute('aria-expanded') === 'true') {
          var panel = document.getElementById(btn.getAttribute('aria-controls'));
          if (panel) panel.style.height = 'auto';
        }
      });
    });
  }


  /* 7. MARQUEE ------------------------------------------------------------ */

  function initMarquee() {
    var tracks = document.querySelectorAll('.marquee__track');
    Array.prototype.forEach.call(tracks, function (track) {
      if (track.dataset.duped === 'true') return;
      track.innerHTML += track.innerHTML;   // duplicate for a seamless loop
      track.dataset.duped = 'true';
    });
  }


  /* 8. CONTACT FORM ------------------------------------------------------- */

  function initForms() {
    var forms = document.querySelectorAll('form[data-contact-form]');
    if (!forms.length) return;

    Array.prototype.forEach.call(forms, function (form) {
      var status = form.querySelector('.form-status');
      var submit = form.querySelector('[type="submit"]');

      function say(msg, kind) {
        if (!status) return;
        status.textContent = msg;
        status.className = 'form-status is-visible form-status--' + kind;
      }

      function mailtoFallback(data, quiet) {
        var subject = encodeURIComponent(
          '[Website] ' + (data.topic || 'Message from ' + (data.name || 'the site'))
        );
        var lines = [];
        Object.keys(data).forEach(function (k) {
          if (k === 'page' || k === 'submittedAt' || k === 'form-name') return;
          if (data[k]) lines.push(k.charAt(0).toUpperCase() + k.slice(1) + ': ' + data[k]);
        });
        window.location.href =
          'mailto:' + FALLBACK_EMAIL + '?subject=' + subject +
          '&body=' + encodeURIComponent(lines.join('\n\n'));
        say(quiet
          ? 'Opening your email app so you can send this directly.'
          : 'Opening your email app instead, so your message still reaches me.', 'ok');
      }

      form.addEventListener('submit', function (e) {
        e.preventDefault();

        // Honeypot, silently succeed for bots.
        var hp = form.querySelector('.hp-field input');
        if (hp && hp.value) { say('Thank you.', 'ok'); form.reset(); return; }

        var fd = new FormData(form);
        var data = {};
        fd.forEach(function (v, k) { data[k] = v; });
        data.page = window.location.pathname;
        data.submittedAt = new Date().toISOString();

        function done(ok) {
          if (submit) submit.disabled = false;
          if (ok) {
            say('Thank you, your message is on its way. I will reply personally.', 'ok');
            form.reset();
          }
        }

        /* 1. Explicit endpoint wins. */
        if (endpointReady()) {
          if (submit) submit.disabled = true;
          say('Sending…', 'busy');
          fetch(FORM_ENDPOINT, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify(data)
          })
            .then(function () { done(true); })
            .catch(function () { done(false); mailtoFallback(data); });
          return;
        }

        /* 2. Netlify Forms. Netlify expects a urlencoded POST to the page's
              own path, including the form-name field so it knows which form
              this is. If the host isn't Netlify the POST fails and we drop
              through to mailto. */
        if (netlifyCandidate(form)) {
          if (submit) submit.disabled = true;
          say('Sending…', 'busy');

          var body = new URLSearchParams();
          fd.forEach(function (v, k) { body.append(k, v); });
          if (!body.has('form-name')) {
            body.append('form-name', form.getAttribute('name') || 'contact');
          }

          fetch(form.getAttribute('action') || window.location.pathname, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: body.toString()
          })
            .then(function (res) {
              if (res.ok) { done(true); }
              else { done(false); mailtoFallback(data); }
            })
            .catch(function () { done(false); mailtoFallback(data); });
          return;
        }

        /* 3. No backend available. */
        mailtoFallback(data, true);
      });
    });
  }


  /* 8a. EVIDENCE LIBRARY FILTER ------------------------------------------- */

  /* Filters entries by theme. Entries carry space-separated data-tags, so an
     entry can belong to several themes at once. No markup, no behavior. */

  function initLibrary() {
    var lib = document.querySelector('[data-lib]');
    if (!lib) return;

    var buttons = document.querySelectorAll('.filter[data-filter]');
    var entries = lib.querySelectorAll('.entry');
    var empty   = document.querySelector('[data-lib-empty]');
    var total   = document.querySelector('[data-lib-total]');

    if (total) total.textContent = entries.length;

    // Label each filter with how many entries it holds, so a visitor can see
    // where the depth is before clicking.
    Array.prototype.forEach.call(buttons, function (b) {
      var key = b.getAttribute('data-filter');
      var n = key === 'all' ? entries.length : Array.prototype.filter.call(entries,
        function (e) { return (e.getAttribute('data-tags') || '').split(/\s+/).indexOf(key) !== -1; }).length;
      var c = document.createElement('span');
      c.className = 'filter__count';
      c.textContent = n;
      b.appendChild(c);
    });

    function apply(key) {
      var shown = 0;
      Array.prototype.forEach.call(entries, function (e) {
        var tags = (e.getAttribute('data-tags') || '').split(/\s+/);
        var match = key === 'all' || tags.indexOf(key) !== -1;
        e.hidden = !match;
        if (match) shown++;
      });
      if (empty) empty.hidden = shown !== 0;
      Array.prototype.forEach.call(buttons, function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-filter') === key ? 'true' : 'false');
      });
    }

    Array.prototype.forEach.call(buttons, function (b) {
      b.addEventListener('click', function () { apply(b.getAttribute('data-filter')); });
    });
  }


  /* 8b. BOOKING EMBED (Calendly) ------------------------------------------ */

  /* Loads Calendly's widget script only on pages that actually have an embed,
     so no other page pays for it. If the script is blocked, fails, or the
     handle is still the placeholder, the inline fallback link is revealed
     instead of leaving the visitor staring at an empty box. */

  function initBooking() {
    var embeds = document.querySelectorAll('[data-booking-embed]');
    if (!embeds.length) return;

    var container = embeds[0].closest('.booking') || embeds[0].parentNode;
    var fallback  = container.querySelector('.booking__fallback');

    function showFallback() {
      Array.prototype.forEach.call(embeds, function (el) { el.style.display = 'none'; });
      if (fallback) fallback.hidden = false;
    }

    // Placeholder handle not yet swapped out, do not bother loading anything.
    var url = embeds[0].getAttribute('data-url') || '';
    if (url.indexOf('YOUR-CALENDLY-HANDLE') !== -1) { showFallback(); return; }

    var css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = 'https://assets.calendly.com/assets/external/widget.css';
    document.head.appendChild(css);

    var s = document.createElement('script');
    s.src = 'https://assets.calendly.com/assets/external/widget.js';
    s.async = true;
    s.onerror = showFallback;
    document.head.appendChild(s);

    // If the widget hasn't painted anything after a reasonable wait, assume a
    // blocker ate it and give the visitor a working route instead.
    setTimeout(function () {
      if (!embeds[0].querySelector('iframe')) showFallback();
    }, 6000);
  }


  /* 9. CURRENT YEAR ------------------------------------------------------- */

  function initYear() {
    var nodes = document.querySelectorAll('[data-year]');
    var y = new Date().getFullYear();
    Array.prototype.forEach.call(nodes, function (n) { n.textContent = y; });
  }


  /* 10. IN-PAGE ANCHORS --------------------------------------------------- */

  function initAnchors() {
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute('href');
      if (id === '#' || id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      history.replaceState(null, '', id);
    });
  }


  /* BOOT ------------------------------------------------------------------ */

  function boot() {
    initLoaded();
    initHeader();
    initNav();
    initActiveNav();
    initReveal();
    initAccordion();
    initMarquee();
    initForms();
    initLibrary();
    initBooking();
    initYear();
    initAnchors();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
