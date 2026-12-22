#!/usr/bin/env node
/* 本2兔的书房 · 把自己的 epub 转成本地正文，只留在这台电脑上。
 * Turns your own .epub files into local text files for the reading room. Nothing leaves this computer:
 * the output folder library/local/ is ignored by git and is only read when the page is opened locally.
 *
 *   node tools/import-epubs.mjs <folder or .epub> [more…]
 *   node tools/import-epubs.mjs --book <book id> <file.epub>     (say which shelf book a file is)
 *
 * Each epub is matched to a book on the shelf by its title (metadata or file name). */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "library", "local");

function unzip(buf){
  let i = buf.length - 22;
  while (i >= 0 && buf.readUInt32LE(i) !== 0x06054b50) i--;
  if (i < 0) throw new Error("not a zip file");
  const n = buf.readUInt16LE(i + 10), files = new Map();
  let p = buf.readUInt32LE(i + 16);
  for (let k = 0; k < n && buf.readUInt32LE(p) === 0x02014b50; k++) {
    const method = buf.readUInt16LE(p + 10), size = buf.readUInt32LE(p + 20);
    const nl = buf.readUInt16LE(p + 28), el = buf.readUInt16LE(p + 30), cl = buf.readUInt16LE(p + 32), at = buf.readUInt32LE(p + 42);
    const name = buf.toString("utf8", p + 46, p + 46 + nl);
    files.set(name, () => {
      const start = at + 30 + buf.readUInt16LE(at + 26) + buf.readUInt16LE(at + 28);
      const data = buf.subarray(start, start + size);
      return method === 0 ? data : zlib.inflateRawSync(data);
    });
    p += 46 + nl + el + cl;
  }
  return files;
}
const NAMED = {amp:"&", lt:"<", gt:">", quot:'"', apos:"'", nbsp:" ", laquo:"«", raquo:"»", hellip:"…", mdash:"—", ndash:"–", rsquo:"’", lsquo:"‘", ldquo:"“", rdquo:"”", eacute:"é", egrave:"è", ecirc:"ê", agrave:"à", acirc:"â", ccedil:"ç", ocirc:"ô", ucirc:"û", ugrave:"ù", icirc:"î", iuml:"ï", oelig:"œ", OElig:"Œ", Eacute:"É", Agrave:"À", Ccedil:"Ç"};
const decode = s => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) =>
  e[0] === "#" ? String.fromCodePoint(e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : (NAMED[e] ?? m));
const BLOCK = new Set(["p", "h1", "h2", "h3", "h4", "h5", "h6", "li", "dt", "dd", "pre", "blockquote", "figcaption", "div", "section", "article", "ul", "ol", "dl", "body", "main", "header", "footer", "hr", "br"]);
/* one chapter file -> blocks: "\u0001…" is a heading, anything else a paragraph */
function blocksOf(src){
  src = src.replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style|head|svg|nav|sup|table|aside|figure)\b[\s\S]*?<\/\1\s*>/gi, "");
  const body = /<body[^>]*>([\s\S]*)<\/body>/i.exec(src); if (body) src = body[1];
  const out = []; let buf = "", head = false, last = 0, m;
  const flush = () => { const t = decode(buf).replace(/[\s\u00ad]+/g, " ").trim(); buf = ""; if (t) out.push((head ? "\u0001" : "") + t); };
  const re = /<(\/?)([a-zA-Z][\w:-]*)[^>]*>/g;
  while ((m = re.exec(src))) {
    buf += src.slice(last, m.index); last = re.lastIndex;
    const tag = m[2].toLowerCase().replace(/^.*:/, "");
    if (!BLOCK.has(tag)) continue;
    flush();
    if (/^h[1-6]$/.test(tag)) head = !m[1];
  }
  buf += src.slice(last); flush();
  return out;
}
const attr = (tag, name) => new RegExp(`\\b${name}\\s*=\\s*["']([^"']*)["']`, "i").exec(tag)?.[1];
function resolve(base, href){
  const parts = (base.includes("/") ? base.slice(0, base.lastIndexOf("/") + 1) : "").split("/").filter(Boolean);
  for (const seg of decodeURIComponent(href.split("#")[0]).split("/")) { if (seg === "..") parts.pop(); else if (seg && seg !== ".") parts.push(seg); }
  return parts.join("/");
}
function parseEpub(file){
  const zip = unzip(fs.readFileSync(file));
  const read = name => { const f = zip.get(name); if (!f) throw new Error("missing " + name); return f().toString("utf8"); };
  const opfPath = attr(/<rootfile\b[^>]*>/i.exec(read("META-INF/container.xml"))?.[0] || "", "full-path");
  if (!opfPath) throw new Error("no package file");
  const opf = read(opfPath);
  const meta = name => decode((new RegExp(`<(?:dc:)?${name}\\b[^>]*>([\\s\\S]*?)</(?:dc:)?${name}>`, "i").exec(opf)?.[1] || "").replace(/<[^>]+>/g, "")).trim();
  const items = new Map();
  for (const t of opf.match(/<(?:opf:)?item\b[^>]*>/gi) || []) items.set(attr(t, "id"), t);
  const blocks = [];
  for (const t of opf.match(/<(?:opf:)?itemref\b[^>]*>/gi) || []) {
    const item = items.get(attr(t, "idref"));
    if (!item || !/html/.test(attr(item, "media-type") || "")) continue;
    let part; try { part = blocksOf(read(resolve(opfPath, decode(attr(item, "href"))))); } catch { continue; }
    if (!part.length) continue;
    if (blocks.length) blocks.push("\u000c");
    blocks.push(...part);
  }
  if (!blocks.length) throw new Error("no text found");
  return {title: meta("title"), author: meta("creator"), file: path.basename(file), blocks};
}

