/* 本2兔的书房 · reads an .epub in the browser and keeps its text on this device only.
 * Nothing is uploaded: the file is unzipped and parsed here, and the text is stored in IndexedDB.
 * window.LibraryEpub = { parse(file), put(id, text), get(id), keys() } */
(() => {
const dec = new TextDecoder();
async function inflate(u8){
  const s = new Blob([u8]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(s).arrayBuffer());
}
/* minimal zip reader: central directory -> name => () => Promise<Uint8Array> */
function unzip(buf){
  const dv = new DataView(buf), u8 = new Uint8Array(buf);
  let i = buf.byteLength - 22;
  while (i >= 0 && dv.getUint32(i, true) !== 0x06054b50) i--;
  if (i < 0) throw new Error("not a zip file");
  const n = dv.getUint16(i + 10, true), files = new Map();
  let p = dv.getUint32(i + 16, true);
  for (let k = 0; k < n && dv.getUint32(p, true) === 0x02014b50; k++) {
    const method = dv.getUint16(p + 10, true), size = dv.getUint32(p + 20, true);
    const nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), at = dv.getUint32(p + 42, true);
    const name = dec.decode(u8.subarray(p + 46, p + 46 + nl));
    files.set(name, async () => {
      const start = at + 30 + dv.getUint16(at + 26, true) + dv.getUint16(at + 28, true);
      const data = u8.subarray(start, start + size);
      return method === 0 ? data : inflate(data);
    });
    p += 46 + nl + el + cl;
  }
  return files;
}
const xml = (s, type) => new DOMParser().parseFromString(s, type);
const byTag = (doc, name) => [...doc.getElementsByTagName("*")].filter(e => e.localName === name);
function resolve(base, href){
  const parts = (base.includes("/") ? base.slice(0, base.lastIndexOf("/") + 1) : "").split("/").filter(Boolean);
  for (const seg of decodeURIComponent(href.split("#")[0]).split("/")) { if (seg === "..") parts.pop(); else if (seg && seg !== ".") parts.push(seg); }
  return parts.join("/");
}
const SKIP = new Set(["script", "style", "head", "nav", "svg", "math", "img", "image", "figure", "table", "aside", "sup"]);
const LEAF = new Set(["p", "h1", "h2", "h3", "h4", "h5", "h6", "li", "dt", "dd", "pre", "blockquote", "figcaption"]);
const BLOCK = new Set([...LEAF, "div", "section", "article", "ul", "ol", "dl", "body", "main", "header", "footer", "hr"]);
const clean = s => s.replace(/[ \t\r\f\v\u00ad]+/g, " ").replace(/ ?\n ?/g, "\n").trim();
/* the text of a block, with <br> kept as a line break */
function textOf(el){
  let out = "";
  (function walk(n){
    for (const c of n.childNodes) {
      if (c.nodeType === 3) out += c.nodeValue.replace(/\s+/g, " ");
      else if (c.nodeType === 1) { const t = c.localName; if (t === "br") out += "\n"; else if (!SKIP.has(t)) walk(c); }
    }
  })(el);
  return clean(out);
}
/* one chapter file -> blocks: "\u0001…" is a heading, anything else a paragraph */
function blocksOf(body){
  const out = [];
  const push = (t, head) => { for (const line of t.split("\n")) if (line.trim()) out.push((head ? "\u0001" : "") + line.trim()); };
  (function walk(el){
    const t = el.localName;
    if (SKIP.has(t)) return;
    const hasBlockChild = [...el.children].some(c => BLOCK.has(c.localName));
    if (LEAF.has(t) && !hasBlockChild) { push(textOf(el), /^h[1-6]$/.test(t)); return; }
    if (!hasBlockChild) { push(textOf(el), false); return; }
    let loose = "";
    const flush = () => { if (loose.trim()) push(clean(loose), false); loose = ""; };
    for (const c of el.childNodes) {
      if (c.nodeType === 3) loose += c.nodeValue.replace(/\s+/g, " ");
      else if (c.nodeType === 1) { if (BLOCK.has(c.localName)) { flush(); walk(c); } else if (c.localName === "br") loose += "\n"; else if (!SKIP.has(c.localName)) loose += textOf(c); }
    }
    flush();
  })(body);
  return out;
}
/* -> {title, author, blocks}; "\u000c" in blocks starts a new page (a new chapter file) */
async function parse(file){
  const zip = unzip(await file.arrayBuffer());
  const read = async name => { const f = zip.get(name); if (!f) throw new Error("missing " + name); return dec.decode(await f()); };
  const container = xml(await read("META-INF/container.xml"), "application/xml");
  const opfPath = byTag(container, "rootfile")[0]?.getAttribute("full-path");
  if (!opfPath) throw new Error("no package file");
  const opf = xml(await read(opfPath), "application/xml");
  const meta = name => clean(byTag(opf, name)[0]?.textContent || "");
  const items = new Map(byTag(opf, "item").map(e => [e.getAttribute("id"), e]));
  const blocks = [];
  for (const ref of byTag(opf, "itemref")) {
    const item = items.get(ref.getAttribute("idref"));
    if (!item || !/html/.test(item.getAttribute("media-type") || "")) continue;
    let src; try { src = await read(resolve(opfPath, item.getAttribute("href"))); } catch { continue; }
    let doc = xml(src, "application/xhtml+xml");
    if (doc.getElementsByTagName("parsererror").length || !doc.body) doc = xml(src, "text/html");
    const part = doc.body ? blocksOf(doc.body) : [];
    if (!part.length) continue;
    if (blocks.length) blocks.push("\u000c");
    blocks.push(...part);
  }
  if (!blocks.length) throw new Error("no text found");
  return {title: meta("title"), author: meta("creator"), file: file.name, blocks};
}

/* ---- storage on this device ---- */
let dbp = null;
const db = () => dbp ||= new Promise((ok, no) => {
  const r = indexedDB.open("bentootoo-library", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("texts");
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
const tx = async (mode, fn) => { const d = await db(); return new Promise((ok, no) => { const r = fn(d.transaction("texts", mode).objectStore("texts")); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); };
window.LibraryEpub = {
  parse,
  put: (id, text) => tx("readwrite", s => s.put(text, id)),
  get: id => tx("readonly", s => s.get(id)),
  keys: () => tx("readonly", s => s.getAllKeys())
};
})();
