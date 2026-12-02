/**
 * Buy Boxes page: the document block, "updated with research" view.
 * The rendered .docx stays word for word. This adds, on top of it:
 *  - a switch between "Updated with research" and "Original document";
 *  - a verdict summary (confirmed / qualified / revisit) with links into the analysis;
 *  - a research note under the matching row of each table;
 *  - the property's name beside each Airbnb link.
 * Every figure comes from BB (js/buybox_data.js); the original view hides all of it.
 */
(function () {
  const E = BBX.esc;
  const ord = (n) => { n = Math.round(n); const s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
  const uw = (sheet, street) => BB.uw.find((u) => u.sheet === sheet && (!street || u.street.indexOf(street) === 0));
  const link = (href, t) => '<a href="' + href + '">' + t + "</a>";
  const T2 = SEG2.docTiers;
  const FP1 = BB.finishPerf.bb1, FP2 = BB.finishPerf.bb2, VA1 = BB.vaStats.bb1, VA2 = BB.vaStats.bb2, SC = BB.styleCmp, R = BB.reviews.groups;
  const n = (id) => BBC.names[id].name;
  // same groups as the Financials section of Buy Box 2: sheets with a down payment, split by mid revenue as a share of price
  const U2 = BB.uw.filter((u) => u.box === "bb2" && !u.noDown);
  const rng = (a) => BBX.pct(Math.min(...a.map((u) => u.cases.mid.coc)), 1) + "–" + BBX.pct(Math.max(...a.map((u) => u.cases.mid.coc)), 1);
  const HIY = U2.filter((u) => u.yieldMid >= 16), LOY = U2.filter((u) => u.price >= 750000 && u.yieldMid < 15);

  // ---- verdicts -------------------------------------------------------------
  const V = {
    ok: ["Confirmed", "ok"], q: ["Qualified", "q"], r: ["Revisit", "r"],
  };
  const VERDICTS = {
    bb1: [
      ["Revenue target $70–100k", V.r, () => "The " + ord(SEG1.target.pctLo) + " percentile: " + SEG1.target.nAtLeastLo + " of " + SEG1.all.n + " homes earn it. A conservative case is " + K(SEG1.sizeCut["2BR"].p75) + "–" + K(SEG1.sizeCut["2BR"].p90) + ".", "#bb1-revenue"],
      ["Price $250–400k preferred", V.ok, () => "Sheets at $269k break even near " + K(uw("110").breakEven) + ", about the 2BR top quarter (" + K(SEG1.sizeCut["2BR"].p75) + ").", "#bb1-financials"],
      ["Up to $520k for positive CoC", V.r, () => "Needs a top-6% cabin: sheet 107 at $529k breaks even at " + K(uw("107").breakEven) + ". Treat $400k as the working ceiling.", "#bb1-financials"],
      ["1–1.5 baths, sleeps 2–6", V.r, () => "Homes with a second bath or room for 7+ earn a median " + K(SEG1.outSpec.median) + " against " + K(SEG1.inSpec.median) + " inside the spec. Read it as a minimum.", "#bb1-revenue"],
      ["Must-haves: hot tub, fire pit, dining", V.ok, () => "Fire pit is the clearest signal (" + PCT(amen(SEG1.amen.all, "fire_pit").prevTop) + " of top-quarter homes against " + PCT(amen(SEG1.amen.all, "fire_pit").prevRest) + "); the hot tub is the baseline.", "#bb1-amenities"],
      ["Dated interiors are acceptable", V.ok, () => "Finish makes no difference at 1–2BR: dated " + X(FP1.dated.idx) + ", standard " + X(FP1.standard.idx) + ", updated " + X(FP1.updated.idx) + ".", "#bb1-design"],
      ["Macks Inn & Big Springs first", V.q, () => "Right for 2BRs (" + X(area1("2BR", "macks").idx) + "); its 1BRs earn " + X(area1("1BR", "macks").idx) + ". Henrys Lake and North Island Park earn more but hold only " + (area1("all", "henrys").n + area1("all", "north").n) + " homes.", "#bb1-location"],
      ["Couples as the main guest", V.q, () => "True at 1BR (" + PCT(R["1BR"].party.couple) + " of reviews naming a party); at 2BR families are " + PCT(R["2BR"].party.family) + ".", "#bb1-guests"],
    ],
    bb2: [
      ["2.5+ baths, sleeps 12–16+", V.ok, () => "4BRs with 2.5+ baths earn " + X(SEG2.bathSpec.by["4BR"].in.idx) + " against " + X(SEG2.bathSpec.by["4BR"].out.idx) + "; 5BR+ sleeping 16+ earn " + X(SEG2.sleeps["5BR+"][3].idx) + " against " + X(SEG2.sleeps["5BR+"][2].idx) + " at 14–15.", "#bb2-revenue"],
      ["Revenue tiers $80k to $150k+", V.q, () => "Realistic for the first two (" + ord(T2[0].pctLo) + "–" + ord(T2[1].pctHi) + " percentile of 4BRs). $150k+ is the top tenth (" + T2[3].nAtLeastLo + " homes), not an underwriting case.", "#bb2-ladder"],
      ["Purchase price bands", V.r, () => "Upper ends need more revenue than each tier targets: the " + LOY.length + " sheets at $750k+ whose mid revenue is under 15% of price reach " + rng(LOY) + " mid-case CoC.", "#bb2-financials"],
      ["Chalets, lodges and cabins", V.q, () => "A chalet shell pays at 4BR only (" + X(SC.chalet.by["4BR"].idx) + " against " + X(SC.other.by["4BR"].idx) + "); at 5BR+ there is no difference.", "#bb2-design"],
      ["Interiors need not be luxurious", V.q, () => "Updated interiors earn " + X(FP2.updated.idx) + " against " + X(FP2.dated.idx) + " for dated ones. Fine inside Henrys Lake and the hotspots; elsewhere price in an update.", "#bb2-design"],
      ["Hot tub, fire pit, game room", V.ok, () => "Hot tub and game room separate stronger homes; the fire pit is standard kit with no revenue gap.", "#bb2-amenities"],
      ["Sauna as a nice-to-have", V.q, () => "The strongest 4BR signal (" + X(amen(SEG2.amen["4BR"], "sauna").idxWith) + " against " + X(amen(SEG2.amen["4BR"], "sauna").idxWithout) + "), including outside Henrys Lake.", "#bb2-amenities"],
      ["Henrys Lake east, then reservoir pockets", V.ok, () => "The $130k / $164k medians and +65% / +62% premiums check out. The rest of the reservoir is not premium (" + X(SEG2.reservoirSplit["5BR+"].rest.idx) + " for 5BR+).", "#bb2-location"],
      ["“Top 10 comps” statistics", V.ok, () => "All seven figures (hot tub, fire pit, lake access, waterfront, guest shares) match the data.", "#bb2-amenities"],
    ],
  };

  // ---- research notes under the matching rows ----------------------------------
  const NOTES = {
    "doc-bb1": {
      "Bedrooms / Baths": () => "1–2BRs with 2+ baths earn " + X(SEG1.baths[2].idx) + " their size’s median (" + SEG1.baths[2].n + " homes) against " + X(SEG1.baths[0].idx) + " with one bath. Suggest reading 1–1.5 as a minimum and allowing 2 baths on a 2BR. " + link("#bb1-revenue", "Revenue"),
      "Ideal Sleep Count": () => "Sleeping 5–6 earns " + X(SEG1.sleeps[2].idx) + "; 7+ earns " + X(SEG1.sleeps[3].idx) + " (" + SEG1.sleeps[3].n + " homes), and two of the references sleep 8. Treat 2–6 as the core, with 7–8 fine on a 2BR.",
      "Architectural Style": () => "Interior finish shows no link to revenue at this size (dated " + X(FP1.dated.idx) + ", standard " + X(FP1.standard.idx) + ", updated " + X(FP1.updated.idx) + "), so “need not be fully renovated” holds. Only " + BB.titleWords.aframe_bb1.n + " listings call themselves A-frames; Buttercup is an arched cabin. " + link("#bb1-design", "Design and features"),
      "Backyard/Deck Size": () => "Four of the five references have a hot tub; Last Chance Hideaway’s sits under its own roofed pavilion, and the Henrys Lake Log Cabin has a barrel sauna instead. " + link("#bb1-amenities", "Amenity library"),
      "Must Have's": () => "Fire pit: " + PCT(amen(SEG1.amen.all, "fire_pit").prevTop) + " of top-quarter homes against " + PCT(amen(SEG1.amen.all, "fire_pit").prevRest) + " of the rest. Hot tub is the baseline (" + PCT(amen(SEG1.amen.all, "hot_tub").prev) + " of 1–2BRs). Outdoor dining is under-supplied (" + PCT(amen(SEG1.amen.all, "outdoor_dining_area").prev) + ").",
      "Nice to Have's": () => "Sauna: " + amen(SEG1.amen.all, "sauna").nWith + " homes (all 1BR), no revenue difference.",
      "Waterfront": () => "Only " + amen(SEG1.amen.all, "waterfront").nWith + " of " + SEG1.all.n + " homes are listed as waterfront, too few to judge.",
      "Privacy / Seclusion": () => "Guests write about quiet and privacy in " + PCT(R.bb1.mention.quiet) + " of reviews.",
      "Ideal Location(s)": () => "Macks Inn is the practical primary for 2BRs (" + X(area1("2BR", "macks").idx) + ", " + area1("2BR", "macks").n + " homes); its 1BRs earn " + X(area1("1BR", "macks").idx) + ". Henrys Lake and North Island Park earn the most but have " + (area1("all", "henrys").n + area1("all", "north").n) + " homes between them. " + link("#bb1-location", "Map and areas"),
      "Traveler ICP": () => "In 1BR reviews that name a party, " + PCT(R["1BR"].party.couple) + " are couples; in 2BR reviews, " + PCT(R["2BR"].party.family) + " are families and " + PCT(R["2BR"].party.couple) + " couples. " + link("#bb1-guests", "Guests"),
      "Design / Top Designs": () => "Named as their hosts name them: " + ["1360076435500745082", "1308260996569139600", "51231528", "1265229442245816443", "27140328"].map(n).join(", ") + ".",
      "Revenue Potential": () => "$70k is the " + ord(SEG1.target.pctLo) + " percentile of 1–2BRs; " + SEG1.target.nAtLeastLo + " of " + SEG1.all.n + " homes earn it, 3 of them your own references. Conservative case: " + K(SEG1.sizeCut["2BR"].p75) + "–" + K(SEG1.sizeCut["2BR"].p90) + " (2BR top 25% to top 10%). " + link("#bb1-revenue", "Revenue"),
      "Purchase Price": () => "Break-even revenue: " + K(uw("110").breakEven) + " at $269k, " + K(uw("108").breakEven) + " at $450k, " + K(uw("107").breakEven) + " at $529k (reached by " + BB.points.filter((p) => p.box === "bb1" && p.rev >= uw("107").breakEven).length + " of " + SEG1.all.n + " homes). Treat $400k as the working ceiling. " + link("#bb1-financials", "Financials"),
      "Investor Notes": () => "Sheet 107 is on N Pinehaven Dr, which the document lists as rental-restricted: verify its CC&Rs before using it.",
      "Notes/Insights": () => "Value-add: ordinary or dated cabins in Henrys Lake or a hotspot reach the top quarter " + VA1.prime.top + " times in " + VA1.prime.n + ", against " + VA1.rest.top + " in " + VA1.rest.n + " elsewhere. " + link("#bb1-design", "Achievable comps"),
    },
    "doc-bb2": {
      "Bedrooms / Baths": () => "4BRs with 2.5+ baths earn " + X(SEG2.bathSpec.by["4BR"].in.idx) + " their size’s median against " + X(SEG2.bathSpec.by["4BR"].out.idx) + "; none of the " + SEG2.bathSpec.out.n + " 4BR+ homes with fewer is in the top 10% for its size. " + link("#bb2-revenue", "Revenue"),
      "Ideal Sleep Count": () => "5BR+ homes sleeping 16+ earn " + X(SEG2.sleeps["5BR+"][3].idx) + " against " + X(SEG2.sleeps["5BR+"][2].idx) + " at 14–15. 6BR+ homes earn less than 5BRs (" + K(SEG2.buckets["6BR+"].median) + " against " + K(SEG2.buckets["5BR"].median) + "): more bedrooms alone don’t help.",
      "Architectural Style": () => "Chalets earn more only at 4BR (" + X(SC.chalet.by["4BR"].idx) + " against " + X(SC.other.by["4BR"].idx) + "; none at 5BR+), and part of that is finish and the Henrys Lake east location. “Fully modernized interiors are not essential” holds inside Henrys Lake and the hotspots; elsewhere updated interiors earn " + X(FP2.updated.idx) + " against " + X(FP2.dated.idx) + " for dated ones. " + link("#bb2-design", "Design and features"),
      "Backyard/Deck Size": () => "Basic to premium examples of the tub, sauna, fire circle and sport court are in the " + link("#bb2-amenities", "amenity library") + ".",
      "Must Have's": () => "Hot tub and game room separate stronger homes (4BR " + X(amen(SEG2.amen["4BR"], "hot_tub").idxWith) + " against " + X(amen(SEG2.amen["4BR"], "hot_tub").idxWithout) + "; 5BR+ game room " + X(amen(SEG2.amen["5BR+"], "game_room").idxWith) + " against " + X(amen(SEG2.amen["5BR+"], "game_room").idxWithout) + "). The fire pit is standard kit with no revenue gap at 4BR.",
      "Nice to Have's": () => "Sauna is the strongest 4BR signal (" + X(amen(SEG2.amen["4BR"], "sauna").idxWith) + " against " + X(amen(SEG2.amen["4BR"], "sauna").idxWithout) + ", also outside Henrys Lake) but almost absent at 5BR+. Pickleball: " + amen(SEG2.amen.all, "pickleball").nWith + " homes, too few to judge. Lake access reflects location more than the amenity.",
      "Waterfront": () => "Checked: lake access in " + SEG2.top10.lake_access + " of the top 10 and waterfront in " + SEG2.top10.waterfront + ", as the document says.",
      "Ideal Location(s)": () => "The figures check out: Henrys Lake 4BR " + K(area2("4BR", "henrys").median) + " (" + X(area2("4BR", "henrys").idx) + "), 5BR+ " + K(area2("5BR+", "henrys").median) + "; North Island Park " + K(area2("4BR", "north").median) + " / " + K(area2("5BR+", "north").median) + "; Macks Inn " + K(area2("4BR", "macks").median) + " / " + K(area2("5BR+", "macks").median) + ". At the reservoir only the south shore and northeast arm are premium (5BR+ " + X(SEG2.reservoirSplit["5BR+"].inHot.idx) + " inside, " + X(SEG2.reservoirSplit["5BR+"].rest.idx) + " elsewhere). " + link("#bb2-location", "Map and areas"),
      "Traveler ICP": () => "Checked against the ten highest earners: families " + PCT(SEG2.top10.kids, 1) + ", groups " + PCT(SEG2.top10.group, 1) + ", pets " + PCT(SEG2.top10.pet, 1) + ". In review text, families are " + PCT(R.bb2.party.family) + " of reviews naming a party. " + link("#bb2-guests", "Guests"),
      "Design / Top Designs": () => "Named as their hosts name them. Chalet: " + ["1308831338509192757", "1209589373692476222", "1006249101336097778", "41416486", "1360229287648381683", "1347633868263928058"].map(n).join(", ") + ". Wooden: " + ["1087149335418871030", "1282760066224860313", "1148735702998338539", "993498950997629635", "1433658370676011227", "1131980013539849853", "1328357687217911280"].map(n).join(", ") + ". " + link("#bb2-ladder", "Ladder"),
      "Notes/Insights": () => "Hot tub in " + SEG2.top10.hot_tub + " and fire pit in " + SEG2.top10.fire_pit + " of the top 10, as stated. Value-add: ordinary or dated 4BR+ homes in Henrys Lake or a hotspot reach the top quarter " + VA2.prime.top + " times in " + VA2.prime.n + ", against " + VA2.rest.top + " in " + VA2.rest.n + " elsewhere. " + link("#bb2-design", "Achievable comps"),
      "Revenue Potential": () => "Against all 4BR: $80–100k is the " + ord(T2[0].pctLo) + "–" + ord(T2[0].pctHi) + " percentile, $100–130k the " + ord(T2[1].pctLo) + "–" + ord(T2[1].pctHi) + ". 5BR+ $110–150k: " + ord(T2[2].pctLo) + "–" + ord(T2[2].pctHi) + ". $150k+ is " + T2[3].nAtLeastLo + " homes, " + BB.refsSummary.bb2.marketTop10 + " of them in the market’s top 10% and mostly your references. " + link("#bb2-ladder", "Ladder"),
      "Purchase Price": () => "Sheets whose mid revenue is 16%+ of price reach " + rng(HIY) + " mid-case CoC; the " + LOY.length + " at $750k+ with mid revenue under 15% of price reach " + rng(LOY) + ". Read the upper ends of the bands as ceilings for exceptional homes. " + link("#bb2-financials", "Financials"),
      "Investor Notes": () => "Septic is sized by bedroom count in Idaho, not by 14–16 guests: verify approved occupancy before marketing bunks.",
    },
  };

  // ---- build -------------------------------------------------------------------------------
  function verdictHtml() {
    const col = (k, title) => '<div class="bbx-vcol"><h4>' + title + "</h4>" + VERDICTS[k].map(([crit, v, f, href]) =>
      '<a class="bbx-verdict-row" href="' + href + '"><span class="bbx-vbadge bbx-vbadge--' + v[1] + '">' + v[0] + '</span><span><b>' + crit + "</b><br>" + f() + "</span></a>").join("") + "</div>";
    return '<div class="bbx-vsum"><div class="bbx-vsum__head"><strong>What the research says about the document</strong>' +
      '<span class="bbx-vlegend"><span class="bbx-vbadge bbx-vbadge--ok">Confirmed</span> the data supports it <span class="bbx-vbadge bbx-vbadge--q">Qualified</span> holds with a condition <span class="bbx-vbadge bbx-vbadge--r">Revisit</span> the data points elsewhere</span></div>' +
      '<div class="bbx-vcols">' + col("bb1", "Buy Box 1 · Couples Retreat") + col("bb2", "Buy Box 2 · Large Houses") + "</div></div>";
  }

  function init() {
    const d = document.getElementById("bbx-doc"), tools = document.getElementById("bbx-doc-tools");
    if (!d || !tools) return;
    tools.innerHTML = '<div class="bbx-seg" role="group" aria-label="Document view"><button type="button" data-view="updated" class="is-on">Updated with research</button><button type="button" data-view="original">Original document</button></div>' +
      '<span class="bbx-doc__hint" id="bbx-doc-hint"></span>' + verdictHtml();
    const hint = document.getElementById("bbx-doc-hint");
    const set = (v) => {
      d.dataset.view = v;
      tools.querySelectorAll(".bbx-seg button").forEach((b) => b.classList.toggle("is-on", b.dataset.view === v));
      hint.textContent = v === "updated" ? "The document’s text is unchanged. Research notes (gold) and property names are added to it." : "The document exactly as written: no notes, no names added.";
    };
    tools.querySelector(".bbx-seg").addEventListener("click", (ev) => { const b = ev.target.closest("button"); if (b) set(b.dataset.view); });
    // notes under matching rows
    let placed = 0, wanted = 0;
    Object.entries(NOTES).forEach(([partId, notes]) => {
      const part = document.getElementById(partId);
      if (!part) return;
      Object.entries(notes).forEach(([key, f]) => {
        wanted++;
        const cell = Array.from(part.querySelectorAll("tbody td")).find((td) => td.textContent.replace(/\s+/g, " ").trim() === key);
        if (!cell || !cell.nextElementSibling) return;
        const div = document.createElement("div");
        div.className = "docx-note";
        div.innerHTML = '<span class="docx-note__tag">Research</span> ' + f();
        cell.nextElementSibling.appendChild(div);
        placed++;
      });
    });
    // property names beside the Airbnb links
    d.querySelectorAll(".docx-table a[href*='airbnb.com/rooms/']").forEach((a) => {
      const m = /rooms\/(\d+)/.exec(a.getAttribute("href"));
      if (!m || !BBC.names[m[1]]) return;
      const s = document.createElement("span");
      s.className = "docx-alias";
      s.textContent = BBC.names[m[1]].short;
      a.insertAdjacentElement("afterend", s);
    });
    if (placed !== wanted) console.warn("buy-box doc notes placed " + placed + " of " + wanted);
    BBX.docNotesPlaced = placed;
    set("updated");
  }
  document.addEventListener("DOMContentLoaded", init);
})();
