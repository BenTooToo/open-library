/* 本2兔的书房 · 3D reading room (three.js r158, global build) */
{
const T = window.THREE;
const BOOKS = window.LIBRARY_BOOKS || [];
const CFG = window.LIBRARY_CONFIG || {};
const UI = {
  zh:{title:"书房",doc:"图书馆 | 本2兔",sub:"{o}的书架：推荐书单、评价与资源。",count:n=>`共 ${n} 本`,list:"书单",
      hintIdle:"点一本书翻开 · 点火柴盒拿一根火柴",hintHold:"按住火柴，沿着火柴盒侧面划一下",hintLit:"把火苗靠近烛芯 · 点空白处甩灭",
      hintOut:"火柴灭了，再拿一根吧",hintAll:"蜡烛都点亮了",tipBox:"拿一根火柴",
      author:"作者",summary:"一句话简介",note:"{o}写道",review:"{o}的详细评价",res:"资源下载",none:"暂无资源",sample:"示例条目",close:"关闭",nogl:"这个浏览器无法显示 3D 书房，可以从下面的书单打开每本书。"},
  en:{title:"Reading room",doc:"Library | Bentootoo",sub:"{o}'s shelf: recommended reads, reviews and resources.",count:n=>`${n} book${n==1?"":"s"}`,list:"Reading list",
      hintIdle:"Click a book to open it · Click the matchbox to take a match",hintHold:"Hold the match and strike it along the side of the box",hintLit:"Bring the flame to a wick · Click empty space to shake it out",
      hintOut:"The match burned out. Take another one",hintAll:"All the candles are lit",tipBox:"Take a match",
      author:"by",summary:"In one line",note:"{o} writes",review:"{o}'s full review",res:"Resources",none:"No resources yet",sample:"Sample entry",close:"Close",nogl:"This browser can't show the 3D room. Open each book from the list below."},
  fr:{title:"Bibliothèque",doc:"Bibliothèque | Bentootoo",sub:"L'étagère de {o} : lectures conseillées, critiques et ressources.",count:n=>`${n} livre${n>1?"s":""}`,list:"Liste de lecture",
      hintIdle:"Clique sur un livre pour l'ouvrir · Clique sur la boîte pour prendre une allumette",hintHold:"Garde l'allumette et frotte-la le long de la boîte",hintLit:"Approche la flamme d'une mèche · Clique dans le vide pour l'éteindre",
      hintOut:"L'allumette s'est éteinte. Prends-en une autre",hintAll:"Toutes les bougies sont allumées",tipBox:"Prendre une allumette",
      author:"de",summary:"En une phrase",note:"{o} écrit",review:"La critique de {o}",res:"Ressources",none:"Pas encore de ressources",sample:"Entrée d'exemple",close:"Fermer",nogl:"Ce navigateur ne peut pas afficher la pièce en 3D. Ouvre chaque livre depuis la liste ci-dessous."}
};
const LANG_KEY = "bentootoo-language";
const HTML_LANG = {zh:"zh-CN",en:"en",fr:"fr"};
const $ = id => document.getElementById(id);
const root = document.documentElement;
try { const saved = localStorage.getItem(LANG_KEY); if (UI[saved]) root.lang = HTML_LANG[saved]; } catch {}
const getLang = () => root.lang.startsWith("en") ? "en" : root.lang.startsWith("fr") ? "fr" : "zh";
let lang = getLang();
const pick = f => !f ? "" : typeof f === "string" ? f : (f[lang] ?? f.zh ?? f.en ?? f.fr ?? "");
const owner = () => pick(CFG.owner) || "本2兔";
const t = k => UI[lang][k].replace("{o}", owner());

/* ---------- details dialog & list (work without WebGL too) ---------- */
let current = null;
function fill(b){
  $("d-cover").style.setProperty("--c", b.color || "#d9694f");
  $("d-cover-t").textContent = pick(b.title);
  $("d-cover-a").textContent = pick(b.author);
  $("d-sample").textContent = b.sample ? t("sample") : "";
  $("d-title").textContent = pick(b.title);
  $("l-author").textContent = t("author");
  $("d-author").textContent = pick(b.author);
  $("l-summary").textContent = t("summary");
  $("d-summary").textContent = pick(b.summary);
  $("l-note").textContent = t("note");
  $("d-note").textContent = pick(b.note);
  $("l-review").textContent = t("review");
  const rv = $("d-review"); rv.innerHTML = "";
  pick(b.review).split(/\n\s*\n/).filter(Boolean).forEach(p => {
    const el = document.createElement("p"); el.textContent = p.trim(); rv.append(el);
  });
  $("l-res").textContent = t("res");
  const ul = $("d-res"); ul.innerHTML = "";
  const res = b.resources || [];
  if (!res.length) { const li = document.createElement("li"); li.className = "none"; li.textContent = t("none"); ul.append(li); }
  res.forEach(r => {
    const li = document.createElement("li"), a = document.createElement("a");
    a.href = r.url || "#"; a.textContent = "↓ " + pick(r.label);
    if (/^https?:/.test(a.getAttribute("href"))) { a.target = "_blank"; a.rel = "noopener"; }
    li.append(a); ul.append(li);
  });
}
function openBook(b){
  current = b; fill(b);
  const d = $("dlg");
  if (!d.open) d.showModal();
  d.scrollTop = 0;
  if (location.hash !== "#" + b.id) history.replaceState(null, "", "#" + b.id);
}
$("dlg").addEventListener("close", () => {
  current = null;
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);
});
$("dlg").addEventListener("click", e => { if (e.target === e.currentTarget) $("dlg").close(); });
$("d-close").addEventListener("click", () => $("dlg").close());
document.querySelector("#dlg .langs").addEventListener("click", e => {
  const l = e.target.closest("button")?.dataset.lang;
  if (!UI[l]) return;
  try { localStorage.setItem(LANG_KEY, l); } catch {}
  root.lang = HTML_LANG[l];
});
function renderChips(){
  const box = $("chips"); box.innerHTML = "";
  BOOKS.forEach(b => {
    const btn = document.createElement("button"); btn.type = "button";
    const i = document.createElement("i"); i.style.setProperty("--c", b.color || "#d9694f");
    const s = document.createElement("span"); s.textContent = pick(b.title);
    const sm = document.createElement("small"); sm.textContent = pick(b.author);
    const wrap = document.createElement("span"); wrap.style.display = "grid";
    wrap.append(s, sm); btn.append(i, wrap);
    btn.addEventListener("click", () => openBook(b));
    box.append(btn);
  });
}

