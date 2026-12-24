/* 本2兔的书房 · 3D reading room (three.js r158, global build)
 * Flat "toon" shading with ink outlines: three cel tones per material plus a dark back-face hull. */
{
const T = window.THREE;
const BOOKS = window.LIBRARY_BOOKS || [];
const CFG = window.LIBRARY_CONFIG || {};
const UI = {
  zh:{title:"书房",doc:"图书馆 | 本2兔",sub:"{o}的书架：读过的书和想读的书。",count:n=>`共 ${n} 本`,list:"书单",read:"读过的书",toread:"想读的书",
      stRead:"读过",stToread:"想读",reset:"恢复原来的摆放",
      hintIdle:"点书看简介 · 书和摆件都能拖动 · 点火柴盒拿一根火柴",hintDrag:"拖到书架上的空位再松手",hintHold:"按住火柴，沿着火柴盒侧面划一下",hintLit:"把火苗靠近烛芯 · 点空白处甩灭",
      hintOut:"火柴灭了，再拿一根吧",hintAll:"蜡烛都点亮了",tipBox:"拿一根火柴",
      author:"作者",summary:"一句话简介",note:"{o}写道",review:"{o}的详细评价",res:"资源下载",sample:"示例条目",tabRead:"正文",imp:"导入 epub",impBusy:"正在读取…",noText:"这本书还没有导入正文",noTextHint:"点下方的「导入 epub」，选你自己的文件。文字只保存在这台设备上。",loading:"正在排版…",prev:"上一页",next:"下一页",impDone:(a,b,c)=>`已导入 ${a} 本`+(b?`，${b} 本对不上书架上的书`:"")+(c?`，${c} 本读不出来`:""),tabQuotes:"摘抄",tabReview:"{o}的评价",tabEssay:"随笔",blank:"这一页还空着",tools:"翻开的书",close:"关闭",nogl:"这个浏览器无法显示 3D 书房，可以从下面的书单打开每本书。"},
  en:{title:"Reading room",doc:"Library | Bentootoo",sub:"{o}'s shelf: books read and books to read.",count:n=>`${n} book${n==1?"":"s"}`,list:"Reading list",read:"Books I've read",toread:"Books I want to read",
      stRead:"Read",stToread:"To read",reset:"Put the shelf back in order",
      hintIdle:"Click a book for its card · Drag books and ornaments around · Click the matchbox for a match",hintDrag:"Drop it on any free spot of the shelves",hintHold:"Hold the match and strike it along the side of the box",hintLit:"Bring the flame to a wick · Click empty space to shake it out",
      hintOut:"The match burned out. Take another one",hintAll:"All the candles are lit",tipBox:"Take a match",
      author:"by",summary:"In one line",note:"{o} writes",review:"{o}'s full review",res:"Resources",sample:"Sample entry",tabRead:"Text",imp:"Import epub",impBusy:"Reading the file…",noText:"No text has been imported for this book yet",noTextHint:"Click “Import epub” below and pick your own file. The text stays on this device only.",loading:"Setting the pages…",prev:"Previous page",next:"Next page",impDone:(a,b,c)=>`${a} imported`+(b?`, ${b} matched no book on the shelf`:"")+(c?`, ${c} could not be read`:""),tabQuotes:"Excerpts",tabReview:"{o}'s review",tabEssay:"Notes",blank:"This page is still blank",tools:"The open book",close:"Close",nogl:"This browser can't show the 3D room. Open each book from the list below."},
  fr:{title:"Bibliothèque",doc:"Bibliothèque | Bentootoo",sub:"L'étagère de {o} : livres lus et livres à lire.",count:n=>`${n} livre${n>1?"s":""}`,list:"Liste de lecture",read:"Livres lus",toread:"Livres à lire",
      stRead:"Lu",stToread:"À lire",reset:"Remettre l'étagère en ordre",
      hintIdle:"Clique sur un livre pour sa fiche · Fais glisser livres et bibelots · Clique sur la boîte pour une allumette",hintDrag:"Dépose-le sur une place libre de l'étagère",hintHold:"Garde l'allumette et frotte-la le long de la boîte",hintLit:"Approche la flamme d'une mèche · Clique dans le vide pour l'éteindre",
      hintOut:"L'allumette s'est éteinte. Prends-en une autre",hintAll:"Toutes les bougies sont allumées",tipBox:"Prendre une allumette",
      author:"de",summary:"En une phrase",note:"{o} écrit",review:"La critique de {o}",res:"Ressources",sample:"Entrée d'exemple",tabRead:"Texte",imp:"Importer un epub",impBusy:"Lecture du fichier…",noText:"Le texte de ce livre n’a pas encore été importé",noTextHint:"Clique sur « Importer un epub » en bas et choisis ton propre fichier. Le texte reste sur cet appareil.",loading:"Mise en page…",prev:"Page précédente",next:"Page suivante",impDone:(a,b,c)=>`${a} importé${a>1?"s":""}`+(b?`, ${b} sans livre correspondant sur l’étagère`:"")+(c?`, ${c} illisible${c>1?"s":""}`:""),tabQuotes:"Extraits",tabReview:"L'avis de {o}",tabEssay:"Carnet",blank:"Cette page est encore blanche",tools:"Le livre ouvert",close:"Fermer",nogl:"Ce navigateur ne peut pas afficher la pièce en 3D. Ouvre chaque livre depuis la liste ci-dessous."}
};
const LANG_KEY = "bentootoo-language";
const SHELF_KEY = "bentootoo-library-shelf-v1";
const HTML_LANG = {zh:"zh-CN",en:"en",fr:"fr"};
const $ = id => document.getElementById(id);
const root = document.documentElement;
try { const saved = localStorage.getItem(LANG_KEY); if (UI[saved]) root.lang = HTML_LANG[saved]; } catch {}
const getLang = () => root.lang.startsWith("en") ? "en" : root.lang.startsWith("fr") ? "fr" : "zh";
let lang = getLang();
const pick = f => !f ? "" : typeof f === "string" ? f : (f[lang] ?? f.zh ?? f.en ?? f.fr ?? "");
const owner = () => pick(CFG.owner) || "本2兔";
const t = k => UI[lang][k].replace("{o}", owner());

/* ---------- small book card (top right, never blocks the room) ---------- */
let current = null;
let onCurrent = () => {};
const TAGS = window.LIBRARY_TAGS || {};
function fill(b){
  $("d-title").textContent = pick(b.title);
  const orig = $("d-orig"), o = b.original || "";
  orig.textContent = o; orig.hidden = !o || o === pick(b.title);
  $("d-summary").textContent = pick(b.summary);
  $("d-author").textContent = pick(b.author);
  $("l-note").textContent = t("note");
  $("d-note").textContent = pick(b.note);
  $("s-note").hidden = true; // shown on the open book instead (toolbar below)
  $("l-review").textContent = t("review");
  const rv = $("d-review"); rv.innerHTML = "";
  pick(b.review).split(/\n\s*\n/).filter(Boolean).forEach(p => {
    const el = document.createElement("p"); el.textContent = p.trim(); rv.append(el);
  });
  $("s-review").hidden = true;
  $("l-res").textContent = t("res");
  const ul = $("d-res"); ul.innerHTML = "";
  const res = b.resources || [];
  res.forEach(r => {
    const li = document.createElement("li"), a = document.createElement("a");
    a.href = r.url || "#"; a.textContent = "↓ " + pick(r.label);
    if (/^https?:/.test(a.getAttribute("href"))) { a.target = "_blank"; a.rel = "noopener"; }
    li.append(a); ul.append(li);
  });
  $("s-res").hidden = !res.length;
  $("d-body").hidden = $("s-note").hidden && $("s-review").hidden && $("s-res").hidden;
  /* aspect boxes: status first, then the book's kinds; a click flashes one grey line beside the box */
  const box = $("d-aspects"); box.innerHTML = "";
  const keys = [b.status === "toread" ? "toread" : "read", ...(b.tags || [])].filter(k => TAGS[k]);
  keys.forEach(k => {
    const tg = TAGS[k], btn = document.createElement("button");
    btn.type = "button"; btn.className = "aspect"; btn.style.setProperty("--c", tg.color || "#3a2418");
    btn.textContent = (tg.glyph || "•") + "\uFE0E";
    btn.setAttribute("aria-label", pick(tg.label));
    btn.addEventListener("click", () => flashTag(btn, tg));
    box.append(btn);
  });
  $("d-aspect-note").hidden = true;
}
let flashTimer = 0;
function flashTag(btn, tg){
  const note = $("d-aspect-note");
  note.textContent = pick(tg.label) + " · " + pick(tg.note);
  note.hidden = false;
  const row = $("d-aspects").parentElement;
  /* a small grey bubble just under the clicked box */
  note.style.top = (btn.offsetTop + btn.offsetHeight + 8) + "px";
  note.style.left = "0px";
  const maxLeft = Math.max(0, row.clientWidth - note.offsetWidth);
  const left = Math.min(Math.max(0, btn.offsetLeft + btn.offsetWidth / 2 - 18), maxLeft);
  note.style.left = left + "px";
  note.style.setProperty("--tip", (btn.offsetLeft + btn.offsetWidth / 2 - left) + "px");
  note.classList.remove("flash"); void note.offsetWidth; note.classList.add("flash");
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => { note.hidden = true; }, 2600);
}
const pop = $("dlg");
function openBook(b){
  if (current !== b) tab = TABS.find(k => tabText(b, k).length) || "quotes";
  current = b; fill(b); drawTools();
  pop.hidden = false;
  pop.classList.remove("pop-in"); void pop.offsetWidth; pop.classList.add("pop-in");
  $("d-body").scrollTop = 0;
  if (location.hash !== "#" + b.id) history.replaceState(null, "", "#" + b.id);
  onCurrent();
}
function closeBook(){
  if (pop.hidden) return;
  pop.hidden = true; current = null; drawTools();
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  onCurrent();
}
$("d-close").addEventListener("click", closeBook);

/* ---------- toolbar under the open book: which text its right page shows ---------- */
const TABS = ["read", "quotes", "review", "essay"];
const TAB_LABEL = {read:"tabRead", quotes:"tabQuotes", review:"tabReview", essay:"tabEssay"};
const EPUB = window.LibraryEpub && window.DecompressionStream && window.indexedDB ? window.LibraryEpub : null;
const textIds = new Set(); // books that have a text on this device: imported here, or sitting in library/local/
const idbIds = new Set(), localIds = new Set(), localWait = new Map();
const loadScript = src => new Promise((ok, no) => { const el = document.createElement("script"); el.src = src; el.onload = ok; el.onerror = no; document.head.append(el); });
/* library/local/ holds texts made by tools/import-epubs.mjs; git ignores it, so it only exists on the owner's own computer */
window.__libraryText = (id, data) => { localWait.get(id)?.(data); localWait.delete(id); };
window.__libraryLocal = ids => { for (const id of ids) { localIds.add(id); textIds.add(id); } gotTexts(); };
function getText(id){
  if (idbIds.has(id) && EPUB) return EPUB.get(id);
  if (localIds.has(id)) return new Promise((ok, no) => { localWait.set(id, ok); loadScript(`library/local/${id}.js`).catch(no); });
  return Promise.resolve(null);
}
function gotTexts(){ if (current && textIds.has(current.id) && tab !== "read") { tab = "read"; relabelOpen(); } drawTools(); }
let isReading = () => false, turn = () => {}, pageLabel = () => "";
let tab = "quotes";
/* what a tab holds for a book, as a list of paragraphs in the current language */
function tabText(b, k){
  if (k === "read") return textIds.has(b.id) ? [b.id] : [];
  if (k === "quotes") return (b.quotes || []).map(pick).filter(Boolean);
  const f = k === "essay" ? (b.essay || b.note) : b.review;
  return pick(f).split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
}
function drawTools(){
  const bar = $("tools"); if (!bar) return;
  bar.hidden = !current;
  bar.setAttribute("aria-label", t("tools"));
  for (const btn of bar.querySelectorAll("[data-tab]")) {
    const k = btn.dataset.tab;
    btn.textContent = t(TAB_LABEL[k]);
    btn.setAttribute("aria-pressed", String(k === tab));
    btn.classList.toggle("empty", !!current && !tabText(current, k).length);
  }
  const reading = isReading();
  $("library").classList.toggle("reading", reading);
  $("pager").hidden = !reading;
  $("pg-n").textContent = pageLabel();
  $("pg-prev").setAttribute("aria-label", t("prev")); $("pg-next").setAttribute("aria-label", t("next"));
  $("imp").textContent = t("imp"); $("imp").hidden = !EPUB;
}
$("pg-prev").addEventListener("click", () => turn(-1));
$("pg-next").addEventListener("click", () => turn(1));
let sayTimer = 0;
function say(msg){ const el = $("tools-msg"); el.textContent = msg; clearTimeout(sayTimer); if (msg) sayTimer = setTimeout(() => { el.textContent = ""; }, 5000); }
/* which shelf book an imported file belongs to, going by its title */
const norm = x => (x || "").toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]/gu, "");
function matchBook(tx, fileName){
  const hay = norm(tx.title) + "|" + norm(fileName.replace(/\.epub$/i, ""));
  let best = null, len = 0;
  for (const b of BOOKS) for (const c of [b.original, ...(typeof b.title === "string" ? [b.title] : Object.values(b.title || {}))]) {
    const n = norm(c); if (n.length < (/[\u3040-\u9fff]/.test(n) ? 2 : 5)) continue;
    if (hay.includes(n) && n.length > len) { best = b; len = n.length; }
  }
  return best;
}
async function importFiles(list){
  const files = [...list].filter(f => /\.epub$/i.test(f.name) || f.type === "application/epub+zip");
  if (!EPUB || !files.length) return;
  say(t("impBusy"));
  let ok = 0, miss = 0, bad = 0, first = null;
  for (const f of files) {
    try {
      const tx = await EPUB.parse(f);
      const b = files.length === 1 && current ? current : matchBook(tx, f.name);
      if (!b) { miss++; continue; }
      await EPUB.put(b.id, tx); idbIds.add(b.id); textIds.add(b.id); dropText(b.id); ok++; first ||= b;
    } catch (err) { console.warn("epub import", f.name, err); bad++; }
  }
  say(UI[lang].impDone(ok, miss, bad));
  if (!ok) return;
  if (!current) { openBook(first); return; }
  if (textIds.has(current.id)) tab = "read";
  drawTools(); relabelOpen();
}
let dropText = () => {};
$("imp").addEventListener("click", () => $("imp-file").click());
$("imp-file").addEventListener("change", e => { importFiles(e.target.files); e.target.value = ""; });
window.addEventListener("dragover", e => { if ([...(e.dataTransfer?.types || [])].includes("Files")) e.preventDefault(); });
window.addEventListener("drop", e => { if (e.dataTransfer?.files?.length) { e.preventDefault(); importFiles(e.dataTransfer.files); } });
EPUB?.keys().then(ks => { ks.forEach(k => { idbIds.add(k); textIds.add(k); }); gotTexts(); }).catch(() => {});
if (location.protocol === "file:" || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) loadScript("library/local/index.js").catch(() => {});
for (const btn of document.querySelectorAll("#tools [data-tab]")) btn.addEventListener("click", () => {
  tab = btn.dataset.tab; drawTools(); relabelOpen();
});
/* standalone page only: the site header has its own language switch */
for (const btn of document.querySelectorAll("[data-lib-lang]")) btn.addEventListener("click", () => {
  const l = btn.dataset.libLang;
  if (!UI[l]) return;
  try { localStorage.setItem(LANG_KEY, l); } catch {}
  root.lang = HTML_LANG[l];
});
function renderChips(){
  for (const [st, box] of [["read", $("chips-read")], ["toread", $("chips-toread")]]) {
    box.innerHTML = "";
    BOOKS.filter(b => (b.status === "toread" ? "toread" : "read") === st).forEach(b => {
      const btn = document.createElement("button"); btn.type = "button";
      const i = document.createElement("i"); i.style.setProperty("--c", b.color || "#9e3b2f");
      const s = document.createElement("span"); s.textContent = pick(b.title);
      const sm = document.createElement("small"); sm.textContent = pick(b.author);
      const wrap = document.createElement("span"); wrap.style.display = "grid";
      wrap.append(s, sm); btn.append(i, wrap);
      btn.addEventListener("click", () => openBook(b));
      box.append(btn);
    });
    box.previousElementSibling.hidden = !box.childElementCount;
  }
}

