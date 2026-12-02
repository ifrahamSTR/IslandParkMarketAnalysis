"""Build js/buybox_data.js for buybox.html (the Buy Boxes page).

Everything on the page that is a number comes from here, from the same inputs
the rest of the site uses:

- ../notebooks/market_common.load(): Cleaned_Data, entire homes (237), size
  buckets, Ward areas, km to Yellowstone's West Entrance;
- data/comps.json: the underwriting page's listing set (hotspot membership,
  lake distance, amenity flags) built by scripts/build_underwritten.py;
- data/underwritten.json: the 13 underwriting sheets (cases, CoC, setup);
- data/geo.json: lake outlines, hotspot outlines, landmarks;
- ../research/buybox/reviews/*.json: the 24 most recent Airbnb reviews of each
  1-2BR and 4BR+ listing (collected 2026-12-01 with research/buybox/fetch_reviews.js).
  Only aggregate counts reach the page; no review text or reviewer data.
- ../research/buybox/ref_photos/: photos of the 18 design references in
  BuyBox-Island Park.docx; the chosen ones are resized into assets/buybox/photos/.
- ../BuyBox-Island Park.docx, third table ("3rd BuyBox", Medium Cabins, completed
  2026-12-03; the boxes share one file since 2026-12-02): its Airbnb links are read
  here, so the page's Medium Cabins comps are the document's.

Run: python scripts/build_buybox.py   (str env: needs pandas, scikit-learn, Pillow)
"""
import glob
import json
import re
import sys
from pathlib import Path

import numpy as np
import pandas as pd

HERE = Path(__file__).resolve().parent
WEB = HERE.parent
PROJ = WEB.parent
sys.path.insert(0, str(PROJ / "notebooks"))
import market_common as mc  # noqa: E402

RESEARCH = PROJ / "research" / "buybox"
PHOTO_OUT = WEB / "assets" / "buybox" / "photos"


def r0(x):
    return None if x is None or (isinstance(x, float) and np.isnan(x)) else int(round(float(x)))


def r1(x, d=1):
    return None if x is None or (isinstance(x, float) and np.isnan(x)) else round(float(x), d)


# ---------------------------------------------------------------------------
# Listings
# ---------------------------------------------------------------------------
df, P75, P90 = mc.load()
df["rid"] = df["Property ID"].str.replace("abnb_", "", regex=False)
comps = {c["id"]: c for c in json.loads((WEB / "data" / "comps.json").read_text())["listings"]}
assert set(df["rid"]) == set(comps), "comps.json and Cleaned_Data disagree; rebuild the underwriting data first"
df["hot"] = df["rid"].map(lambda i: comps[i]["hot"])
df["lakeKm"] = df["rid"].map(lambda i: comps[i]["snowKm"])
df["lake"] = df["rid"].map(lambda i: comps[i]["lake"])

# Performance within the home's own size bucket (same buckets and quantiles as
# the market page and the underwriting map): top 10% / top 11-25% / middle 50% / bottom 25%.
q = df.groupby("size")["idx"].quantile([0.25, 0.75, 0.90]).unstack()
df["perf"] = np.select(
    [df["idx"] >= df["size"].map(q[0.90]), df["idx"] >= df["size"].map(q[0.75]), df["idx"] >= df["size"].map(q[0.25])],
    ["exc", "comp", "typ"], "low")
assert (df["perf"].isin(["exc", "comp"]) == (df["size_tier"] == "Top 25% for its size")).all()
# percentile of each home's revenue within its own size bucket (0-100)
df["pctInSize"] = df.groupby("size")["Revenue Potential"].rank(pct=True) * 100

FLAGS = ["hot_tub", "fire_pit", "outdoor_dining_area", "sauna", "game_room", "pool_table", "movie_theater",
         "pickleball", "playground", "lake_access", "waterfront", "gym", "crib", "pack_n_play_travel_crib"]
FLAG_LABEL = {"hot_tub": "Hot tub", "fire_pit": "Fire pit", "outdoor_dining_area": "Outdoor dining area", "sauna": "Sauna",
              "game_room": "Game room", "pool_table": "Pool table", "movie_theater": "Home theater", "pickleball": "Pickleball court",
              "playground": "Playground", "lake_access": "Lake access (listed)", "waterfront": "Waterfront (listed)", "gym": "Gym",
              "crib": "Crib", "pack_n_play_travel_crib": "Pack 'n play"}
for f in FLAGS:
    df["f_" + f] = df["HAS_" + f].fillna(0).astype(int)

df["bedN"] = df["Bedrooms"].astype(int)
df["bucket"] = np.select([df.bedN <= 1, df.bedN == 2, df.bedN == 3, df.bedN == 4, df.bedN == 5], ["1BR", "2BR", "3BR", "4BR", "5BR"], "6BR+")
# Buy Box 3 (Medium Cabins): 3-5BR, 2+ baths, sleeps 6-11. Its 4-5BR homes are also in
# Buy Box 2 (box stays "bb2", in3 marks them); its 3BR homes get box "bb3".
df["in3"] = df.bedN.between(3, 5) & (df["Baths"] >= 2) & df["Sleeps"].between(6, 11)
df["box"] = np.select([df.bedN <= 2, df.bedN >= 4, df.in3], ["bb1", "bb2", "bb3"], "none")
QUAL = {"Good Data": "Good", "Possibly Good Data": "Possibly Good"}

# ---------------------------------------------------------------------------
# Design references (BuyBox-Island Park.docx). Labels are the document's own;
# "seen" is what the listing photos show (checked 2026-12-01), not a formal style.
# photos: indices into research/buybox/ref_photos/<id>/NN.jpg -> (role, index)
# ---------------------------------------------------------------------------
REFS = {
    "bb1": [
        ("A-Frame 1", "1360076435500745082", "Retro arched (gothic-arch) cabin", [("ext", 0), ("int", 8), ("out", 4)]),
        ("A-Frame2", "1308260996569139600", "True A-frame", [("ext", 0), ("int", 1), ("out", 5)]),
        ("HybridA", "51231528", "A-frame hybrid, two storeys with decks", [("ext", 0), ("int", 2), ("out", 10)]),
        ("Wooden", "1265229442245816443", "Traditional timber cabin with porch", [("ext", 0), ("int", 3), ("out", 14)]),
        ("Cabin", "27140328", "Classic log cabin in the trees", [("ext", 10), ("int", 4), ("out", 0)]),
    ],
    "bb2": [
        ("Chalet1", "1308831338509192757", "New-build glass-gable chalet", [("ext", 0), ("int", 5), ("out", 4)]),
        ("Chalet2", "1209589373692476222", "Modern black glass-gable chalet", [("ext", 0), ("int", 2), ("out", 6)]),
        ("Chalet3/Lodge", "1006249101336097778", "Timber glass-gable lodge", [("ext", 0), ("int", 4), ("out", 3)]),
        ("Chalet4", "41416486", "Full-log glass-gable chalet", [("ext", 0), ("int", 14), ("out", 9)]),
        ("Chalet5", "1360229287648381683", "Contemporary rustic chalet with valley views", [("ext", 5), ("int", 3), ("out", 2)]),
        ("Chalet6", "1347633868263928058", "Dark-timber gable chalet, wraparound porch", [("ext", 0), ("int", 5), ("out", 9)]),
        ("Wooden1", "1087149335418871030", "Timber-and-stone log home", [("ext", 0), ("int", 1), ("out", 6)]),
        ("Wooden2", "1282760066224860313", "Contemporary rustic lodge", [("ext", 6), ("int", 8), ("out", 5)]),
        ("Wooden3", "1148735702998338539", "Stone-and-timber contemporary cabin", [("ext", 6), ("int", 3), ("out", 2)]),
        ("Wooden4", "993498950997629635", "Dark contemporary cabin", [("ext", 5), ("int", 3), ("out", 0)]),
        ("Wooden5", "1433658370676011227", "Dark craftsman cabin, timber beams", [("ext", 0), ("int", 2), ("out", 4)]),
        ("Wooden6", "1131980013539849853", "Knotty-pine traditional lodge", [("ext", 5), ("int", 8), ("out", 3)]),
        ("Wooden6", "1328357687217911280", "Log lodge on an open lot", [("ext", 0), ("int", 13), ("out", 3)]),
    ],
}
REF_IDS = {rid: (box, i) for box, lst in REFS.items() for i, (_, rid, _, _) in enumerate(lst)}


