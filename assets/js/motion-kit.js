/* Deterministic PRNG & HyperFrames helper utilities (zero Math.random / Date.now) */
(function () {
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /**
   * Populate deterministic floating dust/ember particles inside container
   * and register gentle continuous upward motion on the given GSAP timeline.
   */
  function addDustField(tl, container, opts) {
    if (!container) return;
    const count = opts.count || 28;
    const seed = opts.seed || 101;
    const duration = opts.duration || 40;
    const color = opts.color || "rgba(250, 224, 156, 0.85)";
    const maxSize = opts.maxSize || 5;
    const minSize = opts.minSize || 2;
    const rise = opts.rise || 160;
    const rng = mulberry32(seed);

    for (let i = 0; i < count; i++) {
      const dot = document.createElement("div");
      dot.className = "dust-dot";
      const size = minSize + rng() * (maxSize - minSize);
      const x = rng() * 1920;
      const y = rng() * 1080;
      const baseOpacity = 0.16 + rng() * 0.45;
      dot.style.width = size.toFixed(1) + "px";
      dot.style.height = size.toFixed(1) + "px";
      dot.style.left = x.toFixed(1) + "px";
      dot.style.top = y.toFixed(1) + "px";
      dot.style.opacity = baseOpacity.toFixed(2);
      dot.style.background = `radial-gradient(circle, ${color} 0%, transparent 72%)`;
      container.appendChild(dot);

      const driftX = (rng() - 0.5) * 90;
      const riseAmt = rise * (0.55 + rng() * 0.75);
      tl.fromTo(
        dot,
        { y: 0, x: 0, opacity: baseOpacity * 0.5 },
        {
          y: -riseAmt,
          x: driftX,
          opacity: baseOpacity,
          duration: duration,
          ease: "none",
        },
        0
      );
    }
  }

  /**
   * Standard smooth fade+rise scene reveal and exit on a chapter timeline.
   */
  function sceneWindow(tl, sel, start, end, opts) {
    const o = opts || {};
    const enterDur = o.enterDur != null ? o.enterDur : 0.75;
    const exitDur = o.exitDur != null ? o.exitDur : 0.6;
    const yIn = o.yIn != null ? o.yIn : 26;
    gsap.set(sel, { opacity: 0, y: yIn, scale: o.scaleIn || 0.985 });
    tl.to(sel, { opacity: 1, y: 0, scale: 1, duration: enterDur, ease: "power3.out" }, start);
    if (end != null) {
      const hold = end - exitDur - (start + enterDur);
      if (hold > 0) tl.to(sel, { scale: 1.035, duration: hold, ease: "none" }, start + enterDur);
      tl.to(sel, { opacity: 0, y: -14, scale: 1.01, duration: exitDur, ease: "power2.in" }, Math.max(start + enterDur, end - exitDur));
    }
  }

  /**
   * Quick reveal helper for child elements inside an active scene.
   */
  function reveal(tl, sel, at, opts) {
    const o = opts || {};
    const dur = o.dur != null ? o.dur : 0.6;
    const y = o.y != null ? o.y : 20;
    const scale = o.scale != null ? o.scale : 1;
    tl.fromTo(
      sel,
      { opacity: 0, y: y, scale: o.scaleFrom != null ? o.scaleFrom : scale * 0.94 },
      { opacity: 1, y: 0, scale: scale, duration: dur, ease: o.ease || "power3.out" },
      at
    );
  }

  /**
   * Build crisp SVG element helper.
   */
  function svgEl(tag, attrs) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    if (attrs) {
      for (const k of Object.keys(attrs)) {
        el.setAttribute(k, String(attrs[k]));
      }
    }
    return el;
  }


  /* Layered backdrop: light rays, rotating mandala, temple skyline, film grain */
  function addAtmosphere(tl, rootSel, opts) {
    const dust = document.getElementById(rootSel);
    const root = dust.parentNode;
    const d = opts.duration;
    const id = opts.id;
    const C = 800;
    let m = "";
    [760, 700, 520, 505, 300, 140].forEach((r) => { m += `<circle cx="${C}" cy="${C}" r="${r}"/>`; });
    const petals = (n, r1, r2) => {
      for (let i = 0; i < n; i++) {
        const w = (Math.PI * r1) / n;
        m += `<path transform="rotate(${(360 / n) * i} ${C} ${C})" d="M ${C - w} ${C - r1} Q ${C - w} ${C - (r1 + r2) / 2} ${C} ${C - r2} Q ${C + w} ${C - (r1 + r2) / 2} ${C + w} ${C - r1}"/>`;
      }
    };
    petals(48, 700, 760); petals(24, 520, 640); petals(16, 300, 400);
    for (let i = 0; i <= 9; i++) {
      const p = C - 207 + i * 46;
      m += `<path d="M ${p} ${C - 207} V ${C + 207} M ${C - 207} ${p} H ${C + 207}"/>`;
    }
    // stepped gopuram silhouettes along the horizon
    const tower = (x, w, h) => {
      let p = `M ${x - w / 2} 300`;
      const n = 6, s = h / n;
      for (let i = 0; i < n; i++) p += ` V ${300 - (i + 1) * s} h ${w / (2 * n + 3)}`;
      p += ` q ${w / 8} ${-s * 1.3} ${w / (2 * n + 3) * 1.5} 0`;
      for (let i = n - 1; i >= 0; i--) p += ` h ${w / (2 * n + 3)} V ${300 - i * s}`;
      return p + " Z";
    };
    const sky = [[90, 260, 210], [330, 150, 110], [1590, 150, 110], [1830, 260, 210]]
      .map((t) => `<path d="${tower(...t)}"/>`).join("");

    const layer = document.createElement("div");
    layer.className = "atmos";
    layer.innerHTML =
      `<div class="atmos-rays" id="${id}-rays"></div>` +
      `<svg class="atmos-mandala" id="${id}-mandala" viewBox="0 0 1600 1600">${m}</svg>` +
      `<svg class="atmos-skyline" viewBox="0 0 1920 300">${sky}</svg>`;
    root.insertBefore(layer, dust);
    const grain = document.createElement("div");
    grain.className = "atmos-grain";
    root.appendChild(grain);

    tl.fromTo(`#${id}-mandala`, { rotation: 0, scale: 0.94 }, { rotation: 24, scale: 1.08, duration: d, ease: "none" }, 0);
    tl.fromTo(`#${id}-rays`, { rotation: -7 }, { rotation: 7, duration: d, ease: "sine.inOut" }, 0);
  }

  /* Vastu Purusha silhouette: base centre at (0,0), about 640 wide and 440 tall */
  function titan(id) {
    const half = "M 0 -318 C -22 -318 -30 -300 -40 -292 C -92 -282 -150 -272 -176 -240 C -212 -196 -222 -150 -262 -112 C -296 -80 -318 -40 -322 0 L -214 0 C -206 -40 -178 -70 -158 -112 C -146 -140 -140 -168 -122 -186 C -112 -130 -96 -70 -104 0 L 0 0 Z";
    return `
      <defs>
        <linearGradient id="${id}-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3a170c"/><stop offset="55%" stop-color="#120806"/><stop offset="100%" stop-color="#3b1709"/>
        </linearGradient>
      </defs>
      <g fill="url(#${id}-body)" stroke="#f0c46a" stroke-width="2.5" stroke-linejoin="round">
        <path d="${half}"/><path d="${half}" transform="scale(-1,1)"/>
        <path d="M -34 -296 C -50 -318 -52 -356 -36 -378 L 36 -378 C 52 -356 50 -318 34 -296 C 20 -282 -20 -282 -34 -296 Z"/>
        <path d="M -44 -376 L -40 -398 L -26 -392 L -22 -420 L -9 -412 L 0 -446 L 9 -412 L 22 -420 L 26 -392 L 40 -398 L 44 -376 Z" fill="#8a5a18"/>
      </g>
      <g fill="none" stroke="#e6b85c" stroke-width="2" opacity="0.75">
        <path d="M -74 -280 Q 0 -196 74 -280"/><path d="M -58 -282 Q 0 -228 58 -282"/>
        <path d="M -102 -62 Q 0 -30 102 -62"/><path d="M -104 -48 Q 0 -14 104 -48"/>
      </g>
      <g fill="#ffd37a">
        <circle cx="-46" cy="-320" r="8"/><circle cx="46" cy="-320" r="8"/>
        <path d="M -27 -340 Q -16 -348 -6 -338 Q -17 -333 -27 -340 Z"/><path d="M 27 -340 Q 16 -348 6 -338 Q 17 -333 27 -340 Z"/>
        <ellipse cx="0" cy="-360" rx="4" ry="11"/><circle cx="0" cy="-222" r="10"/>
      </g>`;
  }

  window.__VASTU_KIT = {
    addAtmosphere,
    titan,
    mulberry32,
    addDustField,
    sceneWindow,
    reveal,
    svgEl,
  };
})();