let state = "idle"; // idle | holding | lit
let allLit = false, dragging = false, outRecently = false;
function setHint(){
  const k = dragging ? "hintDrag" : allLit && state !== "lit" ? "hintAll" : state === "holding" ? "hintHold" : state === "lit" ? "hintLit" : (outRecently ? "hintOut" : "hintIdle");
  $("hint").textContent = t(k);
}
let relabel = () => {}, relabelOpen = () => {};
function render(){
  lang = getLang();
  document.title = t("doc");
  $("h-title").textContent = t("title");
  $("h-sub").textContent = t("sub");
  $("h-meta").textContent = UI[lang].count(BOOKS.length);
  $("l-list").textContent = t("list");
  $("l-read").textContent = t("read");
  $("l-toread").textContent = t("toread");
  $("reset").textContent = t("reset");
  $("d-close").setAttribute("aria-label", t("close"));
  for (const b of document.querySelectorAll("[data-lib-lang]"))
    b.setAttribute("aria-pressed", String(b.dataset.libLang === lang));
  renderChips();
  setHint();
  relabel(); relabelOpen(); drawTools();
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
scene.background = new T.Color("#e4cfa4");
const camera = new T.PerspectiveCamera(30, 16/9, 0.1, 60);
const LOOK = new T.Vector3(0.1, 1.46, 0);

/* palette: illuminated-manuscript pigments (lapis, vermilion, verdigris, ochre, gold) in a warm cottage */
const C = {
  ink:"#3a2418",
  plaster:"#ead6aa", plasterDot:"#dcc08a",
  walnut:"#7a4a2c", walnutDark:"#5a3420", walnutLight:"#9a6238", backPanel:"#4a2e1e",
  gold:"#d4a73c", goldLight:"#efcd72",
  floorA:"#c99662", floorB:"#bd8a57", floorSeam:"#8f5f3a",
  stone:"#e8d8b8", stoneDark:"#cdb791", brick:"#7b3f2c", soot:"#2a1d18",
  cream:"#f6ead0", vellum:"#efe2c2",
  lapis:"#2f4b7c", vermilion:"#b8432f", madder:"#9e3b2f", verdigris:"#4f7f6e", ochre:"#c8963e", sage:"#7f9c72", sageDark:"#5e7d58",
  copper:"#c46a3c", brass:"#d9a743", iron:"#2f2622",
  wax:"#f6ead2", bark:"#6b4329", endgrain:"#d9b07a", crust:"#c98a4b"
};
const grad = new T.DataTexture(new Uint8Array([140,140,140,255, 200,200,200,255, 255,255,255,255]), 3, 1, T.RGBAFormat);
grad.minFilter = grad.magFilter = T.NearestFilter; grad.generateMipmaps = false; grad.needsUpdate = true;
const toon = (c, o = {}) => new T.MeshToonMaterial({color:c, gradientMap:grad, ...o});
const mats = {};
const M = c => mats[c] || (mats[c] = toon(c));
const INK = new T.MeshBasicMaterial({color:C.ink, side:T.BackSide});
const noPick = () => {};
/* ink outline: the same geometry, slightly bigger, drawn from the back */
function ol(m, w = 0.008){
  const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox();
  const s = new T.Vector3(); g.boundingBox.getSize(s);
  const c = new T.Vector3(); g.boundingBox.getCenter(c);
  const o = new T.Mesh(g, INK);
  const k = new T.Vector3(1 + 2 * w / Math.max(s.x, 1e-3), 1 + 2 * w / Math.max(s.y, 1e-3), 1 + 2 * w / Math.max(s.z, 1e-3));
  o.scale.copy(k); o.position.set(c.x * (1 - k.x), c.y * (1 - k.y), c.z * (1 - k.z));
  o.raycast = noPick; o.userData.outline = true; m.add(o); return m;
}
function add(geo, mat, x, y, z, parent = scene){ const m = new T.Mesh(geo, typeof mat === "string" ? M(mat) : mat); m.position.set(x, y, z); parent.add(m); return m; }
const box = (w, h, d, c, x, y, z, p, o = 0.008) => { const m = add(new T.BoxGeometry(w, h, d), c, x, y, z, p); if (o) ol(m, o); return m; };
const cyl = (rt, rb, h, c, x, y, z, p, seg = 24, o = 0.006) => { const m = add(new T.CylinderGeometry(rt, rb, h, seg), c, x, y, z, p); if (o) ol(m, o); return m; };
const lathe = (prof, c, x, y, z, p, o = 0.005, seg = 28) => { const m = add(new T.LatheGeometry(prof.map(([r, h]) => new T.Vector2(r, h)), seg), c, x, y, z, p); if (o) ol(m, o); return m; };
const ball = (r, c, x, y, z, p, o = 0.005) => { const m = add(new T.SphereGeometry(r, 18, 12), c, x, y, z, p); if (o) ol(m, o); return m; };

function canvasTex(w, h, draw){
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  draw(cv.getContext("2d"), w, h);
  const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4;
  return tx;
}
const glowTex = canvasTex(64, 64, (g, w, h) => {
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "rgba(255,220,150,1)"); r.addColorStop(.35, "rgba(255,170,80,.4)"); r.addColorStop(1, "rgba(255,140,60,0)");
  g.fillStyle = r; g.fillRect(0, 0, w, h);
});
const shadowTex = canvasTex(64, 64, (g, w, h) => {
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "rgba(58,36,24,.42)"); r.addColorStop(.7, "rgba(58,36,24,.25)"); r.addColorStop(1, "rgba(58,36,24,0)");
  g.fillStyle = r; g.fillRect(0, 0, w, h);
});
function softShadow(x, z, sx, sz, y = 0.008){
  const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({map:shadowTex, transparent:true, depthWrite:false}));
  m.rotation.x = -Math.PI / 2; m.scale.set(sx, sz, 1); m.position.set(x, y, z); scene.add(m); return m;
}
function glow(size, parent, color = 0xffffff){
  const s = new T.Sprite(new T.SpriteMaterial({map:glowTex, color, transparent:true, depthWrite:false, blending:T.AdditiveBlending}));
  s.scale.set(size, size, 1); parent.add(s); return s;
}
/* a flat flame tongue, base at the origin */
function flameGeo(w, h, lean = 0){
  const s = new T.Shape();
  s.moveTo(lean * w, h);
  s.bezierCurveTo(w * 0.3, h * 0.62, w, h * 0.42, w * 0.62, h * 0.1);
  s.quadraticCurveTo(0, -h * 0.07, -w * 0.62, h * 0.1);
  s.bezierCurveTo(-w, h * 0.42, -w * 0.3 + lean * w * 0.4, h * 0.62, lean * w, h);
  return new T.ShapeGeometry(s, 10);
}
const flat = c => new T.MeshBasicMaterial({color:c, side:T.DoubleSide});
/* arched shape: rectangle with a round top, sitting on y0 */
function arch(w, h, y0 = 0){
  const s = new T.Shape(), r = w / 2, hr = y0 + h - r;
  s.moveTo(-r, y0); s.lineTo(r, y0); s.lineTo(r, hr); s.absarc(0, hr, r, 0, Math.PI, false); s.lineTo(-r, y0);
  return s;
}
function archPicture(w, h, tex, x, y, z, parent){
  const geo = new T.ShapeGeometry(arch(w, h), 24);
  tex.repeat.set(1 / w, 1 / h); tex.offset.set(0.5, 0);
  return add(geo, new T.MeshBasicMaterial({map:tex}), x, y, z, parent);
}
function archFrame(w, h, t, depth, c, x, y, z, parent){
  const s = arch(w, h); s.holes.push(arch(w - 2 * t, h - 2 * t, t));
  const m = add(new T.ExtrudeGeometry(s, {depth, bevelEnabled:false, curveSegments:28}), c, x, y, z, parent);
  return ol(m, 0.008);
}

/* lights: warm evening light; toon materials turn it into three flat tones */
const hemi = new T.HemisphereLight("#fff3dc", "#6b4a35", 1.25); scene.add(hemi);
const sun = new T.DirectionalLight("#ffe9c9", 1.55); sun.position.set(-3, 5, 6); scene.add(sun);

/* ---------- room shell ---------- */
const wallTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = C.plaster; g.fillRect(0, 0, w, h);
  g.fillStyle = C.plasterDot;
  const quatre = (x, y, r) => { for (const [dx, dy] of [[0, -r], [r, 0], [0, r], [-r, 0]]) { g.beginPath(); g.arc(x + dx, y + dy, r * 0.72, 0, 7); g.fill(); } };
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) quatre(32 + x * 64 + (y % 2) * 32, 32 + y * 64, 5);
  g.fillStyle = "#e2cb9a"; g.fillRect(0, 0, w, 2);
});
wallTex.wrapS = wallTex.wrapT = T.RepeatWrapping; wallTex.repeat.set(10, 3.2);
add(new T.PlaneGeometry(12, 3.8), toon("#ffffff", {map:wallTex}), 0, 2.9, -0.55);
const wainsTex = canvasTex(256, 128, (g, w, h) => {
  g.fillStyle = C.walnut; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 128) {
    g.fillStyle = C.walnutDark; g.fillRect(x + 14, 14, 100, h - 28);
    g.fillStyle = C.walnutLight; g.fillRect(x + 20, 20, 88, h - 40);
    g.strokeStyle = C.ink; g.lineWidth = 2; g.strokeRect(x + 14, 14, 100, h - 28); g.strokeRect(x + 20, 20, 88, h - 40);
    g.fillStyle = C.ink; g.fillRect(x, 0, 2, h);
  }
});
wainsTex.wrapS = T.RepeatWrapping; wainsTex.repeat.set(12, 1);
add(new T.PlaneGeometry(12, 1.0), toon("#ffffff", {map:wainsTex}), 0, 0.5, -0.549);
box(12, 0.05, 0.06, C.walnutDark, 0, 1.0, -0.52, scene, 0.005);
box(12, 0.02, 0.03, C.gold, 0, 1.035, -0.52, scene, 0);
box(12, 0.12, 0.04, C.walnutDark, 0, 0.06, -0.53, scene, 0.005);
const floorTex = canvasTex(256, 256, (g, w, h) => {
  const rows = 8, rh = h / rows;
  for (let r = 0; r < rows; r++) {
    g.fillStyle = r % 2 ? C.floorA : C.floorB; g.fillRect(0, r * rh, w, rh);
    g.fillStyle = C.floorSeam; g.fillRect(0, r * rh, w, 3);
    const off = (r * 97) % w;
    for (const x of [off, (off + 140) % w]) { g.fillRect(x, r * rh, 3, rh); g.beginPath(); g.arc(x + 9, r * rh + 9, 2, 0, 7); g.arc(x + 9, r * rh + rh - 7, 2, 0, 7); g.fill(); }
  }
});
floorTex.wrapS = floorTex.wrapT = T.RepeatWrapping; floorTex.repeat.set(5, 2.5);
const floor = add(new T.PlaneGeometry(12, 6), toon("#ffffff", {map:floorTex}), 0, 0, 2.45); floor.rotation.x = -Math.PI / 2;

