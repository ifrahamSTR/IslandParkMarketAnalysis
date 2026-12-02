/**
 * Buy Boxes page: small SVG charts with a shared hover tooltip.
 * - stripChart: one dot per listing on a revenue axis, a row per bedroom size,
 *   the size's quartile box / median / P90 marks and the buy box's target band.
 * - uwChart: underwriting sheets, purchase price vs revenue cases, with the
 *   20% gross-yield screen, each sheet's break-even revenue and market lines.
 * Colors: the site's performance-for-size classes (as on the market page and the
 * underwriting map) and its CoC status colors; identity never rests on color
 * alone (marker size, labels, tooltips and a table next to each chart).
 */
const BBX = window.BBX || (window.BBX = {});

BBX.PERF = {
  exc: { color: "#d99132", label: "Top 10% for its size", short: "Exceptional", r: 6 },
  comp: { color: "#075646", label: "Top 11–25% for its size", short: "Competitive", r: 5 },
  typ: { color: "#8b94a3", label: "Middle 50% for its size", short: "Typical", r: 4 },
  low: { color: "#c5ccd4", label: "Bottom 25% for its size", short: "Below typical", r: 4 },
};
BBX.COC = { good: "#1B7A43", warn: "#b7791f", bad: "#b3261e" };
BBX.cocStatus = (v) => (v == null ? "none" : v >= 4 ? "good" : v >= 0 ? "warn" : "bad");
BBX.cocGlyph = { good: "✓", warn: "–", bad: "✕", none: "" };

BBX.money = (n) => (n == null ? "—" : "$" + Math.round(n).toLocaleString("en-US"));
BBX.k = (n) => (n == null ? "—" : "$" + (Math.abs(n) >= 1e6 ? (n / 1e6).toFixed(n % 1e6 ? 2 : 0).replace(/\.?0+$/, "") + "M" : Math.round(n / 1000) + "k"));
BBX.pct = (n, d = 0) => (n == null ? "—" : Number(n).toFixed(d) + "%");
BBX.x = (n) => (n == null ? "—" : Number(n).toFixed(2) + "×");
BBX.esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// ---------------------------------------------------------------------------
// Tooltip
// ---------------------------------------------------------------------------
BBX.tip = {
  node: null,
  show(html, ev) {
    const t = this.node || (this.node = document.getElementById("bbx-tip"));
    t.innerHTML = html;
    t.hidden = false;
    this.move(ev);
  },
  move(ev) {
    const t = this.node;
    if (!t || t.hidden) return;
    const pad = 14, w = t.offsetWidth, h = t.offsetHeight;
    let x = ev.clientX + pad, y = ev.clientY + pad;
    if (x + w > window.innerWidth - 8) x = ev.clientX - w - pad;
    if (y + h > window.innerHeight - 8) y = ev.clientY - h - pad;
    t.style.left = Math.max(8, x) + "px";
    t.style.top = Math.max(8, y) + "px";
  },
  hide() { if (this.node) this.node.hidden = true; },
};
BBX.bindTips = function (svg, lookup) {
  svg.addEventListener("pointermove", (ev) => {
    const hit = ev.target.closest("[data-tip]");
    if (!hit) { BBX.tip.hide(); svg.querySelectorAll(".is-hover").forEach((n) => n.classList.remove("is-hover")); return; }
    const key = hit.getAttribute("data-tip");
    svg.querySelectorAll(".is-hover").forEach((n) => { if (n.getAttribute("data-key") !== key) n.classList.remove("is-hover"); });
    svg.querySelectorAll('[data-key="' + key + '"]').forEach((n) => n.classList.add("is-hover"));
    BBX.tip.show(lookup(key), ev);
  });
  svg.addEventListener("pointerleave", () => { BBX.tip.hide(); svg.querySelectorAll(".is-hover").forEach((n) => n.classList.remove("is-hover")); });
};

