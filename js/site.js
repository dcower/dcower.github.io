// Progressive enhancements: theme toggle, project category filter,
// click-to-play YouTube embeds, and native <dialog> image lightbox.

(function () {
  // 1. Theme toggle
  const toggleBtn = document.getElementById("theme-toggle");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
      const next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem("theme", next);
      } catch (_) {}
      toggleBtn.setAttribute("aria-label", next === "dark" ? "Switch to light mode" : "Switch to dark mode");
    });
  }

  // 2. Project category filtering (supports multi-category rows & archive sections)
  const filterBtns = document.querySelectorAll("[data-filter]");
  const projectRows = document.querySelectorAll("[data-categories]");
  const filterSections = document.querySelectorAll("[data-filter-section]");
  if (filterBtns.length && projectRows.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-filter");
        filterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        projectRows.forEach((row) => {
          const cats = (row.getAttribute("data-categories") || "").split(",");
          row.classList.toggle("is-hidden", target !== "all" && !cats.includes(target));
        });
        filterSections.forEach((sec) => {
          const visible = sec.querySelectorAll("[data-categories]:not(.is-hidden)");
          sec.classList.toggle("is-hidden", visible.length === 0);
        });
      });
    });
  }

  // 2b. Quiet interactive 5-ribbon parallel vector wave divider on Home
  const canvas = document.getElementById("signal-divider");
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const COLOR_VARS = ["--c-red", "--c-orange", "--c-yellow", "--c-green", "--c-blue"];
    let phase = 0;
    let hoverX = 0.5;
    let hoverEnergy = 0;
    let targetEnergy = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const mid = h / 2;
      ctx.clearRect(0, 0, w, h);

      const style = getComputedStyle(document.documentElement);
      const borderCol = style.getPropertyValue("--border").trim() || "#292825";
      const colors = COLOR_VARS.map((v) => style.getPropertyValue(v).trim());

      // Subtle base hairline
      ctx.strokeStyle = borderCol;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, mid);
      ctx.lineTo(w, mid);
      ctx.stroke();

      // 5 tightly stacked parallel vector ribbons matching the logo mark
      hoverEnergy += (targetEnergy - hoverEnergy) * 0.08;
      const steps = Math.min(240, Math.max(120, Math.floor(w / 3)));
      ctx.lineWidth = 1.25;
      ctx.lineCap = "round";

      for (let b = 0; b < 5; b++) {
        const lane = b - 2;
        ctx.strokeStyle = colors[b];
        ctx.globalAlpha = 0.52 + hoverEnergy * 0.36;
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const x = u * w;
          const edge = Math.sin(u * Math.PI);
          const focus = Math.exp(-Math.pow((u - hoverX) * 4.8, 2));
          const spread = (2.1 + hoverEnergy * 3.4 * focus) * edge;
          const wave = (2.8 + hoverEnergy * 4.5 * focus) * edge * Math.sin(u * 14 + phase);
          const y = mid + wave + lane * spread;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      if (!reduced) {
        phase += 0.016 + hoverEnergy * 0.028;
        requestAnimationFrame(draw);
      }
    };

    resize();
    window.addEventListener("resize", resize);
    canvas.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      hoverX = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      targetEnergy = 1;
    });
    canvas.addEventListener("pointerleave", () => {
      targetEnergy = 0;
    });
    draw();
  }

  // 3. Click-to-play YouTube embeds (avoids loading 5 iframes upfront)
  document.querySelectorAll("[data-youtube-id]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const id = trigger.getAttribute("data-youtube-id");
      const title = trigger.getAttribute("data-youtube-title") || "YouTube video";
      const container = trigger.parentElement;
      if (!id || !container) return;
      const iframe = document.createElement("iframe");
      iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
      iframe.title = title;
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      iframe.allowFullscreen = true;
      container.replaceChildren(iframe);
    });
  });

  // 4. Image lightbox via native <dialog>
  const dialog = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");

  if (dialog && lightboxImg && lightboxCaption) {
    const openLightbox = (src, caption) => {
      lightboxImg.src = src;
      lightboxImg.alt = caption || "";
      lightboxCaption.textContent = caption || "";
      dialog.showModal();
    };

    document.querySelectorAll("[data-lightbox-src]").forEach((el) => {
      el.addEventListener("click", () => {
        openLightbox(
          el.getAttribute("data-lightbox-src"),
          el.getAttribute("data-lightbox-caption") || ""
        );
      });
    });

    if (lightboxClose) {
      lightboxClose.addEventListener("click", () => dialog.close());
    }
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });
  }
})();
