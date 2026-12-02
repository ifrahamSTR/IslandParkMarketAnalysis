/**
 * Buy Boxes page: one Leaflet map per buy box.
 * Listings of the box's bedroom sizes, colored by performance for their size
 * (the market page's classes); the DOCX design references ringed; the four
 * revenue hotspots (market_common.hotspots, as on the underwriting map); lake
 * outlines; Yellowstone's West Entrance with the 25 / 35 km bands; and, where
 * a box has them, the underwritten acquisition targets colored by mid-case CoC.
 * Data: BB.points / BB.geo / BB.uw from js/buybox_data.js.
 */
(function () {
  const ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services/";
  const BASE = {
    topo: () => L.tileLayer(ESRI + "World_Topo_Map/MapServer/tile/{z}/{y}/{x}", { maxZoom: 18, attribution: "Tiles &copy; Esri (World Topographic Map)" }),
    sat: () => L.layerGroup([
      L.tileLayer(ESRI + "World_Imagery/MapServer/tile/{z}/{y}/{x}", { maxZoom: 18, attribution: "Tiles &copy; Esri, Maxar, Earthstar Geographics" }),
      L.tileLayer(ESRI + "Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}", { maxZoom: 18 })]),
  };
  const AREA_NAME = {};

  function popupHtml(p, cfg) {
    const P = BBX.PERF[p.perf], lk = BB.look[p.id] || {};
    const styleTxt = cfg.styleLabel ? cfg.styleLabel(p) : lk.style && lk.style !== "unclassified" ? BBX.STYLE[lk.style].label : null;
    const fl = p.f.filter((f) => ["hot_tub", "fire_pit", "outdoor_dining_area", "sauna", "game_room", "pool_table", "pickleball", "lake_access", "waterfront"].includes(f))
      .map((f) => BB.flagLabel[f].replace(" (listed)", "")).join(" · ");
    return '<div class="bbx-pop">' +
      (cfg.isRef(p) ? '<div class="bbx-pop__ref">' + (cfg.refTag ? cfg.refTag(p) : "Document reference · DOCX “" + BBX.esc(p.docLabel) + "”") + "</div>" : "") +
      '<a class="bbx-pop__t" href="https://www.airbnb.com/rooms/' + p.id + '" target="_blank" rel="noopener">' + BBX.esc(BBX.displayName(p)) + " ↗</a>" +
      (cfg.isRef(p) && BBC.names[p.id] ? '<div class="bbx-pop__muted">' + BBX.esc(BBC.names[p.id].desc) + "</div>" : "") +
      (styleTxt ? '<div class="bbx-pop__muted">Photos: ' + styleTxt.toLowerCase() + (lk.finish ? ", " + BBX.FINISH[lk.finish].toLowerCase() : "") + "</div>" : "") +
      '<div class="bbx-pop__rev"><strong>' + BBX.money(p.rev) + "</strong> revenue potential</div>" +
      "<div>" + BBX.money(p.adr) + " ADR · " + p.occ + "% occupancy</div>" +
      "<div>" + p.br + " BR · " + p.ba + " BA · sleeps " + p.sl + "</div>" +
      '<div><span class="bbx-dot" style="--c:' + P.color + '"></span>' + P.label + " · " + BBX.x(p.vs) + " its size’s median</div>" +
      '<div class="bbx-pop__muted">' + BBX.esc(AREA_NAME[p.area] || p.area) + " · " + p.ys + " km to the West Entrance" + (p.hot ? " · in the " + BBX.esc(BB.geo.hotspots.find((h) => h.id === p.hot).name) + " hotspot" : "") + "</div>" +
      (fl ? '<div class="bbx-pop__muted">Listed: ' + fl + "</div>" : "") +
      '<div class="bbx-pop__muted">' + p.q + " data · " + (p.rt || "–") + "★ · " + (p.nr || 0) + " reviews</div></div>";
  }

  function targetHtml(s) {
    const c = s.cases;
    return '<div class="bbx-pop"><div class="bbx-pop__ref">Underwriting sheet ' + s.sheet + "</div>" +
      '<a class="bbx-pop__t" href="underwritten.html#p=' + encodeURIComponent(s.id) + '">' + BBX.esc(s.address) + " →</a>" +
      '<div class="bbx-pop__rev"><strong>' + BBX.money(s.price) + "</strong> · " + (s.beds || "?") + " BR / " + (s.baths || "?") + " BA on the sheet</div>" +
      ["low", "mid", "high"].map((k) => "<div>" + { low: "Low", mid: "Mid", high: "High" }[k] + " " + BBX.k(c[k].rev) + " → CoC " + BBX.pct(c[k].coc, 1) + "</div>").join("") +
      '<div class="bbx-pop__muted">Break-even ≈ ' + BBX.k(s.breakEven) + " · " + (s.compsN || 0) + " comps, median " + BBX.k(s.compsMedian) + "</div>" +
      (s.note ? '<div class="bbx-pop__warn">' + s.note + "</div>" : "") + "</div>";
  }

  BBX.boxMap = function (host, cfg) {
    BB.areas.forEach((a) => (AREA_NAME[a.id] = a.name));
    cfg.isRef = cfg.isRef || ((p) => !!p.ref);
    const pts = BB.points.filter(cfg.match || ((p) => p.box === cfg.box));
    const state = { buckets: new Set(cfg.buckets.map((b) => b.key)), perf: new Set(Object.keys(BBX.PERF)), refsOnly: false, hot: true, targets: !!(cfg.targets && cfg.targets.length), base: "topo" };

    host.innerHTML =
      '<div class="bbx-map__bar">' +
      '<div class="bbx-chips" data-k="buckets">' + cfg.buckets.map((b) => '<button type="button" class="bbx-chip is-on" data-v="' + b.key + '">' + b.label + ' <span class="muted">' + pts.filter((p) => b.match(p)).length + "</span></button>").join("") + "</div>" +
      '<div class="bbx-chips" data-k="perf">' + Object.entries(BBX.PERF).map(([k, P]) => '<button type="button" class="bbx-chip is-on" data-v="' + k + '"><span class="bbx-dot" style="--c:' + P.color + '"></span>' + P.short + "</button>").join("") + "</div>" +
      '<div class="bbx-chips" data-k="toggles">' +
      '<button type="button" class="bbx-chip" data-v="refsOnly"><span class="bbx-dot bbx-dot--ref"></span>References only</button>' +
      '<button type="button" class="bbx-chip is-on" data-v="hot"><span class="bbx-swatch bbx-swatch--hot"></span>Hotspots</button>' +
      (cfg.targets && cfg.targets.length ? '<button type="button" class="bbx-chip is-on" data-v="targets"><span class="bbx-swatch bbx-swatch--target"></span>Underwritten</button>' : "") +
      '<button type="button" class="bbx-chip bbx-chip--base" data-v="base">Satellite</button>' +
      "</div></div>" +
      '<div class="bbx-map__canvas" tabindex="0" aria-label="' + BBX.esc(cfg.aria) + '"></div>' +
      '<div class="bbx-map__foot"><span class="bbx-map__count"></span><span class="bbx-map__hint">Click a dot for the listing; scroll-zoom turns on after you click the map.</span></div>';
    const canvas = host.querySelector(".bbx-map__canvas");
    const map = L.map(canvas, { scrollWheelZoom: false, zoomControl: true, attributionControl: true, zoomSnap: 0.25, zoomDelta: 0.5 });
    let base = BASE.topo().addTo(map);
    map.on("click focus", () => map.scrollWheelZoom.enable());
    map.on("mouseout", () => map.scrollWheelZoom.disable());

    // lakes
    BB.geo.lakes.forEach((lk) => L.polygon(lk.rings, { color: "#5b8fb6", weight: 1, fillColor: "#9cc3dd", fillOpacity: 0.35, interactive: false }).addTo(map));
    // West Entrance + distance bands
    const A = BB.geo.anchor;
    A.breaksKm.forEach((km) => {
      L.circle([A.lat, A.lng], { radius: km * 1000, color: "#7a4b3a", weight: 1.2, dashArray: "6 6", fill: false, interactive: false }).addTo(map);
      const lab = L.latLng(A.lat - km / 111 + 0.012, A.lng);
      L.marker(lab, { interactive: false, icon: L.divIcon({ className: "bbx-ring-label", html: km + " km", iconSize: null }) }).addTo(map);
    });
    L.marker([A.lat, A.lng], { icon: L.divIcon({ className: "bbx-anchor", html: "<span></span><b>Yellowstone West Entrance</b>", iconSize: null }), keyboard: false }).addTo(map);
    BB.geo.communities.filter((c) => /Macks Inn|Last Chance|Island Park|Staley/.test(c.name)).forEach((c) =>
      L.marker([c.lat, c.lng], { interactive: false, icon: L.divIcon({ className: "bbx-place", html: BBX.esc(c.name), iconSize: null }) }).addTo(map));
    // hotspots
    const hotLayer = L.layerGroup(BB.geo.hotspots.map((h) => L.polygon(h.hull, { color: "#b7791f", weight: 2, dashArray: "5 4", fillColor: "#ecaa4a", fillOpacity: 0.1 })
      .bindTooltip("<strong>" + BBX.esc(h.name) + "</strong><br>revenue hotspot (all sizes)", { sticky: true }))).addTo(map);
    // listings
    const markers = pts.map((p) => {
      const P = BBX.PERF[p.perf];
      const r = cfg.isRef(p);
      const m = L.circleMarker([p.lat, p.lng], { radius: P.r + (r ? 2 : 0), color: r ? "#14202a" : "#ffffff", weight: r ? 2.5 : 1, fillColor: P.color, fillOpacity: 0.95 })
        .bindPopup(popupHtml(p, cfg), { maxWidth: 300 })
        .bindTooltip(BBX.esc(r ? (BBC.names[p.id] ? BBC.names[p.id].short : p.ref) + " · " : "") + BBX.k(p.rev) + " · " + p.br + " BR, sleeps " + p.sl, { direction: "top", offset: [0, -4] });
      m._p = p;
      return m;
    });
    const listLayer = L.layerGroup().addTo(map);
    // targets
    const tgtLayer = L.layerGroup();
    (cfg.targets || []).filter((s) => s.geo).forEach((s) => {
      const st = BBX.cocStatus(s.cases.mid.coc);
      L.marker([s.geo.lat, s.geo.lng], { icon: L.divIcon({ className: "bbx-target bbx-target--" + st, html: "<i></i><b>" + s.sheet + "</b>", iconSize: [24, 24], iconAnchor: [12, 12] }), riseOnHover: true })
        .bindPopup(targetHtml(s), { maxWidth: 300 }).addTo(tgtLayer);
    });
    if (state.targets) tgtLayer.addTo(map);

    const countEl = host.querySelector(".bbx-map__count");
    function apply() {
      listLayer.clearLayers();
      let n = 0;
      markers.forEach((m) => {
        const p = m._p;
        const okB = cfg.buckets.some((b) => state.buckets.has(b.key) && b.match(p));
        if (okB && state.perf.has(p.perf) && (!state.refsOnly || cfg.isRef(p))) { listLayer.addLayer(m); n++; }
      });
      markers.filter((m) => cfg.isRef(m._p) && listLayer.hasLayer(m)).forEach((m) => m.bringToFront());
      countEl.textContent = "Showing " + n + " of " + pts.length + " " + cfg.noun + (state.targets && cfg.targets ? " · " + cfg.targets.filter((s) => s.geo).length + " underwritten targets" : "");
      if (state.hot) hotLayer.addTo(map); else map.removeLayer(hotLayer);
      if (cfg.targets) { if (state.targets) tgtLayer.addTo(map); else map.removeLayer(tgtLayer); }
    }
    host.querySelectorAll(".bbx-chips").forEach((grp) => grp.addEventListener("click", (ev) => {
      const b = ev.target.closest(".bbx-chip");
      if (!b) return;
      const k = grp.dataset.k, v = b.dataset.v;
      if (k === "toggles") {
        if (v === "base") {
          map.removeLayer(base);
          state.base = state.base === "topo" ? "sat" : "topo";
          base = BASE[state.base]().addTo(map);
          b.textContent = state.base === "topo" ? "Satellite" : "Topo map";
          b.classList.toggle("is-on", state.base === "sat");
          return;
        }
        state[v] = !state[v];
        b.classList.toggle("is-on", state[v]);
      } else {
        const set = state[k];
        if (set.has(v) && set.size === 1) return; // keep at least one on
        if (set.has(v)) set.delete(v); else set.add(v);
        b.classList.toggle("is-on", set.has(v));
      }
      apply();
    }));
    apply();
    const b = L.latLngBounds(pts.map((p) => [p.lat, p.lng]));
    b.extend([A.lat, A.lng]);
    map._fit = () => map.fitBounds(b, { padding: [18, 18] });
    map._fit();
    BBX._maps = (BBX._maps || []).concat(map);
    return map;
  };
})();