/* rug: an illuminated border of lapis and gold vines around a madder field with a central medallion */
const rugTex = canvasTex(1024, 576, (g, w, h) => {
  const F = 30; // fringe
  g.strokeStyle = C.cream; g.lineWidth = 3;
  for (let y = 22; y < h - 18; y += 9) { g.beginPath(); g.moveTo(4, y); g.lineTo(F + 2, y); g.moveTo(w - F - 2, y); g.lineTo(w - 4, y); g.stroke(); }
  const x0 = F, y0 = 12, W = w - 2 * F, H = h - 24;
  const rect = (i, c) => { g.fillStyle = c; g.fillRect(x0 + i, y0 + i, W - 2 * i, H - 2 * i); };
  rect(0, C.ink); rect(3, C.cream); rect(9, C.lapis);
  /* vine scroll in the border */
  const B = 9, BW = 62;
  const vine = (len, horiz, ox, oy) => {
    g.strokeStyle = C.gold; g.lineWidth = 4; g.beginPath();
    for (let s = 0; s <= len; s += 4) {
      const v = Math.sin(s / 38) * 15;
      const px = horiz ? ox + s : ox + v, py = horiz ? oy + v : oy + s;
      s ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.stroke();
    for (let s = 20; s < len - 10; s += 60) {
      const v = Math.sin(s / 38) * 15, px = horiz ? ox + s : ox + v, py = horiz ? oy + v : oy + s;
      g.fillStyle = C.sage; g.beginPath(); g.ellipse(px + (horiz ? 0 : 12), py + (horiz ? -12 : 0), 10, 5, horiz ? 0.5 : 2, 0, 7); g.fill();
      g.fillStyle = (s / 60 | 0) % 2 ? C.vermilion : C.cream; g.beginPath(); g.arc(px + (horiz ? 14 : -14), py + (horiz ? 14 : 14), 6.5, 0, 7); g.fill();
      g.fillStyle = C.gold; g.beginPath(); g.arc(px + (horiz ? 14 : -14), py + (horiz ? 14 : 14), 2.5, 0, 7); g.fill();
    }
  };
  vine(W - 2 * B - 40, true, x0 + B + 20, y0 + B + BW / 2);
  vine(W - 2 * B - 40, true, x0 + B + 20, y0 + H - B - BW / 2);
  vine(H - 2 * B - 2 * BW, false, x0 + B + BW / 2, y0 + B + BW);
  vine(H - 2 * B - 2 * BW, false, x0 + W - B - BW / 2, y0 + B + BW);
  const fi = B + BW;
  rect(fi, C.gold); rect(fi + 4, C.ink); rect(fi + 6, C.madder);
  /* field: small lozenges */
  const fx = x0 + fi + 6, fy = y0 + fi + 6, fw = W - 2 * (fi + 6), fh = H - 2 * (fi + 6);
  g.save(); g.beginPath(); g.rect(fx, fy, fw, fh); g.clip();
  for (let y = fy + 24, r = 0; y < fy + fh; y += 40, r++) for (let x = fx + 24 + (r % 2) * 30; x < fx + fw; x += 60) {
    g.fillStyle = "#b4513b"; g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 7, y); g.lineTo(x, y + 9); g.lineTo(x - 7, y); g.fill();
    g.fillStyle = C.ochre; g.beginPath(); g.arc(x, y, 2.4, 0, 7); g.fill();
  }
  /* corner spandrels */
  for (const [cx, cy, a] of [[fx, fy, 0], [fx + fw, fy, Math.PI / 2], [fx + fw, fy + fh, Math.PI], [fx, fy + fh, -Math.PI / 2]]) {
    g.fillStyle = C.ink; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 82, a, a + Math.PI / 2); g.fill();
    g.fillStyle = C.ochre; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 78, a, a + Math.PI / 2); g.fill();
    g.fillStyle = C.lapis; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 58, a, a + Math.PI / 2); g.fill();
  }
  g.restore();
  /* medallion */
  const mx = w / 2, my = h / 2;
  const lozenge = (rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(mx, my - ry); g.quadraticCurveTo(mx + rx * 0.55, my - ry * 0.55, mx + rx, my); g.quadraticCurveTo(mx + rx * 0.55, my + ry * 0.55, mx, my + ry); g.quadraticCurveTo(mx - rx * 0.55, my + ry * 0.55, mx - rx, my); g.quadraticCurveTo(mx - rx * 0.55, my - ry * 0.55, mx, my - ry); g.fill(); };
  lozenge(232, 150, C.ink); lozenge(226, 145, C.ochre); lozenge(206, 128, C.lapis); lozenge(196, 120, C.cream);
  g.fillStyle = C.madder;
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; g.beginPath(); g.arc(mx + Math.cos(a) * 40, my + Math.sin(a) * 40, 36, 0, 7); g.fill(); }
  g.fillStyle = C.gold; g.beginPath(); g.arc(mx, my, 30, 0, 7); g.fill();
  g.fillStyle = C.vermilion;
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.arc(mx + Math.cos(a) * 17, my + Math.sin(a) * 17, 7, 0, 7); g.fill(); }
  g.fillStyle = C.cream; g.beginPath(); g.arc(mx, my, 8, 0, 7); g.fill();
  g.fillStyle = C.sage;
  for (const s of [-1, 1]) for (const k of [0, 1]) { g.beginPath(); g.ellipse(mx + s * (95 + k * 40), my, 16, 7, 0, 0, 7); g.fill(); }
});
const rug = add(new T.PlaneGeometry(2.9, 1.63), new T.MeshToonMaterial({map:rugTex, gradientMap:grad, transparent:true}), 0.7, 0.006, 1.1); rug.rotation.x = -Math.PI / 2;

/* ---------- window between the bookcase and the fireplace ---------- */
const nightTex = canvasTex(256, 384, (g, w, h) => {
  const bands = ["#1f2d55", "#25365f", "#2c406a", "#364d76"];
  bands.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * h * 0.17, w, h * 0.17 + 1); });
  g.fillStyle = "#3e5680"; g.fillRect(0, h * 0.68, w, h);
  g.fillStyle = C.goldLight;
  for (const [x, y] of [[40, 60], [190, 40], [120, 110], [220, 150], [60, 170], [150, 210]]) { g.fillRect(x - 1, y - 5, 2, 10); g.fillRect(x - 5, y - 1, 10, 2); }
  g.fillStyle = "#f6e6b6"; g.beginPath(); g.arc(178, 92, 26, 0, 7); g.fill();
  g.fillStyle = "#25365f"; g.beginPath(); g.arc(190, 84, 22, 0, 7); g.fill();
  g.fillStyle = "#1a2647"; g.beginPath(); g.moveTo(0, h * 0.72); g.quadraticCurveTo(w * 0.3, h * 0.6, w * 0.6, h * 0.7); g.quadraticCurveTo(w * 0.8, h * 0.64, w, h * 0.69); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  g.fillStyle = "#142039"; g.beginPath(); g.moveTo(0, h * 0.84); g.quadraticCurveTo(w * 0.5, h * 0.74, w, h * 0.86); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  g.fillStyle = "#f2c35c"; g.fillRect(72, h * 0.69, 6, 6);
  /* leaded diamond panes */
  g.strokeStyle = "#1a120d"; g.lineWidth = 3;
  for (let k = -h; k < w + h; k += 42) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + h * 0.7, h); g.stroke(); g.beginPath(); g.moveTo(k, 0); g.lineTo(k - h * 0.7, h); g.stroke(); }
});
const WIN = {x:0.17, y:1.42, w:0.86, h:1.22};
archPicture(WIN.w - 0.1, WIN.h - 0.1, nightTex, WIN.x, WIN.y + 0.05, -0.53);
archFrame(WIN.w, WIN.h, 0.06, 0.06, C.walnut, WIN.x, WIN.y, -0.545);
box(0.025, WIN.h - 0.1, 0.03, C.walnutDark, WIN.x, WIN.y + WIN.h / 2, -0.5, scene, 0.004);
box(WIN.w - 0.1, 0.025, 0.03, C.walnutDark, WIN.x, WIN.y + 0.5, -0.5, scene, 0.004);
box(WIN.w + 0.16, 0.05, 0.16, C.walnutLight, WIN.x, WIN.y - 0.02, -0.47);
box(WIN.w + 0.04, 0.05, 0.05, C.walnutDark, WIN.x, WIN.y - 0.07, -0.51, scene, 0.004);
/* basil on the sill */
function herbPot(p, x, y, z, s = 1){
  const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(s); p.add(g);
  lathe([[0, 0], [0.05, 0], [0.06, 0.08], [0.068, 0.08], [0.068, 0.095], [0, 0.095]], C.copper === "" ? "" : "#c4623f", 0, 0, 0, g);
  const leaf = toon(C.sage, {flatShading:true}), leaf2 = toon(C.sageDark, {flatShading:true});
  [[0, .15, 0, .06, leaf], [-.045, .12, .02, .05, leaf2], [.045, .13, -.01, .05, leaf], [.01, .19, .01, .04, leaf2], [-.02, .17, -.03, .04, leaf]]
    .forEach(([dx, dy, dz, r, mt]) => ol(add(new T.IcosahedronGeometry(r, 0), mt, dx, dy, dz, g), 0.004));
  return g;
}
herbPot(scene, WIN.x - 0.22, WIN.y + 0.005, -0.45, 0.9);
herbPot(scene, WIN.x + 0.24, WIN.y + 0.005, -0.45, 0.75);

/* ---------- bookcase ---------- */
const shelf = new T.Group(); shelf.position.set(-2.0, 0, -0.33); scene.add(shelf);
const SW = 2.4, SH = 2.75, SD = 0.42, ROWS = 5;
const damask = canvasTex(128, 128, (g, w, h) => {
  g.fillStyle = C.backPanel; g.fillRect(0, 0, w, h);
  g.fillStyle = "#573724";
  for (const [x, y] of [[32, 32], [96, 96]]) { g.beginPath(); g.moveTo(x, y - 18); g.quadraticCurveTo(x + 14, y, x, y + 18); g.quadraticCurveTo(x - 14, y, x, y - 18); g.fill(); g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
});
damask.wrapS = damask.wrapT = T.RepeatWrapping; damask.repeat.set(5, 6);
add(new T.BoxGeometry(SW, SH, 0.04), toon("#ffffff", {map:damask}), 0, SH / 2, -SD / 2 + 0.02, shelf);
box(0.09, SH, SD, C.walnut, -SW / 2 + 0.045, SH / 2, 0, shelf);
box(0.09, SH, SD, C.walnut, SW / 2 - 0.045, SH / 2, 0, shelf);
box(0.07, SH - 0.2, SD - 0.02, C.walnut, 0, SH / 2, 0, shelf);
/* fluted pilasters with gilt capitals */
for (const x of [-SW / 2 + 0.05, 0, SW / 2 - 0.05]) {
  const pw = x === 0 ? 0.09 : 0.12;
  box(pw, SH - 0.38, 0.03, C.walnutLight, x, SH / 2 + 0.03, SD / 2 + 0.012, shelf, 0.005);
  for (const fx of [-pw / 4, 0, pw / 4]) box(0.008, SH - 0.5, 0.004, C.walnutDark, x + fx, SH / 2 + 0.03, SD / 2 + 0.029, shelf, 0);
  box(pw + 0.04, 0.05, 0.06, C.walnutDark, x, SH - 0.15, SD / 2 + 0.02, shelf, 0.005);
  box(pw + 0.03, 0.018, 0.065, C.gold, x, SH - 0.115, SD / 2 + 0.02, shelf, 0.004);
  box(pw + 0.04, 0.12, 0.06, C.walnutDark, x, 0.22, SD / 2 + 0.02, shelf, 0.005);
}
/* cornice, dentils, pediment */
box(SW + 0.1, 0.07, SD + 0.06, C.walnutDark, 0, SH + 0.035, 0.01, shelf);
box(SW + 0.16, 0.025, SD + 0.09, C.gold, 0, SH + 0.082, 0.02, shelf, 0.004);
box(SW + 0.24, 0.06, SD + 0.12, C.walnut, 0, SH + 0.125, 0.025, shelf);
for (let x = -SW / 2 + 0.04; x <= SW / 2 - 0.03; x += 0.075) box(0.035, 0.035, 0.02, C.walnutLight, x, SH - 0.018, SD / 2 + 0.035, shelf, 0.003);
{
  const s = new T.Shape(); s.moveTo(-0.7, 0); s.quadraticCurveTo(0, 0.42, 0.7, 0); s.lineTo(-0.7, 0);
  ol(add(new T.ExtrudeGeometry(s, {depth:0.05, bevelEnabled:false, curveSegments:24}), C.walnut, 0, SH + 0.155, -0.02, shelf), 0.008);
  const ros = new T.Group(); ros.position.set(0, SH + 0.235, 0.04); shelf.add(ros);
  const disc = cyl(0.05, 0.05, 0.02, C.gold, 0, 0, 0, ros, 24, 0.004); disc.rotation.x = Math.PI / 2;
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ball(0.016, C.goldLight, Math.cos(a) * 0.065, Math.sin(a) * 0.045, 0, ros, 0.003); }
  ball(0.022, C.vermilion, 0, 0, 0.012, ros, 0.003);
}
/* plinth on bun feet */
box(SW + 0.06, 0.16, SD + 0.04, C.walnutDark, 0, 0.1, 0.005, shelf);
box(SW + 0.08, 0.02, SD + 0.05, C.gold, 0, 0.17, 0.006, shelf, 0.004);
for (const x of [-SW / 2 + 0.07, SW / 2 - 0.07]) for (const z of [-SD / 2 + 0.06, SD / 2 - 0.04]) { const f = ball(0.05, C.walnutDark, x, 0.035, z, shelf); f.scale.y = 0.7; }
const rowH = (SH - 0.2 - 0.04) / ROWS;
const cells = [];
for (let r = 0; r < ROWS; r++) {
  const y = 0.2 + r * rowH;
  if (r > 0) {
    box(SW - 0.12, 0.04, SD - 0.03, C.walnutLight, 0, y - 0.02, 0, shelf, 0.005);
    box(SW - 0.12, 0.008, 0.006, C.gold, 0, y - 0.012, SD / 2 - 0.012, shelf, 0);
  }
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? -SW / 2 + 0.11 : 0.045, x1 = side < 0 ? -0.045 : SW / 2 - 0.11;
    cells.push({x0, x1, y, h:rowH - 0.05, row:ROWS - 1 - r, books:[], props:[]});
  }
}
cells.sort((a, b) => a.row - b.row || a.x0 - b.x0);
softShadow(-2.0, 0.08, 3.0, 0.55);