def docx_refs3():
    """Medium Cabins comps: every Airbnb link in the document's third table ("3rd BuyBox"),
    with the rows and example columns that cite it (style1/style2, yard, top1/top2/top3)."""
    import zipfile
    import xml.etree.ElementTree as ET
    Wn = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
    Rn = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}"
    z = zipfile.ZipFile(PROJ / "BuyBox-Island Park.docx")
    doc = ET.fromstring(z.read("word/document.xml"))
    body = list(doc.find(Wn + "body"))
    tables = [i for i, e in enumerate(body) if e.tag == Wn + "tbl"]
    assert len(tables) == 3, tables
    assert any("".join(t.text or "" for t in e.iter(Wn + "t")).strip() == "3rd BuyBox" for e in body[tables[1] + 1: tables[2]])
    rmap = {r.get("Id"): r.get("Target") for r in ET.fromstring(z.read("word/_rels/document.xml.rels"))}
    roles = {"Architectural Style": ["style1", "style2"], "Backyard/Deck Size": ["yard"], "Design / Top Designs": ["top1", "top2", "top3"]}
    out = {}
    for tr in body[tables[2]].iter(Wn + "tr"):
        tcs = tr.findall(Wn + "tc")
        sub = "".join(t.text or "" for t in tcs[1].iter(Wn + "t")).strip() if len(tcs) > 1 else ""
        for col, role in enumerate(roles.get(sub, [])):
            for h in tcs[3 + col].iter(Wn + "hyperlink"):
                m = re.search(r"/rooms/(\d+)", rmap.get(h.get(Rn + "id"), ""))
                if m:
                    out.setdefault(m.group(1), []).append(role)
    return out


REFS3 = docx_refs3()
assert len(REFS3) == 15, len(REFS3)


def export_photos():
    from PIL import Image
    PHOTO_OUT.mkdir(parents=True, exist_ok=True)
    out = {}
    for box, lst in REFS.items():
        for label, rid, _, picks in lst:
            out[rid] = {}
            for role, k in picks:
                if box == "bb2" or role == "out":
                    continue  # 4BR+ references show in the ladder; outdoor shots now come from the amenity library
                src = RESEARCH / "ref_photos" / rid / f"{k:02d}.jpg"
                dst = PHOTO_OUT / f"{rid}-{role}.jpg"
                if not dst.exists():
                    im = Image.open(src).convert("RGB")
                    im.thumbnail((900, 900))
                    im.save(dst, "JPEG", quality=78, optimize=True, progressive=True)
                out[rid][role] = f"assets/buybox/photos/{rid}-{role}.jpg"
    return out


PHOTOS = export_photos()

# ---------------------------------------------------------------------------
# Review text signals (aggregates only)
# ---------------------------------------------------------------------------
RX = {
    "couple": r"\b(my|our) (husband|hubby|wife|boyfriend|girlfriend|fianc[eé]e?|spouse|significant other)\b|\b(husband|hubby|wife|boyfriend|girlfriend|fianc[eé]e?|spouse|partner) and (i|me)\b|\bmy partner\b|\b(anniversary|honeymoon|babymoon|romantic)\b|\bcouples? (getaway|retreat|trip|weekend)\b|\b(the two of us|just the two|perfect for (a )?couples?|great for (a )?couples?|ideal for (a )?couples?)\b",
    "occasion": r"\b(anniversary|honeymoon|babymoon|romantic)\b",
    "kids": r"\b(kids?|children|child|our (son|daughter|sons|daughters|boys|girls)|my (son|daughter|sons|daughters)|toddlers?|little ones|grandkids|grandchildren|teenagers?|family of (4|5|6|four|five|six))\b",
    "multi": r"\b(family reunion|reunion|extended family|(two|three|four|five|2|3|4|5|multiple|several) families|grandparents|grandkids|grandchildren|generations|in-laws|cousins)\b",
    "friends": r"\b(friends|girls'? trip|guys'? trip|bachelor\w*|our group|group of|large group|big group|(two|three|four|2|3|4) couples)\b",
    "pet": r"\b(dogs?|pups?|puppy|pets?)\b",
    "yellowstone": r"\b(yellowstone|old faithful|west entrance|west yellowstone)\b",
    "hottub": r"\bhot ?tubs?\b|\bjacuzzi\b",
    "firepit": r"\bfire ?pit\b|\bfire table\b|\bcampfire\b|\bs'?mores\b",
    "sauna": r"\bsauna\b",
    "quiet": r"\b(quiet|private|privacy|secluded|peaceful|serene|tranquil)\b",
    "cozy": r"\b(cozy|cosy|charming|cute)\b",
    "game": r"\b(game room|games|pool table|arcade|foosball|ping pong|air hockey|pickleball|theater|theatre)\b",
    "kitchen": r"\b(kitchen|dining table)\b",
    "space": r"\b(spacious|plenty of (room|space|beds)|room for everyone|enough (room|space|beds)|sleeping arrangements|bunk\w*)\b",
    "beds": r"\b(beds?|mattress\w*|pillows?)\b",
    "winter": r"\b(snowmobil\w*|sledding|snowshoe\w*|cross[- ]country|snow)\b",
    "water": r"\b(fish(ing)?|boat(ing)?|kayak\w*|paddle\w*|river|lake|reservoir)\b",
    "access": r"\b(driveway|dirt road|gravel road|4x4|4wd|awd|plow(ed)?|snow tires|parking)\b",
    "wildlife": r"\b(wildlife|moose|elk|deer|bison|bears?)\b",
}
RXC = {k: re.compile(v, re.I) for k, v in RX.items()}


def review_signals():
    by_id = {}
    for f in glob.glob(str(RESEARCH / "reviews" / "*.json")):
        j = json.loads(Path(f).read_text())
        by_id[j["id"]] = j["reviews"]
    rows = []
    for _, l in df[df.box != "none"].iterrows():
        for rv in by_id.get(l.rid, []):
            t = rv.get("text") or ""
            hit = {k: bool(rx.search(t)) for k, rx in RXC.items()}
            party = ("family" if (hit["kids"] or hit["multi"]) else "friends" if hit["friends"] else "couple" if hit["couple"] else None)
            rows.append({"rid": l.rid, "bucket": l.bucket, "box": l.box, "in3": bool(l.in3), "date": (rv.get("date") or "")[:10], "party": party, **hit})
    rv = pd.DataFrame(rows)
    out = {"source": "The 24 most recent Airbnb reviews of each 1–2BR, 4BR+ and Medium Cabins listing, collected 2026-12-01 (3BR homes 2026-12-03)",
           "dateMin": rv["date"][rv["date"] > ""].min(), "dateMax": rv["date"].max(),
           "share2026JunNov": r1(100 * rv["date"].between("2026-06-01", "2026-11-30").mean()), "groups": {}}
    groups = {"bb1": rv.box == "bb1", "1BR": rv.bucket == "1BR", "2BR": rv.bucket == "2BR",
              "bb2": rv.box == "bb2", "4BR": rv.bucket == "4BR", "5BR+": rv.bucket.isin(["5BR", "6BR+"]),
              "bb3": rv.in3, "3BR": rv.in3 & (rv.bucket == "3BR"), "bb3_45": rv.in3 & rv.bucket.isin(["4BR", "5BR"])}
    for g, m in groups.items():
        s = rv[m]
        ident = s["party"].notna()
        out["groups"][g] = {
            "listings": int(s["rid"].nunique()), "reviews": int(len(s)),
            "mention": {k: r1(100 * s[k].mean()) for k in RX},
            "partyIdentified": int(ident.sum()),
            "party": {p: r1(100 * (s.loc[ident, "party"] == p).mean()) for p in ["couple", "family", "friends"]},
            "partyN": {p: int((s.loc[ident, "party"] == p).sum()) for p in ["couple", "family", "friends"]},
            "occasionN": int(s["occasion"].sum()),
        }
    return out


REVIEWS = review_signals()

# ---------------------------------------------------------------------------
# Segment statistics
# ---------------------------------------------------------------------------


def dist(s):
    s = s.dropna()
    return {"n": int(len(s)), "p10": r0(s.quantile(.10)), "p25": r0(s.quantile(.25)), "median": r0(s.median()),
            "p75": r0(s.quantile(.75)), "p90": r0(s.quantile(.90)), "max": r0(s.max()), "min": r0(s.min())}


