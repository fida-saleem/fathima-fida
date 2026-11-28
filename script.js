/* ==========================================================================
   FATHIMA FIDA — PORTFOLIO INTERACTIVITY
   Handles: custom cursor, mouse spotlight, 3D card tilt, parallax,
   scroll reveals, nav scroll spy, skill filters, console tabs, resume modal.
   ========================================================================== */

(function () {
  "use strict";

  const isTouchDevice =
    window.matchMedia("(hover: none), (pointer: coarse)").matches ||
    "ontouchstart" in window && navigator.maxTouchPoints > 0;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Toast Notification Helper
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3600);
  }

  /* ------------------------------------------------------------------------
     2. Smooth Mouse Spotlight & Custom Lavender Cursor (Desktop Only)
     ------------------------------------------------------------------------ */
  const cursorDot = document.getElementById("cursor-dot");
  const cursorRing = document.getElementById("cursor-ring");
  const rootStyle = document.documentElement.style;

  if (!isTouchDevice && !prefersReducedMotion && cursorDot && cursorRing) {
    document.body.classList.add("has-custom-cursor");

    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.35;
    let ringX = targetX;
    let ringY = targetY;
    let spotX = targetX;
    let spotY = targetY;

    window.addEventListener(
      "mousemove",
      (e) => {
        targetX = e.clientX;
        targetY = e.clientY;
        cursorDot.style.left = `${targetX}px`;
        cursorDot.style.top = `${targetY}px`;
      },
      { passive: true }
    );

    function animateMouseEffects() {
      // Smoothly lerp ring and spotlight
      ringX += (targetX - ringX) * 0.18;
      ringY += (targetY - ringY) * 0.18;
      spotX += (targetX - spotX) * 0.09;
      spotY += (targetY - spotY) * 0.09;

      cursorRing.style.left = `${ringX}px`;
      cursorRing.style.top = `${ringY}px`;
      rootStyle.setProperty("--mouse-x", `${spotX}px`);
      rootStyle.setProperty("--mouse-y", `${spotY}px`);

      requestAnimationFrame(animateMouseEffects);
    }

    requestAnimationFrame(animateMouseEffects);

    // Enlarge ring over interactive elements
    const hoverTargets = document.querySelectorAll("a, button, input, textarea, .skill-card, .project-card, .chart-node");
    hoverTargets.forEach((el) => {
      el.addEventListener("mouseenter", () => document.body.classList.add("cursor-hover"));
      el.addEventListener("mouseleave", () => document.body.classList.remove("cursor-hover"));
    });
  }

  /* ------------------------------------------------------------------------
     3. Magnetic Hover Effect for Buttons
     ------------------------------------------------------------------------ */
  if (!isTouchDevice && !prefersReducedMotion) {
    document.querySelectorAll(".magnetic").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const rect = btn.getBoundingClientRect();
        const offsetX = (e.clientX - rect.left - rect.width / 2) * 0.18;
        const offsetY = (e.clientY - rect.top - rect.height / 2) * 0.18;
        btn.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
      });

      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. 3D Tilt & Glare Effect on Project Cards
     ------------------------------------------------------------------------ */
  if (!isTouchDevice && !prefersReducedMotion) {
    document.querySelectorAll(".tilt-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateY = ((x - centerX) / centerX) * 6;
        const rotateX = ((centerY - y) / centerY) * 6;

        card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
        card.style.setProperty("--glare-x", `${(x / rect.width) * 100}%`);
        card.style.setProperty("--glare-y", `${(y / rect.height) * 100}%`);
      });

      card.addEventListener("mouseleave", () => {
        card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)";
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Subtle Mouse Parallax on Selected Elements
     ------------------------------------------------------------------------ */
  if (!isTouchDevice && !prefersReducedMotion) {
    const parallaxEls = document.querySelectorAll("[data-parallax]");
    window.addEventListener(
      "mousemove",
      (e) => {
        const normX = e.clientX / window.innerWidth - 0.5;
        const normY = e.clientY / window.innerHeight - 0.5;

        parallaxEls.forEach((el) => {
          const factor = parseFloat(el.dataset.parallax || "0") * 100;
          const moveX = normX * factor;
          const moveY = normY * factor;
          el.style.transform = `translate3d(${moveX.toFixed(1)}px, ${moveY.toFixed(1)}px, 0)`;
        });
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     6. Hero Text Reveal & IntersectionObserver Section Reveals
     ------------------------------------------------------------------------ */
  const heroReveals = document.querySelectorAll(".reveal-hero");
  heroReveals.forEach((el, index) => {
    setTimeout(() => {
      el.classList.add("is-visible");
    }, 90 + index * 95);
  });

  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------------
     7. Sticky Header, Scroll Progress & Active Section Spy
     ------------------------------------------------------------------------ */
  const header = document.getElementById("site-header");
  const scrollProgress = document.getElementById("scroll-progress");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("main section[id]");

  function onScroll() {
    const scrollY = window.scrollY;
    if (header) {
      header.classList.toggle("scrolled", scrollY > 18);
    }

    if (scrollProgress) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const percent = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;
      scrollProgress.style.width = `${percent}%`;
    }

    let currentId = "home";
    sections.forEach((sec) => {
      const top = sec.offsetTop - 150;
      if (scrollY >= top) {
        currentId = sec.id;
      }
    });

    navLinks.forEach((link) => {
      const href = link.getAttribute("href");
      link.classList.toggle("active", href === `#${currentId}`);
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------------
     8. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      navMenu.classList.toggle("open", !expanded);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        navToggle.setAttribute("aria-expanded", "false");
        navMenu.classList.remove("open");
      });
    });
  }

  /* ------------------------------------------------------------------------
     9. Hero Analytics Console Tabs & Interactive Chart Nodes
     ------------------------------------------------------------------------ */
  const consoleTabs = document.querySelectorAll(".console-tab");
  const consolePanels = document.querySelectorAll(".console-panel");

  consoleTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.tab;
      consoleTabs.forEach((t) => {
        const isActive = t === tab;
        t.classList.toggle("active", isActive);
        t.setAttribute("aria-selected", String(isActive));
      });

      consolePanels.forEach((panel) => {
        const match = panel.id === `panel-${target}`;
        panel.hidden = !match;
        panel.classList.toggle("active", match);
      });
    });
  });

  const chartNodes = document.querySelectorAll(".chart-node");
  const chartTooltip = document.getElementById("hero-chart-tooltip");
  if (chartNodes.length && chartTooltip) {
    chartNodes.forEach((node) => {
      node.addEventListener("mouseenter", () => {
        chartNodes.forEach((n) => n.classList.remove("active"));
        node.classList.add("active");
        chartTooltip.textContent = node.dataset.label || "Data Point";
      });
    });
  }

  /* ------------------------------------------------------------------------
     10. Skills Category Filter
     ------------------------------------------------------------------------ */
  const filterBtns = document.querySelectorAll(".filter-btn");
  const skillBlocks = document.querySelectorAll(".skill-category-block");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });

      skillBlocks.forEach((block) => {
        const match = filter === "all" || block.dataset.category === filter;
        block.classList.toggle("is-hidden", !match);
        if (match) {
          block.classList.add("is-visible");
        }
      });
    });
  });

  /* ------------------------------------------------------------------------
     11. GitHub Project Placeholder Buttons
     ------------------------------------------------------------------------ */
  document.querySelectorAll(".btn-project-placeholder").forEach((btn) => {
    btn.addEventListener("click", () => {
      const projectName = btn.dataset.projectName || "this project";
      showToast(`GitHub repository placeholder for "${projectName}". Add the live repo link when published.`);
    });
  });

  /* ------------------------------------------------------------------------
     12. Resume Modal (Download Resume Button)
     ------------------------------------------------------------------------ */
  const openResumeBtn = document.getElementById("open-resume-btn");
  const closeResumeBtn = document.getElementById("close-resume-btn");
  const resumeModal = document.getElementById("resume-modal");

  function openModal() {
    if (!resumeModal) return;
    resumeModal.hidden = false;
    closeResumeBtn?.focus();
  }

  function closeModal() {
    if (!resumeModal) return;
    resumeModal.hidden = true;
    openResumeBtn?.focus();
  }

  openResumeBtn?.addEventListener("click", openModal);
  closeResumeBtn?.addEventListener("click", closeModal);
  resumeModal?.addEventListener("click", (e) => {
    if (e.target === resumeModal) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && resumeModal && !resumeModal.hidden) {
      closeModal();
    }
  });

  /* ------------------------------------------------------------------------
     13. Contact Actions (Copy Placeholder Email & Form Validation)
     ------------------------------------------------------------------------ */
  const copyEmailBtn = document.getElementById("copy-email-btn");
  const emailTextEl = document.getElementById("email-placeholder-text");

  copyEmailBtn?.addEventListener("click", async () => {
    const email = emailTextEl ? emailTextEl.textContent.trim() : "your.email@example.com";
    try {
      await navigator.clipboard.writeText(email);
      copyEmailBtn.textContent = "Copied";
      showToast(`Copied "${email}" — replace with your personal email address.`);
      setTimeout(() => {
        copyEmailBtn.textContent = "Copy";
      }, 2000);
    } catch {
      showToast(`Email placeholder: ${email}`);
    }
  });

  const contactForm = document.getElementById("contact-form");
  contactForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const nameInput = document.getElementById("sender-name");
    const emailInput = document.getElementById("sender-email");
    const msgInput = document.getElementById("sender-message");

    const name = nameInput?.value.trim();
    const email = emailInput?.value.trim();
    const msg = msgInput?.value.trim();

    if (!name || !email || !msg) {
      showToast("Please complete your name, email, and message before sending.");
      return;
    }

    showToast(`Thank you, ${name}! Replace the placeholder email in index.html to activate direct mail delivery.`);
    contactForm.reset();
  });
})();