/* ---------- books ---------- */
const hasCJK = s => /[぀-ヿ㐀-鿿]/.test(s);
const lum = hex => { const c = new T.Color(hex); return 0.3 * c.r + 0.59 * c.g + 0.11 * c.b; };
const SERIF = '700 {s}px "Cormorant Garamond", "Noto Serif SC", "Songti SC", STSong, "SimSun", Georgia, serif';
const spineCache = new Map();
/* spine type has one fixed size, large enough to read from across the room; a book is as thick as its title needs */
const CJK_SIZE = 0.05, LATIN_SIZE = 0.04, BAND_IN = 0.034;
/* Latin titles on spines use the sturdier Noto Serif letters: Cormorant is too fine at this size */
const SPINE_LATIN = '700 {s}px "Noto Serif SC", "Noto Serif", Georgia, "Times New Roman", serif';
const titleRoom = h => h - 2 * (BAND_IN + 0.012) - 0.02; // height left for the title between the bands
const spineCols = (title, h) => {
  const room = titleRoom(h);
  if (hasCJK(title)) return Math.ceil([...title.replace(/[，,：:·]/g, "")].length / Math.max(1, Math.floor(room / (CJK_SIZE * 1.04))));
  return Math.ceil(title.length * 0.6 * LATIN_SIZE * 1.15 / room);
};
const bookDims = b => {
  const h = 0.44 * Math.max(0.93, Math.min(1, b.height || 0.9)); // close in height, so every spine has room for long words
  const titles = typeof b.title === "string" ? [b.title] : Object.values(b.title || {});
  const need = Math.max(0, ...titles.map(t => { const n = spineCols(t, h); return n * (hasCJK(t) ? CJK_SIZE * 1.06 : LATIN_SIZE * 1.1) + 0.034; }));
  const w = Math.min(0.26, Math.max(0.11, Math.min(0.15, (b.thick || 44) / 360), need));
  return {w, h, d:0.27};
};
const bandYs = h => [h / 2 - 0.016, h / 2 - BAND_IN, -(h / 2 - BAND_IN), -(h / 2 - 0.016)];
/* spine lettering is drawn at a fixed world size: the canvas matches each spine's real proportions,
   so every title uses the same type size and nothing is stretched */
const PPU = 1100;
function spineTexture(b){
  const title = pick(b.title), key = b.id + "|" + title;
  if (spineCache.has(key)) return spineCache.get(key);
  const {w, h} = bookDims(b);
  const W = Math.round(w * PPU), H = Math.round(h * PPU), px = v => v * PPU;
  const toY = y => (h / 2 - y) * PPU;
  const light = lum(b.color || C.madder) > 0.5;
  const gilt = light ? "#5a3420" : C.goldLight;
  const inkCol = light ? "#1c0e06" : "#fff4d8"; // the title itself: as much contrast as the cover allows
  const tx = canvasTex(W, H, (g) => {
    g.fillStyle = b.color || C.madder; g.fillRect(0, 0, W, H);
    g.fillStyle = gilt;
    for (const y of bandYs(h)) { const py = toY(y); g.fillRect(0, py - px(0.008), W, 2.5); g.fillRect(0, py + px(0.007), W, 2.5); }
    /* title label between the bands: a calm darker panel so the letters stand out */
    const top = toY(h / 2 - BAND_IN) + px(0.012), bot = toY(-(h / 2 - BAND_IN)) - px(0.012);
    const m = Math.max(4, Math.round(W * 0.04));
    g.fillStyle = light ? "rgba(255,250,235,.38)" : "rgba(12,6,3,.46)"; g.fillRect(m, top, W - 2 * m, bot - top);
    g.fillStyle = inkCol; g.textAlign = "center"; g.textBaseline = "middle";
    const innerW = W - 2 * m - 8, innerTop = top + px(0.01), avail = bot - top - px(0.02);
    if (hasCJK(title)) {
      const S = px(CJK_SIZE), step = S * 1.04;
      g.font = SERIF.replace("{s}", Math.round(S));
      let chars = [...title.replace(/[，,：:·]/g, "")];
      const rows = Math.max(1, Math.floor(avail / step));
      const cols = Math.max(1, Math.min(Math.ceil(chars.length / rows), Math.floor(innerW / (S * 1.06))));
      if (chars.length > rows * cols) chars = [...chars.slice(0, rows * cols - 1), "…"];
      const per = Math.ceil(chars.length / cols);
      const y0 = innerTop + (avail - per * step) / 2 + step / 2;
      /* columns read right to left */
      chars.forEach((ch, i) => {
        const col = Math.floor(i / per), row = i % per;
        const cx = W / 2 + ((cols - 1) / 2 - col) * S * 1.06;
        g.fillText(ch, cx, y0 + row * step);
      });
    } else {
      const S = px(LATIN_SIZE), lh = S * 1.1;
      g.font = SPINE_LATIN.replace("{s}", Math.round(S));
      const maxLines = Math.max(1, Math.floor(innerW / lh));
      const words = title.split(/\s+/), lines = [];
      let line = "";
      for (const wd of words) {
        const t2 = line ? line + " " + wd : wd;
        if (g.measureText(t2).width <= avail || !line) line = t2; else { lines.push(line); line = wd; }
      }
      if (line) lines.push(line);
      if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] += "…"; }
      for (let i = 0; i < lines.length; i++) while (g.measureText(lines[i]).width > avail && lines[i].length > 2) lines[i] = lines[i].slice(0, -2) + "…";
      g.save(); g.translate(W / 2, innerTop + avail / 2); g.rotate(Math.PI / 2);
      lines.forEach((l, i) => g.fillText(l, 0, 2 + (i - (lines.length - 1) / 2) * lh));
      g.restore();
    }
  });
  spineCache.set(key, tx); return tx;
}
const pageMat = toon(C.vellum);
const bookGroups = [];
/* front cover: the title set large inside a gilt frame, in the cover's own proportions */
const coverCache = new Map();
function coverTexture(b, wu, hu){
  const key = b.id + "|" + lang + "|" + wu.toFixed(3) + "x" + hu.toFixed(3);
  if (coverCache.has(key)) return coverCache.get(key);
  const H = 900, W = Math.round(H * wu / hu);
  const light = lum(b.color || C.madder) > 0.5;
  const gilt = light ? "#5a3420" : C.goldLight, inkCol = light ? "#1c0e06" : "#fff4d8";
  const tx = canvasTex(W, H, g => {
    g.fillStyle = b.color || C.madder; g.fillRect(0, 0, W, H);
    g.strokeStyle = gilt; g.lineWidth = 5; g.strokeRect(34, 34, W - 68, H - 68);
    g.lineWidth = 2; g.strokeRect(48, 48, W - 96, H - 96);
    g.textAlign = "center"; g.textBaseline = "middle";
    const title = pick(b.title), maxW = W - 150;
    let size = hasCJK(title) ? 96 : 78, lines;
    for (;; size -= 6) { g.font = SERIF.replace("{s}", size); lines = wrapLines(g, title, maxW); if (size <= 42 || (lines.length * size * 1.25 <= H * 0.42 && lines.every(l => g.measureText(l).width <= maxW))) break; }
    const lh = size * 1.25, cy = H * 0.36;
    g.fillStyle = inkCol; lines.forEach((l, i) => g.fillText(l, W / 2, cy + (i - (lines.length - 1) / 2) * lh));
    let y = cy + lines.length * lh / 2 + 34;
    const orig = b.original && b.original !== title ? b.original : "";
    if (orig) { g.font = "italic " + BODY.replace("{s}", 34); g.fillStyle = gilt; wrapLines(g, orig, maxW).slice(0, 2).forEach(l => { g.fillText(l, W / 2, y); y += 42; }); }
    g.fillStyle = gilt; g.fillRect(W / 2 - 60, y + 14, 120, 3);
    g.beginPath(); g.moveTo(W / 2, y + 3); g.lineTo(W / 2 + 13, y + 15); g.lineTo(W / 2, y + 28); g.lineTo(W / 2 - 13, y + 15); g.fill();
    g.fillStyle = inkCol; g.font = BODY.replace("{s}", 44); g.fillText(pick(b.author), W / 2, H - 130);
  });
  coverCache.set(key, tx); return tx;
}
function makeBook(b){
  const {w, h, d} = bookDims(b);
  const g = new T.Group();
  const col = new T.Color(b.color || C.madder);
  const board = toon(col, {emissive:col.clone(), emissiveIntensity:0});
  const band = toon(col.clone().multiplyScalar(0.75), {emissive:col.clone(), emissiveIntensity:0});
  const spineMat = toon("#ffffff", {map:spineTexture(b), emissive:new T.Color("#ffffff"), emissiveIntensity:0});
  spineMat.emissiveMap = spineMat.map;
  const bt = 0.007;
  ol(add(new T.BoxGeometry(w - 2 * bt, h - 0.016, d - 0.02), pageMat, 0, 0, -0.01, g), 0.004);
  for (const s of [-1, 1]) ol(add(new T.BoxGeometry(bt, h, d), board, s * (w / 2 - bt / 2), 0, 0, g), 0.004);
  const spGeo = new T.CylinderGeometry(w / 2, w / 2, h, 18, 1, false, -Math.PI / 2, Math.PI);
  /* map the label straight across the rounded spine, so letters near its edges are not squeezed */
  { const p = spGeo.attributes.position, uv = spGeo.attributes.uv; for (let i = 0; i < p.count; i++) if (Math.abs(p.getY(i)) <= h / 2 + 1e-6 && uv.getX(i) >= 0 && uv.getX(i) <= 1) uv.setX(i, 0.5 + p.getX(i) / w); uv.needsUpdate = true; }
  const sp = add(spGeo, spineMat, 0, 0, d / 2 - 0.004, g);
  sp.scale.z = 0.42; ol(sp, 0.005);
  for (const y of bandYs(h)) { const r = add(new T.CylinderGeometry(w / 2 + 0.003, w / 2 + 0.003, 0.012, 18, 1, false, -Math.PI / 2, Math.PI), band, 0, y, d / 2 - 0.004, g); r.scale.z = 0.5; ol(r, 0.003); }
  /* books still to read carry a paper slip */
  if (b.status === "toread") { const slip = add(new T.BoxGeometry(Math.min(0.03, w - 0.02), 0.07, 0.003), C.cream, 0, h / 2 - 0.01, 0.06, g); ol(slip, 0.003); }
  /* the front cover faces the neighbouring book on the shelf; its title is drawn when the book is first taken out */
  const cover = add(new T.PlaneGeometry(d - 0.004, h - 0.004), new T.MeshBasicMaterial({color:col}), w / 2 + 0.0008, 0, 0, g);
  cover.rotation.y = Math.PI / 2; cover.raycast = noPick;
  g.userData = {book:b, w, h, d, target:new T.Vector3(), lift:0, press:0, mats:[board, band], spineMat, cover};
  shelf.add(g); bookGroups.push(g);
  return g;
}
BOOKS.forEach(makeBook);
const groupOf = b => bookGroups.find(g => g.userData.book === b);
relabel = () => { for (const g of bookGroups) { const m = g.userData.spineMat; m.map = m.emissiveMap = spineTexture(g.userData.book); m.needsUpdate = true; } };

/* ---------- shelf props (cosy, a little food) ---------- */
function prop(w, build){ const g = new T.Group(); build(g); g.userData.w = w; g.userData.target = new T.Vector3(); shelf.add(g); return g; }
const plant = () => prop(0.2, g => herbPot(g, 0, 0, 0, 1.2));
const jars = () => prop(0.24, g => {
  [[-0.06, "#d9822b", 0.13], [0.06, "#7a2f4a", 0.1]].forEach(([x, c, hh]) => {
    lathe([[0, 0], [0.045, 0], [0.05, 0.02], [0.05, hh - 0.02], [0.038, hh], [0, hh]], "#e9efe2", x, 0, 0, g, 0.004);
    cyl(0.042, 0.042, hh - 0.03, c, x, (hh - 0.03) / 2 + 0.006, 0, g, 16, 0);
    cyl(0.052, 0.05, 0.022, C.vermilion, x, hh + 0.004, 0, g, 16, 0.003);
    cyl(0.04, 0.04, 0.008, C.cream, x, hh + 0.018, 0, g, 16, 0.002);
  });
});
const hourglass = () => prop(0.14, g => {
  for (const y of [0.006, 0.174]) cyl(0.05, 0.05, 0.012, C.walnutDark, 0, y, 0, g, 20, 0.003);
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3; cyl(0.004, 0.004, 0.16, C.walnut, Math.cos(a) * 0.04, 0.09, Math.sin(a) * 0.04, g, 6, 0.002); }
  lathe([[0.002, 0.012], [0.03, 0.02], [0.032, 0.05], [0.006, 0.09], [0.032, 0.13], [0.03, 0.16], [0.002, 0.168]], "#dfe9e4", 0, 0, 0, g, 0.003);
  lathe([[0, 0.014], [0.026, 0.02], [0.012, 0.045], [0, 0.05]], C.ochre, 0, 0, 0, g, 0);
});
const globe = () => prop(0.18, g => {
  lathe([[0, 0], [0.055, 0], [0.05, 0.015], [0.015, 0.03], [0.01, 0.08], [0, 0.08]], C.brass, 0, 0, 0, g, 0.004);
  const gl = ball(0.07, C.lapis, 0, 0.16, 0, g); gl.rotation.z = 0.4;
  [[0.04, 0.18, 0.045, 0.032], [-0.03, 0.14, 0.055, 0.026], [0.0, 0.2, -0.05, 0.03]].forEach(([x, y, z, r]) => add(new T.IcosahedronGeometry(r, 0), toon(C.ochre, {flatShading:true}), x, y, z, g));
  const ring = add(new T.TorusGeometry(0.085, 0.005, 6, 32, Math.PI * 1.3), C.brass, 0, 0.16, 0, g); ring.rotation.z = -0.25;
});
const appleBowl = () => prop(0.24, g => {
  lathe([[0, 0], [0.05, 0], [0.09, 0.03], [0.1, 0.055], [0.094, 0.056], [0.084, 0.034], [0, 0.03]], C.walnutLight, 0, 0, 0, g, 0.004);
  [[-0.035, 0.07, 0.01, "#b8432f"], [0.035, 0.068, -0.01, "#9cad4a"], [0, 0.1, 0.005, "#c8573c"]].forEach(([x, y, z, c]) => {
    const a = ball(0.036, c, x, y, z, g, 0.004); a.scale.y = 0.88;
    cyl(0.003, 0.003, 0.02, C.bark, x, y + 0.035, z, g, 5, 0);
  });
});
function flatBook(g, w, d, t, c, x, y, rot){
  const b = new T.Group(); b.position.set(x, y, 0); b.rotation.y = rot; g.add(b);
  ol(add(new T.BoxGeometry(w, t, d), c, 0, t / 2, 0, b), 0.004);
  add(new T.BoxGeometry(w - 0.01, t - 0.008, d - 0.006), pageMat, 0.006, t / 2, 0, b);
}
const flatStack = () => prop(0.24, g => {
  flatBook(g, 0.22, 0.2, 0.034, C.lapis, 0, 0, 0.05);
  flatBook(g, 0.2, 0.19, 0.03, C.ochre, 0.004, 0.034, -0.08);
  flatBook(g, 0.19, 0.17, 0.028, C.verdigris, -0.004, 0.064, 0.12);
  const c = cyl(0.03, 0.026, 0.05, C.cream, 0.02, 0.092 + 0.025, 0, g, 16, 0.003);
  cyl(0.026, 0.026, 0.004, "#7a4a2c", 0.02, 0.14, 0, g, 16, 0);
  const handle = add(new T.TorusGeometry(0.014, 0.004, 6, 12), C.cream, 0.053, 0.118, 0, g); handle.rotation.y = Math.PI / 2; void c;
});
const PROPS = [plant, flatStack, jars, globe, appleBowl, hourglass, plant, jars, flatStack, appleBowl];
/* shelf ornaments can be dragged like books; each keeps a stable id for the saved arrangement */
const propGroups = cells.map((cell, ci) => { const p = PROPS[ci % PROPS.length](); p.userData.prop = "p" + ci; return p; });
const items = [...bookGroups, ...propGroups];
const itemId = g => g.userData.book ? g.userData.book.id : g.userData.prop;