def block(d):
    if not len(d):
        return {"n": 0}
    return {**dist(d["Revenue Potential"]), "adr": r0(d["ADR"].median()), "occ": r1(100 * d["Occupancy"].median()),
            "sleeps": r1(d["Sleeps"].median()), "baths": r1(d["Baths"].median()),
            "good": int((d["Data Quality Category"] == "Good Data").sum()),
            "topShare": r1(100 * d["perf"].isin(["exc", "comp"]).mean(), 0), "idx": r1(d["idx"].median(), 2),
            "excN": int((d["perf"] == "exc").sum()), "compN": int((d["perf"] == "comp").sum())}


def size_thresholds(bucket_mask):
    d = df[bucket_mask]
    s = d["Revenue Potential"]
    return {"p25": r0(s.quantile(.25)), "median": r0(s.median()), "p75": r0(s.quantile(.75)), "p90": r0(s.quantile(.90))}


def pct_rank(s, v):
    return r1(100 * (s < v).mean(), 0)


def band_count(s, lo, hi):
    return int(((s >= lo) & ((s < hi) if hi else True)).sum())


def cap_table(d, col, bands):
    out = []
    for lab, lo, hi in bands:
        m = (d[col] >= lo) & (d[col] <= hi)
        out.append({"label": lab, **block(d[m])})
    return out


def area_table(d):
    out = []
    for a in mc.AREA_ORDER:
        out.append({"area": a, "id": mc.AREA_SHORT[a], **block(d[d.Area == a])})
    return out


def loc_table(d):
    return [{"loc": lb, **block(d[d["loc"] == lb])} for lb in mc.LOC_ORDER]


def hot_table(d):
    out = []
    for h in GEO["hotspots"]:
        out.append({"id": h["id"], "name": h["name"], **block(d[d.hot == h["id"]])})
    return out


def amen_table(d, flags):
    top = d["perf"].isin(["exc", "comp"])
    rows = []
    for f in flags:
        w = d["f_" + f] == 1
        rows.append({
            "flag": f, "label": FLAG_LABEL[f], "nWith": int(w.sum()), "n": int(len(d)),
            "prev": r1(100 * w.mean(), 0),
            "prevTop": r1(100 * w[top].mean(), 0) if top.any() else None, "nTop": int(top.sum()),
            "prevRest": r1(100 * w[~top].mean(), 0) if (~top).any() else None,
            "idxWith": r1(d.loc[w, "idx"].median(), 2) if w.sum() else None,
            "idxWithout": r1(d.loc[~w, "idx"].median(), 2) if (~w).sum() else None,
            "nWithout": int((~w).sum()),
        })
    return rows


def demo(d):
    return {"n": int(len(d)), "kids": r1(d["pct_stayed_with_kids"].mean()), "group": r1(d["pct_group_trip"].mean()),
            "pet": r1(d["pct_stayed_with_a_pet"].mean()), "other": r1(d["pct_other_reviews"].mean())}


GEO = json.loads((WEB / "data" / "geo.json").read_text())

bb1 = df[df.box == "bb1"]
bb2 = df[df.box == "bb2"]

seg = {}
# --- Buy Box 1 ---------------------------------------------------------------
in_spec1 = (bb1["Baths"] <= 1.5) & (bb1["Sleeps"] <= 6)
bb1_rev = bb1["Revenue Potential"]
seg["bb1"] = {
    "all": block(bb1),
    "buckets": {b: block(bb1[bb1.bucket == b]) for b in ["1BR", "2BR"]},
    "sizeCut": {"1BR": size_thresholds(df["size"] == "Studio-1BR"), "2BR": size_thresholds(df["size"] == "2BR")},
    "inSpec": block(bb1[in_spec1]), "outSpec": block(bb1[~in_spec1]),
    "sleeps": cap_table(bb1, "Sleeps", [("Sleeps 2–3", 0, 3), ("Sleeps 4", 4, 4), ("Sleeps 5–6", 5, 6), ("Sleeps 7+", 7, 99)]),
    "baths": cap_table(bb1, "Baths", [("1 bath", 0, 1), ("1.5 baths", 1.5, 1.5), ("2+ baths", 2, 99)]),
    "target": {"lo": 70000, "hi": 100000,
               "nInBand": band_count(bb1_rev, 70000, 100000), "nAbove": band_count(bb1_rev, 100000, None),
               "nAtLeastLo": band_count(bb1_rev, 70000, None),
               "pctLo": pct_rank(bb1_rev, 70000), "pctHi": pct_rank(bb1_rev, 100000),
               "byBucket": {b: {"nAtLeastLo": band_count(bb1[bb1.bucket == b]["Revenue Potential"], 70000, None),
                                "n": int((bb1.bucket == b).sum()),
                                "pctLo": pct_rank(bb1[bb1.bucket == b]["Revenue Potential"], 70000)} for b in ["1BR", "2BR"]},
               "nAtLeast60": band_count(bb1_rev, 60000, None)},
    "areas": {b: area_table(bb1[bb1.bucket.isin(bs)]) for b, bs in [("all", ["1BR", "2BR"]), ("1BR", ["1BR"]), ("2BR", ["2BR"])]},
    "locs": {b: loc_table(bb1[bb1.bucket.isin(bs)]) for b, bs in [("all", ["1BR", "2BR"]), ("1BR", ["1BR"]), ("2BR", ["2BR"])]},
    "hot": hot_table(bb1),
    "lakeNear": {"within2": block(bb1[bb1.lakeKm <= 2]), "beyond2": block(bb1[bb1.lakeKm > 2])},
    "amen": {b: amen_table(d, ["hot_tub", "fire_pit", "outdoor_dining_area", "sauna", "game_room", "lake_access", "waterfront", "pack_n_play_travel_crib"])
             for b, d in [("all", bb1), ("1BR", bb1[bb1.bucket == "1BR"]), ("2BR", bb1[bb1.bucket == "2BR"])]},
    "comp60": {"n": int((bb1_rev >= 60000).sum()), "median": r0(bb1_rev[bb1_rev >= 60000].median())},
    "demo": {"all": demo(bb1), "1BR": demo(bb1[bb1.bucket == "1BR"]), "2BR": demo(bb1[bb1.bucket == "2BR"])},
    "quality": {"good": int((bb1["Data Quality Category"] == "Good Data").sum()), "possibly": int((bb1["Data Quality Category"] == "Possibly Good Data").sum())},
}
# --- Buy Box 2 ---------------------------------------------------------------
bb2_rev = bb2["Revenue Potential"]
b4 = bb2[bb2.bucket == "4BR"]
b5 = bb2[bb2.bucket.isin(["5BR", "6BR+"])]
DOC_TIERS = [
    {"key": "trad4", "label": "Traditional 4BR wooden cabin", "bucket": "4BR", "rev": [80000, 100000], "price": [400000, 700000]},
    {"key": "chalet4", "label": "Well-designed 4BR chalet", "bucket": "4BR", "rev": [100000, 130000], "price": [500000, 850000]},
    {"key": "big5", "label": "Larger 5BR+ cabin or lodge", "bucket": "5BR+", "rev": [110000, 150000], "price": [600000, 1000000]},
    {"key": "exc", "label": "Exceptional (location, design and amenities)", "bucket": "4BR+", "rev": [150000, None], "price": None},
]
for t in DOC_TIERS:
    s = {"4BR": b4, "5BR+": b5, "4BR+": bb2}[t["bucket"]]["Revenue Potential"]
    lo, hi = t["rev"]
    t.update({"n": int(len(s)), "nInBand": band_count(s, lo, hi), "nAtLeastLo": band_count(s, lo, None),
              "pctLo": pct_rank(s, lo), "pctHi": pct_rank(s, hi) if hi else None})
