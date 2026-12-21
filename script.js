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

  let toastTimer = null;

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

    if (announce) {
      showToast(`Theme // ${THEME_LABELS[validTheme]}`);
    }
  }

  // Initialize saved theme
  const savedTheme = localStorage.getItem("asv-portfolio-theme");
  if (savedTheme && THEMES.includes(savedTheme)) {
    applyTheme(savedTheme, false);
  }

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

  // Custom Cursor & Subtle Card Tilt (desktop fine pointer only)
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
