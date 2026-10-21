(function () {
  "use strict";

  /**
   * Email delivery via Formspree (free tier works on GitHub Pages).
   * 1) Sign up at https://formspree.io and create a form.
   * 2) Copy the form id from the dashboard URL: …/f/xxxxxxxx → paste below (only the xxxxxxxx part).
   * 3) Confirm your email in Formspree so submissions are delivered.
   */
  var FORMSPREE_FORM_ID = "mqenkjwj";
  var GUIDE_URL = "assets/saas-starter-guide.pdf";
  var GUIDE_FILENAME = "SaaS-Starter-Guide-Sanket-Prajapati.pdf";

  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function clamp(v, a, b) { return Math.min(Math.max(v, a), b); }
  function store(fn) { try { return fn(); } catch (e) { return null; } }

  /* ---------- Year + IST clock ---------- */
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
  var clockEl = $("#clock");
  function tickClock() {
    if (!clockEl) return;
    try {
      clockEl.textContent = new Date().toLocaleTimeString("en-IN", {
        timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: false,
      }) + " IST";
    } catch (e) { clockEl.textContent = "IST"; }
  }
  tickClock();
  setInterval(tickClock, 30000);

  /* ---------- Preloader ---------- */
  var loader = $("#loader");
  function finishLoading() {
    if (root.classList.contains("is-loaded")) return;
    root.classList.add("is-loaded");
    if (loader) setTimeout(function () { loader.remove(); }, 1000);
  }
  if (reduce || !loader) {
    finishLoading();
  } else {
    var seen = store(function () { return sessionStorage.getItem("sp_loaded"); });
    store(function () { sessionStorage.setItem("sp_loaded", "1"); });
    var duration = seen ? 450 : 1300;
    var countEl = $("#loader-count");
    var barEl = $("#loader-bar");
    var start = null;
    // Safety net: never keep the page hidden if animation frames are throttled
    setTimeout(finishLoading, duration + 1200);
    requestAnimationFrame(function step(ts) {
      if (!start) start = ts;
      var p = clamp((ts - start) / duration, 0, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      if (countEl) countEl.textContent = String(Math.round(eased * 100)).padStart(3, "0");
      if (barEl) barEl.style.transform = "scaleX(" + eased + ")";
      if (p < 1) requestAnimationFrame(step);
      else setTimeout(finishLoading, 150);
    });
  }

  /* ---------- Custom cursor ---------- */
  var cursor = $("#cursor");
  var cursorDot = $("#cursor-dot");
  var cursorLabel = $("#cursor-label");
  var mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  if (finePointer && !reduce && cursor) {
    root.classList.add("has-cursor");
    var ring = { x: mouse.x, y: mouse.y };
    window.addEventListener("pointermove", function (e) {
      mouse.x = e.clientX; mouse.y = e.clientY;
      cursorDot.style.transform = "translate(" + mouse.x + "px," + mouse.y + "px)";
    }, { passive: true });
    (function loop() {
      ring.x += (mouse.x - ring.x) * 0.18;
      ring.y += (mouse.y - ring.y) * 0.18;
      cursor.style.transform = "translate(" + ring.x + "px," + ring.y + "px)";
      requestAnimationFrame(loop);
    })();
    document.addEventListener("pointerover", function (e) {
      var labelled = e.target.closest("[data-cursor]");
      var link = e.target.closest("a, button, label, input[type=radio]");
      cursor.classList.toggle("is-label", !!labelled);
      cursor.classList.toggle("is-link", !labelled && !!link);
      cursorLabel.textContent = labelled ? labelled.getAttribute("data-cursor") : "";
    });
    document.addEventListener("pointerleave", function () { cursor.style.opacity = 0; cursorDot.style.opacity = 0; });
    document.addEventListener("pointerenter", function () { cursor.style.opacity = ""; cursorDot.style.opacity = ""; });
  }

  /* ---------- Magnetic buttons ---------- */
  if (finePointer && !reduce) {
    $$("[data-magnetic]").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        el.style.transform = "translate(" + x * 0.25 + "px," + y * 0.35 + "px)";
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });
  }

  /* ---------- Text scramble on hover ---------- */
  var GLYPHS = "!<>-_\\/[]{}—=+*^?#01";
  function scramble(el) {
    var node = null;
    for (var i = el.childNodes.length - 1; i >= 0; i--) {
      if (el.childNodes[i].nodeType === 3 && el.childNodes[i].textContent.trim()) { node = el.childNodes[i]; break; }
    }
    if (!node || el._scrambling) return;
    var original = node.textContent;
    var frame = 0, total = 14;
    el._scrambling = true;
    (function run() {
      var out = "";
      for (var j = 0; j < original.length; j++) {
        var ch = original[j];
        out += (ch === " " || j < (frame / total) * original.length) ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      node.textContent = out;
      if (++frame <= total) requestAnimationFrame(run);
      else { node.textContent = original; el._scrambling = false; }
    })();
  }
  if (!reduce) {
    $$("[data-scramble]").forEach(function (el) {
      el.addEventListener("mouseenter", function () { scramble(el); });
    });
  }

  /* ---------- Header + mobile nav ---------- */
  var header = $("#header");
  var nav = $("#nav");
  var menuBtn = $("#menu-btn");
  function setMenu(open) {
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  }
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () { setMenu(!nav.classList.contains("is-open")); });
    $$("a", nav).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) { setMenu(false); menuBtn.focus(); }
    });
  }

  // Active section in nav
  var navLinks = $$(".nav-link");
  if ("IntersectionObserver" in window) {
    var secIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["about", "services", "work", "stack", "experience", "contact"].forEach(function (id) {
      var s = document.getElementById(id);
      if (s) secIO.observe(s);
    });
  }

  /* ---------- Statement: split into words (keeps <em>) ---------- */
  var statement = $("#statement");
  var words = [];
  if (statement && !reduce) {
    (function split(el) {
      Array.prototype.slice.call(el.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var s = document.createElement("span");
            s.className = "w";
            s.textContent = part;
            frag.appendChild(s);
          });
          el.replaceChild(frag, n);
        } else if (n.nodeType === 1) {
          split(n);
        }
      });
    })(statement);
    words = $$(".w", statement);
  }

  /* ---------- Reveal + counters ---------- */
  function countUp(el) {
    var target = +el.getAttribute("data-count");
    if (reduce) { el.textContent = target; return; }
    var t0 = null;
    requestAnimationFrame(function step(ts) {
      if (!t0) t0 = ts;
      var p = clamp((ts - t0) / 1600, 0, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 4)));
      if (p < 1) requestAnimationFrame(step);
    });
  }
  var revealEls = $$("[data-reveal]");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("in");
        $$("[data-count]", en.target).forEach(countUp);
        io.unobserve(en.target);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
    $$("[data-count]").forEach(countUp);
  }

  /* ---------- Services accordion ---------- */
  $$(".svc").forEach(function (item, i) {
    var btn = $(".svc-head", item);
    function set(open) {
      item.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", String(open));
    }
    btn.addEventListener("click", function () { set(!item.classList.contains("is-open")); });
    if (i === 0) set(true);
  });

  /* ---------- Ticker (reacts to scroll velocity) ---------- */
  var ticker = $("#ticker");
  var tickerX = 0, tickerHalf = 0, velocity = 0, lastY = window.scrollY, dir = 1;
  if (ticker) {
    ticker.innerHTML += ticker.innerHTML;
    tickerHalf = ticker.scrollWidth / 2;
    window.addEventListener("resize", function () { tickerHalf = ticker.scrollWidth / 2; });
  }

  /* ---------- Scroll-linked effects ---------- */
  var progress = $("#progress");
  var timeline = $("#timeline");
  var cases = $$("[data-case]");
  var heroVisual = $("#hero-visual");
  var diagram = $(".diagram");
  var mobileBar = $("#mobile-bar");
  var contactSection = $("#contact");
  var lastScrollY = window.scrollY;

  function onScroll() {
    var y = window.scrollY;
    var vh = window.innerHeight;
    var max = document.documentElement.scrollHeight - vh;
    if (progress) progress.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";

    if (header) {
      header.classList.toggle("is-scrolled", y > 20);
      var menuOpen = nav && nav.classList.contains("is-open");
      header.classList.toggle("is-hidden", !menuOpen && y > lastScrollY && y > 400);
    }
    lastScrollY = y;

    // Mobile action bar: show after the hero, hide while the contact form is on screen
    if (mobileBar) {
      var contactTop = contactSection ? contactSection.getBoundingClientRect().top : Infinity;
      mobileBar.classList.toggle("is-visible", y > vh * 0.7 && contactTop > vh * 0.5);
    }

    if (reduce) return;

    if (words.length) {
      var r = statement.getBoundingClientRect();
      var p = clamp((vh * 0.8 - r.top) / (r.height + vh * 0.3), 0, 1);
      var lit = Math.round(p * words.length);
      for (var i = 0; i < words.length; i++) words[i].classList.toggle("on", i < lit);
    }

    if (timeline) {
      var tr = timeline.getBoundingClientRect();
      timeline.style.setProperty("--p", clamp((vh * 0.75 - tr.top) / tr.height, 0, 1));
    }

    // Stacking case cards: shrink + dim a card as the next one slides over it
    for (var c = 0; c < cases.length - 1; c++) {
      var next = cases[c + 1].getBoundingClientRect();
      var cur = cases[c].getBoundingClientRect();
      var prog = clamp(1 - (next.top - cur.top) / cur.height, 0, 1);
      var inner = cases[c].firstElementChild;
      inner.style.setProperty("--s", (1 - prog * 0.06).toFixed(4));
      inner.style.setProperty("--b", (1 - prog * 0.45).toFixed(4));
    }
  }

  var ticking = false;
  window.addEventListener("scroll", function () {
    var y = window.scrollY;
    velocity = y - lastY;
    if (velocity !== 0) dir = velocity > 0 ? 1 : -1;
    lastY = y;
    if (!ticking) { ticking = true; requestAnimationFrame(function () { onScroll(); ticking = false; }); }
  }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  if (!reduce) {
    (function frame() {
      if (ticker && tickerHalf) {
        tickerX -= (0.6 + Math.min(Math.abs(velocity) * 0.25, 14)) * dir;
        if (tickerX <= -tickerHalf) tickerX += tickerHalf;
        if (tickerX > 0) tickerX -= tickerHalf;
        ticker.style.transform = "translate3d(" + tickerX + "px,0,0)";
      }
      velocity *= 0.9;
      requestAnimationFrame(frame);
    })();
  }

  /* ---------- Pointer: blueprint spotlight + diagram tilt ---------- */
  if (finePointer && !reduce) {
    var bp = $(".blueprint");
    window.addEventListener("pointermove", function (e) {
      if (bp) {
        bp.style.setProperty("--mx", e.clientX + "px");
        bp.style.setProperty("--my", e.clientY + "px");
      }
      if (heroVisual && diagram && window.scrollY < window.innerHeight) {
        var nx = e.clientX / window.innerWidth - 0.5;
        var ny = e.clientY / window.innerHeight - 0.5;
        diagram.style.setProperty("--ry", (nx * 10).toFixed(2) + "deg");
        diagram.style.setProperty("--rx", (-ny * 10).toFixed(2) + "deg");
      }
    }, { passive: true });
  }

  /* ---------- Forms (Formspree) ---------- */
  function formspreeUrl() {
    var id = typeof FORMSPREE_FORM_ID === "string" ? FORMSPREE_FORM_ID.trim() : "";
    return id ? "https://formspree.io/f/" + id : "";
  }

  function setStatus(el, msg, isError) {
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle("is-error", !!isError);
  }

  function submitForm(form, onSuccess, statusEl) {
    var endpoint = formspreeUrl();
    var btn = $('button[type="submit"]', form);
    var label = btn ? $(".btn-label", btn) : null;
    var saved = label ? label.textContent : "";
    if (!endpoint) { onSuccess(); return; }
    if (btn) btn.disabled = true;
    if (label) label.textContent = "Sending…";
    setStatus(statusEl, "");
    fetch(endpoint, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
      .then(function (res) { return res.json().then(function (data) { return { ok: res.ok, data: data }; }); })
      .then(function (result) {
        if (result.ok) { onSuccess(); form.reset(); }
        else {
          var msg = result.data && result.data.errors && result.data.errors.length
            ? result.data.errors.map(function (e) { return e.message; }).join(" ")
            : "Something went wrong. Please try again or message me on WhatsApp.";
          setStatus(statusEl, msg, true);
        }
      })
      .catch(function () { setStatus(statusEl, "Network error. Please try again or message me on WhatsApp.", true); })
      .then(function () {
        if (btn) btn.disabled = false;
        if (label) label.textContent = saved;
      });
  }

  var contactForm = $("#contact-form");
  var formStatus = $("#form-status");
  if (contactForm) {
    var chips = $(".chips", contactForm);
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var firstInvalid = null;
      $$(".input", contactForm).forEach(function (input) {
        var bad = !input.checkValidity();
        input.classList.toggle("is-invalid", bad);
        if (bad && !firstInvalid) firstInvalid = input;
      });
      var typeChosen = !!$('input[name="project_type"]:checked', contactForm);
      if (chips) chips.classList.toggle("is-invalid", !typeChosen);
      if (firstInvalid || !typeChosen) {
        setStatus(formStatus, !typeChosen && !firstInvalid ? "Pick a project type." : "Please fill in the highlighted fields.", true);
        (firstInvalid || $('input[name="project_type"]', contactForm)).focus();
        return;
      }
      submitForm(contactForm, function () {
        setStatus(formStatus, "Thanks! I'll reply within one business day.");
        if (chips) chips.classList.remove("is-invalid");
      }, formStatus);
    });
    contactForm.addEventListener("input", function (e) {
      if (e.target.classList.contains("input") && e.target.checkValidity()) e.target.classList.remove("is-invalid");
      if (e.target.name === "project_type" && chips) chips.classList.remove("is-invalid");
    });
  }

  var leadForm = $("#lead-magnet-form");
  var leadStatus = $("#lead-magnet-status");
  function downloadGuide() {
    var a = document.createElement("a");
    a.href = GUIDE_URL;
    a.download = GUIDE_FILENAME;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
  if (leadForm) {
    leadForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = $("#lead-email");
      if (!input.value.trim() || !input.checkValidity()) {
        input.classList.add("is-invalid");
        setStatus(leadStatus, "Enter a valid email address.", true);
        input.focus();
        return;
      }
      input.classList.remove("is-invalid");
      submitForm(leadForm, function () {
        downloadGuide();
        setStatus(leadStatus, "Thanks! Your guide is downloading.");
      }, leadStatus);
    });
  }

  /* ---------- Exit-intent modal (desktop, once per session) ---------- */
  var modal = $("#exit-modal");
  var lastFocus = null;
  function openModal() {
    if (!modal || store(function () { return sessionStorage.getItem("sp_exit_shown"); })) return;
    store(function () { sessionStorage.setItem("sp_exit_shown", "1"); });
    lastFocus = document.activeElement;
    modal.hidden = false;
    $("#exit-modal-close").focus();
  }
  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (modal && finePointer) {
    var armedAt = Date.now() + 10000;
    document.addEventListener("mouseout", function (e) {
      if (!e.relatedTarget && e.clientY <= 0 && Date.now() > armedAt) openModal();
    });
    ["#exit-modal-close", "#exit-modal-dismiss", "#exit-modal-backdrop", "#exit-modal-cta"].forEach(function (sel) {
      var el = $(sel);
      if (el) el.addEventListener("click", closeModal);
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModal(); });
  }
})();
