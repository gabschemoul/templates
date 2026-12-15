/* =========================================================
   TEMPLATE ARTISAN · motion design (porté de Delta Elec)
   GSAP 3 + ScrollTrigger. Tout reste lisible sans JS.
   ========================================================= */
(function () {
  "use strict";
  window.__motion = true;
  var doc = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Header : état au défilement ---------- */
  var nav = document.querySelector(".nav");
  var onScroll = function () { if (nav) nav.classList.toggle("is-scrolled", window.scrollY > 12); };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---------- Halo au survol des cartes ---------- */
  $$(".card").forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", (e.clientX - r.left) + "px");
      card.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  /* ---------- FAQ : un seul ouvert + animation de hauteur ---------- */
  $$(".faq-grid").forEach(function (faq) {
    var items = $$("details.q", faq);
    items.forEach(function (d) {
      var sum = d.querySelector("summary"), body = d.querySelector("p");
      sum.addEventListener("click", function (e) {
        e.preventDefault();
        var open = d.hasAttribute("open");
        items.forEach(function (o) { if (o !== d && o.hasAttribute("open")) close(o); });
        if (open) close(d); else openIt(d);
      });
      function openIt(el) {
        el.setAttribute("open", ""); var p = el.querySelector("p"); if (reduce) return;
        var h = p.scrollHeight; p.style.overflow = "hidden"; p.style.height = "0px"; p.style.opacity = "0";
        requestAnimationFrame(function () { p.style.transition = "height .5s cubic-bezier(.2,.8,.2,1), opacity .5s"; p.style.height = h + "px"; p.style.opacity = "1"; });
        setTimeout(function () { p.style.height = ""; p.style.overflow = ""; p.style.transition = ""; }, 520);
      }
      function close(el) {
        var p = el.querySelector("p"); if (reduce) { el.removeAttribute("open"); return; }
        p.style.overflow = "hidden"; p.style.height = p.scrollHeight + "px";
        requestAnimationFrame(function () { p.style.transition = "height .4s cubic-bezier(.2,.8,.2,1), opacity .3s"; p.style.height = "0px"; p.style.opacity = "0"; });
        setTimeout(function () { el.removeAttribute("open"); p.style.height = ""; p.style.opacity = ""; p.style.overflow = ""; p.style.transition = ""; }, 420);
      }
      void body;
    });
  });

  /* ---------- Marques : projecteur qui passe d'une marque à l'autre ---------- */
  $$(".brand-row").forEach(function (row) {
    var tiles = $$(".brand", row), k = -1, timer = null, hover = false;
    if (!tiles.length) return;
    var step = function () { if (hover || document.hidden) return; tiles.forEach(function (t) { t.classList.remove("is-lit"); }); k = (k + 1) % tiles.length; tiles[k].classList.add("is-lit"); };
    row.addEventListener("pointerenter", function () { hover = true; tiles.forEach(function (t) { t.classList.remove("is-lit"); }); });
    row.addEventListener("pointerleave", function () { hover = false; });
    new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { if (!timer) { step(); timer = setInterval(step, reduce ? 4000 : 2400); } }
      else if (timer) { clearInterval(timer); timer = null; }
    }, { threshold: 0.3 }).observe(row);
  });

  /* ---------- Sans GSAP (ou mouvement réduit) : affichage simple ---------- */
  if (!hasGsap || reduce) {
    var ld = document.querySelector(".loader"); if (ld) ld.remove();
    doc.classList.add("no-motion");
    $$(".dial2 .bar").forEach(function (b) { b.style.strokeDashoffset = "75"; });
    var rio = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); rio.unobserve(e.target); } }); }, { threshold: .12 });
    $$(".rv").forEach(function (el) { rio.observe(el); });
    return;
  }

  var gsap = window.gsap, ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);
  gsap.config({ nullTargetWarn: false }); // gabarits sans 3D ni cartes flottantes : cibles absentes normales
  var lite = !window.matchMedia("(pointer: fine)").matches || window.innerWidth < 1024;
  var fine = window.matchMedia("(pointer: fine)").matches;
  gsap.defaults({ ease: "expo.out", duration: 1.2 });

  /* Hero : titre ligne par ligne, puis les éléments (après l'écran d'intro) */
  var heroLines = $$(".hero h1 .line > span");
  var loader = document.querySelector(".loader");
  var seen = false; try { seen = sessionStorage.getItem("intro-" + location.pathname) === "1"; } catch (e) {}
  var tl = gsap.timeline({ paused: true, delay: 0.05 });
  if (heroLines.length) {
    tl.fromTo(heroLines, { yPercent: 105, y: 0 }, { yPercent: 0, y: 0, duration: lite ? 0.9 : 1.3, stagger: 0.1, immediateRender: false });
    tl.fromTo(".hero [data-hero]", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1, stagger: 0.06, immediateRender: false }, "-=1");
    tl.fromTo(".hero-3d", { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 2, ease: "power3.out", immediateRender: false }, 0)
      .fromTo(".hero .float", { opacity: 0, y: 30 }, { opacity: 1, y: 0, stagger: 0.18, duration: 1.1, immediateRender: false }, "-=1.3")
      .to(".dial2 .bar", { strokeDashoffset: 151 - 151 * 0.5, duration: 1.6, ease: "power2.inOut" }, "-=0.8");
    if (!lite) gsap.to(".hero-copy", { yPercent: -12, opacity: 0.2, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".fc-guarantee", { y: -60, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".fc-timer", { y: -110, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  } else {
    if (document.querySelector("[data-hero]")) gsap.set("[data-hero]", { opacity: 1 });
  }
  if (loader && !seen && !lite) {
    try { sessionStorage.setItem("intro-" + location.pathname, "1"); } catch (e) {}
    var cnt = { v: 0 }, cEl = loader.querySelector(".loader-count");
    var il = gsap.timeline({ onComplete: function () { loader.remove(); } });
    il.to(".lm-c", { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut" }, 0)
      .to(".lm-w *", { strokeDashoffset: 0, duration: 0.7, ease: "power2.inOut" }, 0.3)
      .to(cnt, { v: 100, duration: 1.05, ease: "power2.inOut", onUpdate: function () { cEl.textContent = Math.round(cnt.v); } }, 0)
      .to(".loader-bar span", { scaleX: 1, duration: 1.05, ease: "power2.inOut" }, 0)
      .from(".loader-word", { opacity: 0, y: 14, duration: 0.6 }, 0.3)
      .to(".loader-mark", { scale: 1.08, filter: "drop-shadow(0 0 24px rgba(var(--accent-rgb),.9))", duration: 0.3, ease: "power2.out" }, 1.0)
      .to(".loader-inner", { opacity: 0, y: -30, duration: 0.4, ease: "power2.in" }, 1.2)
      .add(function () { tl.play(); }, 1.3)
      .to(loader, { clipPath: "inset(0 0 100% 0)", duration: 0.85, ease: "expo.inOut" }, 1.3);
  } else { if (loader) loader.remove(); tl.play(); }

  /* Titres : révélation mot à mot */
  function splitWords(el) {
    Array.prototype.slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var frag = document.createDocumentFragment();
        n.textContent.split(/([ \t\n\r]+)/).forEach(function (part) {
          if (!part) return;
          if (/^[ \t\n\r]+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
          var w = document.createElement("span"); w.className = "split-w";
          var i = document.createElement("span"); i.textContent = part; w.appendChild(i); frag.appendChild(w);
        });
        n.parentNode.replaceChild(frag, n);
      } else if (n.nodeType === 1 && n.tagName !== "BR" && n.tagName.toLowerCase() !== "svg" && !n.hasAttribute("data-count")) splitWords(n);
    });
  }
  $$(".h2, .cta-final h2, .page-hero .h1").forEach(function (h) {
    h.classList.remove("rv");
    splitWords(h);
    var words = h.querySelectorAll(".split-w > span");
    ST.create({ trigger: h, start: "top 90%", once: true, onEnter: function () { gsap.to(words, { y: 0, yPercent: 0, duration: 1.1, stagger: 0.035, ease: "expo.out" }); } });
  });

  /* Boutons magnétiques */
  if (fine) $$(".hero-actions .btn, .cta-final .btn, .big-tel, .nav-cta .btn-accent, .faq-grid .btn, .real-grid .btn").forEach(function (b) {
    var qx = gsap.quickTo(b, "x", { duration: 0.6, ease: "power3.out" }), qy = gsap.quickTo(b, "y", { duration: 0.6, ease: "power3.out" });
    b.addEventListener("pointermove", function (e) { var r = b.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * 0.22); qy((e.clientY - r.top - r.height / 2) * 0.35); });
    b.addEventListener("pointerleave", function () { qx(0); qy(0); });
  });

  /* Révélations groupées par parent (décalage naturel) */
  var groups = new Map();
  $$(".rv").forEach(function (el) { var k = el.parentElement; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(el); });
  groups.forEach(function (els) {
    ST.batch(els, { start: "top 88%", once: true, onEnter: function (batch) {
      batch.forEach(function (el, i) {
        if (el.classList.contains("ph") && !el.closest(".gallery")) gsap.fromTo(el, { opacity: 1, y: 0, clipPath: "inset(100% 0 0 0 round 24px)" }, { clipPath: "inset(0% 0 0 0 round 24px)", duration: 1.5, delay: i * 0.08 });
        else gsap.to(el, { opacity: 1, y: 0, duration: 1.1, delay: i * 0.08 });
      });
    } });
  });

  /* Compteurs */
  $$("[data-count]").forEach(function (el) {
    var end = parseFloat(el.getAttribute("data-count")), dec = (el.getAttribute("data-count").split(".")[1] || "").length, obj = { v: 0 };
    if (!dec && end >= 1900 && end <= 2100) return; // une année s'affiche telle quelle, sans défiler depuis 0
    ST.create({ trigger: el, start: "top 92%", once: true, onEnter: function () {
      gsap.fromTo(obj, { v: 0 }, { v: end, duration: 2, ease: "power3.out", onUpdate: function () { el.textContent = obj.v.toFixed(dec).replace(".", ","); } });
    } });
  });

  /* Étapes : ligne de courant au scroll */
  $$(".timeline").forEach(function (steps) {
    gsap.to(steps.querySelector(".progress"), { scaleY: 1, ease: "none", scrollTrigger: { trigger: steps, start: "top 70%", end: "bottom 60%", scrub: 0.6 } });
    $$("li", steps).forEach(function (s) { ST.create({ trigger: s, start: "top 65%", onEnter: function () { s.classList.add("is-on"); }, onLeaveBack: function () { s.classList.remove("is-on"); } }); });
  });

  /* Mot géant du footer : lettre par lettre + parallaxe */
  var fw = document.querySelector(".footer-word");
  if (fw) {
    fw.innerHTML = fw.textContent.split("").map(function (ch) { return '<span class="fw-l">' + (ch === " " ? "&nbsp;" : ch) + "</span>"; }).join("");
    gsap.from(fw.querySelectorAll(".fw-l"), { yPercent: 100, opacity: 0, stagger: 0.04, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: fw, start: "top 98%", once: true } });
  }

  /* Légère parallaxe des visuels */
  if (!lite) $$(".text-img .ph, .bento > .ph, .hero-photo").forEach(function (el) {
    gsap.fromTo(el, { backgroundPosition: "50% 40%" }, { backgroundPosition: "50% 60%", ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
  });

  /* Curseur personnalisé (ordinateur) */
  if (fine) {
    var cur = document.createElement("div"); cur.className = "cursor"; cur.innerHTML = '<span class="cursor-label"></span>';
    var dot = document.createElement("div"); dot.className = "cursor-dot";
    document.body.appendChild(cur); document.body.appendChild(dot);
    cur.style.opacity = 0; dot.style.opacity = 0; var curShown = false;
    var cx = gsap.quickTo(cur, "x", { duration: 0.55, ease: "power3.out" }), cy = gsap.quickTo(cur, "y", { duration: 0.55, ease: "power3.out" });
    var dx = gsap.quickTo(dot, "x", { duration: 0.12 }), dy = gsap.quickTo(dot, "y", { duration: 0.12 });
    window.addEventListener("pointermove", function (e) { if (!curShown) { curShown = true; gsap.set([cur, dot], { x: e.clientX, y: e.clientY }); cur.style.opacity = ""; dot.style.opacity = ""; } cx(e.clientX); cy(e.clientY); dx(e.clientX); dy(e.clientY); }, { passive: true });
    var label = cur.querySelector(".cursor-label");
    document.addEventListener("pointerover", function (e) {
      var t = e.target.closest("a, button, .ba, summary, label, .cm, .gallery .ph");
      cur.classList.toggle("is-hover", !!t);
      var txt = "";
      if (t) { if (t.matches('a[href^="tel:"]')) txt = "Appeler"; else if (t.matches(".ba")) txt = "Glisser"; else if (t.matches(".gallery .ph")) txt = "Voir"; else if (t.matches(".cm")) txt = "Choisir"; }
      label.textContent = txt; cur.classList.toggle("has-label", !!txt);
    });
    document.addEventListener("pointerleave", function () { cur.style.opacity = 0; dot.style.opacity = 0; });
    document.addEventListener("pointerenter", function () { cur.style.opacity = ""; dot.style.opacity = ""; });
  }

  /* Cartes : inclinaison 3D au survol */
  if (fine) $$(".card, .price-card, .engage > div, .bento .tile, .seg .tile, .cards4 .tile").forEach(function (card) {
    var rx = gsap.quickTo(card, "rotationX", { duration: 0.6, ease: "power3.out" }), ry = gsap.quickTo(card, "rotationY", { duration: 0.6, ease: "power3.out" });
    gsap.set(card, { transformPerspective: 900 });
    card.addEventListener("pointermove", function (e) { var r = card.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 7); rx(-((e.clientY - r.top) / r.height - 0.5) * 7); });
    card.addEventListener("pointerleave", function () { rx(0); ry(0); });
  });

  /* Bandeau : vitesse et inclinaison pilotées par le scroll */
  var track = document.querySelector(".marquee-track");
  if (track) {
    track.style.animation = "none";
    var x = 0, dir = -1, mqOn = true, skew = gsap.quickTo(track, "skewX", { duration: 0.4, ease: "power3.out" });
    ST.create({ trigger: track, start: "top bottom", end: "bottom top", onToggle: function (self) { mqOn = self.isActive; } });
    ST.create({ onUpdate: function (self) { if (!mqOn) return; var v = self.getVelocity(); dir = v < 0 ? 1 : -1; skew(gsap.utils.clamp(-10, 10, -v / 250)); x += dir * Math.min(Math.abs(v) / 120, 18); } });
    gsap.ticker.add(function () { if (!mqOn) return; var half = track.scrollWidth / 2; x += dir * 0.6; if (x <= -half) x += half; if (x > 0) x -= half; gsap.set(track, { x: x }); });
  }

  /* Galerie : inclinaison selon la vitesse de défilement horizontal */
  $$(".gallery").forEach(function (strip) {
    if (lite) return;
    var last = strip.scrollLeft, items = strip.querySelectorAll(".ph"), sk = 0, running = false;
    var tick = function () { var v = strip.scrollLeft - last; last = strip.scrollLeft; sk += (gsap.utils.clamp(-8, 8, v * 0.4) - sk) * 0.15; gsap.set(items, { skewX: -sk }); if (Math.abs(sk) < 0.01 && v === 0) { gsap.set(items, { skewX: 0 }); gsap.ticker.remove(tick); running = false; } };
    strip.addEventListener("scroll", function () { if (!running) { running = true; gsap.ticker.add(tick); } }, { passive: true });
  });

  /* Sections sombres : ligne de courant qui se dessine en haut de section */
  $$(".section.dark, .section.darker, .zv").forEach(function (sec) {
    var line = document.createElement("span"); line.className = "current-line"; sec.appendChild(line);
    gsap.fromTo(line, { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: sec, start: "top 85%", end: "top 15%", scrub: 0.6 } });
  });

  window.addEventListener("load", function () { ST.refresh(); });
})();
