/* Pavakah Energy — small progressive enhancements. The page works without JS. */
(function () {
  "use strict";

  var docEl = document.documentElement;
  docEl.classList.remove("no-js");
  docEl.classList.add("js");
  // apply the hidden "before" states of reveal animations instantly, not as a fade-out
  docEl.classList.add("motion-prep");

  /* ---------- Sticky header: add background after scrolling ---------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      var y = window.pageYOffset || docEl.scrollTop;
      header.classList.toggle("is-scrolled", y > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Scroll reveal ---------- */
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if ("IntersectionObserver" in window && !reduceMotion) {
    var revealSelectors = [
      ".hero .eyebrow", ".hero-title", ".hero-lead", ".hero-actions", ".hero-points li",
      "main .section .eyebrow", "main .section .display", "main .section .lead",
      ".intro-row > .btn", ".cta-content .btn-row",
      ".feature", ".beyond-points li", ".beyond-figure",
      ".app-card", ".baem-model", ".baem-side > .panel"
    ];
    var revealEls = Array.prototype.slice.call(document.querySelectorAll(revealSelectors.join(",")));
    revealEls.forEach(function (el) { el.classList.add("reveal"); });

    var revealIO = new IntersectionObserver(function (entries) {
      // stagger items that enter together (e.g. eyebrow → headline → text)
      var batch = entries.filter(function (e) { return e.isIntersecting; })
        .sort(function (a, b) {
          return (a.target.compareDocumentPosition(b.target) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1;
        });
      batch.forEach(function (entry, i) {
        entry.target.style.setProperty("--rd", Math.min(i, 6) * 90 + "ms");
        entry.target.classList.add("is-in");
        revealIO.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

    revealEls.forEach(function (el) { revealIO.observe(el); });
  }

  /* ---------- Technology stack: assemble layers 1 → 5 ---------- */
  var stack = document.querySelector(".layers");
  var stackMedia = stack && stack.querySelector(".layers-media");
  var stackPic = stackMedia && stackMedia.querySelector("picture");
  var canClip = !!(window.CSS && CSS.supports &&
    (CSS.supports("clip-path", "polygon(0 0, 1px 0, 0 1px)") ||
     CSS.supports("-webkit-clip-path", "polygon(0 0, 1px 0, 0 1px)")));
  if (stackPic && canClip && "IntersectionObserver" in window && !reduceMotion) {
    for (var n = 1; n <= 5; n++) {
      var slice = document.createElement("div");
      slice.className = "layer-slice layer-slice--" + n;
      slice.setAttribute("aria-hidden", "true");
      slice.style.setProperty("--i", n - 1);
      var copy = stackPic.cloneNode(true);
      var copyImg = copy.querySelector("img");
      if (copyImg) { copyImg.alt = ""; copyImg.removeAttribute("loading"); }
      slice.appendChild(copy);
      stackMedia.appendChild(slice);
    }
    stack.classList.add("has-stack");

    var stackIO = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      stackIO.disconnect();
      stack.classList.add("is-in");
      // once the last layer lands, hand back to the single original image (no seams)
      setTimeout(function () { stack.classList.add("is-stacked"); }, 4 * 260 + 1150);
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.3 });
    stackIO.observe(stackMedia);
  }

  void docEl.offsetWidth; // flush styles with transitions off
  docEl.classList.remove("motion-prep");

  /* ---------- Application cards: pop-flip to reveal more detail ---------- */
  var appCards = Array.prototype.slice.call(document.querySelectorAll(".app-card"));
  appCards.forEach(function (card) {
    var front = card.querySelector(".app-card-front");
    var back = card.querySelector(".app-card-back");
    var openBtn = card.querySelector(".app-card-link");
    var closeBtn = card.querySelector(".app-card-close");
    if (!front || !back || !openBtn || !closeBtn) return;

    function setFlipped(flipped, moveFocus) {
      card.classList.toggle("is-flipped", flipped);
      openBtn.setAttribute("aria-expanded", flipped ? "true" : "false");
      back.inert = !flipped;
      front.inert = flipped;
      back.setAttribute("aria-hidden", flipped ? "false" : "true");
      front.setAttribute("aria-hidden", flipped ? "true" : "false");
      if (!reduceMotion) {
        card.classList.remove("is-popping");
        void card.offsetWidth; // restart the pop
        card.classList.add("is-popping");
      }
      if (moveFocus) {
        (flipped ? closeBtn : openBtn).focus({ preventScroll: true });
      }
    }
    card.addEventListener("animationend", function (e) {
      if (e.target === card) card.classList.remove("is-popping");
    });

    back.inert = true;
    back.setAttribute("aria-hidden", "true");
    openBtn.addEventListener("click", function () { setFlipped(true, true); });
    closeBtn.addEventListener("click", function () { setFlipped(false, true); });
    card.addEventListener("keydown", function (e) {
      if ((e.key === "Escape" || e.key === "Esc") && card.classList.contains("is-flipped")) setFlipped(false, true);
    });
  });

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-nav");

  function setMenu(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("is-open", open);
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" || e.key === "Esc") setMenu(false);
    });
    document.addEventListener("click", function (e) {
      if (!nav.classList.contains("is-open")) return;
      if (!nav.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
    });
  }

  /* ---------- Scale fixed-geometry diagrams to fit their column ---------- */
  var fits = Array.prototype.slice.call(document.querySelectorAll("[data-fit-width]"));

  function layoutFits() {
    for (var i = 0; i < fits.length; i++) {
      var wrap = fits[i];
      var inner = wrap.querySelector(".fit-inner");
      if (!inner) continue;
      var w = parseFloat(wrap.getAttribute("data-fit-width"));
      var h = parseFloat(wrap.getAttribute("data-fit-height"));
      var min = parseFloat(wrap.getAttribute("data-fit-min") || "0");

      if (min && window.innerWidth < min) {
        // CSS switches this diagram to a stacked list layout
        inner.style.transform = "";
        inner.style.webkitTransform = "";
        wrap.style.height = "";
        wrap.classList.remove("is-fitted");
        continue;
      }

      var avail = wrap.clientWidth;
      var s = Math.min(1, avail / w);
      var t = "scale(" + s + ")";
      inner.style.webkitTransform = t;
      inner.style.transform = t;
      inner.style.marginLeft = s === 1 ? Math.max(0, (avail - w) / 2) + "px" : "0";
      wrap.style.height = h * s + "px";
      wrap.classList.add("is-fitted");
    }
  }

  if (fits.length) {
    layoutFits();
    var raf = null;
    var schedule = function () {
      if (raf) return;
      raf = (window.requestAnimationFrame || setTimeout)(function () {
        raf = null;
        layoutFits();
      });
    };
    window.addEventListener("resize", schedule);
    window.addEventListener("orientationchange", schedule);
    window.addEventListener("load", schedule);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);
  }
})();