BBX.listingTip = function (p) {
  const P = BBX.PERF[p.perf];
  return '<div class="bbx-tip__t">' + BBX.esc(BBX.displayName ? BBX.displayName(p) : p.t) + "</div>" +
    '<div class="bbx-tip__r"><strong>' + BBX.money(p.rev) + "</strong> revenue potential</div>" +
    '<div class="bbx-tip__r">' + BBX.money(p.adr) + " ADR · " + p.occ + "% occupancy</div>" +
    '<div class="bbx-tip__r">' + p.br + " BR · " + p.ba + " BA · sleeps " + p.sl + "</div>" +
    '<div class="bbx-tip__r"><span class="bbx-dot" style="--c:' + P.color + '"></span>' + P.label + " (" + BBX.x(p.vs) + " its size’s median)</div>" +
    (p.ref ? '<div class="bbx-tip__ref">Document reference (DOCX “' + BBX.esc(p.docLabel || "") + "”)</div>" : "");
};

function svgEl(tag, attrs, text) {
  const n = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const k in attrs) if (attrs[k] != null) n.setAttribute(k, attrs[k]);
  if (text != null) n.textContent = text;
  return n;
}
BBX.svgEl = svgEl;

function niceTicks(max, step) {
  const out = [];
  for (let v = 0; v <= max + 1; v += step) out.push(v);
  return out;
}

// ---------------------------------------------------------------------------
// Strip chart
// rows: [{ label, sub, pts, q: {p25, median, p75, p90} }]
// opts: { band: [lo, hi] | null, bandLabel, xMax, step, refsLabeled }
// ---------------------------------------------------------------------------
BBX.stripChart = function (host, rows, opts) {
  const draw = () => {
    host.innerHTML = "";
    const W = Math.max(560, host.clientWidth || 900), L = 128, Rp = 18, T = 46, rowH = 78, B = 34;
    const H = T + rows.length * rowH + B;
    const xMax = opts.xMax, sx = (v) => L + (v / xMax) * (W - L - Rp);
    const svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, width: "100%", class: "bbx-svg", role: "img", "aria-label": opts.aria || "Revenue by listing" });
    // grid + axis
    niceTicks(xMax, opts.step).forEach((v) => {
      svg.appendChild(svgEl("line", { x1: sx(v), x2: sx(v), y1: T - 6, y2: H - B, class: "bbx-grid" }));
      svg.appendChild(svgEl("text", { x: sx(v), y: H - B + 16, class: "bbx-axis", "text-anchor": "middle" }, v === 0 ? "$0" : "$" + v / 1000 + "k"));
    });
    svg.appendChild(svgEl("text", { x: W - Rp, y: H - 4, class: "bbx-axis bbx-axis--title", "text-anchor": "end" }, "Revenue potential per year (Airbnb, trailing 12 months)"));
    // target band(s)
    (opts.bands || []).forEach((b, bi) => {
      const x1 = sx(b.lo), x2 = sx(Math.min(b.hi || xMax, xMax));
      const y1 = b.rows ? T + b.rows[0] * rowH : T - 6, y2 = b.rows ? T + (b.rows[1] + 1) * rowH : H - B;
      svg.appendChild(svgEl("rect", { x: x1, y: y1, width: Math.max(2, x2 - x1), height: y2 - y1, class: "bbx-band" }));
      // labels sit in the top margin, staggered, with a leader to their band
      const ly = 12 + (bi % 2) * 14;
      svg.appendChild(svgEl("line", { x1: x1 + 1, x2: x1 + 1, y1: ly + 3, y2: y1, class: "bbx-band__lead" }));
      svg.appendChild(svgEl("text", { x: x1 + 4, y: ly, class: "bbx-band__label" }, b.label));
    });
    rows.forEach((row, i) => {
      const y0 = T + i * rowH, cy = y0 + rowH / 2;
      if (i) svg.appendChild(svgEl("line", { x1: 8, x2: W - Rp, y1: y0, y2: y0, class: "bbx-rowline" }));
      const q = row.q;
      svg.appendChild(svgEl("text", { x: 8, y: cy - 12, class: "bbx-rowlabel" }, row.label));
      svg.appendChild(svgEl("text", { x: 8, y: cy + 3, class: "bbx-rowsub" }, row.sub || ""));
      if (q) svg.appendChild(svgEl("text", { x: 8, y: cy + 17, class: "bbx-rowsub" }, "median " + BBX.k(q.median) + " · P90 " + BBX.k(q.p90)));
      if (q) {
        svg.appendChild(svgEl("rect", { x: sx(q.p25), y: cy - 20, width: sx(q.p75) - sx(q.p25), height: 40, class: "bbx-iqr", rx: 3 }));
        svg.appendChild(svgEl("line", { x1: sx(q.median), x2: sx(q.median), y1: cy - 24, y2: cy + 24, class: "bbx-med" }));
        svg.appendChild(svgEl("line", { x1: sx(q.p90), x2: sx(q.p90), y1: cy - 24, y2: cy + 24, class: "bbx-p90" }));
      }
      // dots: deterministic jitter; references drawn last with a ring
      const pts = row.pts.slice().sort((a, b) => (a.ref ? 1 : 0) - (b.ref ? 1 : 0) || a.rev - b.rev);
      let lastLx = -1e9, flip = false;
      pts.forEach((p, j) => {
        const h = ((parseInt(String(p.id).slice(-6), 10) || j * 7919) % 1000) / 1000;
        const y = cy + (h - 0.5) * 30, x = sx(Math.min(p.rev, xMax));
        const P = BBX.PERF[p.perf];
        const g = svgEl("g", { class: "bbx-pt" + (p.ref ? " bbx-pt--ref" : ""), "data-key": p.id });
        g.appendChild(svgEl("circle", { cx: x, cy: y, r: P.r + (p.ref ? 1 : 0), fill: P.color, class: "bbx-dotmark" }));
        if (p.ref) g.appendChild(svgEl("circle", { cx: x, cy: y, r: P.r + 4, class: "bbx-refring" }));
        g.appendChild(svgEl("circle", { cx: x, cy: y, r: 10, class: "bbx-hit", "data-tip": p.id }));
        svg.appendChild(g);
        if (p.ref && opts.refsLabeled) {
          flip = x - lastLx < 56 ? !flip : false;
          lastLx = x;
          svg.appendChild(svgEl("text", { x: x, y: flip ? y + P.r + 16 : y - P.r - 7, class: "bbx-reflabel", "text-anchor": "middle" }, p.ref));
        }
      });
    });
    host.appendChild(svg);
    const byId = {};
    rows.forEach((r) => r.pts.forEach((p) => (byId[p.id] = p)));
    BBX.bindTips(svg, (k) => BBX.listingTip(byId[k]));
  };
  draw();
  BBX.onResize(host, draw);
};

