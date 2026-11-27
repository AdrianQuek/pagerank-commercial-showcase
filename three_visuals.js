/* ==========================================================================
   Purposeful, Restrained Interactive 3D Canvases & 3D Card Animations
   Zero External Dependencies · Light & Dark Theme Matched
   - Stage 0: 3D Authority Space (Log Followers × Hub Support × PageRank)
   - Stage 2: Morphing 3D Incoming Vote Stems for Selected Influencer
   - Stage 4: Live 3D Spider-Trap Hoarding vs. Random-Jump Escape Plane
   - Stage 0/6: Restrained 3D Roadmap Card Tilt & 3D Contract Flip Cards
   ========================================================================== */
(function () {
  "use strict";

  const DATA = window.PAGERANK_DATA;
  const REDUCED_MOTION =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  function getPalette() {
    const cs = getComputedStyle(document.documentElement);
    const get = (name, fallback) => (cs.getPropertyValue(name) || "").trim() || fallback;
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    return {
      isDark,
      bg: get("--surface", "#ffffff"),
      subtle: get("--surface-subtle", "#f3f4f1"),
      border: get("--border", "#dfe2dc"),
      text: get("--text", "#14191f"),
      muted: get("--text-muted", "#4b5563"),
      c1: get("--chart-1", "#0f766e"),
      c2: get("--chart-2", "#c2410c"),
      c3: get("--chart-3", "#1e4d7b"),
      c4: get("--chart-4", "#b45309"),
      success: get("--success", "#15803d"),
      warning: get("--warning", "#b45309"),
      error: get("--error", "#b91c1c")
    };
  }

  function toRgba(color, alpha) {
    const c = color.trim();
    if (c.startsWith("#")) {
      let hex = c.slice(1);
      if (hex.length === 3) hex = hex.split("").map((ch) => ch + ch).join("");
      const num = parseInt(hex, 16);
      if (!Number.isNaN(num)) {
        return `rgba(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}, ${alpha})`;
      }
    }
    if (c.startsWith("rgb(")) {
      return c.replace("rgb(", "rgba(").replace(")", `, ${alpha})`);
    }
    return c;
  }

  function project3D(x, y, z, yaw, pitch, cx, cy, scale, fov) {
    const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch), sinP = Math.sin(pitch);
    const x1 = x * cosY - z * sinY;
    const z1 = x * sinY + z * cosY;
    const y2 = y * cosP - z1 * sinP;
    const z2 = y * sinP + z1 * cosP;
    const d = fov / (fov + z2 + 3.5);
    return {
      sx: cx + x1 * scale * d,
      sy: cy - y2 * scale * d,
      depth: z2,
      scale: d
    };
  }

  function setupHiDPICanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(260, Math.round(rect.width || canvas.clientWidth || 400));
    const h = Math.max(165, Math.round(rect.height || canvas.clientHeight || 260));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function attachOrbitControls(canvas, state) {
    let dragging = false;
    let lastX = 0, lastY = 0;

    function onDown(clientX, clientY) {
      dragging = true;
      lastX = clientX;
      lastY = clientY;
      canvas.style.cursor = "grabbing";
    }
    function onMove(clientX, clientY) {
      if (!dragging) return;
      const dx = clientX - lastX;
      const dy = clientY - lastY;
      lastX = clientX;
      lastY = clientY;
      state.yaw += dx * 0.0085;
      state.pitch = Math.max(-0.95, Math.min(0.95, state.pitch + dy * 0.007));
      state.needsRedraw = true;
    }
    function onUp() {
      dragging = false;
      canvas.style.cursor = "grab";
    }

    canvas.style.cursor = "grab";
    canvas.addEventListener("mousedown", (e) => onDown(e.clientX, e.clientY));
    window.addEventListener("mousemove", (e) => onMove(e.clientX, e.clientY));
    window.addEventListener("mouseup", onUp);

    canvas.addEventListener("touchstart", (e) => {
      if (e.touches.length === 1) onDown(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    canvas.addEventListener("touchmove", (e) => {
      if (dragging && e.touches.length === 1) onMove(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    canvas.addEventListener("touchend", onUp);

    return () => dragging;
  }

  function isVisible(el) {
    return !!(el && el.offsetParent !== null && !document.hidden);
  }

  /* ========================================================================
     1. STAGE 0 HERO: 3D AUTHORITY SPACE (LOG FOLLOWERS × HUB SUPPORT × PR)
     ======================================================================== */
  function initHero3D() {
    const canvas = document.getElementById("hero3dCanvas");
    if (!canvas || !DATA) return;

    const subNodes = DATA.influencer.subgraphNodes;
    const subEdges = DATA.influencer.subgraphEdges;

    /* Compute incoming vote sum per node inside subgraph to position Z axis */
    const hubVoteIn = {};
    subEdges.forEach((e) => {
      hubVoteIn[e.target] = (hubVoteIn[e.target] || 0) + e.votePct;
    });

    const points = subNodes.map((n) => {
      const logFol = Math.log10(Math.max(1, n.followers)) / Math.log10(340); // [0..1]
      const prNorm = Math.min(1, n.prPct / 6.9);                            // [0..1]
      const hubNorm = Math.min(1, Math.sqrt((hubVoteIn[n.id] || 0.05) / 5.5));
      return {
        id: n.id,
        label: n.label,
        role: n.role,
        x: logFol * 1.8 - 0.9,
        y: prNorm * 1.65 - 0.78,
        z: hubNorm * 1.7 - 0.85,
        r: n.role === "gem" ? 5.6 : n.role === "hub" ? 5.0 : 3.6
      };
    });

    const state = {
      yaw: 0.58,
      pitch: 0.34,
      playing: !REDUCED_MOTION,
      showPlane: true,
      needsRedraw: true
    };
    const isDragging = attachOrbitControls(canvas, state);

    const playBtn = document.getElementById("hero3dPlayBtn");
    const planeBtn = document.getElementById("hero3dPlaneBtn");
    if (playBtn) {
      playBtn.textContent = state.playing ? "Pause Orbit" : "Play Orbit";
      playBtn.addEventListener("click", () => {
        state.playing = !state.playing;
        playBtn.textContent = state.playing ? "Pause Orbit" : "Play Orbit";
      });
    }
    if (planeBtn) {
      planeBtn.addEventListener("click", () => {
        state.showPlane = !state.showPlane;
        planeBtn.classList.toggle("active", state.showPlane);
        state.needsRedraw = true;
      });
    }

    function draw() {
      const { ctx, w, h } = setupHiDPICanvas(canvas);
      const pal = getPalette();
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5, cy = h * 0.54;
      const scale = Math.min(w, h) * 0.42;
      const fov = 4.6;

      /* Subtle 3D bounding axes */
      const origin = project3D(-0.98, -0.82, -0.95, state.yaw, state.pitch, cx, cy, scale, fov);
      const axX = project3D(1.02, -0.82, -0.95, state.yaw, state.pitch, cx, cy, scale, fov);
      const axY = project3D(-0.98, 0.98, -0.95, state.yaw, state.pitch, cx, cy, scale, fov);
      const axZ = project3D(-0.98, -0.82, 0.98, state.yaw, state.pitch, cx, cy, scale, fov);

      ctx.lineWidth = 1.15;
      ctx.strokeStyle = toRgba(pal.muted, 0.38);
      [
        [origin, axX, "log(Followers)"],
        [origin, axY, "PageRank R(u)"],
        [origin, axZ, "Hub Support"]
      ].forEach(([a, b, lbl]) => {
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
        ctx.fillStyle = pal.muted;
        ctx.font = "600 11.5px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.fillText(lbl, b.sx + (b.sx >= cx ? 4 : -68), b.sy + 4);
      });

      const items = [];
      /* Top-10 PageRank horizontal cutoff plane (2.11% -> y ≈ -0.27) */
      const cutY = (2.11 / 6.9) * 1.65 - 0.78;
      if (state.showPlane) {
        const S = 5;
        for (let i = 0; i < S; i++) {
          for (let j = 0; j < S; j++) {
            const x0 = -0.95 + (1.9 * i) / S, x1 = -0.95 + (1.9 * (i + 1)) / S;
            const z0 = -0.95 + (1.9 * j) / S, z1 = -0.95 + (1.9 * (j + 1)) / S;
            const c00 = project3D(x0, cutY, z0, state.yaw, state.pitch, cx, cy, scale, fov);
            const c10 = project3D(x1, cutY, z0, state.yaw, state.pitch, cx, cy, scale, fov);
            const c11 = project3D(x1, cutY, z1, state.yaw, state.pitch, cx, cy, scale, fov);
            const c01 = project3D(x0, cutY, z1, state.yaw, state.pitch, cx, cy, scale, fov);
            items.push({
              type: "quad",
              depth: (c00.depth + c10.depth + c11.depth + c01.depth) / 4,
              pts: [c00, c10, c11, c01]
            });
          }
        }
      }

      points.forEach((p) => {
        const pr = project3D(p.x, p.y, p.z, state.yaw, state.pitch, cx, cy, scale, fov);
        const base = project3D(p.x, -0.82, p.z, state.yaw, state.pitch, cx, cy, scale, fov);
        items.push({ type: "dot", depth: pr.depth, pr, base, p });
      });

      items.sort((a, b) => b.depth - a.depth);

      items.forEach((it) => {
        if (it.type === "quad") {
          ctx.beginPath();
          ctx.moveTo(it.pts[0].sx, it.pts[0].sy);
          ctx.lineTo(it.pts[1].sx, it.pts[1].sy);
          ctx.lineTo(it.pts[2].sx, it.pts[2].sy);
          ctx.lineTo(it.pts[3].sx, it.pts[3].sy);
          ctx.closePath();
          ctx.fillStyle = toRgba(pal.c1, pal.isDark ? 0.14 : 0.10);
          ctx.fill();
          ctx.strokeStyle = toRgba(pal.c1, 0.28);
          ctx.lineWidth = 0.75;
          ctx.stroke();
        } else {
          const { pr, base, p } = it;
          const col = p.role === "gem" ? pal.c2 : p.role === "hub" ? pal.c1 : pal.c3;
          const alpha = Math.max(0.35, Math.min(1, 0.92 - pr.depth * 0.2));

          if (p.role === "gem" || p.id === "a0" || p.id === "a1") {
            ctx.beginPath();
            ctx.moveTo(base.sx, base.sy);
            ctx.lineTo(pr.sx, pr.sy);
            ctx.strokeStyle = toRgba(col, 0.34);
            ctx.lineWidth = p.role === "gem" ? 1.5 : 1.1;
            ctx.stroke();
          }

          const rad = Math.max(2.3, p.r * pr.scale * 0.85);
          ctx.beginPath();
          ctx.arc(pr.sx, pr.sy, rad, 0, Math.PI * 2);
          ctx.fillStyle = toRgba(col, alpha);
          ctx.fill();
          ctx.strokeStyle = toRgba(pal.bg, 0.8);
          ctx.lineWidth = 0.9;
          ctx.stroke();

          if (p.id === "a608" || p.id === "a0" || p.id === "a1") {
            ctx.fillStyle = pal.text;
            ctx.font = "600 11px ui-monospace, SFMono-Regular, Menlo, monospace";
            const tag = p.id === "a608" ? "a608 (#2)" : p.id === "a0" ? "a0 (#1)" : "a1 (#8)";
            if (p.id === "a608") {
              ctx.textAlign = "right";
              ctx.fillText(tag, pr.sx - rad - 4, pr.sy + 3);
              ctx.textAlign = "left";
            } else {
              ctx.fillText(tag, pr.sx + rad + 4, pr.sy + 3);
            }
          }
        }
      });
    }

    function loop() {
      if (isVisible(canvas)) {
        if (state.playing && !isDragging()) {
          state.yaw += 0.0038;
          state.needsRedraw = true;
        }
        if (state.needsRedraw) {
          draw();
          state.needsRedraw = false;
        }
      }
      requestAnimationFrame(loop);
    }

    window.addEventListener("resize", () => { state.needsRedraw = true; });
    window.addEventListener("themechange", () => { state.needsRedraw = true; });
    draw();
    requestAnimationFrame(loop);
  }

  /* ========================================================================
     2. STAGE 2: MORPHING 3D INCOMING VOTE STEMS FOR SELECTED CREATOR
     ======================================================================== */
  let creator3dSetter = null;

  function buildStemTargets(accountObj) {
    /* 16 radial stems representing incoming vote concentration */
    const stems = [];
    const rand = mulberry32(accountObj.rank * 997 + 2026);
    const total = accountObj.prPct;
    const fol = accountObj.followers;

    for (let i = 0; i < 16; i++) {
      let h = 0.04;
      if (accountObj.isGem) {
        /* Few concentrated hub stems */
        if (i === 0) h = Math.min(0.95, total * 0.145);
        else if (i < 5) h = Math.min(0.65, total * (0.045 + rand() * 0.035));
        else if (i < Math.min(12, fol)) h = 0.06 + rand() * 0.05;
        else h = 0.015;
      } else {
        /* Broad crowd stems: many moderate/small contributors */
        h = Math.min(0.55, (total / 14) * (0.55 + rand() * 0.9));
      }
      stems.push(h);
    }
    return stems;
  }

  function initCreatorStems3D() {
    const canvas = document.getElementById("creator3dCanvas");
    if (!canvas || !DATA) return;

    const defaultCreator = DATA.influencer.top15[1]; // a608
    let curStems = buildStemTargets(defaultCreator);
    let targetStems = curStems.slice();
    let isGemRole = true;
    let centerScore = defaultCreator.prPct;
    let targetCenterScore = centerScore;

    const state = {
      yaw: 0.65,
      pitch: 0.42,
      playing: !REDUCED_MOTION,
      morphing: false,
      needsRedraw: true
    };
    const isDragging = attachOrbitControls(canvas, state);

    creator3dSetter = function (accObj) {
      if (!accObj) return;
      targetStems = buildStemTargets(accObj);
      isGemRole = !!accObj.isGem;
      targetCenterScore = accObj.prPct;
      state.morphing = true;
      state.needsRedraw = true;
    };

    function draw() {
      const { ctx, w, h } = setupHiDPICanvas(canvas);
      const pal = getPalette();
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5, cy = h * 0.62;
      const scale = Math.min(w, h) * 0.56;
      const fov = 4.8;
      const floorY = -0.52;

      /* Subtle circular base ring */
      ctx.beginPath();
      for (let k = 0; k <= 36; k++) {
        const ang = (k / 36) * Math.PI * 2;
        const p = project3D(Math.cos(ang) * 0.82, floorY, Math.sin(ang) * 0.82, state.yaw, state.pitch, cx, cy, scale, fov);
        if (k === 0) ctx.moveTo(p.sx, p.sy);
        else ctx.lineTo(p.sx, p.sy);
      }
      ctx.strokeStyle = toRgba(pal.muted, 0.28);
      ctx.lineWidth = 1;
      ctx.stroke();

      const items = [];
      /* Central target node stem */
      const cTopY = floorY + Math.min(1.25, centerScore * 0.17);
      const cBase = project3D(0, floorY, 0, state.yaw, state.pitch, cx, cy, scale, fov);
      const cTop = project3D(0, cTopY, 0, state.yaw, state.pitch, cx, cy, scale, fov);
      items.push({ type: "center", depth: cTop.depth, base: cBase, top: cTop });

      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        const rx = Math.cos(ang) * 0.82;
        const rz = Math.sin(ang) * 0.82;
        const topY = floorY + curStems[i] * 1.15;
        const b = project3D(rx, floorY, rz, state.yaw, state.pitch, cx, cy, scale, fov);
        const t = project3D(rx, topY, rz, state.yaw, state.pitch, cx, cy, scale, fov);
        items.push({ type: "stem", depth: t.depth, base: b, top: t, val: curStems[i] });
      }

      items.sort((a, b) => b.depth - a.depth);

      items.forEach((it) => {
        if (it.type === "center") {
          const col = isGemRole ? pal.c2 : pal.c1;
          ctx.beginPath();
          ctx.moveTo(it.base.sx, it.base.sy);
          ctx.lineTo(it.top.sx, it.top.sy);
          ctx.strokeStyle = col;
          ctx.lineWidth = 5;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(it.top.sx, it.top.sy, 6.2, 0, Math.PI * 2);
          ctx.fillStyle = col;
          ctx.fill();
          ctx.strokeStyle = pal.bg;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        } else {
          const active = it.val > 0.03;
          const col = active ? (isGemRole ? pal.c2 : pal.c1) : pal.muted;
          ctx.beginPath();
          ctx.moveTo(it.base.sx, it.base.sy);
          ctx.lineTo(it.top.sx, it.top.sy);
          ctx.strokeStyle = toRgba(col, active ? 0.72 : 0.25);
          ctx.lineWidth = active ? 2.6 : 1.2;
          ctx.stroke();

          if (active) {
            ctx.beginPath();
            ctx.moveTo(it.top.sx, it.top.sy);
            ctx.lineTo(cTop.sx, cTop.sy);
            ctx.strokeStyle = toRgba(col, 0.22);
            ctx.lineWidth = 1;
            ctx.stroke();
          }

          ctx.beginPath();
          ctx.arc(it.top.sx, it.top.sy, active ? 3.4 : 2.1, 0, Math.PI * 2);
          ctx.fillStyle = toRgba(col, active ? 0.9 : 0.4);
          ctx.fill();
        }
      });

      ctx.fillStyle = pal.muted;
      ctx.font = "600 11.5px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillText("Center = Target R(u) · Outer = Follower Votes", 10, 17);
    }

    function loop() {
      if (isVisible(canvas)) {
        if (state.playing && !isDragging()) {
          state.yaw += 0.0045;
          state.needsRedraw = true;
        }
        if (state.morphing) {
          let maxDiff = Math.abs(targetCenterScore - centerScore);
          centerScore += (targetCenterScore - centerScore) * 0.18;
          for (let i = 0; i < 16; i++) {
            const d = targetStems[i] - curStems[i];
            curStems[i] += d * 0.18;
            if (Math.abs(d) > maxDiff) maxDiff = Math.abs(d);
          }
          if (maxDiff < 0.002) state.morphing = false;
          state.needsRedraw = true;
        }
        if (state.needsRedraw) {
          draw();
          state.needsRedraw = false;
        }
      }
      requestAnimationFrame(loop);
    }

    window.addEventListener("resize", () => { state.needsRedraw = true; });
    window.addEventListener("themechange", () => { state.needsRedraw = true; });
    draw();
    requestAnimationFrame(loop);
  }

  /* ========================================================================
     3. STAGE 4: LIVE 3D SPIDER-TRAP HOARDING VS. ESCAPE PLANE
     ======================================================================== */
  let trap3dSetter = null;

  function initTrapPlane3D() {
    const canvas = document.getElementById("trap3dCanvas");
    if (!canvas || !DATA) return;

    const state = {
      c: 0.85,
      podPct: 11.7,
      targetPodPct: 11.7,
      yaw: 0.52,
      pitch: 0.36,
      playing: !REDUCED_MOTION,
      needsRedraw: true
    };
    const isDragging = attachOrbitControls(canvas, state);

    trap3dSetter = function (cVal, podSharePct) {
      state.c = Number(cVal);
      state.targetPodPct = Number(podSharePct);
      state.needsRedraw = true;
    };

    function draw() {
      const { ctx, w, h } = setupHiDPICanvas(canvas);
      const pal = getPalette();
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5, cy = h * 0.62;
      const scale = Math.min(w, h) * 0.68;
      const fov = 4.8;
      const floorY = -0.52;

      /* Floor frame */
      const fl = [
        project3D(-1.05, floorY, -0.85, state.yaw, state.pitch, cx, cy, scale, fov),
        project3D( 1.05, floorY, -0.85, state.yaw, state.pitch, cx, cy, scale, fov),
        project3D( 1.05, floorY,  0.85, state.yaw, state.pitch, cx, cy, scale, fov),
        project3D(-1.05, floorY,  0.85, state.yaw, state.pitch, cx, cy, scale, fov)
      ];
      ctx.beginPath();
      ctx.moveTo(fl[0].sx, fl[0].sy);
      fl.slice(1).forEach((p) => ctx.lineTo(p.sx, p.sy));
      ctx.closePath();
      ctx.strokeStyle = toRgba(pal.muted, 0.28);
      ctx.lineWidth = 1;
      ctx.stroke();

      const items = [];
      /* Horizontal Random-Jump Escape Plane height proportional to (1 - c) */
      const escapeStrength = (1 - state.c) / 0.5; // [0.02..1.0]
      const planeY = floorY + 0.16 + escapeStrength * 0.72;
      const S = 4;
      for (let i = 0; i < S; i++) {
        for (let j = 0; j < S; j++) {
          const x0 = -1.0 + (2.0 * i) / S, x1 = -1.0 + (2.0 * (i + 1)) / S;
          const z0 = -0.8 + (1.6 * j) / S, z1 = -0.8 + (1.6 * (j + 1)) / S;
          const c00 = project3D(x0, planeY, z0, state.yaw, state.pitch, cx, cy, scale, fov);
          const c10 = project3D(x1, planeY, z0, state.yaw, state.pitch, cx, cy, scale, fov);
          const c11 = project3D(x1, planeY, z1, state.yaw, state.pitch, cx, cy, scale, fov);
          const c01 = project3D(x0, planeY, z1, state.yaw, state.pitch, cx, cy, scale, fov);
          items.push({
            type: "plane",
            depth: (c00.depth + c10.depth + c11.depth + c01.depth) / 4,
            pts: [c00, c10, c11, c01]
          });
        }
      }

      /* Left cluster: 10 representative Main Network hubs */
      const mainShareFactor = (100 - state.podPct) / 88.3;
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2;
        const rad = i === 0 ? 0.0 : 0.36;
        const x = -0.52 + Math.cos(ang) * rad;
        const z = Math.sin(ang) * rad;
        const baseH = i === 0 ? 0.92 : 0.42 + (i % 3) * 0.12;
        const py = floorY + Math.max(0.08, baseH * mainShareFactor);
        const top = project3D(x, py, z, state.yaw, state.pitch, cx, cy, scale, fov);
        const base = project3D(x, floorY, z, state.yaw, state.pitch, cx, cy, scale, fov);
        items.push({ type: "col", group: "main", depth: top.depth, top, base, r: i === 0 ? 5.2 : 3.8 });
      }

      /* Right cluster: 5 closed Engagement Pod nodes */
      const podNodeHeight = Math.min(1.32, (state.podPct / 74) * 1.28 + 0.08);
      const podTops = [];
      for (let i = 0; i < 5; i++) {
        const ang = (i / 5) * Math.PI * 2 - Math.PI / 2;
        const x = 0.54 + Math.cos(ang) * 0.34;
        const z = Math.sin(ang) * 0.34;
        const py = floorY + podNodeHeight;
        const top = project3D(x, py, z, state.yaw, state.pitch, cx, cy, scale, fov);
        const base = project3D(x, floorY, z, state.yaw, state.pitch, cx, cy, scale, fov);
        podTops.push(top);
        items.push({ type: "col", group: "pod", depth: top.depth, top, base, r: 4.8 });
      }

      items.sort((a, b) => b.depth - a.depth);

      /* Closed ring lines between pod tops */
      ctx.beginPath();
      podTops.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.sx, pt.sy);
        else ctx.lineTo(pt.sx, pt.sy);
      });
      ctx.closePath();
      ctx.strokeStyle = toRgba(pal.c2, 0.55);
      ctx.lineWidth = 1.4;
      ctx.stroke();

      items.forEach((it) => {
        if (it.type === "plane") {
          ctx.beginPath();
          ctx.moveTo(it.pts[0].sx, it.pts[0].sy);
          ctx.lineTo(it.pts[1].sx, it.pts[1].sy);
          ctx.lineTo(it.pts[2].sx, it.pts[2].sy);
          ctx.lineTo(it.pts[3].sx, it.pts[3].sy);
          ctx.closePath();
          ctx.fillStyle = toRgba(pal.c3, pal.isDark ? 0.14 : 0.10);
          ctx.fill();
          ctx.strokeStyle = toRgba(pal.c3, 0.28);
          ctx.lineWidth = 0.75;
          ctx.stroke();
        } else {
          const col = it.group === "pod" ? pal.c2 : pal.c1;
          ctx.beginPath();
          ctx.moveTo(it.base.sx, it.base.sy);
          ctx.lineTo(it.top.sx, it.top.sy);
          ctx.strokeStyle = toRgba(col, 0.65);
          ctx.lineWidth = it.group === "pod" ? 3.8 : 2.8;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(it.top.sx, it.top.sy, Math.max(2.6, it.r * it.top.scale * 0.85), 0, Math.PI * 2);
          ctx.fillStyle = col;
          ctx.fill();
          ctx.strokeStyle = pal.bg;
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }
      });

      ctx.fillStyle = pal.text;
      ctx.font = "700 12px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillText(`Damping c = ${state.c.toFixed(2)} · Pod Share = ${state.targetPodPct.toFixed(1)}%`, 10, 18);
      ctx.fillStyle = pal.muted;
      ctx.font = "500 11.5px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillText(`Blue plane = Random-jump escape rate (${Math.round((1 - state.c) * 100)}%)`, 10, 34);
    }

    function loop() {
      if (isVisible(canvas)) {
        if (state.playing && !isDragging()) {
          state.yaw += 0.0038;
          state.needsRedraw = true;
        }
        if (Math.abs(state.targetPodPct - state.podPct) > 0.05) {
          state.podPct += (state.targetPodPct - state.podPct) * 0.2;
          state.needsRedraw = true;
        }
        if (state.needsRedraw) {
          draw();
          state.needsRedraw = false;
        }
      }
      requestAnimationFrame(loop);
    }

    window.addEventListener("resize", () => { state.needsRedraw = true; });
    window.addEventListener("themechange", () => { state.needsRedraw = true; });
    draw();
    requestAnimationFrame(loop);
  }

  /* ========================================================================
     4. RESTRAINED 3D CARD TILT & STAGE 6 3D CONTRACT FLIP CARDS
     ======================================================================== */
  function initSubtleCardTilt() {
    if (REDUCED_MOTION) return;
    if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) return;
    document.querySelectorAll(".roadmap-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 5.0).toFixed(2)}deg) rotateY(${(x * 5.0).toFixed(2)}deg) translateY(-2px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  function initFlipCards() {
    document.querySelectorAll(".flip-card").forEach((card) => {
      const toggle = () => card.classList.toggle("is-flipped");
      card.addEventListener("click", toggle);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        }
      });
    });
  }

  window.PR3D = {
    initAll() {
      initHero3D();
      initCreatorStems3D();
      initTrapPlane3D();
      initSubtleCardTilt();
      initFlipCards();
    },
    setCreator(accObj) {
      if (creator3dSetter) creator3dSetter(accObj);
    },
    setTrapState(cVal, podSharePct) {
      if (trap3dSetter) trap3dSetter(cVal, podSharePct);
    }
  };
})();