top10 = bb2.sort_values("Revenue Potential", ascending=False).head(10)
spec2 = bb2["Baths"] >= 2.5
seg["bb2"] = {
    "all": block(bb2),
    "buckets": {"4BR": block(b4), "5BR": block(bb2[bb2.bucket == "5BR"]), "6BR+": block(bb2[bb2.bucket == "6BR+"]), "5BR+": block(b5)},
    "sizeCut": {"4BR": size_thresholds(df["size"] == "4BR"), "5BR+": size_thresholds(df["size"] == "5BR+")},
    "docTiers": DOC_TIERS,
    "bathSpec": {"in": block(bb2[spec2]), "out": block(bb2[~spec2]),
                 "by": {b: {"in": block(d[d.Baths >= 2.5]), "out": block(d[d.Baths < 2.5])} for b, d in [("4BR", b4), ("5BR+", b5)]}},
    "sleeps": {b: cap_table(d, "Sleeps", [("Sleeps ≤10", 0, 10), ("Sleeps 11–13", 11, 13), ("Sleeps 14–15", 14, 15), ("Sleeps 16+", 16, 99)])
               for b, d in [("4BR", b4), ("5BR+", b5)]},
    "areas": {b: area_table(d) for b, d in [("all", bb2), ("4BR", b4), ("5BR+", b5)]},
    "locs": {b: loc_table(d) for b, d in [("all", bb2), ("4BR", b4), ("5BR+", b5)]},
    "hot": {b: hot_table(d) for b, d in [("all", bb2), ("4BR", b4), ("5BR+", b5)]},
    "reservoirSplit": {b: {"inHot": block(d[(d.Area == "Island Park Reservoir") & d.hot.isin(["res-south", "res-ne"])]),
                           "rest": block(d[(d.Area == "Island Park Reservoir") & ~d.hot.isin(["res-south", "res-ne"])])}
                       for b, d in [("all", bb2), ("4BR", b4), ("5BR+", b5)]},
    "henrysSplit": {b: {"inHot": block(d[d.hot == "henrys"]), "restArea": block(d[(d.Area == "Henrys Lake") & (d.hot != "henrys")])}
                    for b, d in [("all", bb2), ("4BR", b4), ("5BR+", b5)]},
    "lakeNear": {"within2": block(bb2[bb2.lakeKm <= 2]), "beyond2": block(bb2[bb2.lakeKm > 2])},
    "saunaOutsideHenrys": {"with": block(b4[(b4.Area != "Henrys Lake") & (b4.f_sauna == 1)]), "without": block(b4[(b4.Area != "Henrys Lake") & (b4.f_sauna == 0)])},
    "hotTubOutsideHenrys": {"with": block(b4[(b4.Area != "Henrys Lake") & (b4.f_hot_tub == 1)]), "without": block(b4[(b4.Area != "Henrys Lake") & (b4.f_hot_tub == 0)])},
    "amen": {b: amen_table(d, ["hot_tub", "fire_pit", "outdoor_dining_area", "game_room", "sauna", "pool_table", "movie_theater",
                               "pickleball", "playground", "lake_access", "waterfront", "pack_n_play_travel_crib"])
             for b, d in [("all", bb2), ("4BR", b4), ("5BR+", b5)]},
    "top10": {"n": 10, "ids": top10["rid"].tolist(), "minRev": r0(top10["Revenue Potential"].min()),
              "hot_tub": int(top10.f_hot_tub.sum()), "fire_pit": int(top10.f_fire_pit.sum()),
              "lake_access": int(top10.f_lake_access.sum()), "waterfront": int(top10.f_waterfront.sum()),
              "game_room": int(top10.f_game_room.sum()), "sauna": int(top10.f_sauna.sum()),
              "kids": r1(top10.pct_stayed_with_kids.mean()), "group": r1(top10.pct_group_trip.mean()),
              "pet": r1(top10.pct_stayed_with_a_pet.mean()),
              "areas": top10["Area"].value_counts().to_dict(), "beds": top10["bedN"].value_counts().sort_index().to_dict()},
    "demo": {"all": demo(bb2), "4BR": demo(b4), "5BR+": demo(b5)},
    "quality": {"good": int((bb2["Data Quality Category"] == "Good Data").sum()), "possibly": int((bb2["Data Quality Category"] == "Possibly Good Data").sum())},
}

# --- Buy Box 3: Medium Cabins (3-5BR, 2+ BA, sleeps 6-11) --------------------
bb3 = df[df.in3]
bb3_rev = bb3["Revenue Potential"]
b3_3, b3_45 = bb3[bb3.bedN == 3], bb3[bb3.bedN >= 4]
DOC_TIERS3 = [
    {"key": "trad", "label": "Traditional wooden cabin", "group": "traditional", "rev": [60000, 80000], "price": [300000, 500000]},
    {"key": "attr", "label": "Attractive cabin with competitive amenities", "group": "attractive", "rev": [80000, 100000], "price": [400000, 600000]},
    {"key": "dist", "label": "Modern chalet or distinctive design", "group": "distinct", "rev": [100000, 120000], "price": [500000, 750000]},
]
for t in DOC_TIERS3:
    lo, hi = t["rev"]
    t.update({"n": int(len(bb3_rev)), "nInBand": band_count(bb3_rev, lo, hi), "nAtLeastLo": band_count(bb3_rev, lo, None),
              "pctLo": pct_rank(bb3_rev, lo), "pctHi": pct_rank(bb3_rev, hi)})
CAP3_SLEEPS = [("6–7", 6, 7), ("8", 8, 8), ("9", 9, 9), ("10", 10, 10), ("11", 11, 11)]
top10_3 = bb3.sort_values("Revenue Potential", ascending=False).head(10)
b4_all = df[df.bedN == 4]
d3_all = df[df.bedN == 3]
seg["bb3"] = {
    "all": block(bb3),
    "buckets": {"3BR": block(b3_3), "4BR": block(bb3[bb3.bedN == 4]), "5BR": block(bb3[bb3.bedN == 5]), "4–5BR": block(b3_45)},
    "sizeCut": {"3BR": size_thresholds(df["size"] == "3BR"), "4BR": size_thresholds(df["size"] == "4BR")},
    "docTiers": DOC_TIERS3,
    # sleeping capacity x bedrooms: the 3BR-vs-4BR comparison at equal capacity
    "capMatrix": [{"label": lab, "all": block(bb3[bb3.Sleeps.between(lo, hi)]),
                   **{f"{b}BR": block(bb3[(bb3.bedN == b) & bb3.Sleeps.between(lo, hi)]) for b in (3, 4, 5)}} for lab, lo, hi in CAP3_SLEEPS],
    "capBands": {k: {"3BR": block(b3_3[b3_3.Sleeps.between(lo, hi)]), "4–5BR": block(b3_45[b3_45.Sleeps.between(lo, hi)]), "all": block(bb3[bb3.Sleeps.between(lo, hi)])}
                 for k, lo, hi in [("6–8", 6, 8), ("9–11", 9, 11)]},
    "baths": cap_table(bb3, "Baths", [("2 baths", 2, 2), ("2.5 baths", 2.5, 2.5), ("3+ baths", 3, 99)]),
    "overlap": {"n": int(len(b3_45)), "n4": int((b3_45.bedN == 4).sum()), "n5": int((b3_45.bedN == 5).sum()),
                "b4lo": block(b4_all[b4_all.Sleeps <= 11]), "b4hi": block(b4_all[b4_all.Sleeps >= 12]),
                "d3out": block(d3_all[~d3_all.in3]), "d3big": block(d3_all[d3_all.Sleeps >= 12]), "d3lowBath": block(d3_all[d3_all.Baths < 2]),
                "top3": int(b3_3.perf.isin(["exc", "comp"]).sum()), "top45": int(b3_45.perf.isin(["exc", "comp"]).sum())},
    "areas": {b: area_table(d) for b, d in [("all", bb3), ("3BR", b3_3), ("4–5BR", b3_45)]},
    "areaAbove100": {mc.AREA_SHORT[a]: band_count(bb3.loc[bb3.Area == a, "Revenue Potential"], 100000, None) for a in mc.AREA_ORDER},
    "locs": {b: loc_table(d) for b, d in [("all", bb3), ("3BR", b3_3), ("4–5BR", b3_45)]},
    "hot": hot_table(bb3), "hotIn": block(bb3[bb3.hot.notna()]), "hotOut": block(bb3[bb3.hot.isna()]),
    "lakeNear": {"within2": block(bb3[bb3.lakeKm <= 2]), "beyond2": block(bb3[bb3.lakeKm > 2])},
    "amen": {b: amen_table(d, ["hot_tub", "fire_pit", "outdoor_dining_area", "sauna", "game_room", "pool_table", "lake_access", "waterfront", "pack_n_play_travel_crib"])
             for b, d in [("all", bb3), ("3BR", b3_3), ("4–5BR", b3_45)]},
    "amenRev": {f: {"with": r0(bb3.loc[bb3["f_" + f] == 1, "Revenue Potential"].median()), "without": r0(bb3.loc[bb3["f_" + f] == 0, "Revenue Potential"].median())}
                for f in ["hot_tub", "fire_pit", "sauna", "outdoor_dining_area", "game_room", "pack_n_play_travel_crib"]},
    "top10": {"n": 10, "ids": top10_3["rid"].tolist(), "minRev": r0(top10_3["Revenue Potential"].min()),
              "hot_tub": int(top10_3.f_hot_tub.sum()), "fire_pit": int(top10_3.f_fire_pit.sum()),
              "lake_access": int(top10_3.f_lake_access.sum()), "waterfront": int(top10_3.f_waterfront.sum()), "sauna": int(top10_3.f_sauna.sum()),
              "kids": r1(top10_3.pct_stayed_with_kids.mean()), "group": r1(top10_3.pct_group_trip.mean()), "pet": r1(top10_3.pct_stayed_with_a_pet.mean()),
              "areas": top10_3["Area"].value_counts().to_dict(), "beds": top10_3["bedN"].value_counts().sort_index().to_dict(),
              "hotspot": int(top10_3.hot.notna().sum())},
    "demo": {"all": demo(bb3), "3BR": demo(b3_3), "4–5BR": demo(b3_45)},
    "quality": {"good": int((bb3["Data Quality Category"] == "Good Data").sum()), "possibly": int((bb3["Data Quality Category"] == "Possibly Good Data").sum())},
}

