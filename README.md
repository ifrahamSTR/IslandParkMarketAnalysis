# Island Park, ID — STR Market & Location Analysis

Static site (no build step), the same template as the Galveston, Bend, Gulf Shores and Boone sites. It covers **Sections 2–6**:
- Market
- Location Analysis by Bedroom Size
- Why Location Changes the Rate
- Traveller Demographics
- STR Regulations

It also has the **Underwritten Properties** page (`underwritten.html`), linked from an Underwriting strip under the hero, and the **Buy Boxes** page (`buybox.html`, 2026-12-01), linked from the header of both pages and the hero.

Live: https://ifrahamstr.github.io/IslandParkMarketAnalysis/ (repo `ifrahamSTR/IslandParkMarketAnalysis`).

## Where the content comes from

- **Listings:** `../IslandPark - ID - Iqbal.xlsx` (snapshot 2026-10-12) → `Cleaned_Data`, entire homes only: 237 of 238. The one private room (abnb_13124539) is left out.
- **The Idaho STR Revenue Discovery site, reused rather than re-researched** (`Tools/STRClusterDiscovery/Idaho/webpage`):
  - the Section 6 regulations (its Island Park research, verified 2026-09-17: Idaho HB 583, Fremont County's old permit, the 8% tax, *North Henry's Lake HOA v. Norton*);
  - the statewide comparison on the market card. Its data are 5,736 Idaho listings from Snowflake, 2026-09-16, and its Island Park region holds 322 of them: median actual revenue $59.7k vs $32.3k statewide, ADR $390 vs $184, and 56 of Idaho's 235 $90k+ listings.