/* arrangement: every cell holds a row of items (books and ornaments), saved in this browser only */
const GAP = 0.006, PAD = 0.03;
const ORDER = [2, 5, 0, 7, 9, 3, 6, 1, 8, 4];
const used = (cell, skip) => cell.items.reduce((s, g) => g === skip ? s : s + g.userData.w + GAP, 0);
const fits = (cell, g) => used(cell, g) + g.userData.w + PAD * 2 <= cell.x1 - cell.x0;
function defaultLayout(){
  cells.forEach(c => c.items = []);
  const perCell = Math.max(1, Math.ceil(bookGroups.length / 7));
  cells.forEach((c, ci) => c.items.push(propGroups[ci]));
  /* books keep their order and fill the cells in turn, as many as each one really has room for */
  let bi = 0;
  for (const ci of ORDER) for (let k = 0; k < perCell && bi < bookGroups.length && fits(cells[ci], bookGroups[bi]); k++) cells[ci].items.splice(cells[ci].items.length - 1, 0, bookGroups[bi++]);
  for (; bi < bookGroups.length; bi++) { const c = ORDER.map(i => cells[i]).find(c => fits(c, bookGroups[bi])) || cells[0]; c.items.splice(c.items.length - 1, 0, bookGroups[bi]); }
}
function loadLayout(){
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(SHELF_KEY) || "null"); } catch {}
  if (!Array.isArray(saved) || saved.length !== cells.length) { defaultLayout(); return false; }
  cells.forEach(c => c.items = []);
  const placed = new Set();
  saved.forEach((ids, ci) => (Array.isArray(ids) ? ids : []).forEach(id => {
    const g = items.find(x => itemId(x) === id);
    if (g && !placed.has(g) && fits(cells[ci], g)) { cells[ci].items.push(g); placed.add(g); }
  }));
  for (const g of items) if (!placed.has(g)) { const c = ORDER.map(i => cells[i]).find(c => fits(c, g)) || cells.find(c => fits(c, g)) || cells[0]; c.items.push(g); }
  return true;
}
function saveLayout(){
  try { localStorage.setItem(SHELF_KEY, JSON.stringify(cells.map(c => c.items.map(itemId)))); } catch {}
  $("reset").hidden = false;
}
/* items line up from the left; a cell holding only ornaments keeps them centred */
function layoutCell(cell, gapAt = -1, gapW = 0, list = cell.items){
  const onlyProps = gapAt < 0 && list.every(g => !g.userData.book);
  const total = list.reduce((s, g) => s + g.userData.w + GAP, 0) - GAP;
  let x = onlyProps ? (cell.x0 + cell.x1) / 2 - total / 2 : cell.x0 + PAD;
  let gapX = null;
  list.forEach((g, i) => {
    if (i === gapAt) { gapX = x + gapW / 2; x += gapW + GAP; }
    const u = g.userData;
    if (u.book) u.target.set(x + u.w / 2, cell.y + u.h / 2, -0.03);
    else u.target.set(x + u.w / 2, cell.y, -0.02);
    x += u.w + GAP;
  });
  if (gapAt >= list.length) gapX = x + gapW / 2;
  return gapX;
}
const layoutAll = () => cells.forEach(c => layoutCell(c));
$("reset").hidden = !loadLayout();
layoutAll();
for (const g of items) g.position.copy(g.userData.target);
$("reset").addEventListener("click", () => {
  try { localStorage.removeItem(SHELF_KEY); } catch {}
  defaultLayout(); layoutAll(); $("reset").hidden = true;
});

/* ---------- fireplace ---------- */
const fp = new T.Group(); fp.position.set(2.05, 0, -0.3); scene.add(fp);
const brickTex = canvasTex(128, 128, (g, w, h) => {
  g.fillStyle = "#4a2a20"; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 8; r++) for (let c = -1; c < 4; c++) { g.fillStyle = (r + c) % 3 ? C.brick : "#6a3626"; g.fillRect(c * 40 + (r % 2) * 20 + 2, r * 16 + 2, 36, 12); }
});
box(1.85, 1.5, 0.3, C.stone, 0, 0.75, -0.12, fp);
box(1.6, 2.7, 0.24, "#e3d1ad", 0, 2.85, -0.14, fp);
for (const s of [-1, 1]) {
  box(0.3, 0.9, 0.46, C.stone, s * 0.66, 0.53, 0.05, fp);
  box(0.36, 0.1, 0.5, C.stoneDark, s * 0.66, 0.13, 0.05, fp, 0.006);
  /* scroll corbel under the mantel */
  const sc = new T.Shape(); sc.moveTo(0, 0); sc.lineTo(0.16, 0); sc.quadraticCurveTo(0.16, -0.18, 0.04, -0.24); sc.quadraticCurveTo(0.01, -0.12, 0, -0.1); sc.lineTo(0, 0);
  const cm = ol(add(new T.ExtrudeGeometry(sc, {depth:0.26, bevelEnabled:false, curveSegments:12}), C.stoneDark, s * 0.66 - (s > 0 ? -0.08 : 0.08) * 1, 1.18, 0.3, fp), 0.006);
  cm.rotation.y = Math.PI / 2 * (s > 0 ? 1 : 1); cm.position.x = s * 0.66 - 0.13; cm.scale.x = 1;
}
box(1.04, 0.24, 0.46, C.stone, 0, 1.06, 0.05, fp);
/* egg-and-dart on the frieze */
for (let i = -6; i <= 6; i++) { const e = ball(0.026, i % 2 ? C.stoneDark : "#f1e4c8", i * 0.075, 1.06, 0.285, fp, 0.004); e.scale.set(0.8, 1.15, 0.6); }
box(1.02, 0.82, 0.04, "#ffffff", 0, 0.47, -0.18, fp, 0).material = toon("#ffffff", {map:brickTex});
box(0.02, 0.8, 0.46, C.soot, -0.5, 0.48, 0.03, fp, 0); box(0.02, 0.8, 0.46, C.soot, 0.5, 0.48, 0.03, fp, 0);
box(1.0, 0.04, 0.46, C.soot, 0, 0.92, 0.03, fp, 0);
box(2.24, 0.09, 0.64, C.stone, 0, 1.265, 0.08, fp);
box(2.12, 0.05, 0.58, C.stoneDark, 0, 1.2, 0.07, fp, 0.006);
box(2.16, 0.08, 0.84, C.stoneDark, 0, 0.04, 0.2, fp);
box(1.9, 0.03, 0.7, C.stone, 0, 0.095, 0.16, fp, 0.005);
softShadow(2.05, 0.68, 2.5, 0.45, 0.1);
/* andirons and logs */
for (const s of [-1, 1]) {
  cyl(0.012, 0.012, 0.22, C.iron, s * 0.3, 0.2, 0.2, fp, 8, 0.003);
  ball(0.024, C.brass, s * 0.3, 0.33, 0.2, fp, 0.003);
  box(0.03, 0.02, 0.34, C.iron, s * 0.3, 0.12, 0.06, fp, 0.003);
}
const logMats = [M(C.bark), M(C.endgrain), M(C.endgrain)];
const logAt = (p, x, y, z, ry, len = 0.62, r = 0.055) => { const l = ol(add(new T.CylinderGeometry(r, r * 1.08, len, 10), logMats, x, y, z, p), 0.005); l.rotation.z = Math.PI / 2; l.rotation.y = ry; return l; };
logAt(fp, -0.12, 0.17, 0.08, 0.25); logAt(fp, 0.13, 0.17, 0.05, -0.22); logAt(fp, 0, 0.26, 0.05, 0.05);
/* flat layered flames */
const fire = new T.Group(); fire.position.set(0, 0.2, 0.1); fp.add(fire);
const flames = [];
[
  ["#9c3a26", [[-0.2, .11, .38, -.2], [0.02, .15, .6, .1], [0.22, .11, .42, .25]]],
  ["#e0682e", [[-0.14, .09, .34, -.1], [0.06, .12, .5, .15], [0.18, .08, .3, .2]]],
  ["#f2a33a", [[-0.08, .07, .28, 0], [0.06, .085, .36, .12]]],
  ["#fbe0a0", [[0, .06, .22, .05]]]
].forEach(([c, list], li) => list.forEach(([x, w, h, lean], k) => {
  const f = add(flameGeo(w, h, lean), flat(c), x, 0, li * 0.02, fire);
  f.userData = {x, seed:li * 2.3 + k * 1.7, lean}; flames.push(f);
}));
for (let i = 0; i < 9; i++) add(new T.BoxGeometry(0.03, 0.02, 0.02), flat(i % 2 ? "#ff8a3d" : "#ffc35c"), -0.24 + i * 0.06, 0.11 + (i % 3) * 0.008, 0.2, fp).rotation.y = i;
const fireGlow = glow(1.15, fire, 0xffb070); fireGlow.position.set(0, 0.25, 0.15);
const fireLight = new T.PointLight("#ff9c55", 1.6, 5, 1.6); fireLight.position.set(2.05, 0.55, 0.75); scene.add(fireLight);
/* copper pot and firewood on the hearth */
{
  const pot = new T.Group(); pot.position.set(0.82, 0.11, 0.36); fp.add(pot);
  lathe([[0, 0], [0.09, 0], [0.12, 0.04], [0.13, 0.1], [0.12, 0.15], [0.11, 0.16], [0.118, 0.172], [0.108, 0.172], [0.1, 0.16], [0, 0.16]], C.copper, 0, 0, 0, pot);
  const hd = add(new T.TorusGeometry(0.11, 0.007, 6, 24, Math.PI), C.iron, 0, 0.17, 0, pot); hd.rotation.y = 0.3;
  lathe([[0, 0], [0.11, 0], [0.11, 0.012], [0.02, 0.03], [0.02, 0.05], [0, 0.05]], "#b55f34", 0, 0.165, 0, pot, 0.003);
  for (const [x, y, z] of [[-0.86, 0.15, 0.36], [-0.78, 0.15, 0.5], [-0.82, 0.25, 0.43]]) { const l = logAt(fp, x, y, z, Math.PI / 2, 0.3, 0.045); l.rotation.y = Math.PI / 2 + (x + z); }
}
/* overmantel miniature: a little season scene in a gilt arch */
const miniTex = canvasTex(256, 320, (g, w, h) => {
  ["#2f4b7c", "#3d5d92", "#5277ab", "#86a6c9"].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * 40, w, 41); });
  g.fillStyle = "#cfe0e6"; g.fillRect(0, 160, w, 30);
  g.fillStyle = C.goldLight; g.beginPath(); g.arc(70, 70, 24, 0, 7); g.fill();
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.fillRect(70 + Math.cos(a) * 32 - 2, 70 + Math.sin(a) * 32 - 2, 4, 4); }
  g.fillStyle = "#7f9c72"; g.beginPath(); g.moveTo(0, 200); g.quadraticCurveTo(90, 150, 170, 190); g.quadraticCurveTo(215, 170, w, 185); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  g.fillStyle = "#5e7d58"; g.beginPath(); g.moveTo(0, 250); g.quadraticCurveTo(140, 205, w, 240); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  g.fillStyle = "#d9b25a"; for (let i = 0; i < 6; i++) { g.fillRect(0, 262 + i * 10, w, 4); }
  g.fillStyle = C.cream; g.fillRect(150, 160, 46, 34);
  g.fillStyle = C.vermilion; g.beginPath(); g.moveTo(144, 162); g.lineTo(173, 138); g.lineTo(202, 162); g.fill();
  g.fillStyle = "#3a2418"; g.fillRect(166, 176, 10, 18);
  g.fillStyle = C.goldLight; g.fillRect(182, 170, 8, 8);
  g.fillStyle = "#4f7f6e"; for (const [x, y] of [[40, 205], [110, 185], [228, 196]]) { g.beginPath(); g.arc(x, y - 14, 14, 0, 7); g.fill(); g.fillStyle = "#3a2418"; g.fillRect(x - 2, y - 4, 4, 14); g.fillStyle = "#4f7f6e"; }
});
const MINI = {w:0.78, h:0.92, y:1.6};
archPicture(MINI.w - 0.1, MINI.h - 0.1, miniTex, 2.05, MINI.y + 0.05, 0.0);
archFrame(MINI.w, MINI.h, 0.06, 0.05, C.gold, 2.05, MINI.y, -0.02);
box(MINI.w + 0.1, 0.05, 0.08, C.walnutDark, 2.05, MINI.y - 0.02, 0.0);
/* mantel: preserves, hourglass, herbs */
{
  const j = jars(); shelf.remove(j); fp.add(j); j.position.set(-0.45, 1.31, 0.12);
  const hg = hourglass(); shelf.remove(hg); fp.add(hg); hg.position.set(0.5, 1.31, 0.12);
  herbPot(fp, 0.25, 1.31, 0.14, 0.9);
}

