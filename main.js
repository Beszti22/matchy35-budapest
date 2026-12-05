(function () {
  "use strict";

  const STORAGE_KEY = "matchy35_lang";
  let currentLang = localStorage.getItem(STORAGE_KEY) || "hu";
  if (currentLang !== "hu" && currentLang !== "en") {
    currentLang = "hu";
  }

  const state = {
    base: "strawberry",
    milk: "oat",
    sweet: "50",
    lightboxIndex: 0
  };

  function getDict(lang) {
    return (window.MATCHY_I18N && window.MATCHY_I18N[lang]) || {};
  }

  function updateHoursBadge(lang) {
    const badge = document.getElementById("live-hours-badge");
    if (!badge) return;
    const dict = getDict(lang);
    try {
      const nowBp = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Budapest" }));
      const hour = nowBp.getHours();
      const key = hour >= 9 && hour < 21 ? "hero.badgeOpen" : "hero.badgeMorning";
      badge.setAttribute("data-i18n", key);
      if (dict[key]) badge.textContent = dict[key];
    } catch (_) {
      if (dict["hero.badgeMorning"]) badge.textContent = dict["hero.badgeMorning"];
    }
  }

  function updateCupOrderText() {
    const dict = getDict(currentLang);
    const phraseEl = document.getElementById("cup-order-phrase");
    if (!phraseEl) return;

    const baseText = dict["custom.base." + state.base] || state.base;
    const milkText = dict["custom.milk." + state.milk] || state.milk;
    const sweetText = dict["custom.sweet." + state.sweet] || state.sweet;
    const prefix = currentLang === "en" ? "Iced " : "Jeges ";
    phraseEl.textContent = `${prefix}${baseText} + ${milkText} · ${sweetText}`;
  }

  function applyLanguage(lang) {
    currentLang = lang;
    localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.lang = lang;

    const dict = getDict(lang);
    if (dict["meta.title"]) document.title = dict["meta.title"];

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && dict["meta.description"]) {
      metaDesc.setAttribute("content", dict["meta.description"]);
    }

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) {
        el.textContent = dict[key];
      }
    });

    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const key = el.getAttribute("data-i18n-aria");
      if (dict[key]) {
        el.setAttribute("aria-label", dict[key]);
      }
    });

    document.querySelectorAll("[data-i18n-alt]").forEach((el) => {
      const key = el.getAttribute("data-i18n-alt");
      if (dict[key]) {
        el.setAttribute("alt", dict[key]);
      }
    });

    const langBtn = document.getElementById("lang-toggle");
    if (langBtn) {
      langBtn.textContent = lang === "hu" ? "EN" : "HU";
    }

    updateHoursBadge(lang);
    updateCupOrderText();
  }

  function initNavigation() {
    const menuToggle = document.getElementById("menu-toggle");
    const langToggle = document.getElementById("lang-toggle");

    function closeNav() {
      document.documentElement.classList.remove("nav-open");
      document.body.classList.remove("nav-open");
      if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");
    }

    if (menuToggle) {
      menuToggle.addEventListener("click", () => {
        const isOpen = document.body.classList.toggle("nav-open");
        document.documentElement.classList.toggle("nav-open", isOpen);
        menuToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      });
    }

    document.querySelectorAll(".mobile-link").forEach((link) => {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && document.body.classList.contains("nav-open")) {
        closeNav();
      }
    });

    if (langToggle) {
      langToggle.addEventListener("click", () => {
        applyLanguage(currentLang === "hu" ? "en" : "hu");
      });
    }
  }

  function initMenuFilter() {
    const buttons = document.querySelectorAll(".filter-btn");
    const cards = document.querySelectorAll(".menu-card");

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-filter");
        buttons.forEach((b) => b.classList.toggle("is-active", b === btn));

        cards.forEach((card) => {
          const cat = card.getAttribute("data-category");
          const match = filter === "all" || cat === filter;
          card.hidden = !match;
        });
      });
    });
  }

  function reducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function triggerPour() {
    const wrap = document.getElementById("cup-wrap");
    if (!wrap || reducedMotion()) return;
    wrap.classList.remove("is-pouring");
    void wrap.offsetWidth;
    wrap.classList.add("is-pouring");
  }

  function initTide() {
    const tide = document.getElementById("matcha-tide");
    if (!tide) return;
    function update() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      tide.style.height = p < 0.03 ? "0" : (6 + p * 24) + "vh";
    }
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  function initTilt() {
    const visual = document.querySelector(".hero-visual");
    const frame = document.querySelector(".hero-photo-frame");
    if (!visual || !frame || reducedMotion() || !window.matchMedia("(hover: hover)").matches) return;
    visual.addEventListener("mousemove", (e) => {
      const r = visual.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      frame.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg)`;
    });
    visual.addEventListener("mouseleave", () => {
      frame.style.transform = "";
    });
  }

  function initPourOnView() {
    const section = document.getElementById("customize");
    if (!section || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((en) => en.isIntersecting)) {
        triggerPour();
        io.disconnect();
      }
    }, { threshold: 0.35 });
    io.observe(section);
  }

  function initCustomizer() {
    const botLayer = document.getElementById("cup-layer-bot");
    const midLayer = document.getElementById("cup-layer-mid");

    document.querySelectorAll(".choice-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const group = btn.getAttribute("data-group");
        const val = btn.getAttribute("data-val");
        const color = btn.getAttribute("data-color");

        document.querySelectorAll(`.choice-btn[data-group="${group}"]`).forEach((sibling) => {
          sibling.classList.toggle("is-selected", sibling === btn);
        });

        state[group] = val;
        if (group === "base" && botLayer && color) {
          botLayer.style.backgroundColor = color;
          botLayer.style.height = val === "pure" ? "12%" : "26%";
        }
        if (group === "milk" && midLayer && color) {
          midLayer.style.backgroundColor = color;
        }
        updateCupOrderText();
        triggerPour();
      });
    });
  }

  function initLightbox() {
    const lightbox = document.getElementById("lightbox");
    const lbImg = document.getElementById("lightbox-img");
    const lbCap = document.getElementById("lightbox-caption");
    const items = Array.from(document.querySelectorAll(".gallery-item"));
    if (!lightbox || !lbImg || !items.length) return;

    let touchStartX = 0;

    function showSlide(idx) {
      state.lightboxIndex = (idx + items.length) % items.length;
      const item = items[state.lightboxIndex];
      const img = item.querySelector("img");
      const cap = item.querySelector(".gallery-caption");
      if (img) {
        lbImg.src = img.getAttribute("src");
        lbImg.alt = img.getAttribute("alt") || "";
      }
      if (lbCap && cap) {
        lbCap.textContent = cap.textContent;
      }
    }

    function openLightbox(idx) {
      showSlide(idx);
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
    }

    function closeLightbox() {
      lightbox.hidden = true;
      document.body.style.overflow = "";
    }

    items.forEach((item, idx) => {
      item.addEventListener("click", () => openLightbox(idx));
    });

    document.getElementById("lightbox-close")?.addEventListener("click", closeLightbox);
    document.getElementById("lightbox-prev")?.addEventListener("click", () => showSlide(state.lightboxIndex - 1));
    document.getElementById("lightbox-next")?.addEventListener("click", () => showSlide(state.lightboxIndex + 1));

    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", (e) => {
      if (lightbox.hidden) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showSlide(state.lightboxIndex - 1);
      if (e.key === "ArrowRight") showSlide(state.lightboxIndex + 1);
    });

    lightbox.addEventListener("touchstart", (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    lightbox.addEventListener("touchend", (e) => {
      const diff = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(diff) > 45) {
        showSlide(diff > 0 ? state.lightboxIndex - 1 : state.lightboxIndex + 1);
      }
    }, { passive: true });
  }

  function initAnimations() {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || typeof window.gsap === "undefined") return;

    if (window.ScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);
    }

    window.gsap.from(".hero-anim", {
      opacity: 0,
      y: 18,
      duration: 0.65,
      stagger: 0.08,
      ease: "expo.out"
    });

    window.gsap.from(".hero-visual", {
      opacity: 0,
      scale: 0.96,
      duration: 0.75,
      delay: 0.15,
      ease: "power2.out"
    });

    if (window.ScrollTrigger) {
      document.querySelectorAll(".reveal-up").forEach((el) => {
        window.gsap.from(el, {
          opacity: 0,
          y: 16,
          duration: 0.45,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            toggleActions: "play none none none"
          }
        });
      });

      window.gsap.from(".menu-card", {
        opacity: 0,
        y: 16,
        scale: 0.96,
        duration: 0.4,
        stagger: { each: 0.05, from: "start" },
        ease: "back.out(1.2)",
        scrollTrigger: {
          trigger: ".menu-grid",
          start: "top 86%",
          toggleActions: "play none none none"
        }
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyLanguage(currentLang);
    initNavigation();
    initMenuFilter();
    initCustomizer();
    initTide();
    initTilt();
    initPourOnView();
    initLightbox();
    initAnimations();
  });
})();