let state = "idle"; // idle | holding | lit
let allLit = false;
function setHint(){
  const k = allLit && state !== "lit" ? "hintAll" : state === "holding" ? "hintHold" : state === "lit" ? "hintLit" : (outRecently ? "hintOut" : "hintIdle");
  $("hint").textContent = t(k);
}
let outRecently = false;
let relabel = () => {};
function render(){
  lang = getLang();
  document.title = t("doc");
  $("h-title").textContent = t("title");
  $("h-sub").textContent = t("sub");
  $("h-meta").textContent = UI[lang].count(BOOKS.length);
  $("l-list").textContent = t("list");
  $("d-close").setAttribute("aria-label", t("close"));
  for (const b of document.querySelectorAll("#dlg .langs button"))
    b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
  renderChips();
  setHint();
  relabel();
  if (current) fill(current);
}
new MutationObserver(render).observe(root, {attributes:true, attributeFilter:["lang"]});
const fromHash = () => { const b = BOOKS.find(x => "#" + x.id === location.hash); if (b) openBook(b); };
window.addEventListener("hashchange", fromHash);
render();
fromHash();

/* ---------- 3D room ---------- */
const roomEl = $("room"), canvas = $("scene");
let renderer;
try {
  if (!T) throw new Error("three.js missing");
  renderer = new T.WebGLRenderer({canvas, antialias:true});
} catch (err) {
  $("loading").textContent = t("nogl");
  $("loading").style.fontSize = "16px";
  $("hint").hidden = true;
}
if (renderer) {
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = T.SRGBColorSpace;
const scene = new T.Scene();
scene.background = new T.Color("#e9d7b6");
const camera = new T.PerspectiveCamera(30, 16/9, 0.1, 60);
const LOOK = new T.Vector3(0.1, 1.38, 0);

/* palette taken from the Bentoto screenshots: warm wood, cream, sage, terracotta */
const C = {
  wall:"#ecdcbc", wallStripe:"#e5d2ae", wains:"#a7724c", wainsDark:"#96643f", trim:"#8a5a3b",
  floorA:"#c48d5f", floorB:"#b98256", floorSeam:"#a06c45",
  wood:"#8f5d3c", woodDark:"#6f452c", woodLight:"#b07a50", backPanel:"#734a31",
  plaster:"#efe2c8", stone:"#d7c4a5", brickIn:"#3b2a23", soot:"#2a1e19",
  cream:"#f7ecd6", sage:"#8fae8b", sageDark:"#6f9378", terra:"#d9694f", mustard:"#e2b54a", teal:"#5f9a92", blue:"#6d8db5",
  wax:"#f6ead2", log:"#6b4329"
};
const lam = (c, o = {}) => new T.MeshLambertMaterial({color:c, ...o});
const mats = {};
const M = c => mats[c] || (mats[c] = lam(c));
function add(geo, mat, x, y, z, parent = scene){ const m = new T.Mesh(geo, typeof mat === "string" ? M(mat) : mat); m.position.set(x, y, z); parent.add(m); return m; }
const box = (w, h, d, c, x, y, z, p) => add(new T.BoxGeometry(w, h, d), c, x, y, z, p);
const cyl = (rt, rb, h, c, x, y, z, p, seg = 20) => add(new T.CylinderGeometry(rt, rb, h, seg), c, x, y, z, p);

function canvasTex(w, h, draw){
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  draw(cv.getContext("2d"), w, h);
  const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4;
  return tx;
}
const glowTex = canvasTex(64, 64, (g, w, h) => {
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "rgba(255,220,150,1)"); r.addColorStop(.35, "rgba(255,170,80,.45)"); r.addColorStop(1, "rgba(255,140,60,0)");
  g.fillStyle = r; g.fillRect(0, 0, w, h);
});
const shadowTex = canvasTex(64, 64, (g, w, h) => {
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "rgba(60,35,20,.45)"); r.addColorStop(1, "rgba(60,35,20,0)");
  g.fillStyle = r; g.fillRect(0, 0, w, h);
});
function softShadow(x, z, sx, sz, y = 0.004){
  const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({map:shadowTex, transparent:true, depthWrite:false}));
  m.rotation.x = -Math.PI / 2; m.scale.set(sx, sz, 1); m.position.set(x, y, z); scene.add(m); return m;
}
function glow(size, parent, color = 0xffffff){
  const s = new T.Sprite(new T.SpriteMaterial({map:glowTex, color, transparent:true, depthWrite:false, blending:T.AdditiveBlending}));
  s.scale.set(size, size, 1); parent.add(s); return s;
}

