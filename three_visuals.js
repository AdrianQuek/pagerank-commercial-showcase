/* ==========================================================================
   three_visuals.js — Purposeful 3D Graph Topology & Markov Flow Chambers
   1. HeroAuthorityScene: 3D Influencer Authority Terrain (Height = PageRank,
      Base Disc = Follower Count, Arched Vote Conduits & Surfer Photons)
   2. LabSimulationScene: Dual-Mode 3D E-Commerce Funnel (40 Products) &
      Adversarial 5-Node Engagement Pod (Spider Trap vs. Damping Factor c)
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.PAGERANK_DATA;
  if (!DATA || !window.THREE) return;

  const THREE = window.THREE;

  /* Helper: Create crisp high-DPI canvas text sprite for key 3D landmarks */
  function createLabelSprite(title, subtitle, accentHex) {
    const canvas = document.createElement("canvas");
    const w = 384;
    const h = 96;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "rgba(11, 22, 28, 0.88)";
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(6, 8, w - 12, h - 16, 12);
    } else {
      ctx.rect(6, 8, w - 12, h - 16);
    }
    ctx.fill();

    ctx.strokeStyle = accentHex || "#24b3b1";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = "#f5f2ea";
    ctx.font = "700 22px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(title, 22, 42);

    ctx.fillStyle = accentHex || "#9eb0b8";
    ctx.font = "600 18px 'JetBrains Mono', monospace";
    ctx.fillText(subtitle, 22, 70);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(4.1, 1.02, 1);
    sprite.renderOrder = 10;
    return sprite;
  }

  /* Helper: Attach pointer orbit + raycast hover/click to a container */
  function attachOrbitAndPicker(container, camera, state, pickMeshes, onPick) {
    let dragging = false;
    let moved = false;
    let prevX = 0;
    let prevY = 0;
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    function updateRay(clientX, clientY, isClick) {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(pickMeshes, false);
      if (hits.length > 0) {
        onPick(hits[0].object.userData, isClick);
      }
    }

    container.addEventListener("pointerdown", function (e) {
      dragging = true;
      moved = false;
      prevX = e.clientX;
      prevY = e.clientY;
    });

    window.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
      prevX = e.clientX;
      prevY = e.clientY;
      state.targetTheta -= dx * 0.0065;
      state.targetPhi = Math.max(0.28, Math.min(1.38, state.targetPhi - dy * 0.0055));
      state.autoRotate = false;
    });

    window.addEventListener("pointerup", function (e) {
      if (dragging && !moved) {
        updateRay(e.clientX, e.clientY, true);
      }
      dragging = false;
    });

    container.addEventListener("pointermove", function (e) {
      if (!dragging) {
        updateRay(e.clientX, e.clientY, false);
      }
    });
  }

  /* ========================================================================
     1. HERO 3D AUTHORITY TERRAIN SCENE
     ======================================================================== */
  function initHeroScene() {
    const container = document.getElementById("hero-3d-wrap");
    if (!container) return null;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch (err) {
      container.innerHTML =
        '<div style="padding:2rem;color:#f3efe6;font-family:monospace;">WebGL context unavailable in this browser environment.</div>';
      return null;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || 640, container.clientHeight || 540);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      40,
      (container.clientWidth || 640) / (container.clientHeight || 540),
      0.1,
      140
    );

    /* Lighting */
    scene.add(new THREE.AmbientLight(0xd9e6ec, 0.78));
    const keyLight = new THREE.DirectionalLight(0xfff4de, 1.35);
    keyLight.position.set(12, 22, 14);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x24b3b1, 0.75);
    rimLight.position.set(-15, 10, -12);
    scene.add(rimLight);

    /* Subtle circular architectural datum rings on XZ floor (Zero Grid Lines) */
    const floorGroup = new THREE.Group();
    [3.6, 7.2, 11.2].forEach(function (radius, idx) {
      const ringGeo = new THREE.RingGeometry(radius - 0.035, radius + 0.035, 96);
      ringGeo.rotateX(-Math.PI / 2);
      const ringMat = new THREE.MeshBasicMaterial({
        color: idx === 0 ? 0xe8a33d : 0x3b5866,
        transparent: true,
        opacity: idx === 0 ? 0.34 : 0.22,
        side: THREE.DoubleSide
      });
      floorGroup.add(new THREE.Mesh(ringGeo, ringMat));
    });
    scene.add(floorGroup);

    /* Position nodes deterministically by structural ring so geometry tells the story */
    const nodes = DATA.influencer.subgraphNodes;
    const edges = DATA.influencer.subgraphEdges;
    const nodeMap = {};
    const pickMeshes = [];

    const gems = nodes.filter(function (n) { return n.role === "gem"; });
    const hubs = nodes.filter(function (n) { return n.role === "hub"; });
    const regs = nodes.filter(function (n) { return n.role === "follower"; });

    function placeGroup(arr, baseRadius, jitterSeed) {
      arr.forEach(function (n, idx) {
        const angle = (idx / Math.max(1, arr.length)) * Math.PI * 2 + jitterSeed;
        const rJitter = baseRadius + Math.sin(idx * 2.7 + jitterSeed) * 0.65;
        n.x = Math.cos(angle) * rJitter;
        n.z = Math.sin(angle) * rJitter;
      });
    }

    /* Place the 4 Niche Specialists near the inner focal basin, Major Hubs on mid-ring, Followers on outer rim */
    placeGroup(gems, 2.75, 0.35);
    placeGroup(hubs, 6.9, 0.9);
    placeGroup(regs, 11.1, 0.2);

    /* Ensure key comparison pair (a608 and a1, plus a0) sit at clean sightlines */
    nodes.forEach(function (n) {
      if (n.id === "a608") { n.x = 1.6; n.z = 1.5; }
      if (n.id === "a0") { n.x = -3.8; n.z = -1.6; }
      if (n.id === "a1") { n.x = 5.8; n.z = -2.6; }
      if (n.id === "a3") { n.x = -2.2; n.z = 5.4; }
      if (n.id === "a2") { n.x = -5.9; n.z = 2.8; }
    });

    const pillarGroup = new THREE.Group();
    scene.add(pillarGroup);

    nodes.forEach(function (n) {
      const height = Math.max(0.24, n.prPct * 1.18);
      const baseRadius = Math.max(0.18, Math.min(1.08, 0.16 + Math.sqrt(n.followers) * 0.048));
      const pillarRadius = n.role === "gem" ? 0.28 : n.role === "hub" ? 0.34 : 0.15;

      const colorHex =
        n.role === "gem" ? 0xe8a33d : n.role === "hub" ? 0x24b3b1 : 0x5c7482;

      /* Base follower disc on floor (Radius = Follower Volume) */
      const discGeo = new THREE.CylinderGeometry(baseRadius, baseRadius * 1.05, 0.08, 28);
      const discMat = new THREE.MeshStandardMaterial({
        color: colorHex,
        roughness: 0.55,
        metalness: 0.2,
        transparent: true,
        opacity: 0.42
      });
      const disc = new THREE.Mesh(discGeo, discMat);
      disc.position.set(n.x, 0.04, n.z);
      pillarGroup.add(disc);

      /* Vertical authority monolith (Height = PageRank Score) */
      const colGeo = new THREE.CylinderGeometry(pillarRadius * 0.82, pillarRadius, height, 24);
      const colMat = new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: n.role === "gem" ? 0.26 : n.role === "hub" ? 0.16 : 0.05,
        roughness: 0.34,
        metalness: 0.32
      });
      const col = new THREE.Mesh(colGeo, colMat);
      col.position.set(n.x, height / 2, n.z);
      col.userData = n;
      pillarGroup.add(col);
      pickMeshes.push(col);

      /* Crown beacon sphere */
      const capGeo = new THREE.SphereGeometry(pillarRadius * 0.92, 18, 18);
      const capMat = new THREE.MeshStandardMaterial({
        color: 0xfefaf0,
        emissive: colorHex,
        emissiveIntensity: 0.55,
        roughness: 0.2
      });
      const cap = new THREE.Mesh(capGeo, capMat);
      cap.position.set(n.x, height + 0.08, n.z);
      cap.userData = n;
      pillarGroup.add(cap);
      pickMeshes.push(cap);

      n.topY = height + 0.12;
      n.mesh = col;
      n.baseMat = colMat;
      nodeMap[n.id] = n;
    });

    /* Landmark callout sprites */
    const landmarks = [
      { id: "a0", title: "Food blogger (a0)", sub: "#1 PR (6.80%) · 326 fol", color: "#24b3b1" },
      { id: "a608", title: "Coffee specialist (a608)", sub: "#2 PR (6.11%) · 12 fol!", color: "#e8a33d" },
      { id: "a1", title: "Tech reviewer (a1)", sub: "#8 PR (3.54%) · 228 fol", color: "#9eb0b8" },
      { id: "a346", title: "Hawker reviewer (a346)", sub: "#6 PR (3.66%) · 16 fol", color: "#e8a33d" }
    ];
    landmarks.forEach(function (lm) {
      const nd = nodeMap[lm.id];
      if (!nd) return;
      const sp = createLabelSprite(lm.title, lm.sub, lm.color);
      sp.position.set(nd.x, nd.topY + 0.95, nd.z);
      scene.add(sp);
    });

    /* Directed arched conduits & animated surfer photon pool */
    const arcGroup = new THREE.Group();
    scene.add(arcGroup);
    const surferParticles = [];
    const photonGeo = new THREE.SphereGeometry(0.11, 10, 10);

    edges.forEach(function (e, idx) {
      const src = nodeMap[e.source];
      const dst = nodeMap[e.target];
      if (!src || !dst) return;

      const isToGem = dst.role === "gem";
      const important = e.votePct >= 0.12 || isToGem;
      if (!important && idx % 2 !== 0) return;

      const p0 = new THREE.Vector3(src.x, Math.min(src.topY, 1.4), src.z);
      const p2 = new THREE.Vector3(dst.x, dst.topY, dst.z);
      const dist = p0.distanceTo(p2);
      const mid = p0.clone().add(p2).multiplyScalar(0.5);
      mid.y += Math.max(1.1, dist * 0.26);

      const curve = new THREE.QuadraticBezierCurve3(p0, mid, p2);
      const pts = curve.getPoints(26);
      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const lineColor = isToGem ? 0xe8a33d : 0x24b3b1;
      const lineMat = new THREE.LineBasicMaterial({
        color: lineColor,
        transparent: true,
        opacity: isToGem ? 0.52 : 0.19
      });
      const line = new THREE.Line(lineGeo, lineMat);
      line.userData = { source: e.source, target: e.target, baseOpacity: lineMat.opacity };
      arcGroup.add(line);

      if (isToGem || e.votePct >= 0.22 || idx % 5 === 0) {
        const pMat = new THREE.MeshBasicMaterial({
          color: isToGem ? 0xffcf70 : 0x5ef2ef
        });
        const photon = new THREE.Mesh(photonGeo, pMat);
        scene.add(photon);
        surferParticles.push({
          mesh: photon,
          curve: curve,
          t: (idx * 0.17) % 1,
          speed: 0.0032 + Math.min(0.005, e.votePct * 0.0022)
        });
      }
    });

    /* Camera orbit state & presets */
    const state = {
      theta: 0.68,
      phi: 0.96,
      radius: 21.5,
      targetTheta: 0.68,
      targetPhi: 0.96,
      targetRadius: 21.5,
      lookAt: new THREE.Vector3(0, 2.4, 0),
      targetLookAt: new THREE.Vector3(0, 2.4, 0),
      autoRotate: true,
      flowActive: true,
      visible: true,
      selectedId: "a608"
    };

    function updateInspector(nd) {
      const nameEl = document.getElementById("hero-ins-name");
      const roleEl = document.getElementById("hero-ins-role");
      const statsEl = document.getElementById("hero-ins-stats");
      if (!nameEl || !nd) return;
      nameEl.textContent = nd.label + " (" + nd.id + ")";
      const roleLabel =
        nd.role === "gem" ? "Niche Specialist" : nd.role === "hub" ? "Major Hub" : "Follower Account";
      roleEl.textContent = roleLabel + " · PR #" + nd.prRank;
      statsEl.innerHTML =
        "<span>PageRank: <strong>" + nd.prPct.toFixed(2) + "%</strong></span>" +
        "<span>Followers: <strong>" + nd.followers + " (#" + nd.followerRank + ")</strong></span>" +
        "<span>Out-links: <strong>" + nd.outLinks + "</strong></span>";

      arcGroup.children.forEach(function (ln) {
        const match = ln.userData.target === nd.id || ln.userData.source === nd.id;
        ln.material.opacity = match ? 0.92 : ln.userData.baseOpacity * 0.45;
      });
    }

    attachOrbitAndPicker(container, camera, state, pickMeshes, function (nd, isClick) {
      if (nd && (isClick || state.selectedId !== nd.id)) {
        state.selectedId = nd.id;
        updateInspector(nd);
      }
    });

    /* Camera preset buttons */
    const camPresets = {
      overview: { theta: 0.68, phi: 0.96, radius: 21.5, look: [0, 2.4, 0], auto: true },
      gem: { theta: 0.42, phi: 1.02, radius: 12.2, look: [1.6, 3.8, 1.5], auto: false },
      compare: { theta: 0.18, phi: 1.05, radius: 15.8, look: [3.5, 3.0, -0.5], auto: false }
    };

    ["hero-cam-overview", "hero-cam-gem", "hero-cam-compare"].forEach(function (btnId) {
      const btn = document.getElementById(btnId);
      if (!btn) return;
      btn.addEventListener("click", function () {
        document.querySelectorAll("#hero [data-cam]").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        const p = camPresets[btn.getAttribute("data-cam")];
        if (!p) return;
        state.targetTheta = p.theta;
        state.targetPhi = p.phi;
        state.targetRadius = p.radius;
        state.targetLookAt.set(p.look[0], p.look[1], p.look[2]);
        state.autoRotate = p.auto;
        if (btn.getAttribute("data-cam") === "gem" && nodeMap.a608) updateInspector(nodeMap.a608);
        if (btn.getAttribute("data-cam") === "compare" && nodeMap.a1) updateInspector(nodeMap.a1);
      });
    });

    const flowBtn = document.getElementById("hero-toggle-flow");
    if (flowBtn) {
      flowBtn.addEventListener("click", function () {
        state.flowActive = !state.flowActive;
        flowBtn.textContent = state.flowActive ? "Pause Surfers" : "Play Surfers";
        flowBtn.classList.toggle("active", !state.flowActive);
      });
    }

    /* IntersectionObserver to pause off-screen rendering */
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(function (entries) {
        state.visible = entries[0].isIntersecting;
      }, { threshold: 0.05 });
      io.observe(container);
    }

    window.addEventListener("resize", function () {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });

    function animate() {
      requestAnimationFrame(animate);
      if (!state.visible) return;

      if (state.autoRotate) {
        state.targetTheta += 0.0016;
      }
      state.theta += (state.targetTheta - state.theta) * 0.07;
      state.phi += (state.targetPhi - state.phi) * 0.07;
      state.radius += (state.targetRadius - state.radius) * 0.07;
      state.lookAt.lerp(state.targetLookAt, 0.07);

      camera.position.set(
        state.lookAt.x + state.radius * Math.sin(state.phi) * Math.cos(state.theta),
        state.lookAt.y + state.radius * Math.cos(state.phi),
        state.lookAt.z + state.radius * Math.sin(state.phi) * Math.sin(state.theta)
      );
      camera.lookAt(state.lookAt);

      if (state.flowActive) {
        for (let i = 0; i < surferParticles.length; i++) {
          const sp = surferParticles[i];
          sp.t = (sp.t + sp.speed) % 1;
          sp.curve.getPoint(sp.t, sp.mesh.position);
        }
      }

      renderer.render(scene, camera);
    }

    updateInspector(nodeMap.a608);
    animate();
    return { state: state };
  }

  /* ========================================================================
     2. DEDICATED 3D LAB SCENE (MODE A: SHOP FUNNEL, MODE B: SPIDER TRAP)
     ======================================================================== */
  function initLabScene() {
    const container = document.getElementById("lab-3d-wrap");
    if (!container) return null;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch (err) {
      return null;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || 800, container.clientHeight || 560);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      42,
      (container.clientWidth || 800) / (container.clientHeight || 560),
      0.1,
      160
    );

    scene.add(new THREE.AmbientLight(0xdce8ee, 0.82));
    const dirLight = new THREE.DirectionalLight(0xfff4df, 1.35);
    dirLight.position.set(10, 20, 14);
    scene.add(dirLight);
    const backLight = new THREE.DirectionalLight(0x24b3b1, 0.65);
    backLight.position.set(-14, -6, -12);
    scene.add(backLight);

    const funnelGroup = new THREE.Group();
    const trapGroup = new THREE.Group();
    trapGroup.visible = false;
    scene.add(funnelGroup);
    scene.add(trapGroup);

    const pickMeshesFunnel = [];
    const funnelNodeMeshes = [];
    const funnelArcs = [];
    const funnelPhotons = [];

    /* --- Build Mode 1: 40-Product 3-Tier Funnel --- */
    const tierRadii = [8.8, 5.8, 2.7];
    const tierY = [3.6, 0.2, -3.3];
    const tierColors = [0x7aa2b8, 0xe8a33d, 0x24b3b1];

    [0, 1, 2].forEach(function (t) {
      const r = tierRadii[t];
      const ringGeo = new THREE.RingGeometry(r - 0.04, r + 0.04, 96);
      ringGeo.rotateX(-Math.PI / 2);
      const ringMat = new THREE.MeshBasicMaterial({
        color: tierColors[t],
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.position.y = tierY[t];
      funnelGroup.add(ringMesh);
    });

    const shopNodes = DATA.shop.nodes.map(function (n) { return Object.assign({}, n); });
    [0, 1, 2].forEach(function (t) {
      const group = shopNodes.filter(function (n) { return n.tier === t; });
      group.forEach(function (n, idx) {
        const ang = (idx / group.length) * Math.PI * 2 + t * 0.45;
        const rad = tierRadii[t];
        n.pos = new THREE.Vector3(Math.cos(ang) * rad, tierY[t], Math.sin(ang) * rad);
      });
    });

    const shopByIdx = {};
    shopNodes.forEach(function (n) {
      const radius = Math.max(0.22, 0.16 + Math.sqrt(n.prPct) * 0.17);
      const geo = new THREE.SphereGeometry(1, 22, 22);
      const mat = new THREE.MeshStandardMaterial({
        color: tierColors[n.tier],
        emissive: tierColors[n.tier],
        emissiveIntensity: n.tier === 2 ? 0.28 : 0.12,
        roughness: 0.3,
        metalness: 0.25
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.scale.setScalar(radius);
      mesh.position.copy(n.pos);
      mesh.userData = n;
      funnelGroup.add(mesh);
      pickMeshesFunnel.push(mesh);
      funnelNodeMeshes.push(mesh);
      n.mesh = mesh;
      shopByIdx[n.idx] = n;
    });

    /* Landmark sprites for key shop products */
    [
      { name: "USB-C cable 1m", sub: "#1 Sink (9.44%)", color: "#24b3b1" },
      { name: "HDMI cable", sub: "#2 Sink (8.77%)", color: "#24b3b1" },
      { name: "USB-C fast charger 20W", sub: "#3 (7.83%) · 17 links", color: "#24b3b1" },
      { name: "Smartphone Pro 256GB", sub: "Entry Flagship (#21)", color: "#7aa2b8" },
      { name: "Power bank 20,000mAh", sub: "#8 (4.67%) · 4 links", color: "#e8a33d" }
    ].forEach(function (lm) {
      const nd = shopNodes.find(function (x) { return x.product === lm.name; });
      if (!nd) return;
      const sp = createLabelSprite(lm.name, lm.sub, lm.color);
      sp.scale.set(3.6, 0.9, 1);
      sp.position.set(nd.pos.x, nd.pos.y + 0.95, nd.pos.z);
      funnelGroup.add(sp);
    });

    const pGeo = new THREE.SphereGeometry(0.085, 8, 8);
    DATA.shop.edges.forEach(function (e, idx) {
      const s = shopByIdx[e.srcIdx];
      const d = shopByIdx[e.dstIdx];
      if (!s || !d) return;
      const mid = s.pos.clone().add(d.pos).multiplyScalar(0.5);
      mid.multiplyScalar(0.84);
      const curve = new THREE.QuadraticBezierCurve3(s.pos, mid, d.pos);
      const lineGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(20));
      const isDownward = d.tier > s.tier;
      const col = d.tier === 2 ? 0x24b3b1 : isDownward ? 0xe8a33d : 0x627c8a;
      const lineMat = new THREE.LineBasicMaterial({
        color: col,
        transparent: true,
        opacity: d.tier === 2 ? 0.32 : 0.16
      });
      const line = new THREE.Line(lineGeo, lineMat);
      line.userData = { srcIdx: e.srcIdx, dstIdx: e.dstIdx, baseOpacity: lineMat.opacity };
      funnelGroup.add(line);
      funnelArcs.push(line);

      if (idx % 3 === 0) {
        const pm = new THREE.Mesh(
          pGeo,
          new THREE.MeshBasicMaterial({ color: d.tier === 2 ? 0x6cf7f4 : 0xffcf70 })
        );
        funnelGroup.add(pm);
        funnelPhotons.push({
          mesh: pm,
          curve: curve,
          t: (idx * 0.13) % 1,
          speed: 0.0038 + (e.votePct || 0.1) * 0.0015
        });
      }
    });

    /* --- Build Mode 2: 3D Spider-Trap Engagement Pod --- */
    const mainCorePos = new THREE.Vector3(-4.8, 0, 0);
    const podCenter = new THREE.Vector3(4.4, 0, 0);

    /* Main Network Platform (Left) */
    const mainBase = new THREE.Mesh(
      new THREE.CylinderGeometry(3.6, 3.8, 0.18, 48),
      new THREE.MeshStandardMaterial({ color: 0x1f4e58, roughness: 0.5 })
    );
    mainBase.position.copy(mainCorePos);
    trapGroup.add(mainBase);

    const mainColumns = [];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const r = i === 0 ? 0 : i < 6 ? 1.55 : 2.85;
      const hBase = i === 0 ? 4.8 : i < 6 ? 2.5 : 1.1;
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(i === 0 ? 0.42 : 0.22, i === 0 ? 0.48 : 0.25, 1, 20),
        new THREE.MeshStandardMaterial({
          color: i === 0 ? 0x24b3b1 : 0x5c8491,
          emissive: 0x24b3b1,
          emissiveIntensity: i === 0 ? 0.28 : 0.08,
          roughness: 0.35
        })
      );
      col.position.set(mainCorePos.x + Math.cos(a) * r, hBase / 2, mainCorePos.z + Math.sin(a) * r);
      col.scale.y = hBase;
      col.userData = { baseH: hBase };
      trapGroup.add(col);
      mainColumns.push(col);
    }

    const mainLabel = createLabelSprite("Main Network (2,000 Nodes)", "a0 (#1) leaks 1 link to Pod", "#24b3b1");
    mainLabel.position.set(mainCorePos.x, 5.25, mainCorePos.z);
    trapGroup.add(mainLabel);

    /* 5-Node Closed Pod Ring (Right) */
    const podBase = new THREE.Mesh(
      new THREE.RingGeometry(2.05, 2.55, 64),
      new THREE.MeshBasicMaterial({ color: 0xc8553d, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
    );
    podBase.rotation.x = -Math.PI / 2;
    podBase.position.set(podCenter.x, 0.05, podCenter.z);
    trapGroup.add(podBase);

    const podPillars = [];
    const podPositions = [];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      const pos = new THREE.Vector3(podCenter.x + Math.cos(a) * 2.3, 0, podCenter.z + Math.sin(a) * 2.3);
      podPositions.push(pos);
      const pMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.36, 0.42, 1, 24),
        new THREE.MeshStandardMaterial({
          color: 0xc8553d,
          emissive: 0xc8553d,
          emissiveIntensity: 0.3,
          roughness: 0.32
        })
      );
      pMesh.position.set(pos.x, 1.0, pos.z);
      pMesh.scale.y = 2.0;
      trapGroup.add(pMesh);
      podPillars.push(pMesh);
    }

    const podLabel = createLabelSprite("5-Account Engagement Pod", "Closed loop: 0 links back out", "#e8836b");
    podLabel.position.set(podCenter.x, 5.35, podCenter.z);
    trapGroup.add(podLabel);

    /* Bridge link from a0 -> Pod[0] */
    const bridgeCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(mainCorePos.x, 3.8, mainCorePos.z),
      new THREE.Vector3(-0.2, 5.2, 0),
      new THREE.Vector3(podPositions[0].x, 2.2, podPositions[0].z)
    );
    trapGroup.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(bridgeCurve.getPoints(32)),
        new THREE.LineBasicMaterial({ color: 0xe8a33d, transparent: true, opacity: 0.85 })
      )
    );

    /* Internal pod recirculation curves & particles */
    const trapRecircParticles = [];
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 5; j++) {
        if (i === j) continue;
        const pA = podPositions[i].clone().setY(1.2);
        const pB = podPositions[j].clone().setY(1.2);
        const mid = pA.clone().add(pB).multiplyScalar(0.5);
        mid.y += 0.65;
        const cCurve = new THREE.QuadraticBezierCurve3(pA, mid, pB);
        trapGroup.add(
          new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(cCurve.getPoints(16)),
            new THREE.LineBasicMaterial({ color: 0xd96045, transparent: true, opacity: 0.42 })
          )
        );
        if ((i + j) % 2 === 0) {
          const m = new THREE.Mesh(pGeo, new THREE.MeshBasicMaterial({ color: 0xffa07a }));
          trapGroup.add(m);
          trapRecircParticles.push({ mesh: m, curve: cCurve, t: (i * 0.2 + j * 0.07) % 1 });
        }
      }
    }

    /* Teleportation Escape Particles (1 - c random jump from Pod back up & out to Main Network) */
    const escapeParticles = [];
    for (let i = 0; i < 10; i++) {
      const origin = podPositions[i % 5].clone().setY(2.0);
      const dest = new THREE.Vector3(
        mainCorePos.x + Math.cos(i * 1.1) * 2.1,
        1.8,
        mainCorePos.z + Math.sin(i * 1.1) * 2.1
      );
      const apex = origin.clone().add(dest).multiplyScalar(0.5);
      apex.y = 6.2 + (i % 3) * 0.6;
      const eCurve = new THREE.QuadraticBezierCurve3(origin, apex, dest);
      const em = new THREE.Mesh(pGeo, new THREE.MeshBasicMaterial({ color: 0x3bf5f2, transparent: true, opacity: 0.9 }));
      trapGroup.add(em);
      escapeParticles.push({ mesh: em, curve: eCurve, t: (i / 10) % 1 });
    }

    const state = {
      mode: "funnel",
      theta: 0.72,
      phi: 1.05,
      radius: 20.5,
      targetTheta: 0.72,
      targetPhi: 1.05,
      targetRadius: 20.5,
      lookAt: new THREE.Vector3(0, -0.2, 0),
      autoRotate: true,
      flowActive: true,
      visible: true,
      cDamping: 0.85,
      podSharePct: 11.7
    };

    function updateFunnelInspector(nd) {
      if (!nd || state.mode !== "funnel") return;
      const tierNames = ["Tier 1 Entry", "Tier 2 Mid-Funnel", "Tier 3 Sink"];
      document.getElementById("lab-ins-name").textContent = nd.product;
      document.getElementById("lab-ins-badge").textContent = tierNames[nd.tier] + " · PR #" + nd.prRank;
      document.getElementById("lab-ins-stats").innerHTML =
        "<span>PageRank: <strong>" + nd.prPct.toFixed(2) + "%</strong></span>" +
        "<span>Category: <strong>" + nd.category + "</strong></span>" +
        "<span>In-links: <strong>" + nd.inLinks + "</strong> · Out: <strong>" + nd.outLinks + "</strong></span>";

      funnelArcs.forEach(function (ln) {
        const hit = ln.userData.dstIdx === nd.idx || ln.userData.srcIdx === nd.idx;
        ln.material.opacity = hit ? 0.92 : ln.userData.baseOpacity * 0.45;
      });
    }

    attachOrbitAndPicker(container, camera, state, pickMeshesFunnel, function (nd) {
      if (state.mode === "funnel" && nd) {
        updateFunnelInspector(nd);
      }
    });

    function interpolatePodShare(cVal) {
      const curve = DATA.experiments.spiderTrap.curve;
      for (let i = 0; i < curve.length - 1; i++) {
        if (cVal >= curve[i].c && cVal <= curve[i + 1].c) {
          const frac = (cVal - curve[i].c) / (curve[i + 1].c - curve[i].c);
          return curve[i].podSharePct + frac * (curve[i + 1].podSharePct - curve[i].podSharePct);
        }
      }
      return cVal <= curve[0].c ? curve[0].podSharePct : curve[curve.length - 1].podSharePct;
    }

    function setTrapDamping(cVal) {
      state.cDamping = cVal;
      const podPct = interpolatePodShare(cVal);
      state.podSharePct = podPct;

      const podHeight = Math.max(0.6, (podPct / 12) * 1.65);
      podPillars.forEach(function (p) {
        p.scale.y = podHeight;
        p.position.y = podHeight / 2;
        p.material.emissiveIntensity = Math.min(0.75, 0.18 + (podPct / 100) * 0.8);
      });

      const mainFactor = Math.max(0.28, (100 - podPct) / 88.3);
      mainColumns.forEach(function (mc) {
        const h = mc.userData.baseH * mainFactor;
        mc.scale.y = h;
        mc.position.y = h / 2;
      });

      const readout = document.getElementById("lab-damping-readout");
      if (readout) {
        readout.textContent = "c = " + cVal.toFixed(2) + " → Pod holds " + podPct.toFixed(1) + "%";
      }

      if (state.mode === "trap") {
        document.getElementById("lab-ins-name").textContent = "5-Account Closed Engagement Pod";
        document.getElementById("lab-ins-badge").textContent =
          cVal >= 0.93 ? "SEVERE TRAP HOARDING" : "Random-Jump Defense Active";
        document.getElementById("lab-ins-stats").innerHTML =
          "<span>Pod Share: <strong>" + podPct.toFixed(1) + "%</strong></span>" +
          "<span>Main Network: <strong>" + (100 - podPct).toFixed(1) + "%</strong></span>" +
          "<span>Escape Prob (1−c): <strong>" + Math.round((1 - cVal) * 100) + "%</strong></span>";
      }
    }

    function setMode(mode) {
      state.mode = mode;
      funnelGroup.visible = mode === "funnel";
      trapGroup.visible = mode === "trap";

      document.getElementById("lab-mode-funnel").classList.toggle("active", mode === "funnel");
      document.getElementById("lab-mode-trap").classList.toggle("active", mode === "trap");

      const titleTag = document.getElementById("lab-3d-title-tag");
      const legend = document.getElementById("lab-3d-legend");

      if (mode === "funnel") {
        state.targetRadius = 20.5;
        state.targetPhi = 1.05;
        titleTag.textContent =
          "Mode 1 · Upper Rim: Flagship Devices → Middle: Cases/Audio → Basin: Chargers & Cables";
        legend.innerHTML =
          '<span><i class="legend-dot" style="background:#7aa2b8"></i>Entry Devices</span>' +
          '<span><i class="legend-dot" style="background:#e8a33d"></i>Mid-Funnel Gear</span>' +
          '<span><i class="legend-dot" style="background:#24b3b1"></i>Power & Cable Sinks</span>';
        const topSink = shopNodes.find(function (n) { return n.prRank === 1; }) || shopNodes[0];
        updateFunnelInspector(topSink);
      } else {
        state.targetRadius = 19.2;
        state.targetPhi = 1.08;
        state.targetTheta = 1.35;
        titleTag.textContent =
          "Mode 2 · Drag Damping c Slider Above: Watch Closed Loop Hoard Rank vs. Viridian Escape Jumps";
        legend.innerHTML =
          '<span><i class="legend-dot" style="background:#24b3b1"></i>Main Network (2,000)</span>' +
          '<span><i class="legend-dot" style="background:#c8553d"></i>5-Node Spider Trap</span>' +
          '<span><i class="legend-dot" style="background:#3bf5f2"></i>(1−c) Escape Jump</span>';
        setTrapDamping(state.cDamping);
      }
    }

    document.getElementById("lab-mode-funnel").addEventListener("click", function () { setMode("funnel"); });
    document.getElementById("lab-mode-trap").addEventListener("click", function () { setMode("trap"); });

    const dampSlider = document.getElementById("lab-damping-slider");
    if (dampSlider) {
      dampSlider.addEventListener("input", function () {
        const val = parseFloat(dampSlider.value);
        if (state.mode !== "trap") setMode("trap");
        setTrapDamping(val);
        /* Sync with Section 06 slider if present */
        const expSlider = document.getElementById("trap-c-slider");
        if (expSlider && Math.abs(parseFloat(expSlider.value) - val) > 0.001) {
          expSlider.value = val;
          expSlider.dispatchEvent(new Event("input"));
        }
      });
    }

    document.getElementById("lab-reset-cam").addEventListener("click", function () {
      state.targetTheta = state.mode === "funnel" ? 0.72 : 1.35;
      state.targetPhi = 1.05;
      state.targetRadius = state.mode === "funnel" ? 20.5 : 19.2;
      state.autoRotate = true;
    });

    const pBtn = document.getElementById("lab-toggle-particles");
    pBtn.addEventListener("click", function () {
      state.flowActive = !state.flowActive;
      pBtn.textContent = state.flowActive ? "Pause Flow" : "Play Flow";
      pBtn.classList.toggle("active", !state.flowActive);
    });

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(function (entries) {
        state.visible = entries[0].isIntersecting;
      }, { threshold: 0.05 });
      io.observe(container);
    }

    window.addEventListener("resize", function () {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });

    function updateShopScoresFromSolver(updatedScoresPct, ranks) {
      shopNodes.forEach(function (n) {
        if (updatedScoresPct[n.idx] !== undefined) {
          n.prPct = updatedScoresPct[n.idx];
          n.prRank = ranks[n.idx];
          const r = Math.max(0.22, 0.16 + Math.sqrt(n.prPct) * 0.17);
          n.mesh.scale.setScalar(r);
        }
      });
    }

    setTrapDamping(0.85);
    const initialTop = shopNodes.find(function (n) { return n.prRank === 1; }) || shopNodes[0];
    updateFunnelInspector(initialTop);

    function animate() {
      requestAnimationFrame(animate);
      if (!state.visible) return;

      if (state.autoRotate) {
        state.targetTheta += 0.0015;
      }
      state.theta += (state.targetTheta - state.theta) * 0.07;
      state.phi += (state.targetPhi - state.phi) * 0.07;
      state.radius += (state.targetRadius - state.radius) * 0.07;

      camera.position.set(
        state.lookAt.x + state.radius * Math.sin(state.phi) * Math.cos(state.theta),
        state.lookAt.y + state.radius * Math.cos(state.phi),
        state.lookAt.z + state.radius * Math.sin(state.phi) * Math.sin(state.theta)
      );
      camera.lookAt(state.lookAt);

      if (state.flowActive) {
        if (state.mode === "funnel") {
          for (let i = 0; i < funnelPhotons.length; i++) {
            const fp = funnelPhotons[i];
            fp.t = (fp.t + fp.speed) % 1;
            fp.curve.getPoint(fp.t, fp.mesh.position);
          }
        } else {
          const trapSpeed = 0.004 + state.cDamping * 0.007;
          for (let i = 0; i < trapRecircParticles.length; i++) {
            const tp = trapRecircParticles[i];
            tp.t = (tp.t + trapSpeed) % 1;
            tp.curve.getPoint(tp.t, tp.mesh.position);
          }
          const escapeRate = Math.max(0.0015, (1 - state.cDamping) * 0.032);
          const escapeOpacity = Math.min(1, (1 - state.cDamping) * 3.8);
          for (let i = 0; i < escapeParticles.length; i++) {
            const ep = escapeParticles[i];
            ep.t = (ep.t + escapeRate) % 1;
            ep.curve.getPoint(ep.t, ep.mesh.position);
            ep.mesh.material.opacity = escapeOpacity;
          }
        }
      }

      renderer.render(scene, camera);
    }

    animate();
    return {
      setMode: setMode,
      setTrapDamping: setTrapDamping,
      updateShopScoresFromSolver: updateShopScoresFromSolver
    };
  }

  window.addEventListener("DOMContentLoaded", function () {
    const heroApi = initHeroScene();
    const labApi = initLabScene();
    window.Antigravity3D = { hero: heroApi, lab: labApi };
  });
})();
