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
