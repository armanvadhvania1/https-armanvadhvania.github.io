(() => {
  const THEMES = ["studio", "cinema", "apex", "terminal"];
  const THEME_LABELS = {
    studio: "Studio Light",
    cinema: "Cinema Dark",
    apex: "Apex Telemetry",
    terminal: "Terminal Phosphor",
  };

  const root = document.documentElement;
  const themeButtons = document.querySelectorAll(".theme-btn");
  const toastEl = document.getElementById("theme-toast");
  const yearEl = document.getElementById("year");
  const clockEl = document.getElementById("blr-time");
  const canvas = document.getElementById("bg-canvas");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let toastTimer = null;
  let particleEngine = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 1800);
  }

  function applyTheme(themeName, announce = false) {
    const validTheme = THEMES.includes(themeName) ? themeName : "cinema";
    root.setAttribute("data-theme", validTheme);
    localStorage.setItem("asv-portfolio-theme", validTheme);

    themeButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.themeTarget === validTheme);
    });

    if (particleEngine) {
      particleEngine.setTheme(validTheme);
    }

    if (announce) {
      showToast(`Theme // ${THEME_LABELS[validTheme]}`);
    }
  }

  // Initialize saved theme
  const savedTheme = localStorage.getItem("asv-portfolio-theme");
  const initialTheme = savedTheme && THEMES.includes(savedTheme) ? savedTheme : (root.getAttribute("data-theme") || "cinema");
  applyTheme(initialTheme, false);

  // Theme button clicks
  themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyTheme(btn.dataset.themeTarget, true);
    });
  });

  // Keyboard shortcuts: 'T' cycles themes, '1'-'4' selects theme
  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;

    const key = e.key.toLowerCase();
    if (key === "t") {
      const current = root.getAttribute("data-theme") || "cinema";
      const nextIndex = (THEMES.indexOf(current) + 1) % THEMES.length;
      applyTheme(THEMES[nextIndex], true);
    } else if (["1", "2", "3", "4"].includes(key)) {
      applyTheme(THEMES[Number(key) - 1], true);
    }
  });

  // Dynamic Year
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Live Bengaluru (IST) Clock
  function updateClock() {
    if (!clockEl) return;
    try {
      const now = new Date();
      const formatted = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).format(now);
      clockEl.textContent = `BLR ${formatted}`;
    } catch {
      clockEl.textContent = "BLR IST";
    }
  }
  updateClock();
  setInterval(updateClock, 1000);

  // Scroll Reveal via IntersectionObserver
  const revealEls = document.querySelectorAll(".reveal-up");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    revealEls.forEach((el, idx) => {
      el.style.transitionDelay = `${Math.min((idx % 4) * 60, 180)}ms`;
      observer.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // =========================================================================
  // Theme-Specific Live Hobby Particle Engine
  // - cinema:   Photography & Cinematography (warm anamorphic bokeh, dust & focus marks)
  // - studio:   Photography & Design (minimal aperture iris rings, crosshairs & grain)
  // - apex:     Cars & Motorsport (aero wind-tunnel streamlines & RPM carbon sparks)
  // - terminal: Coding, Tech & Gaming (Java/Python/HTML glyphs & logic mesh nodes)
  // =========================================================================
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let dpr = 1;
    let currentTheme = initialTheme;
    let particles = [];
    let rafId = null;
    let isRunning = true;
    let switchTimer = null;

    const pointer = {
      x: -9999,
      y: -9999,
      nx: 0, // normalized -0.5 to 0.5
      ny: 0,
      active: false,
    };

    const CODE_TOKENS = [
      "Java", "Python", "HTML", "class", "public", "void",
      "def", "import", "<html>", "</div>", "{}", "=>",
      "<>", "01", "return", "main()",
    ];

    const rand = (min, max) => Math.random() * (max - min) + min;
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createParticlesForTheme(theme) {
      const areaFactor = Math.min(Math.max((width * height) / (1280 * 800), 0.55), 1.45);
      const list = [];

      if (theme === "cinema") {
        // Large soft anamorphic bokeh orbs (cinematography)
        const bokehCount = Math.round(14 * areaFactor);
        for (let i = 0; i < bokehCount; i++) {
          list.push({
            kind: "bokeh",
            x: rand(0, width),
            y: rand(0, height),
            r: rand(26, 88),
            vx: rand(-0.14, 0.14),
            vy: rand(-0.22, -0.05),
            alpha: rand(0.035, 0.095),
            phase: rand(0, Math.PI * 2),
            depth: rand(0.2, 0.9),
            warm: Math.random() > 0.25,
          });
        }
        // Fine floating 35mm dust motes
        const dustCount = Math.round(34 * areaFactor);
        for (let i = 0; i < dustCount; i++) {
          list.push({
            kind: "dust",
            x: rand(0, width),
            y: rand(0, height),
            r: rand(0.8, 2.2),
            vx: rand(-0.18, 0.18),
            vy: rand(-0.32, -0.08),
            alpha: rand(0.14, 0.42),
            phase: rand(0, Math.PI * 2),
            depth: rand(0.3, 1.0),
          });
        }
        // Subtle focus reticles
        const reticleCount = Math.round(6 * areaFactor);
        for (let i = 0; i < reticleCount; i++) {
          list.push({
            kind: "reticle",
            x: rand(60, Math.max(width - 60, 80)),
            y: rand(60, Math.max(height - 60, 80)),
            size: rand(7, 13),
            vx: rand(-0.08, 0.08),
            vy: rand(-0.08, 0.08),
            alpha: rand(0.08, 0.2),
            phase: rand(0, Math.PI * 2),
            depth: rand(0.4, 0.8),
          });
        }
      } else if (theme === "studio") {
        // Minimal aperture iris rings (photography)
        const irisCount = Math.round(9 * areaFactor);
        for (let i = 0; i < irisCount; i++) {
          list.push({
            kind: "iris",
            x: rand(0, width),
            y: rand(0, height),
            r: rand(18, 56),
            sides: Math.random() > 0.4 ? 6 : 8,
            angle: rand(0, Math.PI * 2),
            rotSpeed: rand(-0.0025, 0.0025),
            vx: rand(-0.16, 0.16),
            vy: rand(-0.16, 0.16),
            alpha: rand(0.05, 0.12),
            depth: rand(0.3, 0.85),
          });
        }
        // Viewfinder micro crosshairs
        const markCount = Math.round(14 * areaFactor);
        for (let i = 0; i < markCount; i++) {
          list.push({
            kind: "mark",
            x: rand(0, width),
            y: rand(0, height),
            size: rand(4, 8),
            vx: rand(-0.12, 0.12),
            vy: rand(-0.12, 0.12),
            alpha: rand(0.1, 0.24),
            depth: rand(0.4, 1.0),
          });
        }
        // Paper grain specks
        const speckCount = Math.round(28 * areaFactor);
        for (let i = 0; i < speckCount; i++) {
          list.push({
            kind: "speck",
            x: rand(0, width),
            y: rand(0, height),
            r: rand(0.8, 2.0),
            vx: rand(-0.14, 0.14),
            vy: rand(-0.18, 0.18),
            alpha: rand(0.08, 0.2),
            depth: rand(0.2, 0.9),
          });
        }
      } else if (theme === "apex") {
        // High-speed aerodynamic streamlines (cars / motorsport)
        const streamCount = Math.round(20 * areaFactor);
        for (let i = 0; i < streamCount; i++) {
          list.push({
            kind: "stream",
            x: rand(0, width),
            y: rand(0, height),
            len: rand(70, 190),
            speed: rand(1.4, 3.8),
            alpha: rand(0.06, 0.18),
            accent: Math.random() > 0.62,
            width: rand(0.8, 1.6),
          });
        }
        // Glowing RPM / brake-dust sparks
        const sparkCount = Math.round(32 * areaFactor);
        for (let i = 0; i < sparkCount; i++) {
          list.push({
            kind: "spark",
            x: rand(0, width),
            y: rand(0, height),
            r: rand(0.9, 2.2),
            speed: rand(1.8, 4.6),
            vy: rand(-0.35, -0.05),
            alpha: rand(0.2, 0.55),
            accent: Math.random() > 0.4,
          });
        }
      } else if (theme === "terminal") {
        // Circuit / game-engine constellation nodes (tech & gaming)
        const nodeCount = Math.round(34 * areaFactor);
        for (let i = 0; i < nodeCount; i++) {
          list.push({
            kind: "node",
            x: rand(0, width),
            y: rand(0, height),
            r: rand(1.3, 2.6),
            vx: rand(-0.38, 0.38),
            vy: rand(-0.38, 0.38),
            alpha: rand(0.25, 0.6),
          });
        }
        // Floating Java / Python / HTML syntax tokens (coding)
        const glyphCount = Math.round(18 * areaFactor);
        for (let i = 0; i < glyphCount; i++) {
          list.push({
            kind: "glyph",
            text: pick(CODE_TOKENS),
            x: rand(0, width),
            y: rand(0, height),
            vy: rand(0.25, 0.72),
            vx: rand(-0.08, 0.08),
            size: Math.round(rand(11, 14)),
            alpha: rand(0.09, 0.22),
          });
        }
      }

      return list;
    }

    function drawCinema(t) {
      const px = pointer.active ? pointer.nx * 24 : 0;
      const py = pointer.active ? pointer.ny * 18 : 0;

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -120) p.y = height + 120;
        if (p.y > height + 120) p.y = -120;
        if (p.x < -120) p.x = width + 120;
        if (p.x > width + 120) p.x = -120;

        const dx = p.x + px * p.depth;
        const dy = p.y + py * p.depth;

        if (p.kind === "bokeh") {
          const pulse = 0.8 + 0.2 * Math.sin(t * 0.0009 + p.phase);
          const a = p.alpha * pulse;
          const grad = ctx.createRadialGradient(dx, dy, p.r * 0.12, dx, dy, p.r);
          if (p.warm) {
            grad.addColorStop(0, `rgba(229, 169, 60, ${a})`);
            grad.addColorStop(0.65, `rgba(229, 169, 60, ${a * 0.35})`);
            grad.addColorStop(1, "rgba(229, 169, 60, 0)");
          } else {
            grad.addColorStop(0, `rgba(242, 241, 237, ${a * 0.85})`);
            grad.addColorStop(0.7, `rgba(242, 241, 237, ${a * 0.25})`);
            grad.addColorStop(1, "rgba(242, 241, 237, 0)");
          }
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(dx, dy, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === "dust") {
          const twinkle = 0.65 + 0.35 * Math.sin(t * 0.0022 + p.phase);
          ctx.fillStyle = `rgba(242, 224, 182, ${p.alpha * twinkle})`;
          ctx.beginPath();
          ctx.arc(dx, dy, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === "reticle") {
          const a = p.alpha * (0.7 + 0.3 * Math.sin(t * 0.0014 + p.phase));
          ctx.strokeStyle = `rgba(229, 169, 60, ${a})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(dx - p.size, dy);
          ctx.lineTo(dx + p.size, dy);
          ctx.moveTo(dx, dy - p.size);
          ctx.lineTo(dx, dy + p.size);
          ctx.stroke();
        }
      }
    }

    function drawStudio() {
      const px = pointer.active ? pointer.nx * 18 : 0;
      const py = pointer.active ? pointer.ny * 14 : 0;

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -80) p.x = width + 80;
        if (p.x > width + 80) p.x = -80;
        if (p.y < -80) p.y = height + 80;
        if (p.y > height + 80) p.y = -80;

        const dx = p.x + px * p.depth;
        const dy = p.y + py * p.depth;

        if (p.kind === "iris") {
          p.angle += p.rotSpeed;
          ctx.save();
          ctx.translate(dx, dy);
          ctx.rotate(p.angle);
          ctx.strokeStyle = `rgba(18, 18, 18, ${p.alpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          for (let i = 0; i < p.sides; i++) {
            const ang = (i / p.sides) * Math.PI * 2;
            const x = Math.cos(ang) * p.r;
            const y = Math.sin(ang) * p.r;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.stroke();
          ctx.restore();
        } else if (p.kind === "mark") {
          ctx.strokeStyle = `rgba(18, 18, 18, ${p.alpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(dx - p.size, dy);
          ctx.lineTo(dx + p.size, dy);
          ctx.moveTo(dx, dy - p.size);
          ctx.lineTo(dx, dy + p.size);
          ctx.stroke();
        } else if (p.kind === "speck") {
          ctx.fillStyle = `rgba(18, 18, 18, ${p.alpha})`;
          ctx.beginPath();
          ctx.arc(dx, dy, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    function drawApex() {
      const slope = -0.14; // sleek aero slipstream tilt

      for (const p of particles) {
        if (p.kind === "stream") {
          p.x += p.speed;
          p.y += p.speed * slope;
          if (p.x - p.len > width) {
            p.x = -rand(40, 160);
            p.y = rand(0, height + 120);
          }
          if (p.y < -80) p.y = height + 80;

          // Subtle aerodynamic deflection around cursor
          let bend = 0;
          if (pointer.active) {
            const distX = p.x - pointer.x;
            const distY = p.y - pointer.y;
            const dist = Math.hypot(distX, distY);
            if (dist < 140) {
              bend = (1 - dist / 140) * (distY >= 0 ? 18 : -18);
            }
          }

          const x2 = p.x - p.len;
          const y2 = p.y - p.len * slope;
          const grad = ctx.createLinearGradient(x2, y2, p.x, p.y);
          const color = p.accent ? "255, 59, 48" : "244, 246, 248";
          grad.addColorStop(0, `rgba(${color}, 0)`);
          grad.addColorStop(0.7, `rgba(${color}, ${p.alpha})`);
          grad.addColorStop(1, `rgba(${color}, ${p.alpha * 1.4})`);

          ctx.strokeStyle = grad;
          ctx.lineWidth = p.width;
          ctx.beginPath();
          ctx.moveTo(x2, y2);
          ctx.quadraticCurveTo((x2 + p.x) * 0.5, (y2 + p.y) * 0.5 + bend, p.x, p.y);
          ctx.stroke();
        } else if (p.kind === "spark") {
          p.x += p.speed;
          p.y += p.vy;
          if (p.x > width + 20) {
            p.x = -20;
            p.y = rand(0, height);
          }
          if (p.y < -20) p.y = height + 20;

          const color = p.accent ? "255, 59, 48" : "210, 218, 228";
          ctx.fillStyle = `rgba(${color}, ${p.alpha})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    function drawTerminal() {
      const nodes = [];

      ctx.font = '500 12px "JetBrains Mono", monospace';
      for (const p of particles) {
        if (p.kind === "glyph") {
          p.y += p.vy;
          p.x += p.vx;
          if (p.y > height + 30) {
            p.y = -20;
            p.x = rand(0, width);
            p.text = pick(CODE_TOKENS);
          }
          ctx.font = `500 ${p.size}px "JetBrains Mono", monospace`;
          ctx.fillStyle = `rgba(52, 211, 153, ${p.alpha})`;
          ctx.fillText(p.text, p.x, p.y);
        } else if (p.kind === "node") {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > width) p.vx *= -1;
          if (p.y < 0 || p.y > height) p.vy *= -1;
          nodes.push(p);

          ctx.fillStyle = `rgba(52, 211, 153, ${p.alpha})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Connect nearby nodes into a live logic/mesh graph
      const maxDist = 125;
      ctx.lineWidth = 0.75;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < maxDist) {
            const opacity = (1 - dist / maxDist) * 0.16;
            ctx.strokeStyle = `rgba(52, 211, 153, ${opacity})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        if (pointer.active) {
          const pDist = Math.hypot(a.x - pointer.x, a.y - pointer.y);
          if (pDist < 160) {
            const opacity = (1 - pDist / 160) * 0.28;
            ctx.strokeStyle = `rgba(52, 211, 153, ${opacity})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }
    }

    function tick(t) {
      if (!isRunning) return;
      ctx.clearRect(0, 0, width, height);

      if (currentTheme === "cinema") drawCinema(t);
      else if (currentTheme === "studio") drawStudio(t);
      else if (currentTheme === "apex") drawApex(t);
      else if (currentTheme === "terminal") drawTerminal(t);

      rafId = requestAnimationFrame(tick);
    }

    function setTheme(themeName) {
      if (themeName === currentTheme && particles.length > 0) return;
      currentTheme = themeName;
      canvas.classList.add("switching");
      clearTimeout(switchTimer);
      switchTimer = setTimeout(() => {
        particles = createParticlesForTheme(currentTheme);
        canvas.classList.remove("switching");
      }, 140);
    }

    resize();
    particles = createParticlesForTheme(currentTheme);
    rafId = requestAnimationFrame(tick);

    window.addEventListener("resize", () => {
      resize();
      particles = createParticlesForTheme(currentTheme);
    });

    window.addEventListener("mousemove", (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.nx = e.clientX / Math.max(width, 1) - 0.5;
      pointer.ny = e.clientY / Math.max(height, 1) - 0.5;
      pointer.active = true;
    });

    document.addEventListener("mouseleave", () => {
      pointer.active = false;
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        isRunning = false;
        if (rafId) cancelAnimationFrame(rafId);
      } else {
        isRunning = true;
        rafId = requestAnimationFrame(tick);
      }
    });

    particleEngine = { setTheme };
  }

  // Custom Cursor & Subtle Card Tilt (desktop fine pointer only)
  const hasFinePointer = window.matchMedia("(pointer: fine)").matches;

  if (hasFinePointer && !prefersReducedMotion) {
    const dot = document.querySelector(".cursor-dot");
    const ring = document.querySelector(".cursor-ring");

    if (dot && ring) {
      let mouseX = 0;
      let mouseY = 0;
      let ringX = 0;
      let ringY = 0;

      document.addEventListener("mousemove", (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        document.body.classList.add("cursor-active");
        dot.style.left = `${mouseX}px`;
        dot.style.top = `${mouseY}px`;
      });

      document.addEventListener("mouseleave", () => {
        document.body.classList.remove("cursor-active");
      });

      function animateRing() {
        ringX += (mouseX - ringX) * 0.18;
        ringY += (mouseY - ringY) * 0.18;
        ring.style.left = `${ringX}px`;
        ring.style.top = `${ringY}px`;
        requestAnimationFrame(animateRing);
      }
      requestAnimationFrame(animateRing);

      const interactiveEls = document.querySelectorAll("a, button, [data-cursor]");
      interactiveEls.forEach((el) => {
        el.addEventListener("mouseenter", () => document.body.classList.add("cursor-hover"));
        el.addEventListener("mouseleave", () => document.body.classList.remove("cursor-hover"));
      });
    }

    // Subtle 3D tilt on cards
    const tiltCards = document.querySelectorAll("[data-tilt]");
    tiltCards.forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(700px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg) translateY(-4px)`;
      });

      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }
})();