# Whole-market ladder (1BR ... 6BR+) for the overview chart
ladder = []
for b in ["1BR", "2BR", "3BR", "4BR", "5BR", "6BR+"]:
    d = df[df.bucket == b]
    ladder.append({"bucket": b, "box": "bb1" if b in ("1BR", "2BR") else "bb3" if b == "3BR" else "bb2", "in3": int(d.in3.sum()), **block(d),
                   "revPerSleep": r0((d["Revenue Potential"] / d["Sleeps"]).median()),
                   "demo": demo(d)})

# ---------------------------------------------------------------------------
# Listing points for the strip charts and maps (both segments)
# ---------------------------------------------------------------------------
pts = []
for _, l in df[df.box != "none"].iterrows():
    ref = REF_IDS.get(l.rid)
    pts.append({
        "id": l.rid, "t": l["Listing_Title"], "box": l.box, "b": l.bucket, "br": int(l.bedN), "ba": float(l.Baths), "sl": int(l.Sleeps),
        "rev": r0(l["Revenue Potential"]), "adr": r0(l.ADR), "occ": r1(100 * l.Occupancy, 0), "lat": round(l.Lat, 5), "lng": round(l.Long, 5),
        "area": mc.AREA_SHORT[l.Area], "ys": r1(l[mc.DIST_COL]), "lakeKm": r1(l.lakeKm), "perf": l.perf, "vs": r1(l.idx, 2),
        "pct": r1(l.pctInSize, 0), "q": QUAL.get(l["Data Quality Category"], l["Data Quality Category"]), "hot": l.hot,
        "f": [f for f in FLAGS if l["f_" + f] == 1], "rt": r1(l.Ratings, 2), "nr": r0(l.Reviews),
        "ref": None if not ref else REFS[ref[0]][ref[1]][0],
        "in3": bool(l.in3), "ref3": REFS3.get(l.rid),
    })

# Design reference cards
refs_out = {}
for box, lst in REFS.items():
    rows = []
    for label, rid, seen, _ in lst:
        l = df[df.rid == rid].iloc[0]
        rows.append({"label": label, "id": rid, "seen": seen, "title": l["Listing_Title"], "url": f"https://www.airbnb.com/rooms/{rid}",
                     "br": int(l.bedN), "ba": float(l.Baths), "sl": int(l.Sleeps), "rev": r0(l["Revenue Potential"]), "adr": r0(l.ADR),
                     "occ": r1(100 * l.Occupancy, 0), "perf": l.perf, "pct": r1(l.pctInSize, 0), "vs": r1(l.idx, 2), "area": l.Area,
                     "ys": r1(l[mc.DIST_COL]), "hot": l.hot, "lakeKm": r1(l.lakeKm), "q": QUAL.get(l["Data Quality Category"]),
                     "f": [f for f in FLAGS if l["f_" + f] == 1], "rt": r1(l.Ratings, 2), "nr": r0(l.Reviews), "photos": PHOTOS[rid]})
    refs_out[box] = rows
r1df = df[df.rid.isin([x["id"] for x in refs_out["bb1"]])]
r2df = df[df.rid.isin([x["id"] for x in refs_out["bb2"]])]
refs_summary = {
    "bb1": {"n": len(r1df), "median": r0(r1df["Revenue Potential"].median()), "min": r0(r1df["Revenue Potential"].min()), "max": r0(r1df["Revenue Potential"].max()),
            "top25": int(r1df.perf.isin(["exc", "comp"]).sum()), "segMedian": r0(bb1_rev.median())},
    "bb2": {"n": len(r2df), "median": r0(r2df["Revenue Potential"].median()), "min": r0(r2df["Revenue Potential"].min()), "max": r0(r2df["Revenue Potential"].max()),
            "top25": int(r2df.perf.isin(["exc", "comp"]).sum()), "segMedian": r0(bb2_rev.median()),
            "marketTop10": int((r2df["Revenue Potential"] >= P90).sum()), "inTop10": int(r2df.rid.isin(top10.rid).sum())},
}

# ---------------------------------------------------------------------------
# Underwriting (13 sheets, all 4-5BR)
# ---------------------------------------------------------------------------
uw = json.loads((WEB / "data" / "underwritten.json").read_text())


def comp_beds_all_small(cs):
    beds = [x.get("bedrooms") for x in cs if x.get("bedrooms")]
    return bool(beds) and max(beds) <= 2


def break_even(c):
    lo, mid = c["low"], c["mid"]
    b = (mid["opex"] - lo["opex"]) / (mid["revenue"] - lo["revenue"]) if mid["revenue"] != lo["revenue"] else 0.0
    a = lo["opex"] - b * lo["revenue"]
    return r0((a + lo["pm"] + lo["ds"]) / (1 - b))

uw_rows = []
for p in uw["properties"]:
    v = next(x for x in p["versions"] if x["label"] == p["defaultVersion"])
    s, c, d, inp = v["sheet"], v["sheet"]["cases"], v["details"], v["inputs"]
    comps_ok = [x for x in v["comps"] if x.get("revenue") and (x.get("audit") or {}).get("valid", True)]
    comp_revs = [x["revenue"] for x in comps_ok]
    place = p.get("place") or {}
    beds = int(d["beds"]) if d.get("beds") else None
    price = inp["price"]
    fits = []
    for t in DOC_TIERS[:3]:
        if (t["bucket"] == "4BR" and beds == 4) or (t["bucket"] == "5BR+" and beds and beds >= 5):
            fits.append({"key": t["key"], "inPrice": t["price"][0] <= price <= t["price"][1]})
    uw_rows.append({
        "id": p["id"], "sheet": v["label"], "address": p["address"], "street": p["street"], "url": p["url"],
        "geo": None if not p.get("geo") else {"lat": p["geo"]["lat"], "lng": p["geo"]["lng"], "approx": p["geo"].get("approximate")},
        "beds": beds, "baths": d.get("baths"), "sqft": d.get("size"), "price": price,
        "setup": s["setupTotal"], "oop": s["oop"], "opexMonthly": s["opexMonthly"], "ds": c["mid"]["ds"], "loan": s["loan"],
        "dpPct": inp["dpPct"], "rate": inp["rate"],
        "cases": {k: {"rev": c[k]["revenue"], "coc": r1(100 * c[k]["coc"], 1), "opex": c[k]["opex"], "fcf": c[k]["fcf"]} for k in ("low", "mid", "high")},
        "yieldMid": r1(100 * c["mid"]["revenue"] / price, 1), "yieldLow": r1(100 * c["low"]["revenue"] / price, 1),
        "area": place.get("areaName"), "loc": place.get("loc"), "hot": place.get("hot"), "lakeKm": place.get("snowKm"),
        "compsN": len(comp_revs), "compsMedian": r0(np.median(comp_revs)) if comp_revs else None,
        "compsBeds": sorted({int(x["bedrooms"]) for x in comps_ok if x.get("bedrooms")}),
        "fits": fits, "pinehaven": "pinehaven" in p["street"].lower(),
        # Which buy box the sheet underwrites: its comp set decides (four 4BR-labelled
        # sheets carry the nine 1-2BR couples cabins as comps); no comps -> bedrooms.
        "box": ("bb1" if comp_beds_all_small(comps_ok) else "bb2"),
        "compIds": [x["id"] for x in comps_ok],
        # Break-even revenue from the sheet's own numbers: OPEX is linear in revenue
        # between its low and mid cases (opex = a + b*rev), debt service is fixed.
        "breakEven": break_even(c),
    })
