/**
 * Buy Boxes page: hand-written content. The criteria quote BuyBox-Island Park.docx;
 * every figure in the reads is pulled from BB (js/buybox_data.js), never typed in.
 * Design notes describe what the listing photos show (checked 2026-12-01); they are
 * observations, not statistics.
 */
const K = BBX.k, PCT = BBX.pct, X = BBX.x;
const SEG1 = BB.seg.bb1, SEG2 = BB.seg.bb2;
const area1 = (k, id) => SEG1.areas[k].find((a) => a.id === id);
const area2 = (k, id) => SEG2.areas[k].find((a) => a.id === id);
const loc = (rows, name) => rows.find((r) => r.loc === name);
const amen = (rows, flag) => rows.find((r) => r.flag === flag);
const uwBy = (sheet, street) => BB.uw.find((u) => u.sheet === sheet && (!street || u.street.indexOf(street) === 0));
const ladderRow = (b) => BB.ladder.find((r) => r.bucket === b);
const UPG = BB.upgrades;
const upg = (k) => (UPG[k] ? (UPG[k].min === UPG[k].max ? K(UPG[k].min) : K(UPG[k].min) + "–" + K(UPG[k].max)) : "—");

const BBC = {};

// ---------------------------------------------------------------------------
// Reading notes on the DOCX (shown inside the document block)
// ---------------------------------------------------------------------------
BBC.docNotes = [
  "<strong>Order.</strong> The .docx lists the 4BR+ box (“2nd BuyBox”) first. Here it follows the Couples Retreat (“1st BuyBox”), as on the rest of the page. Nothing inside either table was changed.",
  "<strong>“Cabin” in the 4BR+ Design list</strong> links to the 2BR cabin also used as the Couples Retreat’s “Cabin” (listing 27140328, 2 BR, sleeps 8). It reads as a copy-paste carry-over, so this page uses it as a Couples Retreat reference only.",
  "<strong>Two listings are both labelled “Wooden6”</strong> in the 4BR+ list (1131980013539849853, 6 BR; 1328357687217911280, 5 BR). The page calls them Wooden6 (a) and Wooden6 (b).",
  "<strong>Chalet5’s link</strong> is a Google redirect. It opens the same Airbnb listing (1360229287648381683), and the rendering below links to it directly.",
  "<strong>“MapLink”</strong> in the Couples Retreat’s Ideal Location(s) row has no link in the file. The map in Buy Box 1 takes its place.",
  "<strong>Both “UW Sheet” links</strong> open the same Google Sheet, the underwriting workbook this site already reads (Island Park Underwriting Iqbal.xlsx, 13 tabs).",
  "<strong>The Couples Retreat’s Investor Notes</strong> repeat the 4BR+ line “For larger cabins, verify septic capacity, approved occupancy and year-round road access.” The checks still apply to small cabins, so the line is kept.",
];

// ---------------------------------------------------------------------------
// The two boxes, as the document defines them
// ---------------------------------------------------------------------------
BBC.boxes = {
  bb1: {
    id: "bb1", num: 1, name: "Couples Retreat", sizeLabel: "1–2 bedrooms",
    thesis: "A small cabin with character, bought at $250–400k and finished for couples: a private wooded lot, a hot tub and fire pit outside, warm wood inside, and a short drive to Yellowstone.",
    spec: [
      ["Bedrooms / baths", "1–2 BR, 1–1.5 BA"], ["Sleeps", "2–6, couples first"],
      ["Design", "A-frames, hybrid A-frames, traditional wooden cabins, attractive small mountain cabins"],
      ["Must-haves", "Hot tub, fire pit, outdoor dining area"], ["Nice-to-haves", "Sauna, outdoor lounge, scenic views, covered deck, EV charger"],
      ["Revenue target", "$70k–$100k (“Modern Cabins”)"], ["Purchase price", "$250k–$400k preferred; up to $520k for positive cash on cash"],
      ["Locations", "Macks Inn & Big Springs; then North Island Park & Henrys Lake; then the reservoir; Last Chance & Harriman as an alternative"],
    ],
    hero: ["1–2 BR · 1–1.5 BA", "Sleeps 2–6", "$70–100k target", "$250–400k preferred"],
  },
  bb2: {
    id: "bb2", num: 2, name: "Large Houses", sizeLabel: "4+ bedrooms",
    thesis: "A 4–5 bedroom chalet, lodge or wooden cabin that sleeps 12–16 with 2.5+ baths, a hot tub, fire pit and game room, bought where families and groups pay most and priced on functional capacity, not luxury finishes.",
    spec: [
      ["Bedrooms / baths", "4+ BR, 2.5+ BA preferred"], ["Sleeps", "10–16+ (prioritise 12–16+)"],
      ["Design", "Mountain chalets, timber lodges, contemporary rustic homes, traditional wooden cabins"],
      ["Must-haves", "Hot tub, fire pit, outdoor dining area, BBQ grill, indoor game / entertainment area"],
      ["Nice-to-haves", "Sauna, pool table, arcade, home theater, pickleball, covered deck, outdoor lounge, lake access, views, EV charger"],
      ["Revenue target", "$80–100k traditional 4BR · $100–130k 4BR chalet · $110–150k 5BR+ · $150k+ exceptional"],
      ["Purchase price", "$400–700k traditional 4BR · $500–850k 4BR chalet · $600k–$1M 5BR+"],
      ["Locations", "Henrys Lake (east) and the northern US-20 corridor for 4BR; reservoir south shore and northeast arm for 5BR+; then North Island Park; Macks Inn on price; Last Chance last"],
    ],
    hero: ["4+ BR · 2.5+ BA", "Sleeps 10–16+", "$80–150k+ by type", "$400k–$1M by type"],
  },
};