/* ---------- side table with bread, cheese and pears ---------- */
const table = new T.Group(); table.position.set(0.15, 0, 0.35); scene.add(table);
lathe([[0, 0], [0.22, 0], [0.22, 0.03], [0.13, 0.05], [0.06, 0.08], [0.045, 0.14], [0.08, 0.3], [0.045, 0.43], [0.035, 0.5], [0.055, 0.56], [0.04, 0.62], [0.065, 0.66], [0, 0.67]], C.walnut, 0, 0, 0, table, 0.007);
cyl(0.36, 0.36, 0.045, C.walnutLight, 0, 0.6975, 0, table, 40, 0.008);
cyl(0.3, 0.3, 0.05, C.walnutDark, 0, 0.66, 0, table, 32, 0.005);
softShadow(0.15, 0.4, 0.95, 0.5);
const TOP = 0.72;
{
  const brd = new T.Group(); brd.position.set(-0.06, TOP, -0.15); table.add(brd);
  cyl(0.13, 0.13, 0.02, C.endgrain, 0, 0.01, 0, brd, 32, 0.004);
  const loaf = ball(0.09, C.crust, -0.02, 0.05, 0, brd); loaf.scale.set(1.35, 0.6, 0.8);
  for (let i = -1; i <= 1; i++) { const s = box(0.012, 0.006, 0.08, "#ecd09a", -0.02 + i * 0.045, 0.102, 0, brd, 0); s.rotation.y = 0.5; s.rotation.x = 0.0; }
  const wedge = new T.Shape(); wedge.moveTo(0, 0); wedge.absarc(0, 0, 0.075, 0, 1.0, false); wedge.lineTo(0, 0);
  const ch = ol(add(new T.ExtrudeGeometry(wedge, {depth:0.05, bevelEnabled:false, curveSegments:10}), "#f0c55a", 0.03, 0.02, 0.06, brd), 0.004);
  ch.rotation.x = -Math.PI / 2; ch.rotation.z = 2.4; ch.position.y = 0.02;
}
for (const [x, z, s] of [[0.22, -0.1, 1], [0.27, -0.02, 0.9]]) {
  const p = lathe([[0, 0], [0.03, 0.004], [0.038, 0.025], [0.03, 0.05], [0.018, 0.07], [0.012, 0.085], [0, 0.09]], "#b8b24a", x, TOP, z, table, 0.004);
  p.scale.setScalar(s);
  cyl(0.003, 0.003, 0.025, C.bark, x, TOP + 0.098 * s, z, table, 5, 0);
}
{
  const cup = new T.Group(); cup.position.set(-0.03, TOP, 0.24); table.add(cup);
  lathe([[0, 0], [0.028, 0], [0.034, 0.008], [0.037, 0.055], [0.033, 0.055], [0.03, 0.01], [0, 0.01]], C.cream, 0, 0, 0, cup, 0.004);
  cyl(0.032, 0.032, 0.004, "#8a4f2a", 0, 0.045, 0, cup, 20, 0);
  const hd = add(new T.TorusGeometry(0.016, 0.004, 6, 12), C.cream, 0.04, 0.03, 0, cup); void hd;
  cyl(0.06, 0.06, 0.006, C.cream, 0, 0.003, 0, cup, 24, 0.003);
}
const boxLabel = canvasTex(128, 96, (g, w, h) => {
  g.fillStyle = C.vermilion; g.fillRect(0, 0, w, h);
  g.fillStyle = C.cream; g.fillRect(8, 8, w - 16, h - 16);
  g.strokeStyle = C.gold; g.lineWidth = 3; g.strokeRect(14, 14, w - 28, h - 28);
  g.fillStyle = C.gold; g.beginPath(); g.arc(w / 2, h / 2, 16, 0, 7); g.fill();
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * 18, h / 2 + Math.sin(a) * 18); g.lineTo(w / 2 + Math.cos(a + .13) * 27, h / 2 + Math.sin(a + .13) * 27); g.lineTo(w / 2 + Math.cos(a + .26) * 18, h / 2 + Math.sin(a + .26) * 18); g.fill(); }
  g.fillStyle = C.vermilion; g.beginPath(); g.arc(w / 2, h / 2, 9, 0, 7); g.fill();
});
const strikeTex = canvasTex(128, 32, (g, w, h) => {
  g.fillStyle = "#5b3a2c"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 400; i++) { g.fillStyle = Math.random() > .5 ? "#6d4635" : "#47291e"; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
});
const sideMat = M(C.vermilion), labelMat = toon("#ffffff", {map:boxLabel}), strikeMat = toon("#ffffff", {map:strikeTex});
const matchbox = new T.Mesh(new T.BoxGeometry(0.17, 0.05, 0.11), [sideMat, sideMat, labelMat, sideMat, strikeMat, sideMat]);
matchbox.position.set(0.16, TOP + 0.03, 0.1); matchbox.rotation.y = -0.15; table.add(matchbox); ol(matchbox, 0.005);
for (let i = 0; i < 3; i++) { const lm = add(new T.CylinderGeometry(0.004, 0.004, 0.09, 6), "#e8c891", 0.05 + i * 0.012, TOP + 0.008, 0.18 + i * 0.01, table); lm.rotation.z = Math.PI / 2; lm.rotation.y = 0.4 + i * 0.2; }

/* ---------- candles ---------- */
const candles = [];
const smallFlame = (parent, s = 1) => {
  const f = new T.Group(); parent.add(f);
  add(flameGeo(0.02 * s, 0.07 * s, 0.05), flat("#f08a32"), 0, 0, 0, f);
  add(flameGeo(0.011 * s, 0.042 * s, 0), flat("#fde3a2"), 0, 0.004, 0.002, f);
  glow(0.3 * s, f).position.y = 0.03 * s;
  return f;
};
const STICK = [[0, 0], [0.055, 0], [0.055, 0.01], [0.03, 0.02], [0.018, 0.04], [0.026, 0.058], [0.014, 0.08], [0.014, 0.1], [0.03, 0.108], [0.032, 0.12], [0, 0.12]];
function candle(parent, x, y, z, h, r = 0.032, holder = true){
  const g = new T.Group(); g.position.set(x, y, z); parent.add(g);
  let base = 0;
  if (holder) { lathe(STICK, C.brass, 0, 0, 0, g, 0.004); base = 0.118; }
  cyl(r, r, h, C.wax, 0, base + h / 2, 0, g, 20, 0.004);
  const drip = add(new T.SphereGeometry(r * 1.02, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), C.wax, 0, base + h - 0.004, 0, g);
  drip.scale.y = 0.35;
  for (let i = 0; i < 3; i++) { const a = i * 2.1 + x; const dd = add(new T.CapsuleGeometry(r * 0.14, 0.02 + i * 0.01, 3, 6), C.wax, Math.cos(a) * r, base + h - 0.02 - i * 0.006, Math.sin(a) * r, g); void dd; }
  add(new T.CylinderGeometry(0.003, 0.003, 0.022, 5), "#3a2a20", 0, base + h + 0.011, 0, g);
  const flame = smallFlame(g); flame.position.set(0, base + h + 0.016, 0);
  flame.visible = false;
  const light = new T.PointLight("#ffb766", 0, 1.8, 1.8); light.position.copy(flame.position); light.position.y += 0.05; g.add(light);
  const c = {g, flame, light, lit:false, wick:new T.Vector3(), t:Math.random() * 10, dwell:0};
  candles.push(c); return c;
}
candle(fp, -0.82, 1.31, 0.12, 0.2);
candle(fp, 0.82, 1.31, 0.12, 0.15);
candle(table, -0.2, TOP, 0.1, 0.14, 0.028);
candle(scene, 0.86, 0, 0.32, 0.34, 0.07, false);
candle(scene, 1.04, 0, 0.5, 0.22, 0.06, false);
candle(scene, 0.7, 0, 0.55, 0.15, 0.055, false);
softShadow(0.87, 0.45, 0.6, 0.4);

/* ---------- match ---------- */
const match = new T.Group(); match.visible = false; scene.add(match);
const stick = add(new T.BoxGeometry(0.011, 0.17, 0.011), "#e8c891", 0, -0.09, 0, match);
const head = add(new T.SphereGeometry(0.013, 10, 8), toon("#c8452f"), 0, 0, 0, match); head.scale.y = 1.35;
const mflame = smallFlame(match, 1.1); mflame.visible = false; mflame.position.y = 0.006;
const matchLight = new T.PointLight("#ffb766", 0, 3, 1.5); scene.add(matchLight);
match.rotation.z = -0.45;
let litAt = 0, strokeLen = 0, lastPX = null;
const BURN = 16;
const puffs = [];
function puff(pos, color = "#d9cbb8", n = 5, spread = 0.03){
  for (let i = 0; i < n; i++) {
    const m = add(new T.SphereGeometry(0.02, 8, 6), new T.MeshBasicMaterial({color, transparent:true, opacity:.7}), pos.x, pos.y, pos.z);
    puffs.push({m, v:new T.Vector3((Math.random() - .5) * spread, 0.08 + Math.random() * 0.06, (Math.random() - .5) * spread), life:1});
  }
}


