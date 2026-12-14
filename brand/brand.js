/**
 * dcower.com shared Brand Kit (<dc-brand> Web Component)
 *
 * Pure-vector tapered 5-band rainbow fan (flat bottom baseline) with Vectrex
 * electron-beam trace, subtle 6.4s traveling beam glint, VHS RGB chroma fringe,
 * gentle chroma breathe, and synced 5-band rainbow prism sheen.
 *
 * Usage on any dcower.com/* page:
 *   <link rel="icon" type="image/svg+xml" href="/img/favicon.svg">
 *   <script src="/brand/brand.js" defer></script>
 *   <dc-brand sub="Anachronisms" sub-href="./"><a href="/">Dillon Cower</a></dc-brand>
 */
(function () {
  if (typeof customElements === "undefined" || customElements.get("dc-brand")) return;

  const SVG_NS = "http://www.w3.org/2000/svg";
  const RIBBON_COLORS = ["#e0483d", "#f08a2b", "#eab93c", "#34a886", "#3b7be0"];
  const FAN_PATHS = [
    "M3,24.3 C12,24.3 16,4.5 39,4.5",
    "M3,24.3 C14,24.3 18,9.2 39,9.2",
    "M3,24.3 C16,24.3 20,14.0 39,14.0",
    "M3,24.3 C18,24.3 22,18.8 39,18.8",
    "M3,24.3 C20,24.3 24,23.5 39,23.5"
  ];

  const STYLES = `
    :host {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      --dc-red: #e0483d;
      --dc-orange: #f08a2b;
      --dc-yellow: #eab93c;
      --dc-green: #34a886;
      --dc-blue: #3b7be0;
      --dc-serif: var(--font-serif, "Newsreader", Georgia, "Times New Roman", serif);
      --dc-mono: var(--font-mono, "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace);
      --dc-text: var(--text, currentColor);
      --dc-muted: var(--text-muted, rgba(140, 136, 126, 0.9));
    }
    .root {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      min-width: 0;
      --rest-b: 0.28;
    }
    .root[data-theme="dark"] {
      --rest-b: 0.46;
    }
    a, a:visited, a:active, a:focus, a:hover {
      color: var(--dc-text);
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
      -webkit-tap-highlight-color: transparent;
    }
    @media (hover: hover) and (pointer: fine) {
      .sub:hover {
        color: var(--dc-text);
      }
    }
    .mark {
      width: 34px;
      height: 24px;
      display: block;
      flex-shrink: 0;
      overflow: visible;
    }
    .beam-guide {
      fill: none;
      stroke: none;
      visibility: hidden;
    }
    .beam-pulse-outer {
      fill: none;
      stroke: #fffcf0;
      stroke-width: 2.2;
      stroke-linecap: round;
      opacity: 0;
    }
    .beam-pulse-core {
      fill: none;
      stroke: #ffffff;
      stroke-width: 1.35;
      stroke-linecap: round;
      opacity: 0;
    }

    /* Chroma Wordmark Stack */
    .word-stack {
      position: relative;
      display: inline-block;
      font-family: var(--dc-serif);
      font-size: 1.25rem;
      font-weight: 500;
      letter-spacing: -0.015em;
      line-height: 1.15;
      white-space: nowrap;
    }
    .word-main {
      position: relative;
      display: inline-block;
      z-index: 3;
    }
    .word-ch {
      position: absolute;
      inset: 0;
      pointer-events: none;
      user-select: none;
      opacity: var(--rest-b);
    }
    .ch-r {
      color: var(--dc-red);
      z-index: 1;
      transform: translate(-1.25px, -0.25px);
    }
    .ch-b {
      color: var(--dc-blue);
      z-index: 1;
      transform: translate(1.25px, 0.25px);
    }
    .word-sheen {
      position: absolute;
      inset: 0;
      z-index: 4;
      pointer-events: none;
      user-select: none;
      opacity: 0;
      color: transparent;
      -webkit-background-clip: text;
      background-clip: text;
      background-size: 300% 100%;
      background-position: 100% 0;
      background-image: linear-gradient(
        105deg,
        transparent 32%,
        rgba(224, 72, 61, 0.42) 42%,
        rgba(240, 138, 43, 0.46) 46%,
        rgba(234, 185, 60, 0.50) 50%,
        rgba(52, 168, 134, 0.46) 54%,
        rgba(59, 123, 224, 0.42) 58%,
        transparent 68%
      );
    }
    .root[data-theme="dark"] .word-sheen {
      filter: drop-shadow(0 0 3px rgba(255, 244, 210, 0.16));
    }

    /* Full intro animation (first arrival per session or tap-to-replay on current route) */
    .root.play-full .word-main {
      clip-path: inset(0 100% 0 0);
      animation: dcQuietWipe 0.78s cubic-bezier(0.22, 1, 0.36, 1) 0.28s forwards;
    }
    .root.play-full .ch-r {
      clip-path: inset(0 100% 0 0);
      animation:
        dcFringeR 1.12s cubic-bezier(0.22, 1, 0.36, 1) 0.22s forwards,
        dcBreatheR 7.6s ease-in-out 1.6s infinite;
    }
    .root.play-full .ch-b {
      clip-path: inset(0 100% 0 0);
      animation:
        dcFringeB 1.12s cubic-bezier(0.22, 1, 0.36, 1) 0.30s forwards,
        dcBreatheB 7.6s ease-in-out 1.75s infinite;
    }
    .root.play-full .word-sheen {
      animation: dcPrismSheen 6.4s ease-in-out 2.0s infinite;
    }

    /* Idle state (subsequent pages in same session — no re-wipe, gentle idle shimmer) */
    .root.play-idle .ch-r {
      animation: dcBreatheR 7.6s ease-in-out 0.6s infinite;
    }
    .root.play-idle .ch-b {
      animation: dcBreatheB 7.6s ease-in-out 0.75s infinite;
    }
    .root.play-idle .word-sheen {
      animation: dcPrismSheen 6.4s ease-in-out 1.4s infinite;
    }

    @keyframes dcQuietWipe {
      from { clip-path: inset(0 100% 0 0); }
      to   { clip-path: inset(0 0% 0 0); }
    }
    @keyframes dcFringeR {
      0%   { clip-path: inset(0 100% 0 0); opacity: 0.85; transform: translate(-3.8px, -0.6px); }
      64%  { clip-path: inset(0 0% 0 0);   opacity: 0.62; transform: translate(-1.8px, -0.3px); }
      100% { clip-path: inset(0 0% 0 0);   opacity: var(--rest-b); transform: translate(-1.25px, -0.25px); }
    }
    @keyframes dcFringeB {
      0%   { clip-path: inset(0 100% 0 0); opacity: 0.85; transform: translate(3.8px, 0.6px); }
      64%  { clip-path: inset(0 0% 0 0);   opacity: 0.62; transform: translate(1.8px, 0.3px); }
      100% { clip-path: inset(0 0% 0 0);   opacity: var(--rest-b); transform: translate(1.25px, 0.25px); }
    }
    @keyframes dcBreatheR {
      0%, 100% { opacity: var(--rest-b); transform: translate(-1.25px, -0.25px); }
      50%      { opacity: calc(var(--rest-b) * 1.18); transform: translate(-1.55px, -0.3px); }
    }
    @keyframes dcBreatheB {
      0%, 100% { opacity: var(--rest-b); transform: translate(1.25px, 0.25px); }
      50%      { opacity: calc(var(--rest-b) * 1.18); transform: translate(1.55px, 0.3px); }
    }
    @keyframes dcPrismSheen {
      0%, 14%  { opacity: 0; background-position: 100% 0; }
      24%      { opacity: 0.72; }
      46%      { opacity: 0.72; }
      58%      { opacity: 0; background-position: 0% 0; }
      100%     { opacity: 0; background-position: 0% 0; }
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

    @media (prefers-reduced-motion: reduce) {
      .root .word-main,
      .root .ch-r,
      .root .ch-b,
      .root .word-sheen {
        animation: none !important;
        clip-path: none !important;
      }
      .root .word-sheen {
        opacity: 0 !important;
      }
    }
  `;

  function svgEl(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
  }

  function easeOutCubic(x) {
    const c = Math.max(0, Math.min(1, x));
    return 1 - Math.pow(1 - c, 3);
  }

  function normalizePath(p) {
    return (p || "/").replace(/index\.html$/, "").replace(/\/+$/, "") || "/";
  }

  function detectTheme() {
    const attr = document.documentElement.getAttribute("data-theme");
    if (attr === "dark" || attr === "light") return attr;
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
    return "light";
  }

  // Builds a pure-vector tapered ribbon polygon from t=0 to t=progress.
  // For the bottom blue band (flatBottom=true), keeps the bottom edge dead-flat horizontal.
  function buildTaperPath(pathEl, totalLen, progress, halfMax, flatBottom) {
    if (progress <= 0.005) return "";
    const steps = Math.max(10, Math.round(34 * progress));
    const top = [];
    const bot = [];
    const baseline = 23.5 + halfMax;
    const eps = Math.max(0.15, totalLen * 0.004);

    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * progress;
      const hw = 0.14 + (halfMax - 0.14) * Math.pow(t, 0.72);
      if (flatBottom) {
        const x = 3 + (39 - 3) * t;
        top.push(`${x.toFixed(2)},${(baseline - 2 * hw).toFixed(2)}`);
        bot.push(`${x.toFixed(2)},${baseline.toFixed(2)}`);
      } else {
        const d = t * totalLen;
        const pt = pathEl.getPointAtLength(d);
        const p0 = pathEl.getPointAtLength(Math.max(0, d - eps));
        const p1 = pathEl.getPointAtLength(Math.min(totalLen, d + eps));
        const dx = p1.x - p0.x;
        const dy = p1.y - p0.y;
        const mag = Math.hypot(dx, dy) || 1;
        const nx = -dy / mag;
        const ny = dx / mag;
        top.push(`${(pt.x + nx * hw).toFixed(2)},${(pt.y + ny * hw).toFixed(2)}`);
        bot.push(`${(pt.x - nx * hw).toFixed(2)},${(pt.y - ny * hw).toFixed(2)}`);
      }
    }

    const endHw = 0.14 + (halfMax - 0.14) * Math.pow(progress, 0.72);
    let tipX;
    let tipY;
    if (flatBottom) {
      const ex = 3 + (39 - 3) * progress;
      tipX = (ex + endHw * 0.95).toFixed(2);
      tipY = (baseline - endHw).toFixed(2);
    } else {
      const d = progress * totalLen;
      const end = pathEl.getPointAtLength(d);
      const p0 = pathEl.getPointAtLength(Math.max(0, d - eps));
      const dx = end.x - p0.x;
      const dy = end.y - p0.y;
      const mag = Math.hypot(dx, dy) || 1;
      tipX = (end.x + (dx / mag) * endHw * 0.95).toFixed(2);
      tipY = (end.y + (dy / mag) * endHw * 0.95).toFixed(2);
    }
    bot.reverse();
    return `M${top[0]} L${top.slice(1).join(" L")} Q${tipX},${tipY} ${bot[0]} L${bot.slice(1).join(" L")} Z`;
  }

  let instanceCounter = 0;

  class DcBrand extends HTMLElement {
    connectedCallback() {
      if (this._rendered) return;
      this._rendered = true;
      this._lastHover = 0;
      this._rafId = null;

      const uid = ++instanceCounter;
      const href = this.getAttribute("href") || "/";
      const label = this.getAttribute("label") || "Dillon Cower";
      const sub = this.getAttribute("sub") || "";
      const subHref = this.getAttribute("sub-href") || "";

      const shadow = this.attachShadow({ mode: "open" });
      const style = document.createElement("style");
      style.textContent = STYLES;

      const root = document.createElement("span");
      root.className = "root";
      root.setAttribute("data-theme", detectTheme());
      this._root = root;

      const mainLink = document.createElement("a");
      mainLink.href = href;

      // Build crisp resolution-independent SVG fan mark
      const svg = svgEl("svg", {
        class: "mark",
        viewBox: "0 0 42 28",
        "aria-hidden": "true"
      });
      const gidDark = `dc-dot-dark-${uid}`;
      const gidLight = `dc-dot-light-${uid}`;
      const defs = svgEl("defs", {});

      const gDark = svgEl("radialGradient", { id: gidDark });
      gDark.appendChild(svgEl("stop", { offset: "0%", "stop-color": "#ffffff", "stop-opacity": "1" }));
      gDark.appendChild(svgEl("stop", { offset: "45%", "stop-color": "#fff4d2", "stop-opacity": "0.75" }));
      gDark.appendChild(svgEl("stop", { offset: "100%", "stop-color": "#ffffff", "stop-opacity": "0" }));

      const gLight = svgEl("radialGradient", { id: gidLight });
      gLight.appendChild(svgEl("stop", { offset: "0%", "stop-color": "#181715", "stop-opacity": "1" }));
      gLight.appendChild(svgEl("stop", { offset: "45%", "stop-color": "#e0483d", "stop-opacity": "0.45" }));
      gLight.appendChild(svgEl("stop", { offset: "100%", "stop-color": "#e0483d", "stop-opacity": "0" }));

      defs.appendChild(gDark);
      defs.appendChild(gLight);
      svg.appendChild(defs);

      const strokesGroup = svgEl("g", {});
      const dotsGroup = svgEl("g", {});
      svg.appendChild(strokesGroup);
      svg.appendChild(dotsGroup);

      const bands = FAN_PATHS.map((d, b) => {
        const color = RIBBON_COLORS[b];
        const guide = svgEl("path", { d, class: "beam-guide" });
        const taperGlow = svgEl("path", { d: "", fill: color, opacity: "0.16" });
        const taperFill = svgEl("path", { d: "", fill: color, opacity: "0.92" });
        const pulseOuter = svgEl("path", { d, class: "beam-pulse-outer" });
        const pulseCore = svgEl("path", { d, class: "beam-pulse-core" });
        const dot = svgEl("circle", { r: "3.4", cx: "3", cy: "24.3", fill: `url(#${gidDark})`, opacity: "0" });

        strokesGroup.appendChild(guide);
        strokesGroup.appendChild(taperGlow);
        strokesGroup.appendChild(taperFill);
        strokesGroup.appendChild(pulseOuter);
        strokesGroup.appendChild(pulseCore);
        dotsGroup.appendChild(dot);

        return { guide, taperGlow, taperFill, pulseOuter, pulseCore, dot, len: 0, lastP: -1 };
      });

      // Build chroma wordmark stack
      const wordStack = document.createElement("span");
      wordStack.className = "word-stack";

      const chB = document.createElement("span");
      chB.className = "word-ch ch-b";
      chB.setAttribute("aria-hidden", "true");
      chB.textContent = label;

      const chR = document.createElement("span");
      chR.className = "word-ch ch-r";
      chR.setAttribute("aria-hidden", "true");
      chR.textContent = label;

      const wordMain = document.createElement("span");
      wordMain.className = "word-main";
      wordMain.textContent = label;

      const wordSheen = document.createElement("span");
      wordSheen.className = "word-sheen";
      wordSheen.setAttribute("aria-hidden", "true");
      wordSheen.textContent = label;

      wordStack.appendChild(chB);
      wordStack.appendChild(chR);
      wordStack.appendChild(wordMain);
      wordStack.appendChild(wordSheen);

      mainLink.appendChild(svg);
      mainLink.appendChild(wordStack);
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

      // Measure path lengths now that SVG is mounted in Shadow DOM
      bands.forEach((band) => {
        band.len = band.guide.getTotalLength();
      });

      const reducedMotion =
        window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const renderFrame = (now) => {
        const isDark = root.getAttribute("data-theme") === "dark";
        const dotFill = `url(#${isDark ? gidDark : gidLight})`;
        const elapsed = (now - this._animStart) / 1000;
        const dur = 0.68;
        const dotFade = 0.18;

        for (let b = 0; b < 5; b++) {
          const band = bands[b];
          const localT = elapsed - b * 0.045;
          const p = easeOutCubic(localT / dur);

          if (Math.abs(p - band.lastP) > 0.0005) {
            band.lastP = p;
            const isFlat = b === 4;
            band.taperFill.setAttribute("d", buildTaperPath(band.guide, band.len, p, 0.96, isFlat));
            band.taperGlow.setAttribute("d", buildTaperPath(band.guide, band.len, p, 1.55, isFlat));
          }
          band.taperGlow.setAttribute("opacity", isDark ? "0.16" : "0");
          band.taperFill.setAttribute("opacity", isDark ? "0.92" : "0.88");

          if (localT > 0 && localT < dur + dotFade) {
            const pt = band.guide.getPointAtLength(p * band.len);
            const dotAlpha = localT <= dur ? 1 : 1 - (localT - dur) / dotFade;
            band.dot.setAttribute("cx", pt.x.toFixed(2));
            band.dot.setAttribute("cy", pt.y.toFixed(2));
            band.dot.setAttribute("fill", dotFill);
            band.dot.setAttribute("opacity", Math.max(0, dotAlpha).toFixed(3));
          } else {
            band.dot.setAttribute("opacity", "0");
          }

          // Slow, subtle ongoing traveling glint along each finished beam
          const afterIntro = localT - (dur + dotFade);
          if (afterIntro > 0 && !reducedMotion) {
            const rampIn = Math.min(1, afterIntro / 1.1);
            const basePeak = isDark ? 0.32 : 0.42;
            const period = 6.4;
            const sweepDur = 2.5;
            const tInCycle = (afterIntro + b * 0.16) % period;

            if (tInCycle < sweepDur) {
              const u = tInCycle / sweepDur;
              const env = Math.sin(Math.PI * u) * rampIn;
              const outerLen = band.len * 0.24;
              const coreLen = band.len * 0.12;
              const pos = u * band.len;

              band.pulseOuter.style.strokeDasharray = `${outerLen} ${band.len * 2}`;
              band.pulseOuter.style.strokeDashoffset = `${-(pos - outerLen * 0.5)}`;
              band.pulseOuter.style.opacity = (env * basePeak * 0.48).toFixed(3);

              band.pulseCore.style.strokeDasharray = `${coreLen} ${band.len * 2}`;
              band.pulseCore.style.strokeDashoffset = `${-(pos - coreLen * 0.5)}`;
              band.pulseCore.style.opacity = (env * basePeak).toFixed(3);
            } else {
              band.pulseOuter.style.opacity = "0";
              band.pulseCore.style.opacity = "0";
            }
          } else {
            band.pulseOuter.style.opacity = "0";
            band.pulseCore.style.opacity = "0";
          }
        }

        if (!reducedMotion && !document.hidden) {
          this._rafId = requestAnimationFrame(renderFrame);
        } else {
          this._rafId = null;
        }
      };

      const startLoop = (offsetMs) => {
        if (this._rafId) cancelAnimationFrame(this._rafId);
        this._animStart = performance.now() - (offsetMs || 0);
        if (reducedMotion) {
          this._animStart = performance.now() - 5000;
          renderFrame(performance.now());
          return;
        }
        this._rafId = requestAnimationFrame(renderFrame);
      };

      const playFull = () => {
        root.classList.remove("play-full", "play-idle");
        void root.offsetWidth;
        root.classList.add("play-full");
        bands.forEach((b) => { b.lastP = -1; });
        startLoop(0);
      };

      const playIdle = () => {
        root.classList.remove("play-full", "play-idle");
        root.classList.add("play-idle");
        // Skip intro trace, enter calm idle glint immediately
        startLoop(2400);
      };

      const replayBeamsOnly = () => {
        if (reducedMotion) return;
        bands.forEach((b) => { b.lastP = -1; });
        startLoop(0);
      };

      // Sync theme attribute on root when user toggles light/dark mode
      this._themeObserver = new MutationObserver(() => {
        root.setAttribute("data-theme", detectTheme());
        if (reducedMotion) renderFrame(performance.now());
      });
      this._themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-theme"]
      });

      // Pause/resume animation loop when tab visibility changes
      this._onVisibility = () => {
        if (!document.hidden && !reducedMotion && !this._rafId) {
          this._rafId = requestAnimationFrame(renderFrame);
        }
      };
      document.addEventListener("visibilitychange", this._onVisibility);

      // Play full intro once per browser session; idle shimmer on subsequent navigations
      let alreadyPlayed = false;
      try {
        alreadyPlayed = Boolean(sessionStorage.getItem("dc-logo-played"));
        if (!alreadyPlayed) sessionStorage.setItem("dc-logo-played", "1");
      } catch (_) {}

      if (alreadyPlayed && !reducedMotion) {
        playIdle();
      } else {
        playFull();
      }

      // Subtle hover re-trace on desktop (beams only, debounced)
      mainLink.addEventListener("pointerenter", (e) => {
        if (e.pointerType !== "mouse") return;
        const now = Date.now();
        if (now - this._lastHover < 1200) return;
        this._lastHover = now;
        replayBeamsOnly();
      });

      // Tapping/clicking the brand when already on that page replays full animation cleanly
      mainLink.addEventListener("click", (e) => {
        try {
          const targetUrl = new URL(mainLink.href, window.location.href);
          if (
            targetUrl.origin === window.location.origin &&
            normalizePath(targetUrl.pathname) === normalizePath(window.location.pathname)
          ) {
            e.preventDefault();
            playFull();
          }
        } catch (_) {}
      });
    }

    disconnectedCallback() {
      if (this._rafId) cancelAnimationFrame(this._rafId);
      if (this._themeObserver) this._themeObserver.disconnect();
      if (this._onVisibility) document.removeEventListener("visibilitychange", this._onVisibility);
    }
  }

  customElements.define("dc-brand", DcBrand);

  /* ----------------------------------------------------------------------
   * <dc-wave> — Shared 5-ribbon parallel vector wave divider (pure SVG)
   * Synced via wall-clock phase across all dcower.com/* pages.
   * ---------------------------------------------------------------------- */
  if (!customElements.get("dc-wave")) {
    const WAVE_STYLES = `
      :host {
        display: block;
        width: 100%;
        height: 32px;
        margin: 0.1rem 0 0;
        cursor: crosshair;
        touch-action: pan-y;
      }
      svg {
        display: block;
        width: 100%;
        height: 100%;
        overflow: visible;
      }
      .hairline {
        stroke: var(--border, rgba(140, 136, 126, 0.26));
        stroke-width: 1;
      }
      .ribbon-feather {
        fill: none;
        stroke-width: 2.5;
        stroke-linecap: round;
        stroke-linejoin: round;
        shape-rendering: geometricPrecision;
      }
      .ribbon {
        fill: none;
        stroke-width: 1.25;
        stroke-linecap: round;
        stroke-linejoin: round;
        shape-rendering: geometricPrecision;
      }
    `;

    class DcWave extends HTMLElement {
      connectedCallback() {
        if (this._rendered) return;
        this._rendered = true;
        this._rafId = null;

        const shadow = this.attachShadow({ mode: "open" });
        const style = document.createElement("style");
        style.textContent = WAVE_STYLES;

        const svg = svgEl("svg", {
          "aria-hidden": "true"
        });
        const hairline = svgEl("line", { class: "hairline", x1: "0", y1: "16", x2: "600", y2: "16" });
        svg.appendChild(hairline);

        const RIBBON_RGB = [
          [224, 72, 61],
          [240, 138, 43],
          [234, 185, 60],
          [52, 168, 134],
          [59, 123, 224]
        ];
        const feathers = RIBBON_COLORS.map((color) => {
          const p = svgEl("path", { class: "ribbon-feather", stroke: color, opacity: "0.05" });
          svg.appendChild(p);
          return p;
        });
        const ribbons = RIBBON_COLORS.map((color) => {
          const p = svgEl("path", { class: "ribbon", stroke: color, opacity: "0.14" });
          svg.appendChild(p);
          return p;
        });

        shadow.appendChild(style);
        shadow.appendChild(svg);

        const reduced =
          window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        let width = 600;
        const height = 32;
        const mid = height / 2;
        let hoverX = 0.5;
        let smoothHoverX = 0.5;
        let hoverEnergy = 0;
        let targetEnergy = 0;
        let extraPhase = 0;

        const updateSize = () => {
          const r = this.getBoundingClientRect();
          if (r.width > 0) {
            width = r.width;
            svg.setAttribute("viewBox", `0 0 ${width.toFixed(1)} ${height}`);
            hairline.setAttribute("x2", width.toFixed(1));
          }
        };

        const render = () => {
          hoverEnergy += (targetEnergy - hoverEnergy) * 0.08;
          smoothHoverX += (hoverX - smoothHoverX) * 0.14;
          if (!reduced) {
            extraPhase += hoverEnergy * 0.012;
          }
          // Very slow wall-clock drift so the divider stays calm and continuous across pages
          const phase = reduced ? 0 : ((Date.now() * 0.001) * 0.18 + extraPhase) % (Math.PI * 200);
          const steps = Math.min(140, Math.max(84, Math.floor(width / 6)));
          const baseAlpha = 0.16 + hoverEnergy * 0.34;
          const coreAlpha = (baseAlpha * 0.78).toFixed(3);
          const featherAlpha = (baseAlpha * 0.26).toFixed(3);
          const sat = 0.28 + hoverEnergy * 0.62;
          const isDark = detectTheme() === "dark";
          const gray = isDark ? 124 : 142;

          for (let b = 0; b < 5; b++) {
            const lane = b - 2;
            const c = RIBBON_RGB[b];
            const cr = Math.round(gray + (c[0] - gray) * sat);
            const cg = Math.round(gray + (c[1] - gray) * sat);
            const cb = Math.round(gray + (c[2] - gray) * sat);
            const strokeCol = `rgb(${cr},${cg},${cb})`;
            const xs = new Array(steps + 1);
            const ys = new Array(steps + 1);
            for (let i = 0; i <= steps; i++) {
              const u = i / steps;
              const edge = Math.sin(u * Math.PI);
              const focus = Math.exp(-Math.pow((u - smoothHoverX) * 4.6, 2));
              const spread = (1.45 + hoverEnergy * 2.1 * focus) * edge;
              const wave = (1.2 + hoverEnergy * 2.8 * focus) * edge * Math.sin(u * 10 + phase);
              xs[i] = u * width;
              ys[i] = mid + wave + lane * spread;
            }
            // Smooth C1 quadratic midpoint spline (zero polygonal kinks on steep hover curves)
            let d = `M${xs[0].toFixed(2)},${ys[0].toFixed(2)}`;
            for (let i = 1; i < steps; i++) {
              const mx = ((xs[i] + xs[i + 1]) * 0.5).toFixed(2);
              const my = ((ys[i] + ys[i + 1]) * 0.5).toFixed(2);
              d += ` Q${xs[i].toFixed(2)},${ys[i].toFixed(2)} ${mx},${my}`;
            }
            d += ` L${xs[steps].toFixed(2)},${ys[steps].toFixed(2)}`;
            feathers[b].setAttribute("d", d);
            feathers[b].setAttribute("stroke", strokeCol);
            feathers[b].setAttribute("opacity", featherAlpha);
            ribbons[b].setAttribute("d", d);
            ribbons[b].setAttribute("stroke", strokeCol);
            ribbons[b].setAttribute("opacity", coreAlpha);
          }

          if (!reduced && !document.hidden) {
            this._rafId = requestAnimationFrame(render);
          } else {
            this._rafId = null;
          }
        };

        updateSize();
        if (typeof ResizeObserver !== "undefined") {
          this._ro = new ResizeObserver(() => {
            updateSize();
            if (reduced) render();
          });
          this._ro.observe(this);
        } else {
          this._onResize = () => {
            updateSize();
            if (reduced) render();
          };
          window.addEventListener("resize", this._onResize);
        }

        this.addEventListener("pointermove", (e) => {
          const r = this.getBoundingClientRect();
          if (r.width > 0) {
            hoverX = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
            targetEnergy = 1;
          }
        });
        this.addEventListener("pointerleave", () => {
          targetEnergy = 0;
        });

        this._onVisibility = () => {
          if (!document.hidden && !reduced && !this._rafId) {
            this._rafId = requestAnimationFrame(render);
          }
        };
        document.addEventListener("visibilitychange", this._onVisibility);

        render();
      }

      disconnectedCallback() {
        if (this._rafId) cancelAnimationFrame(this._rafId);
        if (this._ro) this._ro.disconnect();
        if (this._onResize) window.removeEventListener("resize", this._onResize);
        if (this._onVisibility) document.removeEventListener("visibilitychange", this._onVisibility);
      }
    }

    customElements.define("dc-wave", DcWave);
  }
})();