// ---------------------------------------------------------------------------
// Design references: what the photos show (observations)
// ---------------------------------------------------------------------------
BBC.refNotes = {
  "1360076435500745082": "A curved-roof (gothic-arch) cabin rather than a true A-frame: one tall, wood-lined room with a loft bed, a retro yellow hanging fireplace, dark leather and string lights, and a hot tub on a covered porch. The highest-earning 1–2BR in the market.",
  "1308260996569139600": "A true A-frame in the pines: pine-clad inside, ladder loft, wood stove, and the hot tub under its own lit pavilion. 2 BR / 1 BA sleeping 4 is the document’s spec exactly, in the weakest 1–2BR area.",
  "51231528": "A steep A-roof on a two-storey cabin with stacked decks: more usable room than a pure A-frame. Pine interior, a bunk room, hot tub and a picnic area under the trees.",
  "1265229442245816443": "A traditional timber cabin: vaulted wood ceiling, covered porch with rockers, barrel sauna, fire pit and lake views. Sleeps 8, so it also works for small families.",
  "27140328": "A classic log cabin under tall pines with a dated but well-kept rustic interior, a hot tub on the deck and a fire pit in the trees. 419 reviews at 4.95★: a dated interior did not stop it.",
  "1308831338509192757": "A new-build glass-gable chalet on a cleared lot, with a game room (ping-pong, giant chess), a covered hot tub, an outdoor pickleball court and a detached garage.",
  "1209589373692476222": "A black modern chalet with a glass gable, a wraparound deck and a turf sport court in front. 6 BR / 5.5 BA, and the top earner in the market.",
  "1006249101336097778": "Bison Creek Lodge: a timber glass-gable lodge in the Henrys Lake east hotspot, with a covered hot tub, a glass sauna and a rustic great room under a loft.",
  "41416486": "Imperial Elk Lodge: a full-log glass-gable chalet with a barrel sauna and propane fire table on the deck. 297 reviews at 5.0★.",
  "1360229287648381683": "A contemporary rustic chalet with valley views: a barrel sauna with a view window, a covered hot tub and a bunk room with arcade games. Sleeps 16 on 4 bedrooms.",
  "1347633868263928058": "Legacy Pine Lodge: a dark-timber gable chalet with a wraparound porch and a screened, covered hot tub; 4 BR with 4 baths.",
  "1087149335418871030": "A timber-and-stone log home: stone fireplace, vaulted wood ceiling, a big kitchen island and a hot tub facing the mountains.",
  "1282760066224860313": "A contemporary rustic lodge with a private dock, pool table, stone fireplace, covered hot tub and a fire circle with log benches.",
  "1148735702998338539": "A stone-and-timber cabin whose garage is now a game room (foosball, air hockey, arcade basketball), with a hot tub and barrel sauna under one pavilion. Sleeps 15 on 2 baths.",
  "993498950997629635": "A dark contemporary cabin with arcade cabinets, a barrel sauna and a fire pit ringed by lounge seating. Sleeps 16 on 2 baths.",
  "1433658370676011227": "A craftsman-style cabin with timber beams, a bunk room, a covered hot tub and wall-mounted arcades.",
  "1131980013539849853": "A knotty-pine lodge with elk mounts, a tall great room, a loft game area and a covered hot tub on the porch. 6 BR, sleeps 16.",
  "1328357687217911280": "A log lodge on an open lot: log-bench fire circle, loft bunks, air hockey and foosball, and community boat-launch access.",
};
// Amenities the listing's own title or description shows but its data flags miss (checked 2026-12-01)
BBC.pageAmen = { "27140328": ["hot_tub"], "1265229442245816443": ["sauna"], "1308831338509192757": ["movie_theater"] };
// Names for the document's references: the property name the host uses in the listing
// description (or a descriptive one where the listing has none) plus what the photos show.
// The DOCX label stays visible as a small tag for traceability.
BBC.names = {
  "1360076435500745082": { name: "Buttercup", short: "Buttercup", desc: "Mid-century arched (gothic-arch) cabin" },
  "1308260996569139600": { name: "Last Chance Hideaway", short: "Last Chance Hideaway", desc: "True A-frame in the pines" },
  "51231528": { name: "Balsam Cabin", short: "Balsam", desc: "Two-storey A-frame hybrid with stacked decks" },
  "1265229442245816443": { name: "Handcrafted Log Cabin, Henrys Lake", short: "Henrys Lake Log Cabin", desc: "Traditional log cabin with covered porch and barrel sauna" },
  "27140328": { name: "Uncle Tom’s Cabin", short: "Uncle Tom’s", desc: "Classic log cabin on a private acre, dated rustic interior" },
  "1308831338509192757": { name: "Isle Haven", short: "Isle Haven", desc: "New-build glass-gable chalet with pickleball court" },
  "1209589373692476222": { name: "Midnight Pines", short: "Midnight Pines", desc: "Modern black glass-gable chalet with turf sport court" },
  "1006249101336097778": { name: "Bison Creek Lodge", short: "Bison Creek", desc: "Timber glass-gable lodge, Henrys Lake east" },
  "41416486": { name: "Imperial Elk Lodge", short: "Imperial Elk", desc: "Full-log glass-gable chalet with barrel sauna" },
  "1360229287648381683": { name: "Wild Skies Lodge", short: "Wild Skies", desc: "Contemporary rustic chalet with valley views" },
  "1347633868263928058": { name: "Legacy Pine Lodge", short: "Legacy Pine", desc: "Dark-timber gable chalet with wraparound porch" },
  "1087149335418871030": { name: "Mountain Ranch", short: "Mountain Ranch", desc: "Timber-and-stone log lodge with mountain views" },
  "1282760066224860313": { name: "The Copper Cowboy", short: "Copper Cowboy", desc: "Contemporary rustic lodge with private dock" },
  "1148735702998338539": { name: "Timber & Tin", short: "Timber & Tin", desc: "Stone-and-timber cabin with garage game room" },
  "993498950997629635": { name: "Moody Moose Manor", short: "Moody Moose", desc: "Dark contemporary cabin with sauna and arcade" },
  "1433658370676011227": { name: "Big Pine Lodge", short: "Big Pine", desc: "New craftsman-style cabin with timber beams" },
  "1131980013539849853": { name: "Mack’s Inn Game-Loft Lodge", short: "Mack’s Inn Lodge", desc: "Renovated knotty-pine log lodge with game loft" },
  "1328357687217911280": { name: "Lakeview Lodge", short: "Lakeview Lodge", desc: "Log lodge on an open lot near the reservoir" },
};
BBC.refAlias = { "1131980013539849853": "Wooden6 (a)", "1328357687217911280": "Wooden6 (b)" };