/* ---------- an opened copy of the chosen book, held in front of the shelf ---------- */
const PW = 0.4, PH = 0.54;
const openBk = new T.Group(); openBk.visible = false; scene.add(openBk);
const obBoardMat = toon(C.madder);
const obRight = new T.Group(); openBk.add(obRight);
ol(add(new T.BoxGeometry(PW + 0.02, PH + 0.02, 0.012), obBoardMat, PW / 2, 0, -0.018, obRight), 0.004);
add(new T.BoxGeometry(PW, PH, 0.02), pageMat, PW / 2 - 0.004, 0, -0.004, obRight);
const rightPage = add(new T.PlaneGeometry(PW - 0.01, PH - 0.01), new T.MeshBasicMaterial({color:"#ffffff"}), PW / 2 - 0.004, 0, 0.0065, obRight);
const hinge = new T.Group(); openBk.add(hinge);
ol(add(new T.BoxGeometry(PW + 0.02, PH + 0.02, 0.012), obBoardMat, PW / 2, 0, 0.026, hinge), 0.004);
add(new T.BoxGeometry(PW, PH, 0.012), pageMat, PW / 2 - 0.004, 0, 0.013, hinge);
const leftPage = add(new T.PlaneGeometry(PW - 0.01, PH - 0.01), new T.MeshBasicMaterial({color:"#ffffff"}), PW / 2 - 0.004, 0, 0.0065, hinge);
leftPage.rotation.y = Math.PI;
const coverFace = add(new T.PlaneGeometry(PW + 0.02, PH + 0.02), new T.MeshBasicMaterial({color:"#ffffff"}), PW / 2, 0, 0.0325, hinge);
/* a loose leaf that turns over the spine when a page is turned */
const flipG = new T.Group(); flipG.visible = false; openBk.add(flipG);
const flipFront = add(new T.PlaneGeometry(PW - 0.01, PH - 0.01), new T.MeshBasicMaterial({color:"#ffffff"}), PW / 2 - 0.004, 0, 0, flipG);
const flipBack = add(new T.PlaneGeometry(PW - 0.01, PH - 0.01), new T.MeshBasicMaterial({color:"#ffffff"}), PW / 2 - 0.004, 0, 0, flipG);
flipBack.rotation.y = Math.PI;
function pageTex(draw){
  return canvasTex(560, 756, (g, w, h) => {
    g.fillStyle = "#f4e8cc"; g.fillRect(0, 0, w, h);
    draw(g, w, h);
  });
}
function wrapLines(g, text, maxW){
  const out = [];
  for (const para of text.split("\n")) {
    const cjk = hasCJK(para), tokens = cjk ? [...para] : para.split(" ");
    let line = "";
    for (const tk of tokens) {
      const t2 = line ? (cjk ? line + tk : line + " " + tk) : tk;
      if (g.measureText(t2).width <= maxW || !line) line = t2; else { out.push(line); line = tk; }
    }
    out.push(line);
  }
  return out;
}
const BODY = '500 {s}px "Cormorant Garamond", "Noto Serif SC", "Songti SC", STSong, "SimSun", Georgia, serif';
/* ---------- reading an imported book: its text is set across the two pages, and pages turn ---------- */
const RD = {w:560, h:756, x:60, top:86, lh:31, size:19, rows:19, maxW:440};
const POS_KEY = "bentootoo-library-pos-v1";
let pos = {}; try { pos = JSON.parse(localStorage.getItem(POS_KEY)) || {}; } catch {}
const texts = new Map(); // id -> pages (arrays of lines), once laid out
dropText = id => texts.delete(id);
const measureCtx = document.createElement("canvas").getContext("2d");
const tokenW = new Map();
const NO_HEAD = new Set([..."，。！？；：、”’）》」』…—,.!?;:)]»"]);
const isCJKch = c => /[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]/.test(c);
function wrapFast(text, font, key, maxW, indent){
  const g = measureCtx; g.font = font;
  const w = tk => { const k = key + tk; let v = tokenW.get(k); if (v === undefined) { v = g.measureText(tk).width; tokenW.set(k, v); } return v; };
  const out = []; let line = "", lw = indent, gap = false;
  const put = (tk, tw) => {
    const sp = gap && line ? w(" ") : 0;
    if (line && lw + sp + tw > maxW && !NO_HEAD.has(tk)) { out.push(line); line = tk; lw = tw; }
    else { line += (sp ? " " : "") + tk; lw += sp + tw; }
    gap = false;
  };
  for (const tk of text.match(/[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]|[^\s\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]+|\s+/g) || []) {
    if (/^\s/.test(tk)) { gap = true; continue; }
    const tw = w(tk);
    if (tw > maxW) for (const ch of tk) put(ch, w(ch)); else put(tk, tw);
  }
  if (line) out.push(line);
  return out;
}
/* blocks -> pages of lines; "\u0001" marks a heading line, "\u0002" the indented first line of a paragraph */
function layoutText(blocks){
  const fontB = BODY.replace("{s}", RD.size), fontH = SERIF.replace("{s}", 23);
  const pages = [[]]; let cur = pages[0];
  const fresh = () => { if (cur.length) { cur = []; pages.push(cur); } };
  const addLine = l => { if (cur.length >= RD.rows) { cur = []; pages.push(cur); } if (l === "" && !cur.length) return; cur.push(l); };
  for (const b of blocks) {
    if (b === "\u000c") { fresh(); continue; }
    if (b[0] === "\u0001") {
      const ls = wrapFast(b.slice(1), fontH, "h", RD.maxW - 40, 0);
      if (cur.length && cur.length + ls.length + 3 > RD.rows) fresh();
      if (cur.length) addLine("");
      ls.forEach(l => addLine("\u0001" + l)); addLine("");
    } else {
      const ind = RD.size * (isCJKch(b[0]) ? 2 : 1.2);
      wrapFast(b, fontB, "b", RD.maxW, ind).forEach((l, i) => addLine(i ? l : "\u0002" + l));
    }
  }
  if (pages.length > 1 && !pages[pages.length - 1].length) pages.pop();
  return pages;
}
function readPageTex(lines, n, right){
  return canvasTex(RD.w * 2, RD.h * 2, g => {
    g.scale(2, 2);
    g.fillStyle = "#f4e8cc"; g.fillRect(0, 0, RD.w, RD.h);
    const sh = right ? g.createLinearGradient(0, 0, 60, 0) : g.createLinearGradient(RD.w, 0, RD.w - 60, 0);
    sh.addColorStop(0, "rgba(90,60,30,.22)"); sh.addColorStop(1, "rgba(90,60,30,0)");
    g.fillStyle = sh; g.fillRect(right ? 0 : RD.w - 60, 0, 60, RD.h);
    if (!lines) return;
    const fontB = BODY.replace("{s}", RD.size), fontH = SERIF.replace("{s}", 23);
    g.textBaseline = "alphabetic";
    lines.forEach((l, i) => {
      const y = RD.top + i * RD.lh;
      if (l[0] === "\u0001") { g.font = fontH; g.fillStyle = C.madder; g.textAlign = "center"; g.fillText(l.slice(1), RD.w / 2, y); }
      else { g.font = fontB; g.fillStyle = "#3a2418"; g.textAlign = "left";
        if (l[0] === "\u0002") g.fillText(l.slice(1), RD.x + RD.size * (isCJKch(l[1] || "") ? 2 : 1.2), y); else g.fillText(l, RD.x, y); }
    });
    g.font = BODY.replace("{s}", 15); g.fillStyle = "#8a7560"; g.textAlign = "center"; g.fillText(String(n), RD.w / 2, RD.h - 34);
  });
}
const spreads = id => Math.ceil((texts.get(id)?.length || 0) / 2);
const spreadOf = id => Math.min(Math.max(0, pos[id] | 0), Math.max(0, spreads(id) - 1));
isReading = () => !!current && tab === "read" && texts.has(current.id);
pageLabel = () => { if (!isReading()) return ""; const n = texts.get(current.id).length, s = spreadOf(current.id); return `${Math.min(n, s * 2 + 2)} / ${n}`; };
const spreadTex = (id, s) => { const p = texts.get(id); return [readPageTex(p[s * 2], s * 2 + 1, false), readPageTex(p[s * 2 + 1], s * 2 + 2, true)]; };
const setMap = (m, tx) => { m.material.map = tx; m.material.needsUpdate = true; };
let flip = null; // {dir, t, L, R, oldL, oldR}
function endFlip(){
  if (!flip) return;
  setMap(leftPage, flip.L); setMap(rightPage, flip.R);
  flip.oldL?.dispose(); flip.oldR?.dispose();
  flipG.visible = false; flip = null;
}
function stepFlip(dt){
  if (!flip) return;
  flip.t = Math.min(1, flip.t + dt / (reduce ? 0.01 : 0.5));
  const p = ease(flip.t), a = flip.dir > 0 ? p : 1 - p;
  flipG.visible = true;
  flipG.rotation.y = -Math.PI * a;
  flipG.position.z = 0.0075 + (-0.0055 - 0.0075) * a;
  const shade = 1 - 0.22 * Math.sin(Math.PI * p);
  flipFront.material.color.setScalar(shade); flipBack.material.color.setScalar(shade);
  if (flip.t >= 1) endFlip();
}
/* draw the spread the reader is on; false when this book's text is not laid out yet */
function drawReading(b, quiet){
  if (!texts.has(b.id)) {
    if (textIds.has(b.id)) getText(b.id).then(tx => {
      if (!tx) { textIds.delete(b.id); } else texts.set(b.id, layoutText(tx.blocks));
      drawTools(); if (obState.book === b) drawOpenPages(b);
    }).catch(() => {});
    return false;
  }
  endFlip();
  const s = spreadOf(b.id), [L, R] = spreadTex(b.id, s);
  leftPage.material.map?.dispose(); rightPage.material.map?.dispose();
  setMap(leftPage, L); setMap(rightPage, R);
  /* web fonts for these characters may still be on their way: draw once more when they land */
  if (!quiet && document.fonts?.load) {
    const sample = (texts.get(b.id)[s * 2] || []).concat(texts.get(b.id)[s * 2 + 1] || []).join("");
    const font = BODY.replace("{s}", RD.size);
    if (!document.fonts.check(font, sample)) document.fonts.load(font, sample).then(() => { if (obState.book === b && isReading() && !flip && spreadOf(b.id) === s) drawReading(b, true); }).catch(() => {});
  }
  return true;
}
turn = dir => {
  if (!isReading() || obState.t < 1) return;
  endFlip();
  const id = current.id, s = spreadOf(id), ns = s + dir;
  if (ns < 0 || ns >= spreads(id)) return;
  const [L, R] = spreadTex(id, ns);
  flip = {dir, t:0, L, R, oldL:leftPage.material.map, oldR:rightPage.material.map};
  if (dir > 0) { setMap(flipFront, flip.oldR); setMap(flipBack, L); setMap(rightPage, R); }
  else { setMap(flipBack, flip.oldL); setMap(flipFront, R); setMap(leftPage, L); }
  stepFlip(0);
  pos[id] = ns; try { localStorage.setItem(POS_KEY, JSON.stringify(pos)); } catch {}
  $("pg-n").textContent = pageLabel();
};
function drawOpenPages(b){
  coverFace.material.color.set("#ffffff"); coverFace.material.map = coverTexture(b, PW + 0.02, PH + 0.02); coverFace.material.needsUpdate = true;
  obBoardMat.color.set(b.color || C.madder);
  const bg = groupOf(b);
  if (bg) { const cm = bg.userData.cover.material; cm.color.set("#ffffff"); cm.map = coverTexture(b, bg.userData.d, bg.userData.h); cm.needsUpdate = true; }
  endFlip();
  if (tab === "read" && drawReading(b)) return;
  const ink = "#3a2418", faint = "#8a7560", red = C.madder;
  /* left page: a title page with a small ornament */
  const L = pageTex((g, w, h) => {
    const sh = g.createLinearGradient(w - 60, 0, w, 0); sh.addColorStop(0, "rgba(90,60,30,0)"); sh.addColorStop(1, "rgba(90,60,30,.22)");
    g.fillStyle = sh; g.fillRect(w - 60, 0, 60, h);
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = red; g.font = SERIF.replace("{s}", 44);
    const tl = wrapLines(g, pick(b.title), w - 140);
    tl.forEach((l, i) => g.fillText(l, w / 2, 250 + (i - (tl.length - 1) / 2) * 54));
    let y = 250 + tl.length * 27 + 30;
    if (b.original && b.original !== pick(b.title)) { g.fillStyle = faint; g.font = "italic " + BODY.replace("{s}", 26); wrapLines(g, b.original, w - 160).forEach(l => { g.fillText(l, w / 2, y); y += 32; }); }
    g.fillStyle = C.gold; g.fillRect(w / 2 - 40, y + 18, 80, 2);
    g.beginPath(); g.moveTo(w / 2, y + 10); g.lineTo(w / 2 + 8, y + 19); g.lineTo(w / 2, y + 28); g.lineTo(w / 2 - 8, y + 19); g.fill();
    g.fillStyle = ink; g.font = BODY.replace("{s}", 28); g.fillText(pick(b.author), w / 2, y + 70);
  });
  /* right page: whatever the toolbar tab holds (excerpts, review, notes), or a faint line when it is still blank */
  const body = tabText(b, tab), isQuotes = tab === "quotes";
  const R = pageTex((g, w, h) => {
    const sh = g.createLinearGradient(0, 0, 60, 0); sh.addColorStop(0, "rgba(90,60,30,.22)"); sh.addColorStop(1, "rgba(90,60,30,0)");
    g.fillStyle = sh; g.fillRect(0, 0, 60, h);
    const x0 = 80, maxW = w - 150, top = 150, bottom = h - 90;
    /* running head: the tab's name, small and faint */
    g.textAlign = "center"; g.textBaseline = "alphabetic";
    g.fillStyle = faint; g.font = "italic " + BODY.replace("{s}", 22); g.fillText(t(TAB_LABEL[tab]), w / 2, 84);
    g.fillStyle = C.gold; g.fillRect(w / 2 - 26, 98, 52, 1.5);
    if (!body.length || tab === "read") {
      g.fillStyle = faint; g.font = "italic " + BODY.replace("{s}", 28);
      const msg = tab !== "read" ? t("blank") : textIds.has(b.id) ? t("loading") : t("noText");
      const ml = wrapLines(g, msg, maxW); ml.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (ml.length - 1) / 2) * 38));
      if (tab === "read" && !textIds.has(b.id) && EPUB) { g.font = BODY.replace("{s}", 20); wrapLines(g, t("noTextHint"), maxW).forEach((l, i) => g.fillText(l, w / 2, h / 2 + ml.length * 19 + 44 + i * 29)); }
      return;
    }
    /* pick the largest type that lets everything fit, then set it */
    const gapOf = size => isQuotes ? size * 1.9 : size * 0.75;
    const lay = size => { g.font = BODY.replace("{s}", size); const paras = body.map(p => wrapLines(g, p, maxW)); const lh = Math.round(size * 1.48);
      return {size, lh, paras, height: paras.reduce((a, p) => a + p.length * lh, 0) + (paras.length - 1) * gapOf(size)}; };
    let L2 = lay(30);
    for (const size of [28, 26, 24, 22]) { if (L2.height <= bottom - top) break; L2 = lay(size); }
    g.textAlign = "left"; g.fillStyle = ink; g.font = BODY.replace("{s}", L2.size);
    let y = top, cut = false;
    L2.paras.forEach((lines, pi) => {
      if (cut) return;
      if (pi) { if (isQuotes) { g.fillStyle = C.gold; g.textAlign = "center"; g.fillText("❦", w / 2, y + gapOf(L2.size) / 2 - L2.lh / 2 + 6); g.textAlign = "left"; g.fillStyle = ink; } y += gapOf(L2.size); }
      for (let i = 0; i < lines.length; i++) {
        if (y + L2.lh > bottom) { cut = true; g.fillText("…", x0, y); break; }
        g.fillText(lines[i], x0, y); y += L2.lh;
      }
    });
  });
  for (const [m, tx] of [[leftPage, L], [rightPage, R]]) { m.material.map?.dispose(); m.material.map = tx; m.material.needsUpdate = true; }
}
/* clicking a book: the book itself leaves the shelf, turns its cover to you, then opens */
const FLY = 0.45; // share of the timeline spent flying; the rest opens the cover
let obState = {t:0, target:0, book:null, g:null};
function landBook(g){ if (!g) return; g.userData.flying = false; g.visible = true; g.scale.setScalar(1); }
function showOpenBook(b){
  if (b) {
    if (obState.book !== b) {
      landBook(obState.g);
      drawOpenPages(b);
      obState.t = 0; obState.g = groupOf(b) || null;
      if (obState.g) obState.g.userData.flying = true;
    }
    obState.book = b; obState.target = 1;
  } else obState.target = 0;
}
onCurrent = () => showOpenBook(current);
relabelOpen = () => { if (obState.book) drawOpenPages(obState.book); };
const camDir = new T.Vector3(), camUp = new T.Vector3(), camRight = new T.Vector3();
let readK = 0;
const flyQ = new T.Quaternion(), turnQ = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), -Math.PI / 2);
const flyFrom = new T.Vector3(), flyTo = new T.Vector3(), flyStartQ = new T.Quaternion();
const ease = x => x * x * (3 - 2 * x);
function placeOpenBook(dt){
  const o = obState;
  o.t += Math.sign(o.target - o.t) * Math.min(Math.abs(o.target - o.t), dt / 1.1);
  if (o.t <= 0 && o.target === 0) { openBk.visible = false; landBook(o.g); o.g = null; o.book = null; return; }
  if (!o.book) return;
  /* where the opened book rests: a fixed size on screen, a little left of centre so the card stays clear */
  const tan = Math.tan(T.MathUtils.degToRad(camera.fov / 2));
  /* reading brings the book closer until its pages fill the screen */
  readK += ((isReading() ? 1 : 0) - readK) * Math.min(1, dt * 5);
  const rk = ease(Math.min(1, Math.max(0, readK)));
  const dShow = Math.max(1.9, (PW * 2 * 1.25) / (2 * tan * camera.aspect), (PH * 1.35) / (2 * tan));
  const dRead = Math.max((PW * 2 * 1.05) / (2 * tan * camera.aspect), (PH * 1.17) / (2 * tan));
  const d = dShow + (dRead - dShow) * rk;
  camera.getWorldDirection(camDir);
  camUp.set(0, 1, 0).applyQuaternion(camera.quaternion); camRight.set(1, 0, 0).applyQuaternion(camera.quaternion);
  const shift = (camera.aspect > 1.2 ? -0.12 * d * tan * camera.aspect : 0) * (1 - rk);
  openBk.position.copy(camera.position).addScaledVector(camDir, d).addScaledVector(camRight, shift).addScaledVector(camUp, (-0.04 + 0.1 * rk) * d * tan);
  openBk.quaternion.copy(camera.quaternion);
  openBk.scale.setScalar(1);
  const g = o.g;
  if (g && o.t < FLY) {
    /* flight: from its slot on the shelf to the reading spot, turning cover-forward and growing */
    openBk.visible = false; g.visible = true;
    const p = ease(o.t / FLY), u = g.userData;
    flyFrom.copy(u.target).add(new T.Vector3(0, 0, 0.12));
    flyTo.copy(openBk.position).addScaledVector(camRight, PW / 2); shelf.worldToLocal(flyTo);
    g.position.lerpVectors(flyFrom, flyTo, p);
    g.position.y += Math.sin(p * Math.PI) * 0.18;
    flyQ.copy(camera.quaternion).multiply(turnQ);
    g.quaternion.copy(flyStartQ.identity()).slerp(flyQ, p);
    g.scale.setScalar(1 + (PH / u.h - 1) * p);
    hinge.rotation.y = 0;
    return;
  }
  /* opening: the flown book is swapped for the opening copy at the same spot and size */
  if (g) g.visible = false;
  openBk.visible = true;
  const open = g ? Math.min(1, Math.max(0, (o.t - FLY) / (1 - FLY))) : o.t;
  hinge.rotation.y = -Math.PI * ease(open);
  stepFlip(dt);
}