/* lights: soft evening light + warm fire */
const hemi = new T.HemisphereLight("#fff1d6", "#7a5a44", 1.9); scene.add(hemi);
const sun = new T.DirectionalLight("#ffe6c4", 1.1); sun.position.set(-3, 5, 6); scene.add(sun);

/* room shell */
const wallTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = C.wall; g.fillRect(0, 0, w, h);
  g.fillStyle = C.wallStripe; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 12, h);
  g.fillStyle = "#d9c39c"; for (let x = 22; x < w; x += 32) for (let y = 10; y < h; y += 32) { g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill(); }
});
wallTex.wrapS = wallTex.wrapT = T.RepeatWrapping; wallTex.repeat.set(9, 3);
add(new T.PlaneGeometry(12, 3.6), lam("#ffffff", {map:wallTex}), 0, 2.8, -0.55);
const wainsTex = canvasTex(256, 128, (g, w, h) => {
  g.fillStyle = C.wains; g.fillRect(0, 0, w, h);
  g.fillStyle = C.wainsDark; for (let x = 0; x < w; x += 64) { g.fillRect(x, 0, 4, h); }
  g.strokeStyle = "#b9845b"; g.lineWidth = 3; for (let x = 0; x < w; x += 64) g.strokeRect(x + 12, 14, 40, h - 28);
});
wainsTex.wrapS = T.RepeatWrapping; wainsTex.repeat.set(12, 1);
add(new T.PlaneGeometry(12, 1.0), lam("#ffffff", {map:wainsTex}), 0, 0.5, -0.549);
box(12, 0.06, 0.06, C.trim, 0, 1.0, -0.52);
box(12, 0.12, 0.04, C.woodDark, 0, 0.06, -0.53);
/* floor planks */
const floorTex = canvasTex(256, 256, (g, w, h) => {
  const rows = 8, rh = h / rows;
  for (let r = 0; r < rows; r++) {
    g.fillStyle = r % 2 ? C.floorA : C.floorB; g.fillRect(0, r * rh, w, rh);
    g.fillStyle = C.floorSeam; g.fillRect(0, r * rh, w, 2);
    const off = (r * 97) % w; g.fillRect(off, r * rh, 2, rh); g.fillRect((off + 140) % w, r * rh, 2, rh);
  }
});
floorTex.wrapS = floorTex.wrapT = T.RepeatWrapping; floorTex.repeat.set(5, 2.5);
const floor = add(new T.PlaneGeometry(12, 6), lam("#ffffff", {map:floorTex}), 0, 0, 2.45); floor.rotation.x = -Math.PI / 2;
/* rug */
const rugTex = canvasTex(256, 128, (g, w, h) => {
  g.fillStyle = C.cream; g.beginPath(); g.ellipse(w/2, h/2, w/2, h/2, 0, 0, 7); g.fill();
  g.fillStyle = C.terra; g.beginPath(); g.ellipse(w/2, h/2, w/2 - 10, h/2 - 8, 0, 0, 7); g.fill();
  g.strokeStyle = C.cream; g.lineWidth = 4; g.beginPath(); g.ellipse(w/2, h/2, w/2 - 30, h/2 - 22, 0, 0, 7); g.stroke();
  g.fillStyle = C.mustard; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.beginPath(); g.arc(w/2 + Math.cos(a) * 70, h/2 + Math.sin(a) * 32, 5, 0, 7); g.fill(); }
});
const rug = add(new T.PlaneGeometry(2.6, 1.3), new T.MeshLambertMaterial({map:rugTex, transparent:true}), 0.75, 0.006, 1.05); rug.rotation.x = -Math.PI / 2;

