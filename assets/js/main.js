/* Shared page behaviors. Every module checks for its own elements. */
(function () {
  "use strict";

  const select = (selector, root) => (root || document).querySelector(selector);
  const selectAll = (selector, root) => Array.from((root || document).querySelectorAll(selector));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Theme toggle with guarded storage access. */
  (function themeModule() {
    const button = select(".theme-toggle");
    if (!button) return;
    let theme = "dark";
    try {
      theme = localStorage.getItem("sahar-site-theme") || "dark";
    } catch (error) {
      theme = "dark";
    }
    const applyTheme = (value) => {
      document.documentElement.dataset.theme = value;
      button.setAttribute("aria-label", value === "dark" ? "Switch to light theme" : "Switch to dark theme");
      button.title = value === "dark" ? "Switch to light theme" : "Switch to dark theme";
    };
    applyTheme(theme);
    button.addEventListener("click", () => {
      theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(theme);
      try {
        localStorage.setItem("sahar-site-theme", theme);
      } catch (error) {
        /* Keep the theme for this page even when storage is unavailable. */
      }
    });
  })();

  /* Email links are assembled from split attributes to reduce casual scraping. */
  (function emailModule() {
    selectAll("a.js-email").forEach((link) => {
      const user = link.dataset.user;
      const domain = link.dataset.domain;
      if (!user || !domain) return;
      const address = user + "@" + domain;
      link.href = "mailto:" + address;
      link.removeAttribute("aria-disabled");
    });
  })();

  /* Top scroll progress indicator. */
  (function progressModule() {
    const bar = select("#scroll-progress-bar");
    if (!bar) return;
    let pending = false;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const amount = max > 0 ? (window.scrollY / max) * 100 : 0;
      bar.style.width = Math.max(0, Math.min(100, amount)) + "%";
      pending = false;
    };
    window.addEventListener("scroll", () => {
      if (!pending) {
        pending = true;
        window.requestAnimationFrame(update);
      }
    }, { passive: true });
    update();
  })();

  /* Reveal sections, update the landing-page dot rail and section navigation. */
  (function revealAndSpyModule() {
    const reveals = selectAll(".reveal");
    if ("IntersectionObserver" in window && !reducedMotion) {
      document.documentElement.classList.add("js-reveal");
      const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });
      reveals.forEach((item) => revealObserver.observe(item));
    }

    const sections = selectAll("main [data-section]");
    if (!sections.length || !("IntersectionObserver" in window)) return;
    let rail = select(".dot-rail");
    if (!rail && document.body.dataset.page === "index") {
      rail = document.createElement("nav");
      rail.className = "dot-rail";
      rail.setAttribute("aria-label", "Page sections");
      sections.forEach((section) => {
        const label = section.dataset.section.replace(/-/g, " ");
        const link = document.createElement("a");
        link.href = "#" + section.id;
        link.dataset.label = label;
        link.setAttribute("aria-label", "Go to " + label);
        link.title = label;
        rail.appendChild(link);
      });
      document.body.appendChild(rail);
    }
    const railLinks = rail ? selectAll("a", rail) : [];
    const navLinks = selectAll(".nav__link[href^='#']");
    const spyObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        railLinks.forEach((link) => link.classList.toggle("is-current", link.hash === "#" + id));
        navLinks.forEach((link) => link.classList.toggle("is-current", link.hash === "#" + id));
      });
    }, { rootMargin: "-28% 0px -58% 0px", threshold: 0 });
    sections.forEach((section) => spyObserver.observe(section));
  })();

  /* Counters animate once and retain exact approved values. */
  (function counterModule() {
    const counters = selectAll("[data-counter]");
    if (!counters.length) return;
    const show = (element) => {
      const value = Number(element.dataset.counter);
      if (!Number.isFinite(value)) return;
      if (reducedMotion || !("IntersectionObserver" in window)) {
        element.textContent = value.toFixed(2);
        return;
      }
      const start = performance.now();
      const duration = 900;
      const frame = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = (value * eased).toFixed(2);
        if (progress < 1) window.requestAnimationFrame(frame);
      };
      window.requestAnimationFrame(frame);
    };
    if (!("IntersectionObserver" in window)) {
      counters.forEach(show);
      return;
    }
    const observer = new IntersectionObserver((entries, current) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          show(entry.target);
          current.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach((counter) => observer.observe(counter));
  })();

  /* Rotating hero phrase. */
  (function typedTextModule() {
    const element = select("[data-typed-text]");
    if (!element || reducedMotion) return;
    const words = ["ML systems", "language tools", "data pipelines", "clearer decisions"];
    let index = 0;
    window.setInterval(() => {
      index = (index + 1) % words.length;
      element.textContent = words[index];
    }, 2600);
  })();

  /* Lightweight neural mesh, paused while hidden or outside the viewport. */
  (function heroCanvasModule() {
    const canvas = select(".hero__canvas");
    if (!canvas || reducedMotion) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const mobile = window.matchMedia("(max-width: 760px)").matches;
    const count = mobile ? 22 : 54;
    let width = 0;
    let height = 0;
    let points = [];
    let visible = true;
    let frame = 0;
    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      points = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - .5) * .22,
        vy: (Math.random() - .5) * .22
      }));
    };
    const draw = () => {
      if (!visible || document.hidden) { frame = 0; return; }
      context.clearRect(0, 0, width, height);
      points.forEach((point, index) => {
        point.x += point.vx;
        point.y += point.vy;
        if (point.x < 0 || point.x > width) point.vx *= -1;
        if (point.y < 0 || point.y > height) point.vy *= -1;
        context.beginPath();
        context.arc(point.x, point.y, 1.25, 0, Math.PI * 2);
        context.fillStyle = "rgba(174, 164, 255, .48)";
        context.fill();
        for (let next = index + 1; next < points.length; next += 1) {
          const other = points[next];
          const dx = point.x - other.x;
          const dy = point.y - other.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < 115) {
            context.beginPath();
            context.moveTo(point.x, point.y);
            context.lineTo(other.x, other.y);
            context.strokeStyle = "rgba(107, 196, 220, " + ((1 - distance / 115) * .15) + ")";
            context.lineWidth = 1;
            context.stroke();
          }
        }
      });
      frame = window.requestAnimationFrame(draw);
    };
    const start = () => { if (!frame && visible && !document.hidden) frame = window.requestAnimationFrame(draw); };
    const stop = () => { if (frame) window.cancelAnimationFrame(frame); frame = 0; };
    resize();
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", () => document.hidden ? stop() : start());
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        visible ? start() : stop();
      });
      observer.observe(canvas);
    } else start();
  })();

  /* Accessible project filters. */
  (function projectFilterModule() {
    const buttons = selectAll("[data-filter]");
    const cards = selectAll(".project-card[data-tags]");
    if (!buttons.length || !cards.length) return;
    buttons.forEach((button) => button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      buttons.forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      cards.forEach((card) => {
        const tags = card.dataset.tags.toLowerCase();
        card.hidden = filter !== "all" && !tags.includes(filter.toLowerCase());
      });
    }));
  })();

  /* Dashboard filters use the tool badge rendered in each card. */
  (function dashboardFilterModule() {
    const buttons = selectAll("[data-dashboard-filter]");
    const cards = selectAll(".dashboard-card");
    if (!buttons.length || !cards.length) return;
    buttons.forEach((button) => button.addEventListener("click", () => {
      const filter = button.dataset.dashboardFilter;
      buttons.forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      cards.forEach((card) => {
        const tool = select(".dashboard-card__tool", card)?.textContent.trim() || "";
        card.hidden = filter !== "all" && tool !== filter;
      });
    }));
  })();

  /* Keyboard-accessible tabs with arrow, Home, and End support. */
  (function tabsModule() {
    selectAll("[data-tabs]").forEach((group) => {
      const tabs = selectAll('[role="tab"]', group);
      const panels = selectAll('[role="tabpanel"]', group);
      if (!tabs.length || !panels.length) return;
      const activate = (tab, focus) => {
        tabs.forEach((item) => {
          const active = item === tab;
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-selected", String(active));
          item.tabIndex = active ? 0 : -1;
        });
        panels.forEach((panel) => { panel.hidden = panel.id !== tab.getAttribute("aria-controls"); });
        if (focus) tab.focus();
      };
      tabs.forEach((tab, index) => {
        tab.addEventListener("click", () => activate(tab, false));
        tab.addEventListener("keydown", (event) => {
          let next = index;
          if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
          else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
          else if (event.key === "Home") next = 0;
          else if (event.key === "End") next = tabs.length - 1;
          else return;
          event.preventDefault();
          activate(tabs[next], true);
        });
      });
    });
  })();

  /* Mobile navigation with focus return and a small focus loop. */
  (function mobileMenuModule() {
    const toggle = select(".nav__toggle");
    const menu = select("#primary-navigation");
    if (!toggle || !menu) return;
    let previousFocus = null;
    const items = () => selectAll("a, button", menu).filter((item) => !item.hasAttribute("disabled"));
    const close = (restore) => {
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation");
      menu.classList.remove("is-open");
      if (restore && previousFocus) previousFocus.focus();
    };
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      if (open) {
        previousFocus = toggle;
        toggle.setAttribute("aria-expanded", "true");
        toggle.setAttribute("aria-label", "Close navigation");
        menu.classList.add("is-open");
        const first = items()[0];
        if (first) first.focus();
      } else close(true);
    });
    menu.addEventListener("click", (event) => { if (event.target.closest("a")) close(false); });
    document.addEventListener("keydown", (event) => {
      if (toggle.getAttribute("aria-expanded") !== "true") return;
      if (event.key === "Escape") { event.preventDefault(); close(true); return; }
      if (event.key !== "Tab") return;
      const links = items();
      if (!links.length) return;
      const first = links[0];
      const last = links[links.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    });
    window.addEventListener("resize", () => { if (window.innerWidth > 760) close(false); }, { passive: true });
  })();

  /* Sticky mobile contact panel. */
  (function mobileContactModule() {
    const trigger = select(".mobile-contact__trigger");
    const panel = select("#mobile-contact-panel");
    if (!trigger || !panel) return;
    const close = (restore) => {
      panel.hidden = true;
      trigger.setAttribute("aria-expanded", "false");
      if (restore) trigger.focus();
    };
    trigger.addEventListener("click", () => {
      const open = trigger.getAttribute("aria-expanded") !== "true";
      trigger.setAttribute("aria-expanded", String(open));
      panel.hidden = !open;
      if (open) {
        const first = select("a", panel);
        if (first) first.focus();
      }
    });
    panel.addEventListener("click", (event) => { if (event.target.closest("a")) close(false); });
    document.addEventListener("keydown", (event) => { if (event.key === "Escape" && !panel.hidden) close(true); });
    document.addEventListener("click", (event) => {
      if (!panel.hidden && !event.target.closest(".mobile-contact")) close(false);
    });
  })();

  /* Back-to-top control and dynamic copyright year. */
  (function utilityButtonsModule() {
    const button = select(".back-to-top");
    if (button) {
      const update = () => button.classList.toggle("is-visible", window.scrollY > 500);
      window.addEventListener("scroll", update, { passive: true });
      button.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" }));
      update();
    }
    const year = select("#copyright-year");
    if (year) year.textContent = String(new Date().getFullYear());
  })();

  /* Print CV without requiring a separate PDF file. */
  (function printModule() {
    const button = select("[data-print-cv]");
    if (button) button.addEventListener("click", () => window.print());
  })();
})();
