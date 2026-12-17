/*
 * Build the detailed city-level China map used by the website.
 *
 * Sources:
 * - GeoJSON.CN city/province boundaries (Taiwan, Hong Kong, Macau included)
 * - GeoJSON.CN national file for the South China Sea ten-dash line
 * - Aliyun DataV national special polygon for the South China Sea islands
 *
 * Run: node build_map.js
 */
const fs = require("fs");
const path = require("path");

const OUT = path.join(__dirname, "map-data.js");
const GEOJSON_CN = "https://geojson.cn/api/china";
const DATAV_NATIONAL = "https://geo.datav.aliyun.com/areas_v2/bound/100000_full.json";
const SIMPLIFY_EPSILON = 0.004;

const MUNICIPALITIES = new Set(["110000", "120000", "310000", "500000"]);
const SPECIAL_PROVINCES = new Set(["710000", "810000", "820000"]);

async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  return res.json();
}

function round(value) {
  return Math.round(value * 100) / 100;
}

function cleanLine(line) {
  const out = [];
  for (const point of line) {
    const p = [round(point[0]), round(point[1])];
    const prev = out[out.length - 1];
    if (!prev || p[0] !== prev[0] || p[1] !== prev[1]) out.push(p);
  }
  return out;
}

function perpendicularDistance(point, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  if (dx === 0 && dy === 0) return Math.hypot(point[0] - a[0], point[1] - a[1]);
  const t = ((point[0] - a[0]) * dx + (point[1] - a[1]) * dy) / (dx * dx + dy * dy);
  const clamped = Math.max(0, Math.min(1, t));
  return Math.hypot(point[0] - (a[0] + clamped * dx), point[1] - (a[1] + clamped * dy));
}

function simplifyOpen(points, epsilon) {
  if (points.length <= 2) return points;
  const first = points[0];
  const last = points[points.length - 1];
  let maxDistance = 0;
  let index = 0;
  for (let i = 1; i < points.length - 1; i += 1) {
    const distance = perpendicularDistance(points[i], first, last);
    if (distance > maxDistance) {
      maxDistance = distance;
      index = i;
    }
  }
  if (maxDistance > epsilon) {
    const left = simplifyOpen(points.slice(0, index + 1), epsilon);
    const right = simplifyOpen(points.slice(index), epsilon);
    return left.slice(0, -1).concat(right);
  }
  return [first, last];
}

function cleanRing(ring, epsilon) {
  const rounded = cleanLine(ring);
  if (rounded.length < 4) return rounded;
  const closed = rounded[0][0] === rounded[rounded.length - 1][0] &&
    rounded[0][1] === rounded[rounded.length - 1][1];
  const open = closed ? rounded.slice(0, -1) : rounded;
  const simplified = simplifyOpen(open, epsilon);
  simplified.push(simplified[0]);
  return simplified.length >= 4 ? simplified : rounded;
}

function cleanGeometry(geometry, epsilon) {
  if (!geometry) return null;
  if (geometry.type === "Polygon") {
    const rings = geometry.coordinates
      .map((ring) => cleanRing(ring, epsilon))
      .filter((ring) => ring.length >= 4);
    return rings.length ? { type: "Polygon", coordinates: rings } : null;
  }
  if (geometry.type === "MultiPolygon") {
    const polygons = geometry.coordinates
      .map((polygon) =>
        polygon
          .map((ring) => cleanRing(ring, epsilon))
          .filter((ring) => ring.length >= 4)
      )
      .filter((polygon) => polygon.length > 0);
    return polygons.length ? { type: "MultiPolygon", coordinates: polygons } : null;
  }
  if (geometry.type === "MultiLineString") {
    const lines = geometry.coordinates.map((line) => cleanLine(line)).filter((line) => line.length >= 2);
    return lines.length ? { type: "MultiLineString", coordinates: lines } : null;
  }
  return geometry;
}

function feature(properties, geometry) {
  const cleaned = cleanGeometry(geometry, SIMPLIFY_EPSILON);
  if (!cleaned) return null;
  return { type: "Feature", properties, geometry: cleaned };
}

async function main() {
  const national = await getJson(`${GEOJSON_CN}/100000.json`);
  const features = [];

  const provinces = national.features.filter((f) => f.properties.level === 1);
  for (const province of provinces) {
    const code = String(province.properties.code);
    const name = province.properties.fullname || province.properties.name;

    if (MUNICIPALITIES.has(code)) {
      const f = feature(
        { adcode: Number(code), name, prov: name, level: "city" },
        province.geometry
      );
      if (f) features.push(f);
      continue;
    }

    if (SPECIAL_PROVINCES.has(code)) {
      const f = feature(
        { adcode: Number(code), name, prov: name, level: "province" },
        province.geometry
      );
      if (f) features.push(f);
      continue;
    }

    const provinceData = await getJson(`${GEOJSON_CN}/${code}.json`);
    for (const city of provinceData.features) {
      const p = city.properties || {};
      if (p.level !== 2) continue;
      const f = feature(
        {
          adcode: Number(p.code),
          name: p.fullname || p.name,
          prov: name,
          level: "city",
        },
        city.geometry
      );
      if (f) features.push(f);
    }
    process.stdout.write(`.`);
  }

  // South China Sea ten-dash line from GeoJSON.CN.
  const dash = national.features.find(
    (f) => f.properties && (String(f.properties.name).includes("十段线") || String(f.properties.name).includes("九段线"))
  );
  if (dash) {
    const f = feature(
      { adcode: "line", name: "十段线", prov: "", level: "line" },
      dash.geometry
    );
    if (f) features.push(f);
  }

  // South China Sea islands: DataV national special polygon.
  const datavNational = await getJson(DATAV_NATIONAL);
  const special = datavNational.features.find(
    (f) => String(f.properties.adcode) === "100000" && !f.properties.name
  );
  if (special) {
    const f = feature(
      { adcode: 100000, name: "南海诸岛", prov: "", level: "special" },
      special.geometry
    );
    if (f) features.push(f);
  }

  const out = { type: "FeatureCollection", features };
  fs.writeFileSync(
    OUT,
    "window.CHINA_MAP = " + JSON.stringify(out) + ";\n",
    "utf8"
  );
  console.log(`\nwrote ${OUT}: ${features.length} features, ${fs.statSync(OUT).size} bytes`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