/* ---------- bookcase ---------- */
const shelf = new T.Group(); shelf.position.set(-2.0, 0, -0.33); scene.add(shelf);
const SW = 2.4, SH = 2.75, SD = 0.42, ROWS = 5;
box(SW, SH, 0.04, C.backPanel, 0, SH/2, -SD/2 + 0.02, shelf);
box(0.09, SH, SD, C.wood, -SW/2 + 0.045, SH/2, 0, shelf);
box(0.09, SH, SD, C.wood, SW/2 - 0.045, SH/2, 0, shelf);
box(0.07, SH - 0.2, SD - 0.02, C.wood, 0, SH/2, 0, shelf);
box(SW + 0.14, 0.09, SD + 0.06, C.woodDark, 0, SH + 0.045, 0.01, shelf);
box(SW + 0.04, 0.16, SD + 0.02, C.woodDark, 0, 0.08, 0.005, shelf);
const rowH = (SH - 0.16 - 0.04) / ROWS;
const cells = [];
for (let r = 0; r < ROWS; r++) {
  const y = 0.16 + r * rowH;
  if (r > 0) box(SW - 0.12, 0.045, SD - 0.03, C.woodLight, 0, y, 0, shelf).position.y = y - 0.0225 + 0.0225;
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? -SW/2 + 0.09 : 0.035, x1 = side < 0 ? -0.035 : SW/2 - 0.09;
    cells.push({x0, x1, y: y + (r > 0 ? 0.0225 : 0), h: rowH - 0.05, row: ROWS - 1 - r});
  }
}
softShadow(-2.0, 0.05, 2.9, 0.5);
/* cells sorted top-left first, then spread books so the shelf feels lived in */
cells.sort((a, b) => a.row - b.row || a.x0 - b.x0);
const ORDER = [2, 5, 0, 7, 9, 3, 6, 1, 8, 4];
const perCell = Math.max(1, Math.ceil(BOOKS.length / 7));
const bookMeshes = [];
const spineCache = new Map();
const hasCJK = s => /[぀-ヿ㐀-鿿]/.test(s);
function spineTexture(b){
  const title = pick(b.title), key = b.id + "|" + title;
  if (spineCache.has(key)) return spineCache.get(key);
  const tx = canvasTex(96, 512, (g, w, h) => {
    g.fillStyle = b.color || C.terra; g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(255,246,230,.85)"; g.fillRect(0, 34, w, 8); g.fillRect(0, h - 52, w, 8);
    g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect(0, 0, 8, h); g.fillRect(w - 8, 0, 8, h);
    g.fillStyle = "#fff8ea"; g.textAlign = "center"; g.textBaseline = "middle";
    const font = '800 {s}px Nunito, "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
    if (hasCJK(title)) {
      const chars = [...title].slice(0, 12), avail = h - 130;
      const s = Math.min(46, avail / chars.length);
      g.font = font.replace("{s}", Math.round(s));
      chars.forEach((ch, i) => g.fillText(ch, w / 2, 70 + s / 2 + i * s));
    } else {
      g.save(); g.translate(w / 2, h / 2 - 8); g.rotate(Math.PI / 2);
      let s = 40; g.font = font.replace("{s}", s);
      while (g.measureText(title).width > h - 140 && s > 18) { s -= 2; g.font = font.replace("{s}", s); }
      g.fillText(title.length > 34 ? title.slice(0, 32) + "…" : title, 0, 0);
      g.restore();
    }
  });
  spineCache.set(key, tx); return tx;
}
const pageMat = M("#f3e6c9");
function placeBooks(){
  let bi = 0;
  const used = new Map();
  for (const ci of ORDER) {
    const cell = cells[ci]; if (!cell) continue;
    let x = cell.x0 + 0.05 + (ci % 3) * 0.04;
    const list = [];
    for (let k = 0; k < perCell && bi < BOOKS.length; k++) list.push(BOOKS[bi++]);
    list.forEach((b, k) => {
      const w = Math.max(0.05, Math.min(0.1, (b.thick || 44) / 560));
      const h = Math.min(cell.h - 0.03, 0.42 * Math.max(0.7, Math.min(1, b.height || 0.9)));
      const d = 0.27;
      const side = lam(b.color || C.terra, {emissive:new T.Color(b.color || C.terra), emissiveIntensity:0});
      const spine = lam("#ffffff", {map:spineTexture(b), emissive:new T.Color("#ffffff"), emissiveMap:null, emissiveIntensity:0});
      spine.emissiveMap = spine.map;
      const m = new T.Mesh(new T.BoxGeometry(w, h, d), [side, side, pageMat, pageMat, spine, side]);
      m.position.set(x + w / 2, cell.y + h / 2, -0.02);
      m.userData = {book:b, base:m.position.clone(), lift:0, spineMat:spine, sideMat:side};
      shelf.add(m); bookMeshes.push(m);
      x += w + 0.012;
    });
    used.set(ci, x);
    if (bi >= BOOKS.length) break;
  }
  return used;
}
const usedCells = placeBooks();
relabel = () => { for (const m of bookMeshes) { m.userData.spineMat.map = m.userData.spineMat.emissiveMap = spineTexture(m.userData.book); m.userData.spineMat.needsUpdate = true; } };

/* props that fill the rest of the cells (never books, so every book on the shelf can be opened) */
function plant(p, x, y){
  cyl(0.07, 0.055, 0.12, C.terra, x, y + 0.06, 0, p);
  const leaf = lam(C.sage, {flatShading:true}), leaf2 = lam(C.sageDark, {flatShading:true});
  [[0, .2, 0, .09, leaf], [-.06, .16, .02, .07, leaf2], [.06, .17, -.01, .075, leaf], [0, .27, 0, .06, leaf2]]
    .forEach(([dx, dy, dz, r, mt]) => add(new T.IcosahedronGeometry(r, 0), mt, x + dx, y + dy, dz, p));
}
function vase(p, x, y, c){ const v = add(new T.SphereGeometry(0.06, 14, 10), c, x, y + 0.07, 0, p); v.scale.y = 1.3; cyl(0.025, 0.03, 0.06, c, x, y + 0.17, 0, p); }
function flatStack(p, x, y){ [C.blue, C.mustard, C.cream].forEach((c, i) => box(0.2 - i * 0.02, 0.035, 0.22, c, x + i * 0.006, y + 0.018 + i * 0.036, 0, p)); }
function globe(p, x, y){ cyl(0.05, 0.06, 0.02, C.woodDark, x, y + 0.01, 0, p); cyl(0.008, 0.008, 0.08, C.woodDark, x, y + 0.05, 0, p);
  const g = add(new T.SphereGeometry(0.075, 16, 12), C.teal, x, y + 0.16, 0, p);
  add(new T.IcosahedronGeometry(0.035, 0), lam(C.sage, {flatShading:true}), x + 0.04, y + 0.18, 0.04, p); return g; }
function frame(p, x, y){ const f = box(0.16, 0.2, 0.025, C.woodDark, x, y + 0.1, -0.06, p); f.rotation.x = -0.12;
  const pic = box(0.12, 0.15, 0.01, C.mustard, x, y + 0.1, -0.045, p); pic.rotation.x = -0.12; }
