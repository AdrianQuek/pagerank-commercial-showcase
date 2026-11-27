/* ==========================================================================
   app.js — Multi-Stage PageRank & Spectral Graph Analysis Controller
   All SVG Diagrams Use Semantic Theme Variables (Light & Dark Themes)
   Bit-Exact Sparse Power Iteration Engine + ASD-STE100 Interactive Labs
   ========================================================================== */
(function () {
  "use strict";

  const DATA = window.PAGERANK_DATA;
  if (!DATA) return;

  const STAGE_NAMES = [
    "Overview",
    "Stage 1 / 6",
    "Stage 2 / 6",
    "Stage 3 / 6",
    "Stage 4 / 6",
    "Stage 5 / 6",
    "Stage 6 / 6"
  ];

  const ROADMAP_STAGES = [
    {
      stage: 1,
      num: "STAGE 01",
      stat: "2,000 + 40 nodes",
      title: "Networks & Pipeline",
      desc: "Inspect both network profiles, test the 5-node vote matrix, and view the 40-eigenvalue spectral gap.",
      svg: `<svg viewBox="0 0 120 42" width="120" height="42"><rect x="4" y="12" width="24" height="18" rx="3" fill="var(--surface-subtle)" stroke="var(--primary)" stroke-width="1.4"/><line x1="28" y1="21" x2="46" y2="21" stroke="var(--border)" stroke-width="1.8"/><rect x="46" y="12" width="28" height="18" rx="3" fill="var(--surface-subtle)" stroke="var(--chart-3)" stroke-width="1.4"/><line x1="74" y1="21" x2="90" y2="21" stroke="var(--primary)" stroke-width="1.8"/><circle cx="103" cy="21" r="11" fill="var(--surface-subtle)" stroke="var(--chart-1)" stroke-width="1.4"/><circle cx="107" cy="21" r="2.8" fill="var(--chart-2)"/></svg>`
    },
    {
      stage: 2,
      num: "STAGE 02",
      stat: "#84 → #2 jump",
      title: "Case 1: Influencers",
      desc: "Verify why a 12-follower coffee specialist beats a 228-follower tech reviewer in 28 rounds.",
      svg: `<svg viewBox="0 0 120 42" width="120" height="42"><line x1="22" y1="6" x2="22" y2="36" stroke="var(--border)"/><line x1="98" y1="6" x2="98" y2="36" stroke="var(--border)"/><path d="M22 33 C55 33 65 11 98 11" fill="none" stroke="var(--chart-2)" stroke-width="2.4"/><path d="M22 14 C55 14 65 28 98 28" fill="none" stroke="var(--chart-1)" stroke-width="1.6"/><circle cx="22" cy="33" r="3" fill="var(--chart-2)"/><circle cx="98" cy="11" r="3.5" fill="var(--chart-2)"/></svg>`
    },
    {
      stage: 3,
      num: "STAGE 03",
      stat: "52.1% in sinks",
      title: "Case 2: Online Shop",
      desc: "Separate flagship entry doors from charger and cable sinks, and run live cross-sell simulations.",
      svg: `<svg viewBox="0 0 120 42" width="120" height="42"><rect x="8" y="5" width="104" height="8" rx="2" fill="var(--chart-3)" fill-opacity="0.3" stroke="var(--chart-3)"/><rect x="22" y="17" width="76" height="8" rx="2" fill="var(--chart-4)" fill-opacity="0.3" stroke="var(--chart-4)"/><rect x="36" y="29" width="48" height="9" rx="2" fill="var(--chart-1)" fill-opacity="0.35" stroke="var(--chart-1)"/></svg>`
    },
    {
      stage: 4,
      num: "STAGE 04",
      stat: "2.4e-10 parity",
      title: "Damping & Gaming Lab",
      desc: "Sweep damping factor c = 0.70–0.99 and test 500-bot link farms versus closed 5-node spider traps.",
      svg: `<svg viewBox="0 0 120 42" width="120" height="42"><rect x="12" y="29" width="16" height="8" rx="2" fill="var(--chart-1)"/><rect x="38" y="24" width="16" height="13" rx="2" fill="var(--chart-1)"/><rect x="64" y="16" width="16" height="21" rx="2" fill="var(--chart-2)"/><rect x="90" y="6" width="16" height="31" rx="2" fill="var(--chart-2)"/><line x1="6" y1="37" x2="114" y2="37" stroke="var(--border)"/></svg>`
    },
    {
      stage: 5,
      num: "STAGE 05",
      stat: "858× speed-up",
      title: "Speed & Complexity",
      desc: "Compare O(k·|E|) sparse matrix-vector rounds (0.93 ms) against O(N³) dense linear solves (797.8 ms).",
      svg: `<svg viewBox="0 0 120 42" width="120" height="42"><path d="M8 35 Q68 33 112 6" fill="none" stroke="var(--chart-3)" stroke-width="2.2"/><line x1="8" y1="35" x2="112" y2="34" stroke="var(--chart-1)" stroke-width="2.5"/><circle cx="112" cy="6" r="3" fill="var(--chart-3)"/><circle cx="112" cy="34" r="3" fill="var(--chart-1)"/></svg>`
    },
    {
      stage: 6,
      num: "STAGE 06",
      stat: "6-Question Quiz",
      title: "Data Files & Quiz",
      desc: "Flip the 3D dataset contracts, inspect ASD-STE100 rewrites, and test mastery with six questions.",
      svg: `<svg viewBox="0 0 120 42" width="120" height="42"><rect x="6" y="11" width="28" height="20" rx="3" fill="var(--surface-subtle)" stroke="var(--primary)"/><line x1="34" y1="21" x2="46" y2="21" stroke="var(--border)" stroke-width="1.8"/><rect x="46" y="11" width="28" height="20" rx="3" fill="var(--surface-subtle)" stroke="var(--border)"/><line x1="74" y1="21" x2="86" y2="21" stroke="var(--border)" stroke-width="1.8"/><rect x="86" y="11" width="28" height="20" rx="3" fill="var(--success)" fill-opacity="0.2" stroke="var(--success)"/></svg>`
    }
  ];

  const PIPELINE_STEPS = {
    index: {
      title: "1. Clean and Index Edges",
      text: "Remove self-links (a != b) and duplicate directed pairs with sorted({(a, b) ...}). Map each unique node name to an integer index 0 .. N−1 and build parallel source and destination integer arrays."
    },
    matrix: {
      title: "2. Build Sparse Vote Matrix A",
      text: "Compute out-degree |F_v| = np.bincount(src). Construct A = scipy.sparse.csc_matrix((1.0 / out[src], (dst, src)), shape=(N, N)). Each non-dangling column v sums to 1.0."
    },
    profile: {
      title: "3. Profile Dead Ends and Loops",
      text: "Record dead ends (out == 0), zero-inlink nodes, max in-degree, and the largest strongly connected component. Any dead end redistributes its score equally (1 / N) across all N nodes."
    },
    power: {
      title: "4. Rank by Sparse Power Iteration",
      text: "Start at x_0 = 1 / N. Each round computes y = c * (A @ x) + c * x[dangling].sum() / N + (1 - c) / N without ever forming a dense N × N matrix. Stop when ||y − x||₁ < 10⁻⁸."
    }
  };

  const CREATOR_NOTES = {
    a0: "Highest follower count (326) and #1 PageRank (6.80%). Follows only 2 accounts, making a0 the strongest single Kingmaker in the network.",
    a608: "Ranks #84 by followers (only 12 followers), yet jumps to #2 overall (6.11%) because Food blogger (a0) and four other top hubs follow a608 selectively.",
    a3: "Broad reach hub (269 followers, #3) with balanced authority (4.98%). Follows 10 accounts, so each outgoing endorsement carries 1/10 of its weight.",
    a5: "Ranks #5 by followers (202) and rises to #4 by PageRank (4.51%), passing strong secondary endorsements to Tech reviewer (a1).",
    a2: "Second-largest follower base (291 followers) and #5 PageRank (3.76%). Follows 4 accounts, passing 0.799% directly to Coffee specialist (a608).",
    a346: "Niche specialist #2: holds only 16 followers (#62 by volume) but reaches #6 overall (3.66%) via selective endorsements from top hubs.",
    a1401: "Niche specialist #3: holds only 7 followers (#144 by volume) yet ranks #7 overall (3.57%) — beating 228-follower Tech reviewer (a1).",
    a1: "Fourth-largest account by volume (228 followers), yet drops to #8 in PageRank (3.54%) because 223 of its followers are minor accounts (median vote 0.0028%).",
    a4: "Gaming hub with 197 followers (#6 by volume) and 2.19% PageRank (#9). Follows only 3 targets, passing 0.620% to a608.",
    a6: "Consistent mid-top creator: #10 by followers (81) and #10 by PageRank (2.11%)."
  };

  const GLOSSARY_TERMS = [
    {
      term: "PageRank Score R(u)",
      def: "The stationary fraction of time a random surfer spends at node u. All N scores are positive and sum to 1.0 (100% of network attention)."
    },
    {
      term: "Vote Matrix A",
      def: "Sparse N × N matrix where A[u, v] = 1 / |F_v| if node v links to node u, and 0 otherwise. Each non-empty column sums to 1."
    },
    {
      term: "Damping Factor c",
      def: "Probability (default 0.85) that the surfer follows an outgoing link in each step. With probability 1 − c (0.15), the surfer jumps uniformly to a random node."
    },
    {
      term: "Dead End (Dangling Node)",
      def: "A node with zero outgoing links (|F_v| = 0). PageRank treats a dead end as linking equally to all N nodes (weight 1 / N each) so probability is conserved."
    },
    {
      term: "Power Iteration",
      def: "Iterative method that multiplies sparse matrix A by vector x_k each round until ||x_{k+1} − x_k||₁ drops below tolerance 10⁻⁸."
    },
    {
      term: "Perron–Frobenius Eigenvalue",
      def: "For the positive column-stochastic Google matrix G, the largest eigenvalue is strictly λ₁ = 1, and its unique positive eigenvector is the PageRank vector R."
    },
    {
      term: "Spectral Gap (1 − |λ₂|)",
      def: "Difference between λ₁ = 1 and the second-largest eigenvalue magnitude |λ₂| ≤ c. A larger gap produces faster geometric convergence."
    },
    {
      term: "Kendall Tau (τ)",
      def: "Rank correlation score from −1 to +1: (concordant pairs − discordant pairs) / total pairs. Value 1.000 means identical ranking order."
    },
    {
      term: "Link Farm (Sybil Attack)",
      def: "Adding fake accounts that link to a target node. Because fake accounts have zero incoming links, each contributes only c(1−c)/(N+k) rank."
    },
    {
      term: "Spider Trap (Engagement Pod)",
      def: "A closed group of nodes that link only among themselves. Without random jumps (when c approaches 1), the group hoards incoming rank."
    }
  ];

  const QUIZ_ITEMS = [
    {
      q: "1. Why does Coffee specialist (a608) with 12 followers outrank Tech reviewer (a1) with 228 followers?",
      opts: [
        "PageRank penalizes accounts that have more than 200 followers.",
        "Top-scoring hubs like Food blogger (a0) follow a608 and split their votes across very few targets.",
        "a608 is a dead-end account that absorbs random jumps.",
        "Tech reviewer (a1) has self-links that are deleted in Step 1."
      ],
      ans: 1,
      explain: "Food blogger (a0, 6.80%) follows only 2 accounts, passing 2.891% to a608 in one link. Most of a1's 228 followers have tiny scores (median vote 0.0028%)."
    },
    {
      q: "2. In the online shop network, why do all 6 smartphones rank between #17 and #30?",
      opts: [
        "Smartphone pages have zero outgoing links.",
        "Shoppers start on flagship devices and click outward to cases, chargers, and cables, where attention accumulates.",
        "Smartphones are excluded from the Frequently Bought Together links.",
        "Damping factor c = 0.85 resets smartphone scores to zero."
      ],
      ans: 1,
      explain: "Smartphones act as browsing entry doors. Clicks flow downstream from phones to chargers and cases, and then into cables and power banks."
    },
    {
      q: "3. How does the PageRank pipeline handle a dead-end node (out-degree |F_v| = 0)?",
      opts: [
        "It deletes the dead-end node before building matrix A.",
        "It keeps all rank trapped on the dead-end node permanently.",
        "It redistributes the dead-end node's score equally across all N nodes (1 / N each).",
        "It sends all of the dead-end node's score to node 0."
      ],
      ans: 2,
      explain: "Redistributing c * x[dangling].sum() / N makes the transition column-stochastic so total PageRank continues to sum to 1.0."
    },
    {
      q: "4. Why did buying 500 fake followers fail to push mid-tier account a1100 into the Top 8?",
      opts: [
        "Duplicate links from fake accounts were removed.",
        "Each fake account has zero followers of its own, so it passes only ~0.006% derived from its random-jump floor.",
        "Power iteration stops before fake followers are counted.",
        "Fake accounts have negative PageRank scores."
      ],
      ans: 1,
      explain: "With zero incoming links, each fake bot holds only (1−c)/(N+k) rank, yielding steep diminishing returns (#1001 → #9 at 500 bots)."
    },
    {
      q: "5. What happens to the 5-account closed engagement pod when damping factor c increases from 0.85 to 0.99?",
      opts: [
        "The pod's share of total rank jumps from 11.7% to 73.9% because the random-jump escape shrinks to 1%.",
        "The pod's share drops to 0% because convergence slows down.",
        "Kendall tau drops below zero.",
        "The pod becomes disconnected from node a0."
      ],
      ans: 0,
      explain: "A closed loop has no outgoing links back to the main graph; only the (1 − c) random jump vents trapped probability."
    },
    {
      q: "6. Why is sparse power iteration 858× faster than solving (I − cS)R = b directly at N = 4,000?",
      opts: [
        "Power iteration skips nodes with fewer than 5 followers.",
        "Sparse iteration multiplies only |E| = 13,175 non-zero links (~28 rounds) instead of O(N³) dense elimination on 16 million entries.",
        "Direct linear solve requires 10,000 iterations.",
        "Sparse iteration uses single-bit precision."
      ],
      ans: 1,
      explain: "Sparse matrix-vector products scale as O(k · |E|), taking 0.93 ms vs. 797.8 ms for dense O(N³) Gaussian elimination."
    }
  ];

  /* ------------------------------------------------------------------------
     Browser-Native Sparse Power Iteration Solver
     ------------------------------------------------------------------------ */
  function solvePageRankSparse(numNodes, edgePairs, c, tol) {
    const damping = c !== undefined ? c : 0.85;
    const stopTol = tol !== undefined ? tol : 1e-8;

    const seen = new Set();
    const cleanEdges = [];
    for (let i = 0; i < edgePairs.length; i++) {
      const s = edgePairs[i][0];
      const d = edgePairs[i][1];
      if (s === d) continue;
      const key = s + "->" + d;
      if (!seen.has(key)) {
        seen.add(key);
        cleanEdges.push([s, d]);
      }
    }

    const outDeg = new Int32Array(numNodes);
    const inDeg = new Int32Array(numNodes);
    for (let i = 0; i < cleanEdges.length; i++) {
      outDeg[cleanEdges[i][0]]++;
      inDeg[cleanEdges[i][1]]++;
    }

    let x = new Float64Array(numNodes);
    const initVal = 1.0 / numNodes;
    for (let i = 0; i < numNodes; i++) x[i] = initVal;

    const history = [Float64Array.from(x)];
    let rounds = 0;
    for (let k = 1; k <= 5000; k++) {
      const y = new Float64Array(numNodes);
      let danglingSum = 0.0;
      for (let i = 0; i < numNodes; i++) {
        if (outDeg[i] === 0) danglingSum += x[i];
      }
      const base = (damping * danglingSum) / numNodes + (1.0 - damping) / numNodes;
      for (let i = 0; i < numNodes; i++) y[i] = base;

      for (let e = 0; e < cleanEdges.length; e++) {
        const s = cleanEdges[e][0];
        const d = cleanEdges[e][1];
        y[d] += (damping * x[s]) / outDeg[s];
      }

      let diff = 0.0;
      for (let i = 0; i < numNodes; i++) diff += Math.abs(y[i] - x[i]);
      x = y;
      if (k <= 25) history.push(Float64Array.from(x));
      rounds = k;
      if (diff < stopTol) break;
    }

    const ranks = new Int32Array(numNodes);
    for (let i = 0; i < numNodes; i++) {
      let higher = 0;
      for (let j = 0; j < numNodes; j++) {
        if (x[j] > x[i] + 1e-15) higher++;
      }
      ranks[i] = higher + 1;
    }

    return { scores: x, rounds, outDeg, inDeg, ranks, edgeCount: cleanEdges.length, history };
  }

  /* ------------------------------------------------------------------------
     1. Multi-Stage Navigation, Theme Switcher & Glossary Drawer
     ------------------------------------------------------------------------ */
  let currentStage = 0;

  function goToStage(idx) {
    const next = Math.max(0, Math.min(6, Number(idx)));
    currentStage = next;

    document.querySelectorAll(".stage-panel").forEach((sec, i) => {
      sec.classList.toggle("active", i === next);
    });
    document.querySelectorAll(".nav-pill").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.getAttribute("data-stage")) === next);
    });

    const badge = document.getElementById("stageProgressBadge");
    if (badge) badge.textContent = STAGE_NAMES[next];

    const prevBtn = document.getElementById("prevStageBtn");
    const nextBtn = document.getElementById("nextStageBtn");
    if (prevBtn) prevBtn.disabled = next === 0;
    if (nextBtn) {
      if (next === 0) {
        nextBtn.disabled = false;
        nextBtn.textContent = "Start Stage 1 →";
      } else if (next < 6) {
        nextBtn.disabled = false;
        nextBtn.textContent = `Next: Stage ${next + 1} →`;
      } else {
        nextBtn.disabled = true;
        nextBtn.textContent = "Completed";
      }
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
    window.dispatchEvent(new Event("resize"));
  }

  function initShell() {
    document.querySelectorAll(".nav-pill").forEach((btn) => {
      btn.addEventListener("click", () => goToStage(btn.getAttribute("data-stage")));
    });

    const homeBtn = document.getElementById("brandHomeBtn");
    if (homeBtn) {
      homeBtn.addEventListener("click", () => goToStage(0));
      homeBtn.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); goToStage(0); }
      });
    }

    const startBtn = document.getElementById("heroStartBtn");
    if (startBtn) startBtn.addEventListener("click", () => goToStage(1));
    const labBtn = document.getElementById("heroLabBtn");
    if (labBtn) labBtn.addEventListener("click", () => goToStage(4));

    document.getElementById("prevStageBtn").addEventListener("click", () => goToStage(currentStage - 1));
    document.getElementById("nextStageBtn").addEventListener("click", () => goToStage(currentStage + 1));

    /* Theme Toggle */
    const themeBtn = document.getElementById("themeToggleBtn");
    const themeLbl = document.getElementById("themeToggleLabel");
    themeBtn.addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme") || "light";
      const next = cur === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      themeLbl.textContent = next === "dark" ? "Light Theme" : "Dark Theme";
      window.dispatchEvent(new Event("themechange"));
    });

    /* Hero 3D vs Editorial Art Toggle */
    const v3dBtn = document.getElementById("heroView3dBtn");
    const vArtBtn = document.getElementById("heroViewArtBtn");
    const w3d = document.getElementById("hero3dWrap");
    const wArt = document.getElementById("heroArtWrap");
    const c3d = document.getElementById("hero3dControls");

    v3dBtn.addEventListener("click", () => {
      v3dBtn.classList.add("active");
      vArtBtn.classList.remove("active");
      w3d.classList.remove("hidden");
      c3d.classList.remove("hidden");
      wArt.classList.add("hidden");
      window.dispatchEvent(new Event("resize"));
    });
    vArtBtn.addEventListener("click", () => {
      vArtBtn.classList.add("active");
      v3dBtn.classList.remove("active");
      wArt.classList.remove("hidden");
      w3d.classList.add("hidden");
      c3d.classList.add("hidden");
    });

    /* Glossary Drawer */
    const overlay = document.getElementById("glossaryOverlay");
    const gList = document.getElementById("glossaryList");
    gList.innerHTML = GLOSSARY_TERMS.map(
      (g) =>
        `<div class="glossary-item"><div style="font-weight:650;margin-bottom:3px;" class="mono text-primary">${g.term}</div><div class="text-muted">${g.def}</div></div>`
    ).join("");

    document.getElementById("openGlossaryBtn").addEventListener("click", () => overlay.classList.add("open"));
    document.getElementById("closeGlossaryBtn").addEventListener("click", () => overlay.classList.remove("open"));
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) overlay.classList.remove("open");
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") overlay.classList.remove("open");
    });
  }

  /* ------------------------------------------------------------------------
     2. Stage 0: Roadmap Cards & Headline Summary Bars
     ------------------------------------------------------------------------ */
  function initHeroOverview() {
    const grid = document.getElementById("heroRoadmapGrid");
    if (grid) {
      grid.innerHTML = ROADMAP_STAGES.map(
        (s) => `
        <button type="button" class="roadmap-card" data-jump="${s.stage}">
          <div style="width:100%;">
            <div class="roadmap-top">
              <span class="roadmap-num">${s.num}</span>
              <span class="roadmap-stat">${s.stat}</span>
            </div>
            <h3 class="roadmap-title">${s.title}</h3>
            <p class="roadmap-desc">${s.desc}</p>
          </div>
          <div style="padding-top:4px;">${s.svg}</div>
        </button>`
      ).join("");

      grid.querySelectorAll(".roadmap-card").forEach((card) => {
        card.addEventListener("click", () => goToStage(card.getAttribute("data-jump")));
      });
    }

    const sumSvg = document.getElementById("heroSummarySvg");
    if (sumSvg) {
      const items = [
        { label: "Social #1: Food blogger (326 fol)", val: 6.80, max: 10, col: "var(--chart-1)" },
        { label: "Social #2: Coffee specialist (12 fol!)", val: 6.11, max: 10, col: "var(--chart-2)" },
        { label: "Social #8: Tech reviewer (228 fol)", val: 3.54, max: 10, col: "var(--chart-3)" },
        { label: "Shop #1: USB-C cable 1m (10 links)", val: 9.44, max: 10, col: "var(--chart-1)" },
        { label: "Shop #8: Power bank 20k (4 links)", val: 4.67, max: 10, col: "var(--chart-4)" }
      ];
      sumSvg.innerHTML = items
        .map((it, idx) => {
          const y = 14 + idx * 36;
          const bw = (it.val / it.max) * 185;
          return `
            <text x="206" y="${y + 13}" text-anchor="end" fill="var(--text)" font-weight="${idx === 1 ? "700" : "500"}">${it.label}</text>
            <rect x="216" y="${y}" width="185" height="16" rx="3" fill="var(--surface-subtle)" stroke="var(--border-subtle)"/>
            <rect x="216" y="${y}" width="${bw.toFixed(1)}" height="16" rx="3" fill="${it.col}"/>
            <text x="409" y="${y + 13}" fill="var(--text)" font-weight="700" class="mono">${it.val.toFixed(2)}%</text>`;
        })
        .join("");
    }
  }

  /* ------------------------------------------------------------------------
     3. Stage 1: Pipeline Funnel, 5-Node Toy Matrix & Eigenvalue Disk
     ------------------------------------------------------------------------ */
  function initStage1() {
    const detailBox = document.getElementById("pipelineDetailBox");
    const pipeNodes = document.querySelectorAll(".pipe-node");

    function setPipeStep(key) {
      const info = PIPELINE_STEPS[key];
      if (!info || !detailBox) return;
      detailBox.innerHTML = `<strong>${info.title}:</strong> <span class="text-muted">${info.text}</span>`;
      pipeNodes.forEach((g) => {
        const active = g.getAttribute("data-step") === key;
        const rect = g.querySelector("rect");
        rect.setAttribute("stroke", active ? "var(--primary)" : "var(--border)");
        rect.setAttribute("stroke-width", active ? "2.4" : "1.5");
      });
    }
    pipeNodes.forEach((g) => {
      g.addEventListener("click", () => setPipeStep(g.getAttribute("data-step")));
    });
    setPipeStep("index");

    /* 5-Node Toy Sandbox */
    const graphWrap = document.getElementById("toyGraphWrap");
    const matWrap = document.getElementById("toyMatrixWrap");
    const cSlider = document.getElementById("toyCSlider");
    const kSlider = document.getElementById("toyKSlider");
    const cVal = document.getElementById("toyCVal");
    const kVal = document.getElementById("toyKVal");
    const deadBtn = document.getElementById("toyDeadBtn");
    const resetBtn = document.getElementById("toyResetBtn");

    const nodes = [
      { id: 0, code: "N0", x: 90, y: 58 },
      { id: 1, code: "N1", x: 250, y: 48 },
      { id: 2, code: "N2", x: 380, y: 120 },
      { id: 3, code: "N3", x: 250, y: 196 },
      { id: 4, code: "N4", x: 90, y: 186 }
    ];
    const candidateEdges = [[0, 1], [0, 4], [1, 2], [2, 0], [2, 1], [3, 0], [3, 1], [3, 4], [4, 1]];
    let mask = [true, true, true, true, true, true, true, false, true];

    function renderToy() {
      const c = parseFloat(cSlider.value);
      const k = parseInt(kSlider.value, 10);
      cVal.textContent = c.toFixed(2);
      kVal.textContent = k === 20 ? "k = 20 (Conv)" : `k = ${k}`;

      const active = [];
      candidateEdges.forEach((p, idx) => { if (mask[idx]) active.push(p); });
      const res = solvePageRankSparse(5, active, c, 1e-10);
      const vec = k < res.history.length ? res.history[k] : res.scores;

      let svg =
        `<svg viewBox="0 0 600 242" role="img" aria-label="Interactive 5-node vote network">` +
        `<defs>` +
        `<marker id="arr-on" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="var(--chart-1)"/></marker>` +
        `<marker id="arr-off" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="var(--border)"/></marker>` +
        `</defs>`;

      candidateEdges.forEach((pair, idx) => {
        const s = nodes[pair[0]], d = nodes[pair[1]], on = mask[idx];
        const dx = d.x - s.x, dy = d.y - s.y, len = Math.hypot(dx, dy);
        const nx = -dy / len, ny = dx / len;
        const mx = (s.x + d.x) / 2 + nx * 15, my = (s.y + d.y) / 2 + ny * 15;
        const pad = 25;
        const sx = s.x + (dx / len) * pad, sy = s.y + (dy / len) * pad;
        const tx = d.x - (dx / len) * (pad + 4), ty = d.y - (dy / len) * (pad + 4);

        svg += `<g class="toy-edge" data-idx="${idx}" style="cursor:pointer;">
          <path d="M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}" fill="none" stroke="transparent" stroke-width="14"/>
          <path d="M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}" fill="none" stroke="${on ? "var(--chart-1)" : "var(--border)"}" stroke-width="${on ? "2.1" : "1.3"}" ${on ? "" : 'stroke-dasharray="4 3"'} marker-end="${on ? "url(#arr-on)" : "url(#arr-off)"}"/>
        </g>`;
      });

      nodes.forEach((nd, i) => {
        const pct = vec[i] * 100;
        const dead = res.outDeg[i] === 0;
        svg += `<g>
          <circle cx="${nd.x}" cy="${nd.y}" r="23" fill="var(--surface)" stroke="${dead ? "var(--warning)" : "var(--primary)"}" stroke-width="2"/>
          <text x="${nd.x}" y="${nd.y - 3}" text-anchor="middle" fill="var(--text)" font-weight="700" class="mono">${nd.code}</text>
          <text x="${nd.x}" y="${nd.y + 12}" text-anchor="middle" fill="var(--primary)" class="mono">${pct.toFixed(1)}%</text>
          ${dead ? `<text x="${nd.x}" y="${nd.y + 36}" text-anchor="middle" fill="var(--warning)" font-weight="700" class="mono">DEAD END (1/5)</text>` : ""}
        </g>`;
      });

      /* Right side mini bars */
      svg += `<text x="435" y="28" fill="var(--text-muted)" font-weight="700" class="mono">SHARE R(u)</text>`;
      nodes.forEach((nd, i) => {
        const pct = vec[i] * 100;
        const y = 44 + i * 36;
        const bw = Math.max(2, pct * 1.9);
        svg += `<text x="435" y="${y + 12}" fill="var(--text)" class="mono">${nd.code}</text>
          <rect x="462" y="${y}" width="${bw.toFixed(1)}" height="14" rx="2" fill="var(--chart-1)"/>
          <text x="${(468 + bw).toFixed(1)}" y="${y + 12}" fill="var(--text-muted)" class="mono">${pct.toFixed(1)}%</text>`;
      });
      svg += `</svg>`;
      graphWrap.innerHTML = svg;

      graphWrap.querySelectorAll(".toy-edge").forEach((el) => {
        el.addEventListener("click", () => {
          const idx = Number(el.getAttribute("data-idx"));
          mask[idx] = !mask[idx];
          renderToy();
        });
      });

      /* Matrix S Table */
      const adj = Array.from({ length: 5 }, () => Array(5).fill(0));
      active.forEach(([s, d]) => { adj[d][s] = 1 / res.outDeg[s]; });

      let html = `<table class="matrix-table"><thead><tr><th>To \\ From</th>`;
      nodes.forEach((n, j) => { html += `<th>${n.code}${res.outDeg[j] === 0 ? "*" : ""}</th>`; });
      html += `<th>R(u)</th></tr></thead><tbody>`;
      for (let u = 0; u < 5; u++) {
        html += `<tr><th>${nodes[u].code}</th>`;
        for (let v = 0; v < 5; v++) {
          const dead = res.outDeg[v] === 0;
          const val = dead ? 0.2 : adj[u][v];
          const cls = dead ? "cell-dangling" : val > 0 ? "cell-pos" : "";
          html += `<td class="${cls}">${val.toFixed(2)}</td>`;
        }
        html += `<td style="font-weight:700;">${(vec[u] * 100).toFixed(2)}%</td></tr>`;
      }
      html += `<tr><th>Col Sum</th><td>1.00</td><td>1.00</td><td>1.00</td><td>1.00</td><td>1.00</td><td><strong>100.00%</strong></td></tr></tbody></table>`;
      matWrap.innerHTML = html;
    }

    cSlider.addEventListener("input", renderToy);
    kSlider.addEventListener("input", renderToy);
    deadBtn.addEventListener("click", () => {
      mask[8] = !mask[8];
      deadBtn.textContent = mask[8] ? "Test Dead-End Node" : "Restore N4 Link";
      renderToy();
    });
    resetBtn.addEventListener("click", () => {
      mask = [true, true, true, true, true, true, true, false, true];
      cSlider.value = "0.85";
      kSlider.value = "20";
      deadBtn.textContent = "Test Dead-End Node";
      renderToy();
    });
    renderToy();

    /* Spectral Disk SVG */
    const diskWrap = document.getElementById("spectralDiskWrap");
    if (diskWrap) {
      const cx = 190, cy = 152, R = 112;
      let svg = `<svg viewBox="0 0 420 304" role="img" aria-label="Eigenvalues of the 40-product Google matrix">
        <circle cx="${cx}" cy="${cy}" r="${R}" fill="var(--surface-subtle)" stroke="var(--border)" stroke-width="1.5"/>
        <circle cx="${cx}" cy="${cy}" r="${(R * 0.85).toFixed(1)}" fill="var(--surface)" stroke="var(--chart-1)" stroke-width="1.4" stroke-dasharray="4 3"/>
        <line x1="${cx - R - 14}" y1="${cy}" x2="${cx + R + 18}" y2="${cy}" stroke="var(--border)"/>
        <line x1="${cx}" y1="${cy - R - 14}" x2="${cx}" y2="${cy + R + 14}" stroke="var(--border)"/>
        <text x="${cx + 6}" y="${cy - R - 4}" fill="var(--text-muted)" class="mono">+Im</text>
        <text x="${cx + R + 6}" y="${cy + 14}" fill="var(--text)" class="mono">+1.0</text>
        <text x="${cx - 56}" y="${cy - R * 0.85 + 15}" fill="var(--chart-1)" class="mono">|λ| ≤ 0.85</text>
        <text x="312" y="46" fill="var(--chart-4)" font-weight="700" class="mono">Spectral Gap</text>
        <text x="312" y="62" fill="var(--text-muted)" class="mono">1 − c = 0.15</text>
        <line x1="308" y1="52" x2="${(cx + R * 0.92).toFixed(1)}" y2="${cy - 24}" stroke="var(--chart-4)" stroke-width="1.2"/>`;

      DATA.shop.eigenvalues.forEach((pt, idx) => {
        const px = cx + pt.re * R;
        const py = cy - pt.im * R;
        const col = idx === 0 ? "var(--chart-2)" : idx === 1 ? "var(--chart-4)" : "var(--chart-1)";
        const rad = idx === 0 ? 5.6 : idx === 1 ? 4.6 : 3.2;
        svg += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${rad}" fill="${col}" stroke="var(--surface)" stroke-width="0.9"/>`;
      });
      svg += `<text x="${cx + R - 4}" y="${cy - 10}" text-anchor="end" fill="var(--chart-2)" font-weight="700" class="mono">λ₁ = 1.00</text></svg>`;
      diskWrap.innerHTML = svg;
    }
  }

  /* ------------------------------------------------------------------------
     4. Stage 2: Influencers Slopegraph, Scrubber, Inspector & Breakdown
     ------------------------------------------------------------------------ */
  function initStage2() {
    const top10 = DATA.influencer.top15.slice(0, 10);

    /* A. Slopegraph */
    const slopeWrap = document.getElementById("slopegraphWrap");
    if (slopeWrap) {
      const byFol = top10.slice().sort((a, b) => a.followerRank - b.followerRank);
      const yL = {}, yR = {};
      byFol.forEach((r, i) => { yL[r.account] = 42 + i * 28; });
      top10.forEach((r, i) => { yR[r.account] = 42 + i * 28; });

      let svg = `<svg viewBox="0 0 580 326" style="min-width:440px;" role="img" aria-label="Follower rank versus PageRank order">
        <text x="190" y="20" text-anchor="end" fill="var(--text-muted)" font-weight="700" class="mono">FOLLOWER RANK</text>
        <text x="376" y="20" text-anchor="start" fill="var(--primary)" font-weight="700" class="mono">PAGERANK ORDER</text>
        <line x1="200" y1="28" x2="200" y2="310" stroke="var(--border)"/>
        <line x1="366" y1="28" x2="366" y2="310" stroke="var(--border)"/>`;

      top10.forEach((r) => {
        const y1 = yL[r.account], y2 = yR[r.account];
        const col = r.isGem ? "var(--chart-2)" : r.rank > r.followerRank + 2 ? "var(--chart-4)" : "var(--chart-1)";
        const sw = r.isGem ? 2.6 : 1.5;
        svg += `<path d="M 200 ${y1} C 265 ${y1}, 300 ${y2}, 366 ${y2}" fill="none" stroke="${col}" stroke-width="${sw}" opacity="${r.isGem ? "0.95" : "0.55"}"/>
          <circle cx="200" cy="${y1}" r="3.5" fill="${col}"/>
          <circle cx="366" cy="${y2}" r="3.8" fill="${col}"/>
          <text x="192" y="${y1 + 4}" text-anchor="end" fill="${r.isGem ? "var(--chart-2)" : "var(--text-muted)"}" font-weight="${r.isGem ? "700" : "500"}">#${r.followerRank} ${r.persona} (${r.followers})</text>
          <text x="374" y="${y2 + 4}" text-anchor="start" fill="${r.isGem ? "var(--chart-2)" : "var(--text)"}" font-weight="${r.isGem ? "700" : "600"}">#${r.rank} ${r.persona} (${r.prPct.toFixed(2)}%)</text>`;
      });
      svg += `</svg>`;
      slopeWrap.innerHTML = svg;
    }

    /* B. Round-by-Round Scrubber */
    const roundSlider = document.getElementById("infRoundSlider");
    const roundLbl = document.getElementById("infRoundLabel");
    const resLbl = document.getElementById("infResidualLabel");
    const barsWrap = document.getElementById("infBarsWrap");

    function renderInfRound(k) {
      const hist = DATA.influencer.roundHistory;
      roundLbl.textContent = `Round ${k} / 28`;
      resLbl.textContent =
        k === 0 ? "Uniform start: 0.050%" : `L1 diff = ${hist.l1Diffs[k - 1].toExponential(2)}`;

      const items = top10
        .map((r) => ({ ...r, cur: hist.series[r.account][k] }))
        .sort((a, b) => b.cur - a.cur);

      barsWrap.innerHTML =
        `<svg viewBox="0 0 480 282" role="img" aria-label="Top 10 PageRank bars at round ${k}">` +
        items
          .map((it, idx) => {
            const y = 8 + idx * 27;
            const bw = Math.max(2, (it.cur / 7.2) * 235);
            const col = it.isGem ? "var(--chart-2)" : "var(--chart-1)";
            return `<text x="172" y="${y + 13}" text-anchor="end" fill="var(--text)" font-weight="${it.isGem ? "700" : "500"}">${it.persona} (${it.followers})</text>
              <rect x="180" y="${y + 1}" width="${bw.toFixed(1)}" height="15" rx="2.5" fill="${col}"/>
              <text x="${(186 + bw).toFixed(1)}" y="${y + 13}" fill="var(--text)" font-weight="600" class="mono">${it.cur.toFixed(2)}%</text>`;
          })
          .join("") +
        `</svg>`;
    }

    roundSlider.addEventListener("input", () => renderInfRound(Number(roundSlider.value)));
    renderInfRound(28);

    let timer = null;
    document.getElementById("infReplayBtn").addEventListener("click", () => {
      if (timer) clearInterval(timer);
      let k = 0;
      roundSlider.value = "0";
      renderInfRound(0);
      timer = setInterval(() => {
        k++;
        roundSlider.value = String(k);
        renderInfRound(k);
        if (k >= 28) { clearInterval(timer); timer = null; }
      }, 130);
    });

    /* C. Clickable Top-10 Leaderboard & Creator Inspector */
    const tbody = document.getElementById("infLeaderboardBody");
    function selectCreator(accId) {
      const r = top10.find((x) => x.account === accId) || top10[1];
      tbody.querySelectorAll("tr").forEach((tr) => {
        tr.classList.toggle("selected", tr.getAttribute("data-acc") === r.account);
      });

      document.getElementById("creatorBadge").textContent =
        (r.isGem ? "NICHE SPECIALIST" : "MAJOR HUB") + ` · PR #${r.rank}`;
      document.getElementById("creatorTitle").textContent = `${r.persona} (${r.account})`;
      const shift = r.followerRank - r.rank;
      document.getElementById("creatorShiftTag").textContent =
        shift > 0 ? `+${shift} vs. followers` : shift < 0 ? `${shift} vs. followers` : "Same rank";

      document.getElementById("creatorKpiGrid").innerHTML = `
        <div class="cm-cell"><div class="cm-cell-label">PageRank</div><div class="cm-cell-val">${r.prPct.toFixed(2)}%</div></div>
        <div class="cm-cell"><div class="cm-cell-label">Followers</div><div class="cm-cell-val">${r.followers}</div></div>
        <div class="cm-cell"><div class="cm-cell-label">Follower Rank</div><div class="cm-cell-val">#${r.followerRank}</div></div>
        <div class="cm-cell"><div class="cm-cell-label">Follows |F_v|</div><div class="cm-cell-val">${r.outLinks}</div></div>`;

      document.getElementById("creatorGuidance").innerHTML =
        `<strong>Commercial Verdict:</strong> <span class="text-muted">${CREATOR_NOTES[r.account] || ""}</span>`;

      /* 2D Schematic fallback view */
      const svg2d = document.getElementById("creator2dSvg");
      if (svg2d) {
        const col = r.isGem ? "var(--chart-2)" : "var(--chart-1)";
        const rays = r.isGem ? 6 : 14;
        let paths = "";
        for (let i = 0; i < rays; i++) {
          const yy = 16 + (i / Math.max(1, rays - 1)) * 100;
          paths += `<path d="M 38 ${yy.toFixed(1)} C 115 ${yy.toFixed(1)}, 145 66, 222 66" fill="none" stroke="${col}" stroke-width="${r.isGem ? "2.4" : "1.1"}" opacity="${r.isGem ? "0.75" : "0.4"}"/>
            <circle cx="38" cy="${yy.toFixed(1)}" r="${r.isGem ? "4.5" : "2.5"}" fill="${col}"/>`;
        }
        svg2d.innerHTML = `${paths}
          <circle cx="236" cy="66" r="${14 + r.prPct * 1.5}" fill="var(--surface)" stroke="${col}" stroke-width="2.5"/>
          <text x="236" y="70" text-anchor="middle" fill="var(--text)" font-weight="700" class="mono">${r.prPct.toFixed(2)}%</text>`;
      }

      if (window.PR3D) window.PR3D.setCreator(r);
    }

    tbody.innerHTML = top10
      .map(
        (r) => `<tr class="clickable" data-acc="${r.account}">
          <td class="num"><strong>#${r.rank}</strong></td>
          <td><strong>${r.persona}</strong> <span class="mono text-muted">(${r.account})</span>${r.isGem ? ` <span class="ste-tag" style="color:var(--chart-2);">Gem</span>` : ""}</td>
          <td class="num"><strong>${r.prPct.toFixed(2)}%</strong></td>
          <td class="num">${r.followers}</td>
          <td class="num">#${r.followerRank}</td>
        </tr>`
      )
      .join("");

    tbody.querySelectorAll("tr").forEach((tr) => {
      tr.addEventListener("click", () => selectCreator(tr.getAttribute("data-acc")));
    });

    const c3Btn = document.getElementById("creatorView3dBtn");
    const c2Btn = document.getElementById("creatorView2dBtn");
    c3Btn.addEventListener("click", () => {
      c3Btn.classList.add("active"); c2Btn.classList.remove("active");
      document.getElementById("creator3dWrap").classList.remove("hidden");
      document.getElementById("creator2dWrap").classList.add("hidden");
      window.dispatchEvent(new Event("resize"));
    });
    c2Btn.addEventListener("click", () => {
      c2Btn.classList.add("active"); c3Btn.classList.remove("active");
      document.getElementById("creator2dWrap").classList.remove("hidden");
      document.getElementById("creator3dWrap").classList.add("hidden");
    });

    selectCreator("a608");

    /* D. Worked Breakdown Waterfall & Table */
    const wfWrap = document.getElementById("breakdownWaterfallWrap");
    const bdTblWrap = document.getElementById("breakdownTableWrap");

    function renderBreakdown(key) {
      document.querySelectorAll(".bd-btn").forEach((b) => {
        b.classList.toggle("active", b.getAttribute("data-bd") === key);
      });

      if (key === "a608") {
        const bd = DATA.influencer.breakdownA608;
        const bars = bd.rows.slice(0, 7).concat([
          { source: "5 smaller followers + jump", votePassedPct: 0.312 + bd.jumpPct }
        ]);
        wfWrap.innerHTML =
          `<svg viewBox="0 0 460 250" role="img" aria-label="Vote contributions into Coffee specialist a608">` +
          bars
            .map((r, i) => {
              const y = 12 + i * 29;
              const bw = Math.max(3, (r.votePassedPct / 3.1) * 205);
              return `<text x="195" y="${y + 13}" text-anchor="end" fill="var(--text)" font-weight="${i === 0 ? "700" : "500"}">${r.source}</text>
                <rect x="204" y="${y + 1}" width="${bw.toFixed(1)}" height="15" rx="2.5" fill="${i === 0 ? "var(--chart-2)" : "var(--chart-1)"}"/>
                <text x="${(210 + bw).toFixed(1)}" y="${y + 13}" fill="var(--text)" font-weight="600" class="mono">+${r.votePassedPct.toFixed(3)}%</text>`;
            })
            .join("") +
          `</svg>`;

        let html = `<table class="data-table tabular"><thead><tr><th>Follower Source</th><th class="num">Its Score %</th><th class="num">|F_v|</th><th class="num">Vote Passed %</th></tr></thead><tbody>`;
        bd.rows.slice(0, 7).forEach((r) => {
          html += `<tr><td>${r.source}</td><td class="num">${r.sourceScorePct.toFixed(2)}%</td><td class="num">${r.outLinks}</td><td class="num"><strong>${r.votePassedPct.toFixed(3)}%</strong></td></tr>`;
        });
        html += `<tr><td>5 smaller followers + jump (0.0075%)</td><td class="num">&mdash;</td><td class="num">&mdash;</td><td class="num">0.320%</td></tr>
          <tr class="selected"><td><strong>Total (Matches Solver 6.109%)</strong></td><td class="num"></td><td class="num"><strong>12</strong></td><td class="num"><strong>6.109%</strong></td></tr></tbody></table>`;
        bdTblWrap.innerHTML = html;
      } else {
        const bd = DATA.influencer.breakdownA1;
        const bars = bd.topRows.concat([
          { source: "223 minor followers (med 0.0028%)", votePassedPct: bd.remainingVoteSumPct },
          { source: "Random jump (1−c)/N", votePassedPct: bd.jumpPct }
        ]);
        wfWrap.innerHTML =
          `<svg viewBox="0 0 460 230" role="img" aria-label="Vote contributions into Tech reviewer a1">` +
          bars
            .map((r, i) => {
              const y = 14 + i * 30;
              const bw = Math.max(3, (r.votePassedPct / 2.2) * 205);
              return `<text x="202" y="${y + 13}" text-anchor="end" fill="var(--text)">${r.source}</text>
                <rect x="210" y="${y + 1}" width="${bw.toFixed(1)}" height="15" rx="2.5" fill="${i === 5 ? "var(--chart-3)" : "var(--chart-1)"}"/>
                <text x="${(216 + bw).toFixed(1)}" y="${y + 13}" fill="var(--text)" font-weight="600" class="mono">+${r.votePassedPct.toFixed(3)}%</text>`;
            })
            .join("") +
          `</svg>`;

        let html = `<table class="data-table tabular"><thead><tr><th>Top 5 of 228 Followers</th><th class="num">Its Score %</th><th class="num">|F_v|</th><th class="num">Vote Passed %</th></tr></thead><tbody>`;
        bd.topRows.forEach((r) => {
          html += `<tr><td>${r.source}</td><td class="num">${r.sourceScorePct.toFixed(2)}%</td><td class="num">${r.outLinks}</td><td class="num">${r.votePassedPct.toFixed(3)}%</td></tr>`;
        });
        html += `<tr><td>+ 223 smaller followers (median 0.0028%)</td><td class="num">&mdash;</td><td class="num">&mdash;</td><td class="num">1.959%</td></tr>
          <tr><td>Random-jump share (1−c)/N</td><td class="num">&mdash;</td><td class="num">&mdash;</td><td class="num">0.0075%</td></tr>
          <tr class="selected"><td><strong>Total (Matches Solver 3.537%)</strong></td><td class="num"></td><td class="num"><strong>228</strong></td><td class="num"><strong>3.537%</strong></td></tr></tbody></table>`;
        bdTblWrap.innerHTML = html;
      }
    }

    document.querySelectorAll(".bd-btn").forEach((b) => {
      b.addEventListener("click", () => renderBreakdown(b.getAttribute("data-bd")));
    });
    renderBreakdown("a608");
  }

  /* ------------------------------------------------------------------------
     5. Stage 3: Online Shop Worked Derivation & Live Merchandising Simulator
     ------------------------------------------------------------------------ */
  function initStage3() {
    const pbWrap = document.getElementById("powerBankTableWrap");
    if (pbWrap) {
      const pb = DATA.shop.breakdownPowerBank;
      let html = `<table class="data-table tabular"><thead><tr><th>Source Product</th><th class="num">Its PR %</th><th class="num">Out-Links</th><th class="num">Vote Passed %</th></tr></thead><tbody>`;
      pb.rows.forEach((r) => {
        html += `<tr><td>${r.source}</td><td class="num">${r.sourceScorePct.toFixed(2)}%</td><td class="num">${r.outLinks}</td><td class="num"><strong>${r.votePassedPct.toFixed(3)}%</strong></td></tr>`;
      });
      html += `<tr><td>Random jump (1 − 0.85) / 40</td><td class="num">&mdash;</td><td class="num">&mdash;</td><td class="num">0.375%</td></tr>
        <tr class="selected"><td><strong>Power bank 20,000mAh (#8)</strong></td><td class="num"></td><td class="num"><strong>4</strong></td><td class="num"><strong>4.670%</strong></td></tr></tbody></table>`;
      pbWrap.innerHTML = html;
    }

    const baseNodes = DATA.shop.nodes.slice().sort((a, b) => a.idx - b.idx);
    const basePairs = DATA.shop.edges.map((e) => [e.srcIdx, e.dstIdx]);

    const scenSel = document.getElementById("shopScenarioSelect");
    const fromSel = document.getElementById("shopFromSelect");
    const toSel = document.getElementById("shopToSelect");
    const cSlider = document.getElementById("shopCSlider");
    const cVal = document.getElementById("shopCVal");
    const badge = document.getElementById("shopSimBadge");
    const countTag = document.getElementById("customLinkCountTag");
    const tblWrap = document.getElementById("shopSimTableWrap");

    baseNodes.forEach((n) => {
      const o1 = document.createElement("option");
      o1.value = String(n.idx);
      o1.textContent = `${n.product} (${n.category})`;
      fromSel.appendChild(o1);

      const o2 = document.createElement("option");
      o2.value = String(n.idx);
      o2.textContent = `${n.product} (${n.category})`;
      if (n.product === "Foldable phone") o2.selected = true;
      toSel.appendChild(o2);
    });

    let customLinks = [];
    const idxByName = (nm) => (baseNodes.find((x) => x.product === nm) || baseNodes[0]).idx;

    function runSim() {
      const c = parseFloat(cSlider.value);
      cVal.textContent = c.toFixed(2);
      const edges = basePairs.slice();
      const sc = scenSel.value;

      if (sc === "foldable-promo") {
        const t = idxByName("Foldable phone");
        baseNodes.forEach((n) => { if (n.category === "Charger" || n.category === "Cable") edges.push([n.idx, t]); });
      } else if (sc === "smartwatch-bundle") {
        const t = idxByName("Smartwatch");
        baseNodes.forEach((n) => { if (n.category === "Case" || n.category === "Headphones") edges.push([n.idx, t]); });
      } else if (sc === "laptop-dock") {
        const t = idxByName("USB-C hub");
        baseNodes.forEach((n) => { if (n.category === "Laptop" || n.category === "Cable") edges.push([n.idx, t]); });
      }
      customLinks.forEach((p) => edges.push(p));

      const res = solvePageRankSparse(baseNodes.length, edges, c, 1e-8);
      badge.textContent = `${res.edgeCount} links · ${res.rounds} rounds`;
      countTag.textContent = `${customLinks.length} custom link${customLinks.length === 1 ? "" : "s"}`;

      const rows = baseNodes
        .map((n) => ({
          product: n.product,
          category: n.category,
          baseRank: n.prRank,
          newRank: res.ranks[n.idx],
          newPct: res.scores[n.idx] * 100,
          inLinks: res.inDeg[n.idx]
        }))
        .sort((a, b) => b.newPct - a.newPct);

      const shown = rows.filter((r, i) => i < 10 || r.baseRank - r.newRank >= 4 || r.product === "Smartphone Pro 256GB");
      let html = `<table class="data-table tabular"><thead><tr>
        <th class="num">Live Rank</th><th>Product</th><th>Category</th>
        <th class="num">PageRank %</th><th class="num">In-Links</th>
        <th class="num">Base Rank</th><th class="num">&Delta; Shift</th></tr></thead><tbody>`;

      shown.forEach((r) => {
        const d = r.baseRank - r.newRank;
        const dTxt =
          d > 0 ? `<span class="text-success" style="font-weight:700;">+${d}</span>` :
          d < 0 ? `<span class="text-error">${d}</span>` : `<span class="text-muted">0</span>`;
        html += `<tr class="${d >= 4 ? "selected" : ""}">
          <td class="num"><strong>#${r.newRank}</strong></td>
          <td><strong>${r.product}</strong></td>
          <td>${r.category}</td>
          <td class="num"><strong>${r.newPct.toFixed(2)}%</strong></td>
          <td class="num">${r.inLinks}</td>
          <td class="num">#${r.baseRank}</td>
          <td class="num">${dTxt}</td></tr>`;
      });
      html += `</tbody></table>`;
      tblWrap.innerHTML = html;
    }

    scenSel.addEventListener("change", runSim);
    cSlider.addEventListener("input", runSim);
    document.getElementById("addCustomLinkBtn").addEventListener("click", () => {
      const f = Number(fromSel.value), t = Number(toSel.value);
      if (f !== t) { customLinks.push([f, t]); runSim(); }
    });
    document.getElementById("resetShopSimBtn").addEventListener("click", () => {
      customLinks = [];
      scenSel.value = "baseline";
      cSlider.value = "0.85";
      runSim();
    });
    runSim();
  }

  /* ------------------------------------------------------------------------
     6. Stage 4: Damping Sweep & Adversarial Gaming Lab
     ------------------------------------------------------------------------ */
  function initStage4() {
    const exp2Svg = document.getElementById("exp2SvgWrap");
    const exp2Tbl = document.getElementById("exp2TableWrap");

    function renderExp2(net) {
      document.querySelectorAll(".exp2-btn").forEach((b) => {
        b.classList.toggle("active", b.getAttribute("data-exp2") === net);
      });
      const soc = DATA.experiments.dampingSocial;
      const shp = DATA.experiments.dampingShop;
      const rows = net === "social" ? soc : shp;

      const x0 = 52, x1 = 438, yTop = 22, yBot = 190;
      const lMin = Math.log10(16), lMax = Math.log10(2200);
      const mx = (c) => x0 + ((c - 0.70) / 0.29) * (x1 - x0);
      const my = (v) => yBot - ((Math.log10(v) - lMin) / (lMax - lMin)) * (yBot - yTop);
      const poly = (arr, k) => arr.map((r) => `${mx(r.c).toFixed(1)},${my(r[k]).toFixed(1)}`).join(" ");

      let svg = `<svg viewBox="0 0 460 220" role="img" aria-label="Log-scale convergence rounds across damping factor c">
        <line x1="${x0}" y1="${yBot}" x2="${x1}" y2="${yBot}" stroke="var(--border)"/>
        <line x1="${x0}" y1="${yTop}" x2="${x0}" y2="${yBot}" stroke="var(--border)"/>`;
      [20, 50, 100, 300, 1833].forEach((tk) => {
        const y = my(tk);
        svg += `<line x1="${x0}" y1="${y.toFixed(1)}" x2="${x1}" y2="${y.toFixed(1)}" stroke="var(--border-subtle)"/>
          <text x="${x0 - 6}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="var(--text-muted)" class="mono">${tk}</text>`;
      });
      soc.forEach((r) => {
        svg += `<text x="${mx(r.c).toFixed(1)}" y="${yBot + 16}" text-anchor="middle" fill="var(--text-muted)" class="mono">${r.c.toFixed(2)}</text>`;
      });

      svg += `<polyline fill="none" stroke="var(--chart-3)" stroke-width="2" points="${poly(soc, "worstCase")}"/>
        <polyline fill="none" stroke="var(--chart-1)" stroke-width="2.4" points="${poly(soc, "rounds")}"/>
        <polyline fill="none" stroke="var(--chart-4)" stroke-width="2.2" stroke-dasharray="4 3" points="${poly(shp, "rounds")}"/>
        <text x="64" y="38" fill="var(--chart-3)" class="mono">● Theory worst-case ⌈log(10⁻⁸)/log(c)⌉</text>
        <text x="64" y="54" fill="var(--chart-1)" font-weight="700" class="mono">● Social media (22–36 rounds)</text>
        <text x="64" y="70" fill="var(--chart-4)" font-weight="700" class="mono">● Online shop (21–35 rounds)</text></svg>`;
      exp2Svg.innerHTML = svg;

      exp2Tbl.innerHTML =
        `<table class="data-table tabular"><thead><tr><th class="num">c</th><th class="num">Rounds</th><th class="num">Worst-Case</th><th class="num">Kendall &tau;</th><th class="num">Top-10</th></tr></thead><tbody>` +
        rows
          .map(
            (r) => `<tr class="${r.c === 0.85 ? "selected" : ""}">
              <td class="num"><strong>${r.c.toFixed(2)}</strong></td>
              <td class="num">${r.rounds}</td>
              <td class="num">${r.worstCase}</td>
              <td class="num">${r.kendallTau.toFixed(3)}</td>
              <td class="num">${r.top10Overlap} / 10</td></tr>`
          )
          .join("") +
        `</tbody></table>`;
    }

    document.querySelectorAll(".exp2-btn").forEach((b) => {
      b.addEventListener("click", () => renderExp2(b.getAttribute("data-exp2")));
    });
    renderExp2("social");

    /* Experiment 3 Sliders & Charts */
    const farmSlider = document.getElementById("farmSlider");
    const trapSlider = document.getElementById("trapCSlider");
    const farmCurve = DATA.experiments.linkFarm.curve;
    const trapCurve = DATA.experiments.spiderTrap.curve;

    function interpFarm(k) {
      for (let i = 0; i < farmCurve.length - 1; i++) {
        if (k >= farmCurve[i].fakeFollowers && k <= farmCurve[i + 1].fakeFollowers) {
          const f = (k - farmCurve[i].fakeFollowers) / (farmCurve[i + 1].fakeFollowers - farmCurve[i].fakeFollowers);
          return Math.round(farmCurve[i].rankPosition + f * (farmCurve[i + 1].rankPosition - farmCurve[i].rankPosition));
        }
      }
      return 9;
    }

    function interpTrap(c) {
      for (let i = 0; i < trapCurve.length - 1; i++) {
        if (c >= trapCurve[i].c && c <= trapCurve[i + 1].c) {
          const f = (c - trapCurve[i].c) / (trapCurve[i + 1].c - trapCurve[i].c);
          return trapCurve[i].podSharePct + f * (trapCurve[i + 1].podSharePct - trapCurve[i].podSharePct);
        }
      }
      return 11.7;
    }

    function updateGamingLab() {
      const k = Number(farmSlider.value);
      const c = parseFloat(trapSlider.value);
      const botRank = interpFarm(k);
      const podPct = interpTrap(c);

      document.getElementById("farmReadout").textContent = `k = ${k} → #${botRank}`;
      document.getElementById("trapReadout").textContent = `c = ${c.toFixed(2)} → ${podPct.toFixed(1)}%`;

      document.getElementById("kpiBotRank").textContent = `#${botRank}`;
      document.getElementById("kpiPodShare").textContent = `${podPct.toFixed(1)}%`;
      document.getElementById("kpiMainShare").textContent = `${(100 - podPct).toFixed(1)}%`;
      document.getElementById("kpiJumpTax").textContent = `${Math.round((1 - c) * 100)}%`;

      const statusBox = document.getElementById("defenseStatusBox");
      if (c <= 0.88) {
        statusBox.innerHTML = `<span class="text-success">&#10003; Defense Active:</span> <span class="text-muted">Random jump (${Math.round((1 - c) * 100)}%) vents the engagement pod down to ${podPct.toFixed(1)}%.</span>`;
      } else {
        statusBox.innerHTML = `<span class="text-error">&#9888; High Hoarding Risk:</span> <span class="text-muted">At c = ${c.toFixed(2)}, the 5-node pod traps ${podPct.toFixed(1)}% of all rank.</span>`;
      }

      /* 3a Bar SVG */
      const fPts = farmCurve.filter((r) => r.inNotebookTable);
      document.getElementById("farmSvgWrap").innerHTML =
        `<svg viewBox="0 0 320 155" role="img" aria-label="Buying fake followers rank position">
          <text x="8" y="16" fill="var(--text)" font-weight="600">3a. Rank of a1100 (Lower = Better)</text>
          <line x1="16" y1="130" x2="308" y2="130" stroke="var(--border)"/>` +
        fPts
          .map((pt, i) => {
            const x = 24 + i * 47;
            const bh = Math.max(5, (pt.rankPosition / 1001) * 86);
            const y = 130 - bh;
            return `<rect x="${x}" y="${y.toFixed(1)}" width="30" height="${bh.toFixed(1)}" rx="2.5" fill="var(--chart-2)"/>
              <text x="${x + 15}" y="${(y - 4).toFixed(1)}" text-anchor="middle" fill="var(--text)" font-weight="700" class="mono">#${pt.rankPosition}</text>
              <text x="${x + 15}" y="146" text-anchor="middle" fill="var(--text-muted)" class="mono">${pt.fakeFollowers}</text>`;
          })
          .join("") +
        `</svg>`;

      /* 3b Bar SVG */
      const tPts = trapCurve.filter((r) => r.inNotebookTable);
      document.getElementById("trapSvgWrap").innerHTML =
        `<svg viewBox="0 0 320 155" role="img" aria-label="Engagement pod share across damping factor c">
          <text x="8" y="16" fill="var(--text)" font-weight="600">3b. Share Held by 5-Node Pod (%)</text>
          <line x1="16" y1="130" x2="308" y2="130" stroke="var(--border)"/>` +
        tPts
          .map((pt, i) => {
            const x = 30 + i * 68;
            const bh = Math.max(5, (pt.podSharePct / 80) * 88);
            const y = 130 - bh;
            return `<rect x="${x}" y="${y.toFixed(1)}" width="42" height="${bh.toFixed(1)}" rx="2.5" fill="${pt.c === 0.85 ? "var(--chart-1)" : "var(--chart-2)"}"/>
              <text x="${x + 21}" y="${(y - 4).toFixed(1)}" text-anchor="middle" fill="var(--text)" font-weight="700" class="mono">${pt.podSharePct.toFixed(1)}%</text>
              <text x="${x + 21}" y="146" text-anchor="middle" fill="var(--text-muted)" class="mono">${pt.c.toFixed(2)}</text>`;
          })
          .join("") +
        `</svg>`;

      if (window.PR3D) window.PR3D.setTrapState(c, podPct);
    }

    farmSlider.addEventListener("input", updateGamingLab);
    trapSlider.addEventListener("input", updateGamingLab);
    document.getElementById("snapDefaultCBtn").addEventListener("click", () => {
      trapSlider.value = "0.85"; updateGamingLab();
    });
    document.getElementById("snapHighCBtn").addEventListener("click", () => {
      trapSlider.value = "0.99"; updateGamingLab();
    });
    updateGamingLab();
  }

  /* ------------------------------------------------------------------------
     7. Stage 5: Speed Benchmark & Memory Calculator
     ------------------------------------------------------------------------ */
  function initStage5() {
    const rows = DATA.experiments.speedBenchmark;
    const svgWrap = document.getElementById("speedSvgWrap");
    if (svgWrap) {
      const x0 = 56, x1 = 520, yTop = 24, yBot = 205;
      const sx = (n) => x0 + ((n - 250) / 3750) * (x1 - x0);
      const sy = (ms) => yBot - (ms / 840) * (yBot - yTop);
      const pDense = rows.map((r) => `${sx(r.accounts).toFixed(1)},${sy(r.directSolveMs).toFixed(1)}`).join(" ");
      const pSparse = rows.map((r) => `${sx(r.accounts).toFixed(1)},${sy(r.powerIterMs).toFixed(1)}`).join(" ");

      let svg = `<svg viewBox="0 0 550 236" role="img" aria-label="Milliseconds to rank across network sizes">
        <line x1="${x0}" y1="${yBot}" x2="${x1}" y2="${yBot}" stroke="var(--border)"/>
        <line x1="${x0}" y1="${yTop}" x2="${x0}" y2="${yBot}" stroke="var(--border)"/>`;
      [0, 200, 400, 600, 800].forEach((ms) => {
        const y = sy(ms);
        svg += `<line x1="${x0}" y1="${y.toFixed(1)}" x2="${x1}" y2="${y.toFixed(1)}" stroke="var(--border-subtle)"/>
          <text x="${x0 - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="var(--text-muted)" class="mono">${ms}</text>`;
      });
      rows.forEach((r) => {
        svg += `<text x="${sx(r.accounts).toFixed(1)}" y="${yBot + 18}" text-anchor="middle" fill="var(--text-muted)" class="mono">${r.accounts}</text>`;
      });
      svg += `<polyline fill="none" stroke="var(--chart-3)" stroke-width="2.4" points="${pDense}"/>
        <polyline fill="none" stroke="var(--chart-1)" stroke-width="2.8" points="${pSparse}"/>`;
      rows.forEach((r) => {
        svg += `<circle cx="${sx(r.accounts).toFixed(1)}" cy="${sy(r.directSolveMs).toFixed(1)}" r="4" fill="var(--chart-3)"/>
          <circle cx="${sx(r.accounts).toFixed(1)}" cy="${sy(r.powerIterMs).toFixed(1)}" r="4" fill="var(--chart-1)"/>`;
      });
      svg += `<text x="72" y="42" fill="var(--chart-3)" font-weight="700" class="mono">● Solve all at once O(N³) — 797.8 ms</text>
        <text x="72" y="60" fill="var(--chart-1)" font-weight="700" class="mono">● Round by round O(k·|E|) — 0.93 ms (858×)</text></svg>`;
      svgWrap.innerHTML = svg;
    }

    document.getElementById("speedTableWrap").innerHTML =
      `<table class="data-table tabular"><thead><tr><th class="num">Nodes N</th><th class="num">Links |E|</th><th class="num">Sparse (ms)</th><th class="num">Dense (ms)</th><th class="num">Speed-Up</th></tr></thead><tbody>` +
      rows
        .map(
          (r, idx) => `<tr class="${idx === rows.length - 1 ? "selected" : ""}">
            <td class="num">${r.accounts.toLocaleString()}</td>
            <td class="num">${r.follows.toLocaleString()}</td>
            <td class="num"><strong>${r.powerIterMs.toFixed(2)}</strong></td>
            <td class="num">${r.directSolveMs.toFixed(1)}</td>
            <td class="num"><strong>${r.speedUp}&times;</strong></td></tr>`
        )
        .join("") +
      `</tbody></table>`;

    const sel = document.getElementById("scaleNSelect");
    const out = document.getElementById("scaleMemOutput");
    function updateMem() {
      const N = Number(sel.value);
      const E = Math.round(N * 3.3);
      const denseB = N * N * 8;
      const sparseB = E * 12 + N * 8;
      const fmt = (b) =>
        b >= 1e12 ? (b / 1e12).toFixed(1) + " TB" :
        b >= 1e9 ? (b / 1e9).toFixed(1) + " GB" :
        b >= 1e6 ? (b / 1e6).toFixed(1) + " MB" : Math.round(b / 1e3) + " KB";
      out.innerHTML = `Dense <em>N&times;N</em> matrix requires <strong style="color:var(--text);">${fmt(denseB)}</strong> RAM; Sparse CSC requires <strong style="color:var(--primary);">${fmt(sparseB)}</strong> (${Math.round(denseB / sparseB).toLocaleString()}&times; smaller).`;
    }
    sel.addEventListener("change", updateMem);
    updateMem();
  }

  /* ------------------------------------------------------------------------
     8. Stage 6: 6-Question Self-Check Quiz
     ------------------------------------------------------------------------ */
  function initQuiz() {
    const wrap = document.getElementById("quizContainer");
    const badge = document.getElementById("quizScoreBadge");
    const answers = new Array(QUIZ_ITEMS.length).fill(null);

    function renderQuiz() {
      let correctCount = 0;
      answers.forEach((a, idx) => { if (a === QUIZ_ITEMS[idx].ans) correctCount++; });
      badge.textContent = `Score: ${correctCount} / ${QUIZ_ITEMS.length}`;

      wrap.innerHTML = QUIZ_ITEMS.map((item, qIdx) => {
        const chosen = answers[qIdx];
        const answered = chosen !== null;
        return `<div class="card-subtle stack-sm">
          <div style="font-weight:650;font-size:13.5px;">${item.q}</div>
          <div class="stack-sm">
            ${item.opts
              .map((opt, oIdx) => {
                let cls = "quiz-opt";
                if (answered) {
                  if (oIdx === item.ans) cls += " is-correct";
                  else if (oIdx === chosen) cls += " is-wrong";
                  else cls += " is-dim";
                }
                return `<button type="button" class="${cls}" data-q="${qIdx}" data-o="${oIdx}">${opt}</button>`;
              })
              .join("")}
          </div>
          ${answered ? `<div style="font-size:12.5px;" class="text-muted"><strong style="color:var(--text);">${chosen === item.ans ? "Correct:" : "Explanation:"}</strong> ${item.explain}</div>` : ""}
        </div>`;
      }).join("");

      wrap.querySelectorAll(".quiz-opt").forEach((btn) => {
        btn.addEventListener("click", () => {
          const q = Number(btn.getAttribute("data-q"));
          const o = Number(btn.getAttribute("data-o"));
          if (answers[q] === null) {
            answers[q] = o;
            renderQuiz();
          }
        });
      });
    }

    document.getElementById("resetQuizBtn").addEventListener("click", () => {
      answers.fill(null);
      renderQuiz();
    });
    renderQuiz();
  }

  window.addEventListener("DOMContentLoaded", () => {
    initShell();
    initHeroOverview();
    initStage1();
    initStage2();
    initStage3();
    initStage4();
    initStage5();
    initQuiz();
    if (window.PR3D) window.PR3D.initAll();
  });
})();
