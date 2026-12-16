// Swordzine: Tabs, Ausgaben, Kalender, Artefakte. Inhalte kommen aus data/*.json.

const TABS = ["ausgaben", "kalender", "artefakte"];
const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const MON_KURZ = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];
const TAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const parseDate = (iso) => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d); };
const todayIso = () => { const t = new Date(); return [t.getFullYear(), String(t.getMonth() + 1).padStart(2, "0"), String(t.getDate()).padStart(2, "0")].join("-"); };

async function load(name) {
  const res = await fetch(`data/${name}.json`, { cache: "no-cache" });
  if (!res.ok) throw new Error(`${name}.json: ${res.status}`);
  return res.json();
}

// ---------- Tabs ----------
function showTab() {
  if (location.hash === "#pinnwand") history.replaceState(null, "", "#artefakte"); // alter Link
  const id = TABS.includes(location.hash.slice(1)) ? location.hash.slice(1) : TABS[0];
  for (const t of TABS) document.getElementById(`tab-${t}`).classList.toggle("active", t === id);
  for (const a of document.querySelectorAll(".tabs a")) {
    if (a.dataset.tab === id) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  }
}
window.addEventListener("hashchange", showTab);
showTab();

// ---------- Ausgaben ----------
async function renderAusgaben() {
  const el = document.getElementById("ausgaben-liste");
  try {
    const list = (await load("ausgaben")).sort((a, b) => b.nummer - a.nummer);
    el.innerHTML = list.map((a, i) => `
      <article class="issue">
        <button class="cover" type="button" data-issue="${i}" aria-label="Nº ${esc(a.nummer)} online lesen">
          <img src="${esc(a.seiten[0])}" alt="Cover von Swordzine Nº ${esc(a.nummer)}" loading="lazy">
        </button>
        <div>
          <h3>Nº ${esc(a.nummer)} &nbsp;·&nbsp; ${esc(a.titel)}</h3>
          <p class="meta">${esc(a.erschienen)}</p>
          <p>${esc(a.beschreibung)}</p>
          ${a.inhalt?.length ? `<ul>${a.inhalt.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
          <button class="btn" type="button" data-issue="${i}">Online lesen</button>
          ${a.pdf ? `<a class="btn ghost" href="${esc(a.pdf)}" download>PDF herunterladen</a>` : ""}
        </div>
      </article>`).join("") || `<p class="empty">Noch keine Ausgaben.</p>`;
    el.querySelectorAll("[data-issue]").forEach((b) => b.addEventListener("click", () => openReader(list[b.dataset.issue])));
  } catch (e) {
    el.innerHTML = `<p class="empty">Ausgaben konnten nicht geladen werden.</p>`;
    console.error(e);
  }
}

// ---------- Leser ----------
const dlg = document.getElementById("leser");
const img = document.getElementById("leser-bild");
let pages = [], page = 0;
function showPage() {
  img.src = pages[page];
  img.alt = `Seite ${page + 1}`;
  document.getElementById("leser-seite").textContent = `Seite ${page + 1} / ${pages.length}`;
  document.getElementById("leser-zurueck").disabled = page === 0;
  document.getElementById("leser-weiter").disabled = page === pages.length - 1;
  if (pages[page + 1]) new Image().src = pages[page + 1]; // vorladen
}
function openReader(a) { pages = a.seiten; page = 0; showPage(); dlg.showModal(); }
const turn = (d) => { const n = page + d; if (n >= 0 && n < pages.length) { page = n; showPage(); } };
document.getElementById("leser-zurueck").onclick = () => turn(-1);
document.getElementById("leser-weiter").onclick = () => turn(1);
document.getElementById("leser-zu").onclick = () => dlg.close();
img.onclick = (e) => turn(e.offsetX < img.clientWidth / 2 ? -1 : 1);
dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
dlg.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") turn(-1);
  if (e.key === "ArrowRight") turn(1);
});

// ---------- Kalender ----------
async function renderKalender() {
  const el = document.getElementById("kalender-liste");
  try {
    const all = (await load("gigs")).sort((a, b) => a.datum.localeCompare(b.datum));
    const today = todayIso();
    const upcoming = all.filter((g) => g.datum >= today);
    let html = "", lastMonth = "";
    for (const g of upcoming) {
      const d = parseDate(g.datum);
      const month = `${MONATE[d.getMonth()]} ${d.getFullYear()}`;
      if (month !== lastMonth) { html += `<h3 class="month">${month}</h3>`; lastMonth = month; }
      const info = [g.ort, g.genre].filter(Boolean).map(esc).join(" &nbsp;◆&nbsp; ");
      const bands = g.link ? `<a href="${esc(g.link)}">${esc(g.bands)}</a>` : esc(g.bands);
      html += `
        <div class="gig">
          <div class="date">${TAGE[d.getDay()]}<b>${String(d.getDate()).padStart(2, "0")}</b>${MON_KURZ[d.getMonth()]}</div>
          <div><p class="bands">${bands}</p><p class="info">${info}</p></div>
        </div>`;
    }
    el.innerHTML = html || `<p class="empty">Gerade keine Gigs eingetragen. Kennt ihr welche? Schreibt mir!</p>`;
  } catch (e) {
    el.innerHTML = `<p class="empty">Kalender konnte nicht geladen werden.</p>`;
    console.error(e);
  }
}

// ---------- Artefakte ----------
async function renderArtefakte() {
  const el = document.getElementById("artefakte-liste");
  try {
    // Älteste zuerst nummerieren (Nº 001 = erstes Artefakt), dann neueste oben anzeigen.
    const list = (await load("artefakte"))
      .sort((a, b) => a.datum.localeCompare(b.datum))
      .map((p, i) => ({ ...p, nr: String(i + 1).padStart(3, "0") }))
      .reverse();
    el.innerHTML = list.map((p) => {
      const d = parseDate(p.datum);
      return `
        <article class="relic">
          <p class="relic-kopf"><span>Artefakt Nº ${p.nr}</span>${p.art ? `<span>${esc(p.art)}</span>` : ""}</p>
          ${p.titel ? `<h3>${esc(p.titel)}</h3>` : ""}
          ${p.bild ? `<img src="${esc(p.bild)}" alt="${esc(p.bildtext || p.titel || "")}" loading="lazy">` : ""}
          ${p.text ? `<p>${esc(p.text)}</p>` : ""}
          ${p.link ? `<p><a href="${esc(p.link)}">${esc(p.linktext || p.link)}</a></p>` : ""}
          ${p.youtube ? `<div class="yt" data-id="${esc(p.youtube)}">
            <p>Video von YouTube. Beim Abspielen werden Daten (u. a. deine IP-Adresse) an Google/YouTube übertragen. <a href="impressum.html">Datenschutz</a></p>
            <button type="button" class="btn">▶ Video laden</button>
            <p class="yt-direkt"><a href="https://www.youtube.com/watch?v=${esc(p.youtube)}" rel="noopener">oder direkt auf YouTube ansehen</a></p>
          </div>` : ""}
          <p class="von">${p.von ? `Dargebracht von ${esc(p.von)} · ` : ""}${d.getDate()}. ${MONATE[d.getMonth()]} ${d.getFullYear()}</p>
        </article>`;
    }).join("") || `<p class="empty">Die Schatzkammer ist noch leer.</p>`;
    // YouTube erst nach Klick laden (Zwei-Klick-Lösung, DSGVO)
    el.querySelectorAll(".yt button").forEach((btn) => btn.addEventListener("click", () => {
      const box = btn.closest(".yt");
      const id = encodeURIComponent(box.dataset.id);
      box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1" title="YouTube-Video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
      box.classList.add("geladen");
    }));
  } catch (e) {
    el.innerHTML = `<p class="empty">Artefakte konnten nicht geladen werden.</p>`;
    console.error(e);
  }
}

renderAusgaben();
renderKalender();
renderArtefakte();