const PROPS = [plant, flatStack, vase, globe, frame, plant, vase, flatStack, frame, globe];
cells.forEach((cell, ci) => {
  const start = usedCells.get(ci) ?? cell.x0 + 0.06;
  const room = cell.x1 - start;
  if (room < 0.2) return;
  const fn = PROPS[ci % PROPS.length];
  const x = usedCells.has(ci) ? Math.min(cell.x1 - 0.14, start + 0.17) : (cell.x0 + cell.x1) / 2 + ((ci % 2) ? 0.12 : -0.1);
  if (fn === vase) vase(shelf, x, cell.y, [C.cream, C.sage, C.blue][ci % 3]); else fn(shelf, x, cell.y);
  if (!usedCells.has(ci) && room > 0.7 && ci % 2 === 0) flatStack(shelf, x - 0.32, cell.y);
});

/* ---------- fireplace ---------- */
const fp = new T.Group(); fp.position.set(2.05, 0, -0.3); scene.add(fp);
box(1.85, 1.5, 0.3, C.plaster, 0, 0.75, -0.12, fp);               // chimney breast back
box(1.55, 2.7, 0.24, "#e6d4b2", 0, 2.85, -0.14, fp);               // chimney above
box(0.44, 1.18, 0.5, C.plaster, -0.71, 0.59, 0.05, fp);            // pillars
box(0.44, 1.18, 0.5, C.plaster, 0.71, 0.59, 0.05, fp);
box(1.0, 0.36, 0.5, C.plaster, 0, 1.0, 0.05, fp);                  // lintel
box(1.0, 0.82, 0.04, C.brickIn, 0, 0.41, -0.18, fp);               // firebox back
box(0.02, 0.82, 0.46, C.soot, -0.49, 0.41, 0.03, fp); box(0.02, 0.82, 0.46, C.soot, 0.49, 0.41, 0.03, fp);
box(1.0, 0.02, 0.46, C.soot, 0, 0.81, 0.03, fp);
box(2.2, 0.11, 0.62, C.wood, 0, 1.235, 0.08, fp);                  // mantel
box(2.05, 0.06, 0.5, C.woodDark, 0, 1.165, 0.06, fp);
box(2.1, 0.08, 0.82, C.stone, 0, 0.04, 0.2, fp);                   // hearth
softShadow(2.05, 0.6, 2.4, 0.45, 0.085);
/* bricks inside */
for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) box(0.2, 0.08, 0.01, r % 2 ? "#4a3329" : "#45302a", -0.35 + c * 0.23 + (r % 2) * 0.1, 0.18 + r * 0.17, -0.155, fp);
/* logs */
const logMat = M(C.log);
[[-0.14, 0.13, 0.05, 0.3], [0.14, 0.13, 0.02, -0.25], [0, 0.22, 0.04, 0.05]].forEach(([x, y, z, ry]) => {
  const l = add(new T.CylinderGeometry(0.06, 0.065, 0.62, 10), logMat, x, y, z, fp); l.rotation.z = Math.PI / 2; l.rotation.y = ry;
});
/* flames */
const flameMats = ["#ff8a3d", "#ffb347", "#ffd36e"].map(c => new T.MeshBasicMaterial({color:c, transparent:true, opacity:.92}));
const fire = new T.Group(); fire.position.set(0, 0.24, 0.04); fp.add(fire);
const flames = [];
[[-0.16, 0, .11, .42, 0], [0.14, 0, .1, .38, 0], [0, 0, .14, .55, 0], [-0.05, .02, .08, .34, 1], [0.08, .02, .07, .3, 1], [0, .04, .06, .26, 2]].forEach(([x, z, r, h, mi], i) => {
  const f = add(new T.ConeGeometry(r, h, 7), flameMats[mi], x, h / 2, z + mi * 0.03, fire);
  f.userData = {h, x, seed:i * 1.7}; flames.push(f);
});
const fireGlow = glow(1.05, fire, 0xffb070); fireGlow.position.set(0, 0.25, 0.1);
const fireLight = new T.PointLight("#ff9c55", 1.5, 5, 1.6); fireLight.position.set(2.05, 0.55, 0.75); scene.add(fireLight);
/* painting above */
const paintTex = canvasTex(256, 192, (g, w, h) => {
  g.fillStyle = "#f3e3c3"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#cfe0cf"; g.fillRect(0, 0, w, h * .55);
  g.fillStyle = C.mustard; g.beginPath(); g.arc(w * .72, h * .28, 18, 0, 7); g.fill();
  g.fillStyle = C.sage; g.beginPath(); g.moveTo(0, h * .62); g.quadraticCurveTo(w * .3, h * .3, w * .6, h * .6); g.quadraticCurveTo(w * .8, h * .45, w, h * .58); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  g.fillStyle = C.sageDark; g.beginPath(); g.moveTo(0, h * .8); g.quadraticCurveTo(w * .5, h * .6, w, h * .85); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  g.fillStyle = C.terra; g.fillRect(w * .2, h * .58, 26, 22); g.beginPath(); g.moveTo(w * .2 - 4, h * .58); g.lineTo(w * .2 + 13, h * .5); g.lineTo(w * .2 + 30, h * .58); g.fill();
});
box(0.98, 0.76, 0.04, C.woodDark, 2.05, 2.05, -0.01);
add(new T.PlaneGeometry(0.86, 0.64), lam("#ffffff", {map:paintTex}), 2.05, 2.05, 0.012);

