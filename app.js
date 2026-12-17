/* 城市数据网站
 * 表格：data.js（mydata.xlsx）
 * 地图/对比/趋势：analytics-data.js（人工智能水平.dta + 中国地级市专利申请与授权数据1985-2025.xlsx）
 * 地图边界：map-data.js
 * 报告图表：report-data.js
 * 缺失值保持为 null。
 */

const VARIABLES = [
  {
    key: "level",
    label: "人工智能发展水平",
    category: "核心解释变量",
    badge: "core",
    description: "城市人工智能企业数量的对数值",
  },
  {
    key: "lnY",
    label: "城市创新产出",
    category: "被解释变量",
    badge: "dependent",
    description: "专利授权总量加 1 取自然对数；报告正文中记作 Innov",
  },
  {
    key: "lnY1",
    label: "发明专利",
    category: "被解释变量",
    badge: "dependent",
    description: "发明专利授权量加 1 取自然对数",
  },
  {
    key: "lnY2",
    label: "实用新型专利",
    category: "被解释变量",
    badge: "dependent",
    description: "实用新型专利授权量加 1 取自然对数",
  },
  {
    key: "lnY3",
    label: "外观设计专利",
    category: "被解释变量",
    badge: "dependent",
    description: "外观设计专利授权量加 1 取自然对数",
  },
  {
    key: "patent_app_total",
    label: "专利申请总量",
    category: "被解释变量",
    badge: "dependent",
    description: "专利申请总量；稳健性检验中用于构造 lnYr",
  },
  {
    key: "resil",
    label: "城市经济韧性",
    category: "调节变量",
    badge: "moderator",
    description: "GDP 增长相对全国增长的偏离，标准化并中心化",
  },
  {
    key: "ssector",
    label: "第二产业比重",
    category: "控制变量",
    badge: "control",
    description: "第二产业占 GDP 比重",
  },
  {
    key: "tsector",
    label: "第三产业比重",
    category: "控制变量",
    badge: "control",
    description: "第三产业占 GDP 比重",
  },
  {
    key: "ln_pg",
    label: "经济发展水平",
    category: "控制变量",
    badge: "control",
    description: "人均地区生产总值的对数",
  },
  {
    key: "ln_popul",
    label: "人口密度",
    category: "控制变量",
    badge: "control",
    description: "人口密度的对数",
  },
  {
    key: "ln_fdi",
    label: "外商直接投资",
    category: "控制变量",
    badge: "control",
    description: "外商直接投资的对数",
  },
  {
    key: "fsr",
    label: "财政自给率",
    category: "控制变量",
    badge: "control",
    description: "地方财政收入 / 财政支出",
  },
  {
    key: "fg_ration",
    label: "金融发展水平",
    category: "控制变量",
    badge: "control",
    description: "金融机构贷款余额 / 地区生产总值",
  },
  {
    key: "rad",
    label: "科技支出占比",
    category: "控制变量",
    badge: "control",
    description: "财政科技支出 / 财政支出",
  },
  {
    key: "polut",
    label: "碳排放水平",
    category: "控制变量",
    badge: "control",
    description: "二氧化碳排放总量的对数",
  },
  {
    key: "iv1",
    label: "滞后一期人工智能水平",
    category: "工具变量",
    badge: "instrument",
    description: "人工智能发展水平滞后一期",
  },
  {
    key: "iv2",
    label: "普及率变化×邮电业务量",
    category: "工具变量",
    badge: "instrument",
    description: "全国互联网普及率同比变化 × 1984 年邮电业务总量",
  },
  {
    key: "citycd",
    label: "城市代码",
    category: "标识",
    badge: "id",
    description: "行政区划代码",
  },
  {
    key: "year",
    label: "年份",
    category: "标识",
    badge: "id",
    description: "样本年份",
  },
  {
    key: "city",
    label: "城市",
    category: "标识",
    badge: "id",
    description: "城市名称",
  },
];

const RANKING_METRICS = [
  { key: "ai_stock", label: "AI企业存量" },
  { key: "patent_grant", label: "专利授权量" },
  { key: "patent_apply", label: "专利申请量" },
  { key: "patent_invention_grant", label: "发明专利授权量" },
];

const COMPARE_METRICS = [
  { key: "ai_stock", label: "AI企业存量", kind: "count" },
  { key: "ai_level", label: "人工智能发展水平", kind: "level" },
  { key: "patent_apply", label: "专利申请量", kind: "count" },
  { key: "patent_grant", label: "专利授权量", kind: "count" },
  { key: "patent_invention_grant", label: "发明专利授权量", kind: "count" },
];

const TREND_VARIABLES = [
  { key: "ai_stock", label: "AI企业存量", kind: "count" },
  { key: "ai_level", label: "人工智能发展水平（对数）", kind: "level" },
  { key: "patent_apply", label: "专利申请量", kind: "count" },
  { key: "patent_grant", label: "专利授权量", kind: "count" },
  { key: "patent_invention_grant", label: "发明专利授权量", kind: "count" },
  { key: "patent_utility_grant", label: "实用新型专利授权量", kind: "count" },
  { key: "patent_design_grant", label: "外观设计专利授权量", kind: "count" },
];

const DATA = window.MYDATA;
const CHINA_MAP = window.CHINA_MAP;
const REPORT_DATA = window.REPORT_DATA;
const ANALYTICS = window.ANALYTICS;

function fatal(message) {
  const status = document.getElementById("status");
  if (status) {
    status.textContent = message;
    status.className = "status warn";
  }
  throw new Error(message);
}