/* the shelf, straight from the page's own data file */
const sandbox = {window: {}};
vm.runInNewContext(fs.readFileSync(path.join(root, "library", "books.js"), "utf8"), sandbox);
const BOOKS = sandbox.window.LIBRARY_BOOKS || [];
const norm = x => (x || "").toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]/gu, "");
function matchBook(tx){
  const hay = norm(tx.title) + "|" + norm(tx.file.replace(/\.epub$/i, ""));
  let best = null, len = 0;
  for (const b of BOOKS) for (const c of [b.original, ...(typeof b.title === "string" ? [b.title] : Object.values(b.title || {}))]) {
    const n = norm(c); if (n.length < (/[\u3040-\u9fff]/.test(n) ? 2 : 5)) continue;
    if (hay.includes(n) && n.length > len) { best = b; len = n.length; }
  }
  return best;
}
function* epubs(p){
  let st; try { st = fs.statSync(p); } catch { return; }
  if (st.isDirectory()) { let names = []; try { names = fs.readdirSync(p); } catch {} for (const n of names) yield* epubs(path.join(p, n)); }
  else if (/\.epub$/i.test(p)) yield p;
}

const args = process.argv.slice(2);
const forced = args[0] === "--book" ? BOOKS.find(b => b.id === args[1]) : null;
if (args[0] === "--book") { if (!forced) { console.log("no shelf book with the id " + args[1]); process.exit(1); } args.splice(0, 2); }
if (!args.length) { console.log("usage: node tools/import-epubs.mjs <folder or .epub> [more…]"); process.exit(1); }
fs.mkdirSync(outDir, {recursive: true});
const done = new Map();
for (const f of fs.readdirSync(outDir)) if (f.endsWith(".js") && f !== "index.js") done.set(f.slice(0, -3), "(already there)");
const fresh = new Set();
let miss = 0, bad = 0;
for (const a of args) for (const file of epubs(path.resolve(a))) {
  try {
    const tx = parseEpub(file), b = forced || matchBook(tx);
    if (!b) { miss++; continue; }
    if (fresh.has(b.id)) { console.log(`  skipped (the shelf book "${b.id}" already has a text): ${path.basename(file)}`); continue; }
    fs.writeFileSync(path.join(outDir, b.id + ".js"), `window.__libraryText(${JSON.stringify(b.id)}, ${JSON.stringify(tx)});\n`);
    fresh.add(b.id); done.set(b.id, path.basename(file));
    console.log(`✓ ${b.id}  ←  ${path.basename(file)}  (${tx.blocks.length} blocks)`);
  } catch (err) { bad++; console.log(`  could not read ${path.basename(file)}: ${err.message}`); }
}
fs.writeFileSync(path.join(outDir, "index.js"), `window.__libraryLocal(${JSON.stringify([...done.keys()])});\n`);
const missing = BOOKS.filter(b => !done.has(b.id)).map(b => b.id);
console.log(`\n${fresh.size} imported now, ${done.size} of ${BOOKS.length} shelf books have a text. ${miss} epub matched no shelf book, ${bad} unreadable.`);
if (missing.length) console.log("Still without a text: " + missing.join(", "));