/* ---------- side table, matchbox ---------- */
const table = new T.Group(); table.position.set(0.15, 0, 0.35); scene.add(table);
cyl(0.36, 0.36, 0.05, C.woodLight, 0, 0.7, 0, table, 28);
cyl(0.035, 0.035, 0.66, C.wood, 0, 0.36, 0, table);
cyl(0.2, 0.24, 0.04, C.wood, 0, 0.02, 0, table, 24);
softShadow(0.15, 0.4, 0.9, 0.5);
box(0.22, 0.04, 0.16, C.sage, -0.12, 0.745, -0.1, table).rotation.y = 0.3;
box(0.2, 0.035, 0.15, C.cream, -0.12, 0.783, -0.1, table).rotation.y = 0.2;
const boxLabel = canvasTex(128, 96, (g, w, h) => {
  g.fillStyle = C.terra; g.fillRect(0, 0, w, h);
  g.fillStyle = C.cream; g.fillRect(10, 10, w - 20, h - 20);
  g.fillStyle = C.terra; g.beginPath(); g.moveTo(w/2, 22); g.quadraticCurveTo(w/2 + 22, 52, w/2, 76); g.quadraticCurveTo(w/2 - 22, 52, w/2, 22); g.fill();
  g.fillStyle = C.mustard; g.beginPath(); g.moveTo(w/2, 40); g.quadraticCurveTo(w/2 + 10, 58, w/2, 72); g.quadraticCurveTo(w/2 - 10, 58, w/2, 40); g.fill();
});
const strikeTex = canvasTex(128, 32, (g, w, h) => {
  g.fillStyle = "#5b3a2c"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 400; i++) { g.fillStyle = Math.random() > .5 ? "#6d4635" : "#47291e"; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
});
const sideMat = M(C.terra), labelMat = lam("#ffffff", {map:boxLabel}), strikeMat = lam("#ffffff", {map:strikeTex});
const matchbox = new T.Mesh(new T.BoxGeometry(0.17, 0.05, 0.11), [sideMat, sideMat, labelMat, sideMat, strikeMat, sideMat]);
matchbox.position.set(0.16, 0.75, 0.1); matchbox.rotation.y = -0.15; table.add(matchbox);
for (let i = 0; i < 3; i++) { const lm = add(new T.CylinderGeometry(0.004, 0.004, 0.09, 6), "#e8c891", 0.05 + i * 0.012, 0.73, 0.18 + i * 0.01, table); lm.rotation.z = Math.PI / 2; lm.rotation.y = 0.4 + i * 0.2; }

/* ---------- candles ---------- */
const candles = [];
function candle(parent, x, y, z, h, r = 0.035, holder = true){
  const g = new T.Group(); g.position.set(x, y, z); parent.add(g);
  let base = 0;
  if (holder) { cyl(r + 0.04, r + 0.05, 0.02, C.mustard, 0, 0.01, 0, g); cyl(r + 0.01, r + 0.02, 0.03, C.mustard, 0, 0.035, 0, g); base = 0.05; }
  cyl(r, r, h, C.wax, 0, base + h / 2, 0, g);
  const drip = add(new T.SphereGeometry(r * 1.02, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), C.wax, 0, base + h - 0.004, 0, g);
  drip.scale.y = 0.35;
  add(new T.CylinderGeometry(0.003, 0.003, 0.025, 5), "#3a2a20", 0, base + h + 0.012, 0, g);
  const flame = new T.Group(); flame.position.set(0, base + h + 0.03, 0); g.add(flame);
  const outer = add(new T.ConeGeometry(0.018, 0.06, 8), new T.MeshBasicMaterial({color:"#ffb347"}), 0, 0.02, 0, flame);
  add(new T.ConeGeometry(0.009, 0.035, 8), new T.MeshBasicMaterial({color:"#fff1b0"}), 0, 0.012, 0.004, flame);
  const gl = glow(0.32, flame); gl.position.y = 0.02;
  flame.visible = false;
  const light = new T.PointLight("#ffb766", 0, 2.6, 1.6); light.position.copy(flame.position); light.position.y += 0.05; g.add(light);
  const c = {g, flame, outer, light, lit:false, wick:new T.Vector3(), t:Math.random() * 10, dwell:0};
  candles.push(c); return c;
}
candle(fp, -0.82, 1.29, 0.12, 0.24);
candle(fp, 0.82, 1.29, 0.12, 0.17);
candle(table, -0.16, 0.725, 0.12, 0.16, 0.03);
candle(scene, 0.86, 0, 0.32, 0.34, 0.07, false);
candle(scene, 1.04, 0, 0.5, 0.22, 0.06, false);
candle(scene, 0.7, 0, 0.55, 0.15, 0.055, false);
softShadow(0.87, 0.45, 0.6, 0.4);
/* small clock on the mantel */
const clockFace = canvasTex(64, 64, (g) => { g.fillStyle = C.cream; g.beginPath(); g.arc(32, 32, 30, 0, 7); g.fill(); g.strokeStyle = "#3b2f27"; g.lineWidth = 4; g.beginPath(); g.moveTo(32, 32); g.lineTo(32, 14); g.moveTo(32, 32); g.lineTo(46, 36); g.stroke(); });
const clk = add(new T.CylinderGeometry(0.1, 0.1, 0.06, 24), [M(C.sage), lam("#ffffff", {map:clockFace}), M(C.sage)], 0, 1.4, 0.15, fp); clk.rotation.x = Math.PI / 2;
box(0.16, 0.05, 0.08, C.sage, 0, 1.315, 0.15, fp);
plant(fp, 0.45, 1.29);