if (!DATA || !Array.isArray(DATA.rows)) {
  fatal("未能加载 data.js，请确认 data.js 与 index.html 位于同一文件夹。");
}
if (!CHINA_MAP || !Array.isArray(CHINA_MAP.features)) {
  fatal("未能加载 map-data.js，请确认地图数据文件存在。");
}
if (!REPORT_DATA) {
  fatal("未能加载 report-data.js，请确认报告数据文件存在。");
}
if (!ANALYTICS || !Array.isArray(ANALYTICS.rows)) {
  fatal("未能加载 analytics-data.js，请确认地图/趋势数据文件存在。");
}

const $ = (id) => document.getElementById(id);
const SVG_NS = "http://www.w3.org/2000/svg";

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isMissing(value) {
  return value === null || value === undefined || (typeof value === "number" && Number.isNaN(value));
}

function formatValue(value) {
  if (isMissing(value)) return "null";
  if (typeof value === "number") {
    if (Number.isInteger(value)) return String(value);
    return value.toFixed(4).replace(/\.?0+$/, "");
  }
  return String(value);
}

function formatNumber(value) {
  if (isMissing(value)) return "null";
  if (typeof value === "number") {
    return value.toLocaleString("zh-CN", { maximumFractionDigits: 0 });
  }
  return String(value);
}

function formatAnalysisValue(value, kind) {
  if (isMissing(value)) return "null";
  if (kind === "level") return formatValue(value);
  return formatNumber(value);
}

/* ---------- Shared province mapping ---------- */
const PROVINCE_BY_CITY = new Map();
CHINA_MAP.features.forEach((feature) => {
  const p = feature.properties || {};
  if (p.adcode === undefined || p.adcode === "line" || p.level === "line" || p.level === "special") return;
  const code = Number(p.adcode);
  const province = p.prov || p.name;
  if (code && province) PROVINCE_BY_CITY.set(code, province);
});

function rowProvince(row) {
  return PROVINCE_BY_CITY.get(Number(row.citycd)) || "";
}

/* ---------- Table data (mydata.xlsx) ---------- */
const tableRows = DATA.rows;
const tableYears = Array.from(
  new Set(tableRows.map((row) => row.year).filter((year) => year !== null && year !== undefined))
).sort((a, b) => a - b);

const tableCityMap = new Map();
tableRows.forEach((row) => {
  const code = Number(row.citycd);
  if (!tableCityMap.has(code)) {
    tableCityMap.set(code, { citycd: code, city: row.city, prov: rowProvince(row) });
  }
});
const tableCities = Array.from(tableCityMap.values()).sort((a, b) => a.city.localeCompare(b.city, "zh-CN"));
const tableProvinces = Array.from(new Set(tableCities.map((city) => city.prov).filter(Boolean))).sort((a, b) =>
  a.localeCompare(b, "zh-CN")
);

const tableIndex = new Map();
tableRows.forEach((row) => {
  tableIndex.set(`${Number(row.citycd)}|${Number(row.year)}`, row);
});

const TABLE_DEFAULT_YEAR = tableYears.includes(2023) ? 2023 : tableYears[tableYears.length - 1];
const TABLE_DEFAULT_CITY = tableCities.find((city) => city.city === "北京市") || tableCities[0];
const TABLE_DEFAULT_PROVINCE = TABLE_DEFAULT_CITY ? TABLE_DEFAULT_CITY.prov : tableProvinces[0] || "";

function emptyTableRow(citycd, year, city) {
  const row = {};
  VARIABLES.forEach((variable) => {
    row[variable.key] = null;
  });
  row.citycd = citycd;
  row.year = year;
  row.city = city;
  return row;
}

/* ---------- Analysis data (AI + patent) ---------- */
const analysisRows = ANALYTICS.rows;
const analysisCities = ANALYTICS.cities
  .slice()
  .sort((a, b) => a.city.localeCompare(b.city, "zh-CN"));
const analysisCityMap = new Map(analysisCities.map((city) => [Number(city.citycd), city]));
const analysisYears = Array.from(new Set(analysisRows.map((row) => Number(row.year)))).sort((a, b) => a - b);
const analysisAiYearMax = Number(ANALYTICS.meta.ai_year_max);
const analysisAiYears = analysisYears.filter((year) => year <= analysisAiYearMax);
const analysisByYear = new Map();
const analysisByCity = new Map();
const aiStockByYear = new Map();

analysisRows.forEach((row) => {
  const code = Number(row.citycd);
  const year = Number(row.year);
  if (!analysisByYear.has(year)) analysisByYear.set(year, new Map());
  analysisByYear.get(year).set(code, row);
  if (!analysisByCity.has(code)) analysisByCity.set(code, new Map());
  analysisByCity.get(code).set(year, row);
  if (year <= analysisAiYearMax) {
    if (!aiStockByYear.has(year)) aiStockByYear.set(year, new Map());
    aiStockByYear.get(year).set(code, row.ai_stock);
  }
});

const ANALYSIS_DEFAULT_YEAR = analysisYears.includes(2023) ? 2023 : analysisYears[analysisYears.length - 1];
const ANALYSIS_DEFAULT_CITY = analysisCities.find((city) => city.city === "北京市") || analysisCities[0];
const ANALYSIS_DEFAULT_CITY_B =
  analysisCities.find((city) => city.city === "上海市") || analysisCities[1] || analysisCities[0];

function analysisMetricValue(row, metric) {
  if (!row) return null;
  if (metric === "ai_stock") return row.ai_stock;
  if (metric === "ai_level") return row.ai_level;
  if (metric === "patent_apply") return row.patent_apply;
  if (metric === "patent_grant") return row.patent_grant;
  if (metric === "patent_invention_grant") return row.patent_invention_grant;
  if (metric === "patent_utility_grant") return row.patent_utility_grant;
  if (metric === "patent_design_grant") return row.patent_design_grant;
  return null;
}

function analysisMetricLabel(metric) {
  const found = RANKING_METRICS.find((item) => item.key === metric) ||
    TREND_VARIABLES.find((item) => item.key === metric);
  return found ? found.label : metric;
}

