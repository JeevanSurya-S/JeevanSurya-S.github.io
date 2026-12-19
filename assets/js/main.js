/* ==========================================================================
   Jeevan Surya Portfolio — Interactive Motion, Telemetry Counters & Canvas
   Lightweight, zero-dependency, respects prefers-reduced-motion
   Enhanced shiny hero particles, mobile drawer auto-close & resilient reveals
   ========================================================================== */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Dynamic Footer Year
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Mobile Navigation Drawer + Auto-Close on Scroll / Outside Click / Resize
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
    if (!mobileDrawer || !menuToggle) return;
    if (!mobileDrawer.classList.contains("open")) return;
    mobileDrawer.classList.remove("open");
    if (navbar) navbar.classList.remove("menu-open");
    menuToggle.setAttribute("aria-expanded", "false");
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      if (isMenuOpen()) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        closeMobileMenu();
      });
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

    window.addEventListener("resize", () => {
      if (window.innerWidth > 980 && isMenuOpen()) {
        closeMobileMenu();
      }
    }, { passive: true });
  }

  // 3. Resilient Scroll-Rise Reveal Engine (Desktop & Mobile)
  const revealItems = Array.from(document.querySelectorAll(".reveal-up"));

  function markRevealed(el) {
    if (el.classList.contains("in-view")) return;
    el.classList.add("in-view");
    window.setTimeout(() => {
      el.classList.add("anim-done");
    }, 950);
  }

  function sweepVisibleReveals() {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    for (let i = 0; i < revealItems.length; i++) {
      const el = revealItems[i];
      if (el.classList.contains("in-view")) continue;
      const rect = el.getBoundingClientRect();
      // Reveal if intersecting viewport OR already scrolled past above fold
      if (rect.top <= vh * 0.96 && rect.bottom >= -120) {
        markRevealed(el);
      } else if (rect.bottom < 0) {
        markRevealed(el);
      }
    }
  }

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    document.documentElement.classList.add("js-reveal");
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
            markRevealed(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.03, rootMargin: "0px 0px -10px 0px" }
    );
    revealItems.forEach((el) => revealObserver.observe(el));

    // Immediate sweep so above-the-fold or fast-scrolled elements never stall
    window.requestAnimationFrame(sweepVisibleReveals);
    window.addEventListener("load", sweepVisibleReveals, { once: true });
  } else {
    revealItems.forEach((el) => {
      el.classList.add("in-view", "anim-done");
    });
  }

  // 4. GPU-Composited Scroll Progress Line, Active Nav & Drawer Auto-Close
  const progressBar = document.getElementById("scrollProgress");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);
  let scrollTicking = false;

  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;

    // Auto-close mobile menu immediately when user scrolls without choosing an item
    if (isMenuOpen() && Math.abs(scrollTop - menuOpenScrollY) > 6) {
      closeMobileMenu();
    }

    if (progressBar) {
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }

    if (navbar) {
      navbar.classList.toggle("scrolled", scrollTop > 24);
    }

    let currentId = "";
    for (const section of sections) {
      const top = section.offsetTop - 160;
      if (scrollTop >= top) {
        currentId = "#" + section.id;
      }
    }
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === currentId);
    });

    // Backup reveal check for rapid momentum scrolling on mobile
    if (!prefersReducedMotion) {
      sweepVisibleReveals();
    }

    scrollTicking = false;
  }

  function onScroll() {
    if (!scrollTicking) {
      window.requestAnimationFrame(updateScrollUI);
      scrollTicking = true;
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  updateScrollUI();

  // 5. KPI Telemetry Counters
  const counters = document.querySelectorAll(".counter");
  function animateCounter(el) {
    const target = Number(el.dataset.target || 0);
    if (!target || prefersReducedMotion) {
      el.textContent = String(target);
      return;
    }
    const duration = 1050;
    const start = performance.now();

    function step(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = String(target);
      }
    }
    requestAnimationFrame(step);
  }

  if ("IntersectionObserver" in window) {
    const kpiObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );
    counters.forEach((c) => kpiObserver.observe(c));
  }

  // 6. Subtle Pointer-Tracking Spotlight Glow on Cards
  document.querySelectorAll(".spotlight-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mouse-x", e.clientX - rect.left + "px");
      card.style.setProperty("--mouse-y", e.clientY - rect.top + "px");
    });
  });

  // 7. Contact Email & WhatsApp Brand Cards (constructed on click; no static targets in HTML)
  const contactEmailCard = document.getElementById("contactEmailCard");
  if (contactEmailCard) {
    contactEmailCard.addEventListener("click", (e) => {
      e.preventDefault();
      const user = "jeevan" + "." + "surya";
      const domain = "icloud" + "." + "com";
      window.location.href = "mail" + "to:" + user + "@" + domain;
    });
  }

  const contactWhatsAppCard = document.getElementById("contactWhatsAppCard");
  if (contactWhatsAppCard) {
    contactWhatsAppCard.addEventListener("click", (e) => {
      e.preventDefault();
      const url = "https://" + "wa.me/" + "theSJS06";
      const win = window.open(url, "_blank", "noopener,noreferrer");
      if (!win) {
        window.location.href = url;
      }
    });
  }

  // 8. Enhanced Shiny Hero Particle Network Canvas
  const canvas = document.getElementById("heroCanvas");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    const palette = [
      "125, 211, 252", // sky-300
      "56, 189, 248",  // sky-400
      "248, 250, 252", // bright star white
      "165, 180, 252"  // indigo-300
    ];
    let width = 0;
    let height = 0;
    let lastWidth = 0;
    let particles = [];
    let animId = null;

    function createParticle() {
      const speed = 0.45 + Math.random() * 0.65;
      const angle = Math.random() * Math.PI * 2;
      const color = palette[Math.floor(Math.random() * palette.length)];
      const isSpark = Math.random() < 0.28;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: isSpark ? 1.8 + Math.random() * 1.4 : 0.9 + Math.random() * 1.3,
        color,
        baseAlpha: isSpark ? 0.8 : 0.48 + Math.random() * 0.3,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.025 + Math.random() * 0.04,
        glowSize: isSpark ? 11 : 6
      };
    }

    function resizeCanvas(forceRebuild) {
      const newWidth = canvas.offsetWidth;
      const newHeight = canvas.offsetHeight;
      if (!forceRebuild && Math.abs(newWidth - lastWidth) < 2 && particles.length > 0) {
        height = newHeight;
        const dprKeep = Math.min(window.devicePixelRatio || 1, 1.75);
        canvas.height = Math.floor(height * dprKeep);
        ctx.setTransform(dprKeep, 0, 0, dprKeep, 0, 0);
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      width = newWidth;
      height = newHeight;
      lastWidth = newWidth;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 768 ? 44 : 88;
      particles = Array.from({ length: count }, createParticle);
    }

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);
      const maxDist = width < 768 ? 115 : 148;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.twinklePhase += p.twinkleSpeed;

        if (p.x < 0) { p.x = 0; p.vx *= -1; }
        else if (p.x > width) { p.x = width; p.vx *= -1; }
        if (p.y < 0) { p.y = 0; p.vy *= -1; }
        else if (p.y > height) { p.y = height; p.vy *= -1; }

        const twinkle = 0.65 + 0.35 * Math.sin(p.twinklePhase);
        const alpha = p.baseAlpha * twinkle;

        // Soft shiny halo glow
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.glowSize);
        grad.addColorStop(0, `rgba(${p.color}, ${(alpha * 0.65).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${p.color}, 0)`);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.glowSize, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        // Crisp luminous particle core
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${Math.min(1, alpha + 0.15).toFixed(3)})`;
        ctx.fill();

        // Luminous connecting network lines
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const lineAlpha = (1 - dist / maxDist) * 0.24;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(125, 211, 252, ${lineAlpha.toFixed(3)})`;
            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
        }
      }

      animId = requestAnimationFrame(drawFrame);
    }

    resizeCanvas(true);
    drawFrame();
    window.addEventListener("resize", () => resizeCanvas(false), { passive: true });

    // Pause animation when tab is hidden to save CPU/RAM
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && animId) {
        cancelAnimationFrame(animId);
        animId = null;
      } else if (!document.hidden && !animId) {
        drawFrame();
      }
    });
  }

  // 9. Subtle Gold Micro-Sparkle Cursor Trail (fine-pointer desktop only)
  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (isFinePointer && !prefersReducedMotion) {
    const sparkleCanvas = document.createElement("canvas");
    sparkleCanvas.className = "sparkle-cursor-canvas";
    sparkleCanvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(sparkleCanvas);

    const sCtx = sparkleCanvas.getContext("2d");
    const goldPalette = ["#F5D076", "#E5B94E", "#FFF3C4"];
    const MAX_SPARKLES = 35;
    const SPAWN_INTERVAL_MS = 26;
    const sparkles = [];
    let lastSpawnTime = 0;
    let lastX = -999;
    let lastY = -999;
    let sparkleRafId = null;
    let sDpr = 1;

    function resizeSparkleCanvas() {
      sDpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      sparkleCanvas.width = Math.floor(w * sDpr);
      sparkleCanvas.height = Math.floor(h * sDpr);
      sCtx.setTransform(sDpr, 0, 0, sDpr, 0, 0);
    }

    function drawFourPointStar(x, y, outerR, innerR) {
      sCtx.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const angle = (i * Math.PI) / 4;
        const px = x + Math.cos(angle) * r;
        const py = y + Math.sin(angle) * r;
        if (i === 0) sCtx.moveTo(px, py);
        else sCtx.lineTo(px, py);
      }
      sCtx.closePath();
      sCtx.fill();
    }

    function stepSparkles(now) {
      sCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = sparkles.length - 1; i >= 0; i--) {
        const p = sparkles[i];
        const age = now - p.born;
        if (age >= p.life) {
          sparkles.splice(i, 1);
          continue;
        }

        const t = age / p.life;
        const alpha = (1 - t) * (1 - t) * p.maxAlpha;
        p.x += p.vx;
        p.y += p.vy;
        const size = p.size * (1 - t * 0.4);

        sCtx.save();
        sCtx.globalAlpha = alpha;
        sCtx.fillStyle = p.color;
        sCtx.shadowColor = p.color;
        sCtx.shadowBlur = p.isStar ? 7 : 5;

        if (p.isStar) {
          drawFourPointStar(p.x, p.y, size, size * 0.28);
        } else {
          sCtx.beginPath();
          sCtx.arc(p.x, p.y, size * 0.5, 0, Math.PI * 2);
          sCtx.fill();
        }
        sCtx.restore();
      }

      if (sparkles.length > 0 && !document.hidden) {
        sparkleRafId = requestAnimationFrame(stepSparkles);
      } else {
        sparkleRafId = null;
      }
    }

    function onPointerMoveSparkle(e) {
      const now = performance.now();
      if (now - lastSpawnTime < SPAWN_INTERVAL_MS) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      if (dx * dx + dy * dy < 9) return;

      lastSpawnTime = now;
      lastX = e.clientX;
      lastY = e.clientY;

      if (sparkles.length >= MAX_SPARKLES) {
        sparkles.shift();
      }

      const isStar = Math.random() < 0.3;
      sparkles.push({
        x: e.clientX + (Math.random() - 0.5) * 10,
        y: e.clientY + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 0.38,
        vy: 0.22 + Math.random() * 0.42,
        size: isStar ? 4.5 + Math.random() * 2.5 : 2 + Math.random() * 2,
        color: goldPalette[Math.floor(Math.random() * goldPalette.length)],
        maxAlpha: 0.55 + Math.random() * 0.3,
        isStar,
        born: now,
        life: 400 + Math.random() * 150
      });

      if (!sparkleRafId && !document.hidden) {
        sparkleRafId = requestAnimationFrame(stepSparkles);
      }
    }

    resizeSparkleCanvas();
    window.addEventListener("resize", resizeSparkleCanvas, { passive: true });
    document.addEventListener("mousemove", onPointerMoveSparkle, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && sparkleRafId) {
        cancelAnimationFrame(sparkleRafId);
        sparkleRafId = null;
        sCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        sparkles.length = 0;
      }
    });
  }
})();