/* ---------- match ---------- */
const match = new T.Group(); match.visible = false; scene.add(match);
const stick = add(new T.BoxGeometry(0.011, 0.17, 0.011), "#e8c891", 0, -0.09, 0, match);
const head = add(new T.SphereGeometry(0.013, 10, 8), new T.MeshLambertMaterial({color:"#c8452f"}), 0, 0, 0, match); head.scale.y = 1.35;
const mflame = new T.Group(); mflame.visible = false; mflame.position.y = 0.025; match.add(mflame);
add(new T.ConeGeometry(0.02, 0.07, 8), new T.MeshBasicMaterial({color:"#ffb347"}), 0, 0.02, 0, mflame);
add(new T.ConeGeometry(0.01, 0.04, 8), new T.MeshBasicMaterial({color:"#fff1b0"}), 0, 0.01, 0.004, mflame);
glow(0.34, mflame).position.y = 0.02;
const matchLight = new T.PointLight("#ffb766", 0, 3, 1.5); scene.add(matchLight);
match.rotation.z = -0.45;
let litAt = 0, strokeLen = 0, lastPX = null;
const BURN = 16;
/* smoke & sparks */
const puffs = [];
function puff(pos, color = "#d9cbb8", n = 5, spread = 0.03){
  for (let i = 0; i < n; i++) {
    const m = add(new T.SphereGeometry(0.02, 8, 6), new T.MeshBasicMaterial({color, transparent:true, opacity:.7}), pos.x, pos.y, pos.z);
    puffs.push({m, v:new T.Vector3((Math.random() - .5) * spread, 0.08 + Math.random() * 0.06, (Math.random() - .5) * spread), life:1});
  }
}

/* ---------- layout, picking ---------- */
const ray = new T.Raycaster(), ndc = new T.Vector2();
const pointer = {x:0, y:0, inside:false};
function fit(){
  const w = roomEl.clientWidth, h = roomEl.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  const aspect = w / h; camera.aspect = aspect;
  const tan = Math.tan(T.MathUtils.degToRad(camera.fov / 2));
  const halfW = 3.75, halfH = 1.58;
  const dist = Math.max(halfW / (tan * aspect), halfH / tan);
  camera.position.set(LOOK.x, LOOK.y + 0.35, dist);
  camera.lookAt(LOOK);
  camera.updateProjectionMatrix();
}
const ro = new ResizeObserver(fit); ro.observe(roomEl);
fit();

