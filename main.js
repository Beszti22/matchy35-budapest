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

  let cupPourTrigger = null;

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
    if (reducedMotion()) return;
    if (cupPourTrigger) cupPourTrigger();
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
    document.querySelectorAll(".choice-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const group = btn.getAttribute("data-group");
        const val = btn.getAttribute("data-val");

        document.querySelectorAll(`.choice-btn[data-group="${group}"]`).forEach((sibling) => {
          sibling.classList.toggle("is-selected", sibling === btn);
        });

        state[group] = val;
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

  function initCupCanvas() {
    const wrap = document.getElementById("cup-wrap");
    const canvas = document.getElementById("cup-canvas");
    const frame = wrap ? wrap.querySelector(".cup-glass-frame") : null;
    if (!wrap || !canvas || !canvas.getContext || !frame) return;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0, t = 0, rafId = null, running = false;
    let glassX = 0, glassY = 0, glassW = 0, glassH = 0;
    let pourStart = null;

    const BASE_VAR = { strawberry: "--layer-strawberry", salted: "--layer-salted", mango: "--layer-mango", pure: "--layer-matcha" };
    const MILK_VAR = { oat: "--layer-milk", whole: "--layer-whole", coconut: "--layer-coconut", soda: "--layer-soda" };

    function cssVar(name, fallback) {
      const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
      return v || fallback;
    }

    function measure() {
      const hostRect = wrap.getBoundingClientRect();
      const frameRect = frame.getBoundingClientRect();
      w = hostRect.width;
      h = hostRect.height;
      glassX = frameRect.left - hostRect.left;
      glassY = frameRect.top - hostRect.top;
      glassW = frameRect.width;
      glassH = frameRect.height;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function roundedRectPath(x, y, width, height, rTL, rTR, rBR, rBL) {
      ctx.beginPath();
      ctx.moveTo(x + rTL, y);
      ctx.lineTo(x + width - rTR, y);
      ctx.arcTo(x + width, y, x + width, y + rTR, rTR);
      ctx.lineTo(x + width, y + height - rBR);
      ctx.arcTo(x + width, y + height, x + width - rBR, y + height, rBR);
      ctx.lineTo(x + rBL, y + height);
      ctx.arcTo(x, y + height, x, y + height - rBL, rBL);
      ctx.lineTo(x, y + rTL);
      ctx.arcTo(x, y, x + rTL, y, rTL);
      ctx.closePath();
    }

    function easeOutCubic(x) {
      return 1 - Math.pow(1 - x, 3);
    }

    function layerProgress(delay, dur, elapsed) {
      if (elapsed == null) return 0;
      const f = (elapsed - delay) / dur;
      return easeOutCubic(Math.max(0, Math.min(1, f)));
    }

    function drawFrame() {
      t += 0.016;
      ctx.clearRect(0, 0, w, h);
      if (w < 1 || h < 1 || glassW < 1) {
        if (running) rafId = requestAnimationFrame(drawFrame);
        return;
      }

      const elapsed = pourStart != null ? (performance.now() - pourStart) / 1000 : null;
      const botP = layerProgress(0.15, 0.7, elapsed);
      const midP = layerProgress(0.45, 0.7, elapsed);
      const topP = layerProgress(0.8, 0.7, elapsed);

      const baseColor = cssVar(BASE_VAR[state.base] || "--layer-strawberry", "#c9335a");
      const milkColor = cssVar(MILK_VAR[state.milk] || "--layer-milk", "#f7f3e8");
      const matchaColor = cssVar("--layer-matcha", "#2e6f40");

      const isPureBase = state.base === "pure";
      const baseFinalH = glassH * (isPureBase ? 0.12 : 0.26);
      const milkFinalH = glassH * 0.38;
      const matchaFinalH = glassH * (isPureBase ? 0.5 : 0.36);

      const curBaseH = baseFinalH * botP;
      const curMilkH = milkFinalH * midP;
      const curMatchaH = matchaFinalH * topP;

      const glassBottom = glassY + glassH;
      const baseTop = glassBottom - curBaseH;
      const milkTop = baseTop - curMilkH;
      const matchaTop = milkTop - curMatchaH;
      const liquidTop = curMatchaH > 0.5 ? matchaTop : (curMilkH > 0.5 ? milkTop : baseTop);
      const liquidTotalH = curBaseH + curMilkH + curMatchaH;

      ctx.save();
      roundedRectPath(glassX, glassY, glassW, glassH, 8, 8, 27, 27);
      ctx.clip();

      if (curBaseH > 0.4) {
        ctx.fillStyle = baseColor;
        ctx.fillRect(glassX, baseTop, glassW, curBaseH + 2);
      }
      if (curMilkH > 0.4) {
        ctx.fillStyle = milkColor;
        ctx.fillRect(glassX, milkTop, glassW, curMilkH + 2);
      }
      if (curMatchaH > 0.4) {
        ctx.fillStyle = matchaColor;
        ctx.fillRect(glassX, matchaTop, glassW, curMatchaH + 2);
      }

      function seam(y, colorTop, colorBottom) {
        const grad = ctx.createLinearGradient(0, y - 5, 0, y + 5);
        grad.addColorStop(0, colorTop);
        grad.addColorStop(1, colorBottom);
        ctx.fillStyle = grad;
        ctx.fillRect(glassX, y - 5, glassW, 10);
      }
      if (curBaseH > 1 && curMilkH > 1) seam(baseTop, milkColor, baseColor);
      if (curMilkH > 1 && curMatchaH > 1) seam(milkTop, matchaColor, milkColor);

      if (liquidTotalH > 1) {
        ctx.beginPath();
        ctx.moveTo(glassX, liquidTop + 6);
        for (let x = 0; x <= glassW; x += 6) {
          const yy = liquidTop + Math.sin(x * 0.25 + t * 3.2) * 1.4;
          ctx.lineTo(glassX + x, yy);
        }
        ctx.lineTo(glassX + glassW, liquidTop + 6);
        ctx.closePath();
        ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
        ctx.fill();
      }

      if (liquidTotalH > 10) {
        for (let i = 0; i < 9; i++) {
          const phase = (t * 0.22 + i * 0.41) % 1;
          const bx = glassX + ((i * 37) % Math.max(glassW - 10, 1)) + 5;
          const by = glassBottom - phase * liquidTotalH * 0.92 - 3;
          if (by > liquidTop + 2 && by < glassBottom) {
            const r = 1 + 1.4 * Math.sin(i * 1.7 + t);
            ctx.beginPath();
            ctx.arc(bx, by, Math.max(r, 0.6), 0, Math.PI * 2);
            ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
            ctx.fill();
          }
        }
      }

      const gleamGrad = ctx.createLinearGradient(glassX, 0, glassX + glassW * 0.34, 0);
      gleamGrad.addColorStop(0, "rgba(255, 255, 255, 0.22)");
      gleamGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = gleamGrad;
      ctx.fillRect(glassX, glassY, glassW * 0.34, glassH);

      ctx.restore();

      if (elapsed != null && elapsed < 1.15 && liquidTotalH < glassH - 1) {
        const streamX = glassX + glassW * 0.5;
        const topY = 2;
        const targetY = liquidTop > topY ? liquidTop : glassBottom;
        const streamLen = Math.max(targetY - topY, 4);
        const segments = 14;
        const leftPts = [];
        const rightPts = [];
        for (let i = 0; i <= segments; i++) {
          const frac = i / segments;
          const y = topY + frac * streamLen;
          const halfWidth = Math.max(0.8, 3.2 * (1 - frac * 0.4));
          const wob = Math.sin(frac * 6 + t * 6) * 1.1 * frac;
          const x = streamX + wob;
          leftPts.push([x - halfWidth, y]);
          rightPts.push([x + halfWidth, y]);
        }
        ctx.beginPath();
        ctx.moveTo(leftPts[0][0], leftPts[0][1]);
        for (let i = 1; i < leftPts.length; i++) ctx.lineTo(leftPts[i][0], leftPts[i][1]);
        for (let i = rightPts.length - 1; i >= 0; i--) ctx.lineTo(rightPts[i][0], rightPts[i][1]);
        ctx.closePath();
        ctx.fillStyle = "rgba(61, 138, 83, 0.78)";
        ctx.fill();

        const rPhase = (t * 2.4) % 1;
        ctx.beginPath();
        ctx.ellipse(streamX, targetY, 4 + rPhase * 14, 1.4 + rPhase * 3.2, 0, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255, 255, 255, " + (0.5 * (1 - rPhase)) + ")";
        ctx.lineWidth = 1;
        ctx.stroke();

        for (let i = 0; i < 3; i++) {
          const sphase = (t * 3 + i * 0.3) % 1;
          const spread = (i - 1) * 4;
          const localT = sphase * 0.3;
          const sx = streamX + spread;
          const sy = targetY - (30 * localT - 220 * localT * localT);
          if (sy < targetY) {
            ctx.beginPath();
            ctx.arc(sx, sy, 1, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(255, 255, 255, " + Math.max(0, 1 - sphase) * 0.6 + ")";
            ctx.fill();
          }
        }
      }

      if (running) rafId = requestAnimationFrame(drawFrame);
    }

    function start() {
      if (running) return;
      running = true;
      measure();
      rafId = requestAnimationFrame(drawFrame);
    }

    function stop() {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    }

    window.addEventListener("resize", () => {
      measure();
    }, { passive: true });

    if (reducedMotion()) {
      measure();
      pourStart = -9999;
      drawFrame();
      return;
    }

    cupPourTrigger = function () {
      pourStart = performance.now();
      start();
    };

    measure();
    drawFrame();

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) start();
          else stop();
        });
      }, { threshold: 0.05 });
      io.observe(wrap);
    }
  }

  function initHeroPourCanvas() {
    const canvas = document.getElementById("pour-canvas");
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext("2d");
    const host = canvas.parentElement;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0, t = 0, rafId = null, running = false;

    function resize() {
      const rect = host.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawFrame() {
      t += 0.016;
      ctx.clearRect(0, 0, w, h);
      if (w < 1 || h < 1) {
        if (running) rafId = requestAnimationFrame(drawFrame);
        return;
      }

      const showStream = w >= 1024;
      const streamX = w * 0.54;
      const poolTop = h * 0.8;

      // Pool surface: wavy top edge, soft depth gradient
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, poolTop);
      const waveAmp = 5;
      for (let x = 0; x <= w; x += 24) {
        const y = poolTop + Math.sin(x * 0.018 + t * 1.1) * waveAmp + Math.sin(x * 0.05 - t * 0.6) * 2;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      const poolGrad = ctx.createLinearGradient(0, poolTop, 0, h);
      poolGrad.addColorStop(0, "rgba(74, 150, 92, 0.26)");
      poolGrad.addColorStop(1, "rgba(22, 64, 36, 0.20)");
      ctx.fillStyle = poolGrad;
      ctx.fill();
      ctx.clip();

      // Shimmering light glints drifting across the surface
      for (let i = 0; i < 7; i++) {
        const gx = ((i / 7) * w + Math.sin(t * 0.35 + i * 1.7) * 36 + w) % w;
        const gy = poolTop + 10 + ((i * 37) % Math.max(h - poolTop - 10, 1));
        const glint = 0.05 + 0.055 * Math.sin(t * 1.8 + i * 2.1);
        ctx.beginPath();
        ctx.ellipse(gx, gy, 20, 2.4, -0.2, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(210, 236, 196, " + Math.max(glint, 0) + ")";
        ctx.fill();
      }
      ctx.restore();

      if (showStream) {
        const topY = -6;
        const streamLen = poolTop - topY;
        const segments = 36;
        const leftPts = [];
        const rightPts = [];
        for (let i = 0; i <= segments; i++) {
          const frac = i / segments;
          const y = topY + frac * streamLen;
          const baseHalfWidth = 7.5 * (1 - frac * 0.58);
          const neck = 1 + 0.16 * Math.sin(frac * 15 - t * 5.2);
          const halfWidth = Math.max(0.9, baseHalfWidth * neck);
          const wob = Math.sin(frac * 5 + t * 2.4) * 2.2 * frac;
          const x = streamX + wob;
          leftPts.push([x - halfWidth, y]);
          rightPts.push([x + halfWidth, y]);
        }
        ctx.beginPath();
        ctx.moveTo(leftPts[0][0], leftPts[0][1]);
        for (let i = 1; i < leftPts.length; i++) ctx.lineTo(leftPts[i][0], leftPts[i][1]);
        for (let i = rightPts.length - 1; i >= 0; i--) ctx.lineTo(rightPts[i][0], rightPts[i][1]);
        ctx.closePath();
        const streamGrad = ctx.createLinearGradient(streamX - 9, 0, streamX + 9, 0);
        streamGrad.addColorStop(0, "rgba(34, 88, 52, 0.55)");
        streamGrad.addColorStop(0.45, "rgba(104, 176, 118, 0.62)");
        streamGrad.addColorStop(0.58, "rgba(72, 144, 92, 0.55)");
        streamGrad.addColorStop(1, "rgba(28, 76, 46, 0.5)");
        ctx.fillStyle = streamGrad;
        ctx.fill();

        // Droplets breaking off the thinning tail (Plateau-Rayleigh style beading)
        for (let i = 0; i < 4; i++) {
          const dphase = (t * 1.5 + i * 0.91) % 1;
          const dy = topY + streamLen * (0.8 + dphase * 0.2);
          if (dy < poolTop - 2) {
            const dx = streamX + Math.sin(dphase * 9 + i) * 2.6;
            const dr = 2.8 - dphase * 1.3;
            ctx.beginPath();
            ctx.ellipse(dx, dy, dr * 0.8, dr, 0, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(72, 144, 92, 0.55)";
            ctx.fill();
          }
        }

        // Expanding ripple rings at the impact point (perspective ellipses)
        for (let i = 0; i < 3; i++) {
          const phase = (t * 0.65 + i * 0.34) % 1;
          const alpha = (1 - phase) * 0.32;
          ctx.beginPath();
          ctx.ellipse(streamX, poolTop + 3, 12 + phase * 62, 3.5 + phase * 13, 0, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(205, 234, 190, " + Math.max(alpha, 0) + ")";
          ctx.lineWidth = 1.3;
          ctx.stroke();
        }

        // Splash droplets flung up on impact, falling back under gravity
        for (let i = 0; i < 6; i++) {
          const sphase = (t * 1.05 + i * 0.173) % 1;
          const spread = (i - 2.5) * 9;
          const localT = sphase * 0.55;
          const sx = streamX + spread * localT * 2.1;
          const sy = poolTop - (46 * localT - 170 * localT * localT);
          if (sy < poolTop) {
            const alpha = Math.max(0, 1 - sphase * 1.1) * 0.6;
            ctx.beginPath();
            ctx.arc(sx, sy, 1.5, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(222, 242, 207, " + alpha + ")";
            ctx.fill();
          }
        }
      }

      // Foam bubbles drifting up through the pool
      for (let i = 0; i < 8; i++) {
        const bx = (i / 8) * w + Math.sin(t * 0.5 + i * 2.1) * 22;
        const bphase = (t * 0.16 + i * 0.37) % 1;
        const by = h - bphase * (h - poolTop) * 0.85 - 6;
        const r = 2 + 1.6 * Math.sin(i + t * 1.3);
        if (by > poolTop) {
          ctx.beginPath();
          ctx.arc(bx, by, Math.max(r, 1), 0, Math.PI * 2);
          ctx.fillStyle = "rgba(200, 230, 184, " + (0.14 + 0.1 * Math.sin(t * 2 + i)) + ")";
          ctx.fill();
        }
      }

      if (running) rafId = requestAnimationFrame(drawFrame);
    }

    function start() {
      if (running) return;
      running = true;
      resize();
      rafId = requestAnimationFrame(drawFrame);
    }

    function stop() {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    }

    window.addEventListener("resize", () => {
      resize();
    }, { passive: true });

    if (reducedMotion()) {
      resize();
      drawFrame();
      return;
    }

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) start();
          else stop();
        });
      }, { threshold: 0.05 });
      io.observe(host);
    } else {
      start();
    }
  }

  function initRitualCanvas() {
    const canvas = document.getElementById("ritual-canvas");
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext("2d");
    const host = canvas.parentElement;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0, t = 0, rafId = null, running = false;

    function resize() {
      const rect = host.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function easeInOutQuad(x) {
      return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
    }
    function easeOutCubic(x) {
      return 1 - Math.pow(1 - x, 3);
    }
    function clamp01(x) {
      return Math.max(0, Math.min(1, x));
    }

    // Full ritual loop: measuring the powder, whisking it, then pouring it out.
    const DUR_MEASURE = 3.2;
    const DUR_WHISK = 5.2;
    const DUR_POUR = 2.4;
    const DUR_PAUSE = 1.2;
    const CYCLE = DUR_MEASURE + DUR_WHISK + DUR_POUR + DUR_PAUSE;

    function drawFrame() {
      t += 0.016;
      ctx.clearRect(0, 0, w, h);
      if (w < 1 || h < 1) {
        if (running) rafId = requestAnimationFrame(drawFrame);
        return;
      }

      const cx = w * (w > 780 ? 0.82 : 0.5);
      const cy = h * 0.56;
      const rx = Math.max(60, Math.min(w, h) * 0.17);
      const ry = rx * 0.52;
      const bowlCy = cy - ry * 0.3;

      const cyclePos = t % CYCLE;
      let phase, phaseT;
      if (cyclePos < DUR_MEASURE) {
        phase = "measure";
        phaseT = cyclePos / DUR_MEASURE;
      } else if (cyclePos < DUR_MEASURE + DUR_WHISK) {
        phase = "whisk";
        phaseT = (cyclePos - DUR_MEASURE) / DUR_WHISK;
      } else if (cyclePos < DUR_MEASURE + DUR_WHISK + DUR_POUR) {
        phase = "pour";
        phaseT = (cyclePos - DUR_MEASURE - DUR_WHISK) / DUR_POUR;
      } else {
        phase = "pause";
        phaseT = (cyclePos - DUR_MEASURE - DUR_WHISK - DUR_POUR) / DUR_PAUSE;
      }

      // Water/liquid fill fraction of the bowl (0 = empty, 1 = full), driven by phase
      const waterFillStart = 0.15;
      let liquidFrac;
      if (phase === "measure" || phase === "pause") {
        liquidFrac = 0;
      } else if (phase === "whisk") {
        liquidFrac = easeOutCubic(clamp01(phaseT / waterFillStart));
      } else {
        liquidFrac = 1 - easeInOutQuad(phaseT);
      }

      // Powder pile building up at the bottom of the bowl during measuring
      const powderFrac = phase === "measure" ? phaseT : (phase === "pause" ? 0 : (phase === "whisk" ? Math.max(0, 1 - phaseT / waterFillStart) : 0));

      // Rising steam, stronger once there is liquid in the bowl
      const steamBoost = phase === "whisk" || phase === "pour" ? 1 : 0.35;
      for (let i = 0; i < 3; i++) {
        const sp = t * 0.6 + i * 2.1;
        const sx = cx - rx * 0.3 + i * rx * 0.3;
        const sy0 = cy - ry * 2.5;
        ctx.beginPath();
        ctx.strokeStyle = "rgba(245, 242, 234, " + (steamBoost * (0.08 + 0.05 * Math.sin(sp))) + ")";
        ctx.lineWidth = 2;
        ctx.moveTo(sx, sy0);
        for (let k = 0; k < 5; k++) {
          ctx.lineTo(sx + Math.sin(sp + k * 0.8) * 6, sy0 - k * 10);
        }
        ctx.stroke();
      }

      // Chawan bowl body (shifts slightly during the pour to suggest a tilt)
      const tiltX = phase === "pour" ? easeInOutQuad(phaseT) * rx * 0.1 : 0;
      ctx.beginPath();
      ctx.ellipse(cx + tiltX, cy, rx, ry * 1.9, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(245, 242, 234, 0.05)";
      ctx.fill();
      ctx.strokeStyle = "rgba(200, 230, 184, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Powder pile (measuring phase): a small flat mound at the bottom, pre-whisk
      if (powderFrac > 0.01) {
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, bowlCy, rx * 0.92, ry * 0.85, 0, 0, Math.PI * 2);
        ctx.clip();
        const pileH = ry * 0.5 * powderFrac;
        ctx.beginPath();
        ctx.ellipse(cx, bowlCy + ry * 0.85 - pileH * 0.4, rx * 0.5 * powderFrac + rx * 0.1, pileH, 0, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(61, 138, 83, 0.55)";
        ctx.fill();
        ctx.restore();
      }

      // Swirling matcha liquid, clipped to the bowl mouth
      if (liquidFrac > 0.01) {
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx + tiltX, bowlCy, rx * 0.92, ry * 0.85 * liquidFrac, 0, 0, Math.PI * 2);
        ctx.clip();

        ctx.beginPath();
        ctx.ellipse(cx + tiltX, bowlCy, rx * 0.92, ry * 0.85, 0, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(46, 111, 64, " + (0.5 * liquidFrac) + ")";
        ctx.fill();

        for (let layer = 0; layer < 3; layer++) {
          const rot = t * (0.5 + layer * 0.2) + layer * 2;
          ctx.save();
          ctx.translate(cx + tiltX, bowlCy);
          ctx.rotate(rot);
          ctx.beginPath();
          ctx.ellipse(
            rx * 0.15 * Math.sin(layer + t * 0.3),
            ry * 0.12 * Math.cos(layer + t * 0.3),
            rx * (0.78 - layer * 0.14),
            ry * (0.7 - layer * 0.12),
            0, 0, Math.PI * 2
          );
          ctx.fillStyle = "rgba(61, 138, 83, " + (0.45 - layer * 0.1) * liquidFrac + ")";
          ctx.fill();
          ctx.restore();
        }

        // Froth bubbles near the rim, only once whisked (fade in through the whisk phase)
        const frothFrac = phase === "whisk" ? clamp01((phaseT - waterFillStart) / 0.25) : (phase === "pour" ? liquidFrac : 0);
        if (frothFrac > 0.01) {
          for (let i = 0; i < 10; i++) {
            const ang = (i / 10) * Math.PI * 2 + t * 0.6;
            const bx = cx + tiltX + Math.cos(ang) * rx * 0.58;
            const by = bowlCy + Math.sin(ang) * ry * 0.5;
            const r = 2.4 + 1.8 * Math.sin(t * 2.2 + i);
            ctx.beginPath();
            ctx.arc(bx, by, Math.max(r, 1), 0, Math.PI * 2);
            ctx.fillStyle = "rgba(200, 230, 184, " + (frothFrac * (0.22 + 0.16 * Math.sin(t * 3 + i))) + ")";
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // Measuring: a bamboo chashaku scoop dips in from the side and tips powder into the bowl
      if (phase === "measure") {
        const reps = 2;
        const repCycle = (phaseT * reps) % 1;
        const approachEnd = 0.55;
        const tipEnd = 0.8;
        let scoopProgress = 1;
        let tipAmount = 0;
        if (repCycle < approachEnd) {
          scoopProgress = repCycle / approachEnd;
        } else if (repCycle < tipEnd) {
          tipAmount = (repCycle - approachEnd) / (tipEnd - approachEnd);
        } else {
          scoopProgress = 1 - (repCycle - tipEnd) / (1 - tipEnd);
        }
        const startX = cx - rx * 2.1, startY = bowlCy + ry * 0.5;
        const endX = cx - rx * 0.3, endY = bowlCy - ry * 0.85;
        const ease = easeInOutQuad(scoopProgress);
        const scoopX = startX + (endX - startX) * ease;
        const scoopY = startY + (endY - startY) * ease;
        const tilt = tipAmount * 1.05;

        ctx.save();
        ctx.translate(scoopX, scoopY);
        ctx.rotate(-0.5 + tilt);
        ctx.strokeStyle = "rgba(200, 166, 110, 0.55)";
        ctx.lineWidth = 2.4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-rx * 0.55, -ry * 0.3);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(rx * 0.12, ry * 0.08, rx * 0.16, ry * 0.1, 0.3, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(200, 166, 110, 0.45)";
        ctx.fill();
        ctx.restore();

        // Falling powder dust while tipping
        if (tipAmount > 0.25) {
          const dropFrac = (tipAmount - 0.25) / 0.75;
          for (let i = 0; i < 4; i++) {
            const dOff = i * 0.18;
            const dp = clamp01(dropFrac - dOff);
            if (dp <= 0 || dp >= 1) continue;
            const dx = scoopX + rx * 0.1 + (cx - rx * 0.1 - scoopX) * dp * 0.3;
            const dy = scoopY + (bowlCy - ry * 0.6 - scoopY) * dp;
            ctx.beginPath();
            ctx.arc(dx, dy, 1.3, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(145, 196, 128, " + (0.5 * (1 - dp)) + ")";
            ctx.fill();
          }
        }
      }

      // Whisking: bamboo chasen stirring in a fast circular motion
      if (phase === "whisk") {
        const whiskFade = Math.min(clamp01((phaseT - 0.02) / 0.08), clamp01((1 - phaseT) / 0.08));
        if (whiskFade > 0.01) {
          const whiskCx = cx + tiltX + Math.cos(t * 6) * rx * 0.2;
          const whiskCy = bowlCy + Math.sin(t * 6) * ry * 0.22;
          const handleTopX = cx + rx * 0.7;
          const handleTopY = cy - ry * 3.1;

          ctx.beginPath();
          ctx.moveTo(handleTopX, handleTopY);
          ctx.lineTo(whiskCx, whiskCy - ry * 0.5);
          ctx.strokeStyle = "rgba(200, 166, 110, " + (0.55 * whiskFade) + ")";
          ctx.lineWidth = 3;
          ctx.lineCap = "round";
          ctx.stroke();

          ctx.strokeStyle = "rgba(200, 166, 110, " + (0.4 * whiskFade) + ")";
          ctx.lineWidth = 1.2;
          const tineCount = 9;
          for (let i = 0; i < tineCount; i++) {
            const spread = (i / (tineCount - 1) - 0.5) * rx * 0.42;
            ctx.beginPath();
            ctx.moveTo(whiskCx, whiskCy - ry * 0.5);
            ctx.quadraticCurveTo(
              whiskCx + spread * 0.6, whiskCy - ry * 0.05,
              whiskCx + spread, whiskCy + ry * 0.3
            );
            ctx.stroke();
          }
        }
      }

      // Pouring: a thin stream leaves the bowl rim and falls away out of frame
      if (phase === "pour" && liquidFrac > 0.02) {
        const pourX = cx + tiltX + rx * 0.85;
        const pourY0 = bowlCy - ry * 0.15;
        const pourLen = h - pourY0;
        const segments = 10;
        const wob = Math.sin(t * 7) * 1.4;
        ctx.beginPath();
        ctx.moveTo(pourX - 2.2, pourY0);
        for (let i = 0; i <= segments; i++) {
          const frac = i / segments;
          ctx.lineTo(pourX - 2.2 + wob * frac + frac * rx * 0.12, pourY0 + frac * pourLen);
        }
        for (let i = segments; i >= 0; i--) {
          const frac = i / segments;
          ctx.lineTo(pourX + 2.2 + wob * frac + frac * rx * 0.12, pourY0 + frac * pourLen);
        }
        ctx.closePath();
        ctx.fillStyle = "rgba(61, 138, 83, " + (0.5 * liquidFrac) + ")";
        ctx.fill();
      }

      if (running) rafId = requestAnimationFrame(drawFrame);
    }

    function start() {
      if (running) return;
      running = true;
      resize();
      rafId = requestAnimationFrame(drawFrame);
    }

    function stop() {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    }

    window.addEventListener("resize", () => {
      resize();
    }, { passive: true });

    if (reducedMotion()) {
      resize();
      t = DUR_MEASURE + DUR_WHISK * 0.5;
      drawFrame();
      return;
    }

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => (entry.isIntersecting ? start() : stop()));
      }, { threshold: 0.08 });
      io.observe(host);
    } else {
      start();
    }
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
    initCupCanvas();
    initTide();
    initTilt();
    initPourOnView();
    initLightbox();
    initAnimations();
    initRitualCanvas();
    initHeroPourCanvas();
  });
})();
