/* DevLoka Studios: site interactions (no dependencies) */
(function () {
  "use strict";

  document.documentElement.classList.add("js");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Header: solid background once scrolled ---------- */
  var header = document.querySelector("[data-header]");
  if (header) {
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Mobile navigation ---------- */
  var toggle = document.querySelector("[data-nav-toggle]");
  if (header && toggle) {
    var setOpen = function (open) {
      header.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    };
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    header.querySelectorAll(".site-nav a").forEach(function (link) {
      link.addEventListener("click", function () { setOpen(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && header.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });
    window.matchMedia("(min-width: 861px)").addEventListener("change", function (e) {
      if (e.matches) setOpen(false);
    });
  }

  /* ---------- Opening animation (set up by the inline script in index.html) ---------- */
  var doc = document.documentElement;
  var intro = document.querySelector(".intro");
  var introOn = !!intro && doc.classList.contains("intro-on");
  var heroReveals = introOn ? document.querySelectorAll(".hero [data-reveal]") : [];

  if (introOn) {
    try { sessionStorage.setItem("dl-intro", "1"); } catch (e) {}
    var timers = [];
    var heroShown = false;
    var showHero = function () {
      if (heroShown) return;
      heroShown = true;
      heroReveals.forEach(function (el) { el.classList.add("is-visible"); });
    };
    var finish = function () {
      doc.classList.add("intro-done");
      ["click", "keydown", "wheel", "touchstart"].forEach(function (t) { window.removeEventListener(t, skip, true); });
    };
    var skip = function () {
      if (doc.classList.contains("intro-done")) return;
      timers.forEach(clearTimeout);
      doc.classList.add("intro-play", "intro-skip");
      showHero();
      timers.push(setTimeout(finish, 320));
    };
    var started = false;
    var start = function () {
      if (started) return;
      started = true;
      doc.classList.add("intro-play");
      timers.push(setTimeout(showHero, 2050));
      timers.push(setTimeout(finish, 2800));
    };
    ["click", "keydown", "wheel", "touchstart"].forEach(function (t) { window.addEventListener(t, skip, { capture: true, passive: true }); });
    /* wait briefly for the display font so the name doesn't flash in a fallback face */
    if (document.fonts && document.fonts.load) {
      Promise.race([
        document.fonts.load('40px "Anton"'),
        new Promise(function (res) { setTimeout(res, 700); })
      ]).then(start, start);
    } else {
      start();
    }
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = Array.prototype.filter.call(document.querySelectorAll("[data-reveal]"), function (el) {
    return Array.prototype.indexOf.call(heroReveals, el) === -1;
  });
  if ("IntersectionObserver" in window && !reduceMotion.matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Ticker band: always enough words to fill the screen ---------- */
  var track = document.querySelector("[data-ticker]");
  if (track) {
    var band = track.parentElement;
    var SET = 6; /* words in one set */
    var setHTML = Array.prototype.slice.call(track.children, 0, SET)
      .map(function (el) { return el.outerHTML; }).join("");
    var perHalf = Math.round(track.children.length / SET / 2);
    var fillTicker = function () {
      var setW = 0;
      for (var i = 0; i < SET && i < track.children.length; i++) setW += track.children[i].getBoundingClientRect().width;
      if (!setW || !band.offsetWidth) return;
      /* each half must be at least as wide as the band, so the loop never shows an empty end */
      var need = Math.max(1, Math.ceil(band.offsetWidth / setW));
      if (need === perHalf) return;
      perHalf = need;
      var html = "";
      for (var j = 0; j < need * 2; j++) html += setHTML;
      track.innerHTML = html;
      track.style.setProperty("--sets", need);
    };
    fillTicker();
    if ("ResizeObserver" in window) {
      /* band: window resizes; track: the display font finishing loading */
      var tickerRo = new ResizeObserver(fillTicker);
      tickerRo.observe(band);
      tickerRo.observe(track);
    } else {
      window.addEventListener("resize", fillTicker);
    }
  }

  /* ---------- Toast + copy email ---------- */
  var toast;
  function showToast(message) {
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "toast";
      toast.setAttribute("role", "status");
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(function () { toast.classList.remove("is-visible"); }, 2200);
  }

  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy");
      var fallback = function () { window.location.href = "mailto:" + text; };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { showToast("Email address copied"); }, fallback);
      } else {
        fallback();
      }
    });
  });

  /* ---------- Gameplay video: play while on screen, sound on request ---------- */
  document.querySelectorAll("video[data-autoplay]").forEach(function (video) {
    var soundBtn = video.parentElement.querySelector("[data-sound]");
    var wantsPlay = false;

    function play() {
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
    }

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        var on = entries[0].isIntersecting;
        if (on && (!reduceMotion.matches || wantsPlay)) {
          if (video.preload === "none") video.preload = "auto";
          play();
        } else if (!on) {
          video.pause();
        }
      }, { threshold: 0.35 }).observe(video);
    }

    if (soundBtn) {
      soundBtn.addEventListener("click", function () {
        var turnOn = video.muted;
        video.muted = !turnOn;
        wantsPlay = true;
        if (video.paused) play();
        soundBtn.setAttribute("aria-pressed", String(turnOn));
        soundBtn.setAttribute("aria-label", turnOn ? "Turn sound off" : "Turn sound on");
      });
    }
  });

  /* ---------- Screenshot rail arrows ---------- */
  /* every game has a rail of its own, with its own arrows */
  Array.prototype.forEach.call(document.querySelectorAll("[data-rail]"), function (rail) {
    var group = rail.closest(".shots") || document;
    var prev = group.querySelector("[data-rail-prev]");
    var next = group.querySelector("[data-rail-next]");
    var step = function () {
      var item = rail.querySelector(".shot");
      return item ? (item.getBoundingClientRect().width + 16) * 2 : rail.clientWidth * 0.8;
    };
    var nav = prev ? prev.parentElement : null;
    var updateArrows = function () {
      if (!prev || !next) return;
      var max = rail.scrollWidth - rail.clientWidth - 2;
      if (nav) nav.hidden = max <= 0;
      prev.disabled = rail.scrollLeft <= 2;
      next.disabled = rail.scrollLeft >= max;
    };
    if (prev) prev.addEventListener("click", function () { rail.scrollBy({ left: -step(), behavior: "smooth" }); });
    if (next) next.addEventListener("click", function () { rail.scrollBy({ left: step(), behavior: "smooth" }); });
    rail.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);
    updateArrows();

    /* drag to scroll with a mouse (touch already swipes natively) */
    var drag = null;
    rail.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      drag = { x: e.clientX, left: rail.scrollLeft, moved: false };
    });
    window.addEventListener("pointermove", function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 5) {
        drag.moved = true;
        rail.classList.add("is-dragging");
      }
      if (drag.moved) rail.scrollLeft = drag.left - dx;
    });
    window.addEventListener("pointerup", function () {
      if (!drag) return;
      var moved = drag.moved;
      drag = null;
      if (!moved) return;
      /* snap to the nearest shot, then let clicks through again */
      var item = rail.querySelector(".shot");
      var w = item ? item.getBoundingClientRect().width + parseFloat(getComputedStyle(rail).columnGap || 16) : 1;
      rail.classList.remove("is-dragging");
      rail.scrollTo({ left: Math.round(rail.scrollLeft / w) * w, behavior: "smooth" });
    });
    rail.addEventListener("dragstart", function (e) { e.preventDefault(); });
  });

  /* ---------- Screenshot viewer ---------- */
  var box = document.querySelector("[data-lightbox]");
  var shots = Array.prototype.slice.call(document.querySelectorAll("[data-shot]"));
  if (box && shots.length && typeof box.showModal === "function") {
    var img = box.querySelector("[data-lb-img]");
    var cap = box.querySelector("[data-lb-cap]");
    var current = 0;
    /* the arrows stay inside the pictures of one game */
    var all = shots;

    var show = function (i) {
      current = (i + shots.length) % shots.length;
      var btn = shots[current];
      var thumb = btn.querySelector("img");
      var fig = btn.closest("figure");
      var caption = fig ? fig.querySelector("figcaption") : null;
      if (thumb) {
        img.width = thumb.width >= thumb.height ? 1600 : 900;
        img.height = Math.round((img.width * thumb.getAttribute("height")) / thumb.getAttribute("width"));
      }
      img.src = btn.getAttribute("data-shot");
      img.alt = thumb ? thumb.alt : "";
      cap.textContent = caption ? caption.firstChild.textContent + " · " + caption.querySelector("span").textContent : "";
    };

    all.forEach(function (btn) {
      var thumb = btn.querySelector("img");
      btn.setAttribute("aria-label", "View bigger: " + (thumb ? thumb.alt : "screenshot"));
      btn.addEventListener("click", function () {
        var rail = btn.closest("[data-rail]");
        shots = rail ? Array.prototype.slice.call(rail.querySelectorAll("[data-shot]")) : all;
        show(shots.indexOf(btn));
        box.showModal();
      });
    });

    box.querySelector("[data-lb-close]").addEventListener("click", function () { box.close(); });
    box.querySelector("[data-lb-prev]").addEventListener("click", function () { show(current - 1); });
    box.querySelector("[data-lb-next]").addEventListener("click", function () { show(current + 1); });
    box.addEventListener("click", function (e) {
      if (e.target === box || e.target.hasAttribute("data-lb-stage")) box.close();
    });
    box.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(current - 1);
      if (e.key === "ArrowRight") show(current + 1);
    });

    /* swipe on phones */
    var startX = null;
    box.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
    box.addEventListener("touchend", function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
      startX = null;
    });
  }

  /* ---------- Table of contents: highlight the current section ---------- */
  var tocLinks = document.querySelectorAll(".toc a[href^='#']");
  if (tocLinks.length && "IntersectionObserver" in window) {
    var byId = {};
    tocLinks.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var tocIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          tocLinks.forEach(function (a) { a.classList.remove("is-active"); });
          var link = byId[entry.target.id];
          if (link) link.classList.add("is-active");
        }
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    Object.keys(byId).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) tocIo.observe(section);
    });
  }
})();
