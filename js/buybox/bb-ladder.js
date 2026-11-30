/**
 * Buy Boxes page: the 4BR+ revenue ladder. Every 4BR+ home in Cleaned_Data in
 * $10k bands, split by what its photos show (BB.look: chalet / other cabin or
 * house / unclassified). Each band opens to the homes in it, chalets beside
 * the rest. Filters: bedroom size, document references only.
 */
(function () {
  const STYLE = {
    chalet: { label: "Chalet or chalet-style lodge", short: "Chalet", color: "#075646" },
    other: { label: "Other cabin or house", short: "Other", color: "#8fbcae" },
    unclassified: { label: "Unclassified (photos don’t show the building)", short: "Unclassified", color: "#c5ccd4" },
  };
  const FINISH = { dated: "Dated interior", standard: "Standard interior", updated: "Updated or designer interior" };
  BBX.STYLE = STYLE;
  BBX.FINISH = FINISH;
  const AMEN = ["hot_tub", "sauna", "game_room", "pool_table", "pickleball", "fire_pit", "lake_access", "waterfront"];

  function card(p) {
    const lk = BB.look[p.id] || {}, P = BBX.PERF[p.perf];
    const name = BBX.displayName(p);
    const am = p.f.filter((f) => AMEN.includes(f)).map((f) => BB.flagLabel[f].replace(" (listed)", ""));
    (BBC.pageAmen[p.id] || []).forEach((f) => am.push(BB.flagLabel[f] + "*"));
    return '<article class="bbx-lcard' + (p.ref ? " is-ref" : "") + '">' +
      (lk.ext ? '<button type="button" class="bbx-lcard__img" data-lightbox="' + lk.ext + '" data-caption="' + BBX.esc(name + " · " + BBX.money(p.rev)) + '"><img src="' + lk.ext + '" alt="' + BBX.esc(name) + ' exterior" loading="lazy" decoding="async"></button>' : '<div class="bbx-lcard__img bbx-lcard__img--none">' + (lk.gone ? "Listing removed" : "No exterior photo") + '</div>') +
      '<div class="bbx-lcard__body">' + (p.ref ? '<span class="bbx-lcard__ref">Document reference</span>' : "") +
      (lk.gone ? '<span class="bbx-lcard__name">' + BBX.esc(name) + '</span><span class="bbx-lcard__meta">Listing no longer on Airbnb (404, 2026-12-01)</span>'
        : '<a href="https://www.airbnb.com/rooms/' + p.id + '" target="_blank" rel="noopener" class="bbx-lcard__name">' + BBX.esc(name) + " ↗</a>") +
      '<div class="bbx-lcard__rev"><b>' + BBX.money(p.rev) + "</b> · " + BBX.money(p.adr) + " ADR · " + p.occ + "%</div>" +
      '<div class="bbx-lcard__meta">' + p.br + " BR · " + p.ba + " BA · sleeps " + p.sl + ' · <span class="bbx-dot" style="--c:' + P.color + '"></span>' + BBX.x(p.vs) + " its size</div>" +
      '<div class="bbx-lcard__meta">' + BBX.esc(BBX.areaName(p.area)) + (p.hot ? " · " + BBX.esc(BBX.hotName(p.hot)) : "") + "</div>" +
      (lk.finish ? '<div class="bbx-lcard__meta"><span class="bbx-finish bbx-finish--' + lk.finish + '">' + FINISH[lk.finish] + "</span>" + (lk.note ? " " + BBX.esc(lk.note) : "") + "</div>" : "") +
      (am.length ? '<div class="bbx-lcard__chips">' + am.map((a) => "<span>" + a + "</span>").join("") + "</div>" : "") +
      "</div></article>";
  }

  BBX.ladder = function (host, opts) {
    const all = BB.points.filter((p) => p.box === "bb2");
    const state = { size: "all", refsOnly: false, open: new Set() };
    const step = 10000;
    const maxB = Math.floor(Math.max(...all.map((p) => p.rev)) / step), minB = Math.floor(Math.min(...all.map((p) => p.rev)) / step);
    const targets = opts.targets || []; // [{lo, hi, label, size}]

    host.innerHTML = '<div class="bbx-ladder__bar">' +
      '<div class="bbx-chips" data-k="size">' + [["all", "All 4BR+"], ["4BR", "4BR"], ["5BR+", "5BR+"]].map(([k, l]) => '<button type="button" class="bbx-chip' + (k === "all" ? " is-on" : "") + '" data-v="' + k + '">' + l + ' <span class="muted">' + all.filter((p) => k === "all" || (k === "4BR" ? p.br === 4 : p.br >= 5)).length + "</span></button>").join("") + "</div>" +
      '<div class="bbx-chips"><button type="button" class="bbx-chip" data-v="refsOnly"><span class="bbx-dot bbx-dot--ref"></span>Document references only</button></div>' +
      '<div class="bbx-chips"><button type="button" class="bbx-chip" data-v="openAll">Open all bands</button></div>' +
      '<div class="bbx-legend bbx-ladder__legend">' + Object.values(STYLE).map((s) => '<span><span class="bbx-sq" style="--c:' + s.color + '"></span>' + s.label + "</span>").join("") + '<span><span class="bbx-sq bbx-sq--ref"></span>Document reference</span></div></div>' +
      '<div class="bbx-ladder__rows"></div><p class="bbx-ladder__foot"></p>';
    const rowsEl = host.querySelector(".bbx-ladder__rows");

    function inSize(p) { return state.size === "all" || (state.size === "4BR" ? p.br === 4 : p.br >= 5); }
    function draw() {
      const pts = all.filter(inSize);
      const maxN = Math.max(...Array.from({ length: maxB - minB + 1 }, (_, i) => pts.filter((p) => Math.floor(p.rev / step) === maxB - i).length));
      let html = "";
      for (let b = maxB; b >= minB; b--) {
        const lo = b * step, hi = lo + step;
        const inB = pts.filter((p) => p.rev >= lo && p.rev < hi).sort((a, c) => c.rev - a.rev);
        const by = (s) => inB.filter((p) => (BB.look[p.id] || {}).style === s);
        const groups = { chalet: by("chalet"), other: by("other"), unclassified: by("unclassified") };
        const tg = targets.filter((t) => (state.size === "all" || t.size === state.size || t.size === "all") && lo < (t.hi || 1e9) && hi > t.lo);
        const open = state.open.has(b);
        const sq = (p, s) => '<span class="bbx-sq' + (p.ref ? " bbx-sq--ref" : "") + (state.refsOnly && !p.ref ? " is-dim" : "") + '" style="--c:' + STYLE[s].color + '" data-tip="' + p.id + '"></span>';
        html += '<div class="bbx-lrow' + (open ? " is-open" : "") + (inB.length ? "" : " is-empty") + '" data-b="' + b + '">' +
          '<button type="button" class="bbx-lrow__head" aria-expanded="' + open + '"' + (inB.length ? "" : " disabled") + ">" +
          '<span class="bbx-lrow__band">' + BBX.k(lo) + "–" + BBX.k(hi) + "</span>" +
          '<span class="bbx-lrow__units" style="--w:' + maxN + '">' + ["chalet", "other", "unclassified"].map((s) => groups[s].map((p) => sq(p, s)).join("")).join("") + "</span>" +
          '<span class="bbx-lrow__n">' + (inB.length ? '<b>' + inB.length + "</b> · " + groups.chalet.length + " chalet" + (groups.chalet.length === 1 ? "" : "s") + " / " + groups.other.length + " other" + (groups.unclassified.length ? " / " + groups.unclassified.length + " unclassified" : "") : '<span class="muted">none</span>') + "</span>" +
          '<span class="bbx-lrow__tg">' + tg.map((t) => '<span class="bbx-tg">' + t.label + "</span>").join("") + "</span>" +
          '<span class="bbx-lrow__caret" aria-hidden="true">' + (inB.length ? (open ? "▾" : "▸") : "") + "</span></button>";
        if (open && inB.length) {
          const list = (arr) => (state.refsOnly ? arr.filter((p) => p.ref) : arr);
          html += '<div class="bbx-lrow__panel"><div class="bbx-lcols">' +
            ["chalet", "other"].map((s) => '<div class="bbx-lcol"><h5><span class="bbx-sq" style="--c:' + STYLE[s].color + '"></span>' + STYLE[s].label + " · " + groups[s].length + '</h5><div class="bbx-lcards">' + (list(groups[s]).map(card).join("") || '<p class="muted">None in this band' + (state.refsOnly && groups[s].length ? " (no document reference)" : "") + ".</p>") + "</div></div>").join("") +
            "</div>" + (groups.unclassified.length ? '<div class="bbx-lcol bbx-lcol--un"><h5><span class="bbx-sq" style="--c:' + STYLE.unclassified.color + '"></span>Unclassified · ' + groups.unclassified.length + '</h5><div class="bbx-lcards">' + list(groups.unclassified).map(card).join("") + "</div></div>" : "") + "</div>";
        }
        html += "</div>";
      }
      rowsEl.innerHTML = html;
      const c = { chalet: 0, other: 0, unclassified: 0 };
      pts.forEach((p) => c[(BB.look[p.id] || {}).style || "unclassified"]++);
      host.querySelector(".bbx-ladder__foot").innerHTML = pts.length + " homes: " + c.chalet + " chalets, " + c.other + " other cabins or houses, " + c.unclassified + " unclassified. Click a band to see its homes; click a photo to enlarge it.";
    }
    host.addEventListener("click", (ev) => {
      const chip = ev.target.closest(".bbx-chip");
      if (chip) {
        const v = chip.dataset.v;
        if (chip.parentElement.dataset.k === "size") {
          state.size = v;
          chip.parentElement.querySelectorAll(".bbx-chip").forEach((c) => c.classList.toggle("is-on", c === chip));
        } else if (v === "refsOnly") {
          state.refsOnly = !state.refsOnly; chip.classList.toggle("is-on", state.refsOnly);
        } else if (v === "openAll") {
          const opening = state.open.size === 0;
          state.open = new Set(opening ? Array.from({ length: maxB - minB + 1 }, (_, i) => maxB - i) : []);
          chip.textContent = opening ? "Close all bands" : "Open all bands";
        }
        draw();
        return;
      }
      const head = ev.target.closest(".bbx-lrow__head");
      if (head && !head.disabled) {
        const b = +head.parentElement.dataset.b;
        if (state.open.has(b)) state.open.delete(b); else state.open.add(b);
        draw();
      }
    });
    // tooltip on unit squares
    const byId = {}; all.forEach((p) => (byId[p.id] = p));
    rowsEl.addEventListener("pointermove", (ev) => {
      const s = ev.target.closest(".bbx-sq[data-tip]");
      if (!s) { BBX.tip.hide(); return; }
      const p = byId[s.dataset.tip], lk = BB.look[p.id] || {};
      BBX.tip.show('<div class="bbx-tip__t">' + BBX.esc(BBX.displayName(p)) + "</div>" + '<div class="bbx-tip__r"><strong>' + BBX.money(p.rev) + "</strong> · " + p.br + " BR · sleeps " + p.sl + "</div>" +
        '<div class="bbx-tip__r">' + (STYLE[lk.style] || STYLE.unclassified).label + (lk.finish ? " · " + FINISH[lk.finish].toLowerCase() : "") + "</div>" + '<div class="bbx-tip__r">' + BBX.esc(BBX.areaName(p.area)) + "</div>", ev);
    });
    rowsEl.addEventListener("pointerleave", () => BBX.tip.hide());
    BBX.ladderOpen = (b) => { state.open.add(b); draw(); };
    draw();
  };
})();