// ---------------------------------------------------------------------------
// Amenity verdicts (role from the DOCX + what the segment data shows)
// verdict: essential | diff (differentiator) | add (cheap to add after purchase) | skip
// ---------------------------------------------------------------------------
BBC.amen1 = [
  { flag: "hot_tub", doc: "must", verdict: "essential", cost: "hot_tub",
    read: () => { const a = amen(SEG1.amen["2BR"], "hot_tub"); return PCT(amen(SEG1.amen.all, "hot_tub").prev) + " of 1–2BRs have one, so it is the baseline rather than a premium. 2BRs without one earn " + X(a.idxWithout) + " their size’s median (" + a.nWithout + " homes) against " + X(a.idxWith) + " with one; at 1BR there is no difference."; } },
  { flag: "fire_pit", doc: "must", verdict: "add", cost: "fire_pit",
    read: () => { const a = amen(SEG1.amen["1BR"], "fire_pit"); return "The clearest amenity signal at this size: in " + PCT(amen(SEG1.amen.all, "fire_pit").prevTop) + " of the top-25% homes vs " + PCT(amen(SEG1.amen.all, "fire_pit").prevRest) + " of the rest (1BR: " + PCT(a.prevTop) + " vs " + PCT(a.prevRest) + ", few homes). Cheap to add."; } },
  { flag: "outdoor_dining_area", doc: "must", verdict: "add", cost: "outdoor_dining_area",
    read: () => { const a = amen(SEG1.amen["2BR"], "outdoor_dining_area"); return "Only " + PCT(amen(SEG1.amen.all, "outdoor_dining_area").prev) + " list one; 2BRs that do earn " + X(a.idxWith) + " vs " + X(a.idxWithout) + " (" + a.nWith + " homes). Under-supplied and inexpensive."; } },
  { flag: "sauna", doc: "nice", verdict: "skip", cost: "sauna",
    read: () => { const a = amen(SEG1.amen.all, "sauna"); return a.nWith + " homes have one (all 1BR); no difference in earnings (" + X(a.idxWith) + " vs " + X(a.idxWithout) + "). Optional here, unlike at 4BR."; } },
  { flag: "pack_n_play_travel_crib", doc: "none", verdict: "add",
    read: () => PCT(amen(SEG1.amen.all, "pack_n_play_travel_crib").prev) + " offer one; it costs little and serves the 2BR small-family guests." },
  { flag: "lake_access", doc: "none", verdict: "skip",
    read: () => { const a = amen(SEG1.amen.all, "lake_access"), w = amen(SEG1.amen.all, "waterfront"); return "Lake access " + a.nWith + " homes, waterfront " + w.nWith + ": too few to judge. The document says waterfront is not required."; } },
];
BBC.amen2 = [
  { flag: "hot_tub", doc: "must", verdict: "essential", cost: "hot_tub",
    read: () => { const o = SEG2.hotTubOutsideHenrys; return "Standard at this size (" + PCT(amen(SEG2.amen["5BR+"], "hot_tub").prev) + " of 5BR+). 4BRs with one earn " + X(amen(SEG2.amen["4BR"], "hot_tub").idxWith) + " vs " + X(amen(SEG2.amen["4BR"], "hot_tub").idxWithout) + ", and the gap holds outside Henrys Lake (" + X(o.with.idx) + " vs " + X(o.without.idx) + ")."; } },
  { flag: "fire_pit", doc: "must", verdict: "add", cost: "fire_pit",
    read: () => "Most homes have one (" + PCT(amen(SEG2.amen.all, "fire_pit").prev) + "); every top-25% 5BR+ does. No revenue gap at 4BR, so treat it as standard kit, not a premium." },
  { flag: "game_room", doc: "must", verdict: "essential", cost: "game_room",
    read: () => { const a = amen(SEG2.amen["5BR+"], "game_room"), b = amen(SEG2.amen["4BR"], "game_room"); return "Expected at 5BR+ (" + PCT(a.prevTop) + " of top homes vs " + PCT(a.prevRest) + "; " + X(a.idxWith) + " vs " + X(a.idxWithout) + "). A differentiator at 4BR (" + X(b.idxWith) + " vs " + X(b.idxWithout) + "). Garages and basements convert."; } },
  { flag: "outdoor_dining_area", doc: "must", verdict: "add", cost: "outdoor_dining_area",
    read: () => "About half list one and there is no revenue gap; it is cheap and the document keeps it as a must-have." },
  { flag: "sauna", doc: "nice", verdict: "diff", cost: "sauna",
    read: () => { const a = amen(SEG2.amen["4BR"], "sauna"), o = SEG2.saunaOutsideHenrys; return "The strongest 4BR signal: " + PCT(a.prevTop) + " of top-25% 4BRs vs " + PCT(a.prevRest) + " of the rest; " + X(a.idxWith) + " vs " + X(a.idxWithout) + ". It is not only the Henrys Lake lodges: outside that area " + X(o.with.idx) + " vs " + X(o.without.idx) + " (" + o.with.n + " homes). Almost no 5BR+ has one."; } },
  { flag: "pool_table", doc: "nice", verdict: "diff", cost: "pool_table",
    read: () => { const a = amen(SEG2.amen["5BR+"], "pool_table"); return "A 5BR+ differentiator (" + a.nWith + " homes, " + X(a.idxWith) + " vs " + X(a.idxWithout) + "). Fits in a game room."; } },
  { flag: "pickleball", doc: "nice", verdict: "skip", cost: "pickleball",
    read: () => { const a = amen(SEG2.amen.all, "pickleball"); return a.nWith + " homes flag it (two are design references): too few to judge, and the sheets budget " + upg("pickleball") + " for a court. Only where a flat lot is already there."; } },
  { flag: "movie_theater", doc: "nice", verdict: "skip",
    read: () => "No 4BR+ listing is flagged with a theater (Chalet1 advertises one in its title), so the data cannot say anything about it." },
  { flag: "lake_access", doc: "nice", verdict: "skip",
    read: () => { const n = SEG2.lakeNear; return "Associated with higher revenue (" + X(amen(SEG2.amen.all, "lake_access").idxWith) + "), but that is mostly location: homes within 2 km of a shore earn " + X(n.within2.idx) + " against " + X(n.beyond2.idx) + " for the rest. Don’t pay a premium for it."; } },
  { flag: "waterfront", doc: "nice", verdict: "skip",
    read: () => amen(SEG2.amen.all, "waterfront").nWith + " homes; 2 of the top 10 4BR+ homes. The document says nice to have, not required, and the data is too thin to say more." },
];