uw_rows.sort(key=lambda x: x["price"])
ds_ratio = np.median([u["ds"] / u["loan"] for u in uw_rows])
for u in uw_rows:
    u["noDown"] = not u["dpPct"]
opex_ratio = [u["cases"]["mid"]["opex"] / u["cases"]["mid"]["rev"] for u in uw_rows]
opex_ratio_low = [u["cases"]["low"]["opex"] / u["cases"]["low"]["rev"] for u in uw_rows]
def grp(box):
    us = [u for u in uw_rows if u["box"] == box]
    if not us:
        return None
    om = [u["cases"]["mid"]["opex"] / u["cases"]["mid"]["rev"] for u in us]
    ol = [u["cases"]["low"]["opex"] / u["cases"]["low"]["rev"] for u in us]
    allc = sorted({i for u in us for i in u["compIds"]})
    cr = df[df.rid.isin(allc)]["Revenue Potential"]
    return {"sheets": [u["sheet"] for u in us], "opexMid": r1(100 * np.median(om)), "opexLow": r1(100 * np.median(ol)),
            "opexMonthlyMin": min(u["opexMonthly"] for u in us), "opexMonthlyMax": max(u["opexMonthly"] for u in us),
            "setupMin": min(u["setup"] for u in us), "setupMax": max(u["setup"] for u in us),
            "comps": len(allc), "compsMedian": r0(cr.median()), "compsMin": r0(cr.min()), "compsMax": r0(cr.max())}


fin = {
    "groups": {"bb1": grp("bb1"), "bb2": grp("bb2")},
    "dsRatio": round(float(ds_ratio), 5), "dpPct": 0.1, "rate": 0.075,
    "noDown": [u["sheet"] for u in uw_rows if not u["dpPct"]],
    "opexMidMin": r1(100 * min(opex_ratio)), "opexMidMax": r1(100 * max(opex_ratio)), "opexMidMedian": r1(100 * np.median(opex_ratio)),
    "opexLowMedian": r1(100 * np.median(opex_ratio_low)),
    "opexMonthlyMin": min(u["opexMonthly"] for u in uw_rows), "opexMonthlyMax": max(u["opexMonthly"] for u in uw_rows),
    "setupMin": min(u["setup"] for u in uw_rows), "setupMax": max(u["setup"] for u in uw_rows),
    "setupMedian": r0(np.median([u["setup"] for u in uw_rows])),
    "screen": 0.20, "cocTarget": 4.0,
    "midYieldPositive": sorted([(u["yieldMid"], u["cases"]["mid"]["coc"]) for u in uw_rows]),
}

# Buy Box 3 has no sheet of its own. Its price test uses the sheets' own economics:
# break-even revenue is close to linear in price across the sheets with a down payment.
uw_dp = [u for u in uw_rows if not u["noDown"]]
fit_b, fit_a = np.polyfit([u["price"] for u in uw_dp], [u["breakEven"] for u in uw_dp], 1)
fit_r2 = float(np.corrcoef([u["price"] for u in uw_dp], [u["breakEven"] for u in uw_dp])[0, 1] ** 2)
fin["fit"] = {"a": r0(fit_a), "b": round(float(fit_b), 5), "r2": round(fit_r2, 3), "n": len(uw_dp), "sheets": [u["sheet"] for u in uw_dp]}
fin["priceTable3"] = [{"price": pz, "breakEven": r0(fit_a + fit_b * pz), "screen": r0(pz * 0.2),
                       "shareBE": r1(100 * (bb3_rev >= fit_a + fit_b * pz).mean(), 0), "nBE": int((bb3_rev >= fit_a + fit_b * pz).sum()),
                       "shareScreen": r1(100 * (bb3_rev >= pz * 0.2).mean(), 0)} for pz in [300000, 400000, 500000, 600000, 750000]]
for t in DOC_TIERS3:
    t.update({"beLo": r0(fit_a + fit_b * t["price"][0]), "beHi": r0(fit_a + fit_b * t["price"][1]), "supports": [t["rev"][0] * 5, t["rev"][1] * 5]})
ids3 = set(bb3.rid)
for u in uw_rows:
    u["compsIn3"] = sum(1 for i in u["compIds"] if i in ids3)

# Upgrade costs actually budgeted in the sheets' setup lines (amenity work only)
UPGRADE_RX = [
    ("hot_tub", "Hot tub", r"^hot tub"), ("sauna", "Sauna", r"^sauna"), ("fire_pit", "Fire pit and seating", r"^firepit"),
    ("outdoor_dining_area", "Outdoor dining", r"^outdoor dining"), ("lights", "String lights", r"^string lights"),
    ("game_room", "Garage or room to game room", r"game room"), ("pool_table", "Pool table", r"^pool table"),
    ("pickleball", "Pickleball court", r"pick[el]+ball"), ("bunks", "Bunk beds or bunk-room conversion", r"bunk bed|to bunk bedroom"),
    ("deck", "Deck extension and reinforcement", r"^deck"),
]
upg = {}
for p in uw["properties"]:
    v = next(x for x in p["versions"] if x["label"] == p["defaultVersion"])
    for line in v["inputs"]["setup"]:
        for key, lab, rx in UPGRADE_RX:
            if line.get("amount") and re.search(rx, line["label"].strip(), re.I):
                u = upg.setdefault(key, {"label": lab, "amounts": [], "sheets": []})
                u["amounts"].append(line["amount"]); u["sheets"].append(v["label"])
                break
for u in upg.values():
    u.update({"min": r0(min(u["amounts"])), "max": r0(max(u["amounts"])), "n": len(u["amounts"]), "sheets": sorted(set(u["sheets"]))})
    del u["amounts"]

# Words in listing titles (marketing labels, not verified styles)
title_words = {}
for key, rx in [("aframe", r"a-?\s?frame"), ("lodge", r"\blodge\b"), ("cabin", r"\bcabin\b"), ("chalet", r"\bchalet\b")]:
    for box, d in [("bb1", bb1), ("bb2", bb2), ("bb3", bb3)]:
        m = d["Listing_Title"].str.contains(rx, case=False, regex=True)
        title_words[key + "_" + box] = {"n": int(m.sum()), **({"median": r0(d.loc[m, "Revenue Potential"].median()), "idx": r1(d.loc[m, "idx"].median(), 2),
                                       "top": int(d.loc[m, "perf"].isin(["exc", "comp"]).sum()), "henrys": int((d.loc[m, "Area"] == "Henrys Lake").sum())} if m.sum() else {})}


# ---------------------------------------------------------------------------
# Appearance of every 1-2BR and 4BR+ home (research/buybox/look.json, classified
# by eye from each listing's first 8 photos, 2026-12-01) and the photos the page
# uses for the 4BR+ ladder, the value-add comps and the amenity library.
#   style: chalet | other | unclassified     sub: C chalet, L log/timber cabin,
#   H house, A A-frame/arched, U unknown      finish: dated | standard | updated
# ---------------------------------------------------------------------------
LOOK_SRC = RESEARCH / "look.json"
THUMBS = RESEARCH / "thumbs"
LADDER_OUT = WEB / "assets" / "buybox" / "ladder"
AMEN_OUT = WEB / "assets" / "buybox" / "amen"
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36"


def photo_url(rid, k):
    return json.loads((THUMBS / rid / "all_urls.json").read_text())[k]


def fetch_photo(rid, k, dst, width):
    """Save listing photo k (index into all_urls.json) resized to width, once."""
    import urllib.request
    from io import BytesIO
    from PIL import Image
    if dst.exists():
        return
    raw = urllib.request.urlopen(urllib.request.Request(photo_url(rid, k) + "?im_w=1200", headers={"User-Agent": UA}), timeout=30).read()
    im = Image.open(BytesIO(raw)).convert("RGB")
    im.thumbnail((width, width))
    dst.parent.mkdir(parents=True, exist_ok=True)
    im.save(dst, "JPEG", quality=72, optimize=True, progressive=True)