const tmp = new T.Vector3();
function toScreen(v){
  tmp.copy(v).project(camera);
  return {x:(tmp.x + 1) / 2 * roomEl.clientWidth, y:(1 - tmp.y) / 2 * roomEl.clientHeight};
}
function strikerRect(){
  const g = matchbox.geometry.parameters; const pts = [];
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    const v = new T.Vector3(sx * g.width / 2, sy * g.height / 2, g.depth / 2); matchbox.localToWorld(v); pts.push(toScreen(v));
  }
  const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
  return {x0:Math.min(...xs) - 6, x1:Math.max(...xs) + 6, y0:Math.min(...ys) - 8, y1:Math.max(...ys) + 8};
}
function pick3D(){
  ndc.set(pointer.x / roomEl.clientWidth * 2 - 1, -(pointer.y / roomEl.clientHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects([...bookMeshes, matchbox], false);
  return hits[0]?.object || null;
}
let hovered = null;
const tip = $("tip");
function setHover(obj){
  const book = obj && obj.userData.book ? obj : null;
  if (hovered !== book) hovered = book;
  roomEl.classList.toggle("over-book", !!book && state === "idle");
  roomEl.classList.toggle("over-box", obj === matchbox && state === "idle");
  if (state === "idle" && (book || obj === matchbox)) {
    tip.textContent = book ? pick(book.userData.book.title) : t("tipBox");
    tip.style.left = pointer.x + "px"; tip.style.top = pointer.y + "px"; tip.hidden = false;
  } else tip.hidden = true;
}
function setState(s){
  state = s;
  roomEl.classList.toggle("holding", s !== "idle");
  match.visible = s !== "idle";
  mflame.visible = s === "lit";
  matchLight.intensity = 0;
  if (s === "holding") { head.material.color.set("#c8452f"); stick.scale.y = 1; stick.position.y = -0.09; strokeLen = 0; }
  tip.hidden = true;
  setHint();
}
function placeMatch(){
  ndc.set(pointer.x / roomEl.clientWidth * 2 - 1, -(pointer.y / roomEl.clientHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  match.position.copy(ray.ray.origin).addScaledVector(ray.ray.direction, 2.2);
  match.scale.setScalar(0.6);
}
function localPointer(e){
  const r = roomEl.getBoundingClientRect();
  pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top;
}
canvas.addEventListener("pointermove", e => {
  const px = pointer.x;
  localPointer(e); pointer.inside = true;
  if (state === "idle") { setHover(pick3D()); return; }
  placeMatch();
  if (state === "holding") {
    const r = strikerRect();
    const inside = pointer.x > r.x0 && pointer.x < r.x1 && pointer.y > r.y0 && pointer.y < r.y1;
    if (inside && lastPX !== null) {
      const dx = Math.abs(pointer.x - px);
      if (dx > 1.5) strokeLen += dx;
      if (strokeLen > Math.max(28, (r.x1 - r.x0) * 0.9)) ignite();
    } else if (!inside) strokeLen = 0;
    lastPX = inside ? pointer.x : null;
  }
});
canvas.addEventListener("pointerleave", () => { pointer.inside = false; if (state === "idle") setHover(null); });
canvas.addEventListener("pointerdown", e => {
  localPointer(e);
  if (state === "idle") {
    const obj = pick3D();
    if (obj === matchbox) { outRecently = false; setState("holding"); placeMatch(); lastPX = null; e.preventDefault(); return; }
    if (obj && obj.userData.book) { openBook(obj.userData.book); setHover(null); }
    return;
  }
  /* while holding: tapping the box again puts an unlit match back, tapping elsewhere shakes a lit one out */
  const obj = pick3D();
  if (state === "holding" && obj === matchbox) { lastPX = pointer.x; return; }
  if (state === "lit" && obj !== matchbox) { extinguish(false); return; }
  if (state === "holding") setState("idle");
});
window.addEventListener("keydown", e => { if (e.key === "Escape" && state !== "idle") { if (state === "lit") extinguish(false); else setState("idle"); } });
function ignite(){
  setState("lit"); litAt = clock.elapsedTime;
  head.material.color.set("#3a2a20");
  const p = new T.Vector3(); head.getWorldPosition(p); puff(p, "#ffcf6e", 7, 0.12);
}
function extinguish(burnedOut){
  const p = new T.Vector3(); head.getWorldPosition(p); puff(p);
  outRecently = burnedOut;
  setState("idle");
}

/* ---------- loop ---------- */
const clock = new T.Clock();
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function tick(){
  const dt = Math.min(clock.getDelta(), 0.05), time = clock.elapsedTime;
  const sp = reduce ? 0.35 : 1;
  /* fire */
  flames.forEach(f => {
    const s = 0.85 + 0.25 * Math.sin(time * 7 * sp + f.userData.seed) * Math.sin(time * 3.1 * sp + f.userData.seed * 2);
    f.scale.set(1 + 0.08 * Math.sin(time * 5 * sp + f.userData.seed), s, 1);
    f.position.y = f.userData.h * s / 2;
    f.position.x = f.userData.x + 0.015 * Math.sin(time * 4 * sp + f.userData.seed);
  });
  fireLight.intensity = 1.4 + 0.3 * Math.sin(time * 9 * sp) * Math.sin(time * 4.3 * sp);
  fireGlow.material.opacity = 0.55 + 0.12 * Math.sin(time * 6 * sp);
  /* books ease out when hovered */
  for (const m of bookMeshes) {
    const target = m === hovered && state === "idle" ? 1 : 0;
    m.userData.lift += (target - m.userData.lift) * Math.min(1, dt * 12);
    const l = m.userData.lift;
    m.position.set(m.userData.base.x, m.userData.base.y + l * 0.035, m.userData.base.z + l * 0.14);
    m.rotation.x = -l * 0.06;
    m.userData.sideMat.emissiveIntensity = l * 0.45;
    m.userData.spineMat.emissiveIntensity = l * 0.3;
  }
  /* candles */
  let litCount = 0;
  const headPos = new T.Vector3(); head.getWorldPosition(headPos);
  const headScr = state === "lit" ? toScreen(headPos) : null;
  for (const c of candles) {
    c.flame.getWorldPosition(c.wick);
    if (c.lit) {
      litCount++;
      c.t += dt * sp;
      const f = 1 + 0.12 * Math.sin(c.t * 11) * Math.sin(c.t * 5.3);
      c.flame.scale.set(1, f, 1); c.flame.rotation.z = 0.08 * Math.sin(c.t * 3.7);
      c.light.intensity = 0.9 * f;
    } else if (headScr) {
      const s = toScreen(c.wick);
      const near = Math.hypot(s.x - headScr.x, s.y - headScr.y) < Math.max(18, roomEl.clientWidth * 0.018);
      c.dwell = near ? c.dwell + dt : 0;
      if (c.dwell > 0.25) { c.lit = true; c.flame.visible = true; puff(c.wick, "#ffcf6e", 4, 0.05); }
    }
  }
  const nowAll = litCount === candles.length;
  if (nowAll !== allLit) { allLit = nowAll; setHint(); }
  /* warm the room a little as candles come alive */
  const warm = litCount / candles.length;
  hemi.intensity = 1.9 + warm * 0.25;
  /* match */
  if (state === "lit") {
    const age = time - litAt, left = 1 - age / BURN;
    const f = 1 + 0.15 * Math.sin(time * 13);
    mflame.scale.set(1, f, 1);
    stick.scale.y = Math.max(0.25, left); stick.position.y = -0.09 * stick.scale.y - 0.005;
    head.getWorldPosition(matchLight.position);
    matchLight.intensity = 1.2 * f;
    if (left <= 0) extinguish(true);
  }
  /* puffs */
  for (let i = puffs.length - 1; i >= 0; i--) {
    const p = puffs[i]; p.life -= dt * 1.2;
    p.m.position.addScaledVector(p.v, dt); p.m.scale.setScalar(1 + (1 - p.life) * 2); p.m.material.opacity = Math.max(0, p.life * 0.7);
    if (p.life <= 0) { scene.remove(p.m); p.m.geometry.dispose(); p.m.material.dispose(); puffs.splice(i, 1); }
  }
  renderer.render(scene, camera);
}
document.fonts?.ready?.then(() => { spineCache.clear(); relabel(); });
$("loading").hidden = true;
renderer.setAnimationLoop(tick);
window.__library = {scene, camera, candles, matchbox, toScreen, strikerRect, bookMeshes};
}
}
