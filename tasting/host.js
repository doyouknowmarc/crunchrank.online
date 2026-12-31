import { BAGS, CRIT } from "./bags.js";

const app = document.getElementById("app"), KEY = "crunchrank-host";
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const de = (n) => n == null ? "–" : n.toFixed(1).replace(".", ",");
let key = location.hash.slice(1), data = null, note = "";
try { if (key) localStorage.setItem(KEY, key); else key = localStorage.getItem(KEY) || ""; } catch { /* keep it for this visit */ }
history.replaceState(null, "", location.pathname);

const link = (b) => `${location.origin}/?t=${encodeURIComponent(data.join)}${b ? "&b=" + b.id : ""}`;
const qr = (url) => { const q = qrcode(0, "M"); q.addData(url); q.make(); return q.createSvgTag({ cellSize: 4, margin: 8, scalable: true }); };

async function load(action, id) {
  try {
    const r = await fetch("/api/host", { method: action ? "POST" : "GET", headers: { "x-key": key, ...(action ? { "Content-Type": "application/json" } : {}) }, body: action ? JSON.stringify({ action, id }) : undefined });
    if (r.status === 403) { data = null; app.innerHTML = `<section class="panel"><h1>Host-Bereich</h1><p>Öffne diese Seite über deinen Host-Link.</p></section>`; return; }
    const d = await r.json();
    if (!r.ok) throw new Error(d.error);
    data = d; note = action === "publish" ? "Veröffentlicht. Auf crunchrank.online spätestens in etwa fünf Minuten zu sehen." : action === "unpublish" ? "Zurückgezogen. Auf crunchrank.online dauert das bis zu fünf Minuten." : "";
  } catch (e) { note = e.message === "empty" ? "Es gibt noch keine Bewertung zum Veröffentlichen." : "Das hat nicht geklappt. Prüfe die Verbindung und versuche es noch einmal."; }
  draw();
}
function frame() {
  app.innerHTML = `<div class="top noprint"><span class="mark">crunchrank Tasting</span><button class="btn quiet small" data-do="reload">Aktualisieren</button></div>
    <section class="panel"><h1>Links für die Gäste</h1><p class="noprint">Der erste Link reicht für alles: Darüber bewertet jede Person alle sieben Packungen und rankt sie. Die Links darunter öffnen direkt eine Packung, zum Beispiel als QR-Code neben der Schüssel.</p>
      <div class="actions noprint"><button class="btn" data-copy="">Gäste-Link kopieren</button><button class="btn quiet" data-share="" ${navigator.share ? "" : "hidden"}>Gäste-Link teilen</button><button class="btn quiet" data-do="print">QR-Codes drucken</button><span class="save" id="copied" role="status"></span></div>
      <div class="qrs"><div class="qr">${qr(link())}<b>Alle Packungen</b></div>${BAGS.map((b) => `<div class="qr">${qr(link(b))}<img src="bags/${b.id}.webp" alt=""><b>${esc(b.brand + " " + b.name)}</b><button class="btn quiet small noprint" data-copy="${b.id}">Link kopieren</button></div>`).join("")}</div></section>
    <div id="live" class="noprint" style="display:grid;gap:1.1rem"></div>`;
}
function draw() {
  if (!data) { app.innerHTML = `<section class="panel"><p class="error">${esc(note)}</p><button class="btn" data-do="reload">Noch einmal versuchen</button></section>`; return; }
  if (!document.getElementById("live")) frame();
  const a = data.averages, v = data.votes;
  const total = (b) => a[b.id] ? (a[b.id].taste + a[b.id].crunch) / 2 : -1;
  const list = BAGS.slice().sort((x, y) => (a[x.id]?.place ?? 99) - (a[y.id]?.place ?? 99) || total(y) - total(x));
  const notes = v.flatMap((p) => BAGS.filter((b) => p.ratings[b.id]?.note).map((b) => `<li><b>${esc(b.brand + " " + b.name)}</b>, ${esc(p.name)}: ${esc(p.ratings[b.id].note)}</li>`));
  document.getElementById("live").innerHTML = `
    <section class="panel"><h2>Zwischenstand</h2><div class="scroll"><table><thead><tr><th>Packung</th><th>Ø Platz</th>${CRIT.map((k) => `<th>${k.label}</th>`).join("")}<th>Stimmen</th></tr></thead>
      <tbody>${list.map((b) => `<tr><td>${esc(b.brand + " " + b.name)}</td><td>${de(a[b.id]?.place)}</td>${CRIT.map((k) => `<td>${de(a[b.id]?.[k.key])}</td>`).join("")}<td>${a[b.id]?.n || 0}</td></tr>`).join("")}</tbody></table></div>
      <p class="mute">${data.published ? `Veröffentlicht am ${new Date(data.published.at).toLocaleString("de-AT")} mit ${data.published.people} Personen. Spätere Stimmen erscheinen erst, wenn du noch einmal veröffentlichst.` : "Noch nicht veröffentlicht. Die Gäste sehen den Zwischenstand nicht."}</p>
      <div class="actions"><button class="btn" data-do="publish">${data.published ? "Neuen Stand veröffentlichen" : "Auf crunchrank.online veröffentlichen"}</button>${data.published ? '<button class="btn quiet" data-do="unpublish">Zurückziehen</button>' : ""}<button class="btn quiet" data-do="csv" ${v.length ? "" : "disabled"}>Als CSV laden</button></div>
      <p class="save" role="status">${esc(note)}</p></section>
    <section class="panel"><h2>Wer macht mit? (${v.length})</h2>${v.length ? `<div class="scroll"><table><thead><tr><th>Name</th><th>Bewertet</th><th>Ranking</th><th></th></tr></thead><tbody>${v.map((p) => `<tr><td>${esc(p.name)}</td><td>${Object.keys(p.ratings).length} von ${BAGS.length}</td><td>${p.ranking ? "fertig" : "offen"}</td><td><button class="btn quiet small" data-remove="${p.id}" data-name="${esc(p.name)}">Entfernen</button></td></tr>`).join("")}</tbody></table></div>` : "<p>Noch niemand. Sobald jemand die erste Packung bewertet, steht der Name hier.</p>"}</section>
    ${notes.length ? `<section class="panel"><h2>Kommentare</h2><ul class="notes">${notes.join("")}</ul></section>` : ""}`;
}
function csv() {
  // a leading apostrophe keeps spreadsheets from running a name or note as a formula
  const cell = (x) => `"${String(x ?? "").replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`;
  const rows = [["Name", "Packung", ...CRIT.map((k) => k.label), "Platz", "Kommentar"]];
  data.votes.forEach((p) => BAGS.forEach((b) => { const r = p.ratings[b.id]; if (r) rows.push([p.name, b.brand + " " + b.name, ...CRIT.map((k) => r[k.key]), p.ranking ? p.ranking.indexOf(b.id) + 1 : "", r.note]); }));
  const el = document.createElement("a"); el.href = URL.createObjectURL(new Blob(["\ufeff" + rows.map((r) => r.map(cell).join(";")).join("\r\n")], { type: "text/csv" }));
  el.download = "crunchrank-tasting.csv"; el.click(); setTimeout(() => URL.revokeObjectURL(el.href), 4000);
}
app.addEventListener("click", async (e) => {
  const t = e.target.closest("button"); if (!t) return;
  const d = t.dataset, bag = BAGS.find((b) => b.id === (d.copy || d.share));
  if ("copy" in d) { const url = link(bag), say = document.getElementById("copied"); try { await navigator.clipboard.writeText(url); say.textContent = "Kopiert: " + (bag ? bag.brand + " " + bag.name : "Gäste-Link"); } catch { say.textContent = url; } }
  else if ("share" in d) navigator.share({ title: "crunchrank Tasting", text: "Bewerte mit uns die Chips:", url: link(bag) }).catch(() => {});
  else if (d.remove) { if (confirm(`Alle Bewertungen von ${d.name} entfernen?`)) load("remove", d.remove); }
  else if (d.do === "print") print();
  else if (d.do === "csv") csv();
  else if (d.do === "reload") load();
  else if (d.do) { t.disabled = true; load(d.do); }
});
load();
setInterval(() => { if (data && !document.hidden) load(); }, 30000);
