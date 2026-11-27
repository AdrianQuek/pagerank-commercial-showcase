/* ==========================================================================
   app.js — Interactive Sparse Power-Iteration Engine, SVG Infographics,
   Worked Score Breakdowns, Merchandising Lab, and Validation Experiments
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.PAGERANK_DATA;
  if (!DATA) return;

  /* ------------------------------------------------------------------------
     Utility: Browser-Native Sparse Power Iteration (Bit-Exact with Notebook)
     ------------------------------------------------------------------------ */
  function solvePageRankSparse(numNodes, edgePairs, c, tol) {
    const damping = c !== undefined ? c : 0.85;
    const stopTol = tol !== undefined ? tol : 1e-8;

    const uniqueKey = new Set();
    const cleanEdges = [];
    for (let i = 0; i < edgePairs.length; i++) {
      const s = edgePairs[i][0];
      const d = edgePairs[i][1];
      if (s === d) continue;
      const key = s + "->" + d;
      if (!uniqueKey.has(key)) {
        uniqueKey.add(key);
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
    const maxIter = 5000;

    for (let k = 1; k <= maxIter; k++) {
      const y = new Float64Array(numNodes);
      let danglingSum = 0.0;
      for (let i = 0; i < numNodes; i++) {
        if (outDeg[i] === 0) danglingSum += x[i];
      }

      const baseShare = (damping * danglingSum) / numNodes + (1.0 - damping) / numNodes;
      for (let i = 0; i < numNodes; i++) y[i] = baseShare;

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

    return {
      scores: x,
      rounds: rounds,
      outDeg: outDeg,
      inDeg: inDeg,
      ranks: ranks,
      edgeCount: cleanEdges.length,
      history: history
    };
  }

  /* ------------------------------------------------------------------------
     1. Navigation Jump & Active Scroll Highlight
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const jumpSte = document.getElementById("btn-jump-ste100");
    if (jumpSte) {
      jumpSte.addEventListener("click", function () {
        const target = document.getElementById("ste100-audit");
        if (target) target.scrollIntoView({ behavior: "smooth" });
      });
    }

    const sections = ["overview", "pipeline", "influencers", "ecommerce", "lab-3d", "experiments"];
    const links = {};
    sections.forEach(function (id) {
      const link = document.querySelector('.nav-link[href="#' + id + '"]');
      if (link) links[id] = link;
    });

    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (ent) {
            if (ent.isIntersecting && links[ent.target.id]) {
              Object.values(links).forEach(function (l) { l.classList.remove("active"); });
              links[ent.target.id].classList.add("active");
            }
          });
        },
        { rootMargin: "-30% 0px -55% 0px" }
      );
      sections.forEach(function (id) {
        const el = document.getElementById(id);
        if (el) obs.observe(el);
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. Interactive 5-Node Toy Matrix & Graph Sandbox (Section 02)
     ------------------------------------------------------------------------ */
  function initToyPipelineSandbox() {
    const svgWrap = document.getElementById("toy-graph-svg-wrap");
    const matWrap = document.getElementById("toy-matrix-wrap");
    const cSlider = document.getElementById("toy-c-slider");
    const kSlider = document.getElementById("toy-k-slider");
    const cVal = document.getElementById("toy-c-val");
    const kVal = document.getElementById("toy-k-val");
    const deadBtn = document.getElementById("toy-make-deadend");
    const resetBtn = document.getElementById("toy-reset-btn");

    if (!svgWrap || !matWrap) return;

    const nodes = [
      { id: 0, code: "N0", name: "Hub A", x: 115, y: 72 },
      { id: 1, code: "N1", name: "Specialist B", x: 315, y: 58 },
      { id: 2, code: "N2", name: "Creator C", x: 465, y: 145 },
      { id: 3, code: "N3", name: "Follower D", x: 315, y: 235 },
      { id: 4, code: "N4", name: "Sink E", x: 115, y: 222 }
    ];

    const candidateEdges = [
      [0, 1], [0, 4],
      [1, 2],
      [2, 0], [2, 1],
      [3, 0], [3, 1], [3, 4],
      [4, 1]
    ];

    let activeMask = [true, true, true, true, true, true, true, false, true];

    function render() {
      const c = parseFloat(cSlider.value);
      const kStep = parseInt(kSlider.value, 10);
      cVal.textContent = c.toFixed(2);

      const activeEdges = [];
      candidateEdges.forEach(function (pair, idx) {
        if (activeMask[idx]) activeEdges.push(pair);
      });

      const res = solvePageRankSparse(5, activeEdges, c, 1e-10);
      const vec =
        kStep < res.history.length ? res.history[kStep] : res.scores;
      kVal.textContent = kStep >= 20 ? "k = 20 (Converged)" : "Round k = " + kStep;

      /* Render Interactive 5-Node SVG + Live Score Bars */
      let svg =
        '<svg viewBox="0 0 680 290" role="img" aria-label="Interactive 5-node directed network">' +
        "<defs>" +
        '<marker id="arrow-on" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">' +
        '<path d="M 0 1 L 10 5 L 0 9 z" fill="#0e7c7b"/></marker>' +
        '<marker id="arrow-off" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">' +
        '<path d="M 0 1 L 10 5 L 0 9 z" fill="#b4bec4"/></marker>' +
        "</defs>";

      /* Edges (clickable) */
      candidateEdges.forEach(function (pair, idx) {
        const s = nodes[pair[0]];
        const d = nodes[pair[1]];
        const on = activeMask[idx];
        const dx = d.x - s.x;
        const dy = d.y - s.y;
        const len = Math.hypot(dx, dy);
        const nx = -dy / len;
        const ny = dx / len;
        const curveOffset = 18;
        const mx = (s.x + d.x) / 2 + nx * curveOffset;
        const my = (s.y + d.y) / 2 + ny * curveOffset;

        const rPad = 29;
        const sx = s.x + (dx / len) * rPad;
        const sy = s.y + (dy / len) * rPad;
        const tx = d.x - (dx / len) * (rPad + 4);
        const ty = d.y - (dy / len) * (rPad + 4);

        const stroke = on ? "#0e7c7b" : "#cbd2d6";
        const width = on ? 2.6 : 1.4;
        const dash = on ? "" : 'stroke-dasharray="4 4"';
        const marker = on ? "url(#arrow-on)" : "url(#arrow-off)";

        svg +=
          '<g class="toy-edge-hit" data-eidx="' + idx + '" style="cursor:pointer">' +
          '<path d="M ' + sx.toFixed(1) + " " + sy.toFixed(1) +
          " Q " + mx.toFixed(1) + " " + my.toFixed(1) + " " + tx.toFixed(1) + " " + ty.toFixed(1) +
          '" fill="none" stroke="transparent" stroke-width="14"/>' +
          '<path d="M ' + sx.toFixed(1) + " " + sy.toFixed(1) +
          " Q " + mx.toFixed(1) + " " + my.toFixed(1) + " " + tx.toFixed(1) + " " + ty.toFixed(1) +
          '" fill="none" stroke="' + stroke + '" stroke-width="' + width + '" ' + dash +
          ' marker-end="' + marker + '"/>';

        if (on && res.outDeg[pair[0]] > 0) {
          const lx = 0.25 * sx + 0.5 * mx + 0.25 * tx;
          const ly = 0.25 * sy + 0.5 * my + 0.25 * ty;
          svg +=
            '<rect x="' + (lx - 15).toFixed(1) + '" y="' + (ly - 9).toFixed(1) +
            '" width="30" height="16" rx="3" fill="#fcfbf8" stroke="#d5d0c5"/>' +
            '<text x="' + lx.toFixed(1) + '" y="' + (ly + 3).toFixed(1) +
            '" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" fill="#121b21">1/' +
            res.outDeg[pair[0]] + "</text>";
        }
        svg += "</g>";
      });

      /* Nodes */
      nodes.forEach(function (nd, i) {
        const pct = vec[i] * 100;
        const isDangling = res.outDeg[i] === 0;
        const rad = 22 + Math.sqrt(pct) * 1.45;
        const fill = isDangling ? "#fdf2df" : "#fcfbf8";
        const ring = isDangling ? "#c8821e" : "#0e7c7b";
        svg +=
          "<g>" +
          '<circle cx="' + nd.x + '" cy="' + nd.y + '" r="' + rad.toFixed(1) +
          '" fill="' + fill + '" stroke="' + ring + '" stroke-width="2.5"/>' +
          '<text x="' + nd.x + '" y="' + (nd.y - 3) +
          '" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="700" font-size="12" fill="#121b21">' +
          nd.code + "</text>" +
          '<text x="' + nd.x + '" y="' + (nd.y + 13) +
          '" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11.5" fill="#095857">' +
          pct.toFixed(1) + "%</text>" +
          (isDangling
            ? '<text x="' + nd.x + '" y="' + (nd.y + rad + 14) +
              '" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700" fill="#a0620c">DEAD END (1/5)</text>'
            : "") +
          "</g>";
      });

      /* Right mini bar summary inside SVG */
      svg +=
        '<text x="518" y="32" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#5d6d78">LIVE SHARE</text>';
      nodes.forEach(function (nd, i) {
        const pct = vec[i] * 100;
        const y = 52 + i * 42;
        const bw = Math.max(3, pct * 1.55);
        svg +=
          '<text x="518" y="' + (y + 11) + '" font-family="JetBrains Mono, monospace" font-size="11.5" fill="#121b21">' +
          nd.code + "</text>" +
          '<rect x="544" y="' + y + '" width="' + bw.toFixed(1) + '" height="14" rx="2" fill="#0e7c7b"/>' +
          '<text x="' + (550 + bw).toFixed(1) + '" y="' + (y + 11) +
          '" font-family="JetBrains Mono, monospace" font-size="11" fill="#394852">' +
          pct.toFixed(1) + "%</text>";
      });

      svg += "</svg>";
      svgWrap.innerHTML = svg;

      svgWrap.querySelectorAll(".toy-edge-hit").forEach(function (el) {
        el.addEventListener("click", function () {
          const idx = parseInt(el.getAttribute("data-eidx"), 10);
          activeMask[idx] = !activeMask[idx];
          render();
        });
      });

      /* Render 5x5 Stochastic Matrix S */
      const adj = Array.from({ length: 5 }, function () { return Array(5).fill(0); });
      activeEdges.forEach(function (pair) {
        adj[pair[1]][pair[0]] = 1 / res.outDeg[pair[0]];
      });

      let html = '<table class="matrix-table" aria-label="5 by 5 column stochastic vote matrix"><thead><tr><th>To \\ From</th>';
      nodes.forEach(function (nd, j) {
        html += "<th>" + nd.code + (res.outDeg[j] === 0 ? " (Dead)" : "") + "</th>";
      });
      html += "<th>Score R(u)</th></tr></thead><tbody>";

      for (let u = 0; u < 5; u++) {
        html += "<tr><th>" + nodes[u].code + "</th>";
        for (let v = 0; v < 5; v++) {
          const isDangling = res.outDeg[v] === 0;
          const val = isDangling ? 0.2 : adj[u][v];
          const cls = isDangling
            ? "matrix-cell-dangling"
            : val > 0
            ? "matrix-cell-active"
            : "";
          html += '<td class="' + cls + '">' + val.toFixed(2) + "</td>";
        }
        html += '<td style="font-weight:700;color:#095857">' + (vec[u] * 100).toFixed(2) + "%</td></tr>";
      }

      html += '<tr><th>Col Sum</th>';
      for (let v = 0; v < 5; v++) {
        html += "<td>1.00</td>";
      }
      html += "<td><strong>100.00%</strong></td></tr></tbody></table>";
      matWrap.innerHTML = html;
    }

    cSlider.addEventListener("input", render);
    kSlider.addEventListener("input", render);
    deadBtn.addEventListener("click", function () {
      /* Turn off outgoing edge [4, 1] (index 8) so N4 becomes a dead end! */
      activeMask[8] = !activeMask[8];
      deadBtn.textContent = activeMask[8] ? "Test Dead-End Node" : "Restore N4 Out-Link";
      render();
    });
    resetBtn.addEventListener("click", function () {
      activeMask = [true, true, true, true, true, true, true, false, true];
      cSlider.value = "0.85";
      kSlider.value = "20";
      deadBtn.textContent = "Test Dead-End Node";
      render();
    });

    render();
  }

  /* ------------------------------------------------------------------------
     3. Perron-Frobenius Eigenvalue Complex Disk SVG (Section 02)
     ------------------------------------------------------------------------ */
  function renderSpectralDisk() {
    const wrap = document.getElementById("spectral-disk-wrap");
    if (!wrap) return;

    const eigs = DATA.shop.eigenvalues;
    const cx = 195;
    const cy = 168;
    const R = 120;

    let svg =
      '<svg viewBox="0 0 490 332" role="img" aria-label="Complex eigenvalue spectrum of the 40-product Google matrix">' +
      '<rect x="0" y="0" width="490" height="332" fill="none"/>' +
      /* Spectral Gap Shaded Annulus between |lambda|=0.85 and |lambda|=1.0 */
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="rgba(200, 130, 30, 0.09)" stroke="#121b21" stroke-width="1.4"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + (R * 0.85).toFixed(1) + '" fill="#fcfbf8" stroke="#0e7c7b" stroke-width="1.6" stroke-dasharray="5 4"/>' +
      /* Axes */
      '<line x1="' + (cx - R - 20) + '" y1="' + cy + '" x2="' + (cx + R + 28) + '" y2="' + cy + '" stroke="#c5c0b4" stroke-width="1"/>' +
      '<line x1="' + cx + '" y1="' + (cy - R - 18) + '" x2="' + cx + '" y2="' + (cy + R + 18) + '" stroke="#c5c0b4" stroke-width="1"/>' +
      /* Labels */
      '<text x="' + (cx + 6) + '" y="' + (cy - R - 6) + '" font-family="JetBrains Mono, monospace" font-size="11" fill="#5d6d78">+Im</text>' +
      '<text x="' + (cx + R + 8) + '" y="' + (cy + 15) + '" font-family="JetBrains Mono, monospace" font-size="11" fill="#121b21">+1.0</text>' +
      '<text x="' + (cx - 64) + '" y="' + (cy - R * 0.85 + 14) + '" font-family="JetBrains Mono, monospace" font-size="11" fill="#0e7c7b">|λ| ≤ c = 0.85</text>' +
      '<text x="336" y="54" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#9c6210">Spectral Gap</text>' +
      '<text x="336" y="70" font-family="JetBrains Mono, monospace" font-size="11" fill="#5d6d78">1 − c = 0.15</text>' +
      '<line x1="330" y1="58" x2="' + (cx + R * 0.92).toFixed(1) + '" y2="' + (cy - 28) + '" stroke="#c8821e" stroke-width="1.2"/>';

    eigs.forEach(function (pt, idx) {
      const px = cx + pt.re * R;
      const py = cy - pt.im * R;
      const isPerron = idx === 0;
      const isSecond = idx === 1;
      const col = isPerron ? "#c8553d" : isSecond ? "#c8821e" : "#0e7c7b";
      const rad = isPerron ? 6.2 : isSecond ? 5.2 : 3.6;
      svg +=
        '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="' + rad +
        '" fill="' + col + '" fill-opacity="' + (isPerron || isSecond ? "0.95" : "0.65") + '" stroke="#fcfbf8" stroke-width="1"/>';
    });

    svg +=
      '<text x="' + (cx + R - 4) + '" y="' + (cy - 12) + '" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#9e3d28">λ₁ = 1.00 (Stationary R)</text>' +
      "</svg>";

    wrap.innerHTML = svg;
  }

  /* ------------------------------------------------------------------------
     4. Influencer Slopegraph + Round-by-Round Convergence Scrubber (Sec 03)
     ------------------------------------------------------------------------ */
  function initInfluencerVisuals() {
    const slopeWrap = document.getElementById("slopegraph-svg-wrap");
    const barsWrap = document.getElementById("inf-bars-svg-wrap");
    const roundSlider = document.getElementById("inf-round-slider");
    const roundLabel = document.getElementById("inf-round-label");
    const residualEl = document.getElementById("inf-residual-readout");
    const replayBtn = document.getElementById("inf-animate-btn");

    const top10 = DATA.influencer.top15.slice(0, 10);

    /* A. Slopegraph comparing Follower Rank (left) vs PageRank Rank (right) */
    if (slopeWrap) {
      const folSorted = top10.slice().sort(function (a, b) { return a.followerRank - b.followerRank; });
      const leftY = {};
      folSorted.forEach(function (r, idx) { leftY[r.account] = 48 + idx * 31; });
      const rightY = {};
      top10.forEach(function (r, idx) { rightY[r.account] = 48 + idx * 31; });

      let svg =
        '<svg viewBox="0 0 670 365" role="img" aria-label="Slopegraph comparing rank by followers on the left with rank by PageRank on the right">' +
        '<text x="214" y="24" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="11.5" font-weight="700" fill="#5d6d78">FOLLOWER RANK</text>' +
        '<text x="436" y="24" text-anchor="start" font-family="JetBrains Mono, monospace" font-size="11.5" font-weight="700" fill="#095857">PAGERANK ORDER</text>' +
        '<line x1="224" y1="34" x2="224" y2="345" stroke="#d5d0c5" stroke-width="1.2"/>' +
        '<line x1="426" y1="34" x2="426" y2="345" stroke="#d5d0c5" stroke-width="1.2"/>';

      top10.forEach(function (r) {
        const y1 = leftY[r.account];
        const y2 = rightY[r.account];
        const isGem = r.isGem;
        const dropped = r.rank > r.followerRank + 2;
        const stroke = isGem ? "#c8821e" : dropped ? "#c8553d" : "#0e7c7b";
        const sw = isGem ? 3.0 : 1.7;
        const op = isGem ? 0.98 : 0.55;

        svg +=
          '<path d="M 224 ' + y1 + " C 296 " + y1 + ", 354 " + y2 + ", 426 " + y2 +
          '" fill="none" stroke="' + stroke + '" stroke-width="' + sw + '" opacity="' + op + '"/>' +
          '<circle cx="224" cy="' + y1 + '" r="4" fill="' + stroke + '"/>' +
          '<circle cx="426" cy="' + y2 + '" r="4.5" fill="' + stroke + '"/>' +
          '<text x="214" y="' + (y1 + 4) + '" text-anchor="end" font-family="Plus Jakarta Sans, sans-serif" font-size="12" fill="' +
          (isGem ? "#8c5709" : "#394852") + '" font-weight="' + (isGem ? "700" : "500") + '">#' +
          r.followerRank + " " + r.persona + " (" + r.followers + ")</text>" +
          '<text x="436" y="' + (y2 + 4) + '" text-anchor="start" font-family="Plus Jakarta Sans, sans-serif" font-size="12" fill="' +
          (isGem ? "#8c5709" : "#121b21") + '" font-weight="' + (isGem ? "700" : "600") + '">#' +
          r.rank + " " + r.persona + " (" + r.prPct.toFixed(2) + "%)</text>";
      });

      svg += "</svg>";
      slopeWrap.innerHTML = svg;
    }

    /* B. Round-by-Round Convergence Bars */
    function renderRoundBars(k) {
      if (!barsWrap) return;
      const hist = DATA.influencer.roundHistory;
      roundLabel.textContent = "Round " + k + " / 28";
      if (k === 0) {
        residualEl.textContent = "Initial uniform state: every account starts at 1 / 2,000 = 0.0500%";
      } else {
        const diff = hist.l1Diffs[k - 1];
        residualEl.textContent =
          "L1 Change ||x_" + k + " − x_" + (k - 1) + "||₁ = " + diff.toExponential(2) +
          (k === 28 ? " (< 1e-8 converged!)" : "");
      }

      const items = top10.map(function (r) {
        return {
          account: r.account,
          persona: r.persona,
          followers: r.followers,
          isGem: r.isGem,
          val: hist.series[r.account][k]
        };
      });
      items.sort(function (a, b) { return b.val - a.val; });

      const maxX = 7.2;
      let svg = '<svg viewBox="0 0 560 325" role="img" aria-label="Top 10 influencer PageRank bars at selected iteration round">';
      items.forEach(function (it, idx) {
        const y = 16 + idx * 30;
        const barW = Math.max(2, (it.val / maxX) * 290);
        const col = it.isGem ? "#c8821e" : "#0e7c7b";
        svg +=
          '<text x="192" y="' + (y + 15) + '" text-anchor="end" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="' +
          (it.isGem ? "700" : "500") + '" fill="#121b21">' +
          it.persona + " (" + it.followers + ")</text>" +
          '<rect x="202" y="' + (y + 2) + '" width="' + barW.toFixed(1) + '" height="18" rx="3" fill="' + col + '"/>' +
          '<text x="' + (208 + barW).toFixed(1) + '" y="' + (y + 15) +
          '" font-family="JetBrains Mono, monospace" font-size="11.5" font-weight="600" fill="#121b21">' +
          it.val.toFixed(2) + "%</text>";
      });
      svg += "</svg>";
      barsWrap.innerHTML = svg;
    }

    if (roundSlider) {
      roundSlider.addEventListener("input", function () {
        renderRoundBars(parseInt(roundSlider.value, 10));
      });
      renderRoundBars(28);
    }

    let animTimer = null;
    if (replayBtn) {
      replayBtn.addEventListener("click", function () {
        if (animTimer) clearInterval(animTimer);
        let cur = 0;
        roundSlider.value = "0";
        renderRoundBars(0);
        animTimer = setInterval(function () {
          cur++;
          roundSlider.value = String(cur);
          renderRoundBars(cur);
          if (cur >= 28) {
            clearInterval(animTimer);
            animTimer = null;
          }
        }, 140);
      });
    }

    /* C. Worked Score Breakdown Sankey & Table (a608 vs a1) */
    const sankeyWrap = document.getElementById("sankey-breakdown-wrap");
    const tableWrap = document.getElementById("table-breakdown-wrap");
    const btn608 = document.getElementById("btn-bd-a608");
    const btnA1 = document.getElementById("btn-bd-a1");

    function renderBreakdown(target) {
      btn608.classList.toggle("active", target === "a608");
      btnA1.classList.toggle("active", target === "a1");

      if (target === "a608") {
        const bd = DATA.influencer.breakdownA608;
        const topSources = bd.rows.slice(0, 7);
        const restVote = bd.rows.slice(7).reduce(function (acc, r) { return acc + r.votePassedPct; }, 0);
        const displayRows = topSources.concat([
          { source: "5 minor followers + random jump", sourceScorePct: null, outLinks: null, votePassedPct: restVote + bd.jumpPct }
        ]);

        let svg = '<svg viewBox="0 0 600 340" role="img" aria-label="Proportional vote flow diagram into Coffee specialist a608">';
        let curRightY = 58;
        const totalHeight = 220;

        svg +=
          '<rect x="415" y="58" width="26" height="' + totalHeight + '" rx="4" fill="#c8821e"/>' +
          '<text x="452" y="155" font-family="Newsreader, serif" font-size="16" font-weight="600" fill="#121b21">Coffee specialist</text>' +
          '<text x="452" y="176" font-family="JetBrains Mono, monospace" font-size="13" font-weight="700" fill="#8c5709">6.109% Total (#2)</text>' +
          '<text x="452" y="196" font-family="JetBrains Mono, monospace" font-size="11.5" fill="#5d6d78">12 followers (#84)</text>';

        displayRows.forEach(function (r, idx) {
          const h = Math.max(4, (r.votePassedPct / bd.totalPct) * totalHeight);
          const leftY = 24 + idx * 39;
          const midY1 = leftY + 11;
          const midY2 = curRightY + h / 2;
          const col = idx === 0 ? "#0e7c7b" : idx < 5 ? "#249c9a" : "#8fa3af";

          svg +=
            '<path d="M 235 ' + midY1.toFixed(1) + " C 325 " + midY1.toFixed(1) + ", 335 " + midY2.toFixed(1) +
            ", 415 " + midY2.toFixed(1) + '" fill="none" stroke="' + col + '" stroke-width="' + Math.max(2.5, h * 0.85).toFixed(1) + '" opacity="0.62"/>' +
            '<rect x="218" y="' + (leftY + 3) + '" width="17" height="16" rx="2" fill="' + col + '"/>' +
            '<text x="210" y="' + (leftY + 15) + '" text-anchor="end" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="' +
            (idx === 0 ? "700" : "500") + '" fill="#121b21">' + r.source + "</text>" +
            '<text x="244" y="' + (leftY + 15) + '" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#121b21">+' +
            r.votePassedPct.toFixed(3) + "%</text>";

          curRightY += h;
        });

        svg += "</svg>";
        sankeyWrap.innerHTML = svg;

        let tbl =
          '<table class="data-table"><thead><tr><th>Follower Source</th><th class="num">Its PR %</th><th class="num">Follows |F_v|</th><th class="num">Vote Passed %</th></tr></thead><tbody>';
        bd.rows.slice(0, 8).forEach(function (r, idx) {
          tbl +=
            '<tr class="' + (idx === 0 ? "row-highlight" : "") + '"><td>' + r.source + '</td><td class="num">' +
            r.sourceScorePct.toFixed(2) + '%</td><td class="num">' + r.outLinks + '</td><td class="num"><strong>' +
            r.votePassedPct.toFixed(3) + "%</strong></td></tr>";
        });
        tbl +=
          '<tr><td>4 smallest followers + random jump (0.0075%)</td><td class="num">&mdash;</td><td class="num">&mdash;</td><td class="num">0.179%</td></tr>' +
          '<tr class="row-highlight"><td><strong>Exact Converged Total</strong></td><td class="num"></td><td class="num"><strong>12 links</strong></td><td class="num"><strong>6.109%</strong></td></tr></tbody></table>';
        tableWrap.innerHTML = tbl;
      } else {
        const bd = DATA.influencer.breakdownA1;
        const groups = bd.topRows.concat([
          { source: "223 smaller followers (median 0.0028% each!)", votePassedPct: bd.remainingVoteSumPct + bd.jumpPct }
        ]);

        let svg = '<svg viewBox="0 0 600 320" role="img" aria-label="Proportional vote flow diagram into Tech reviewer a1">';
        const totalHeight = 180;
        let curRightY = 70;

        svg +=
          '<rect x="415" y="70" width="26" height="' + totalHeight + '" rx="4" fill="#5b6b82"/>' +
          '<text x="452" y="146" font-family="Newsreader, serif" font-size="16" font-weight="600" fill="#121b21">Tech reviewer (a1)</text>' +
          '<text x="452" y="167" font-family="JetBrains Mono, monospace" font-size="13" font-weight="700" fill="#394852">3.537% Total (#8)</text>' +
          '<text x="452" y="187" font-family="JetBrains Mono, monospace" font-size="11.5" fill="#9e3d28">228 followers (#4)</text>';

        groups.forEach(function (r, idx) {
          const h = Math.max(5, (r.votePassedPct / bd.totalPct) * totalHeight);
          const leftY = 30 + idx * 44;
          const midY1 = leftY + 11;
          const midY2 = curRightY + h / 2;
          const col = idx < 5 ? "#0e7c7b" : "#9aa8b0";

          svg +=
            '<path d="M 255 ' + midY1.toFixed(1) + " C 335 " + midY1.toFixed(1) + ", 345 " + midY2.toFixed(1) +
            ", 415 " + midY2.toFixed(1) + '" fill="none" stroke="' + col + '" stroke-width="' + Math.max(2.5, h * 0.85).toFixed(1) + '" opacity="0.58"/>' +
            '<text x="246" y="' + (leftY + 15) + '" text-anchor="end" font-family="Plus Jakarta Sans, sans-serif" font-size="12" fill="#121b21">' +
            r.source + "</text>" +
            '<text x="262" y="' + (leftY + 15) + '" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#121b21">+' +
            r.votePassedPct.toFixed(3) + "%</text>";

          curRightY += h;
        });

        svg += "</svg>";
        sankeyWrap.innerHTML = svg;

        let tbl =
          '<table class="data-table"><thead><tr><th>Top 5 of 228 Followers</th><th class="num">Its PR %</th><th class="num">Follows |F_v|</th><th class="num">Vote Passed %</th></tr></thead><tbody>';
        bd.topRows.forEach(function (r) {
          tbl +=
            "<tr><td>" + r.source + '</td><td class="num">' + r.sourceScorePct.toFixed(2) +
            '%</td><td class="num">' + r.outLinks + '</td><td class="num">' + r.votePassedPct.toFixed(3) + "%</td></tr>";
        });
        tbl +=
          '<tr class="row-warn"><td><strong>+ 223 low-rank followers</strong> (median 0.0028%)</td><td class="num">&mdash;</td><td class="num">&mdash;</td><td class="num">1.959%</td></tr>' +
          '<tr><td>Random-jump share (1−c)/N</td><td class="num">&mdash;</td><td class="num">&mdash;</td><td class="num">0.0075%</td></tr>' +
          '<tr class="row-highlight"><td><strong>Exact Converged Total</strong></td><td class="num"></td><td class="num"><strong>228 links</strong></td><td class="num"><strong>3.537%</strong></td></tr></tbody></table>';
        tableWrap.innerHTML = tbl;
      }
    }

    btn608.addEventListener("click", function () { renderBreakdown("a608"); });
    btnA1.addEventListener("click", function () { renderBreakdown("a1"); });
    renderBreakdown("a608");
  }

  /* ------------------------------------------------------------------------
     5. Online Shop Category Chart, Power Bank Table & Live Merchandising Sim
     ------------------------------------------------------------------------ */
  function initOnlineShopSection() {
    const catWrap = document.getElementById("shop-category-svg-wrap");
    const pbWrap = document.getElementById("powerbank-table-wrap");
    const simTableWrap = document.getElementById("shop-sim-table-wrap");
    const scenarioSelect = document.getElementById("shop-scenario-select");
    const fromSelect = document.getElementById("shop-custom-from");
    const toSelect = document.getElementById("shop-custom-to");
    const cSlider = document.getElementById("shop-sim-c");
    const cValEl = document.getElementById("shop-sim-c-val");
    const addBtn = document.getElementById("btn-add-custom-link");
    const resetBtn = document.getElementById("btn-reset-shop-sim");
    const statusPill = document.getElementById("shop-sim-status");
    const customBadge = document.getElementById("custom-links-badge");

    const baseNodes = DATA.shop.nodes.slice().sort(function (a, b) { return a.idx - b.idx; });
    const baseEdgePairs = DATA.shop.edges.map(function (e) { return [e.srcIdx, e.dstIdx]; });

    /* A. Category Attention Bar Infographic */
    if (catWrap) {
      const totals = {};
      const counts = {};
      baseNodes.forEach(function (n) {
        totals[n.category] = (totals[n.category] || 0) + n.prExactPct;
        counts[n.category] = (counts[n.category] || 0) + 1;
      });
      const catArr = Object.keys(totals)
        .map(function (k) { return { cat: k, pct: totals[k], count: counts[k] }; })
        .sort(function (a, b) { return b.pct - a.pct; });

      let svg = '<svg viewBox="0 0 540 340" role="img" aria-label="Category share of shopper attention across 11 online shop categories">';
      catArr.forEach(function (item, i) {
        const y = 14 + i * 29;
        const w = Math.max(3, (item.pct / 28) * 265);
        const isSink = item.cat === "Charger" || item.cat === "Cable" || item.cat === "Power bank";
        const isEntry = item.cat === "Smartphone" || item.cat === "Laptop" || item.cat === "Tablet";
        const col = isSink ? "#0e7c7b" : isEntry ? "#688292" : "#c8821e";

        svg +=
          '<text x="175" y="' + (y + 15) + '" text-anchor="end" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="' +
          (isSink ? "700" : "500") + '" fill="#121b21">' + item.cat + " (" + item.count + ")</text>" +
          '<rect x="185" y="' + (y + 2) + '" width="' + w.toFixed(1) + '" height="17" rx="3" fill="' + col + '"/>' +
          '<text x="' + (192 + w).toFixed(1) + '" y="' + (y + 15) +
          '" font-family="JetBrains Mono, monospace" font-size="11.5" font-weight="600" fill="#121b21">' +
          item.pct.toFixed(2) + "%</text>";
      });
      svg += "</svg>";
      catWrap.innerHTML = svg;
    }

    /* B. Power bank 20,000mAh worked breakdown */
    if (pbWrap) {
      const pb = DATA.shop.breakdownPowerBank;
      let html =
        '<table class="data-table"><thead><tr><th>Linking Product</th><th class="num">Its PR %</th><th class="num">Out-Links</th><th class="num">Vote Passed %</th></tr></thead><tbody>';
      pb.rows.forEach(function (r, idx) {
        html +=
          '<tr class="' + (idx < 2 ? "row-highlight" : "") + '"><td>' + r.source +
          '</td><td class="num">' + r.sourceScorePct.toFixed(2) + '%</td><td class="num">' +
          r.outLinks + '</td><td class="num"><strong>' + r.votePassedPct.toFixed(3) + "%</strong></td></tr>";
      });
      html +=
        '<tr><td>Random-jump share (1 − 0.85) / 40</td><td class="num">&mdash;</td><td class="num">&mdash;</td><td class="num">0.375%</td></tr>' +
        '<tr class="row-highlight"><td><strong>Power bank 20,000mAh (#8)</strong></td><td class="num"></td><td class="num"><strong>4 links</strong></td><td class="num"><strong>4.670%</strong></td></tr></tbody></table>';
      pbWrap.innerHTML = html;
    }

    /* C. Populate Product Dropdowns & Run Live Browser Solver */
    baseNodes.forEach(function (n) {
      const opt1 = document.createElement("option");
      opt1.value = String(n.idx);
      opt1.textContent = n.product + " (" + n.category + ")";
      fromSelect.appendChild(opt1);

      const opt2 = document.createElement("option");
      opt2.value = String(n.idx);
      opt2.textContent = n.product + " (" + n.category + ")";
      if (n.product === "Foldable phone") opt2.selected = true;
      toSelect.appendChild(opt2);
    });

    let customLinks = [];

    function findIdxByName(prodName) {
      const found = baseNodes.find(function (n) { return n.product === prodName; });
      return found ? found.idx : 0;
    }

    function runShopSimulation() {
      const scenario = scenarioSelect.value;
      const c = parseFloat(cSlider.value);
      cValEl.textContent = c.toFixed(2);

      const edges = baseEdgePairs.slice();

      if (scenario === "foldable-promo") {
        const foldIdx = findIdxByName("Foldable phone");
        baseNodes.forEach(function (n) {
          if (n.category === "Charger" || n.category === "Cable") {
            edges.push([n.idx, foldIdx]);
          }
        });
      } else if (scenario === "smartwatch-bundle") {
        const swIdx = findIdxByName("Smartwatch");
        baseNodes.forEach(function (n) {
          if (n.category === "Case" || n.category === "Headphones") {
            edges.push([n.idx, swIdx]);
          }
        });
      } else if (scenario === "laptop-dock") {
        const hubIdx = findIdxByName("USB-C hub");
        baseNodes.forEach(function (n) {
          if (n.category === "Laptop" || n.category === "Cable") {
            edges.push([n.idx, hubIdx]);
          }
        });
      }

      customLinks.forEach(function (pair) { edges.push(pair); });

      const solved = solvePageRankSparse(baseNodes.length, edges, c, 1e-8);
      statusPill.textContent =
        "Active: " + solved.edgeCount + " links · Converged in " + solved.rounds + " rounds";
      customBadge.textContent =
        customLinks.length + (customLinks.length === 1 ? " custom link added" : " custom links added");

      const scoresPct = [];
      for (let i = 0; i < baseNodes.length; i++) scoresPct[i] = solved.scores[i] * 100;

      if (window.Antigravity3D && window.Antigravity3D.lab) {
        window.Antigravity3D.lab.updateShopScoresFromSolver(scoresPct, solved.ranks);
      }

      const rows = baseNodes.map(function (n) {
        return {
          idx: n.idx,
          product: n.product,
          category: n.category,
          baseRank: n.prRank,
          newRank: solved.ranks[n.idx],
          basePct: n.prPct,
          newPct: scoresPct[n.idx],
          inLinks: solved.inDeg[n.idx],
          inLinkRank: n.inLinkRank
        };
      });
      rows.sort(function (a, b) { return b.newPct - a.newPct; });

      /* Show Top 12 + any product that jumped >= 4 places! */
      const shown = rows.filter(function (r, idx) {
        return idx < 12 || (r.baseRank - r.newRank) >= 4 || r.product === "Smartphone Pro 256GB";
      });

      let html =
        '<table class="data-table"><thead><tr>' +
        '<th class="num">Live Rank</th><th>Product</th><th>Category</th>' +
        '<th class="num">PageRank %</th><th class="num">In-Links</th>' +
        '<th class="num">Baseline Rank</th><th class="num">&Delta; Shift</th></tr></thead><tbody>';

      shown.forEach(function (r) {
        const delta = r.baseRank - r.newRank;
        const deltaStr =
          delta > 0
            ? '<span class="rank-delta-up">▲ +' + delta + "</span>"
            : delta < 0
            ? '<span class="rank-delta-down">▼ ' + delta + "</span>"
            : '<span style="color:#84939d">&mdash;</span>';

        html +=
          '<tr class="' + (delta >= 4 ? "row-highlight" : "") + '">' +
          '<td class="num"><strong>#' + r.newRank + "</strong></td>" +
          "<td><strong>" + r.product + "</strong></td>" +
          "<td>" + r.category + "</td>" +
          '<td class="num"><strong>' + r.newPct.toFixed(2) + "%</strong></td>" +
          '<td class="num">' + r.inLinks + "</td>" +
          '<td class="num">#' + r.baseRank + "</td>" +
          '<td class="num">' + deltaStr + "</td></tr>";
      });

      html += "</tbody></table>";
      simTableWrap.innerHTML = html;
    }

    scenarioSelect.addEventListener("change", runShopSimulation);
    cSlider.addEventListener("input", runShopSimulation);
    addBtn.addEventListener("click", function () {
      const f = parseInt(fromSelect.value, 10);
      const t = parseInt(toSelect.value, 10);
      if (f !== t) {
        customLinks.push([f, t]);
        runShopSimulation();
      }
    });
    resetBtn.addEventListener("click", function () {
      customLinks = [];
      scenarioSelect.value = "baseline";
      cSlider.value = "0.85";
      runShopSimulation();
    });

    runShopSimulation();
  }

  /* ------------------------------------------------------------------------
     6. Validation Experiments 2, 3, and 4 (Section 06)
     ------------------------------------------------------------------------ */
  function initExperimentsSection() {
    /* --- Experiment 2: Damping Sweep Log-Scale Chart & Table --- */
    const exp2Svg = document.getElementById("exp2-damping-svg-wrap");
    const exp2Tbl = document.getElementById("exp2-damping-table-wrap");
    const tabSoc = document.getElementById("exp2-tab-social");
    const tabShop = document.getElementById("exp2-tab-shop");

    function renderExp2(activeNet) {
      tabSoc.classList.toggle("active", activeNet === "social");
      tabShop.classList.toggle("active", activeNet === "shop");

      const soc = DATA.experiments.dampingSocial;
      const shp = DATA.experiments.dampingShop;
      const rows = activeNet === "social" ? soc : shp;

      /* Log10 Y-axis from 15 to 2200 */
      const x0 = 58;
      const x1 = 505;
      const yTop = 26;
      const yBot = 205;
      const logMin = Math.log10(16);
      const logMax = Math.log10(2200);

      function mapX(c) { return x0 + ((c - 0.70) / 0.29) * (x1 - x0); }
      function mapY(val) {
        return yBot - ((Math.log10(val) - logMin) / (logMax - logMin)) * (yBot - yTop);
      }

      function poly(arr, key) {
        return arr.map(function (r) { return mapX(r.c).toFixed(1) + "," + mapY(r[key]).toFixed(1); }).join(" ");
      }

      let svg =
        '<svg viewBox="0 0 540 245" role="img" aria-label="Log-scale convergence rounds versus damping factor c">' +
        '<line x1="' + x0 + '" y1="' + yBot + '" x2="' + x1 + '" y2="' + yBot + '" stroke="#84939d" stroke-width="1.2"/>' +
        '<line x1="' + x0 + '" y1="' + yTop + '" x2="' + x0 + '" y2="' + yBot + '" stroke="#84939d" stroke-width="1.2"/>';

      [20, 50, 100, 300, 1000, 1833].forEach(function (tick) {
        const y = mapY(tick);
        svg +=
          '<line x1="' + x0 + '" y1="' + y.toFixed(1) + '" x2="' + x1 + '" y2="' + y.toFixed(1) + '" stroke="#e5e0d4" stroke-width="1"/>' +
          '<text x="' + (x0 - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="10.5" fill="#5d6d78">' +
          tick + "</text>";
      });

      soc.forEach(function (r) {
        const x = mapX(r.c);
        svg +=
          '<text x="' + x.toFixed(1) + '" y="' + (yBot + 18) + '" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" fill="#394852">' +
          r.c.toFixed(2) + "</text>";
      });

      svg +=
        '<polyline fill="none" stroke="#5b6b82" stroke-width="2.2" points="' + poly(soc, "worstCase") + '"/>' +
        '<polyline fill="none" stroke="#0e7c7b" stroke-width="2.6" points="' + poly(soc, "rounds") + '"/>' +
        '<polyline fill="none" stroke="#e8a33d" stroke-width="2.4" stroke-dasharray="5 3" points="' + poly(shp, "rounds") + '"/>';

      soc.forEach(function (r, idx) {
        svg +=
          '<circle cx="' + mapX(r.c).toFixed(1) + '" cy="' + mapY(r.worstCase).toFixed(1) + '" r="3.8" fill="#5b6b82"/>' +
          '<circle cx="' + mapX(r.c).toFixed(1) + '" cy="' + mapY(r.rounds).toFixed(1) + '" r="4.2" fill="#0e7c7b"/>' +
          '<circle cx="' + mapX(shp[idx].c).toFixed(1) + '" cy="' + mapY(shp[idx].rounds).toFixed(1) + '" r="3.8" fill="#e8a33d"/>';
      });

      svg +=
        '<text x="72" y="42" font-family="JetBrains Mono, monospace" font-size="11" fill="#5b6b82">● Worst-case theory ⌈log(10⁻⁸)/log(c)⌉</text>' +
        '<text x="72" y="59" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#0e7c7b">● Social media (22–36 rounds)</text>' +
        '<text x="72" y="76" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#b37415">● Online shop (21–35 rounds)</text>' +
        "</svg>";
      exp2Svg.innerHTML = svg;

      let tbl =
        '<table class="data-table"><thead><tr><th class="num">Damping c</th><th class="num">Actual Rounds</th><th class="num">Theory Limit</th><th class="num">Kendall &tau; vs 0.85</th><th class="num">Top-10 Overlap</th></tr></thead><tbody>';
      rows.forEach(function (r) {
        tbl +=
          '<tr class="' + (r.c === 0.85 ? "row-highlight" : "") + '">' +
          '<td class="num"><strong>' + r.c.toFixed(2) + "</strong></td>" +
          '<td class="num">' + r.rounds + "</td>" +
          '<td class="num">' + r.worstCase + "</td>" +
          '<td class="num">' + r.kendallTau.toFixed(3) + "</td>" +
          '<td class="num">' + r.top10Overlap + " / 10</td></tr>";
      });
      tbl += "</tbody></table>";
      exp2Tbl.innerHTML = tbl;
    }

    tabSoc.addEventListener("click", function () { renderExp2("social"); });
    tabShop.addEventListener("click", function () { renderExp2("shop"); });
    renderExp2("social");

    /* --- Experiment 3a: Link Farm Slider & SVG --- */
    const farmSlider = document.getElementById("farm-k-slider");
    const farmReadout = document.getElementById("farm-k-readout");
    const farmSvg = document.getElementById("exp3-farm-svg-wrap");
    const farmCurve = DATA.experiments.linkFarm.curve;

    function interpFarm(kVal) {
      for (let i = 0; i < farmCurve.length - 1; i++) {
        if (kVal >= farmCurve[i].fakeFollowers && kVal <= farmCurve[i + 1].fakeFollowers) {
          const f =
            (kVal - farmCurve[i].fakeFollowers) /
            (farmCurve[i + 1].fakeFollowers - farmCurve[i].fakeFollowers);
          return Math.round(
            farmCurve[i].rankPosition + f * (farmCurve[i + 1].rankPosition - farmCurve[i].rankPosition)
          );
        }
      }
      return 9;
    }

    function renderFarm() {
      const kVal = parseInt(farmSlider.value, 10);
      const rk = interpFarm(kVal);
      farmReadout.textContent = "k = " + kVal + " → Rank #" + rk;

      const tablePts = farmCurve.filter(function (r) { return r.inNotebookTable; });
      let svg =
        '<svg viewBox="0 0 520 185" role="img" aria-label="Rank position of account a1100 after buying fake followers">' +
        '<line x1="56" y1="150" x2="495" y2="150" stroke="#84939d" stroke-width="1.2"/>' +
        '<line x1="56" y1="145" x2="495" y2="145" stroke="#0e7c7b" stroke-width="1.2" stroke-dasharray="4 3"/>' +
        '<text x="150" y="38" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#095857">Top 8 Barrier (Unbroken even at 500 bots!)</text>';

      tablePts.forEach(function (pt, idx) {
        const bx = 72 + idx * 70;
        const barH = Math.max(6, (pt.rankPosition / 1001) * 106);
        const by = 150 - barH;
        const active = Math.abs(pt.fakeFollowers - kVal) <= 25;
        svg +=
          '<rect x="' + bx + '" y="' + by.toFixed(1) + '" width="42" height="' + barH.toFixed(1) +
          '" rx="3" fill="' + (active ? "#9e3d28" : "#c8553d") + '"/>' +
          '<text x="' + (bx + 21) + '" y="' + (by - 6).toFixed(1) +
          '" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#121b21">#' +
          pt.rankPosition + "</text>" +
          '<text x="' + (bx + 21) + '" y="169" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" fill="#394852">' +
          pt.fakeFollowers + " bots</text>";
      });
      svg += "</svg>";
      farmSvg.innerHTML = svg;
    }

    farmSlider.addEventListener("input", renderFarm);
    renderFarm();

    /* --- Experiment 3b: Spider Trap Slider & SVG --- */
    const trapSlider = document.getElementById("trap-c-slider");
    const trapReadout = document.getElementById("trap-c-readout");
    const trapSvg = document.getElementById("exp3-trap-svg-wrap");
    const trapCurve = DATA.experiments.spiderTrap.curve;

    function interpTrap(cVal) {
      for (let i = 0; i < trapCurve.length - 1; i++) {
        if (cVal >= trapCurve[i].c && cVal <= trapCurve[i + 1].c) {
          const f = (cVal - trapCurve[i].c) / (trapCurve[i + 1].c - trapCurve[i].c);
          return trapCurve[i].podSharePct + f * (trapCurve[i + 1].podSharePct - trapCurve[i].podSharePct);
        }
      }
      return 11.7;
    }

    function renderTrap() {
      const cVal = parseFloat(trapSlider.value);
      const share = interpTrap(cVal);
      trapReadout.textContent = "c = " + cVal.toFixed(2) + " → " + share.toFixed(1) + "% Pod Share";

      /* Keep 3D lab slider synced */
      const labSlider = document.getElementById("lab-damping-slider");
      if (labSlider && Math.abs(parseFloat(labSlider.value) - cVal) > 0.001) {
        labSlider.value = String(cVal);
        if (window.Antigravity3D && window.Antigravity3D.lab) {
          window.Antigravity3D.lab.setTrapDamping(cVal);
        }
      }

      const keyBars = trapCurve.filter(function (r) { return r.inNotebookTable; });
      let svg =
        '<svg viewBox="0 0 520 175" role="img" aria-label="Share of total PageRank captured by 5-account engagement pod across damping factor c">' +
        '<line x1="56" y1="142" x2="495" y2="142" stroke="#84939d" stroke-width="1.2"/>';

      keyBars.forEach(function (pt, idx) {
        const bx = 82 + idx * 102;
        const barH = Math.max(6, (pt.podSharePct / 80) * 108);
        const by = 142 - barH;
        const isDefault = pt.c === 0.85;
        svg +=
          '<rect x="' + bx + '" y="' + by.toFixed(1) + '" width="56" height="' + barH.toFixed(1) +
          '" rx="3" fill="' + (isDefault ? "#0e7c7b" : "#c8553d") + '"/>' +
          '<text x="' + (bx + 28) + '" y="' + (by - 6).toFixed(1) +
          '" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11.5" font-weight="700" fill="#121b21">' +
          pt.podSharePct.toFixed(1) + "%</text>" +
          '<text x="' + (bx + 28) + '" y="160" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" fill="#394852">c = ' +
          pt.c.toFixed(2) + "</text>";
      });
      svg += "</svg>";
      trapSvg.innerHTML = svg;
    }

    trapSlider.addEventListener("input", renderTrap);
    renderTrap();

    /* --- Experiment 4: Speed & Complexity Chart + Extrapolator --- */
    const speedSvg = document.getElementById("exp4-speed-svg-wrap");
    const speedTbl = document.getElementById("exp4-speed-table-wrap");
    const scaleSelect = document.getElementById("scale-n-select");
    const scaleText = document.getElementById("scale-extrapolation-text");
    const speedRows = DATA.experiments.speedBenchmark;

    if (speedSvg) {
      const x0 = 64;
      const x1 = 535;
      const yTop = 28;
      const yBot = 215;

      function sx(n) { return x0 + ((n - 250) / 3750) * (x1 - x0); }
      function sy(ms) { return yBot - (ms / 840) * (yBot - yTop); }

      const densePts = speedRows.map(function (r) { return sx(r.accounts).toFixed(1) + "," + sy(r.directSolveMs).toFixed(1); }).join(" ");
      const sparsePts = speedRows.map(function (r) { return sx(r.accounts).toFixed(1) + "," + sy(r.powerIterMs).toFixed(1); }).join(" ");

      let svg =
        '<svg viewBox="0 0 580 255" role="img" aria-label="Runtime comparison in milliseconds between dense direct linear solve and sparse power iteration">' +
        '<line x1="' + x0 + '" y1="' + yBot + '" x2="' + x1 + '" y2="' + yBot + '" stroke="#84939d" stroke-width="1.2"/>' +
        '<line x1="' + x0 + '" y1="' + yTop + '" x2="' + x0 + '" y2="' + yBot + '" stroke="#84939d" stroke-width="1.2"/>';

      [0, 200, 400, 600, 800].forEach(function (ms) {
        const y = sy(ms);
        svg +=
          '<line x1="' + x0 + '" y1="' + y.toFixed(1) + '" x2="' + x1 + '" y2="' + y.toFixed(1) + '" stroke="#e5e0d4" stroke-width="1"/>' +
          '<text x="' + (x0 - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="10.5" fill="#5d6d78">' +
          ms + " ms</text>";
      });

      speedRows.forEach(function (r) {
        const x = sx(r.accounts);
        svg +=
          '<text x="' + x.toFixed(1) + '" y="' + (yBot + 19) + '" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" fill="#394852">' +
          r.accounts.toLocaleString() + "</text>";
      });

      svg +=
        '<polyline fill="none" stroke="#5b6b82" stroke-width="2.6" points="' + densePts + '"/>' +
        '<polyline fill="none" stroke="#0e7c7b" stroke-width="3.0" points="' + sparsePts + '"/>';

      speedRows.forEach(function (r) {
        svg +=
          '<circle cx="' + sx(r.accounts).toFixed(1) + '" cy="' + sy(r.directSolveMs).toFixed(1) + '" r="4.5" fill="#5b6b82"/>' +
          '<circle cx="' + sx(r.accounts).toFixed(1) + '" cy="' + sy(r.powerIterMs).toFixed(1) + '" r="4.5" fill="#0e7c7b"/>';
      });

      svg +=
        '<text x="82" y="48" font-family="JetBrains Mono, monospace" font-size="11.5" font-weight="700" fill="#5b6b82">● Solve all at once O(N³) — 797.8 ms at N=4,000</text>' +
        '<text x="82" y="68" font-family="JetBrains Mono, monospace" font-size="11.5" font-weight="700" fill="#0e7c7b">● Sparse power iteration O(k·|E|) — 0.93 ms (858× faster!)</text>' +
        "</svg>";
      speedSvg.innerHTML = svg;
    }

    if (speedTbl) {
      let html =
        '<table class="data-table"><thead><tr><th class="num">Accounts N</th><th class="num">Links |E|</th><th class="num">Sparse Iter</th><th class="num">Dense Solve</th><th class="num">Speed-Up</th></tr></thead><tbody>';
      speedRows.forEach(function (r, idx) {
        html +=
          '<tr class="' + (idx === speedRows.length - 1 ? "row-highlight" : "") + '">' +
          '<td class="num">' + r.accounts.toLocaleString() + "</td>" +
          '<td class="num">' + r.follows.toLocaleString() + "</td>" +
          '<td class="num"><strong>' + r.powerIterMs.toFixed(2) + " ms</strong></td>" +
          '<td class="num">' + r.directSolveMs.toFixed(1) + " ms</td>" +
          '<td class="num"><strong>' + r.speedUp + "&times;</strong></td></tr>";
      });
      html += "</tbody></table>";
      speedTbl.innerHTML = html;
    }

    if (scaleSelect && scaleText) {
      function updateExtrapolation() {
        const N = parseInt(scaleSelect.value, 10);
        const edges = Math.round(N * 3.3);
        const denseBytes = N * N * 8;
        const sparseBytes = edges * 12 + N * 8;

        function fmtMem(b) {
          if (b >= 1e12) return (b / 1e12).toFixed(1) + " TB";
          if (b >= 1e9) return (b / 1e9).toFixed(1) + " GB";
          if (b >= 1e6) return (b / 1e6).toFixed(1) + " MB";
          return Math.round(b / 1e3) + " KB";
        }

        const ratio = Math.round(denseBytes / sparseBytes).toLocaleString();
        scaleText.innerHTML =
          "At <strong>" + N.toLocaleString() + " nodes</strong> (~" + edges.toLocaleString() +
          " links): Dense <em>N&times;N</em> matrix RAM requires <strong>" + fmtMem(denseBytes) +
          "</strong>; Sparse CSC RAM requires <strong>" + fmtMem(sparseBytes) +
          "</strong> (" + ratio + "&times; less memory).";
      }
      scaleSelect.addEventListener("change", updateExtrapolation);
      updateExtrapolation();
    }
  }

  window.addEventListener("DOMContentLoaded", function () {
    initNavigation();
    initToyPipelineSandbox();
    renderSpectralDisk();
    initInfluencerVisuals();
    initOnlineShopSection();
    initExperimentsSection();
  });
})();
