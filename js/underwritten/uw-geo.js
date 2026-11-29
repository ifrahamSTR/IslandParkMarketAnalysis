/**
 * Location rules for underwritten.html (Island Park, ID), the same as the Python
 * pipeline (../notebooks/market_common.py and scripts/build_underwritten.py):
 *  - distance to Yellowstone's West Entrance: straight-line (haversine) km (kept in the
 *    field the shared code calls beachKm);
 *  - band ("setting"): under 25 km / 25–35 km / 35 km+. A band chosen on the card wins;
 *  - distance to the nearest lake shore (Henrys Lake or Island Park Reservoir, OpenStreetMap
 *    outlines in data/geo.json) on market_common's km grid (kept in the field called snowKm);
 *  - hotspot: inside one of the revenue hotspot outlines (data/geo.json hotspots);
 *  - area: the nearest Airbnb listing's (one of the five clusters; checked leave-one-out by the
 *    build); the "zone" Match by location keeps to is the area;
 *  - Zillow address from the URL slug.
 * Runs in the browser (window.UWGeo) and in Node; tests/test_underwritten.mjs checks it
 * against the build on every point of tests/fixtures/place_check.json.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.UWGeo = factory();
})(typeof self !== "undefined" ? self : this, function () {
  const COS = Math.cos((44.5 * Math.PI) / 180);
  const xy = (lat, lng) => [lat * 111, lng * 111 * COS];  // market_common.coords_km / _xy
  const CITIES = ["Island Park", "Macks Inn", "West Yellowstone", "St Anthony", "Ashton", "Last Chance"];
  const NEAR = "Under 25 km", MID = "25–35 km", FAR = "35 km+";
  // The bands a card can set, and the band each one means (the key the shared code calls "waterfront").
  const WATERFRONT_LOC = { Near: NEAR, Mid: MID, Far: FAR };
  const LOC_KEY = { [NEAR]: "Near", [MID]: "Mid", [FAR]: "Far" };

  let anchor = null, breaks = [25, 35], order = [NEAR, MID, FAR], lakes = [], hots = [], pts = null;
  function init(geo, listings) {
    anchor = geo.anchor;
    breaks = geo.anchor.breaksKm;
    order = geo.locOrder;
    lakes = geo.lakes.map((lk) => ({ name: lk.name, pts: [].concat(...lk.rings).map((p) => xy(p[0], p[1])) }));
    hots = (geo.hotspots || []).map((h) => ({ id: h.id, ring: h.hull }));
    pts = listings.map((l) => ({ xy: xy(l.lat, l.lng), area: l.area }));
  }

  function haversineKm(lat1, lng1, lat2, lng2) {
    const rad = Math.PI / 180;
    const a = Math.sin(((lat2 - lat1) * rad) / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(((lng2 - lng1) * rad) / 2) ** 2;
    return 6371 * 2 * Math.asin(Math.sqrt(a));
  }
  const entranceKm = (lat, lng) => haversineKm(lat, lng, anchor.lat, anchor.lng);
  function lakeKm(lat, lng) {
    const [x, y] = xy(lat, lng);
    let best = Infinity, which = null;
    lakes.forEach((lk) => { for (const q of lk.pts) { const d = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (d < best) { best = d; which = lk.name; } } });
    return { km: Math.sqrt(best), lake: which };
  }
  // Even-odd point in polygon on [lat, lng] rings (the hotspot outlines).
  function inRing(lat, lng, r) {
    let inside = false;
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const a = r[i][0], b = r[i][1], c = r[j][0], d = r[j][1];
      if ((a > lat) !== (c > lat) && lng < ((d - b) * (lat - a)) / (c - a + 1e-300) + b) inside = !inside;
    }
    return inside;
  }
  const hotOf = (lat, lng) => { const h = hots.find((x) => inRing(lat, lng, x.ring)); return h ? h.id : null; };

  function areaOf(lat, lng) {
    const [x, y] = xy(lat, lng);
    let best = null, bestD = Infinity;
    pts.forEach((p) => {
      const d = (p.xy[0] - x) ** 2 + (p.xy[1] - y) ** 2;
      if (d < bestD) { bestD = d; best = p.area; }
    });
    return best;
  }

  /** waterfront (= band key): "Near" | "Mid" | "Far" | null (null = from the pin). */
  function classify(lat, lng, notesText, waterfront) {
    const km = entranceKm(lat, lng), lk = lakeKm(lat, lng), area = areaOf(lat, lng);
    const auto = order[breaks.filter((b) => km > b).length];
    const loc = waterfront && WATERFRONT_LOC[waterfront] ? WATERFRONT_LOC[waterfront] : auto;
    return { beachKm: Math.round(km * 1000) / 1000, snowKm: Math.round(lk.km * 100) / 100, lake: lk.lake, hot: hotOf(lat, lng), inCity: false,
      area, town: false, zone: area, loc, waterfrontDefault: LOC_KEY[auto] };
  }

  // Great-circle miles, for the nearest-comp list.
  const miles = (lat1, lng1, lat2, lng2) => haversineKm(lat1, lng1, lat2, lng2) / 1.609344;

  function zillowAddress(url) {
    let path = "";
    try { path = new URL(url).pathname; } catch (e) { return null; }
    const m = path.match(/\/homedetails\/([^/]+)\/(\d+)_zpid/);
    if (!m) return null;
    let tok = m[1].split("-");
    let state = "ID", zip = null;
    if (tok.length >= 4 && /^[A-Z]{2}$/.test(tok[tok.length - 2]) && /^\d{5}$/.test(tok[tok.length - 1])) {
      state = tok[tok.length - 2]; zip = tok[tok.length - 1]; tok = tok.slice(0, -2);
    }
    let city = null;
    for (const c of CITIES) {
      const ct = c.split(" ");
      if (tok.slice(-ct.length).map((t) => t.toLowerCase()).join(" ") === c.toLowerCase()) { city = c; tok = tok.slice(0, -ct.length); break; }
    }
    if (!city && tok.length > 1) { city = tok[tok.length - 1]; tok = tok.slice(0, -1); }
    const st = [];
    tok.forEach((t) => { if (st.length && t === "2" && st[st.length - 1] === "1") st[st.length - 1] = "1/2"; else st.push(t); });
    const street = st.join(" ");
    return { zpid: m[2], street, city, state, zip, address: street + ", " + city + ", " + state + (zip ? " " + zip : "") };
  }

  function zillowKey(url) {
    try {
      const u = new URL(url);
      return (u.host.replace(/^www\./, "") + u.pathname.replace(/\/+$/, "")).toLowerCase();
    } catch (e) { return null; }
  }

  const inCity = () => false;
  return { xy, init, beachKm: entranceKm, entranceKm, snowKm: (lat, lng) => lakeKm(lat, lng).km, lakeKm, hotOf, inCity, areaOf, classify, miles, zillowAddress, zillowKey, WATERFRONT_LOC };
});
