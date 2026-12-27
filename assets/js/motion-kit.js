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

  window.__VASTU_KIT = {
    mulberry32,
    addDustField,
    sceneWindow,
    reveal,
    svgEl,
  };
})();