// ---------------------------------------------------------------------------
// Location reads per area (document priority vs the segment's data)
// ---------------------------------------------------------------------------
BBC.loc1 = {
  henrys: { doc: "Secondary", read: () => "Highest earnings, but only " + area1("all", "henrys").n + " homes: few small cabins to buy." },
  north: { doc: "Secondary", read: () => "Strong and also thin (" + area1("all", "north").n + " homes); the closest stretch to the park." },
  macks: { doc: "Primary", read: () => "Most choice. 2BRs earn " + X(area1("2BR", "macks").idx) + " (" + area1("2BR", "macks").n + "); 1BRs only " + X(area1("1BR", "macks").idx) + " (" + area1("1BR", "macks").n + "). Buy 2BRs here." },
  reservoir: { doc: "Tertiary", read: () => "The most stock (" + area1("all", "reservoir").n + "), earning about typical, with few top performers (" + PCT(area1("all", "reservoir").topShare) + ")." },
  lastchance: { doc: "Alternative", read: () => "Below typical (" + X(area1("all", "lastchance").idx) + "); A-Frame2 shows a standout can still reach $81k here." },
};
BBC.loc2 = {
  henrys: { doc: "Primary", read: () => SEG2.henrysSplit["4BR"].inHot.n + " of its " + area2("4BR", "henrys").n + " 4BRs sit in the Henrys Lake east hotspot (" + X(SEG2.henrysSplit["4BR"].inHot.idx) + "): the branded lodges 3–5 km east of the lake, not the shore." },
  north: { doc: "Tertiary", read: () => "Typical for both sizes (" + X(area2("4BR", "north").idx) + " / " + X(area2("5BR+", "north").idx) + "). The north corridor’s premium comes from Henrys Lake east." },
  macks: { doc: "Alternative", read: () => "Typical for 4BRs (" + X(area2("4BR", "macks").idx) + "), below for 5BR+ (" + X(area2("5BR+", "macks").idx) + "). Buy only on price." },
  reservoir: { doc: "Secondary (pockets)", read: () => "Two different markets. 5BR+ inside the south-shore and northeast-arm hotspots: " + X(SEG2.reservoirSplit["5BR+"].inHot.idx) + " (" + SEG2.reservoirSplit["5BR+"].inHot.n + "); elsewhere " + X(SEG2.reservoirSplit["5BR+"].rest.idx) + " (" + SEG2.reservoirSplit["5BR+"].rest.n + ", none in the top 25%). 4BRs are below typical across the area (" + X(area2("4BR", "reservoir").idx) + ")." },
  lastchance: { doc: "Low priority", read: () => "Only " + area2("all", "lastchance").n + " 4BR+ homes and none in the market’s top 10%." },
};