look_raw = json.loads(LOOK_SRC.read_text()) if LOOK_SRC.exists() else {}
seg_ids = set(df.loc[df.box != "none", "rid"])
look = {}
for rid in seg_ids:
    c = look_raw.get(rid)
    if not c:
        look[rid] = {"style": "unclassified", "sub": "U"}
        continue
    sub = c["s"]
    look[rid] = {"style": "chalet" if sub == "C" else "unclassified" if sub == "U" else "other", "sub": sub,
                 "finish": {"D": "dated", "S": "standard", "U": "updated"}.get(c.get("f")), "note": c.get("n") or None}
    if c.get("gone"):
        look[rid]["gone"] = True
df["style"] = df["rid"].map(lambda r: look.get(r, {}).get("style"))
df["finish"] = df["rid"].map(lambda r: look.get(r, {}).get("finish"))

# value-add comps: top 25% for their size, ordinary or dated finish, not a chalet,
# not listed as waterfront (photos and flags, not price: acquisition cost is unknown)
df["sub"] = df["rid"].map(lambda r: look.get(r, {}).get("sub"))


# Medium Cabins design groups, after the document's three revenue tiers:
# distinct = chalet or A-frame; attractive = log cabin or house with an updated interior;
# traditional = log cabin or house with a standard or dated interior; unclassified = no exterior shown.
def dgroup(sub, fin):
    if sub in ("C", "A"):
        return "distinct"
    if sub in ("L", "H"):
        return "attractive" if fin == "updated" else "traditional"
    return "unclassified"


df["dg"] = [dgroup(a, b) for a, b in zip(df["sub"], df["finish"])]
for rid, g in zip(df.loc[df.in3, "rid"], df.loc[df.in3, "dg"]):
    look[rid]["dg"] = g
va = df[(df.box != "none") & df.perf.isin(["exc", "comp"]) & df.finish.isin(["dated", "standard"]) & df["sub"].isin(["L", "H"]) & (df.f_waterfront == 0)]
value_add = {b: va[va.box == b].sort_values("idx", ascending=False)["rid"].tolist() for b in ["bb1", "bb2"]}
# Medium Cabins: "achievable" = a standard or dated interior already earning $80k+ (the
# document's attractive-cabin tier), not listed as waterfront. The 4BR+ rule (ordinary log
# cabin or house in its size's top quarter) finds too few homes here to read.
value_add["bb3"] = df[df.in3 & df.finish.isin(["dated", "standard"]) & (df["Revenue Potential"] >= 80000) & (df.f_waterfront == 0)].sort_values("Revenue Potential", ascending=False)["rid"].tolist()

# photos: exterior for every 4BR+ home (ladder) and exterior + interior for the value-add comps
for rid, c in look_raw.items():
    if rid not in seg_ids:
        continue
    box = df.loc[df.rid == rid, "box"].iloc[0]
    want = []
    if c.get("e") is not None and (box in ("bb2", "bb3") or rid in value_add["bb1"]):
        want.append(("ext", c["e"]))
    if c.get("i") is not None and (rid in value_add["bb1"] or rid in value_add["bb2"] or rid in value_add["bb3"] or (box in ("bb2", "bb3") and c.get("e") is None)):
        want.append(("int", c["i"]))
    for role, k in want:
        dst = LADDER_OUT / f"{rid}-{role}.jpg"
        fetch_photo(rid, k, dst, 640)
        look[rid][role] = f"assets/buybox/ladder/{rid}-{role}.jpg"

# Amenity library (research/buybox/amenity_library.json): photos checked by eye
lib_raw = json.loads((RESEARCH / "amenity_library.json").read_text()) if (RESEARCH / "amenity_library.json").exists() else {}
library = {}
for box, groups in lib_raw.items():
    out_groups = []
    for g in groups:
        shots = []
        for sh in g["shots"]:
            rid, k = sh["id"], sh["k"]
            dst = AMEN_OUT / f"{rid}-{k}.jpg"
            fetch_photo(rid, k, dst, 800)
            l = df[df.rid == rid].iloc[0]
            shots.append({**sh, "src": f"assets/buybox/amen/{rid}-{k}.jpg", "rev": r0(l["Revenue Potential"]), "br": int(l.bedN), "sl": int(l.Sleeps),
                          "perf": l.perf, "title": l["Listing_Title"]})
        out_groups.append({**g, "shots": shots})
    library[box] = out_groups

# Feature reference photos (research/buybox/feature_photos.json, checked by eye)
feat_photos = {}
for key, fp in (json.loads((RESEARCH / "feature_photos.json").read_text()) if (RESEARCH / "feature_photos.json").exists() else {}).items():
    dst = AMEN_OUT / f"{fp['id']}-{fp['k']}.jpg"
    fetch_photo(fp["id"], fp["k"], dst, 800)
    l = df[df.rid == fp["id"]].iloc[0]
    feat_photos[key] = {**fp, "src": f"assets/buybox/amen/{fp['id']}-{fp['k']}.jpg", "rev": r0(l["Revenue Potential"]), "br": int(l.bedN), "title": l["Listing_Title"]}

# Levels of the 4BR+ ladder: what homes at each revenue level have in common
def level_profile(d):
    if not len(d):
        return {"n": 0}
    return {"n": int(len(d)), "chalet": int((d["style"] == "chalet").sum()), "other": int((d["style"] == "other").sum()), "unclassified": int((d["style"] == "unclassified").sum()),
            "sleeps": r1(d.Sleeps.median()), "baths": r1(d.Baths.median()), "baths25": r1(100 * (d.Baths >= 2.5).mean(), 0),
            "hot_tub": r1(100 * d.f_hot_tub.mean(), 0), "game_room": r1(100 * d.f_game_room.mean(), 0), "sauna": r1(100 * d.f_sauna.mean(), 0),
            "hotspot": r1(100 * d.hot.notna().mean(), 0), "henrys": r1(100 * (d.Area == "Henrys Lake").mean(), 0), "near": r1(100 * (d["loc"] == "Under 25 km").mean(), 0),
            "dated": r1(100 * (d.finish == "dated").mean(), 0), "updated": r1(100 * (d.finish == "updated").mean(), 0),
            "reviews": r0(d.Reviews.median()), "rating": r1(d.Ratings.median(), 2), "five": int((d.bedN >= 5).sum())}


LEVELS = [("Under $80k", 0, 80000), ("$80–100k", 80000, 100000), ("$100–120k", 100000, 120000), ("$120–150k", 120000, 150000), ("$150k+", 150000, 1e9)]
levels = [{"label": lab, "lo": lo, "hi": None if hi > 1e8 else hi, **level_profile(bb2[(bb2["Revenue Potential"] >= lo) & (bb2["Revenue Potential"] < hi)].assign(
    style=lambda x: x.rid.map(lambda r: look[r]["style"]), finish=lambda x: x.rid.map(lambda r: look[r].get("finish"))))} for lab, lo, hi in LEVELS]

# Chalet vs other, with the confounders side by side
b2 = df[df.box == "bb2"]
def grp_stats(d):
    return {**block(d), "henrys": r1(100 * (d.hot == "henrys").mean(), 0), "anyHot": r1(100 * d.hot.notna().mean(), 0), "near": r1(100 * (d["loc"] == "Under 25 km").mean(), 0),
            "baths25": r1(100 * (d.Baths >= 2.5).mean(), 0), "five": r1(100 * (d.bedN >= 5).mean(), 0), "updated": r1(100 * (d.finish == "updated").mean(), 0),
            "dated": r1(100 * (d.finish == "dated").mean(), 0), "game_room": r1(100 * d.f_game_room.mean(), 0), "sauna": r1(100 * d.f_sauna.mean(), 0),
            "reviews": r0(d.Reviews.median())}
cmp_style = {}
for s in ["chalet", "other", "unclassified"]:
    d = b2[b2["style"] == s]
    cmp_style[s] = {"all": grp_stats(d), "noHenrysHot": grp_stats(d[d.hot != "henrys"]),
                    "updatedOnly": grp_stats(d[d.finish == "updated"]),
                    "by": {k: grp_stats(x) for k, x in [("4BR", d[d.bedN == 4]), ("5BR+", d[d.bedN >= 5])]}}
# ordinary-looking homes (log cabins and houses with standard or dated interiors) by location
def mini(d):
    return {"n": int(len(d)), "idx": r1(d["idx"].median(), 2) if len(d) else None, "top": int(d.perf.isin(["exc", "comp"]).sum()), "max": r0(d["Revenue Potential"].max()) if len(d) else None}