/* ---------- layout, picking ---------- */
const ray = new T.Raycaster(), ndc = new T.Vector2();
const pointer = {x:0, y:0, inside:false};
/* frame the bookcase so the covers can be read; on wide screens the table and candles come into view too */
function fit(){
  const w = roomEl.clientWidth, h = roomEl.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  const aspect = w / h; camera.aspect = aspect;
  const tan = Math.tan(T.MathUtils.degToRad(camera.fov / 2));
  /* straight in front of the bookcase, so every spine reads head-on */
  const x0 = -3.3, x1 = -0.7, y0 = 0, y1 = 3.1;
  const halfW = (x1 - x0) / 2, halfH = (y1 - y0) / 2;
  const look = new T.Vector3((x0 + x1) / 2, (y0 + y1) / 2, 0);
  const dist = Math.max(halfW / (tan * aspect), halfH / tan);
  camera.position.set(look.x, look.y + 0.08, dist);
  camera.lookAt(look);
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
function setRay(){
  ndc.set(pointer.x / roomEl.clientWidth * 2 - 1, -(pointer.y / roomEl.clientHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
}
/* which page of the open book is under the pointer, if any */
function hitOpen(){
  if (!obState.book || !openBk.visible) return null;
  setRay();
  const h = ray.intersectObject(openBk, true)[0];
  return h ? (openBk.worldToLocal(h.point.clone()).x >= 0 ? "right" : "left") : null;
}
function pick3D(){
  if (hitOpen()) return null;
  setRay();
  const hits = ray.intersectObjects([...items, matchbox], true);
  for (const h of hits) {
    let o = h.object;
    while (o && !o.userData.book && !o.userData.prop && o !== matchbox) o = o.parent;
    if (o && o.userData.flying) return null;
    if (o) return o;
  }
  return null;
}
let hovered = null;
const tip = $("tip");
function setHover(obj){
  const book = obj && obj.userData.book ? obj : null;
  hovered = book;
  roomEl.classList.toggle("over-book", !!book && state === "idle");
  roomEl.classList.toggle("over-prop", !!(obj && obj.userData.prop) && state === "idle");
  roomEl.classList.toggle("over-box", obj === matchbox && state === "idle");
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
  setRay();
  match.position.copy(ray.ray.origin).addScaledVector(ray.ray.direction, 2.2);
  match.scale.setScalar(0.6);
}
function localPointer(e){
  const r = roomEl.getBoundingClientRect();
  pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top;
}

/* drag books and ornaments straight away; a click without moving opens a book's card */
const SLOP = 6;
let press = null, drag = null;
const dragPlane = new T.Plane(new T.Vector3(0, 0, 1), 0);
const hitP = new T.Vector3();
function cellAt(p){
  let best = null, bd = 1e9;
  for (const c of cells) {
    const cx = Math.max(c.x0, Math.min(c.x1, p.x)), cy = Math.max(c.y, Math.min(c.y + c.h, p.y));
    const d = Math.hypot(p.x - cx, p.y - cy);
    if (d < bd) { bd = d; best = c; }
  }
  return bd < 0.25 ? best : null;
}
/* a faint copy of the carried item shows where it will land */
const ghostMat = new T.MeshBasicMaterial({color:"#fff1d2", transparent:true, opacity:0.38, depthWrite:false});
let ghost = null;
function makeGhost(g){
  const keep = g.userData; g.userData = {};
  const gh = g.clone(true);
  g.userData = keep;
  gh.traverse(o => {
    if (o.isSprite || o.userData.outline) o.visible = false;
    else if (o.isMesh) { o.material = ghostMat; o.raycast = noPick; }
  });
  gh.visible = false; shelf.add(gh);
  return gh;
}
function dropGhost(){ if (ghost) { shelf.remove(ghost); ghost = null; } }
function startDrag(){
  const g = press.g;
  press.dragging = true;
  const from = cells.find(c => c.items.includes(g));
  drag = {g, from, index:from.items.indexOf(g), cell:null, at:-1};
  from.items.splice(drag.index, 1);
  layoutCell(from);
  dropGhost(); ghost = makeGhost(g);
  dragging = true; roomEl.classList.add("dragging");
  tip.hidden = true; setHint();
  moveDrag();
}
function moveDrag(){
  setRay();
  const z = shelf.position.z + 0.3;
  dragPlane.constant = -z;
  if (!ray.ray.intersectPlane(dragPlane, hitP)) return;
  const p = shelf.worldToLocal(hitP.clone());
  const u = drag.g.userData;
  u.target.set(p.x, p.y - (u.book ? 0 : 0.08), 0.3);
  const prev = drag.cell, hadSwap = !!drag.swap;
  const c = cellAt(p);
  drag.cell = null; drag.at = -1; drag.swap = null;
  if (c && fits(c, drag.g)) {
    let i = 0, x = c.x0 + PAD;
    for (const b of c.items) { if (p.x < x + b.userData.w / 2) break; x += b.userData.w + GAP; i++; }
    drag.cell = c; drag.at = i;
  } else if (c && c !== drag.from) {
    /* a full shelf: trade places with the item under the pointer if both sides have room */
    let best = null, bd = 1e9;
    c.items.forEach((o, i) => { const d = Math.abs(o.userData.target.x - p.x); if (d < bd) { bd = d; best = i; } });
    const o = best !== null ? c.items[best] : null;
    const room = cell => cell.x1 - cell.x0 - PAD * 2;
    if (o && used(c, o) + u.w <= room(c) && used(drag.from) + o.userData.w + GAP <= room(drag.from) + GAP) {
      drag.cell = c; drag.at = best; drag.swap = o;
    }
  }
  if (prev && prev !== drag.cell) layoutCell(prev);
  if (hadSwap && !drag.swap) layoutCell(drag.from);
  let gx = null;
  if (drag.swap) {
    gx = layoutCell(c, drag.at, u.w, c.items.filter(x => x !== drag.swap));
    const back = drag.from.items.slice(); back.splice(drag.index, 0, drag.swap);
    layoutCell(drag.from, -1, 0, back);
  } else if (drag.cell) gx = layoutCell(drag.cell, drag.at, u.w);
  if (ghost) {
    ghost.visible = gx !== null;
    ghost.rotation.set(0, 0, 0);
    if (gx !== null) ghost.position.set(gx, u.book ? drag.cell.y + u.h / 2 : drag.cell.y, u.book ? -0.03 : -0.02);
  }
}
function endDrag(cancel){
  const {g, from, index} = drag;
  const ok = !cancel && drag.cell;
  if (ok && drag.swap) { drag.cell.items.splice(drag.at, 1, g); from.items.splice(index, 0, drag.swap); }
  else if (ok) drag.cell.items.splice(drag.at, 0, g);
  else from.items.splice(index, 0, g);
  layoutAll();
  if (ok) saveLayout();
  dropGhost();
  drag = null; dragging = false; roomEl.classList.remove("dragging");
  setHint();
}
function clearPress(){ press = null; }

canvas.addEventListener("pointermove", e => {
  const px = pointer.x;
  localPointer(e); pointer.inside = true;
  if (press) {
    if (press.dragging) { moveDrag(); return; }
    if (Math.hypot(e.clientX - press.cx, e.clientY - press.cy) > SLOP) { press.moved = true; if (press.g) { startDrag(); return; } }
  }
  if (state === "idle") { if (!press) setHover(pick3D()); return; }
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
canvas.addEventListener("pointerleave", () => { pointer.inside = false; if (state === "idle" && !press) setHover(null); });
canvas.addEventListener("pointerdown", e => {
  if (e.button > 0) return;
  localPointer(e);
  if (state === "idle") {
    const side = hitOpen();
    if (side) { clearPress(); press = {g:null, side, cx:e.clientX, cy:e.clientY, moved:false, dragging:false}; return; }
    const obj = pick3D();
    if (obj === matchbox) { outRecently = false; setState("holding"); placeMatch(); lastPX = null; e.preventDefault(); return; }
    if (obj && (obj.userData.book || obj.userData.prop)) {
      clearPress();
      press = {g:obj, cx:e.clientX, cy:e.clientY, moved:false, dragging:false, id:e.pointerId};
      setHover(null);
      try { canvas.setPointerCapture(e.pointerId); } catch {}
      return;
    }
    press = {g:null, cx:e.clientX, cy:e.clientY, moved:false, dragging:false};
    return;
  }
  const obj = pick3D();
  if (state === "holding" && obj === matchbox) { lastPX = pointer.x; return; }
  if (state === "lit" && obj !== matchbox) { extinguish(false); return; }
  if (state === "holding") setState("idle");
});
canvas.addEventListener("pointerup", e => {
  if (!press) return;
  const p = press; clearPress();
  if (p.dragging) { endDrag(false); localPointer(e); setHover(pick3D()); return; }
  if (p.moved) return;
  if (p.g?.userData.book) openBook(p.g.userData.book);
  else if (p.side) { if (isReading()) turn(p.side === "right" ? 1 : -1); }
  else if (!p.g) closeBook();
});
let wheelAt = 0;
canvas.addEventListener("wheel", e => {
  if (!isReading()) return;
  e.preventDefault();
  const now = performance.now(); if (now - wheelAt < 260 || Math.abs(e.deltaY) < 4) return;
  wheelAt = now; turn(e.deltaY > 0 ? 1 : -1);
}, {passive:false});
canvas.addEventListener("pointercancel", () => { if (press?.dragging) endDrag(true); clearPress(); });
canvas.addEventListener("contextmenu", e => { if (press || dragging) e.preventDefault(); });
canvas.addEventListener("touchmove", e => { if (dragging || (press && press.g)) e.preventDefault(); }, {passive:false});
window.addEventListener("keydown", e => {
  if (isReading() && !e.metaKey && !e.ctrlKey && !e.altKey) {
    const dir = {ArrowRight:1, PageDown:1, " ":1, ArrowLeft:-1, PageUp:-1}[e.key];
    if (dir && !(e.key === " " && e.target.closest?.("button,a,input"))) { e.preventDefault(); turn(dir); return; }
  }
  if (e.key !== "Escape") return;
  if (dragging) { clearPress(); endDrag(true); return; }
  if (state === "lit") extinguish(false); else if (state === "holding") setState("idle"); else closeBook();
});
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
const headPos = new T.Vector3();
function tick(){
  const raw = clock.getDelta(), dt = Math.min(raw, 0.05), time = clock.elapsedTime;
  const sp = reduce ? 0.35 : 1;
  /* fire */
  flames.forEach(f => {
    const u = f.userData;
    const s = 0.86 + 0.2 * Math.sin(time * 6.5 * sp + u.seed) * Math.sin(time * 2.9 * sp + u.seed * 2);
    f.scale.set(1 + 0.07 * Math.sin(time * 4.6 * sp + u.seed), s, 1);
    f.rotation.z = 0.06 * Math.sin(time * 3.3 * sp + u.seed);
    f.position.x = u.x + 0.01 * Math.sin(time * 4 * sp + u.seed);
  });
  fireLight.intensity = 1.5 + 0.3 * Math.sin(time * 9 * sp) * Math.sin(time * 4.3 * sp);
  fireGlow.material.opacity = 0.5 + 0.12 * Math.sin(time * 6 * sp);
  /* items slide to their slot; a hovered or open book only gets a soft highlight */
  const k = Math.min(1, dt * 12);
  for (const g of items) {
    const u = g.userData;
    if (u.flying) {
      /* placed by placeOpenBook */
    } else if (drag && drag.g === g) {
      g.position.lerp(u.target, Math.min(1, dt * 20));
      g.rotation.set(-0.06, 0, 0.08 * Math.sin(time * 3));
    } else {
      g.position.lerp(u.target, k);
      g.rotation.set(0, 0, 0);
    }
    if (!u.book) continue;
    const want = (g === hovered && state === "idle" && !dragging) || (current && u.book === current) ? 1 : 0;
    u.lift += (want - u.lift) * k;
    for (const m of u.mats) m.emissiveIntensity = u.lift * 0.22;
    u.spineMat.emissiveIntensity = u.lift * 0.14;
  }
  placeOpenBook(raw > 0.1 ? 0.1 : raw);
  /* candles */
  let litCount = 0;
  head.getWorldPosition(headPos);
  const headScr = state === "lit" ? toScreen(headPos) : null;
  for (const c of candles) {
    c.flame.getWorldPosition(c.wick);
    if (c.lit) {
      litCount++;
      c.t += dt * sp;
      const f = 1 + 0.12 * Math.sin(c.t * 11) * Math.sin(c.t * 5.3);
      c.flame.scale.set(1, f, 1); c.flame.rotation.z = 0.08 * Math.sin(c.t * 3.7);
      c.light.intensity = 0.4 * f;
    } else if (headScr) {
      const s = toScreen(c.wick);
      const near = Math.hypot(s.x - headScr.x, s.y - headScr.y) < Math.max(18, roomEl.clientWidth * 0.018);
      c.dwell = near ? c.dwell + Math.min(raw, 0.3) : 0;
      if (c.dwell > 0.25) { c.lit = true; c.flame.visible = true; puff(c.wick, "#ffcf6e", 4, 0.05); }
    }
  }
  const nowAll = litCount === candles.length;
  if (nowAll !== allLit) { allLit = nowAll; setHint(); }
  hemi.intensity = 1.25 + (litCount / candles.length) * 0.2;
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
window.__library = {scene, camera, candles, matchbox, toScreen, strikerRect, bookGroups, propGroups, cells, shelf, renderer, tick, stop:() => renderer.setAnimationLoop(null)};
}
}
