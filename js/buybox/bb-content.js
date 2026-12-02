/**
 * Buy Boxes page: hand-written content. The criteria quote BuyBox-Island Park.docx;
 * every figure in the reads is pulled from BB (js/buybox_data.js), never typed in.
 * Design notes describe what the listing photos show (checked 2026-12-01); they are
 * observations, not statistics.
 */
const K = BBX.k, PCT = BBX.pct, X = BBX.x;
const SEG1 = BB.seg.bb1, SEG2 = BB.seg.bb2, SEG3 = BB.seg.bb3;
const area1 = (k, id) => SEG1.areas[k].find((a) => a.id === id);
const area2 = (k, id) => SEG2.areas[k].find((a) => a.id === id);
const area3 = (k, id) => SEG3.areas[k].find((a) => a.id === id);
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
  "<strong>Buy Box 3 · Medium Cabins is a separate .docx, completed for this page.</strong> Architectural Style, Backyard/Deck Size, Design / Top Designs and Analyst Notes had been copied from the Large Houses box; they now describe 3–5BR homes sleeping 6–11, from the segment’s data and listing photos, with named, linked comps. Two copy errors were fixed: North Island Park’s location line (Google Docs had turned the text between two “$” signs into an equation, which hid “$77k across nine properties. Includes Chandler’s Lodge ($”) and the chalet price band ($50,000 → $500,000). Every other row is as drafted.",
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
  bb3: {
    id: "bb3", num: 3, name: "Medium Cabins", sizeLabel: "sleeps 6–11",
    thesis: "A 3–5 bedroom cabin with 2+ baths that sleeps 8–10 for a family or two, bought at $300–600k and earning on its interior, outdoor kit and location rather than on bedroom count.",
    spec: [
      ["Bedrooms / baths", "3–5 BR, 2+ BA"], ["Sleeps", "6–11"],
      ["Design", "Traditional wooden cabins, attractive modern rustic cabins, modern chalets and distinctive designs"],
      ["Must-haves", "Hot tub, fire pit, outdoor dining area, BBQ grill, family-friendly facilities"],
      ["Nice-to-haves", "Sauna, covered deck, outdoor lounge, fireplace, views, lake access, compact indoor entertainment"],
      ["Revenue target", "$60–80k traditional · $80–100k attractive · $100–120k chalet or distinctive"],
      ["Purchase price", "$300–500k traditional · $400–600k attractive · $500–750k distinctive"],
      ["Locations", "Henrys Lake east; then North Island Park; then Macks Inn & Big Springs; reservoir pockets as an alternative; Last Chance & Harriman last"],
    ],
    hero: ["3–5 BR · 2+ BA", "Sleeps 6–11", "$60–120k by type", "$300–750k by type"],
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
  "1265229442245816443": { name: "Henrys Lake Handcrafted Log Cabin", short: "Henrys Lake Log Cabin", desc: "Traditional log cabin with covered porch and barrel sauna" },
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
Object.assign(BBC.names, {
  "1093682750941076087": { name: "Chandler’s Lodge", short: "Chandler’s", desc: "Timber gable chalet by the river, private dock" },
  "1484288774057906189": { name: "Roaming Buffalo", short: "Roaming Buffalo", desc: "Single-storey cabin house, updated pine interior, covered lounge pavilion" },
  "1399415181740473619": { name: "Awayframes A-frame", short: "Awayframes", desc: "New black A-frame on the reservoir’s northeast arm" },
  "1597209745138841810": { name: "Awayframes A-frame (second unit)", short: "Awayframes II", desc: "New black A-frame on the reservoir’s northeast arm" },
  "1358883617663794731": { name: "Alaskan Moose Lodge", short: "Alaskan Moose", desc: "Dark gable chalet with a glazed great room, Henrys Lake east" },
  "1257762189691917985": { name: "Yellowstone Timber Lodge", short: "Timber Lodge", desc: "Log chalet with a glazed gable and wraparound deck" },
  "51376443": { name: "Mountain View Yellowstone Cabin", short: "Mountain View", desc: "Two-storey wood house with valley views, honey-pine great room" },
  "29840486": { name: "Aspen Heights Cabin", short: "Aspen Heights", desc: "Small log chalet with barrel sauna and hot tub" },
  "8192283": { name: "Beaver Springs Chalet", short: "Beaver Springs", desc: "Glass-gable timber chalet with a deck fire table" },
  "1277381158387318790": { name: "Yellowstone Hill Side", short: "Hill Side", desc: "Log cabin with stone chimney and open views" },
  "1244260208540364703": { name: "Creek Front Cabin", short: "Creek Front", desc: "Wooded creekside cabin, standard interior" },
  "1166000941375452451": { name: "New Luxury Mountain Cabin", short: "New Luxury Cabin", desc: "New single-storey cabin, modern interior" },
  "40714704": { name: "Yellowstone Meadows Lodge", short: "Meadows Lodge", desc: "Two-storey wood house with garage, pool table and bunks" },
  "937954139471247740": { name: "Yellowstone Sunset Lodge", short: "Sunset Lodge", desc: "Two-storey house, honey-pine great room" },
  "714133311371748527": { name: "Retreat in the Pines", short: "Retreat in the Pines", desc: "A-frame by the Buffalo River, honey-pine interior" },
  "1400510259416452367": { name: "Latitude 44 Lodge", short: "Latitude 44", desc: "Log cabin in a meadow, standard interior" },
  "1540752829391676420": { name: "The Luxe House", short: "Luxe House", desc: "Modern black house in the pines" },
  "1478182928717147948": { name: "Huck’s Hideaway", short: "Huck’s Hideaway", desc: "New craftsman house with sauna" },
  "1316320214032010729": { name: "7 Bears Lodge", short: "7 Bears", desc: "Dark glass-gable chalet with a basement game room" },
  "1403957849743365955": { name: "Red Rock Cabin", short: "Red Rock", desc: "Gambrel-roof house with lake view" },
  "1350218803614439130": { name: "Pine Haven Lodge", short: "Pine Haven", desc: "A-frame chalet on an acre, honey pine" },
  "1353633190724356911": { name: "Lake Breeze", short: "Lake Breeze", desc: "Tall gambrel house above Henrys Lake" },
  "1613979023789805724": { name: "Sauna & Hot Tub Ranch Cabin", short: "Sauna Ranch Cabin", desc: "Single-storey ranch cabin with barrel sauna" },
  "1387113215282322848": { name: "Stargazer’s Hideaway", short: "Stargazer’s", desc: "Cabin with fire ring and gazebo" },
  "1477003811315655890": { name: "Yellowstone Log Cabin (sleeps 10)", short: "Yellowstone Log Cabin", desc: "Two-storey log cabin in the pines" },
});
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

// ---------------------------------------------------------------------------
// Buy Box 3 · Medium Cabins (figures from BB.seg.bb3, BB.design3, BB.levels3)
// ---------------------------------------------------------------------------
const D3 = BB.design3;
BBC.roles3 = { style1: "Style: chalet or A-frame", style2: "Style: wooden cabin or house", yard: "Backyard", top1: "Top performer", top2: "Achievable", top3: "$60–80k baseline" };
BBC.amen3 = [
  { flag: "hot_tub", doc: "must", verdict: "essential", cost: "hot_tub",
    read: () => { const a = amen(SEG3.amen.all, "hot_tub"), r = SEG3.amenRev.hot_tub; return "In all " + SEG3.top10.hot_tub + " of the top ten and " + a.nWith + " of " + a.n + " homes. Homes with one earn a median " + K(r.with) + " against " + K(r.without) + " without (" + X(a.idxWith) + " vs " + X(a.idxWithout) + " their size)."; } },
  { flag: "fire_pit", doc: "must", verdict: "add", cost: "fire_pit",
    read: () => { const a = amen(SEG3.amen.all, "fire_pit"); return "Standard kit (" + a.nWith + " of " + a.n + "; " + SEG3.top10.fire_pit + " of the top ten). No revenue gap (" + X(a.idxWith) + " vs " + X(a.idxWithout) + "), so it is expected, not a premium."; } },
  { flag: "outdoor_dining_area", doc: "must", verdict: "add", cost: "outdoor_dining_area",
    read: () => { const a = amen(SEG3.amen.all, "outdoor_dining_area"); return "Only " + a.nWith + " of " + a.n + " flag one, with no revenue gap; listing flags miss many deck tables. Cheap, and the document keeps it."; } },
  { flag: "sauna", doc: "nice", verdict: "diff", cost: "sauna",
    read: () => { const a = amen(SEG3.amen.all, "sauna"); return a.nWith + " homes; they earn a median " + K(SEG3.amenRev.sauna.with) + " (" + X(a.idxWith) + " vs " + X(a.idxWithout) + "). Too few to prove much, but consistent with the 4BR finding."; } },
  { flag: "pack_n_play_travel_crib", doc: "none", verdict: "add",
    read: () => { const a = amen(SEG3.amen.all, "pack_n_play_travel_crib"); return "A family-ready signal: " + PCT(a.prevTop) + " of top-quarter homes against " + PCT(a.prevRest) + " of the rest; homes with one earn " + K(SEG3.amenRev.pack_n_play_travel_crib.with) + " against " + K(SEG3.amenRev.pack_n_play_travel_crib.without) + "."; } },
  { flag: "game_room", doc: "nice", verdict: "skip", cost: "pool_table",
    read: () => { const a = amen(SEG3.amen.all, "game_room"); return a.nWith + " homes, and they earn less (" + X(a.idxWith) + " vs " + X(a.idxWithout) + "). Games come up in " + PCT(BB.reviews.groups.bb3.mention.game, 1) + " of reviews against " + PCT(BB.reviews.groups.bb2.mention.game, 1) + " at 4BR+: a games corner, not a game room."; } },
  { flag: "lake_access", doc: "nice", verdict: "skip",
    read: () => { const a = amen(SEG3.amen.all, "lake_access"); return a.nWith + " list lake access and " + amen(SEG3.amen.all, "waterfront").nWith + " are waterfront (" + SEG3.top10.waterfront + " of the top ten). Mostly location: don’t pay for it."; } },
];
BBC.loc3 = {
  henrys: { doc: "Primary (east side)", read: () => "Highest median; " + SEG3.areaAbove100.henrys + " of " + area3("all", "henrys").n + " homes earn $100k+, and the three in the Henrys Lake east hotspot earn a median " + K(SEG3.hot.find((h) => h.id === "henrys").median) + ". Very little to buy." },
  north: { doc: "Secondary", read: () => "Median " + K(area3("all", "north").median) + "; led by Chandler’s Lodge (" + K(ptById("1093682750941076087").rev) + ", private river dock) and Aspen Heights Cabin (" + K(ptById("29840486").rev) + "). Most homes here are 4BRs (" + area3("4–5BR", "north").n + " of " + area3("all", "north").n + ")." },
  macks: { doc: "Tertiary", read: () => "The most supply outside the reservoir (" + area3("all", "macks").n + "); " + SEG3.areaAbove100.macks + " earn $100k+, two of them in the Trude hotspot. 3BRs here earn " + X(area3("3BR", "macks").idx) + " their size." },
  reservoir: { doc: "Alternative (pockets)", read: () => "Half the segment (" + area3("all", "reservoir").n + " homes) at a median " + K(area3("all", "reservoir").median) + ". The northeast arm (Awayframes) earns " + K(SEG3.hot.find((h) => h.id === "res-ne").median) + " (" + SEG3.hot.find((h) => h.id === "res-ne").n + " homes); 4–5BRs elsewhere on the reservoir earn " + X(area3("4–5BR", "reservoir").idx) + " their size." },
  lastchance: { doc: "Low priority", read: () => "One home (" + K(area3("all", "lastchance").median) + "): no basis for a target." },
};
BBC.features.bb3 = {
  acquire: [
    { t: "Capacity of 8–10 from the layout", img: FP("bb3_loft").src, cap: FP("bb3_loft").cap, src: fpSrc("bb3_loft"),
      d: () => { const m = SEG3.capMatrix.find((r) => r.label === "10"); return " 3BRs sleeping 10 earn a median " + K(m["3BR"].median) + " (" + m["3BR"].n + " homes) against " + K(m["4BR"].median) + " for 4BRs sleeping 10 (" + m["4BR"].n + "). A loft or bunk room adds capacity without the price of a fourth bedroom."; } },
    { t: "A third bathroom where it exists",
      d: () => { const b = SEG3.baths; return " Homes with 3+ baths earn a median " + K(b[2].median) + " (" + b[2].n + " homes) against " + K(b[0].median) + " with two (" + b[0].n + "). Adding a bathroom is a renovation, so buy it."; } },
    { t: "A chalet or A-frame shell, if the price allows", img: FP("bb3_aframe").src, cap: FP("bb3_aframe").cap, src: fpSrc("bb3_aframe"),
      d: () => " Chalets and A-frames earn " + K(D3.distinct.median) + " against " + K(D3.traditional.median) + " for traditional cabins, but with a standard interior only " + K(D3.distinct.notUpdated.median) + " (" + D3.distinct.notUpdated.n + " homes): the shell needs the interior to pay." },
    { t: "A garage and room for a trailer", img: FP("bb3_garage").src, cap: FP("bb3_garage").cap, src: fpSrc("bb3_garage"),
      d: () => " Gear storage, snowmobile trailers and two or three cars; common among the cabin houses that earn well." },
  ],
  improve: [
    { t: "Interior finish: the biggest lever", img: FP("bb3_dated").src, cap: FP("bb3_dated").cap, src: fpSrc("bb3_dated"),
      d: () => { const F3 = BB.finishPerf.bb3; return " Updated interiors earn a median " + K(F3.updated.median) + " (" + F3.updated.n + " homes) against " + K(F3.standard.median) + " standard (" + F3.standard.n + ") and " + K(F3.dated.median) + " dated (" + F3.dated.n + "). Oak kitchens and white appliances are what dated means here."; } },
    { t: "Same pine vocabulary, updated", img: FP("bb3_updated").src, cap: FP("bb3_updated").cap, src: fpSrc("bb3_updated"),
      d: () => " Roaming Buffalo keeps the pine walls and adds a new kitchen, furniture and lighting. Furnishing lines run $50–80k in the sheets, sized for larger homes." },
    { t: "Standard can work with the location", img: FP("bb3_std").src, cap: FP("bb3_std").cap, src: fpSrc("bb3_std"),
      d: () => " Mountain View Yellowstone Cabin earns " + K(ptById("51376443").rev) + " with a standard honey-pine interior inside the Henrys Lake east hotspot. Away from the hotspots, budget for the update." },
  ],
  add: [
    { t: "Hot tub (essential)", d: () => cost("hot_tub", "$20k with deck reinforcement") },
    { t: "Fire pit with seating", d: () => cost("fire_pit") },
    { t: "Outdoor dining and string lights", d: () => cost("outdoor_dining_area") + cost("lights").replace(" <b>", " Lights <b>") },
    { t: "Covered deck or outdoor lounge", d: () => cost("deck") },
    { t: "Sauna (differentiator)", d: () => cost("sauna") },
    { t: "Bunks for the 8–10 capacity", d: () => cost("bunks") },
  ],
};
BBC.levels3Read = () => {
  const L = BB.levels3, lv = (lab) => L.find((x) => x.label === lab);
  const a = lv("$60–80k"), b = lv("$80–100k"), c = lv("$100–120k"), d = lv("$120k+"), u = lv("Under $60k");
  return "<p><strong>Capacity does not separate the levels: median sleeps is " + a.sleeps + " at every one.</strong> What changes from the bottom to the top is the interior (updated in " + PCT(u.updated) + " under $60k, " + PCT(d.updated) + " at $120k+), the hot tub (" + PCT(u.hot_tub) + " to " + PCT(d.hot_tub) + "), the third bathroom (" + PCT(u.baths3) + " to " + PCT(d.baths3) + ") and location (" + PCT(u.hotspot) + " to " + PCT(d.hotspot) + " in a revenue hotspot).</p>" +
    "<p><strong>$60–80k</strong> (" + a.n + " homes) is mostly traditional cabins (" + a.traditional + "), the document’s first tier. <strong>$80–100k</strong> (" + b.n + ") still has " + b.traditional + " traditional cabins: the middle tier is reachable without a renovation where the cabin has a hot tub and sits closer to the park (" + PCT(b.near) + " within 25 km). <strong>$100k and up</strong> (" + (c.n + d.n) + ") is chalets, A-frames and updated cabins" + (c.traditional + d.traditional ? "; " + (c.traditional + d.traditional) + " traditional cabin" + (c.traditional + d.traditional > 1 ? "s reach" : " reaches") + " it" : "") + ".</p>" +
    '<p class="muted">Design group and interior finish are by eye from each listing’s first eight photos. Amenity shares are the listings’ own flags, which miss some features.</p>';
};
BBC.design3Read = () => {
  const d = D3.distinct, at = D3.attractive, tr = D3.traditional;
  return "<p><strong>The interior earns more than the shell.</strong> Updated log cabins and houses earn a median " + K(at.median) + " (" + at.n + " homes), above chalets and A-frames as a group (" + K(d.median) + ", " + d.n + "). Chalets and A-frames with updated interiors earn " + K(d.updatedOnly.median) + " (" + d.updatedOnly.n + "); with standard interiors " + K(d.notUpdated.median) + " (" + d.notUpdated.n + "), little more than a traditional cabin (" + K(tr.median) + ").</p>" +
    "<p><strong>Location travels with design.</strong> " + PCT(at.anyHot) + " of the updated cabins and " + PCT(d.anyHot) + " of the chalets and A-frames sit in a revenue hotspot, against " + PCT(tr.anyHot) + " of the traditional cabins. Outside the hotspots the gaps narrow: " + K(at.noHot.median) + " updated, " + K(d.noHot.median) + " chalet or A-frame, " + K(tr.noHot.median) + " traditional. So the document’s three tiers hold, but each step up needs the interior and, for $100k+, the location as well.</p>" +
    "<p><strong>Bedrooms add little at equal design.</strong> Traditional 3BRs earn " + K(tr.by["3BR"].median) + " and traditional 4–5BRs " + K(tr.by["4–5BR"].median) + ": in this box a 4–5BR sleeps no more than a 3BR does.</p>";
};
BBC.valueAddRead.bb3 = () => {
  const V = BB.vaStats.bb3, F3 = BB.finishPerf.bb3;
  return "<p><strong>The middle tier is reachable without a renovation.</strong> These homes have standard interiors and already earn $80k or more; what they share is a hot tub, 3+ baths or a chalet shell, and a location within about 25 km of the park or in a hotspot. The broader value-add test used for Large Houses (ordinary cabins and houses in their size’s top quarter) finds only " + V.all.top + " of " + V.all.n + " here, because 4–5BRs sleeping 11 or fewer are compared with 4BRs that sleep 12–16.</p>" +
    "<p>To move a traditional cabin from the " + K(D3.traditional.median) + " median toward " + K(F3.updated.median) + ", budget for the interior update as well as the outdoor kit.</p>";
};