// ---------------------------------------------------------------------------
// Buy it / fix it / add it. Photos: BB.featPhotos (checked by eye); figures from BB.
// ---------------------------------------------------------------------------
const FP = (k) => BB.featPhotos[k] || {};
const fpSrc = (k) => { const f = FP(k); return f.id ? "Photo: " + ((BBC.names[f.id] || {}).name || f.title) + ", " + K(f.rev) : ""; };
const cost = (k, extra) => (UPG[k] ? " <b>" + upg(k) + "</b> in " + UPG[k].n + " sheet" + (UPG[k].n > 1 ? "s" : "") + (extra ? ", " + extra : "") + "." : "");
BBC.features = {
  bb1: {
    acquire: [
      { t: "A second bathroom or room for 5–6", img: FP("bb1_bunks").src, cap: FP("bb1_bunks").cap, src: fpSrc("bb1_bunks"),
        d: () => " 1–2BRs with 2+ baths earn " + X(SEG1.baths[2].idx) + " their size’s median (" + SEG1.baths[2].n + " homes) against " + X(SEG1.baths[0].idx) + " with one; sleeping 5–6 earns " + X(SEG1.sleeps[2].idx) + "." },
      { t: "A character shell: A-frame, arch or log", img: FP("bb1_tall").src, cap: FP("bb1_tall").cap, src: fpSrc("bb1_tall"),
        d: () => " The roofline and tall wood-lined room can’t be added later. Only " + BB.titleWords.aframe_bb1.n + " listings call themselves A-frames, so treat it as a design choice, not a proven premium." },
      { t: "A private wooded lot close to the park", img: FP("bb1_lot").src, cap: FP("bb1_lot").cap, src: fpSrc("bb1_lot"),
        d: () => " For 2BRs, distance pays: " + X(loc(SEG1.locs["2BR"], "Under 25 km").idx) + " under 25 km against " + X(loc(SEG1.locs["2BR"], "35 km+").idx) + " beyond 35 km. Quiet and privacy come up in " + PCT(BB.reviews.groups.bb1.mention.quiet) + " of reviews." },
    ],
    improve: [
      { t: "A dated interior is not the problem at this size", img: FP("bb1_dated").src, cap: FP("bb1_dated").cap, src: fpSrc("bb1_dated"),
        d: () => " Dated, standard and updated 1–2BR interiors all earn about their size’s median (" + X(BB.finishPerf.bb1.dated.idx) + ", " + X(BB.finishPerf.bb1.standard.idx) + ", " + X(BB.finishPerf.bb1.updated.idx) + "). Clean and warm is enough; save the renovation budget for the outdoor package." },
      { t: "One strong theme carries a small room", img: FP("bb1_theme").src, cap: FP("bb1_theme").cap, src: fpSrc("bb1_theme"),
        d: () => " Buttercup (" + K(ptById("1360076435500745082").rev) + ", the best 1–2BR) is styled around a retro fireplace and string lights: furnishing and lighting, not structure." },
    ],
    add: [
      { t: "Hot tub", d: () => cost("hot_tub", "$20k with deck reinforcement") },
      { t: "Fire pit with seating", d: () => cost("fire_pit") },
      { t: "Outdoor dining and string lights", d: () => cost("outdoor_dining_area") + cost("lights").replace(" <b>", " Lights <b>") },
      { t: "Bunks or a pack ’n play for small families", d: () => cost("bunks") },
      { t: "Sauna (optional at this size)", d: () => cost("sauna") },
    ],
  },
  bb2: {
    acquire: [
      { t: "Bedrooms with 2.5+ baths", d: () => " 4BRs with 2.5+ baths earn " + X(SEG2.bathSpec.by["4BR"].in.idx) + " their size’s median against " + X(SEG2.bathSpec.by["4BR"].out.idx) + "; none of the " + SEG2.bathSpec.out.n + " 4BR+ homes with fewer is in the top 10%. Adding a bathroom is a renovation, so buy it." },
      { t: "A great room and table for everyone", img: FP("bb2_great").src, cap: FP("bb2_great").cap, src: fpSrc("bb2_great"),
        d: () => " Every home from $120k up has one open room that seats the whole group; space and sleeping come up in " + PCT(BB.reviews.groups.bb2.mention.space) + " of 4BR+ reviews." },
      { t: "A chalet shell: worth something at 4BR only", img: FP("bb2_chalet").src, cap: FP("bb2_chalet").cap, src: fpSrc("bb2_chalet"),
        d: () => " At 4BR chalets earn " + X(BB.styleCmp.chalet.by["4BR"].idx) + " against " + X(BB.styleCmp.other.by["4BR"].idx) + "; at 5BR+ " + X(BB.styleCmp.chalet.by["5BR+"].idx) + " against " + X(BB.styleCmp.other.by["5BR+"].idx) + " (see the comparison above)." },
      { t: "A garage, basement or loft to convert", img: FP("bb2_garage").src, cap: FP("bb2_garage").cap, src: fpSrc("bb2_garage"),
        d: () => " The cheapest route to a game room or bunk space; the sheets budget " + upg("game_room") + " for conversions." },
      { t: "A flat lot with parking", img: FP("bb2_lot").src, cap: FP("bb2_lot").cap, src: fpSrc("bb2_lot"),
        d: () => " Room for several vehicles, boats and snowmobile trailers (document), and for lawn games." },
    ],
    improve: [
      { t: "Interior finish: the biggest cosmetic lever", img: FP("bb2_dated").src, cap: FP("bb2_dated").cap, src: fpSrc("bb2_dated"),
        d: () => " Updated 4BR+ interiors earn " + X(BB.finishPerf.bb2.updated.idx) + " their size’s median (" + BB.finishPerf.bb2.updated.n + " homes, " + PCT(BB.finishPerf.bb2.updated.topShare) + " in the top quarter) against " + X(BB.finishPerf.bb2.dated.idx) + " for dated ones (" + BB.finishPerf.bb2.dated.n + ")." },
      { t: "Kitchen refresh", img: FP("bb2_kitchen").src, cap: FP("bb2_kitchen").cap, src: fpSrc("bb2_kitchen"),
        d: () => " Oak cabinets and white appliances are what “dated” mostly means here; the sheets budget $25k for kitchen renovations." },
      { t: "Same bones, updated", img: FP("bb2_updated").src, cap: FP("bb2_updated").cap, src: fpSrc("bb2_updated"),
        d: () => " A log-cabin vocabulary with new furniture, lighting and a styled fireplace: furnishing lines run $50–80k in the sheets." },
    ],
    add: [
      { t: "Hot tub", d: () => cost("hot_tub", "$20k with deck reinforcement") },
      { t: "Sauna (strongest 4BR signal)", d: () => cost("sauna") },
      { t: "Game room conversion", d: () => cost("game_room") },
      { t: "Bunk beds", d: () => cost("bunks") },
      { t: "Pool table", d: () => cost("pool_table") },
      { t: "Fire pit, outdoor dining, string lights", d: () => cost("fire_pit") + cost("outdoor_dining_area").replace(" <b>", " Dining <b>") },
    ],
  },
};
function ptById(id) { return BB.points.find((p) => p.id === id) || {}; }

