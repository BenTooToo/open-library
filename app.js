{
const BOOKS = window.LIBRARY_BOOKS || [];
const CFG = window.LIBRARY_CONFIG || {};
const UI = {
  zh:{title:"赛博图书馆",sub:"{o}的书架：推荐书单、评价与资源。",count:n=>`共 ${n} 本`,
      hint:"把鼠标移到书上，点击翻开。",back:"← 返回主页",author:"作者",summary:"一句话简介",
      note:"{o}写道",review:"{o}的详细评价",res:"资源下载",none:"暂无资源",sample:"示例条目",close:"关闭"},
  en:{title:"Cyber Library",sub:"{o}'s shelf: recommended reads, reviews and resources.",count:n=>`${n} book${n==1?"":"s"}`,
      hint:"Hover over a book, click to open it.",back:"← Back to home",author:"by",summary:"In one line",
      note:"{o} writes",review:"{o}'s full review",res:"Resources",none:"No resources yet",sample:"Sample entry",close:"Close"},
  fr:{title:"Cyber Bibliothèque",sub:"L'étagère de {o} : lectures conseillées, critiques et ressources.",count:n=>`${n} livre${n>1?"s":""}`,
      hint:"Survole un livre, clique pour l'ouvrir.",back:"← Retour à l'accueil",author:"de",summary:"En une phrase",
      note:"{o} écrit",review:"La critique de {o}",res:"Ressources",none:"Pas encore de ressources",sample:"Entrée d'exemple",close:"Fermer"}
};
const $ = id => document.getElementById(id);
const store = { get(k){try{return localStorage.getItem(k)}catch{return null}}, set(k,v){try{localStorage.setItem(k,v)}catch{}} };

let lang = store.get("cyberlib-lang") || CFG.defaultLang ||
  ((navigator.language||"").slice(0,2) in UI ? navigator.language.slice(0,2) : "zh");
if(!UI[lang]) lang = "zh";
let current = null;

const pick = f => !f ? "" : typeof f === "string" ? f : (f[lang] ?? f.zh ?? f.en ?? f.fr ?? "");
const owner = () => pick(CFG.owner) || "本2兔";
const t = k => UI[lang][k].replace("{o}", owner());

function renderShelf(){
  const shelf = $("shelf");
  shelf.innerHTML = "";
  BOOKS.forEach(b => {
    const slot = document.createElement("div");
    slot.className = "slot";
    const btn = document.createElement("button");
    btn.className = "book";
    btn.style.setProperty("--c", b.color || "#00f0ff");
    btn.style.width = (b.thick || 44) + "px";
    btn.style.height = `calc((var(--row) - var(--ledge) - 22px) * ${b.height || 0.9})`;
    const s = document.createElement("span");
    s.textContent = pick(b.title);
    btn.append(s);
    btn.setAttribute("aria-label", `${pick(b.title)} · ${pick(b.author)}`);
    btn.addEventListener("click", () => open(b));
    slot.append(btn);
    shelf.append(slot);
  });
}

function renderUI(){
  document.documentElement.lang = lang === "zh" ? "zh-CN" : lang;
  document.title = t("title");
  $("h-title").textContent = t("title");
  $("h-sub").textContent = t("sub");
  $("h-meta").textContent = UI[lang].count(BOOKS.length);
  $("hint").textContent = t("hint");
  $("back").textContent = t("back");
  if(CFG.homeUrl) $("back").href = CFG.homeUrl;
  $("d-close").setAttribute("aria-label", t("close"));
  for(const b of document.querySelectorAll(".langs button"))
    b.setAttribute("aria-pressed", b.dataset.lang === lang);
  renderShelf();
  if(current) fill(current);
}

function fill(b){
  $("d-cover").style.setProperty("--c", b.color || "#00f0ff");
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
  if(!res.length){ const li = document.createElement("li"); li.className="none"; li.textContent = t("none"); ul.append(li); }
  res.forEach(r => {
    const li = document.createElement("li"), a = document.createElement("a");
    a.href = r.url || "#"; a.textContent = "↓ " + pick(r.label);
    if(/^https?:/.test(a.getAttribute("href"))){ a.target = "_blank"; a.rel = "noopener"; }
    li.append(a); ul.append(li);
  });
}

function open(b){
  current = b; fill(b);
  const d = $("dlg");
  if(!d.open) d.showModal();
  d.scrollTop = 0;
  if(location.hash !== "#" + b.id) history.replaceState(null, "", "#" + b.id);
}
function close(){ $("dlg").close(); }

$("dlg").addEventListener("close", () => {
  current = null;
  if(location.hash) history.replaceState(null, "", location.pathname + location.search);
});
$("dlg").addEventListener("click", e => { if(e.target === e.currentTarget) close(); });
$("d-close").addEventListener("click", close);
for(const nav of document.querySelectorAll(".langs")) nav.addEventListener("click", e => {
  const l = e.target.closest("button")?.dataset.lang;
  if(l && UI[l]){ lang = l; store.set("cyberlib-lang", l); renderUI(); }
});
function fromHash(){
  const b = BOOKS.find(x => "#" + x.id === location.hash);
  if(b) open(b);
}
window.addEventListener("hashchange", fromHash);

renderUI();
fromHash();
}
