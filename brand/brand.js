/**
 * dcower.com shared Brand Kit (<dc-brand> Web Component)
 *
 * Usage on any dcower.com/* page:
 *   <link rel="icon" type="image/svg+xml" href="/img/favicon.svg">
 *   <script src="/brand/brand.js" defer></script>
 *   <dc-brand sub="Anachronistic Computing" sub-href="./"><a href="/">Dillon Cower</a></dc-brand>
 */
(function () {
  if (typeof customElements === "undefined" || customElements.get("dc-brand")) return;

  const STYLES = `
    :host {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      --dc-red: #cf4a3e;
      --dc-orange: #de8336;
      --dc-yellow: #d9ae44;
      --dc-green: #389378;
      --dc-blue: #3b71c4;
      --dc-serif: var(--font-serif, "Newsreader", Georgia, "Times New Roman", serif);
      --dc-mono: var(--font-mono, "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace);
      --dc-text: var(--text, currentColor);
      --dc-muted: var(--text-muted, rgba(140, 136, 126, 0.9));
      --dc-accent: var(--accent, #e5a952);
    }
    .root {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      min-width: 0;
    }
    a {
      color: var(--dc-text);
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
      -webkit-tap-highlight-color: transparent;
      transition: color 0.14s ease;
    }
    @media (hover: hover) and (pointer: fine) {
      a:hover {
        color: var(--dc-accent);
      }
      .sub:hover {
        color: var(--dc-text);
      }
    }
    .mark {
      width: 28px;
      height: 22px;
      display: block;
      flex-shrink: 0;
      opacity: 0.92;
    }
    .mark path {
      stroke-width: 2;
      stroke-dasharray: 64;
      stroke-dashoffset: 0;
    }
    .name {
      font-family: var(--dc-serif);
      font-size: 1.25rem;
      font-weight: 500;
      letter-spacing: -0.015em;
      line-height: 1.15;
      white-space: nowrap;
      display: inline-block;
    }
    .sep {
      font-family: var(--dc-mono);
      font-size: 0.85rem;
      color: var(--dc-muted);
      opacity: 0.55;
      user-select: none;
    }
    .sub {
      font-family: var(--dc-mono);
      font-size: 0.8rem;
      font-weight: 500;
      color: var(--dc-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* Full Quiet Wipe (initial arrival per session, or tap when already on current route) */
    .root.play-full .mark path {
      stroke-dashoffset: 64;
      animation: dcVecDraw 0.52s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    .root.play-full .name {
      clip-path: inset(0 100% 0 0);
      animation: dcQuietWipe 0.48s cubic-bezier(0.22, 1, 0.36, 1) 0.18s forwards;
    }

    /* Subtle hover re-trace (mark only — calm, zero text jump) */
    .root.play-mark .mark path {
      stroke-dashoffset: 64;
      animation: dcVecDraw 0.52s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    .root.play-full .mark path:nth-child(1),
    .root.play-mark .mark path:nth-child(1) { animation-delay: 0.00s; }
    .root.play-full .mark path:nth-child(2),
    .root.play-mark .mark path:nth-child(2) { animation-delay: 0.045s; }
    .root.play-full .mark path:nth-child(3),
    .root.play-mark .mark path:nth-child(3) { animation-delay: 0.09s; }
    .root.play-full .mark path:nth-child(4),
    .root.play-mark .mark path:nth-child(4) { animation-delay: 0.135s; }
    .root.play-full .mark path:nth-child(5),
    .root.play-mark .mark path:nth-child(5) { animation-delay: 0.18s; }

    @keyframes dcVecDraw {
      to { stroke-dashoffset: 0; }
    }
    @keyframes dcQuietWipe {
      from { clip-path: inset(0 100% 0 0); }
      to   { clip-path: inset(0 0% 0 0); }
    }

    @media (prefers-reduced-motion: reduce) {
      .root.play-full .mark path,
      .root.play-mark .mark path {
        animation: none !important;
        stroke-dashoffset: 0 !important;
      }
      .root.play-full .name {
        animation: none !important;
        clip-path: none !important;
      }
    }
  `;

  const MARK_SVG =
    '<svg class="mark" viewBox="0 0 36 28" fill="none" aria-hidden="true">' +
    '<path d="M2 24 C10 24 14 4 34 4" stroke="var(--dc-red)" stroke-linecap="round"/>' +
    '<path d="M2 24 C12 24 16 9 34 9" stroke="var(--dc-orange)" stroke-linecap="round"/>' +
    '<path d="M2 24 C14 24 18 14 34 14" stroke="var(--dc-yellow)" stroke-linecap="round"/>' +
    '<path d="M2 24 C16 24 20 19 34 19" stroke="var(--dc-green)" stroke-linecap="round"/>' +
    '<path d="M2 24 C18 24 22 24 34 24" stroke="var(--dc-blue)" stroke-linecap="round"/>' +
    "</svg>";

  function normalizePath(p) {
    return (p || "/").replace(/index\.html$/, "").replace(/\/+$/, "") || "/";
  }

  class DcBrand extends HTMLElement {
    connectedCallback() {
      if (this._rendered) return;
      this._rendered = true;
      this._lastHover = 0;

      const href = this.getAttribute("href") || "/";
      const label = this.getAttribute("label") || "Dillon Cower";
      const sub = this.getAttribute("sub") || "";
      const subHref = this.getAttribute("sub-href") || "";

      const shadow = this.attachShadow({ mode: "open" });
      const style = document.createElement("style");
      style.textContent = STYLES;

      const root = document.createElement("span");
      root.className = "root";

      const mainLink = document.createElement("a");
      mainLink.href = href;
      mainLink.innerHTML = MARK_SVG + '<span class="name"></span>';
      mainLink.querySelector(".name").textContent = label;
      root.appendChild(mainLink);

      if (sub) {
        const sep = document.createElement("span");
        sep.className = "sep";
        sep.setAttribute("aria-hidden", "true");
        sep.textContent = "/";
        root.appendChild(sep);

        if (subHref) {
          const subLink = document.createElement("a");
          subLink.className = "sub";
          subLink.href = subHref;
          subLink.textContent = sub;
          root.appendChild(subLink);
        } else {
          const subSpan = document.createElement("span");
          subSpan.className = "sub";
          subSpan.textContent = sub;
          root.appendChild(subSpan);
        }
      }

      shadow.appendChild(style);
      shadow.appendChild(root);

      const trigger = (cls) => {
        root.classList.remove("play-full", "play-mark");
        void root.offsetWidth;
        root.classList.add(cls);
      };

      // Play full Quiet Wipe once per browser session on first visit
      try {
        if (!sessionStorage.getItem("dc-logo-played")) {
          trigger("play-full");
          sessionStorage.setItem("dc-logo-played", "1");
        }
      } catch (_) {
        trigger("play-full");
      }

      // Subtle hover re-trace on desktop (debounced so it never jitters)
      mainLink.addEventListener("pointerenter", (e) => {
        if (e.pointerType !== "mouse") return;
        const now = Date.now();
        if (now - this._lastHover < 900) return;
        this._lastHover = now;
        trigger("play-mark");
      });

      // Tapping/clicking the brand when already on that page replays Quiet Wipe cleanly
      mainLink.addEventListener("click", (e) => {
        try {
          const targetUrl = new URL(mainLink.href, window.location.href);
          if (
            targetUrl.origin === window.location.origin &&
            normalizePath(targetUrl.pathname) === normalizePath(window.location.pathname)
          ) {
            e.preventDefault();
            trigger("play-full");
          }
        } catch (_) {}
      });
    }
  }

  customElements.define("dc-brand", DcBrand);
})();