// ---------------------------------------------------------------------------
// Reads for the ladder, the chalet comparison and the value-add comps
// ---------------------------------------------------------------------------
BBC.levelsRead = () => {
  const L = BB.levels, lv = (lab) => L.find((x) => x.label === lab);
  const a = lv("$80–100k"), b = lv("$100–120k"), c = lv("$120–150k"), d = lv("$150k+"), u = lv("Under $80k");
  return "<p><strong>$80–100k</strong> (" + a.n + " homes) is mostly ordinary log cabins and houses (" + a.other + " against " + a.chalet + " chalets) sleeping about " + a.sleeps + ", with a hot tub in " + PCT(a.hot_tub) + " and almost nothing in a hotspot (" + PCT(a.hotspot) + "). This is the document’s traditional 4BR: a clean, standard house is enough.</p>" +
    "<p><strong>$100–120k</strong> (" + b.n + "): capacity and bathrooms separate it from $80k, not architecture. Median sleeps rise to " + b.sleeps + ", " + PCT(b.baths25) + " have 2.5+ baths, " + b.five + " of " + b.n + " are 5BR+, and chalets are still a minority (" + b.chalet + ").</p>" +
    "<p><strong>$120–150k</strong> (" + c.n + "): game rooms (" + PCT(c.game_room) + ") and updated interiors (" + PCT(c.updated) + ") become the norm, and location starts to matter: " + PCT(c.hotspot) + " sit in a revenue hotspot.</p>" +
    "<p><strong>$150k+</strong> (" + d.n + "): everything at once. Every home has 2.5+ baths and a hot tub, " + PCT(d.updated) + " have updated interiors and " + PCT(d.hotspot) + " are in a hotspot. Below $80k (" + u.n + "), dated interiors (" + PCT(u.dated) + ") and homes farther from the park are common.</p>" +
    '<p class="muted">Amenity shares are the listings’ own flags, which miss some features. Interior finish and building style are by eye from each listing’s first eight photos.</p>';
};
BBC.styleRead = () => {
  const C = BB.styleCmp.chalet, O = BB.styleCmp.other;
  return "<p><strong>The chalet premium is a 4BR effect, and part of it is something else.</strong> At 4BR chalets earn " + X(C.by["4BR"].idx) + " their size’s median against " + X(O.by["4BR"].idx) + " (" + C.by["4BR"].n + " and " + O.by["4BR"].n + " homes); at 5BR+ there is no difference (" + X(C.by["5BR+"].idx) + " and " + X(O.by["5BR+"].idx) + "). " +
    "Chalets are more often updated inside (" + PCT(C.all.updated) + " against " + PCT(O.all.updated) + "), more often in the Henrys Lake east hotspot (" + PCT(C.all.henrys) + " against " + PCT(O.all.henrys) + ") and more often have 2.5+ baths (" + PCT(C.all.baths25) + " against " + PCT(O.all.baths25) + "). " +
    "Leaving out the hotspot narrows the gap to " + X(C.noHenrysHot.idx) + " against " + X(O.noHenrysHot.idx) + "; among updated homes only it is " + X(C.updatedOnly.idx) + " against " + X(O.updatedOnly.idx) + " (" + C.updatedOnly.n + " and " + O.updatedOnly.n + " homes). " +
    "So a glazed-gable shell adds something at 4BR on top of finish and location, but it doesn’t replace them, and at 5BR+ it buys nothing measurable.</p>";
};
BBC.valueAddRead = {
  bb1: () => {
    const V = BB.vaStats.bb1, F = BB.finishPerf.bb1;
    return "<p>Two of the document’s own references qualify as well: the Henrys Lake Log Cabin and Uncle Tom’s, above. At 1–2BR, interior finish shows no link to revenue (dated " + X(F.dated.idx) + ", standard " + X(F.standard.idx) + ", updated " + X(F.updated.idx) + " their size’s median). " +
      "What separates ordinary cabins is where they sit: " + V.prime.top + " of the " + V.prime.n + " in Henrys Lake or a hotspot are in the top quarter, against " + V.rest.top + " of " + V.rest.n + " elsewhere (median " + X(V.prime.idx) + " against " + X(V.rest.idx) + "). " +
      "That supports buying ordinary or dated cabins and spending on the outdoor package rather than the interior.</p>";
  },
  bb2: () => {
    const V = BB.vaStats.bb2, F = BB.finishPerf.bb2, U = BB.uwCompLook.bb2, G = BB.fin.groups.bb2;
    return "<p><strong>Value-add works where the location carries the rate.</strong> Of the ordinary-looking 4BR+ homes (log cabins and houses with standard or dated interiors), " + V.prime.top + " of the " + V.prime.n + " in Henrys Lake or a hotspot reach the top quarter, against " + V.rest.top + " of the " + V.rest.n + " elsewhere (median " + X(V.prime.idx) + " against " + X(V.rest.idx) + " their size). " +
      "Away from those pockets a dated house needs the full update to compete: updated 4BR+ interiors earn " + X(F.updated.idx) + " against " + X(F.dated.idx) + " for dated ones.</p>" +
      "<p>The 4–5BR underwriting sheets already assume that: " + U.updated + " of the " + U.classified + " comps behind them that could be classified have updated interiors and none is dated, and their setup budgets run " + K(G.setupMin) + "–" + K(G.setupMax) + ". Most of those sheets are in the reservoir area, outside the pockets, so the update is not optional there.</p>";
  },
};
