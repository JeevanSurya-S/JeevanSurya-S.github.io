/**
 * Jeevan Surya — Portfolio Interactive Engine (Final Overhaul)
 * - Unified Theme Controller (HTML data-theme + theme-color + Dust Palette + Sky + Lamp)
 * - Drag-Only Braided Gold Pull-Cord (Exponential Rubber-Band + Damped Harmonic Spring)
 * - Single Continuous Dust-Only Canvas (Cubic Density Falloff, Zero Connecting Lines)
 * - 60fps Unified rAF Scroll Engine (Global 70% Threshold, Accelerated Hero Flow)
 * - Visible Inside-Box Motion + Clockwise Top-Right Rounded-Rect SVG Border Sweep
 * - Zero-Lag Boxless Rolling Skill Reel (Single Continuous Sticky Stage, 1:1 Scroll Map)
 * - Contact Desktop Hover & Mobile Touch Micro-Animation Lifecycle
 */
(function () {
  "use strict";

  const THEME_KEY = "js-portfolio-theme";
  const root = document.documentElement;
  const prefersReducedMotion = Boolean(
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const isTouchOnly = Boolean(
    window.matchMedia && window.matchMedia("(hover: none)").matches
  );
  const isFinePointer = Boolean(
    window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches
  );

  // 1. Dynamic footer year
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Unified Theme Controller (Single Source of Truth)
  const pullCordBtn = document.getElementById("themePullCord");
  const pullCordRig = document.getElementById("pullCordRig");
  const pullCordLine = pullCordRig ? pullCordRig.querySelector(".pull-cord-line") : null;
  const pullCordTooltip = document.getElementById("pullCordTooltip");
  const themeColorMeta = document.getElementById("themeColorMeta");
  let tipTimer = null;
  const themeListeners = [];

  function getCurrentTheme() {
    return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function applyTheme(nextTheme, showTip) {
    const theme = nextTheme === "dark" ? "dark" : "light";
    root.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (_) {}

    if (themeColorMeta) {
      themeColorMeta.setAttribute("content", theme === "dark" ? "#0B0F1A" : "#F7F1E6");
    }
    if (pullCordBtn) {
      pullCordBtn.setAttribute("aria-checked", theme === "dark" ? "true" : "false");
      pullCordBtn.setAttribute("aria-label", theme === "dark" ? "Pull downward to switch to light mode" : "Pull downward to switch to dark mode");
    }
    if (pullCordTooltip) {
      pullCordTooltip.textContent = theme === "dark" ? "Light" : "Dark";
    }
    if (showTip && pullCordBtn) {
      pullCordBtn.classList.add("show-tip");
      clearTimeout(tipTimer);
      tipTimer = setTimeout(() => pullCordBtn.classList.remove("show-tip"), 1200);
    }
    themeListeners.forEach((fn) => fn(theme));
  }

  applyTheme(getCurrentTheme(), false);

  // 2b. Pull-Cord Theme Toggle (STRICTLY DRAG-ONLY — Zero Click Toggles, Harmonic Spring)
  if (pullCordBtn) {
    const DRAG_THRESHOLD = 50; // Strict >= 50px downward drag to switch theme
    const MAX_STRETCH = 78;
    let dragging = false;
    let startY = 0;
    let rawDeltaY = 0;
    let currentVisualY = 0;
    let velocity = 0;
    let springRaf = null;

    function setCordTransform(y) {
      if (pullCordRig) {
        pullCordRig.style.transform = "translate3d(0, " + y.toFixed(2) + "px, 0)";
      }
      if (pullCordLine) {
        pullCordLine.style.transform = "scaleY(" + (1 + Math.max(0, y) / 90).toFixed(3) + ")";
      }
    }

    function stopSpring() {
      if (springRaf !== null) {
        cancelAnimationFrame(springRaf);
        springRaf = null;
      }
    }

    function runSpringRebound(initialY, initialVel) {
      stopSpring();
      if (prefersReducedMotion) {
        currentVisualY = 0;
        setCordTransform(0);
        return;
      }
      currentVisualY = initialY;
      velocity = initialVel || 0;
      const stiffness = 240; // settles in ~340–420ms
      const damping = 18;
      let lastTs = performance.now();

      function step(now) {
        const dt = Math.min((now - lastTs) / 1000, 0.032);
        lastTs = now;
        const accel = -stiffness * currentVisualY - damping * velocity;
        velocity += accel * dt;
        currentVisualY += velocity * dt;
        setCordTransform(currentVisualY);

        if (Math.abs(currentVisualY) < 0.15 && Math.abs(velocity) < 0.6) {
          currentVisualY = 0;
          velocity = 0;
          setCordTransform(0);
          springRaf = null;
          return;
        }
        springRaf = requestAnimationFrame(step);
      }
      springRaf = requestAnimationFrame(step);
    }

    pullCordBtn.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      stopSpring();
      dragging = true;
      startY = e.clientY;
      rawDeltaY = 0;
      pullCordBtn.classList.add("dragging");
      try { pullCordBtn.setPointerCapture(e.pointerId); } catch (_) {}
    });

    pullCordBtn.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      rawDeltaY = Math.max(0, e.clientY - startY);
      // Exponential rubber-band damping
      currentVisualY = MAX_STRETCH * (1 - Math.exp(-rawDeltaY / 65));
      setCordTransform(currentVisualY);

      const armed = rawDeltaY >= DRAG_THRESHOLD;
      pullCordBtn.classList.toggle("is-armed", armed);
      if (pullCordTooltip) {
        pullCordTooltip.textContent = armed
          ? "Release"
          : (getCurrentTheme() === "dark" ? "Light" : "Dark");
      }
    });

    function finishDrag(e) {
      if (!dragging) return;
      dragging = false;
      pullCordBtn.classList.remove("dragging", "is-armed");
      try { pullCordBtn.releasePointerCapture(e.pointerId); } catch (_) {}

      if (rawDeltaY >= DRAG_THRESHOLD) {
        applyTheme(getCurrentTheme() === "dark" ? "light" : "dark", true);
        runSpringRebound(currentVisualY, 120);
      } else {
        // Click/tap or short drag: 5px micro-jiggle rebound, NEVER toggle theme
        if (pullCordTooltip) {
          pullCordTooltip.textContent = getCurrentTheme() === "dark" ? "Light" : "Dark";
        }
        const jiggleStart = Math.max(currentVisualY, 5.5);
        runSpringRebound(jiggleStart, 95);
      }
      rawDeltaY = 0;
      if (e.pointerType !== "keyboard" && typeof pullCordBtn.blur === "function") {
        pullCordBtn.blur();
      }
    }

    pullCordBtn.addEventListener("pointerup", finishDrag);
    pullCordBtn.addEventListener("pointercancel", finishDrag);

    // Explicit no-op on click/Enter/Space so tapping or clicking NEVER switches theme
    pullCordBtn.addEventListener("click", (e) => {
      e.preventDefault();
    });
  }

  // 3. Mobile Navigation Drawer + Auto-Close
  const navbar = document.getElementById("navbar");
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");
  let menuOpenScrollY = 0;

  function isMenuOpen() {
    return Boolean(mobileDrawer && mobileDrawer.classList.contains("open"));
  }

  function openMobileMenu() {
    if (!mobileDrawer || !menuToggle) return;
    mobileDrawer.classList.add("open");
    if (navbar) navbar.classList.add("menu-open");
    menuToggle.setAttribute("aria-expanded", "true");
    if (document.activeElement && mobileDrawer.contains(document.activeElement)) {
      document.activeElement.blur();
    }
    menuOpenScrollY = window.scrollY || document.documentElement.scrollTop || 0;
  }

  function closeMobileMenu() {
    if (!mobileDrawer || !menuToggle || !isMenuOpen()) return;
    mobileDrawer.classList.remove("open");
    if (navbar) navbar.classList.remove("menu-open");
    menuToggle.setAttribute("aria-expanded", "false");
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      if (isMenuOpen()) closeMobileMenu();
      else openMobileMenu();
    });
    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMobileMenu);
    });
    document.addEventListener("click", (e) => {
      if (isMenuOpen() && navbar && !navbar.contains(e.target)) {
        closeMobileMenu();
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isMenuOpen()) {
        closeMobileMenu();
        menuToggle.focus();
      }
    });
  }

  // 4. FAQ Accordion (All 5 start collapsed; smooth grid-template-rows: 0fr -> 1fr)
  const faqItems = Array.from(document.querySelectorAll(".faq-item"));
  faqItems.forEach((item) => {
    const btn = item.querySelector(".faq-question");
    if (!btn) return;
    item.setAttribute("data-open", "false");
    btn.setAttribute("aria-expanded", "false");

    btn.addEventListener("click", () => {
      const nextOpen = item.getAttribute("data-open") !== "true";
      item.setAttribute("data-open", nextOpen ? "true" : "false");
      btn.setAttribute("aria-expanded", nextOpen ? "true" : "false");
      window.setTimeout(() => {
        rebuildLayoutCache();
        initOrUpdateCardBorders();
      }, 380);
    });
  });

  // 5. Contact Email Card (split-string mailto) & Mobile Touch Micro-Animation Lifecycle
  const contactEmailCard = document.getElementById("contactEmailCard");
  if (contactEmailCard) {
    contactEmailCard.addEventListener("click", (e) => {
      e.preventDefault();
      const user = "jeevan" + "." + "surya";
      const domain = "icloud" + "." + "com";
      window.location.href = "mail" + "to:" + user + "@" + domain;
    });
  }

  const contactTiles = Array.from(document.querySelectorAll(".contact-brand-tile"));
  const contactSection = document.getElementById("contact");

  function clearTouchStates() {
    contactTiles.forEach((tile) => {
      tile.classList.remove("is-touch-anim");
    });
  }

  if (isTouchOnly && !prefersReducedMotion && contactTiles.length > 0) {
    // 1. Staggered one-shot entrance micro-animation when #contact enters viewport
    if ("IntersectionObserver" in window && contactSection) {
      const contactObs = new IntersectionObserver(
        (entries, obs) => {
          if (!entries[0].isIntersecting) return;
          contactTiles.forEach((tile, idx) => {
            window.setTimeout(() => {
              tile.classList.add("is-touch-enter");
              window.setTimeout(() => tile.classList.remove("is-touch-enter"), 650);
            }, idx * 80);
          });
          obs.unobserve(contactSection);
        },
        { threshold: 0.25 }
      );
      contactObs.observe(contactSection);
    }

    // 2. Tactile tap feedback with guaranteed clean reset
    contactTiles.forEach((tile) => {
      tile.addEventListener("pointerdown", () => {
        tile.classList.remove("is-touch-anim");
        void tile.offsetWidth;
        tile.classList.add("is-touch-anim");
      }, { passive: true });
      const reset = () => {
        window.setTimeout(() => tile.classList.remove("is-touch-anim"), 360);
      };
      tile.addEventListener("pointerup", reset, { passive: true });
      tile.addEventListener("pointercancel", () => tile.classList.remove("is-touch-anim"), { passive: true });
      tile.addEventListener("blur", () => tile.classList.remove("is-touch-anim"));
    });
    window.addEventListener("scroll", clearTouchStates, { passive: true });
  }

  // 6. Hero Stat Tile Counter (<= 900ms)
  const statValues = Array.from(document.querySelectorAll(".kpi-value[data-counter-target]"));

  function renderFinalStat(el) {
    const prefix = el.dataset.counterPrefix || "";
    const target = el.dataset.counterTarget || "";
    const suffix = el.dataset.counterSuffix || "";
    const unit = el.dataset.counterUnit || "";
    let html = prefix + target;
    if (suffix) html += '<span class="kpi-accent">' + suffix + "</span>";
    if (unit) html += '<span class="kpi-unit">' + unit + "</span>";
    el.innerHTML = html;
  }

  function animateStat(el) {
    const prefix = el.dataset.counterPrefix || "";
    const targetNum = Number(el.dataset.counterTarget || 0);
    const suffix = el.dataset.counterSuffix || "";
    const unit = el.dataset.counterUnit || "";
    if (!targetNum || prefersReducedMotion) {
      renderFinalStat(el);
      return;
    }
    const duration = 820;
    const start = performance.now();
    const safetyTimer = window.setTimeout(() => renderFinalStat(el), duration + 80);

    function step(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.max(prefix ? 1 : 0, Math.round(targetNum * eased));
      if (progress >= 1) {
        clearTimeout(safetyTimer);
        renderFinalStat(el);
        return;
      }
      let html = prefix + String(current);
      if (suffix) html += '<span class="kpi-accent">' + suffix + "</span>";
      if (unit) html += '<span class="kpi-unit">' + unit + "</span>";
      el.innerHTML = html;
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const kpiObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateStat(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );
    statValues.forEach((el) => kpiObserver.observe(el));
  }

  // 7. Hero Blossom & Continuous Omnidirectional Particles (Offscreen Sprites, Zero-Lag)
  const dustCanvas = document.getElementById("dustCanvas");
  let lastReelScrollTs = 0;
  let currentlyInReel = false;
  if (dustCanvas) {
    const ctx = dustCanvas.getContext("2d");
    let vw = 0;
    let vh = 0;
    let dustParticles = [];
    let dustSprites = [];
    let dustRaf = null;
    let lastTs = performance.now();
    const blossomStartTs = performance.now();
    const BLOSSOM_DURATION = 1.75; // seconds

    // Rich varnish/wood-brown (Light) & luminous gold/amber (Dark) — ZERO Hero Identity hex overlap
    const dustPalettes = {
      light: {
        colors: ["110, 59, 26", "140, 75, 30", "168, 98, 40", "82, 43, 18", "196, 123, 52"],
        heroMin: 0.42, heroMax: 0.82,
        bodyMin: 0.24, bodyMax: 0.48
      },
      dark: {
        colors: ["245, 204, 110", "217, 162, 59", "255, 227, 163", "185, 126, 34", "232, 184, 78"],
        heroMin: 0.45, heroMax: 0.85,
        bodyMin: 0.25, bodyMax: 0.50
      }
    };

    let activeDustPal = dustPalettes[getCurrentTheme()];

    // Pre-render crisp luminous sprite (sharp tiny core + delicate soft halo)
    function buildSprites(pal) {
      dustSprites = pal.colors.map((rgb) => {
        const size = 24;
        const off = document.createElement("canvas");
        off.width = size;
        off.height = size;
        const octx = off.getContext("2d");
        const grad = octx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
        grad.addColorStop(0, "rgba(" + rgb + ", 1)");
        grad.addColorStop(0.28, "rgba(" + rgb + ", 0.78)");
        grad.addColorStop(0.60, "rgba(" + rgb + ", 0.16)");
        grad.addColorStop(1, "rgba(" + rgb + ", 0)");
        octx.fillStyle = grad;
        octx.fillRect(0, 0, size, size);
        return off;
      });
    }

    function buildDust() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      vw = window.innerWidth || 1280;
      vh = window.innerHeight || 800;
      dustCanvas.width = Math.floor(vw * dpr);
      dustCanvas.height = Math.floor(vh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Higher Hero frequency (~64 desktop / ~32 mobile) + lighter ambient lower field (~54 / ~26)
      const isMob = vw < 768;
      const heroCount = isMob ? 32 : 64;
      const bodyCount = isMob ? 26 : 54;
      const total = heroCount + bodyCount;
      const foci = [
        { x: vw * 0.36, y: vh * 0.44 },
        { x: vw * 0.68, y: vh * 0.38 }
      ];
      dustParticles = [];
      for (let i = 0; i < total; i++) {
        const isHeroOnly = i < heroCount;
        const targetX = Math.random() * vw;
        const targetY = Math.random() * vh;
        const focus = foci[i % foci.length];
        const angle = Math.atan2(targetY - focus.y, targetX - focus.x);
        const startDist = 90 + Math.random() * 140; // graceful wide halo ring, never a tight smudge
        const amp = isHeroOnly ? 8.5 : 5.8;
        dustParticles.push({
          x: targetX,
          y: targetY,
          homeX: targetX,
          homeY: targetY,
          originX: isHeroOnly ? (focus.x + Math.cos(angle) * startDist) : targetX,
          originY: isHeroOnly ? (focus.y + Math.sin(angle) * startDist) : targetY,
          vx: (Math.random() - 0.5) * amp,
          vy: (Math.random() - 0.5) * amp,
          r: 1.8 + Math.random() * 2.4, // crisp 1.8px–4.2px motes
          spriteIdx: i % activeDustPal.colors.length,
          phase: Math.random() * Math.PI * 2,
          breathSpeed: 0.7 + Math.random() * 1.1,
          swayAmp: isHeroOnly ? (3.5 + Math.random() * 5.0) : (2.2 + Math.random() * 3.5),
          swaySpeed: 0.35 + Math.random() * 0.45,
          opacityNorm: Math.pow(Math.random(), 0.75),
          isHeroOnly
        });
      }
      buildSprites(activeDustPal);
    }

    function drawDustFrame(now) {
      dustRaf = null;
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;

      // Freeze canvas redraws WITHOUT clearing during active mobile touch scroll inside #skills-reel
      const isMob = vw < 768;
      if (isMob && currentlyInReel && (now - lastReelScrollTs) < 120) {
        if (!prefersReducedMotion && !document.hidden) {
          dustRaf = requestAnimationFrame(drawDustFrame);
        }
        return;
      }

      ctx.clearRect(0, 0, vw, vh);
      const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
      const heroNorm = Math.max(0, Math.min(1, scrollY / Math.max(1, vh)));
      const elapsedSec = (now - blossomStartTs) * 0.001;
      const blossomP = prefersReducedMotion ? 1 : Math.max(0, Math.min(1, elapsedSec / BLOSSOM_DURATION));
      const blossomEased = 1 - Math.pow(1 - blossomP, 3); // smooth cubic ease-out
      const tSec = now * 0.001;
      const pal = activeDustPal;

      for (let i = 0; i < dustParticles.length; i++) {
        const p = dustParticles[i];
        // Smooth taper below 100vh: hero-only motes gracefully retire below hero band
        if (p.isHeroOnly && heroNorm >= 0.98) continue;

        let drawX;
        let drawY;
        let scaleMul = 1;
        let alpha;

        const baseMin = p.isHeroOnly ? pal.heroMin : pal.bodyMin;
        const baseMax = p.isHeroOnly ? pal.heroMax : pal.bodyMax;
        const baseAlpha = baseMin + (baseMax - baseMin) * p.opacityNorm;
        const breath = prefersReducedMotion ? 0.85 : (0.72 + 0.28 * Math.sin(tSec * p.breathSpeed + p.phase));
        const taper = p.isHeroOnly ? Math.pow(1 - heroNorm, 1.35) : (1 - 0.12 * heroNorm);

        if (blossomP < 1) {
          // Landing Blossom: expand outward radially from headline foci, bloom scale 0.2 -> 1.0
          drawX = p.originX + (p.homeX - p.originX) * blossomEased;
          drawY = p.originY + (p.homeY - p.originY) * blossomEased;
          p.x = drawX;
          p.y = drawY;
          scaleMul = 0.2 + 0.8 * blossomEased;
          alpha = baseAlpha * breath * taper * (0.18 + 0.82 * blossomEased);
        } else {
          // Seamless continuous omnidirectional drift + breathing
          if (!prefersReducedMotion) {
            p.x += (p.vx + Math.sin(tSec * p.swaySpeed + p.phase) * p.swayAmp) * dt;
            p.y += (p.vy + Math.cos(tSec * p.swaySpeed * 0.85 + p.phase) * p.swayAmp) * dt;
            if (p.x < -10) p.x = vw + 10;
            else if (p.x > vw + 10) p.x = -10;
            if (p.y < -10) p.y = vh + 10;
            else if (p.y > vh + 10) p.y = -10;
          }
          drawX = p.x;
          drawY = p.y;
          alpha = baseAlpha * breath * taper;
        }

        const sprite = dustSprites[p.spriteIdx % dustSprites.length];
        const drawSize = p.r * 2.9 * scaleMul;
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.drawImage(sprite, drawX - drawSize / 2, drawY - drawSize / 2, drawSize, drawSize);
      }
      ctx.globalAlpha = 1;

      if (!prefersReducedMotion && !document.hidden) {
        dustRaf = requestAnimationFrame(drawDustFrame);
      }
    }

    themeListeners.push((theme) => {
      activeDustPal = dustPalettes[theme === "dark" ? "dark" : "light"];
      buildSprites(activeDustPal);
      if (prefersReducedMotion || dustRaf === null) {
        drawDustFrame(performance.now());
      }
    });

    buildDust();
    drawDustFrame(performance.now());

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && dustRaf !== null) {
        cancelAnimationFrame(dustRaf);
        dustRaf = null;
      } else if (!document.hidden && !prefersReducedMotion && dustRaf === null) {
        lastTs = performance.now();
        dustRaf = requestAnimationFrame(drawDustFrame);
      }
    });

    let dustResizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(dustResizeTimer);
      dustResizeTimer = setTimeout(() => {
        buildDust();
        if (prefersReducedMotion) drawDustFrame(performance.now());
      }, 180);
    }, { passive: true });
  }

  // 8. 60fps Unified Scroll Engine (Global 70% Threshold, Accelerated Hero, 3 Shelves, Borders)
  const progressBar = document.getElementById("scrollProgress");
  const heroSection = document.querySelector(".hero");
  const heroContent = document.querySelector(".hero-content");
  const reelSection = document.getElementById("skills-reel");
  const reelRunway = document.getElementById("reelRunway");
  const reelTrack = document.getElementById("reelTrack");
  const reelItems = Array.from(document.querySelectorAll(".reel-item"));
  const reelGroupLabels = Array.from(document.querySelectorAll(".reel-group-label"));
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const navSections = navLinks
    .map((link) => ({ link, el: document.querySelector(link.getAttribute("href")) }))
    .filter((entry) => Boolean(entry.el));
  const scrubHeadings = Array.from(document.querySelectorAll('[data-scrub="heading"]'));
  const scrubBlocks = Array.from(document.querySelectorAll('[data-scrub="text"]'));
  const boxElements = Array.from(
    document.querySelectorAll(".card-top, .bento-card h3, .timeline-content h3, .award-card h3, .cred-card h3, .timeline-meta, .award-badge, .cred-year")
  );
  const borderCards = Array.from(document.querySelectorAll(".spotlight-card"));
  let currentReelGroup = 0;

  function setReelGroup(nextGroup) {
    if (nextGroup === currentReelGroup) return;
    const prev = currentReelGroup;
    currentReelGroup = nextGroup;
    reelGroupLabels.forEach((lbl, idx) => {
      lbl.classList.remove("is-active", "is-exit");
      if (idx === nextGroup) {
        lbl.classList.add("is-active");
      } else if (idx === prev) {
        lbl.classList.add("is-exit");
      }
    });
  }

  // Clockwise Rounded-Rectangle SVG <path> starting strictly at Top-Right tangent (w - r, 0)
  const svgBorderEntries = [];
  function buildClockwisePath(w, h, r, sw) {
    const maxR = Math.max(0, Math.min(r, w / 2 - sw, h / 2 - sw));
    const rr = Math.max(0.5, maxR);
    const x1 = (w - sw).toFixed(2);
    const y1 = (h - sw).toFixed(2);
    const s = sw.toFixed(2);
    return (
      "M " + (w - rr - sw).toFixed(2) + " " + s +
      " A " + rr.toFixed(2) + " " + rr.toFixed(2) + " 0 0 1 " + x1 + " " + (rr + sw).toFixed(2) +
      " L " + x1 + " " + (h - rr - sw).toFixed(2) +
      " A " + rr.toFixed(2) + " " + rr.toFixed(2) + " 0 0 1 " + (w - rr - sw).toFixed(2) + " " + y1 +
      " L " + (rr + sw).toFixed(2) + " " + y1 +
      " A " + rr.toFixed(2) + " " + rr.toFixed(2) + " 0 0 1 " + s + " " + (h - rr - sw).toFixed(2) +
      " L " + s + " " + (rr + sw).toFixed(2) +
      " A " + rr.toFixed(2) + " " + rr.toFixed(2) + " 0 0 1 " + (rr + sw).toFixed(2) + " " + s +
      " Z"
    );
  }

  function getOffsetTopRelativeToDoc(el) {
    let top = 0;
    let cur = el;
    while (cur) {
      top += cur.offsetTop;
      cur = cur.offsetParent;
    }
    return top;
  }

  function initOrUpdateCardBorders() {
    if (prefersReducedMotion) return;
    const svgNS = "http://www.w3.org/2000/svg";
    svgBorderEntries.length = 0;
    borderCards.forEach((card) => {
      const w = card.offsetWidth;
      const h = card.offsetHeight;
      if (w < 20 || h < 20) return;
      const cs = window.getComputedStyle(card);
      const r = parseFloat(cs.borderTopLeftRadius) || 16;
      const sw = 0.85;

      let svg = card.querySelector(":scope > .card-border-svg");
      let path;
      if (!svg) {
        svg = document.createElementNS(svgNS, "svg");
        svg.setAttribute("class", "card-border-svg");
        svg.setAttribute("aria-hidden", "true");
        path = document.createElementNS(svgNS, "path");
        path.setAttribute("class", "card-border-path");
        svg.appendChild(path);
        card.appendChild(svg);
      } else {
        path = svg.querySelector(".card-border-path");
      }

      svg.setAttribute("viewBox", "0 0 " + w + " " + h);
      path.setAttribute("d", buildClockwisePath(w, h, r, sw));
      const len = path.getTotalLength();
      path.style.strokeDasharray = len.toFixed(2);
      path.style.strokeDashoffset = len.toFixed(2);
      svgBorderEntries.push({ card, path, len, top: getOffsetTopRelativeToDoc(card), h });
    });
  }

  const originalMarkupMap = new WeakMap();
  scrubBlocks.forEach((el) => originalMarkupMap.set(el, el.innerHTML));

  let scrubLines = [];
  let cached = {
    docHeight: 1,
    vh: window.innerHeight || 800,
    heroHeight: 800,
    sections: [],
    headings: [],
    lines: [],
    cards: [],
    textBlocks: [],
    boxEls: []
  };

  function wrapScrubTextBlocks() {
    if (prefersReducedMotion) return;
    scrubLines = [];
    scrubBlocks.forEach((block) => {
      const orig = originalMarkupMap.get(block);
      if (!orig) return;
      block.innerHTML = orig;
      if (!block.getAttribute("aria-label")) {
        block.setAttribute("aria-label", block.textContent.replace(/\s+/g, " ").trim());
      }
      const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
      const textNodes = [];
      let n;
      while ((n = walker.nextNode())) {
        if (n.nodeValue && n.nodeValue.trim().length > 0) textNodes.push(n);
      }
      textNodes.forEach((node) => {
        const words = node.nodeValue.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        let buf = "";
        let wordCount = 0;
        for (let i = 0; i < words.length; i++) {
          buf += words[i];
          if (words[i].trim().length > 0) wordCount++;
          if (wordCount >= 7 || i === words.length - 1) {
            const span = document.createElement("span");
            span.className = "scrub-line";
            span.setAttribute("aria-hidden", "true");
            span.textContent = buf;
            frag.appendChild(span);
            scrubLines.push(span);
            buf = "";
            wordCount = 0;
          }
        }
        node.parentNode.replaceChild(frag, node);
      });
    });
  }

  function rebuildLayoutCache() {
    const vh = window.innerHeight || document.documentElement.clientHeight || 800;
    const docHeight = Math.max(1, document.documentElement.scrollHeight - vh);
    const heroHeight = heroSection ? (heroSection.offsetHeight || vh) : vh;
    const reelRunwayTop = reelRunway ? getOffsetTopRelativeToDoc(reelRunway) : 0;
    const reelScrollDist = reelRunway ? Math.max(1, (reelRunway.offsetHeight || vh) - vh) : 1;

    cached = {
      docHeight,
      vh,
      heroHeight,
      reelRunwayTop,
      reelScrollDist,
      sections: navSections.map((s) => ({
        link: s.link,
        href: s.link.getAttribute("href"),
        top: getOffsetTopRelativeToDoc(s.el)
      })),
      headings: scrubHeadings.map((el) => ({
        el,
        top: getOffsetTopRelativeToDoc(el),
        h: el.offsetHeight || 40
      })),
      lines: scrubLines.map((el) => ({
        el,
        top: getOffsetTopRelativeToDoc(el),
        h: el.offsetHeight || 20
      })),
      cards: borderCards.map((el) => ({
        el,
        top: getOffsetTopRelativeToDoc(el),
        h: el.offsetHeight || 120
      })),
      textBlocks: scrubBlocks.map((el) => ({
        el,
        top: getOffsetTopRelativeToDoc(el),
        h: el.offsetHeight || 24
      })),
      boxEls: boxElements.map((el, idx) => ({
        el,
        top: getOffsetTopRelativeToDoc(el),
        stagger: (idx % 3) * 0.045
      }))
    };
    scrollDirty = true;
    scheduleFrame();
  }

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  // Global 70% completion rule normalizer
  function norm70(rawProgress) {
    return clamp01(rawProgress / 0.7);
  }

  let scrollDirty = true;
  let rafId = null;
  const reelHiddenState = reelItems.map(() => true);

  function renderReelFrame(y) {
    if (!reelRunway || reelItems.length === 0) return;
    const p = clamp01((y - cached.reelRunwayTop) / cached.reelScrollDist);
    const activeIdx = p * (reelItems.length - 1);
    const rowStep = window.innerWidth <= 600 ? 46 : 58;

    // Seamless bold group header swap at group boundaries (6.5 and 13.5) — class toggle only, zero textContent mutation
    const nextGroup = activeIdx >= 13.5 ? 2 : activeIdx >= 6.5 ? 1 : 0;
    setReelGroup(nextGroup);

    // Liquid-smooth bidirectional 1:1 roll — ZERO filter blur, constant font-weight, 3–4 visible rows
    for (let i = 0; i < reelItems.length; i++) {
      const item = reelItems[i];
      const delta = i - activeIdx;
      const absD = Math.abs(delta);
      if (absD >= 2.3) {
        if (!reelHiddenState[i]) {
          item.style.opacity = "0";
          item.style.visibility = "hidden";
          item.style.willChange = "auto";
          reelHiddenState[i] = true;
        }
        continue;
      }

      // Asymmetric optical depth curve: -1 ~0.30, 0 = 1.00, +1 ~0.38, +2 ~0.15
      let op;
      if (delta <= 0) {
        op = absD <= 1 ? (1 - 0.70 * absD) : Math.max(0, 0.30 * (1 - (absD - 1) / 1.3));
      } else if (delta <= 1) {
        op = 1 - 0.62 * delta;
      } else {
        op = Math.max(0, 0.38 - 0.23 * (delta - 1));
      }
      const sc = absD <= 1 ? (1 - 0.07 * absD) : Math.max(0.86, 0.93 - 0.05 * (absD - 1));
      const yOff = delta * rowStep;

      if (reelHiddenState[i]) {
        item.style.visibility = "visible";
        item.style.willChange = "transform, opacity";
        reelHiddenState[i] = false;
      }
      item.style.opacity = op.toFixed(3);
      item.style.transform = "translate3d(0, " + yOff.toFixed(2) + "px, 0) scale(" + sc.toFixed(3) + ")";
    }
  }

  function renderScrollFrame() {
    rafId = null;
    if (!scrollDirty) return;
    scrollDirty = false;

    const y = window.scrollY || document.documentElement.scrollTop || 0;
    const vh = cached.vh;

    if (isMenuOpen() && Math.abs(y - menuOpenScrollY) > 6) {
      closeMobileMenu();
    }

    // Progress bar (scaleX GPU-only, visible both themes)
    if (progressBar) {
      progressBar.style.transform = "scaleX(" + clamp01(y / cached.docHeight).toFixed(4) + ")";
    }

    if (navbar) navbar.classList.toggle("scrolled", y > 24);

    // Active nav link
    let currentHref = "";
    for (let i = 0; i < cached.sections.length; i++) {
      if (y >= cached.sections[i].top - 160) currentHref = cached.sections[i].href;
    }
    for (let i = 0; i < cached.sections.length; i++) {
      cached.sections[i].link.classList.toggle("active", cached.sections[i].href === currentHref);
    }

    if (prefersReducedMotion) return;

    // Track whether user is inside #skills-reel (for mobile canvas freeze-without-clear)
    const inReelNow = reelRunway && y >= cached.reelRunwayTop - vh * 0.1 && y <= cached.reelRunwayTop + cached.reelScrollDist + vh * 0.1;
    if (inReelNow) {
      currentlyInReel = true;
      lastReelScrollTs = performance.now();
    } else {
      currentlyInReel = false;
    }

    // Accelerated Hero / Header Flow (viewport-culled: zero writes when hero is offscreen)
    if (heroContent && y <= cached.heroHeight + 40) {
      const hp = clamp01(y / Math.max(1, cached.heroHeight * 0.65));
      const heroTy = -hp * 24;
      const heroOp = 1 - hp * 0.28;
      heroContent.style.setProperty("--hero-y", heroTy.toFixed(2) + "px");
      heroContent.style.setProperty("--hero-op", heroOp.toFixed(3));
    }

    // Headings left-to-right sweep (viewport-culled; always 100% at page bottom)
    const atPageBottom = y >= cached.docHeight - 48;
    for (let i = 0; i < cached.headings.length; i++) {
      const item = cached.headings[i];
      const relY = item.top - y;
      if (!atPageBottom && (relY > vh * 1.15 || relY + item.h < -vh * 0.25)) continue;
      const raw = (vh - relY) / vh;
      const p = atPageBottom ? 1 : norm70(raw * 1.45);
      item.el.style.setProperty("--reveal-progress", (p * 100).toFixed(1) + "%");
    }

    // Visible Inside-Box Text Motion (viewport-culled)
    const travel = window.innerWidth <= 600 ? 16 : 22;
    for (let i = 0; i < cached.boxEls.length; i++) {
      const be = cached.boxEls[i];
      const relY = be.top - y;
      if (!atPageBottom && (relY > vh * 1.15 || relY < -vh * 0.25)) continue;
      const raw = (vh - relY) / vh;
      const p = clamp01((raw - be.stagger) / 0.56);
      const eased = 1 - Math.pow(1 - p, 2.4);
      be.el.style.setProperty("--el-y", ((1 - eased) * travel).toFixed(2) + "px");
      be.el.style.setProperty("--el-op", (0.08 + 0.92 * eased).toFixed(3));
    }

    for (let i = 0; i < cached.textBlocks.length; i++) {
      const tb = cached.textBlocks[i];
      const relY = tb.top - y;
      if (!atPageBottom && (relY > vh * 1.15 || relY + tb.h < -vh * 0.25)) continue;
      const raw = (vh - relY) / vh;
      const p = norm70(raw);
      const eased = 1 - Math.pow(1 - p, 2.2);
      tb.el.style.setProperty("--block-y", ((1 - eased) * travel).toFixed(2) + "px");
      tb.el.style.setProperty("--block-op", (0.08 + 0.92 * eased).toFixed(3));
    }

    for (let i = 0; i < cached.lines.length; i++) {
      const ln = cached.lines[i];
      const relY = ln.top - y;
      if (!atPageBottom && (relY > vh * 1.15 || relY + ln.h < -vh * 0.25)) continue;
      let op = 1;
      if (relY > vh * 0.72) {
        const t = clamp01((vh - relY) / (vh * 0.28));
        op = 0.25 + 0.75 * t;
      } else if (relY < vh * 0.08) {
        const t = clamp01((relY + vh * 0.12) / (vh * 0.20));
        op = 0.50 + 0.50 * t;
      }
      ln.el.style.setProperty("--line-opacity", op.toFixed(3));
    }

    // Clockwise Top-Right SVG <path> Border Sweep (70% threshold; closes cleanly at bottom of page)
    for (let i = 0; i < svgBorderEntries.length; i++) {
      const entry = svgBorderEntries[i];
      const relTop = entry.top - y;
      if (relTop > vh * 1.2 || relTop + entry.h < -vh * 0.4) continue;
      const raw = (vh - relTop) / vh;
      const bp = (atPageBottom && relTop < vh * 0.85) ? 1 : norm70(raw);
      const eased = 1 - Math.pow(1 - bp, 2.1);
      entry.path.style.strokeDashoffset = (entry.len * (1 - eased)).toFixed(2);
      if (bp <= 0.01) {
        entry.card.classList.remove("border-drawing", "border-drawn");
      } else if (bp >= 0.99) {
        entry.card.classList.remove("border-drawing");
        entry.card.classList.add("border-drawn");
      } else {
        entry.card.classList.add("border-drawing");
        entry.card.classList.remove("border-drawn");
      }
    }

    // Ambient card rim arc
    for (let i = 0; i < cached.cards.length; i++) {
      const card = cached.cards[i];
      const relCenter = card.top + card.h * 0.5 - y;
      if (relCenter < -vh * 0.5 || relCenter > vh * 1.5) continue;
      const norm = clamp01(1 - Math.abs(relCenter - vh * 0.5) / (vh * 0.72));
      card.el.style.setProperty("--border-angle", (110 + (relCenter / vh) * 140).toFixed(1) + "deg");
      card.el.style.setProperty("--border-glow", (0.10 + norm * 0.28).toFixed(3));
    }

    // Zero-Lag Single Continuous Boxless Rolling Skill Reel (Direct 1:1 Scroll Map)
    renderReelFrame(y);
  }

  function scheduleFrame() {
    if (rafId === null) {
      rafId = requestAnimationFrame(renderScrollFrame);
    }
  }

  window.addEventListener("scroll", () => {
    scrollDirty = true;
    scheduleFrame();
  }, { passive: true });

  // Cursor-tracked rim spotlight (fine pointer desktop only)
  if (isFinePointer && !prefersReducedMotion) {
    let pendingCard = null;
    let pointerX = 0;
    let pointerY = 0;
    let cardRaf = null;
    borderCards.forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        pendingCard = card;
        pointerX = e.clientX;
        pointerY = e.clientY;
        if (!cardRaf) {
          cardRaf = requestAnimationFrame(() => {
            if (pendingCard) {
              const r = pendingCard.getBoundingClientRect();
              pendingCard.style.setProperty("--mx", (pointerX - r.left).toFixed(1) + "px");
              pendingCard.style.setProperty("--my", (pointerY - r.top).toFixed(1) + "px");
            }
            cardRaf = null;
          });
        }
      }, { passive: true });
    });
  }

  if (!prefersReducedMotion) {
    root.classList.add("js-scrub");
    root.classList.add("js-reel");
  }

  function initScrub() {
    wrapScrubTextBlocks();
    rebuildLayoutCache();
    initOrUpdateCardBorders();
    scrollDirty = true;
    scheduleFrame();
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(initScrub);
  } else {
    window.addEventListener("load", initScrub, { once: true });
  }
  rebuildLayoutCache();
  initOrUpdateCardBorders();

  let resizeTimer = null;
  let lastResizeWidth = window.innerWidth;
  window.addEventListener("resize", () => {
    if (window.innerWidth > 980 && isMenuOpen()) {
      closeMobileMenu();
    }
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (Math.abs(window.innerWidth - lastResizeWidth) > 8) {
        lastResizeWidth = window.innerWidth;
        wrapScrubTextBlocks();
      }
      rebuildLayoutCache();
      initOrUpdateCardBorders();
      scrollDirty = true;
      scheduleFrame();
    }, 160);
  }, { passive: true });

  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(rebuildLayoutCache, 140);
    });
    ro.observe(document.body);
  }
})();