BBX._resizers = [];
BBX.onResize = function (host, fn) {
  let w = host.clientWidth;
  BBX._resizers.push(() => { const cw = host.clientWidth; if (cw && Math.abs(cw - w) > 24) { w = cw; fn(); } });
};
let _rz;
window.addEventListener("resize", () => { clearTimeout(_rz); _rz = setTimeout(() => BBX._resizers.forEach((f) => f()), 150); });

BBX.perfLegend = function (extra) {
  return '<div class="bbx-legend">' + Object.values(BBX.PERF).map((p) => '<span><span class="bbx-dot" style="--c:' + p.color + '"></span>' + p.label + "</span>").join("") +
    '<span><span class="bbx-dot bbx-dot--ref"></span>Document reference</span>' + (extra || "") + "</div>";
};

// ---------------------------------------------------------------------------
// Underwriting chart: price (x) vs revenue (y)
// sheets: rows from BB.uw; opts: { xMin, xMax, yMin, yMax, hLines:[{v,label}], priceBands:[{lo,hi,label}], screen }
// ---------------------------------------------------------------------------
BBX.uwChart = function (host, sheets, opts) {
  const draw = () => {
    host.innerHTML = "";
    const W = Math.max(560, host.clientWidth || 900), L = 64, Rp = 150, T = 22 + (opts.priceBands || []).length * 16, B = 40;
    const H = opts.height || 400;
    const sx = (v) => L + ((v - opts.xMin) / (opts.xMax - opts.xMin)) * (W - L - Rp);
    const sy = (v) => H - B - ((v - opts.yMin) / (opts.yMax - opts.yMin)) * (H - B - T);
    const svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, width: "100%", class: "bbx-svg", role: "img", "aria-label": opts.aria || "Underwriting sheets" });
    for (let v = Math.ceil(opts.yMin / opts.yStep) * opts.yStep; v <= opts.yMax; v += opts.yStep) {
      svg.appendChild(svgEl("line", { x1: L, x2: W - Rp, y1: sy(v), y2: sy(v), class: "bbx-grid" }));
      svg.appendChild(svgEl("text", { x: L - 8, y: sy(v) + 4, class: "bbx-axis", "text-anchor": "end" }, BBX.k(v)));
    }
    for (let v = Math.ceil(opts.xMin / opts.xStep) * opts.xStep; v <= opts.xMax; v += opts.xStep) {
      svg.appendChild(svgEl("line", { x1: sx(v), x2: sx(v), y1: T, y2: H - B, class: "bbx-grid" }));
      svg.appendChild(svgEl("text", { x: sx(v), y: H - B + 16, class: "bbx-axis", "text-anchor": "middle" }, BBX.k(v)));
    }
    svg.appendChild(svgEl("text", { x: (L + W - Rp) / 2, y: H - 6, class: "bbx-axis bbx-axis--title", "text-anchor": "middle" }, "Purchase price"));
    svg.appendChild(svgEl("text", { x: 12, y: T - 8, class: "bbx-axis bbx-axis--title" }, "Revenue per year"));
    // price bands from the DOCX along the top
    (opts.priceBands || []).forEach((b, i) => {
      const y = 8 + i * 16;
      const x1 = sx(Math.max(b.lo, opts.xMin)), x2 = sx(Math.min(b.hi, opts.xMax));
      svg.appendChild(svgEl("rect", { x: x1, y: y, width: x2 - x1, height: 9, rx: 4, class: "bbx-pband" }));
      svg.appendChild(svgEl("text", { x: x2 + 6, y: y + 8, class: "bbx-pband__label" }, b.label));
      if (b.cap) {
        svg.appendChild(svgEl("line", { x1: sx(b.cap), x2: sx(b.cap), y1: y - 2, y2: H - B, class: "bbx-cap" }));
        svg.appendChild(svgEl("text", { x: sx(b.cap) + 4, y: H - B - 6, class: "bbx-cap__label" }, b.capLabel));
      }
    });
    // market reference lines
    (opts.hLines || []).forEach((h) => {
      if (h.v < opts.yMin || h.v > opts.yMax) return;
      svg.appendChild(svgEl("line", { x1: L, x2: W - Rp, y1: sy(h.v), y2: sy(h.v), class: "bbx-hline" }));
      svg.appendChild(svgEl("text", { x: W - Rp + 6, y: sy(h.v) + 4, class: "bbx-hline__label" }, h.label));
    });
    // 20% gross-yield screen: revenue = 0.2 x price
    if (opts.screen) {
      const x1 = opts.xMin, x2 = opts.xMax;
      const pts = [[x1, x1 * opts.screen], [x2, x2 * opts.screen]].filter(() => true);
      svg.appendChild(svgEl("line", { x1: sx(pts[0][0]), y1: sy(pts[0][1]), x2: sx(pts[1][0]), y2: sy(Math.min(pts[1][1], opts.yMax)), class: "bbx-screen" }));
      const lx = opts.xMin + (opts.xMax - opts.xMin) * (opts.screenLabelAt || 0.3);
      svg.appendChild(svgEl("text", { x: sx(lx), y: sy(lx * opts.screen) - 8, class: "bbx-screen__label", "text-anchor": "middle", transform: "rotate(" + (Math.atan2(sy(opts.xMax * opts.screen) - sy(opts.xMin * opts.screen), sx(opts.xMax) - sx(opts.xMin)) * 180 / Math.PI).toFixed(1) + " " + sx(lx) + " " + (sy(lx * opts.screen) - 8) + ")" }, "20% screen: revenue = 20% of price"));
    }
    // fitted break-even line across the sheets (Medium Cabins price test)
    if (opts.fit) {
      const f = (v) => opts.fit.a + opts.fit.b * v;
      svg.appendChild(svgEl("line", { x1: sx(opts.xMin), y1: sy(f(opts.xMin)), x2: sx(opts.xMax), y2: sy(f(opts.xMax)), class: "bbx-fit" }));
      const lx = opts.xMin + (opts.xMax - opts.xMin) * (opts.fit.at || 0.62);
      svg.appendChild(svgEl("text", { x: sx(lx), y: sy(f(lx)) + 16, class: "bbx-fit__label", "text-anchor": "middle", transform: "rotate(" + (Math.atan2(sy(f(opts.xMax)) - sy(f(opts.xMin)), sx(opts.xMax) - sx(opts.xMin)) * 180 / Math.PI).toFixed(1) + " " + sx(lx) + " " + (sy(f(lx)) + 16) + ")" }, opts.fit.label));
    }
    sheets.forEach((s) => {
      const c = s.cases, x = sx(s.price), st = BBX.cocStatus(c.mid.coc);
      const g = svgEl("g", { class: "bbx-uw", "data-key": s.sheet + s.street });
      g.appendChild(svgEl("line", { x1: x, x2: x, y1: sy(c.low.rev), y2: sy(c.high.rev), class: "bbx-uw__range" }));
      g.appendChild(svgEl("line", { x1: x - 5, x2: x + 5, y1: sy(c.low.rev), y2: sy(c.low.rev), class: "bbx-uw__cap" }));
      g.appendChild(svgEl("line", { x1: x - 5, x2: x + 5, y1: sy(c.high.rev), y2: sy(c.high.rev), class: "bbx-uw__cap" }));
      if (s.breakEven) g.appendChild(svgEl("path", { d: "M" + (x - 6) + "," + sy(s.breakEven) + " l6,-6 l6,6 l-6,6 z", class: "bbx-uw__be" }));
      g.appendChild(svgEl("circle", { cx: x, cy: sy(c.mid.rev), r: 7, fill: BBX.COC[st] || "#5A6B78", class: "bbx-uw__mid" }));
      g.appendChild(svgEl("text", { x: x + 10, y: sy(c.mid.rev) + 4, class: "bbx-uw__label" }, s.sheet + (s.flagGlyph || "")));
      g.appendChild(svgEl("rect", { x: x - 12, y: sy(c.high.rev) - 8, width: 24, height: sy(c.low.rev) - sy(c.high.rev) + 16, class: "bbx-hit", "data-tip": s.sheet + s.street }));
      svg.appendChild(g);
    });
    host.appendChild(svg);
    const by = {};
    sheets.forEach((s) => (by[s.sheet + s.street] = s));
    BBX.bindTips(svg, (k) => {
      const s = by[k], c = s.cases;
      return '<div class="bbx-tip__t">Sheet ' + s.sheet + " · " + BBX.esc(s.street) + "</div>" +
        '<div class="bbx-tip__r">' + BBX.money(s.price) + " · " + (s.beds || "?") + " BR (sheet) · " + BBX.esc(s.area || "not placed") + "</div>" +
        ["low", "mid", "high"].map((k2) => '<div class="bbx-tip__r">' + { low: "Low", mid: "Mid", high: "High" }[k2] + ": " + BBX.k(c[k2].rev) + " → CoC " + BBX.pct(c[k2].coc, 1) + "</div>").join("") +
        '<div class="bbx-tip__r">Break-even revenue ≈ ' + BBX.k(s.breakEven) + " · mid = " + BBX.pct(s.yieldMid, 1) + " of price</div>" +
        (s.note ? '<div class="bbx-tip__ref">' + s.note + "</div>" : "");
    });
  };
  draw();
  BBX.onResize(host, draw);
};