ordinary = df[(df.box != "none") & df["sub"].isin(["L", "H"]) & df.finish.isin(["dated", "standard"])]
prime = (ordinary.Area == "Henrys Lake") | ordinary.hot.notna()
va_stats = {b: {"all": mini(ordinary[ordinary.box == b]), "prime": mini(ordinary[(ordinary.box == b) & prime]), "rest": mini(ordinary[(ordinary.box == b) & ~prime])} for b in ["bb1", "bb2"]}
va_stats["bb3"] = {"all": mini(ordinary[ordinary.in3]), "prime": mini(ordinary[ordinary.in3 & prime]), "rest": mini(ordinary[ordinary.in3 & ~prime])}
# what the underwriting sheets' comps look like
uw_comp_look = {}
for b in ["bb1", "bb2"]:
    ids = sorted({i for u in uw_rows if u["box"] == b for i in u["compIds"]})
    lk = [look[i] for i in ids if i in look and look[i]["style"] != "unclassified"]
    uw_comp_look[b] = {"n": len(ids), "classified": len(lk), "updated": sum(x.get("finish") == "updated" for x in lk), "chalet": sum(x["style"] == "chalet" for x in lk),
                       "dated": sum(x.get("finish") == "dated" for x in lk)}
look_summary = {b: {s: int(((df.box == b) & (df["style"] == s)).sum()) for s in ["chalet", "other", "unclassified"]} for b in ["bb1", "bb2"]}
BOXMASK = {"bb1": df.box == "bb1", "bb2": df.box == "bb2", "bb3": df.in3}
finish_summary = {b: {f: int((BOXMASK[b] & (df.finish == f)).sum()) for f in ["dated", "standard", "updated"]} for b in ["bb1", "bb2", "bb3"]}
finish_perf = {b: {f: grp_stats(df[BOXMASK[b] & (df.finish == f)]) for f in ["dated", "standard", "updated"]} for b in ["bb1", "bb2", "bb3"]}

# --- Medium Cabins: design groups, ladder levels, value-add, comps ---------------------------
DG3 = ["distinct", "attractive", "traditional", "unclassified"]
b3d = df[df.in3]
look_summary["bb3"] = {g: int((b3d.dg == g).sum()) for g in DG3}


def grp3(d):
    return {**grp_stats(d), "hot_tub": r1(100 * d.f_hot_tub.mean(), 0) if len(d) else None, "three": r1(100 * (d.bedN == 3).mean(), 0) if len(d) else None,
            "baths3": r1(100 * (d.Baths >= 3).mean(), 0) if len(d) else None, "sleeps10": r1(100 * (d.Sleeps >= 10).mean(), 0) if len(d) else None}


design3 = {g: {**grp3(b3d[b3d.dg == g]), "by": {"3BR": grp3(b3d[(b3d.dg == g) & (b3d.bedN == 3)]), "4–5BR": grp3(b3d[(b3d.dg == g) & (b3d.bedN >= 4)])},
               "noHot": grp3(b3d[(b3d.dg == g) & b3d.hot.isna()])} for g in DG3}
design3["distinct"]["updatedOnly"] = grp3(b3d[(b3d.dg == "distinct") & (b3d.finish == "updated")])
design3["distinct"]["notUpdated"] = grp3(b3d[(b3d.dg == "distinct") & (b3d.finish != "updated")])
design3["chalet"] = grp3(b3d[b3d["sub"] == "C"])
design3["aframe"] = grp3(b3d[b3d["sub"] == "A"])
LEVELS3 = [("Under $60k", 0, 60000), ("$60–80k", 60000, 80000), ("$80–100k", 80000, 100000), ("$100–120k", 100000, 120000), ("$120k+", 120000, 1e9)]


def level_profile3(d):
    if not len(d):
        return {"n": 0}
    return {"n": int(len(d)), **{g: int((d.dg == g).sum()) for g in DG3}, "sleeps": r1(d.Sleeps.median()), "three": int((d.bedN == 3).sum()),
            "baths3": r1(100 * (d.Baths >= 3).mean(), 0), "hot_tub": r1(100 * d.f_hot_tub.mean(), 0), "sauna": r1(100 * d.f_sauna.mean(), 0),
            "hotspot": r1(100 * d.hot.notna().mean(), 0), "near": r1(100 * (d["loc"] == "Under 25 km").mean(), 0),
            "updated": r1(100 * (d.finish == "updated").mean(), 0), "dated": r1(100 * (d.finish == "dated").mean(), 0),
            "reviews": r0(d.Reviews.median()), "rating": r1(d.Ratings.median(), 2)}


levels3 = [{"label": lab, "lo": lo, "hi": None if hi > 1e8 else hi, **level_profile3(b3d[(b3d["Revenue Potential"] >= lo) & (b3d["Revenue Potential"] < hi)])} for lab, lo, hi in LEVELS3]
refs3_rows = []
for rid, roles in REFS3.items():
    l = df[df.rid == rid].iloc[0]
    refs3_rows.append({"id": rid, "roles": roles, "title": l["Listing_Title"], "url": f"https://www.airbnb.com/rooms/{rid}", "br": int(l.bedN), "ba": float(l.Baths), "sl": int(l.Sleeps),
                       "rev": r0(l["Revenue Potential"]), "adr": r0(l.ADR), "occ": r1(100 * l.Occupancy, 0), "perf": l.perf, "vs": r1(l.idx, 2), "area": l.Area, "hot": l.hot,
                       "ys": r1(l[mc.DIST_COL]), "dg": l.dg, "finish": l.finish, "f": [f for f in FLAGS if l["f_" + f] == 1], "rt": r1(l.Ratings, 2), "nr": r0(l.Reviews)})
refs_out["bb3"] = sorted(refs3_rows, key=lambda r: -r["rev"])
r3df = df[df.rid.isin(REFS3)]
refs_summary["bb3"] = {"n": len(r3df), "median": r0(r3df["Revenue Potential"].median()), "segMedian": r0(bb3_rev.median()),
                       "top25": int(r3df.perf.isin(["exc", "comp"]).sum()), "hot": int(r3df.hot.notna().sum())}

# ---------------------------------------------------------------------------
data = {
    "upgrades": upg, "titleWords": title_words,
    "look": {r: v for r, v in look.items()}, "lookSummary": look_summary, "finishSummary": finish_summary, "finishPerf": finish_perf,
    "valueAdd": value_add, "library": library, "levels": levels, "levels3": levels3, "design3": design3, "styleCmp": cmp_style, "vaStats": va_stats, "uwCompLook": uw_comp_look, "featPhotos": feat_photos,
    "generated": pd.Timestamp.now().strftime("%Y-%m-%d"), "snapshot": mc.SNAPSHOT, "n": int(len(df)),
    "market": {"median": r0(df["Revenue Potential"].median()), "p75": r0(P75), "p90": r0(P90)},
    "sizeCuts": {k: {kk: r0(vv) for kk, vv in v.items()} for k, v in q.to_dict("index").items()},
    "ladder": ladder, "seg": seg, "refs": refs_out, "refsSummary": refs_summary, "points": pts,
    "reviews": REVIEWS, "uw": uw_rows, "fin": fin,
    "geo": {"anchor": GEO["anchor"], "lakes": GEO["lakes"], "hotspots": GEO["hotspots"], "landmarks": GEO["landmarks"],
            "communities": GEO["communities"], "hotRule": GEO["hotRule"]},
    "areas": [{"id": mc.AREA_SHORT[a], "name": a, "color": mc.AREA_COLORS[a]} for a in mc.AREA_ORDER],
    "flagLabel": FLAG_LABEL,
}


def clean(o):
    if isinstance(o, dict):
        return {str(k): clean(v) for k, v in o.items()}
    if isinstance(o, (list, tuple)):
        return [clean(v) for v in o]
    if isinstance(o, (np.integer,)):
        return int(o)
    if isinstance(o, (np.floating,)):
        return None if np.isnan(o) else float(o)
    if isinstance(o, float) and np.isnan(o):
        return None
    return o


out = WEB / "js" / "buybox_data.js"
out.write_text("/**\n * AUTO-GENERATED by scripts/build_buybox.py. Do not hand-edit.\n */\nconst BB = " +
               json.dumps(clean(data), ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
print("wrote", out, f"{out.stat().st_size/1024:.0f} KB")
if "--print" in sys.argv:
    print(json.dumps(clean({k: data[k] for k in ["market", "ladder", "seg", "refsSummary", "reviews", "fin"]}), indent=1)[:60000])