/* ---------- Sidebar routing ---------- */
const VIEWS = ["table", "map", "ranking", "report"];

function viewFromHash() {
  const hash = window.location.hash.replace(/^#\/?/, "").trim();
  return VIEWS.includes(hash) ? hash : "table";
}

function showView(view) {
  if (!VIEWS.includes(view)) view = "table";
  document.querySelectorAll(".view").forEach((element) => {
    element.classList.toggle("active", element.id === `view-${view}`);
  });
  document.querySelectorAll(".nav-item").forEach((element) => {
    const active = element.dataset.view === view;
    element.classList.toggle("active", active);
    if (active) element.setAttribute("aria-current", "page");
    else element.removeAttribute("aria-current");
  });
  if (view === "map") initMap();
  if (view === "ranking") initRanking();
  if (view === "report") initReport();
  if (typeof window.scrollTo === "function") window.scrollTo(0, 0);
}

/* ---------- Table page ---------- */
const yearSelect = $("yearSelect");
const provinceSelect = $("provinceSelect");
const citySelect = $("citySelect");
const statusEl = $("status");
const summaryEl = $("summary");
const dataBody = $("dataBody");
const rowInfo = $("rowInfo");
const jsonView = $("jsonView");
const heroMeta = $("heroMeta");

function cityOptionsForProvince(province) {
  const list = province ? tableCities.filter((city) => city.prov === province) : tableCities;
  return list.slice().sort((a, b) => a.city.localeCompare(b.city, "zh-CN"));
}

function populateTableCitySelect(preserveCitycd) {
  const list = cityOptionsForProvince(provinceSelect.value);
  const previous =
    preserveCitycd !== undefined && preserveCitycd !== null ? String(preserveCitycd) : citySelect.value;
  citySelect.innerHTML = "";
  list.forEach((city) => {
    const option = document.createElement("option");
    option.value = String(city.citycd);
    option.textContent = city.city;
    citySelect.appendChild(option);
  });
  if (previous && list.some((city) => String(city.citycd) === previous)) {
    citySelect.value = previous;
  } else if (list.length) {
    citySelect.value = String(list[0].citycd);
  }
}

function currentTableSelection() {
  const year = Number(yearSelect.value);
  const code = Number(citySelect.value);
  const city = tableCities.find((item) => item.citycd === code) || null;
  return {
    year,
    citycd: code,
    city: city ? city.city : null,
    province: city ? city.prov : "",
  };
}

function renderTable() {
  const { year, citycd, city, province } = currentTableSelection();
  const key = `${citycd}|${year}`;
  const found = tableIndex.has(key);
  const row = found ? tableIndex.get(key) : emptyTableRow(citycd, year, city);
  const place = province && province !== city ? `${province} · ${city}` : city || "所选城市";

  if (found) {
    statusEl.textContent = `已找到 ${year} 年 ${place} 的记录（城市代码 ${citycd}）。`;
    statusEl.className = "status ok";
  } else {
    statusEl.textContent = `未找到 ${year} 年 ${place} 的观测记录；下表中各变量以 null 显示。`;
    statusEl.className = "status warn";
  }

  rowInfo.textContent = `${year} 年 · ${place} · 共 ${VARIABLES.length} 个变量`;

  const summaryItems = [
    { key: "lnY", label: "城市创新产出" },
    { key: "level", label: "人工智能发展水平" },
    { key: "resil", label: "城市经济韧性" },
  ];
  summaryEl.innerHTML = summaryItems
    .map((item) => {
      const value = row[item.key];
      const missing = isMissing(value);
      return `
        <article class="summary-card">
          <div class="label">${escapeHtml(item.label)}</div>
          <div class="value ${missing ? "null" : ""}">${escapeHtml(formatValue(value))}</div>
          <div class="code">${escapeHtml(item.key)}</div>
        </article>
      `;
    })
    .join("");

  dataBody.innerHTML = VARIABLES.map((variable) => {
    const value = row[variable.key];
    const missing = isMissing(value);
    const valueClass = missing ? "value null" : typeof value === "string" ? "value string" : "value";
    const title = missing ? "缺失值" : String(value);
    return `
      <tr>
        <td><span class="badge ${escapeHtml(variable.badge)}">${escapeHtml(variable.category)}</span></td>
        <td><span class="var-name">${escapeHtml(variable.key)}</span></td>
        <td><span class="var-label">${escapeHtml(variable.label)}</span></td>
        <td><span class="var-desc">${escapeHtml(variable.description)}</span></td>
        <td class="${valueClass}" title="${escapeHtml(title)}">${escapeHtml(formatValue(value))}</td>
      </tr>
    `;
  }).join("");

  jsonView.textContent = JSON.stringify(row, null, 2);
}

function resetTable() {
  yearSelect.value = String(TABLE_DEFAULT_YEAR);
  provinceSelect.value = TABLE_DEFAULT_PROVINCE;
  populateTableCitySelect(TABLE_DEFAULT_CITY ? TABLE_DEFAULT_CITY.citycd : null);
  renderTable();
}

function initTable() {
  tableYears.forEach((year) => {
    const option = document.createElement("option");
    option.value = String(year);
    option.textContent = String(year);
    yearSelect.appendChild(option);
  });

  const allOption = document.createElement("option");
  allOption.value = "";
  allOption.textContent = "全部省份";
  provinceSelect.appendChild(allOption);

  tableProvinces.forEach((province) => {
    const option = document.createElement("option");
    option.value = province;
    option.textContent = province;
    provinceSelect.appendChild(option);
  });

  const meta = DATA.meta || {};
  const metaItems = [
    `${Number(meta.rows ?? tableRows.length).toLocaleString("zh-CN")} 条观测`,
    `${meta.cities ?? tableCities.length} 个城市`,
    `${tableProvinces.length} 个省级单位`,
    `${meta.year_min ?? tableYears[0]}—${meta.year_max ?? tableYears[tableYears.length - 1]} 年`,
    `缺失单元格：${meta.null_cells ?? "—"}`,
  ];
  heroMeta.innerHTML = metaItems.map((text) => `<span>${escapeHtml(text)}</span>`).join("");

  $("queryForm").addEventListener("submit", (event) => {
    event.preventDefault();
    renderTable();
  });
  yearSelect.addEventListener("change", renderTable);
  provinceSelect.addEventListener("change", () => {
    populateTableCitySelect(citySelect.value);
    renderTable();
  });
  citySelect.addEventListener("change", renderTable);
  $("resetBtn").addEventListener("click", resetTable);

  resetTable();
}

/* ---------- Map page ---------- */
const mapYearSelect = $("mapYearSelect");
const mapResetBtn = $("mapResetBtn");
const mapChart = $("mapChart");
const mapTooltip = $("mapTooltip");
const mapStatus = $("mapStatus");
const mapLegendMin = $("mapLegendMin");
const mapLegendMax = $("mapLegendMax");

let mapInitialized = false;
let mapPaths = [];
let mapSvg = null;
let mapViewport = null;
let mapTransform = { x: 0, y: 0, k: 1 };
let mapDragging = false;
let mapDragStart = null;
let mapDragStartTransform = null;
const mapViewBox = { x: 0, y: 0, width: 1, height: 1 };

const COLOR_STOPS = [
  [0, [254, 243, 199]],
  [0.25, [253, 230, 138]],
  [0.5, [251, 191, 36]],
  [0.75, [245, 158, 11]],
  [1, [180, 83, 9]],
];

function colorFor(t) {
  const clamped = Math.max(0, Math.min(1, t));
  for (let i = 1; i < COLOR_STOPS.length; i += 1) {
    if (clamped <= COLOR_STOPS[i][0]) {
      const [t0, c0] = COLOR_STOPS[i - 1];
      const [t1, c1] = COLOR_STOPS[i];
      const ratio = (clamped - t0) / (t1 - t0);
      const color = c0.map((value, j) => Math.round(value + (c1[j] - value) * ratio));
      return `rgb(${color[0]},${color[1]},${color[2]})`;
    }
  }
  return "rgb(180,83,9)";
}

function geometryToPath(geometry, project) {
  if (!geometry) return "";
  if (geometry.type === "Polygon") {
    return geometry.coordinates.map((ring) => ringToPath(ring, project)).join(" ");
  }
  if (geometry.type === "MultiPolygon") {
    return geometry.coordinates
      .map((polygon) => polygon.map((ring) => ringToPath(ring, project)).join(" "))
      .join(" ");
  }
  if (geometry.type === "MultiLineString") {
    return geometry.coordinates.map((line) => lineToPath(line, project)).join(" ");
  }
  return "";
}

function ringToPath(ring, project) {
  return (
    ring
      .map((point, index) => {
        const [x, y] = project(point);
        return `${index === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`;
      })
      .join("") + "Z"
  );
}

function lineToPath(line, project) {
  return line
    .map((point, index) => {
      const [x, y] = project(point);
      return `${index === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join("");
}

function hideMapTooltip() {
  if (mapTooltip) mapTooltip.classList.remove("visible");
}

function handleMapMouseMove(event) {
  if (mapDragging) {
    hideMapTooltip();
    return;
  }
  const path = event.target && event.target.closest ? event.target.closest("path.map-region") : null;
  if (!path) {
    hideMapTooltip();
    return;
  }
  const name = path.getAttribute("data-name") || "";
  const province = path.getAttribute("data-prov") || "";
  const level = path.getAttribute("data-level") || "";
  const value = path.getAttribute("data-value");
  const hasValue = value !== null && value !== "";
  const year = mapYearSelect.value;
  let html = `<strong>${escapeHtml(name)}</strong>`;
  if (level === "province") {
    html += `<br>无数据`;
  } else {
    if (province && province !== name) html += `<br>${escapeHtml(province)}`;
    if (hasValue) html += `<br>AI企业存量：<strong>${formatNumber(Number(value))}</strong> 家`;
    else html += `<br>无数据`;
  }
  html += `<br><span>${escapeHtml(year)} 年</span>`;

  mapTooltip.innerHTML = html;
  mapTooltip.classList.add("visible");

  const rect = mapChart.getBoundingClientRect();
  let left = event.clientX - rect.left + 14;
  let top = event.clientY - rect.top + 14;
  const tooltipRect = mapTooltip.getBoundingClientRect();
  if (left + tooltipRect.width > rect.width) left = event.clientX - rect.left - tooltipRect.width - 14;
  if (top + tooltipRect.height > rect.height) top = event.clientY - rect.top - tooltipRect.height - 14;
  mapTooltip.style.left = `${Math.max(0, left)}px`;
  mapTooltip.style.top = `${Math.max(0, top)}px`;
}

function toSvgPoint(clientX, clientY) {
  if (mapSvg && typeof mapSvg.createSVGPoint === "function" && typeof mapSvg.getScreenCTM === "function") {
    const point = mapSvg.createSVGPoint();
    point.x = clientX;
    point.y = clientY;
    const ctm = mapSvg.getScreenCTM();
    if (ctm) return point.matrixTransform(ctm.inverse());
  }
  const rect = mapSvg ? mapSvg.getBoundingClientRect() : { left: 0, top: 0, width: 1, height: 1 };
  return {
    x: mapViewBox.x + ((clientX - rect.left) / rect.width) * mapViewBox.width,
    y: mapViewBox.y + ((clientY - rect.top) / rect.height) * mapViewBox.height,
  };
}

function applyMapTransform() {
  if (mapViewport) {
    mapViewport.setAttribute(
      "transform",
      `translate(${mapTransform.x} ${mapTransform.y}) scale(${mapTransform.k})`
    );
  }
}

function handleMapWheel(event) {
  event.preventDefault();
  const point = toSvgPoint(event.clientX, event.clientY);
  const factor = event.deltaY < 0 ? 1.15 : 1 / 1.15;
  const newK = Math.max(1, Math.min(8, mapTransform.k * factor));
  const scale = newK / mapTransform.k;
  mapTransform.x = point.x - (point.x - mapTransform.x) * scale;
  mapTransform.y = point.y - (point.y - mapTransform.y) * scale;
  mapTransform.k = newK;
  applyMapTransform();
  hideMapTooltip();
}

function handleMapMouseDown(event) {
  if (event.button !== 0) return;
  mapDragging = true;
  mapDragStart = toSvgPoint(event.clientX, event.clientY);
  mapDragStartTransform = { ...mapTransform };
  mapChart.classList.add("dragging");
  hideMapTooltip();
  event.preventDefault();
}

function handleMapPanMove(event) {
  if (!mapDragging) return;
  const point = toSvgPoint(event.clientX, event.clientY);
  mapTransform.x = mapDragStartTransform.x + (point.x - mapDragStart.x);
  mapTransform.y = mapDragStartTransform.y + (point.y - mapDragStart.y);
  applyMapTransform();
  hideMapTooltip();
}

function handleMapMouseUp() {
  if (!mapDragging) return;
  mapDragging = false;
  mapChart.classList.remove("dragging");
}

function resetMapView() {
  mapTransform = { x: 0, y: 0, k: 1 };
  applyMapTransform();
  hideMapTooltip();
}

function buildMap() {
  const coordinates = [];
  const collect = (geometry) => {
    if (!geometry) return;
    if (geometry.type === "Polygon") {
      geometry.coordinates.forEach((ring) => ring.forEach((point) => coordinates.push(point)));
    } else if (geometry.type === "MultiPolygon") {
      geometry.coordinates.forEach((polygon) =>
        polygon.forEach((ring) => ring.forEach((point) => coordinates.push(point)))
      );
    } else if (geometry.type === "MultiLineString") {
      geometry.coordinates.forEach((line) => line.forEach((point) => coordinates.push(point)));
    }
  };
  CHINA_MAP.features.forEach((feature) => collect(feature.geometry));

  let minLon = Infinity;
  let maxLon = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;
  coordinates.forEach(([lon, lat]) => {
    if (lon < minLon) minLon = lon;
    if (lon > maxLon) maxLon = lon;
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
  });

  const toRad = Math.PI / 180;
  const mercatorY = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * toRad) / 2));
  const minX = minLon * toRad;
  const maxX = maxLon * toRad;
  const maxY = mercatorY(maxLat);
  const minY = mercatorY(minLat);
  const width = maxX - minX;
  const height = maxY - minY;
  const padX = width * 0.02;
  const padY = height * 0.02;
  const project = ([lon, lat]) => [lon * toRad - minX, maxY - mercatorY(lat)];
  const viewBox = [-padX, -padY, width + 2 * padX, height + 2 * padY];
  mapViewBox.x = -padX;
  mapViewBox.y = -padY;
  mapViewBox.width = width + 2 * padX;
  mapViewBox.height = height + 2 * padY;

  mapPaths = [];
  mapChart.innerHTML = "";
  mapTransform = { x: 0, y: 0, k: 1 };
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", viewBox.join(" "));
  svg.setAttribute("class", "china-map");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "中国城市 AI 企业存量地图");
  svg.setAttribute("preserveAspectRatio", "xMidYMid meet");

  mapViewport = document.createElementNS(SVG_NS, "g");
  mapViewport.setAttribute("class", "map-viewport");
  applyMapTransform();
  const polygonGroup = document.createElementNS(SVG_NS, "g");
  const lineGroup = document.createElementNS(SVG_NS, "g");

  CHINA_MAP.features.forEach((feature) => {
    const isLine = feature.properties.level === "line";
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", geometryToPath(feature.geometry, project));
    path.setAttribute("fill-rule", "evenodd");
    if (isLine) {
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", "#475467");
      path.setAttribute("stroke-width", "1.2");
      path.setAttribute("stroke-linecap", "round");
      path.setAttribute("stroke-linejoin", "round");
      path.setAttribute("vector-effect", "non-scaling-stroke");
      path.setAttribute("pointer-events", "none");
      lineGroup.appendChild(path);
    } else {
      path.setAttribute("class", "map-region");
      path.setAttribute("data-citycd", String(feature.properties.adcode));
      path.setAttribute("data-name", feature.properties.name || "");
      path.setAttribute("data-prov", feature.properties.prov || "");
      path.setAttribute("data-level", feature.properties.level || "");
      path.setAttribute("fill", "#e5e7eb");
      path.setAttribute("stroke", "#ffffff");
      path.setAttribute("stroke-width", "0.5");
      path.setAttribute("vector-effect", "non-scaling-stroke");
      polygonGroup.appendChild(path);
      mapPaths.push({ feature, path });
    }
  });

  mapViewport.appendChild(polygonGroup);
  mapViewport.appendChild(lineGroup);
  svg.appendChild(mapViewport);
  svg.addEventListener("mousemove", handleMapMouseMove);
  svg.addEventListener("mouseleave", hideMapTooltip);
  svg.addEventListener("wheel", handleMapWheel, { passive: false });
  svg.addEventListener("mousedown", handleMapMouseDown);
  mapChart.appendChild(svg);
  mapSvg = svg;
}

function updateMap() {
  const year = Number(mapYearSelect.value);
  const yearMap = aiStockByYear.get(year) || new Map();
  const values = Array.from(yearMap.values()).filter((value) => value !== null && value !== undefined);
  const minValue = values.length ? Math.min(...values) : 0;
  const maxValue = values.length ? Math.max(...values) : 0;
  const logMin = Math.log10(minValue + 1);
  const logMax = Math.log10(maxValue + 1);

  mapPaths.forEach(({ feature, path }) => {
    const code = Number(feature.properties.adcode);
    const value = yearMap.get(code);
    if (value === null || value === undefined) {
      path.setAttribute("fill", "#e5e7eb");
      path.setAttribute("data-value", "");
    } else {
      const t = logMax === logMin ? 0.5 : (Math.log10(value + 1) - logMin) / (logMax - logMin);
      path.setAttribute("fill", colorFor(t));
      path.setAttribute("data-value", String(value));
    }
  });

  mapLegendMin.textContent = formatNumber(minValue);
  mapLegendMax.textContent = formatNumber(maxValue);
  mapStatus.textContent = `${year} 年 · 有数据城市 ${values.length} 个 · 无数据以浅灰色显示`;
  hideMapTooltip();
}

function initMap() {
  if (mapInitialized) return;
  mapInitialized = true;
  analysisAiYears.forEach((year) => {
    const option = document.createElement("option");
    option.value = String(year);
    option.textContent = String(year);
    mapYearSelect.appendChild(option);
  });
  mapYearSelect.value = String(ANALYSIS_DEFAULT_YEAR);
  mapYearSelect.addEventListener("change", updateMap);
  mapResetBtn.addEventListener("click", resetMapView);
  window.addEventListener("mousemove", handleMapPanMove);
  window.addEventListener("mouseup", handleMapMouseUp);
  buildMap();
  updateMap();
}

/* ---------- Ranking + comparison page ---------- */
const rankingYearSelect = $("rankingYearSelect");
const rankingMetricSelect = $("rankingMetricSelect");
const rankingMetricHeader = $("rankingMetricHeader");
const rankingBody = $("rankingBody");
const rankingInfo = $("rankingInfo");
const compareYearLabel = $("compareYearLabel");
const compareCityA = $("compareCityA");
const compareCityB = $("compareCityB");
const compareHeadA = $("compareHeadA");
const compareHeadB = $("compareHeadB");
const compareBody = $("compareBody");

let rankingInitialized = false;

function updateRanking() {
  const year = Number(rankingYearSelect.value);
  const metric = rankingMetricSelect.value;
  const yearRows = analysisByYear.get(year) || new Map();
  const items = [];
  yearRows.forEach((row, citycd) => {
    const value = analysisMetricValue(row, metric);
    if (value === null || value === undefined) return;
    items.push({ citycd, city: row.city, province: row.prov, value });
  });
  items.sort((a, b) => b.value - a.value || a.city.localeCompare(b.city, "zh-CN"));
  const top = items.slice(0, 10);
  const max = top.length ? top[0].value : 1;
  rankingMetricHeader.textContent = analysisMetricLabel(metric);
  rankingBody.innerHTML = top
    .map((item, position) => {
      const width = max > 0 ? (item.value / max) * 100 : 0;
      return `
        <tr>
          <td class="rank">${position + 1}</td>
          <td>
            <span class="rank-city">${escapeHtml(item.city)}</span>
            <span class="rank-prov">${escapeHtml(item.province)}</span>
          </td>
          <td class="value">${escapeHtml(formatNumber(item.value))}</td>
          <td class="bar-cell">
            <div class="bar-track"><div class="bar-fill" style="width:${Math.max(2, width).toFixed(1)}%"></div></div>
          </td>
        </tr>
      `;
    })
    .join("");
  rankingInfo.textContent = items.length
    ? `${year} 年 · ${analysisMetricLabel(metric)} · 前 ${top.length} 名（共 ${items.length} 个城市有观测）`
    : `${year} 年 · ${analysisMetricLabel(metric)} · 暂无数据`;
}

function updateCompare() {
  const year = Number(rankingYearSelect.value);
  const cityA = analysisCityMap.get(Number(compareCityA.value)) || null;
  const cityB = analysisCityMap.get(Number(compareCityB.value)) || null;
  const yearRows = analysisByYear.get(year) || new Map();
  const rowA = yearRows.get(Number(compareCityA.value)) || null;
  const rowB = yearRows.get(Number(compareCityB.value)) || null;
  compareHeadA.textContent = cityA ? cityA.city : "城市 A";
  compareHeadB.textContent = cityB ? cityB.city : "城市 B";
  compareYearLabel.textContent = `${year} 年`;

  compareBody.innerHTML = COMPARE_METRICS.map((metric) => {
    const a = rowA ? analysisMetricValue(rowA, metric.key) : null;
    const b = rowB ? analysisMetricValue(rowB, metric.key) : null;
    const difference = a === null || b === null ? null : a - b;
    return `
      <tr>
        <td>${escapeHtml(metric.label)}</td>
        <td class="value">${escapeHtml(formatAnalysisValue(a, metric.kind))}</td>
        <td class="value">${escapeHtml(formatAnalysisValue(b, metric.kind))}</td>
        <td class="value">${escapeHtml(formatAnalysisValue(difference, metric.kind))}</td>
      </tr>
    `;
  }).join("");
}

/* ---------- Trend chart ---------- */
const trendProvinceSelect = $("trendProvinceSelect");
const trendCitySelect = $("trendCitySelect");
const trendVariableSelect = $("trendVariableSelect");
const trendChart = $("trendChart");
const trendTooltip = $("trendTooltip");
const trendInfo = $("trendInfo");
const trendNote = $("trendNote");

let trendInitialized = false;
let trendSvg = null;

function hideTrendTooltip() {
  if (trendTooltip) trendTooltip.classList.remove("visible");
}

function formatTrendAxis(value, kind) {
  if (kind === "level") return value.toFixed(2);
  return formatNumber(Math.round(value));
}

function handleTrendMouseMove(event) {
  const point = event.target && event.target.closest ? event.target.closest("circle.chart-point") : null;
  if (!point) {
    hideTrendTooltip();
    return;
  }
  const year = point.getAttribute("data-year");
  const value = Number(point.getAttribute("data-value"));
  const label = point.getAttribute("data-label");
  const kind = point.getAttribute("data-kind");
  trendTooltip.innerHTML = `<strong>${escapeHtml(year)} 年</strong><br>${escapeHtml(label)}：${escapeHtml(formatAnalysisValue(value, kind))}`;
  trendTooltip.classList.add("visible");

  const rect = trendChart.getBoundingClientRect();
  let left = event.clientX - rect.left + 14;
  let top = event.clientY - rect.top + 14;
  const tooltipRect = trendTooltip.getBoundingClientRect();
  if (left + tooltipRect.width > rect.width) left = event.clientX - rect.left - tooltipRect.width - 14;
  if (top + tooltipRect.height > rect.height) top = event.clientY - rect.top - tooltipRect.height - 14;
  trendTooltip.style.left = `${Math.max(0, left)}px`;
  trendTooltip.style.top = `${Math.max(0, top)}px`;
}

function updateTrend() {
  if (!trendCitySelect.value || !trendVariableSelect.value) return;
  const city = analysisCityMap.get(Number(trendCitySelect.value));
  const variable = TREND_VARIABLES.find((item) => item.key === trendVariableSelect.value);
  if (!city || !variable) return;
  const cityRows = analysisByCity.get(Number(trendCitySelect.value)) || new Map();
  const points = analysisYears.map((year) => {
    const row = cityRows.get(year);
    return {
      year,
      value: row ? analysisMetricValue(row, variable.key) : null,
    };
  });
  const observed = points.filter((point) => point.value !== null && point.value !== undefined);
  trendInfo.textContent = observed.length
    ? `${city.city} · ${variable.label} · ${observed[0].year}—${observed[observed.length - 1].year} · 最新 ${observed[observed.length - 1].year} 年 ${formatAnalysisValue(observed[observed.length - 1].value, variable.kind)}`
    : `${city.city} · ${variable.label} · 暂无数据`;

  if (!observed.length) {
    trendChart.innerHTML = `<div class="chart-empty">该城市在该变量上没有可观察数据。</div>`;
    hideTrendTooltip();
    return;
  }

  const width = 760;
  const height = 380;
  const margin = { left: 66, right: 22, top: 42, bottom: 46 };
  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  const yearMin = analysisYears[0];
  const yearMax = analysisYears[analysisYears.length - 1];
  const xScale = (year) => margin.left + ((year - yearMin) / (yearMax - yearMin)) * plotWidth;
  const maxValue = Math.max(...observed.map((point) => point.value));
  const yMax = maxValue > 0 ? maxValue * 1.1 : 1;
  const yScale = (value) => margin.top + ((yMax - value) / yMax) * plotHeight;
  const lineColor = variable.key.startsWith("ai_") ? "#1f5eff" : "#0f766e";

  const segments = [];
  let current = [];
  points.forEach((point) => {
    if (point.value === null || point.value === undefined) {
      if (current.length) segments.push(current);
      current = [];
    } else {
      current.push(point);
    }
  });
  if (current.length) segments.push(current);

  const linePaths = segments
    .filter((segment) => segment.length > 1)
    .map((segment) => {
      const d = segment
        .map((point, index) => {
          const x = xScale(point.year).toFixed(1);
          const y = yScale(point.value).toFixed(1);
          return `${index === 0 ? "M" : "L"}${x},${y}`;
        })
        .join("");
      return `<path class="trend-line" d="${d}" fill="none" stroke="${lineColor}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"></path>`;
    })
    .join("");

  const yTicks = 4;
  const gridLines = [];
  const yLabels = [];
  for (let i = 0; i <= yTicks; i += 1) {
    const value = (yMax * i) / yTicks;
    const y = yScale(value);
    gridLines.push(`<line x1="${margin.left}" y1="${y.toFixed(1)}" x2="${width - margin.right}" y2="${y.toFixed(1)}" stroke="#e3e8ef" stroke-width="1"></line>`);
    yLabels.push(`<text x="${margin.left - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end" class="trend-axis-label">${escapeHtml(formatTrendAxis(value, variable.kind))}</text>`);
  }

  const xTicks = [];
  for (let year = yearMin; year <= yearMax; year += 5) {
    const x = xScale(year).toFixed(1);
    xTicks.push(`<line x1="${x}" y1="${margin.top}" x2="${x}" y2="${height - margin.bottom}" stroke="#f0f3f7" stroke-width="1"></line>`);
    xTicks.push(`<text x="${x}" y="${height - margin.bottom + 24}" text-anchor="middle" class="trend-axis-label">${year}</text>`);
  }

  const pointsMarkup = observed
    .map((point) => {
      const x = xScale(point.year).toFixed(1);
      const y = yScale(point.value).toFixed(1);
      return `<circle class="chart-point" cx="${x}" cy="${y}" r="3.4" fill="${lineColor}" stroke="#ffffff" stroke-width="1.4" data-year="${point.year}" data-value="${point.value}" data-label="${escapeHtml(variable.label)}" data-kind="${escapeHtml(variable.kind)}"></circle>`;
    })
    .join("");

  const svg = `<svg class="trend-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeHtml(city.city)} ${escapeHtml(variable.label)} 逐年变化趋势">
    <text x="${margin.left}" y="22" class="trend-title">${escapeHtml(variable.label)}</text>
    ${gridLines.join("")}
    ${xTicks.join("")}
    <line x1="${margin.left}" y1="${height - margin.bottom}" x2="${width - margin.right}" y2="${height - margin.bottom}" stroke="#98a2b3" stroke-width="1.2"></line>
    <line x1="${margin.left}" y1="${margin.top}" x2="${margin.left}" y2="${height - margin.bottom}" stroke="#98a2b3" stroke-width="1.2"></line>
    ${linePaths}
    ${pointsMarkup}
    ${yLabels.join("")}
    <text x="${width - margin.right}" y="${height - 8}" text-anchor="end" class="trend-axis-title">年份</text>
  </svg>`;

  trendChart.innerHTML = svg;
  trendSvg = trendChart.querySelector ? trendChart.querySelector("svg") : trendChart.children[0];
  hideTrendTooltip();
  if (trendSvg) {
    trendSvg.addEventListener("mousemove", handleTrendMouseMove);
    trendSvg.addEventListener("mouseleave", hideTrendTooltip);
  }
}

function populateTrendCitySelect(preserveCitycd) {
  const province = trendProvinceSelect.value;
  const list = province ? analysisCities.filter((city) => city.prov === province) : analysisCities;
  const previous =
    preserveCitycd !== undefined && preserveCitycd !== null ? String(preserveCitycd) : trendCitySelect.value;
  trendCitySelect.innerHTML = "";
  list.forEach((city) => {
    const option = document.createElement("option");
    option.value = String(city.citycd);
    option.textContent = city.city;
    trendCitySelect.appendChild(option);
  });
  if (previous && list.some((city) => String(city.citycd) === previous)) {
    trendCitySelect.value = previous;
  } else if (list.length) {
    trendCitySelect.value = String(list[0].citycd);
  }
}

function initTrend() {
  if (trendInitialized) return;
  trendInitialized = true;
  const allProvinceOption = document.createElement("option");
  allProvinceOption.value = "";
  allProvinceOption.textContent = "全部省份";
  trendProvinceSelect.appendChild(allProvinceOption);
  const provinces = Array.from(
    new Set(analysisCities.map((city) => city.prov).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b, "zh-CN"));
  provinces.forEach((province) => {
    const option = document.createElement("option");
    option.value = province;
    option.textContent = province;
    trendProvinceSelect.appendChild(option);
  });
  trendProvinceSelect.value = "";
  TREND_VARIABLES.forEach((variable) => {
    const option = document.createElement("option");
    option.value = variable.key;
    option.textContent = variable.label;
    trendVariableSelect.appendChild(option);
  });
  populateTrendCitySelect(ANALYSIS_DEFAULT_CITY ? ANALYSIS_DEFAULT_CITY.citycd : null);
  trendVariableSelect.value = "ai_stock";
  trendProvinceSelect.addEventListener("change", () => {
    populateTrendCitySelect(trendCitySelect.value);
    updateTrend();
  });
  trendCitySelect.addEventListener("change", updateTrend);
  trendVariableSelect.addEventListener("change", updateTrend);
  if (trendNote) {
    trendNote.textContent = "数据：人工智能水平.dta、中国地级市专利申请与授权数据1985-2025.xlsx；折线仅连接有观测的年份。";
  }
  updateTrend();
}

function initRanking() {
  if (rankingInitialized) return;
  rankingInitialized = true;
  analysisYears.forEach((year) => {
    const option = document.createElement("option");
    option.value = String(year);
    option.textContent = String(year);
    rankingYearSelect.appendChild(option);
  });
  rankingYearSelect.value = String(ANALYSIS_DEFAULT_YEAR);
  if (!rankingMetricSelect.value) rankingMetricSelect.value = "ai_stock";

  analysisCities.forEach((city) => {
    [compareCityA, compareCityB].forEach((select) => {
      const option = document.createElement("option");
      option.value = String(city.citycd);
      option.textContent = city.city;
      select.appendChild(option);
    });
  });
  if (ANALYSIS_DEFAULT_CITY) compareCityA.value = String(ANALYSIS_DEFAULT_CITY.citycd);
  if (ANALYSIS_DEFAULT_CITY_B) compareCityB.value = String(ANALYSIS_DEFAULT_CITY_B.citycd);

  rankingYearSelect.addEventListener("change", () => {
    updateRanking();
    updateCompare();
  });
  rankingMetricSelect.addEventListener("change", updateRanking);
  compareCityA.addEventListener("change", updateCompare);
  compareCityB.addEventListener("change", updateCompare);

  updateRanking();
  updateCompare();
  initTrend();
}

/* ---------- Report page ---------- */
let reportInitialized = false;

function renderReportItem(item) {
  if (item.type === "table") {
    const tableRowsMarkup = (item.rows || [])
      .map((row, rowIndex) => {
        const cells = row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("");
        return `<tr class="${rowIndex === 0 ? "report-head" : ""}">${cells}</tr>`;
      })
      .join("");
    const note = item.note ? `<p class="report-note">${escapeHtml(item.note)}</p>` : "";
    return `
      <article class="report-item">
        <h3>${escapeHtml(item.title)}</h3>
        <div class="report-table-wrap">
          <table class="report-table"><tbody>${tableRowsMarkup}</tbody></table>
        </div>
        ${note}
      </article>
    `;
  }
  if (item.type === "figure") {
    const note = item.note ? `<p class="report-figure-note">${escapeHtml(item.note)}</p>` : "";
    return `
      <figure class="report-item report-figure">
        <img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.title)}">
        <figcaption>${escapeHtml(item.title)}</figcaption>
        ${note}
      </figure>
    `;
  }
  return "";
}

function initReport() {
  if (reportInitialized) return;
  reportInitialized = true;
  $("reportTitle").textContent = REPORT_DATA.title || "";
  $("reportSubtitle").textContent = REPORT_DATA.subtitle || "";
  const download = $("reportDownload");
  download.href = REPORT_DATA.download || "期末报告.docx";
  download.setAttribute("download", REPORT_DATA.download || "期末报告.docx");
  $("reportItems").innerHTML = (REPORT_DATA.items || []).map(renderReportItem).join("");
}

/* ---------- Boot ---------- */
initTable();
showView(viewFromHash());
window.addEventListener("hashchange", () => showView(viewFromHash()));