- **New research (2026-10-14), with sources on the page:**
  - NPS: Yellowstone's 2025 visits, and its monthly shares, which give the season strip;
  - Visit Idaho: 950+ miles of groomed snowmobile trails;
  - Idaho Parks & Recreation (Henrys Lake);
  - IDFG (the Henry's Fork in Harriman).
- **Hero photo:** Henrys Lake State Park, by Tony Webster, CC BY 2.0 (Wikimedia Commons).

## Location model (kept simple on purpose)

`../notebooks/market_common.py`:
- **Distance to Yellowstone:** straight-line km to the West Entrance, in three bands: under 25 km (75 homes), 25–35 km (81) and 35 km+ (81).
- **Five Ward areas** along US-20, north to south:
  - Henrys Lake (25);
  - North Island Park (20);
  - Macks Inn & Big Springs (64);
  - Island Park Reservoir (101);
  - Last Chance & Harriman (27).
- **Screening flags:** lake access and waterfront come from the host's amenity flags and are signals only.

Findings: size sets the rate (20 of the 24 Top 10% are 4BR+). Henrys Lake is 1.63× typical for its sizes and holds 10 of the 24 Top 10%. Under 25 km is 1.14×, 35 km+ 0.91×, and the 4BR gap is the clearest. 5BR+ earn about typical at any distance. A hot tub is close to standard: 23 of the 24 Top 10% have one.

## Pipeline

1. `python ../notebooks/build_overview_notebook.py`, then run `jupyter nbconvert --to notebook --execute --inplace --ExecutePreprocessor.kernel_name=str ../notebooks/islandpark_overview.ipynb`. The builder is shared and identical across markets.
2. `python scripts/generate_webpage_data.py` writes `js/region_data.js`, the Section 3 map and `data/listings.json`.
3. Underwriting sheets: `python scripts/export_uw_tabs.py` writes every numbered tab of `../Island Park Underwriting Iqbal.xlsx` (107, 108, 110, 111, 113–117, 121, 122, 127; "Copy of 127" becomes `127 (2)`) to `underwriting/source_csv/UW'ing - NNN.csv`, cell for cell as a Google Sheets CSV download (each cell's cached value in its number format; open and save the workbook first so the formulas are recalculated). The October CSVs 109 and 112, which are not in the new workbook, are kept in `underwriting/archive/` and are not shown.
4. `python scripts/build_underwritten.py` geocodes with the US Census geocoder, audits the comps, works out the revenue hotspots, and runs `node tests/test_underwritten.mjs` (156 checks).
5. Browser test: `NODE_PATH=<playwright-core node_modules> node tests/test_underwritten_browser.mjs` (115 checks).

## Underwriting page and comp picker (ported from Flagstaff, 2026-11-29)

`underwritten.html` now runs the Flagstaff comp picker's code (`../../Flagstaff/webpage/README.md` describes every feature): the bed / bath / distance-band chips above the map, click and box select (Shift-drag adds, Alt-drag or Box remove unselects), the selection tray, Overview vs property mode (click a target to view only it; Esc or Overview goes back), the Zillow search strip (zillow.com/island-park-id/ framed on the market, one of the five areas or the map view), My comps (confirm ticked comps, Low / Mid / High colour marks, every cell editable), the OPEX defaults by bedrooms and sqft for new listings, and the Sheet tab's comp table working like Google Sheets (paste blocks, select / copy / cut / clear ranges, arrows and Enter).

What is Island Park's own:

- **Distance to Yellowstone** takes the place of Flagstaff's "setting": straight-line km to the West Entrance, under 25 / 25–35 / 35 km+ (the same bands as the market page). A band chosen on a target's card wins. The map draws the 25 and 35 km rings and the West Entrance.
- **Lakes and hotspots** take the place of the peaks: Henrys Lake and Island Park Reservoir (OpenStreetMap outlines, `../notebooks/islandpark_geo.json`), each home's km to the nearest shore (the "Lake" column), and the revenue hotspots.
- **No default revenue floor** in the picker (the old page used $90k, which greyed out about three quarters of the homes); set one with "Revenue ≥".
- **Storage keys** stay `islandparkUW.*`, so edits and listings saved in a browser before the port carry over.

### Revenue hotspots (checked 2026-11-29)

The user expected two hotspots, around the reservoir and around Henrys Lake, possibly in some sort of community. Checked on the 237 homes (`market_common.hotspots`): DBSCAN (1.5 km, 4 homes) on the homes in the top 25% for their bedroom size; each cluster's outline is its hull pushed out 0.6 km; a cluster counts only when **all** the homes inside it have a median of at least 1.10× their size's typical revenue and at least 40% are top-25% homes. Market: 1.00×, $68k.

| Hotspot | Homes | Median vs size-typical | Median revenue | Top 25% |
|---|---|---|---|---|
| Henrys Lake east (Howard Creek Dr, Big Horn Ln, Nez Perce Dr off US-20) | 14 | 1.72× | $129k | 100% |
| Trude, east of US-20 | 7 | 1.22× | $76k | 71% |
| Reservoir south shore (Lakeside Lodge, Centennial Mountain Shores) | 9 | 1.21× | $122k | 56% |
| Reservoir northeast arm (McCrea Bridge) | 11 | 1.13× | $86k | 45% |

- Henrys Lake is confirmed and is the strongest pocket in the market. It is not the lakeshore itself (homes within 2 km of the shore: 1.23×, 47% top 25%) but a cluster of big branded lodges 3–5 km east of the lake (Bison Creek, Imperial Elk, Bighorn, Bison Meadows…), about 10 miles from Yellowstone.
- The reservoir is confirmed as two shore pockets, not the whole reservoir area: homes within 0.5 km of the shore run 1.12×, but the rest of the Island Park Reservoir area is below the market (a 43-home cluster on the north shore is 0.96×).
- "Some sort of society": no subdivision or HOA name for these clusters could be found (OpenStreetMap has none; the state parcel service did not answer). One named association is on record: *North Henry's Lake Homeowners Association v. Norton* (Idaho Supreme Court, docket 51990, 2026) held that the HOA's 2016 covenant amendment barring rentals under 30 days does not bind a lot whose owner never agreed in writing (Idaho Code § 55-3211). Where that subdivision lies was not confirmed, so it is not tied to a hotspot. The Pinion Pines chalets at Last Chance (12 listings) are a managed complex but earn at or below the market, so they are not a hotspot.

### Sheet checks (2026-11-29 workbook)

- **3506 Glen Tree Dr** ("Copy of 127", $975,000) could not be geocoded and OpenStreetMap does not name the street: place its pin on the map, then Export pins.
- Comp rows that are not Airbnb links: file 114 row 30 holds a note ("Location Far away so Revenue lower"), file 121 row 35 a YouTube link.
- Several sheets share the same Property Details (beds / baths, lot, sqft), probably copied from one sheet to the next: 107 / 108 / 117; 114 / 115; 116 / 121 / 122; 127 / 127 (2).
- Every sheet's amortization block runs a few dollars ahead in its Total Paydown column, as before; reported, not changed. File 113's unlabeled $4,500 setup cost stays in its own row on export.
- Some comp cells are typed in European format (`$183.628,00`): read correctly and reported under Data checks.

**Standard setup lines (2026-10-14):** every new underwriting sheet made on the page carries the five lines every "UW'ing" sheet has, in their usual rows: Furniture / Decor / Essentials (row 5), Misc, CoHost Essentials, Design/Project Management and Install/Staging/Warehousing (rows 16–19). A line that is missing or has no amount gets Galveston file 101's amount ($50,000 / $25,000 / $3,500 / $25,000 / $18,250); a line the starting sheet already prices keeps its own amount. Rule: `UWRules.withStandardSetup` in `js/underwritten/uw-rules.js`, applied when a listing is created and whenever a new-listing sheet is shown or downloaded.

**Standard OPEX lines (2026-10-15):** every new underwriting sheet made on the page carries all fifteen monthly OPEX lines with a value, never empty. A missing or blank line gets Galveston file 101's amount, rounded: Internet $100, Utilities $500, Pest Control $50, Pool/Hot Tub Maintenance $200, Outdoor/Landscaping $100, Software $0, Household Supplies $250, Cleaning $275 × 6 turns ($1,650), Other $0, Property Taxes $900 (101 has $924), Insurance HOI $600, CapEx Reserve $500, MISC $0, HOA fees $0, PMI $0. That's $4,850 a month in total. A $0 line is written as the sheet's "$ -". A line the starting sheet already prices keeps its own amount. Rule: `UWRules.withStandardOpex` in `js/underwritten/uw-rules.js`.

## Buy Boxes page (`buybox.html`, 2026-12-01)

Presents and tests the buy boxes in `../BuyBox-Island Park.docx`, in this order: **Buy Box 1, Couples Retreat (1–2BR)**, then **Buy Box 2, Large Houses (4BR+)** (Buy Box 3 was added on 2026-12-03, below). Since 2026-12-02 the .docx is one file holding all three boxes in that order; the originals (the two-box file, which listed the 4BR+ box first, and the separate Medium Cabins file) are in `../archive/`.

Page parts:
- **The buy-box document:** collapsible, rendered from the .docx by `scripts/docx_to_html.py`. It keeps every table, merged cells, shading, bullets and all links (87 across the three boxes), and copies the file to `assets/buybox/BuyBox-Island-Park.docx` for download. Reading notes list the file's copy-paste issues (the 2BR "Cabin" in the 4BR+ design list, two "Wooden6" labels, the Google-redirect Chalet5 link, MapLink without a link).
- **Overview**, then a **side-by-side picker** (two cards, as on the Clearwater site) under "Detailed analysis": only the chosen box's analysis is shown (`#bb1` / `#bb2`; any link or URL hash into a box opens it, and each box has a "Switch to" link). Each box has the same eight parts: revenue (strip chart per bedroom size with the document's target bands), design (the document's references with photos, grouped by what the photos show), amenities (within-size comparisons plus the upgrade costs budgeted in the sheets), outdoor space, location (Leaflet map with filters, hotspots, references and underwritten targets), guests (trip tags plus review text), financials (underwriting sheets, break-even revenue, the 20% screen) and risks.
- **Justification** and a short regulations block that points to Section 6.

Rebuild:
1. `python scripts/build_underwritten.py` first if the underwriting sheets or listings changed (it writes `data/comps.json` and `data/underwritten.json`).
2. `python scripts/build_buybox.py` (str env) writes `js/buybox_data.js` and resizes the chosen reference photos into `assets/buybox/photos/`.
3. `python scripts/docx_to_html.py` re-renders the document block between the `BUYBOX-DOC` markers in `buybox.html`.

Inputs outside this repo (in `../research/buybox/`, not published): the 24 most recent Airbnb reviews of each 1–2BR and 4BR+ listing (`reviews/`, collected 2026-12-01 with `fetch_reviews.js`, headless Chrome), and up to 16 photos per design reference (`ref_photos/`, from each listing's page). Only aggregate review counts reach the page.

Findings worth knowing before editing the page:
- The Couples Retreat's $70k revenue floor is the 94th percentile of 1–2BRs (4 of 66 homes; 3 of them are the document's own references).
- Sheets 107, 108, 110 and 111 say 4 BR / 3 BA (projected), but their comps are the nine 1–2BR couples cabins and their revenue cases fit Buy Box 1, so the page shows them there with a "confirm bedrooms" flag. Sheets 111 and 117 have no down payment (financed at 100%). Sheet 107 is on N Pinehaven Dr; the document names Pinehaven as rental-restricted.
- Break-even revenue on the page is each sheet's own numbers solved for zero cash flow, with OPEX taken as linear between its low and mid cases.
- Amenity flags miss some features: the Cabin reference's hot tub, Wooden's sauna and Chalet1's theater are in their listing text only (marked * on the cards).

### Buy Boxes page, 2026-12-02 revision

Each box now has seven parts: revenue, design and features, amenities and outdoor space, location, guests, financials, risks.
- **Large Houses revenue ladder** (`js/buybox/bb-ladder.js`). It shows every 4BR+ home in Cleaned_Data (108) in $10k bands, with chalets beside other cabins and houses. There is a 4BR / 5BR+ filter, a document-references-only filter, and the document's revenue targets as tags. Each band opens to photo cards with revenue, BR/BA, sleeps, interior finish, listed amenities and the Airbnb link. A level table sums up each band. This replaces the 4BR+ strip chart and the 13 large reference cards; the references now appear in one compact table that links to their ladder bands.
- **Building style and interior finish** were judged by eye from each listing's first 8 Airbnb photos, for all 174 1–2BR and 4BR+ homes. The rules are in `../research/buybox/look_raw.py` and the result in `look.json`.
  - Chalet means a dominant steep front gable, usually glazed.
  - Homes whose photos don't show the building are left unclassified, not guessed.
  - Four listings return 404 on Airbnb (2026-12-01) and are marked as removed.
- **Reference names:** the 18 document references go by their hosts' property names (for example Chalet1 = Isle Haven, Wooden2 = The Copper Cowboy). The DOCX label stays as a tag. The names live in `BBC.names` in `js/buybox/bb-content.js` and are used by the cards, ladder, maps, chart tooltips and tables. The .docx itself is unchanged.
- **Design and features:**
  - a chalet-vs-other comparison with location, finish and bathrooms shown beside it;
  - "buy it / fix it / add it" feature references with photos;
  - achievable comps: ordinary or dated homes in the top quarter for their size.
- **Amenity library:** photos from 1,200px originals, saved at 800px, of each amenity from basic to premium. Every photo was checked by eye. They are merged into the amenity section, which replaces the separate outdoor section.

Research files (in `../research/buybox/`, not published):
- `thumbs/<id>/` (first 8 photos, `all_urls.json`);
- `look.json`;
- `amenity_library.json` with `library_spec.py`;
- `feature_photos.json` with `feature_spec.py`.

`build_buybox.py` reads them and saves the used photos to `assets/buybox/ladder/` (640px) and `assets/buybox/amen/` (800px). Photos are lazy-loaded on the page.

### Document block, 2026-12-03

The buy-box document block shows the DOCX word for word, plus the property's name beside each Airbnb link (`js/buybox/bb-doc.js`, names from `BBC.names`). The verdict summary and research notes added on 2026-12-03 were removed the same day.

### Buy Box 3: Medium Cabins, 2026-12-03

A third box, the "3rd BuyBox" (first drafted as a separate .docx, now the third table of `../BuyBox-Island Park.docx`): 3–5BR, 2+ baths, sleeps 6–11 (64 homes: 38 3BR, plus 26 4–5BR that also meet the Large Houses bedroom criterion; neither box was redrawn, and the page explains the overlap by capacity). Shown third, after Couples Retreat and Large Houses.

- **The document.** The draft had four sections copied from Large Houses. `../research/buybox/complete_bb3_docx.py` rewrites Architectural Style, Backyard/Deck Size, Design / Top Designs and Analyst Notes (figures computed from Cleaned_Data, comps chosen from listing photos, named and linked), restores North Island Park's location line (Google Docs had turned the text between two "$" signs into an equation) and fixes the chalet price ($50,000 → $500,000). All other rows are as drafted. `../research/buybox/merge_buybox_docx.py` then merged it with the two-box file into the single `../BuyBox-Island Park.docx` (2026-12-02: boxes in order 1, 2, 3, one landscape page each; tables unchanged, Box 3 links given new relationship ids). `scripts/docx_to_html.py` renders it as the third part of the document block.
- **Research.** The 38 3BR homes were new: `research/buybox/thumbs_ids.py` (first 8 photos, or 24 for comp candidates), `look_raw_bb3.py` (classified by eye, merged into `look.json`; one listing 404), reviews via `fetch_reviews.js` (888 reviews), `library_spec_bb3.py` (amenity library `bb3` + `bb3_*` feature photos, checked on a preview sheet).
- **Build.** `build_buybox.py` adds `df.in3`, `seg.bb3` (capacity × bedroom matrix, overlap with Large Houses, doc tiers, areas, hotspots, amenities, top 10, guests), `design3` (chalet/A-frame, updated cabin, traditional, unclassified), `levels3`, `valueAdd.bb3` (standard or dated interiors already earning $80k+), `refs.bb3` (read from the completed document's links), and `fin.fit`: break-even revenue fitted linearly across the 11 sheets with a down payment (r² 0.96), used for the price test because no sheet is a medium cabin.
- **Ladders.** `js/buybox/bb-ladder.js` now serves both ladders: every square shows the home's Sleeps value, with bedroom and sleeps filters, a live median summary by design group, bedrooms and capacity, and each band's capacity range and summary.

