/**
 * Buy Boxes page renderer: overview, the two deep dives (same eight parts each),
 * and the closing justification. Content and reads: bb-content.js; data: BB.
 */
(function () {
  const E = BBX.esc, M = BBX.money;
  const $ = (id) => document.getElementById(id);
  const REF_BY_ID = {};
  Object.values(BB.refs).forEach((rows) => rows.forEach((r) => (REF_BY_ID[r.id] = r)));
  // one naming source for cards, charts, maps, tables and galleries; the DOCX label stays as a tag
  const docLabel = (id) => BBC.refAlias[id] || (REF_BY_ID[id] || {}).label || "";
  const refName = (id) => (BBC.names[id] || {}).name || docLabel(id) || id;
  BB.points.forEach((p) => { if (p.ref) { p.docLabel = docLabel(p.id); p.ref = BBC.names[p.id].short; } });
  BBX.displayName = (p) => (BBC.names[p.id] ? BBC.names[p.id].name : p.t);
  BBX.areaName = (id) => (BB.areas.find((a) => a.id === id) || {}).name || id;
  BBX.hotName = (id) => (BB.geo.hotspots.find((h) => h.id === id) || {}).name;
  const areaName = (id) => (BB.areas.find((a) => a.id === id) || {}).name || id;
  const hotName = (id) => (BB.geo.hotspots.find((h) => h.id === id) || {}).name;
  const PERF_LABEL = (p) => BBX.PERF[p].label;

  function stat(v, l, cls) { return '<div class="bbx-stat' + (cls ? " " + cls : "") + '"><div class="bbx-stat__v">' + v + '</div><div class="bbx-stat__l">' + l + "</div></div>"; }
  function table(head, rows, cls) {
    return '<div class="table-scroll"><table class="data-table bbx-table ' + (cls || "") + '"><thead><tr>' + head.map((h) => "<th" + (h.l ? ' class="l"' : "") + ">" + (h.t != null ? h.t : h) + "</th>").join("") + "</tr></thead><tbody>" +
      rows.join("") + "</tbody></table></div>";
  }
  const thin = (n, s) => (n < 5 ? '<span class="thin">' + s + "</span>" : s);
  function read(html, cls) { return '<div class="bbx-read' + (cls ? " " + cls : "") + '">' + html + "</div>"; }
  function sub(box, key, num, title, inner, note) {
    return '<div class="bbx-sub" id="' + box + "-" + key + '"><h3><span class="bbx-num">' + num + "</span>" + title + (note ? ' <span class="title-note">' + note + "</span>" : "") + "</h3>" + inner + "</div>";
  }
  function miniBars(top, rest) {
    return '<span class="bbx-split" title="Top 25% for size vs the rest"><span class="bbx-minibar"><i style="width:' + (top || 0) + '%"></i></span>' + BBX.pct(top) +
      ' <span class="muted">vs</span> <span class="bbx-minibar bbx-minibar--rest"><i style="width:' + (rest || 0) + '%"></i></span>' + BBX.pct(rest) + "</span>";
  }
  const VERDICT = { essential: "Essential", diff: "Differentiator", add: "Add after purchase", skip: "Not needed" };
  const DOCROLE = { must: ["must", "Must-have"], nice: ["nice", "Nice-to-have"], none: ["none", "Not listed"] };

  // =========================================================================
  // Hero + document
  // =========================================================================
  function renderHero() {
    $("bbx-hero-sub").innerHTML = "The buy-box document sets the criteria. This page tests each one against the " + BB.n + " entire homes in Island Park’s cleaned market data (snapshot " + BB.snapshot +
      "), the document’s own design references, the 13 underwriting sheets and " + BB.reviews.groups.bb1.reviews.toLocaleString() + " + " + BB.reviews.groups.bb2.reviews.toLocaleString() + " recent guest reviews.";
    $("bbx-hero-boxes").innerHTML = ["bb1", "bb2"].map((k) => {
      const b = BBC.boxes[k];
      return '<a class="bbx-herobox" href="#' + k + '"><div class="bbx-herobox__eyebrow">Buy Box ' + b.num + '</div><div class="bbx-herobox__name">' + b.name + " · " + b.sizeLabel + '</div><div class="bbx-herobox__specs">' +
        b.hero.map((h, i) => '<span class="bbx-pill' + (i >= 2 ? " bbx-pill--gold" : "") + '">' + h + "</span>").join("") + "</div></a>";
    }).join("");
  }
  function renderDoc() {
    $("bbx-doc-notes").innerHTML = "<strong>Reading notes</strong> (minor issues in the file, and how this page treats them)<ul>" + BBC.docNotes.map((n) => "<li>" + n + "</li>").join("") + "</ul>";
    const d = $("bbx-doc");
    $("bbx-doc-close").addEventListener("click", () => {
      d.open = false;
      const sec = document.getElementById("document");
      window.scrollTo({ top: sec.getBoundingClientRect().top + window.scrollY - 72, behavior: "instant" });
    });
    if (location.hash === "#doc" || location.hash === "#document-open") d.open = true;
  }

  // =========================================================================
  // Overview
  // =========================================================================
  function renderOverview() {
    const s1 = BB.seg.bb1, s2 = BB.seg.bb2, t1 = s1.target, tiers = s2.docTiers;
    $("ov-lede").innerHTML = "Rows above the shaded line are the document’s criteria; the shaded rows are what the market data shows for the same bedroom counts.";
    const rows = [
      ["Property", "1–2 bedrooms, 1–1.5 baths", "4+ bedrooms, 2.5+ baths preferred"],
      ["Sleeps", "2–6, couples first", "10–16+ (12–16+ prioritised)"],
      ["Design", "A-frames, hybrid A-frames, traditional wooden and small mountain cabins", "Mountain chalets, timber lodges, contemporary rustic homes, traditional wooden cabins"],
      ["Must-have amenities", "Hot tub, fire pit, outdoor dining area", "Hot tub, fire pit, outdoor dining, BBQ grill, indoor game room"],
      ["Target travellers", "Couples visiting Yellowstone, anniversaries, quiet nature trips; small families and groups of 3–4 in 2BRs", "Families with children, multi-generational and multi-family trips, groups of friends; snowmobile, fishing and ATV groups"],
      ["Priority locations", "Macks Inn & Big Springs; North Island Park & Henrys Lake", "Henrys Lake east and the northern US-20 corridor (4BR); reservoir south shore and northeast arm (5BR+)"],
      ["Revenue target", "$70k–$100k", "$80–100k traditional 4BR · $100–130k 4BR chalet · $110–150k 5BR+ · $150k+ exceptional"],
      ["Purchase price", "$250k–$400k preferred; up to $520k for positive cash on cash", "$400–700k traditional 4BR · $500–850k 4BR chalet · $600k–$1M 5BR+"],
    ];
    const data = [
      ["Homes in the market", s1.all.n + " (" + s1.buckets["1BR"].n + " 1BR, " + s1.buckets["2BR"].n + " 2BR)", s2.all.n + " (" + s2.buckets["4BR"].n + " 4BR, " + s2.buckets["5BR"].n + " 5BR, " + s2.buckets["6BR+"].n + " 6BR+)"],
      ["Median revenue", K(s1.buckets["1BR"].median) + " 1BR · " + K(s1.buckets["2BR"].median) + " 2BR", K(s2.buckets["4BR"].median) + " 4BR · " + K(s2.buckets["5BR+"].median) + " 5BR+"],
      ["Top 25% for size starts at", K(s1.sizeCut["1BR"].p75) + " 1BR · " + K(s1.sizeCut["2BR"].p75) + " 2BR", K(s2.sizeCut["4BR"].p75) + " 4BR · " + K(s2.sizeCut["5BR+"].p75) + " 5BR+"],
      ["Where the target sits", "$70k is the " + ord(t1.pctLo) + " percentile of 1–2BRs: " + t1.nAtLeastLo + " of " + s1.all.n + " homes earn it", tiers.slice(0, 3).map((t) => K(t.rev[0]) + "–" + K(t.rev[1]) + " = " + ord(t.pctLo) + "–" + ord(t.pctHi) + " pct of " + t.bucket).join(" · ")],
      ["Underwriting so far", BB.fin.groups.bb1.sheets.length + " sheets (" + BB.fin.groups.bb1.sheets.join(", ") + ") use a 1–2BR couples comp set", BB.fin.groups.bb2.sheets.length + " sheets on 4–5BR homes, $" + Math.round(Math.min(...uw2().map((u) => u.price)) / 1000) + "k–$" + Math.round(Math.max(...uw2().map((u) => u.price)) / 1000) + "k"],
    ];
    $("ov-compare").innerHTML = '<table class="bbx-compare"><thead><tr><th></th><th><small>Buy Box 1</small>Couples Retreat · 1–2BR</th><th><small>Buy Box 2</small>Large Houses · 4BR+</th></tr></thead><tbody>' +
      rows.map((r) => "<tr><th>" + r[0] + '<span class="bbx-compare__src">Document</span></th><td data-box="Couples Retreat">' + r[1] + '</td><td data-box="Large Houses">' + r[2] + "</td></tr>").join("") +
      data.map((r) => '<tr class="is-data"><th>' + r[0] + '<span class="bbx-compare__src">Market data</span></th><td data-box="Couples Retreat">' + r[1] + '</td><td data-box="Large Houses">' + r[2] + "</td></tr>").join("") + "</tbody></table>";

    // ladder table with inline range bars
    const max = 240000;
    const lad = BB.ladder.map((r) => {
      const pos = (v) => (100 * Math.min(v, max) / max).toFixed(1) + "%";
      const bar = '<div class="bbx-range" title="P25–P75 ' + K(r.p25) + "–" + K(r.p75) + ", median " + K(r.median) + ", P90 " + K(r.p90) + '"><div class="bbx-range__track"></div><div class="bbx-range__iqr" style="left:' + pos(r.p25) + ";width:calc(" + pos(r.p75) + " - " + pos(r.p25) + ')"></div><div class="bbx-range__med" style="left:' + pos(r.median) + '"></div><div class="bbx-range__p90" style="left:' + pos(r.p90) + '"></div></div>';
      const tag = r.box === "bb1" ? '<span class="bbx-boxtag">Box 1</span>' : r.box === "bb2" ? '<span class="bbx-boxtag">Box 2</span>' : '<span class="bbx-boxtag" style="background:#eef0ef;color:#5A6B78">not a box</span>';
      return '<tr class="is-' + r.box + '"><th>' + r.bucket + tag + "</th><td>" + r.n + '</td><td class="bbx-bar-cell">' + bar + "</td><td>" + K(r.median) + "</td><td>" + M(r.adr) + "</td><td>" + BBX.pct(r.occ) + "</td><td>" + r.sleeps + "</td><td>" + BBX.pct(r.demo.kids) + "</td><td>" + BBX.pct(r.demo.group) + "</td><td>" + BBX.pct(r.demo.other) + "</td></tr>";
    });
    const r1 = ladderRow("1BR"), r5 = ladderRow("5BR"), r6 = ladderRow("6BR+");
    const d1 = BB.seg.bb1.locs["2BR"], d5 = BB.seg.bb2.locs["5BR+"];
    $("ov-why").innerHTML =
      table([{ t: "Bedrooms", l: 1 }, "Homes", { t: "Revenue: P25–P75 bar, median line, P90 ring ($0–$240k)", l: 1 }, "Median", "ADR", "Occupancy", "Sleeps (median)", "Reviews: with kids", "Group trip", "Other"], lad, "bbx-ladder") +
      '<p class="caption">Guest-mix columns are the average share of each listing’s reviews carrying Airbnb’s trip tags (the market page’s Section 5 method). 3BR (63 homes) sits between the two boxes and is not a target.</p>' +
      '<div class="bbx-why">' +
      why("Different price points and economics", "Median revenue climbs from " + K(r1.median) + " (1BR) to " + K(r5.median) + " (5BR), and nightly rates from " + M(r1.adr) + " to " + M(r5.adr) + ". The 1BR fills more nights (" + BBX.pct(r1.occ) + ") than the largest homes (" + BBX.pct(r6.occ) + " at 6BR+): the small cabin sells more nights at a lower rate, the large house fewer nights at a much higher one.") +
      why("Different guests", "In 1BR listings " + BBX.pct(r1.demo.other) + " of reviews carry no kids, group or pet tag, and in reviews that say who came, " + BBX.pct(BB.reviews.groups["1BR"].party.couple) + " are couples. At 5BR+, " + BBX.pct(BB.seg.bb2.demo["5BR+"].kids) + " of reviews are tagged “stayed with kids” and " + BBX.pct(BB.seg.bb2.demo["5BR+"].group) + " “group trip”.") +
      why("Location pays differently", "A 2BR within 25 km of the West Entrance earns " + X(loc(d1, "Under 25 km").idx) + " the 2BR median (" + loc(d1, "Under 25 km").n + " homes) and " + X(loc(d1, "35 km+").idx) + " beyond 35 km (" + loc(d1, "35 km+").n + "). For 5BR+ distance barely matters (" + d5.map((r) => X(r.idx)).join(" / ") + "); two specific pockets carry their premium.") +
      why("A different standard kit", "A hot tub is in " + BBX.pct(amen(BB.seg.bb1.amen.all, "hot_tub").prev) + " of 1–2BRs but " + BBX.pct(amen(BB.seg.bb2.amen["5BR+"], "hot_tub").prev) + " of 5BR+; a game room in " + BBX.pct(amen(BB.seg.bb1.amen.all, "game_room").prev) + " vs " + BBX.pct(amen(BB.seg.bb2.amen["5BR+"], "game_room").prev) + ". A small cabin competes on privacy, setting and its outdoor scene; a large house on capacity and group amenities.") +
      "</div>";
  }
  function why(t, p) { return '<div class="bbx-why__item"><h4>' + t + "</h4><p>" + p + "</p></div>"; }
  function ord(n) { n = Math.round(n); const s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
  const uw1 = () => BB.uw.filter((u) => u.box === "bb1");
  const uw2 = () => BB.uw.filter((u) => u.box === "bb2");

  // =========================================================================
  // Shared deep-dive parts
  // =========================================================================
  function boxHead(b) {
    return '<div class="container"><p class="section-kicker">Buy Box ' + b.num + '</p><div class="bbx-boxhead"><div><h2>' + b.name + " · " + b.sizeLabel + '</h2><p class="bbx-thesis">' + b.thesis + "</p></div>" +
      '<dl class="bbx-spec">' + b.spec.map((s) => "<dt>" + s[0] + "</dt><dd>" + s[1] + "</dd>").join("") + "</dl></div>" +
      '<nav class="bbx-subnav" aria-label="Buy Box ' + b.num + ' parts">' + [["revenue", "Revenue"], ["design", "Design"], ["amenities", "Amenities & outdoor"], ["location", "Location"], ["guests", "Guests"], ["financials", "Financials"], ["risks", "Risks"]]
        .map((x) => '<a href="#' + b.id + "-" + x[0] + '">' + x[1] + "</a>").join("") +
      '<a class="bbx-subnav__switch" href="#' + (b.id === "bb1" ? "bb2" : "bb1") + '" data-box="' + (b.id === "bb1" ? "bb2" : "bb1") + '">Switch to ' + BBC.boxes[b.id === "bb1" ? "bb2" : "bb1"].name + " ⇄</a></nav>";
  }

  // ---- side-by-side picker; one deep dive at a time ----
  let current = "bb1";
  function renderPicker() {
    const s1 = BB.seg.bb1, s2 = BB.seg.bb2, t1 = s1.target;
    const facts = {
      bb1: ["Market median " + K(s1.all.median) + " · " + s1.all.n + " homes", "$70k target = " + ord(t1.pctLo) + " percentile (" + t1.nAtLeastLo + " homes reach it)", "Guests: couples at 1BR, couples and small families at 2BR"],
      bb2: ["Market median " + K(s2.all.median) + " · " + s2.all.n + " homes", "Tier targets = " + ord(s2.docTiers[0].pctLo) + "–" + ord(s2.docTiers[2].pctHi) + " percentile; $150k+ is the top tenth", "Guests: families first, then groups and multi-family trips"],
    };
    const rev = { bb1: "$70–100k", bb2: "$80–150k+" }, price = { bb1: "$250–400k preferred", bb2: "$400k–$1M by type" };
    $("bbx-pick").innerHTML = ["bb1", "bb2"].map((k) => {
      const b = BBC.boxes[k];
      return '<button type="button" role="tab" class="bbx-pickcard" id="tab-' + k + '" data-box="' + k + '" aria-controls="' + k + '">' +
        '<span class="bbx-pickcard__eyebrow">Buy Box ' + b.num + '<span class="bbx-pickcard__state"></span></span>' +
        '<span class="bbx-pickcard__name">' + b.name + " · " + b.sizeLabel + "</span>" +
        '<span class="bbx-pickcard__rev"><b>' + rev[k] + '</b> revenue target · ' + price[k] + "</span>" +
        '<span class="bbx-pickcard__specs">' + b.hero.slice(0, 2).map((h) => '<span class="bbx-pill">' + h + "</span>").join("") + "</span>" +
        '<span class="bbx-pickcard__facts">' + facts[k].map((f) => "<span>" + f + "</span>").join("") + "</span></button>";
    }).join("");
    $("bbx-pick").addEventListener("click", (ev) => { const b = ev.target.closest("[data-box]"); if (b) showBox(b.dataset.box, { updateHash: true }); });
  }
  function showBox(k, opts) {
    opts = opts || {};
    current = k;
    ["bb1", "bb2"].forEach((id) => {
      const on = id === k;
      $(id).hidden = !on;
      const tab = $("tab-" + id);
      tab.classList.toggle("is-active", on);
      tab.setAttribute("aria-selected", on ? "true" : "false");
      tab.querySelector(".bbx-pickcard__state").textContent = on ? "Showing" : "Open →";
    });
    // maps and charts drawn while hidden need a fresh size
    requestAnimationFrame(() => {
      (BBX._maps || []).forEach((m) => { if (m.getContainer().closest("#" + k)) { m.invalidateSize(); if (m._fit) m._fit(); } });
      BBX._resizers.forEach((f) => f());
    });
    if (opts.updateHash) history.replaceState(null, "", "#" + k);
  }
  // any in-page link into a box opens that box first (header nav, sub-nav, cross-references)
  function boxOf(hash) { const m = /^#(bb[12])(-|$)/.exec(hash || ""); return m && m[1]; }
  function initBoxLinks() {
    document.addEventListener("click", (ev) => {
      const a = ev.target.closest("a[href^='#bb']");
      if (!a) return;
      const k = boxOf(a.getAttribute("href"));
      if (!k) return;
      ev.preventDefault();
      if (a.dataset.band && BBX.ladderOpen) BBX.ladderOpen(+a.dataset.band);
      const whole = a.getAttribute("href") === "#" + k;
      if (k !== current) showBox(k);
      history.replaceState(null, "", a.getAttribute("href"));
      if (whole || a.classList.contains("bbx-subnav__switch")) {
        window.scrollTo({ top: $("detail").getBoundingClientRect().top + window.scrollY - 72, behavior: "smooth" });
      } else {
        setTimeout(() => { const t = document.querySelector(a.getAttribute("href")); if (t) t.scrollIntoView({ behavior: "smooth" }); }, k !== current ? 60 : 0);
      }
    });
  }

  function tierTable(buckets) {
    return table([{ t: "Size", l: 1 }, "Homes", "Below typical <span class=muted>(bottom 25%)</span>", "Typical <span class=muted>(middle 50%)</span>", "Competitive <span class=muted>(top 11–25%)</span>", "Exceptional <span class=muted>(top 10%)</span>", "Median ADR", "Median occupancy"],
      buckets.map((b) => "<tr><th>" + b.label + "</th><td>" + b.s.n + "</td><td>under " + K(b.c.p25) + "</td><td>" + K(b.c.p25) + "–" + K(b.c.p75) + "</td><td>" + K(b.c.p75) + "–" + K(b.c.p90) + ' <span class="muted">(' + b.s.compN + ")</span></td><td>" + K(b.c.p90) + '+ <span class="muted">(' + b.s.excN + ")</span></td><td>" + M(b.s.adr) + "</td><td>" + BBX.pct(b.s.occ) + "</td></tr>"));
  }
  function capRows(rows) {
    return rows.map((r) => "<tr" + (r.hi ? ' class="is-hi"' : "") + "><th>" + r.label + "</th><td>" + r.n + "</td><td>" + thin(r.n, K(r.median)) + "</td><td>" + thin(r.n, X(r.idx)) + "</td><td>" + thin(r.n, BBX.pct(r.topShare)) + "</td><td>" + M(r.adr) + "</td><td>" + BBX.pct(r.occ) + "</td></tr>");
  }
  const CAP_HEAD = [{ t: "Group", l: 1 }, "Homes", "Median revenue", "Median vs its size", "Top 25% for size", "Median ADR", "Median occupancy"];

  function refCard(r, opts) {
    const P = BBX.PERF[r.perf];
    const flags = r.f.filter((f) => ["hot_tub", "fire_pit", "outdoor_dining_area", "sauna", "game_room", "pool_table", "pickleball", "lake_access", "waterfront"].includes(f)).map((f) => BB.flagLabel[f].replace(" (listed)", ""))
      .concat((BBC.pageAmen[r.id] || []).map((f) => '<span title="In the listing’s title or description, not in the data flags">' + BB.flagLabel[f] + "*</span>"));
    const sizeOf = (b) => (b === "5BR" || b === "6BR+" ? "5BR+" : b);
    const peers = BB.points.filter((p) => sizeOf(p.b) === sizeOf(BB.points.find((q) => q.id === r.id).b)).sort((a, c) => c.rev - a.rev);
    const rank = peers.findIndex((p) => p.id === r.id) + 1;
    const ph = r.photos;
    const btn = (src, cap) => '<button type="button" data-lightbox="' + src + '" data-caption="' + E(cap) + '"><img src="' + src + '" alt="' + E(cap) + '" loading="lazy" decoding="async"></button>';
    return '<article class="bbx-ref">' +
      '<div class="bbx-ref__photos">' + btn(ph.ext, refName(r.id) + " · " + BBC.names[r.id].desc + " (Airbnb listing photo)") + btn(ph.int, refName(r.id) + " · interior (Airbnb listing photo)") + "</div>" +
      '<div class="bbx-ref__body"><div class="bbx-ref__label"><span class="bbx-ref__seen">' + E(refName(r.id)) + '</span><span class="bbx-doctag" title="Label in the buy-box document">DOCX: ' + E(docLabel(r.id)) + "</span></div>" +
      '<div class="bbx-ref__desc">' + E(BBC.names[r.id].desc) + "</div>" +
      '<a class="bbx-ref__title" href="' + r.url + '" target="_blank" rel="noopener">Airbnb: ' + E(r.title) + " ↗</a>" +
      '<div class="bbx-ref__rev">' + M(r.rev) + " <span>revenue potential · " + M(r.adr) + " ADR · " + r.occ + "% occupancy</span></div>" +
      '<div class="bbx-ref__meta">' + r.br + " BR · " + r.ba + " BA · sleeps " + r.sl + ' · <span class="bbx-dot" style="--c:' + P.color + '"></span>' + P.short + " for its size: " + X(r.vs) + " its median, #" + rank + " of " + peers.length + "</div>" +
      '<div class="bbx-ref__meta">' + E(r.area) + " · " + r.ys + " km to the West Entrance" + (r.hot ? " · " + E(hotName(r.hot)) + " hotspot" : "") + " · " + (r.rt || "–") + "★ (" + r.nr + ")</div>" +
      '<p class="bbx-ref__note">' + BBC.refNotes[r.id] + "</p>" +
      '<div class="bbx-ref__chips">' + flags.map((f) => (f.indexOf("<span") === 0 ? f : "<span>" + f + "</span>")).join("") + "</div></div></article>";
  }

  // ---- photos that open in the lightbox ----
  function shotBtn(src, cap) { return '<button type="button" data-lightbox="' + src + '" data-caption="' + E(cap) + '"><img src="' + src + '" alt="' + E(cap) + '" loading="lazy" decoding="async"></button>'; }
  const ptById = {};
  BB.points.forEach((p) => (ptById[p.id] = p));
  const nameOf = (id) => BBX.displayName(ptById[id]);

  // ---- structural / cosmetic / add-on features (content: BBC.features) ----
  function featureCols(box) {
    const F = BBC.features[box];
    const col = (key, title, sub, color) => '<div class="bbx-feat__col" style="--c:' + color + '"><h4>' + title + "</h4><p>" + sub + "</p>" +
      F[key].map((it) => '<div class="bbx-feat__item' + (it.img ? "" : " bbx-feat__item--text") + '">' + (it.img ? shotBtn(it.img, it.cap || it.t) : "") + "<div><strong>" + it.t + "</strong>" + it.d() + (it.src ? ' <span class="muted">' + it.src + "</span>" : "") + "</div></div>").join("") + "</div>";
    return '<div class="bbx-feat">' + col("acquire", "Buy it: structural", "Hard or costly to change after purchase, so screen for it.", "#075646") +
      col("improve", "Fix it: cosmetic", "Changeable with furnishing, finishes and styling.", "#d99132") +
      col("add", "Add it: amenities", "Installable after purchase; costs from the underwriting sheets. Photos in the amenity library below.", "#8fbcae") + "</div>";
  }

  // ---- value-add comps: ordinary or dated homes in the top quarter for their size ----
  function valueAddBlock(box) {
    const all = BB.valueAdd[box], ids = all.filter((id) => !ptById[id].ref), nRef = all.length - ids.length, s = BB.seg[box];
    const FP = BB.finishPerf[box];
    const usedBy = (id) => BB.uw.filter((u) => u.compIds.indexOf(id) >= 0).map((u) => u.sheet);
    const cards = ids.slice(0, box === "bb2" ? 8 : 6).map((id) => {
      const p = ptById[id], lk = BB.look[id] || {}, P = BBX.PERF[p.perf];
      const am = p.f.filter((f) => ["hot_tub", "fire_pit", "sauna", "game_room", "pool_table", "lake_access"].includes(f)).map((f) => BB.flagLabel[f].replace(" (listed)", ""));
      const sheets = usedBy(id);
      return '<article class="bbx-comp"><div class="bbx-comp__photos">' + (lk.ext ? shotBtn(lk.ext, nameOf(id) + " · exterior") : "") + (lk.int ? shotBtn(lk.int, nameOf(id) + " · interior") : "") + "</div>" +
        '<div class="bbx-comp__body"><a href="https://www.airbnb.com/rooms/' + id + '" target="_blank" rel="noopener">' + E(nameOf(id)) + " ↗</a>" +
        "<div><b>" + M(p.rev) + "</b> · " + p.br + " BR · " + p.ba + " BA · sleeps " + p.sl + "</div>" +
        '<div class="muted"><span class="bbx-dot" style="--c:' + P.color + '"></span>' + P.short + " for its size (" + X(p.vs) + ") · " + E(BBX.areaName(p.area)) + (p.hot ? " · " + E(BBX.hotName(p.hot)) : "") + "</div>" +
        '<div><span class="bbx-finish bbx-finish--' + lk.finish + '">' + BBX.FINISH[lk.finish] + "</span> " + E(lk.note || "") + "</div>" +
        (am.length ? '<div class="muted">Listed: ' + am.join(" · ") + "</div>" : "") +
        (sheets.length ? '<div class="muted">Comp in underwriting sheet' + (sheets.length > 1 ? "s " : " ") + sheets.join(", ") + "</div>" : "") + "</div></article>";
    }).join("");
    return '<p class="subsection-lede">' + all.length + " homes in the top 25% for their size that are log cabins or ordinary houses (not chalets or A-frames), have a standard or dated interior and are not listed as waterfront" + (nRef ? "; " + nRef + " of them are document references shown above, the other " + ids.length + " are here" : "") + ". Their purchase prices are not in the data, so affordability isn’t assumed.</p>" +
      '<div class="bbx-comps">' + cards + "</div>" + read(BBC.valueAddRead[box]());
  }

  // ---- amenity library (photos checked by eye; content: BB.library) ----
  function libraryHtml(box) {
    const TIER = { simple: "Basic", mid: "Mid-range", premium: "Premium" };
    return '<div class="bbx-lib">' + BB.library[box].map((g) => {
      const order = { simple: 0, mid: 1, premium: 2 };
      return '<div class="bbx-lib__row"><div class="bbx-lib__head"><h4>' + g.title + "</h4><p>" + g.note + "</p></div>" +
        '<div class="bbx-lib__shots">' + g.shots.slice().sort((a, c) => order[a.tier] - order[c.tier]).map((sh) => '<figure class="bbx-shot">' + shotBtn(sh.src, nameOf(sh.id) + " · " + sh.cap) +
          '<figcaption><span class="bbx-shot__tier bbx-shot__tier--' + sh.tier + '">' + TIER[sh.tier] + "</span><br>" + E(sh.cap) +
          '<span class="muted"><a href="https://www.airbnb.com/rooms/' + sh.id + '" target="_blank" rel="noopener">' + E(nameOf(sh.id)) + " ↗</a> · " + K(sh.rev) + " · " + sh.br + " BR, sleeps " + sh.sl + "</span></figcaption></figure>").join("") + "</div></div>";
    }).join("") + "</div>";
  }

  // ---- the document's references as one compact table (photos live in the ladder) ----
  function refsTable(refs) {
    const rows = refs.slice().sort((a, c) => c.rev - a.rev).map((r) => {
      const band = Math.floor(r.rev / 10000);
      return '<tr><th class="bbx-refname">' + E(refName(r.id)) + ' <span class="bbx-doctag">' + E(docLabel(r.id)) + '</span></th><td class="wrap">' + E(BBC.names[r.id].desc) + "</td><td>" + r.br + " / " + r.ba + " · " + r.sl + "</td><td>" + K(r.rev) + "</td><td>" + X(r.vs) +
        '</td><td class="wrap">' + E(r.area) + (r.hot ? ' <span class="muted">· ' + E(hotName(r.hot)) + "</span>" : "") + '</td><td><a href="#bb2-ladder" data-band="' + band + '">$' + band * 10 + "k band ↑</a></td></tr>";
    });
    return '<p class="subsection-lede">Named as their hosts name them; the document’s label is kept as a tag. Each one’s photos and details are in its ladder band.</p>' +
      table([{ t: "Name <span class=muted>(DOCX label)</span>", l: 1 }, { t: "What the photos show", l: 1 }, "BR / BA · sleeps", "Revenue", "vs size", { t: "Area", l: 1 }, "Ladder"], rows, "data-table--wrap") +
      read("<p>The thirteen earn a median " + K(BB.refsSummary.bb2.median) + " against " + K(BB.refsSummary.bb2.segMedian) + " for all 4BR+ homes; " + BB.refsSummary.bb2.marketTop10 + " are in the market’s top 10%. They show what the best look like, not what to expect: use the ladder’s middle bands for underwriting.</p>");
  }

  // ---- ladder levels: what each revenue level has in common ----
  function levelsBlock() {
    const L = BB.levels;
    const row = (lab, f) => "<tr><th>" + lab + "</th>" + L.map((x) => "<td>" + f(x) + "</td>").join("") + "</tr>";
    const pc = (v) => BBX.pct(v);
    return '<h4 class="bbx-h4">What each level has in common</h4>' +
      table([{ t: "", l: 1 }].concat(L.map((x) => x.label)), [
        row("Homes", (x) => x.n), row("Chalets / other / unclassified", (x) => x.chalet + " / " + x.other + " / " + x.unclassified), row("5BR or more", (x) => x.five),
        row("Median sleeps", (x) => x.sleeps), row("2.5+ baths", (x) => pc(x.baths25)), row("Hot tub listed", (x) => pc(x.hot_tub)), row("Game room listed", (x) => pc(x.game_room)), row("Sauna listed", (x) => pc(x.sauna)),
        row("Within 25 km of the West Entrance", (x) => pc(x.near)), row("Inside a revenue hotspot", (x) => pc(x.hotspot)),
        row("Updated or designer interior", (x) => pc(x.updated)), row("Dated interior", (x) => pc(x.dated)), row("Median reviews", (x) => x.reviews),
      ], "bbx-levels") + read(BBC.levelsRead());
  }

  // ---- chalet vs other, with the confounders beside it ----
  function styleBlock() {
    const C = BB.styleCmp, cols = [["chalet", "Chalets"], ["other", "Other cabins and houses"], ["unclassified", "Unclassified"]];
    const row = (lab, f) => "<tr><th>" + lab + "</th>" + cols.map(([k]) => "<td>" + f(C[k]) + "</td>").join("") + "</tr>";
    const pc = BBX.pct;
    return '<p class="subsection-lede">Chalets against every other 4BR+ cabin and house, with the things that travel with the style shown beside it, so the style isn’t credited for location, size or amenities.</p>' +
      table([{ t: "", l: 1 }].concat(cols.map((c) => c[1])), [
        row("Homes", (c) => c.all.n), row("Median revenue", (c) => K(c.all.median)), row("Median vs its size", (c) => X(c.all.idx)), row("In the top 25% for size", (c) => pc(c.all.topShare)),
        row("Median vs size outside the Henrys Lake east hotspot", (c) => X(c.noHenrysHot.idx) + ' <span class="muted">(' + c.noHenrysHot.n + ")</span>"),
        row("Median vs size, updated interiors only", (c) => thin(c.updatedOnly.n, X(c.updatedOnly.idx)) + ' <span class="muted">(' + c.updatedOnly.n + ")</span>"),
        row("4BR: median vs size", (c) => thin(c.by["4BR"].n, X(c.by["4BR"].idx)) + ' <span class="muted">(' + c.by["4BR"].n + ")</span>"), row("5BR+: median vs size", (c) => thin(c.by["5BR+"].n, X(c.by["5BR+"].idx)) + ' <span class="muted">(' + c.by["5BR+"].n + ")</span>"),
        row("In the Henrys Lake east hotspot", (c) => pc(c.all.henrys)), row("2.5+ baths", (c) => pc(c.all.baths25)), row("Updated or designer interior", (c) => pc(c.all.updated)),
      ]) + read(BBC.styleRead());
  }

  function amenTable(list, cols) {
    const head = [{ t: "Amenity", l: 1 }, "Document"].concat(cols.map((c) => c.head)).concat(["Cost in the sheets", "Call", { t: "What the data shows", l: 1 }]);
    const rows = list.map((a) => {
      const role = DOCROLE[a.doc];
      const cells = cols.map((c) => c.cell(a.flag)).join("");
      const cost = a.cost && BB.upgrades[a.cost] ? upg(a.cost) + ' <span class="muted">(' + BB.upgrades[a.cost].n + ")</span>" : "—";
      return "<tr><th>" + BB.flagLabel[a.flag] + '</th><td><span class="bbx-role bbx-role--' + role[0] + '">' + role[1] + "</span></td>" + cells + "<td>" + cost + '</td><td><span class="bbx-verdict bbx-verdict--' + a.verdict + '">' + VERDICT[a.verdict] + '</span></td><td class="note">' + a.read() + "</td></tr>";
    });
    return table(head, rows, "data-table--wrap");
  }

  function stackRow(label, sub, parts) {
    return '<div class="bbx-stackrow"><div class="bbx-stackrow__l">' + label + (sub ? "<small>" + sub + "</small>" : "") + '</div><div class="bbx-stack">' +
      parts.filter((p) => p[1] > 0).map((p) => '<span style="width:' + p[1] + "%;background:" + p[2] + '" title="' + p[0] + ": " + BBX.pct(p[1], 1) + '">' + (p[1] >= (p[0].length + 5) * 1.25 ? p[0] + " " + BBX.pct(p[1]) : p[1] >= 7 ? BBX.pct(p[1]) : "") + "</span>").join("") + "</div></div>";
  }
  const TAG_COL = { kids: "#d99132", group: "#b98a2e", pet: "#5f9e8f", other: "#8b94a3" };
  const PARTY_COL = { couple: "#075646", family: "#d99132", friends: "#8b94a3" };
  function tagStack(label, sub, d) { return stackRow(label, sub, [["Kids", d.kids, TAG_COL.kids], ["Group", d.group, TAG_COL.group], ["Pet", d.pet, TAG_COL.pet], ["Other / untagged", d.other, TAG_COL.other]]); }
  function partyStack(label, g) {
    return stackRow(label, g.partyIdentified + " of " + g.reviews.toLocaleString() + " reviews name a party", [["Couples", g.party.couple, PARTY_COL.couple], ["Families", g.party.family, PARTY_COL.family], ["Friends / groups", g.party.friends, PARTY_COL.friends]]);
  }
  function mentionBars(g, cmp, keys) {
    return keys.map(([k, lab]) => '<div class="bbx-mention"><span>' + lab + '</span><span class="bbx-mention__bar"><i style="width:' + Math.min(100, g.mention[k] * 2) + '%"></i>' + (cmp ? '<b style="left:' + Math.min(100, cmp.mention[k] * 2) + '%" title="' + cmp.label + ": " + BBX.pct(cmp.mention[k], 1) + '"></b>' : "") + '</span><span class="bbx-mention__v">' + BBX.pct(g.mention[k]) + "</span></div>").join("");
  }

  function uwTable(sheets, bandCols) {
    const head = [{ t: "Sheet", l: 1 }, { t: "Address · area", l: 1 }, "BR / BA <span class=muted>(sheet)</span>", "Price"].concat(bandCols ? [{ t: "Document price band", l: 1 }] : [])
      .concat(["Revenue → CoC <span class=muted>(low · mid · high)</span>", "Break-even revenue", "Mid ÷ price", "Comps <span class=muted>(n · median)</span>"]);
    const rows = sheets.map((s) => {
      const c = s.cases;
      const cases = ["low", "mid", "high"].map((k) => { const t = BBX.cocStatus(c[k].coc); return '<div class="bbx-case"><span class="muted">' + k + "</span> " + K(c[k].rev) + ' → <b style="color:' + BBX.COC[t] + '">' + BBX.cocGlyph[t] + " " + BBX.pct(c[k].coc, 1) + "</b></div>"; }).join("");
      const band = bandCols ? '<td class="l">' + (s.fits.length ? s.fits.map((f) => (f.inPrice ? "✓ " : "✕ ") + bandCols[f.key]).join("<br>") : "—") + "</td>" : "";
      return "<tr><th>" + s.sheet + '</th><td class="l"><a href="underwritten.html#p=' + encodeURIComponent(s.id) + '">' + E(s.street) + '</a><div class="muted">' + E(s.area || "not placed") + (s.loc ? " · " + s.loc : "") + "</div></td><td>" + (s.beds || "?") + " / " + (s.baths || "?") + "</td><td>" + K(s.price) + "</td>" + band +
        "<td>" + cases + "</td><td>" + K(s.breakEven) + "</td><td>" + BBX.pct(s.yieldMid, 1) + "</td><td>" + (s.compsN || 0) + " · " + K(s.compsMedian) + "</td></tr>" +
        (s.notes && s.notes.length ? '<tr class="bbx-noterow"><td colspan="' + head.length + '">' + s.notes.join(" &nbsp; ") + "</td></tr>" : "");
    });
    return table(head, rows);
  }
  const COC_LEGEND = '<div class="bbx-legend">' + [["good", "Mid-case CoC 4%+ ✓"], ["warn", "0–4% –"], ["bad", "below 0 ✕"]].map(([k, l]) => '<span><span class="bbx-cocdot" style="background:' + BBX.COC[k] + '"></span>' + l + "</span>").join("") +
    '<span><span class="bbx-swatch" style="width:2px;height:12px;background:#4f625d"></span>Low–high revenue cases</span><span><span class="bbx-bediamond"></span>Break-even revenue (sheet’s own OPEX and debt service)</span></div>';

  function sheetNotes(s) {
    const n = [];
    if (s.box === "bb1") n.push('<span class="bbx-flag">Confirm bedrooms</span> The sheet says ' + s.beds + " BR / " + s.baths + " BA (projected), but its comps are nine 1–2BR cabins.");
    if (s.noDown) n.push('<span class="bbx-flag">No down payment</span> Financed at 100%, so its CoC is not comparable.');
    if (s.pinehaven) n.push('<span class="bbx-flag">CC&amp;R check</span> On N Pinehaven Dr; the document names Pinehaven among subdivisions with rental restrictions.');
    if (!s.compsN) n.push('<span class="bbx-flag bbx-flag--muted">No comps</span> The sheet has no comp rows.');
    if (!s.geo) n.push('<span class="bbx-flag bbx-flag--muted">Not on the map</span> The address could not be geocoded.');
    return n;
  }

  // =========================================================================
  // Buy Box 1
  // =========================================================================
  function renderBox1() {
    const b = BBC.boxes.bb1, s = BB.seg.bb1, t = s.target, R = BB.reviews.groups, refs = BB.refs.bb1, rs = BB.refsSummary.bb1;
    const sec = $("bb1");
    const best = refs.slice().sort((a, c) => c.rev - a.rev)[0];
    const refAtTarget = refs.filter((r) => r.rev >= 70000).length;
    let h = boxHead(b);

    // 1 Revenue
    h += sub("bb1", "revenue", 1, "Market and revenue opportunity",
      '<div class="bbx-stats">' +
      stat(s.all.n, "1–2BR homes (" + s.quality.good + " Good, " + s.quality.possibly + " Possibly Good data)") +
      stat(K(s.all.median), "median revenue · " + M(s.all.adr) + " ADR · " + BBX.pct(s.all.occ) + " occupancy") +
      stat(K(s.sizeCut["1BR"].p75) + " / " + K(s.sizeCut["2BR"].p75), "top 25% for size starts (1BR / 2BR)") +
      stat(K(s.sizeCut["1BR"].p90) + " / " + K(s.sizeCut["2BR"].p90), "top 10% for size starts (1BR / 2BR)") +
      stat(K(s.all.max), "highest: " + E(refName(best.id)) + ", a 1BR") +
      stat(t.nAtLeastLo + " of " + s.all.n, "homes reach the document’s $70k floor", "bbx-stat--gold") + "</div>" +
      '<div class="bbx-chart" id="bb1-strip"></div>' +
      BBX.perfLegend('<span><span class="bbx-swatch bbx-swatch--band"></span>Document target $70–100k</span><span><span class="bbx-swatch bbx-swatch--iqr"></span>Middle 50% of the size</span><span><span class="bbx-swatch bbx-swatch--med"></span>Median (dashed: P90)</span>') +
      '<h4 class="bbx-h4">Typical, competitive and exceptional, by size</h4>' +
      tierTable([{ label: "1BR", s: s.buckets["1BR"], c: s.sizeCut["1BR"] }, { label: "2BR", s: s.buckets["2BR"], c: s.sizeCut["2BR"] }]) +
      read('<p class="bbx-read__title">The $70–100k target is an exceptional-performer target, not a typical one.</p><p>' + t.nAtLeastLo + " of " + s.all.n + " 1–2BR homes earn $70k or more (the " + ord(t.pctLo) + " percentile), and " + refAtTarget + " of those " + t.nAtLeastLo +
        " are the document’s own design references. The nine homes above $60k earn a median " + K(s.comp60.median) + ". A conservative case for a couples cabin sits in the 2BR competitive band (" + K(s.sizeCut["2BR"].p75) + "–" + K(s.sizeCut["2BR"].p90) +
        "); $70k is reachable only with a design-led cabin, the full outdoor package and a good location, and $100k has been shown once, by a 1BR.</p>") +
      '<h4 class="bbx-h4">Capacity: who the cabin sleeps</h4>' +
      table(CAP_HEAD, capRows(s.sleeps.concat(s.baths).concat([Object.assign({ label: "Inside the spec (≤1.5 BA, sleeps ≤6)" }, s.inSpec), Object.assign({ label: "Outside it (2 BA or sleeps 7+)", hi: true }, s.outSpec)]))) +
      read("<p>Sleeping 5–6 and a second bathroom go with higher revenue at this size. The " + s.outSpec.n + " homes outside the document’s 1–1.5 bath / sleeps 2–6 spec earn a median " + K(s.outSpec.median) + " against " + K(s.inSpec.median) +
        " inside it, and three of the five design references are among them (Hybrid A has 2 baths; Wooden has 2 baths and sleeps 8; Cabin sleeps 8). <strong>Suggestion, not a change to the box:</strong> read 1–1.5 baths and sleeps 2–6 as minimums. A 2BR / 2BA that sleeps 6 keeps the couples product and opens the small-family market that 2BRs already draw (see Guests).</p>") +
      '<h4 class="bbx-h4">When guests come</h4><div id="bb1-season"></div>' +
      '<p class="caption">1BRs fill a median ' + BBX.pct(s.buckets["1BR"].occ) + " of nights against " + BBX.pct(s.buckets["2BR"].occ) + " for 2BRs. The couples product needs a winter story (hot tub, fireplace, a plowed drive) to earn outside the Yellowstone summer.</p>");

    // 2 Design and features
    h += sub("bb1", "design", 2, "Design and features", '<p class="subsection-lede">The document’s five references, named as their hosts name them (the dark tag is the document’s label). Click a photo to enlarge it.</p>' +
      '<div class="bbx-refs">' + refs.map((r) => refCard(r)).join("") + "</div>" +
      read("<p>All five are in the top 25% for their size (median " + K(rs.median) + " against " + K(rs.segMedian) + " for all 1–2BRs), in four different areas, with 42 to 419 reviews each. They show what winners look like, not that the shape causes the revenue: only " +
        BB.titleWords.aframe_bb1.n + " 1–2BR listings call themselves A-frames, too few to test the style. What they share is below, sorted by what you buy, what you fix and what you add.</p>") +
      featureCols("bb1") +
      '<h4 class="bbx-h4">Achievable comps: ordinary or dated cabins in the top quarter <span class="title-note">value-add evidence</span></h4>' + valueAddBlock("bb1"));

    // 3 Amenities and outdoor space
    const cols1 = [
      { head: "Share of 1–2BRs", cell: (f) => { const a = amen(s.amen.all, f); return "<td>" + BBX.pct(a.prev) + ' <span class="muted">(' + a.nWith + ")</span></td>"; } },
      { head: "Top 25% for size vs the rest", cell: (f) => { const a = amen(s.amen.all, f); return "<td>" + miniBars(a.prevTop, a.prevRest) + "</td>"; } },
      { head: "Median vs size: with / without", cell: (f) => { const a = amen(s.amen.all, f); return "<td>" + thin(a.nWith, X(a.idxWith)) + " / " + X(a.idxWithout) + "</td>"; } },
    ];
    h += sub("bb1", "amenities", 3, "Amenities and outdoor space", '<p class="subsection-lede">The evidence first (compared within 1–2BR homes only), then what each amenity actually looks like at strong 1–2BRs, from a basic set-up to a premium one.</p>' +
      amenTable(BBC.amen1, cols1) +
      '<p class="caption">“Share” is prevalence; “top 25% vs the rest” and “with / without” are associations between different homes, not proof that adding the amenity adds revenue (that would need before-and-after data for the same home). Costs are amounts budgeted in the underwriting sheets’ setup lines (number of sheets in brackets). BBQ grill, covered deck, outdoor lounge, views and EV charger aren’t in the listing data. The amenity flags miss some features: Uncle Tom’s hot tub and the Henrys Lake Log Cabin’s sauna are in their listing text only (marked *).</p>' +
      '<h4 class="bbx-h4">What it looks like: basic to premium</h4>' + libraryHtml("bb1") +
      '<h4 class="bbx-h4">Outdoor space to look for at acquisition</h4><ul class="bbx-check">' +
      ["A flat, usable patch next to the house for the hot tub, fire pit and a table (the document prefers flat ground to steep terrain).", "A covered deck or porch, or room for a roofed hot-tub pavilion like Last Chance Hideaway’s, for snowy months.",
        "Sightlines: main windows and the hot tub facing trees, not a neighbour’s cabin.", "A driveway that can be plowed, with winter access confirmed."].map((x) => "<li>" + x + "</li>").join("") + "</ul>");


    // 5 Location
    const areaRows = s.areas.all.map((a) => {
      const L1 = BBC.loc1[a.id], a1 = area1("1BR", a.id), a2 = area1("2BR", a.id);
      return "<tr><th>" + a.area + "</th><td>" + L1.doc + "</td><td>" + a.n + ' <span class="muted">(' + a1.n + "+" + a2.n + ")</span></td><td>" + thin(a.n, K(a.median)) + "</td><td>" + thin(a.n, X(a.idx)) + "</td><td>" + thin(a.n, BBX.pct(a.topShare)) + '</td><td class="note">' + L1.read() + "</td></tr>";
    });
    const distRows = ["1BR", "2BR"].map((bk) => "<tr><th>" + bk + "</th>" + s.locs[bk].map((r) => "<td>" + thin(r.n, X(r.idx)) + ' <span class="muted">(' + r.n + ")</span></td>").join("") + "</tr>");
    h += sub("bb1", "location", 4, "Location", '<p class="subsection-lede">Every 1–2BR home, colored by how it earns against its own size. Ringed dots are the document’s references; dashed gold outlines are the market’s revenue hotspots (found on all sizes).</p>' +
      '<div class="bbx-maplayout"><div class="bbx-map" id="bb1-map"></div><div class="bbx-side">' +
      table([{ t: "Area", l: 1 }, "Document", "1–2BR homes <span class=muted>(1BR+2BR)</span>", "Median", "vs size", "Top 25%", { t: "Read", l: 1 }], areaRows, "data-table--wrap") +
      '<div class="bbx-sidecol"><p class="bbx-note">Distance to Yellowstone’s West Entrance (median vs size, homes):</p>' +
      table([{ t: "Size", l: 1 }].concat(BB.seg.bb1.locs.all.map((r) => r.loc)), distRows) + '<p class="bbx-note">Hotspots: ' + s.hot.map((x) => x.name + " " + x.n).join(" · ") + " (1–2BR homes inside each).</p></div></div></div>" +
      read('<p class="bbx-read__title">The document’s ranking holds, with one adjustment.</p><p>Macks Inn is the practical primary market for <strong>2BRs</strong> (the most stock outside the reservoir; 2BRs at ' + X(area1("2BR", "macks").idx) + "), but its 1BRs earn " + X(area1("1BR", "macks").idx) +
        ". Henrys Lake and North Island Park earn the most per home, but hold " + (area1("all", "henrys").n + area1("all", "north").n) + " 1–2BR listings between them, so a buy there is opportunistic. For 2BRs, distance pays: " + X(loc(s.locs["2BR"], "Under 25 km").idx) + " under 25 km and " + X(loc(s.locs["2BR"], "25–35 km").idx) + " at 25–35 km, against " + X(loc(s.locs["2BR"], "35 km+").idx) +
        " beyond 35 km, where " + loc(s.locs["2BR"], "35 km+").n + " of the " + s.buckets["2BR"].n + " 2BRs sit. Only " + s.hot.reduce((a, x) => a + x.n, 0) + " 1–2BR homes are inside a hotspot.</p>"));

    // 6 Guests
    const g1 = Object.assign({ label: "1BR" }, R["1BR"]), g2 = Object.assign({ label: "2BR" }, R["2BR"]), gb = Object.assign({ label: "4BR+" }, R.bb2), gA = Object.assign({ label: "1–2BR" }, R.bb1);
    h += sub("bb1", "guests", 5, "Traveller ICP and demand", '<div class="bbx-2col"><div class="bbx-card">' +
      '<h4 class="bbx-h4" style="margin-top:0">Airbnb trip tags on reviews</h4>' + tagStack("1BR", s.demo["1BR"].n + " listings", s.demo["1BR"]) + tagStack("2BR", s.demo["2BR"].n + " listings", s.demo["2BR"]) + tagStack("Whole market", BB.n + " listings", DEMOGRAPHICS.marketWide) +
      '<h4 class="bbx-h4">Who the review text says came <span class="title-note">reviews naming a party</span></h4>' + partyStack("1BR", R["1BR"]) + partyStack("2BR", R["2BR"]) +
      '<p class="bbx-note">' + R.bb1.occasionN + " 1–2BR reviews mention an anniversary, a honeymoon or romance (" + R["1BR"].occasionN + " of them at 1BR).</p></div>" +
      '<div class="bbx-card"><h4 class="bbx-h4" style="margin-top:0">What 1–2BR guests write about <span class="title-note">% of ' + R.bb1.reviews.toLocaleString() + " reviews</span></h4>" +
      mentionBars(gA, gb, [["yellowstone", "Yellowstone"], ["quiet", "Quiet, private, peaceful"], ["cozy", "Cozy, charming"], ["beds", "Beds and bedding"], ["hottub", "Hot tub"], ["kitchen", "Kitchen"], ["wildlife", "Wildlife"], ["space", "Space, room for all"], ["firepit", "Fire pit"], ["game", "Games"]]) +
      '<p class="bbx-note">Gold tick: the same share in 4BR+ reviews.</p></div></div>' +
      read("<p><strong>The “Other” share is mostly couples at 1BR, not at 2BR.</strong> In 1BR reviews that say who came, " + BBX.pct(R["1BR"].party.couple) + " are couples (" + R["1BR"].partyN.couple + " of " + R["1BR"].partyIdentified + "); in 2BR reviews, families with children are " + BBX.pct(R["2BR"].party.family) + " (" + R["2BR"].partyN.family + " of " + R["2BR"].partyIdentified + ") and couples " + BBX.pct(R["2BR"].party.couple) +
        ". So the 1BR is a couples product, and the 2BR is couples-first but family-capable: a queen or bunks in the second room and a pack ’n play.</p><p><strong>What they buy is the setting.</strong> Guests write about Yellowstone (" + BBX.pct(R.bb1.mention.yellowstone) + " of reviews), quiet and privacy (" + BBX.pct(R.bb1.mention.quiet) + ") and coziness (" + BBX.pct(R.bb1.mention.cozy) + ") far more than any amenity; the hot tub comes up in " + BBX.pct(R.bb1.mention.hottub) +
        ". That points to the document’s priorities: reach to the park, a private lot and a warm interior. Pets appear in " + BBX.pct(R.bb1.mention.pet) + " of reviews and " + BBX.pct(s.demo.all.pet) + " of trip tags: pet-friendly is a cheap extra, as the document says.</p>") +
      '<p class="caption">Review text: ' + BB.reviews.source + " (" + R.bb1.reviews.toLocaleString() + " reviews of " + R.bb1.listings + " listings; " + BBX.pct(BB.reviews.share2026JunNov) + " written June–November 2026, so winter trips are under-represented). A review “names a party” when it mentions a partner, anniversary or honeymoon (couple), children or grandchildren (family), or friends or a group. Most reviews name none, so these shares describe the reviews that do.</p>");

    // 7 Financials
    const u1 = uw1().slice().sort((a, c) => a.price - c.price);
    u1.forEach((u) => { u.notes = sheetNotes(u); });
    const G1 = BB.fin.groups.bb1;
    const screenRows = [250000, 400000, 520000].map((p) => {
      const near = u1.reduce((a, u) => (Math.abs(u.price - p) < Math.abs(a.price - p) ? u : a), u1[0]);
      const pr = Math.round(100 * BB.points.filter((x) => x.box === "bb1" && x.rev >= near.breakEven).length / s.all.n);
      return "<tr><th>" + K(p) + (p === 520000 ? " <span class=muted>(document’s ceiling)</span>" : "") + "</th><td>" + K(p * 0.2) + "</td><td>Sheet " + near.sheet + " at " + K(near.price) + ": " + K(near.breakEven) + "</td><td>" + pr + "% of 1–2BRs earn that</td></tr>";
    });
    h += sub("bb1", "financials", 6, "Financial and acquisition justification",
      '<p class="subsection-lede">The document’s targets are $70–100k revenue, a $250–400k preferred price and up to $520k “for positive cash on cash”. No sheet is labelled as a 1–2BR, but four sheets carry the couples comp set and revenue cases in this box’s range; they are shown here, with their caveats.</p>' +
      '<div class="bbx-chart" id="bb1-uw"></div>' + COC_LEGEND +
      uwTable(u1) +
      '<h4 class="bbx-h4">What each price needs</h4>' +
      table([{ t: "Purchase price", l: 1 }, "Revenue for the 20% screen", "Break-even revenue in the nearest sheet", "Share of the market at that level"], screenRows) +
      read('<p class="bbx-read__title">The $250–400k range is supported; $520k needs a top-6% cabin.</p><p>At $269k the sheets break even near ' + K(uwBy("110").breakEven) + ", about where the top quarter of 2BRs starts (" + K(s.sizeCut["2BR"].p75) + "). At $450k (sheet 108) break-even is " + K(uwBy("108").breakEven) +
        ", the 2BR top-10% line. At $529k (sheet 107) it is " + K(uwBy("107").breakEven) + ", which " + BB.points.filter((x) => x.box === "bb1" && x.rev >= uwBy("107").breakEven).length + " of " + s.all.n + " homes reach, and its mid case (" + K(uwBy("107").cases.mid.rev) +
        ") is close to the best 1–2BR in the market (" + K(s.all.max) + "). Treat $400k as the working ceiling unless a specific cabin’s own comps show $70k+. All four sheets’ comps are the same nine cabins (median " + K(G1.compsMedian) + ", " + K(G1.compsMin) + "–" + K(G1.compsMax) + "): the top of the segment, so their low cases are already competitive-tier revenue.</p>") +
      read('<p class="bbx-read__title">Before relying on these sheets</p><p>Their Property Details read ' + u1[0].beds + " BR / " + u1[0].baths + " BA (projected) while the comps are 1–2BR cabins; 107 and 108 share identical details, which the underwriting page already flags as copied. They also carry the standard large-house setup and OPEX lines (" + K(G1.setupMin) + "–" + K(G1.setupMax) + " setup, " + M(G1.opexMonthlyMin) + "–" + M(G1.opexMonthlyMax) +
        " a month OPEX), which a small cabin may not need. Sheet 111 has no down payment, and 107 is on N Pinehaven Dr. Break-even here is the sheet’s own numbers solved for zero cash flow (OPEX taken as linear between its low and mid cases).</p>", "bbx-read--warn"));

    // 8 Risks
    h += sub("bb1", "risks", 7, "Acquisition risks for this box", '<div class="bbx-risks">' + [
      ["The revenue target sits near the top of the market", "Only " + t.nAtLeastLo + " of " + s.all.n + " 1–2BRs earn $70k+. Underwrite a conservative case at the competitive band and keep the purchase price to match."],
      ["Thin comps", "Henrys Lake and North Island Park have " + area1("all", "henrys").n + " and " + area1("all", "north").n + " 1–2BR listings. Revenue evidence for a specific cabin will often rest on a handful of homes."],
      ["Winter access", "Some Island Park cabins have limited winter vehicle access. Confirm year-round road access, driveway condition and who plows (document)."],
      ["Privacy and sightlines", "Avoid cabins whose main windows or hot tub face a neighbour (document). Guests write about quiet and privacy in " + BBX.pct(R.bb1.mention.quiet) + " of reviews."],
      ["Private CC&Rs", "State law allows STRs, but private covenants can bar them. Pinehaven, Sawtelle Estates and parts of Yellowstone Acres are named in the document."],
      ["Septic, insulation and heating", "Check septic condition, insulation, heating efficiency and wildfire insurance; small cabins carry the same fixed costs over less revenue."],
    ].map((r) => '<div class="bbx-risk"><strong>' + r[0] + "</strong>" + r[1] + "</div>").join("") + "</div>");

    h += "</div>";
    sec.innerHTML = h;

    // mount charts + map
    const P = BB.points.filter((p) => p.box === "bb1");
    BBX.stripChart($("bb1-strip"), [
      { label: "1BR", sub: s.buckets["1BR"].n + " homes", pts: P.filter((p) => p.b === "1BR"), q: s.sizeCut["1BR"] },
      { label: "2BR", sub: s.buckets["2BR"].n + " homes", pts: P.filter((p) => p.b === "2BR"), q: s.sizeCut["2BR"] },
    ], { xMax: 110000, step: 10000, bands: [{ lo: 70000, hi: 100000, label: "Document target $70–100k" }], refsLabeled: true, aria: "1–2BR revenue by listing with the document's target band" });
    seasonStrip($("bb1-season"));
    BBX.uwChart($("bb1-uw"), withDx(u1), {
      xMin: 220000, xMax: 580000, xStep: 50000, yMin: 30000, yMax: 130000, yStep: 10000, screen: 0.2, height: 380,
      priceBands: [{ lo: 250000, hi: 400000, label: "Preferred $250–400k", cap: 520000, capLabel: "Document ceiling $520k" }],
      hLines: [{ v: s.buckets["2BR"].median, label: "2BR median " + K(s.buckets["2BR"].median) }, { v: s.sizeCut["2BR"].p75, label: "2BR top 25% " + K(s.sizeCut["2BR"].p75) }, { v: s.sizeCut["2BR"].p90, label: "2BR top 10% " + K(s.sizeCut["2BR"].p90) }, { v: s.all.max, label: "Best 1–2BR " + K(s.all.max) }],
      aria: "Underwriting sheets with the couples comp set: price against revenue cases",
    });
    BBX.boxMap($("bb1-map"), {
      box: "bb1", noun: "1–2BR homes", aria: "Map of 1–2BR listings", targets: u1.map((u) => Object.assign({ note: u.notes.map((n) => n.replace(/<[^>]+>/g, "")).join(" ") }, u)),
      buckets: [{ key: "1BR", label: "1BR", match: (p) => p.b === "1BR" }, { key: "2BR", label: "2BR", match: (p) => p.b === "2BR" }],
    });
  }

  // =========================================================================
  // Buy Box 2
  // =========================================================================
  function renderBox2() {
    const b = BBC.boxes.bb2, s = BB.seg.bb2, R = BB.reviews.groups, refs = BB.refs.bb2, rs = BB.refsSummary.bb2;
    const sec = $("bb2");
    const T = {}; s.docTiers.forEach((t) => (T[t.key] = t));
    const exc = BB.points.filter((p) => p.box === "bb2" && p.rev >= 150000), excRefs = exc.filter((p) => p.ref).length;
    let h = boxHead(b);

    // 1 Revenue
    h += sub("bb2", "revenue", 1, "Revenue ladder: what each level looks like",
      '<div class="bbx-stats">' +
      stat(s.all.n, "4BR+ homes (" + s.quality.good + " Good, " + s.quality.possibly + " Possibly Good data)") +
      stat(K(s.buckets["4BR"].median) + " / " + K(s.buckets["5BR+"].median), "median revenue (4BR / 5BR+)") +
      stat(M(s.buckets["4BR"].adr) + " / " + M(s.buckets["5BR+"].adr), "median ADR · occupancy " + BBX.pct(s.buckets["4BR"].occ) + " / " + BBX.pct(s.buckets["5BR+"].occ)) +
      stat(K(s.sizeCut["4BR"].p75) + " / " + K(s.sizeCut["5BR+"].p75), "top 25% for size starts (4BR / 5BR+)") +
      stat(K(s.sizeCut["4BR"].p90) + " / " + K(s.sizeCut["5BR+"].p90), "top 10% for size starts (4BR / 5BR+)") +
      stat(exc.length + " homes", "earn $150k+; " + excRefs + " are document references", "bbx-stat--gold") + "</div>" +
      '<h4 class="bbx-h4">Revenue ladder: every 4BR+ home in $10k bands</h4>' +
      '<p class="subsection-lede">All ' + s.all.n + ' 4BR+ homes in the cleaned data, split by what their photos show. Gold tags mark the document’s revenue targets. Open a band to see its homes, chalets beside the rest.</p>' +
      '<div class="bbx-ladder" id="bb2-ladder"></div>' + levelsBlock() +
      '<h4 class="bbx-h4">The document’s revenue tiers against the market</h4>' +
      table([{ t: "Document tier", l: 1 }, "Target", "Compared with", "Percentile of the target range", "Homes in the range", "Homes at or above its floor", { t: "Read", l: 1 }], [
        tierRow(T.trad4, "Realistic: around the 4BR median and a little above."), tierRow(T.chalet4, "The competitive tier: design, amenities and a good location together."),
        tierRow(T.big5, "Upper-middle to competitive for 5BR+."), tierRow(T.exc, "The top tenth; " + excRefs + " of the " + exc.length + " are the document’s references. Not an underwriting case."),
      ], "data-table--wrap") +
      '<h4 class="bbx-h4">Capacity: bathrooms, sleeping and size</h4>' +
      table(CAP_HEAD, capRows([Object.assign({ label: "4BR with 2.5+ baths", hi: true }, s.bathSpec.by["4BR"].in), Object.assign({ label: "4BR with under 2.5" }, s.bathSpec.by["4BR"].out), Object.assign({ label: "5BR+ with 2.5+ baths", hi: true }, s.bathSpec.by["5BR+"].in), Object.assign({ label: "5BR+ with under 2.5" }, s.bathSpec.by["5BR+"].out)]
        .concat(s.sleeps["4BR"].map((r) => Object.assign({}, r, { label: "4BR · " + r.label.toLowerCase() }))).concat(s.sleeps["5BR+"].filter((r) => r.n >= 5).map((r) => Object.assign({}, r, { label: "5BR+ · " + r.label.toLowerCase() })))
        .concat([Object.assign({ label: "5BR (all)" }, s.buckets["5BR"]), Object.assign({ label: "6BR+ (all)" }, s.buckets["6BR+"])]))) +
      read("<p><strong>The data backs the 2.5+ bath preference and the 12–16+ sleeping target.</strong> 4BRs with 2.5+ baths earn " + X(s.bathSpec.by["4BR"].in.idx) + " their size’s median against " + X(s.bathSpec.by["4BR"].out.idx) + " with fewer; none of the " + s.bathSpec.out.n +
        " 4BR+ homes with under 2.5 baths is in the top 10% for its size. 5BR+ homes that sleep 16+ earn " + X(s.sleeps["5BR+"][3].idx) + " against " + X(s.sleeps["5BR+"][2].idx) + " at 14–15. <strong>More bedrooms are not automatically more revenue:</strong> 6BR+ homes earn a median " + K(s.buckets["6BR+"].median) + " (" + X(s.buckets["6BR+"].idx) + ") on " + BBX.pct(s.buckets["6BR+"].occ) + " occupancy, below 5BRs (" + K(s.buckets["5BR"].median) + ").</p>") +
      '<p class="caption">Season: the same Yellowstone-summer curve as Buy Box 1 (see <a href="#bb1-revenue">When guests come</a>). Large homes depend on it more: 5BR+ fill ' + BBX.pct(s.buckets["5BR+"].occ) + " of nights against " + BBX.pct(s.buckets["4BR"].occ) + " for 4BRs, so peak weeks, holidays and reunions carry the year; winter groups need trailer parking and plowed access.</p>");

    // 2 Design and features
    h += sub("bb2", "design", 2, "Design and features", styleBlock() + featureCols("bb2") +
      '<h4 class="bbx-h4">Achievable comps: ordinary or dated homes in the top quarter <span class="title-note">value-add evidence</span></h4>' + valueAddBlock("bb2") +
      '<h4 class="bbx-h4">The document’s 13 references</h4>' + refsTable(refs));

    // 3 Amenities
    const cols2 = ["4BR", "5BR+"].map((bk) => ({ head: bk + ": top 25% vs rest · with / without", cell: (f) => { const a = amen(s.amen[bk], f); return "<td>" + miniBars(a.prevTop, a.prevRest) + "<br>" + thin(a.nWith, X(a.idxWith)) + " / " + X(a.idxWithout) + ' <span class="muted">(' + a.nWith + " of " + a.n + ")</span></td>"; } }));
    const t10 = s.top10;
    h += sub("bb2", "amenities", 3, "Amenities and outdoor space", '<p class="subsection-lede">The evidence first, compared within 4BR and within 5BR+ separately, then what each amenity looks like at strong 4BR+ homes, from a basic set-up to a premium one.</p>' + amenTable(BBC.amen2, cols2) +
      '<h4 class="bbx-h4">The document’s “top 10 revenue comps” figures, checked</h4>' +
      table([{ t: "Claim in the document", l: 1 }, "Document", "The ten highest-earning 4BR+ homes"], [
        ["Private hot tub", "100%", t10.hot_tub + " of 10"], ["Fire pit", "90%", t10.fire_pit + " of 10"], ["Lake access", "50%", t10.lake_access + " of 10"], ["Waterfront", "20%", t10.waterfront + " of 10"],
        ["Families with children (average review share)", "≈46%", BBX.pct(t10.kids, 1)], ["Groups (average review share)", "≈37%", BBX.pct(t10.group, 1)], ["Pet travellers", "≈2%", BBX.pct(t10.pet, 1)]].map((r) => "<tr><th>" + r[0] + "</th><td>" + r[1] + '</td><td class="num-strong">' + r[2] + "</td></tr>")) +
      '<p class="caption">All seven figures match the data (top 10 = the ten 4BR+ homes with the highest revenue potential, ' + K(t10.minRev) + " and up; " + Object.entries(t10.areas).map((a) => a[1] + " " + a[0]).join(", ") + "). Cost column: amounts budgeted in the underwriting sheets. BBQ grill, arcade games, covered deck, outdoor lounge, views and EV charger are not in the listing data.</p>" +
      '<h4 class="bbx-h4">What it looks like: basic to premium</h4>' + libraryHtml("bb2") +
      '<h4 class="bbx-h4">Outdoor space to look for at acquisition</h4><ul class="bbx-check">' +
      ["A deck or covered patio big enough for 12+ at one table, plus lounge seating.", "Flat ground for lawn games; a sport court only if the lot already allows it.", "Parking for four or more vehicles plus boats and snowmobile trailers (document).",
        "Snow storage, a plowable drive and year-round road access.", "A garage or basement that can become a game room.", "Wooded surroundings or views; manicured lawns and costly landscaping aren’t needed (document)."].map((x) => "<li>" + x + "</li>").join("") + "</ul>");


    // 5 Location
    const ar = s.areas["4BR"].map((a) => {
      const L2 = BBC.loc2[a.id], c = area2("5BR+", a.id);
      return "<tr><th>" + a.area + "</th><td>" + L2.doc + "</td><td>" + thin(a.n, X(a.idx)) + ' <span class="muted">(' + a.n + ")</span></td><td>" + thin(c.n, X(c.idx)) + ' <span class="muted">(' + c.n + ')</span></td><td class="note">' + L2.read() + "</td></tr>";
    });
    const hotRows = s.hot.all.map((x) => "<tr><th>" + x.name + "</th><td>" + (s.hot["4BR"].find((y) => y.id === x.id).n) + "</td><td>" + (s.hot["5BR+"].find((y) => y.id === x.id).n) + "</td><td>" + thin(x.n, X(x.idx)) + "</td></tr>");
    const distRows = ["4BR", "5BR+"].map((bk) => "<tr><th>" + bk + "</th>" + s.locs[bk].map((r) => "<td>" + thin(r.n, X(r.idx)) + ' <span class="muted">(' + r.n + ")</span></td>").join("") + "</tr>");
    const u2 = uw2().slice().sort((a, c) => a.price - c.price);
    u2.forEach((u) => { u.notes = sheetNotes(u); });
    const res4L = u2.filter((u) => u.area === "Island Park Reservoir" && u.beds === 4), res4 = res4L.length;
    h += sub("bb2", "location", 4, "Location", '<p class="subsection-lede">Every 4BR+ home by performance for its size, the document’s references (ringed), the revenue hotspots and the underwritten targets (diamonds, colored by mid-case cash on cash).</p>' +
      '<div class="bbx-maplayout"><div class="bbx-map" id="bb2-map"></div><div class="bbx-side">' +
      table([{ t: "Area", l: 1 }, "Document", "4BR vs size <span class=muted>(homes)</span>", "5BR+ vs size", { t: "Read", l: 1 }], ar, "data-table--wrap") +
      '<div class="bbx-sidecol">' + table([{ t: "Hotspot", l: 1 }, "4BR", "5BR+", "4BR+ vs size"], hotRows) +
      '<p class="bbx-note">Distance to the West Entrance (median vs size, homes):</p>' + table([{ t: "Size", l: 1 }].concat(s.locs.all.map((r) => r.loc)), distRows) + "</div></div></div>" +
      read('<p class="bbx-read__title">The document’s split holds: Henrys Lake east for 4BRs, the reservoir’s pockets for 5BR+.</p><p>4BRs earn more closer to the park (' + X(loc(s.locs["4BR"], "Under 25 km").idx) + " under 25 km), almost all of it from Henrys Lake (" + X(area2("4BR", "henrys").idx) + ", " + area2("4BR", "henrys").n + " homes, " + BBX.pct(area2("4BR", "henrys").topShare) + " in their size’s top 25%). For 5BR+ distance hardly matters; the premium is in Henrys Lake east and the reservoir’s south shore (" +
        X(s.hot["5BR+"].find((x) => x.id === "res-south").idx) + ", " + s.hot["5BR+"].find((x) => x.id === "res-south").n + " homes). The rest of the reservoir is not premium for either size. Henrys Lake’s lead rests on " + area2("all", "henrys").n + " homes: consistent, but expect little inventory.</p>" +
        "<p><strong>The pipeline and the evidence point to different places.</strong> None of the " + u2.length + " sheets sits inside a hotspot, and " + res4 + " of the 4BR sheets are in the reservoir area, where 4BRs earn " + X(area2("4BR", "reservoir").idx) + " their size’s median and " + BBX.pct(area2("4BR", "reservoir").topShare) + " reach the top quarter. Their mid cases (" + K(Math.min(...res4L.map((u) => u.cases.mid.rev))) + "–" + K(Math.max(...res4L.map((u) => u.cases.mid.rev))) + ") sit at or near the 4BR top-quarter line (" + K(s.sizeCut["4BR"].p75) + "), so check that their comps are reservoir homes of the same quality.</p>"));

    // 6 Guests
    const g4 = Object.assign({ label: "4BR" }, R["4BR"]), g5 = Object.assign({ label: "5BR+" }, R["5BR+"]), g12 = Object.assign({ label: "1–2BR" }, R.bb1), gB = Object.assign({ label: "4BR+" }, R.bb2);
    h += sub("bb2", "guests", 5, "Traveller ICP and demand", '<div class="bbx-2col"><div class="bbx-card">' +
      '<h4 class="bbx-h4" style="margin-top:0">Airbnb trip tags on reviews</h4>' + tagStack("4BR", s.demo["4BR"].n + " listings", s.demo["4BR"]) + tagStack("5BR+", s.demo["5BR+"].n + " listings", s.demo["5BR+"]) + tagStack("Whole market", BB.n + " listings", DEMOGRAPHICS.marketWide) +
      '<h4 class="bbx-h4">Who the review text says came <span class="title-note">reviews naming a party</span></h4>' + partyStack("4BR", R["4BR"]) + partyStack("5BR+", R["5BR+"]) +
      '<p class="bbx-note">Reunions, grandparents, extended or several families: ' + BBX.pct(R["4BR"].mention.multi, 1) + " of 4BR reviews and " + BBX.pct(R["5BR+"].mention.multi, 1) + " of 5BR+ reviews (" + BBX.pct(R.bb1.mention.multi, 1) + " at 1–2BR).</p></div>" +
      '<div class="bbx-card"><h4 class="bbx-h4" style="margin-top:0">What 4BR+ guests write about <span class="title-note">% of ' + R.bb2.reviews.toLocaleString() + " reviews</span></h4>" +
      mentionBars(gB, g12, [["yellowstone", "Yellowstone"], ["space", "Space, room for all, bunks"], ["hottub", "Hot tub"], ["quiet", "Quiet, private, peaceful"], ["kitchen", "Kitchen, dining table"], ["kids", "Kids and grandkids"], ["friends", "Friends, groups"], ["game", "Games, game room"], ["cozy", "Cozy, charming"], ["water", "Lake, river, fishing, boats"], ["firepit", "Fire pit"]]) +
      '<p class="bbx-note">Gold tick: the same share in 1–2BR reviews.</p></div></div>' +
      read("<p><strong>Families first, groups second.</strong> In reviews that say who came, families are " + BBX.pct(R["4BR"].party.family) + " at 4BR and " + BBX.pct(R["5BR+"].party.family) + " at 5BR+; friends and groups rise to " + BBX.pct(R["5BR+"].party.friends) + " at 5BR+. Multi-family and multi-generational trips are visible and grow with size. Couples barely appear (" + BBX.pct(R.bb2.party.couple) + ").</p>" +
        "<p><strong>What that means for the house.</strong> Space and sleeping arrangements come up in " + BBX.pct(R.bb2.mention.space) + " of 4BR+ reviews (" + BBX.pct(R.bb1.mention.space) + " at 1–2BR), the kitchen and table in " + BBX.pct(R.bb2.mention.kitchen) + ", games in " + BBX.pct(R.bb2.mention.game) +
        ": capacity, bathrooms, a table for everyone and a place for the kids, as the document says. Pets are a minor segment (" + BBX.pct(s.demo.all.pet) + " of trip tags), so pet-friendly is optional.</p>") +
      '<p class="caption">Same method and caveats as Buy Box 1: ' + R.bb2.reviews.toLocaleString() + " reviews of " + R.bb2.listings + " listings, mostly June–November 2026, so winter snowmobile groups are under-represented (winter words appear in " + BBX.pct(R.bb2.mention.winter, 1) + ").</p>");

    // 7 Financials
    const G2 = BB.fin.groups.bb2;
    const bandCols = { trad4: "Traditional 4BR", chalet4: "4BR chalet", big5: "5BR+" };
    const ok = u2.filter((u) => !u.noDown);
    const hiY = ok.filter((u) => u.yieldMid >= 16), loY = ok.filter((u) => u.yieldMid < 15);
    const rng = (arr, f) => BBX.pct(Math.min(...arr.map(f)), 1) + "–" + BBX.pct(Math.max(...arr.map(f)), 1);
    const envRows = s.docTiers.slice(0, 3).map((t) => "<tr><th>" + t.label + "</th><td>" + K(t.rev[0]) + "–" + K(t.rev[1]) + "</td><td>" + K(t.price[0]) + "–" + K(t.price[1]) + "</td><td>up to " + K(t.rev[0] * 5) + "–" + K(t.rev[1] * 5) + "</td><td>" + K(t.price[1] * 0.2) + "</td></tr>");
    h += sub("bb2", "financials", 6, "Financial and acquisition justification",
      '<p class="subsection-lede">The ' + u2.length + " sheets on 4–5BR homes, from their own inputs and results, with the document’s price bands across the top and the market’s medians as reference lines.</p>" +
      '<div class="bbx-chart" id="bb2-uw"></div>' + COC_LEGEND + uwTable(u2, bandCols) +
      '<h4 class="bbx-h4">What the document’s price bands imply</h4>' +
      table([{ t: "Document tier", l: 1 }, "Revenue target", "Price band", "Price the target supports at the 20% screen", "Revenue the top of the band needs"], envRows) +
      read('<p class="bbx-read__title">Price discipline decides the outcome more than the tier.</p><p>Every mid case is positive, but the spread is wide. Sheets whose mid revenue is 16%+ of price reach ' + rng(hiY, (u) => u.cases.mid.coc) + " mid-case CoC; the three priced at $750k+ with mid revenue under 15% of price reach " + rng(loY, (u) => u.cases.mid.coc) +
        ". Break-even revenue for the $650–755k sheets is " + K(uwBy("115").breakEven) + "–" + K(uwBy("122").breakEven) + ", above the 4BR median (" + K(s.buckets["4BR"].median) + ") and around the 5BR+ median (" + K(s.buckets["5BR+"].median) + "); their low cases sit near break-even (low-case CoC " + rng(ok.filter((u) => u.price >= 600000), (u) => u.cases.low.coc) + ").</p>" +
        "<p>Only sheet 116 (a 5BR at " + K(uwBy("116").price) + ") clears the 20% screen at mid, and it is priced below the document’s 5BR+ band. The upper ends of the bands ($700k, $850k, $1M) need revenue above each tier’s own target to pass the screen, so read them as ceilings for exceptional homes, not as normal buying ranges.</p>") +
      read('<p class="bbx-read__title">Inputs to keep in view</p><p>Setup runs ' + K(G2.setupMin) + "–" + K(G2.setupMax) + " per sheet (furnishing plus upgrades such as hot tub, sauna and game-room conversions) and OPEX " + M(G2.opexMonthlyMin) + "–" + M(G2.opexMonthlyMax) + " a month. Financing is 10% down at 7.5% over 30 years on every sheet except 117, which has no down payment and no comps. Sheet 127 (3506 Glen Tree Dr, " + K(uwBy("127", "3506").price) +
        ") could not be placed on the map. Revenue cases are the sheets’ own; comps are linked on the underwriting page.</p>", "bbx-read--warn"));

    // 8 Risks
    h += sub("bb2", "risks", 7, "Acquisition risks for this box", '<div class="bbx-risks">' + [
      ["Septic and legal occupancy", "Idaho sizes septic systems by bedroom count, not by the 14–16 guests these homes market. Fremont County’s old permit put 16–30 guests in its own class with septic inspections; verify approved occupancy before adding bunks (document)."],
      ["Paying for the wrong location", "Reservoir 4BRs outside the pockets earn below typical; the premium sits in Henrys Lake east and the south shore. Check where a target’s comps actually are."],
      ["High fixed costs", "Large cabins carry " + M(G2.opexMonthlyMin) + "–" + M(G2.opexMonthlyMax) + " a month of OPEX in the sheets. Check insulation, heating, roof and wildfire insurance (document)."],
      ["Parking and winter access", "Groups arrive in several vehicles and with trailers; confirm parking, snow removal and year-round road access (document)."],
      ["Private CC&Rs", "Verify STR eligibility parcel by parcel, even without an HOA. Avoid Forest Service leasehold cabins with commercial-use limits (document)."],
      ["Bigger is not always better", "6BR+ homes earn less than 5BRs and fill " + BBX.pct(s.buckets["6BR+"].occ) + " of nights. Extra bedrooms need the bathrooms and common space to match."],
    ].map((r) => '<div class="bbx-risk"><strong>' + r[0] + "</strong>" + r[1] + "</div>").join("") + "</div>");

    h += "</div>";
    sec.innerHTML = h;

    const P = BB.points.filter((p) => p.box === "bb2");
    BBX.ladder($("bb2-ladder"), { targets: [{ lo: 80000, hi: 100000, label: "Trad. 4BR target", size: "4BR" }, { lo: 100000, hi: 130000, label: "4BR chalet target", size: "4BR" }, { lo: 110000, hi: 150000, label: "5BR+ target", size: "5BR+" }, { lo: 150000, hi: null, label: "Exceptional", size: "all" }] });
    BBX.uwChart($("bb2-uw"), withDx(u2), {
      xMin: 380000, xMax: 1020000, xStep: 100000, yMin: 60000, yMax: 160000, yStep: 10000, screen: 0.2, height: 440,
      priceBands: [{ lo: 400000, hi: 700000, label: "Traditional 4BR $400–700k" }, { lo: 500000, hi: 850000, label: "4BR chalet $500–850k" }, { lo: 600000, hi: 1000000, label: "5BR+ $600k–$1M" }],
      hLines: [{ v: s.buckets["4BR"].median, label: "4BR median " + K(s.buckets["4BR"].median) }, { v: s.buckets["5BR+"].median, label: "5BR+ median " + K(s.buckets["5BR+"].median) }, { v: s.sizeCut["4BR"].p75, label: "4BR top 25% " + K(s.sizeCut["4BR"].p75) }, { v: s.sizeCut["5BR+"].p75, label: "5BR+ top 25% " + K(s.sizeCut["5BR+"].p75) }],
      aria: "Underwriting sheets for 4–5BR homes: price against revenue cases",
    });
    BBX.boxMap($("bb2-map"), {
      box: "bb2", noun: "4BR+ homes", aria: "Map of 4BR+ listings", targets: u2.map((u) => Object.assign({ note: u.notes.map((n) => n.replace(/<[^>]+>/g, "")).join(" ") }, u)),
      buckets: [{ key: "4BR", label: "4BR", match: (p) => p.b === "4BR" }, { key: "5BR", label: "5BR", match: (p) => p.b === "5BR" }, { key: "6BR+", label: "6BR+", match: (p) => p.b === "6BR+" }],
    });
  }
  function tierRow(t, readTxt) {
    return "<tr><th>" + t.label + "</th><td>" + K(t.rev[0]) + (t.rev[1] ? "–" + K(t.rev[1]) : "+") + "</td><td>" + (t.bucket === "4BR+" ? "all 4BR+" : t.bucket + " homes") + " (" + t.n + ")</td><td>" + ord(t.pctLo) + (t.pctHi != null ? "–" + ord(t.pctHi) : " and up") + "</td><td>" + t.nInBand + "</td><td>" + t.nAtLeastLo + '</td><td class="note">' + readTxt + "</td></tr>";
  }
  function qOf(pts) {
    const v = pts.map((p) => p.rev).sort((a, b) => a - b);
    const q = (f) => { const i = (v.length - 1) * f, lo = Math.floor(i), hi = Math.ceil(i); return v[lo] + (v[hi] - v[lo]) * (i - lo); };
    return { p25: q(0.25), median: q(0.5), p75: q(0.75), p90: q(0.9) };
  }
  function withDx(arr) {
    const seen = {};
    return arr.map((u) => { const k = u.price; seen[k] = (seen[k] || 0) + 1; return Object.assign({}, u, { price: u.price + (seen[k] - 1) * 7000, flagGlyph: u.noDown ? "*" : "" }); });
  }
  function seasonStrip(host) {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], S = DEST_SEASON;
    host.innerHTML = '<div class="dest-strip">' + months.map((m, i) => '<div class="dest-strip__m dest-strip__m--' + S.months[i] + '">' + (S.marks && S.marks[i] ? "<small>" + S.marks[i] + "</small>" : "") + "<span>" + m + "</span></div>").join("") + "</div>" +
      '<div class="dest-strip__legend">' + S.legend.map((l) => '<span class="dest-key-item"><span class="dest-key dest-key--' + l[0] + '"></span>' + l[1] + "</span>").join("") + "</div>" +
      '<p class="caption">' + S.caption + " (From the market page’s Section 4.)</p>";
  }

  // =========================================================================
  // Justification + regulations
  // =========================================================================
  function renderJustification() {
    const s1 = BB.seg.bb1, s2 = BB.seg.bb2;
    const item = (t, li) => '<div class="bbx-just__item"><h3>' + t + "</h3><ul>" + li.map((x) => "<li>" + x + "</li>").join("") + "</ul></div>";
    $("just-body").innerHTML = '<div class="bbx-just">' +
      item("Why these two", [
        "They sit at the two ends of the market, where Island Park behaves differently: couples at 1–2BR, families and groups at 4BR+, with different location effects and a different standard kit.",
        "Both can be bought at prices the underwriting shows can work: about $250–400k for a couples cabin (break-even near the 2BR top quarter), and $424–755k for the 4–5BR sheets that reach 6%+ mid-case cash on cash.",
        "The 3BR middle (63 homes) is left out on purpose; this page doesn’t add a third box.",
      ]) +
      item("Where the opportunities are", [
        "Couples Retreat: 2BRs within 35 km of the West Entrance, Macks Inn first for supply; Henrys Lake and North Island Park when one comes up.",
        "Large Houses: 4BRs in Henrys Lake east and the north end of the corridor; 5BR+ in the reservoir’s south shore and northeast arm.",
        "Not the reservoir at large for 4BRs (" + X(area2("4BR", "reservoir").idx) + "), and not Last Chance & Harriman for either box.",
        "Value-add: ordinary or dated 4BR+ homes reach the top quarter in Henrys Lake and the hotspots (" + BB.vaStats.bb2.prime.top + " of " + BB.vaStats.bb2.prime.n + "), almost never elsewhere (" + BB.vaStats.bb2.rest.top + " of " + BB.vaStats.bb2.rest.n + "); outside those pockets, price in a full interior update.",
      ]) +
      item("What separates the winners", [
        "Capacity matched to the guest: 1–2BRs with a second bath or room for 7+ earn " + X(s1.outSpec.idx) + " their size’s median against " + X(s1.inSpec.idx) + " inside the stated spec; at 4–5BR, 2.5+ baths and 12–16 sleeps are what lift a home from the $80k band to $100k+.",
        "Finish matters at 4BR+, not at 1–2BR: updated 4BR+ interiors earn " + X(BB.finishPerf.bb2.updated.idx) + " against " + X(BB.finishPerf.bb2.dated.idx) + " for dated ones, while 1–2BR finishes make no measurable difference.",
        "The outdoor scene: hot tub and fire pit as standard; a sauna at 4BR; a game room at 5BR+. A chalet shell adds something at 4BR only (" + X(BB.styleCmp.chalet.by["4BR"].idx) + " against " + X(BB.styleCmp.other.by["4BR"].idx) + "); waterfront isn’t needed.",
      ]) +
      item("Major risks", [
        "Targets above typical: the Couples Retreat’s $70k floor is the " + ord(s1.target.pctLo) + " percentile; underwrite conservative cases at the competitive band.",
        "Thin samples: Henrys Lake has " + area2("all", "henrys").n + " 4BR+ and " + area1("all", "henrys").n + " 1–2BR listings, so its premium is consistent but hard to buy.",
        "Private CC&Rs, septic capacity against marketed occupancy, winter access, and summer-heavy demand.",
        "Data limits: Revenue Potential is modelled Airbnb revenue for the trailing year, not owner-reported income; " + (s1.quality.possibly + s2.quality.possibly) + " of the " + (s1.all.n + s2.all.n) + " homes in the two boxes are “Possibly Good” data.",
      ]) + "</div>";
    const R = STR_REGULATIONS.primary;
    $("just-regs").innerHTML = '<div class="bbx-card bbx-regs"><div><p><span class="bbx-tier">● ' + R.tier + "</span> " + E(R.badge) + "</p><p>" + R.tierNote + "</p>" +
      '<p class="bbx-note">From the market page’s <a href="index.html#regulations">Section 6: STR Regulations</a> (verified 2026-09-17), which carries the sources.</p></div><div><strong>What it means for each box</strong><ul>' +
      "<li>No permit, cap or owner-occupancy rule for either box; Airbnb and Vrbo remit the 8% lodging taxes.</li>" +
      "<li><strong>Private covenants are the real gate.</strong> The document names Pinehaven and Sawtelle Estates as restricted and Yellowstone Acres as STR-eligible on select lots only (not independently checked here). Sheet 107 is on N Pinehaven Dr.</li>" +
      "<li>Large houses: septic is sized by bedrooms, so confirm approved occupancy before marketing 14–16 guests.</li>" +
      "<li>Avoid Forest Service leasehold cabins with commercial-use restrictions (document).</li></ul></div></div>";
  }

  function renderFooter() {
    $("bbx-footer").innerHTML = "Island Park, ID buy boxes · market data: IslandPark - ID - Iqbal.xlsx, Cleaned_Data (snapshot " + BB.snapshot + "), " + BB.n + " entire homes; Revenue Potential is the data provider’s modelled annual Airbnb revenue, not realised owner income. " +
      "“For its size” compares each home with the median of its bedroom bucket (1BR, 2BR, 3BR, 4BR, 5BR+), as on the market page. Underwriting: Island Park Underwriting Iqbal.xlsx (13 sheets, 2026-11-29). Design references and their photos: the Airbnb listings linked in BuyBox-Island Park.docx (photos fetched 2026-12-01 for internal research). " +
      "Reviews: " + BB.reviews.source + "; only aggregate counts are shown. Built " + BB.generated + ".";
  }

  function initLightbox() {
    document.addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-lightbox]");
      if (!b) return;
      openLightbox(b.getAttribute("data-lightbox"), b.querySelector("img") ? b.querySelector("img").alt : "", E(b.getAttribute("data-caption") || ""));
    });
    const lb = document.getElementById("lightbox");
    lb.addEventListener("click", (e) => { if (e.target === lb) closeLightbox(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && lb.classList.contains("lightbox--open")) closeLightbox(); });
  }
  function initNav() {
    const links = Array.from(document.querySelectorAll(".site-nav a[href^='#']"));
    const targets = links.map((l) => ({ l, s: document.querySelector(l.getAttribute("href")) })).filter((t) => t.s && !/^#bb[12]$/.test(t.l.getAttribute("href")));
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((l) => l.classList.remove("site-nav__link--active"));
      const m = targets.find((t) => t.s === e.target);
      if (m) m.l.classList.add("site-nav__link--active");
    }), { rootMargin: "-40% 0px -55% 0px" });
    targets.forEach((t) => io.observe(t.s));
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderHero(); renderDoc(); renderOverview(); renderPicker(); renderBox1(); renderBox2(); renderJustification(); renderFooter(); initLightbox(); initNav(); initBoxLinks();
    const start = boxOf(location.hash) || "bb1";
    showBox(start);
    if (location.hash && location.hash.length > 1) { const t = document.querySelector(location.hash); if (t) setTimeout(() => t.scrollIntoView(), 200); }
  });
})();
