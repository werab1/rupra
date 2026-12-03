/* Filka – jádro: data, uložený stav, pomocné funkce, směrování a rozvržení. */
(function () {
"use strict";
const D = Filka.d;
const F = Filka;

/* ---------- pomocné funkce ---------- */
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
F.esc = esc;
F.$ = (sel, el = document) => el.querySelector(sel);
F.$$ = (sel, el = document) => [...el.querySelectorAll(sel)];
// dělí text na věty: jen za . ! ? … následovanými mezerou a velkým písmenem (ne „ve 2. a 3. století“, ne iniciály „N.“)
const VELKE = "A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽÖÜ";
const DELIC = new RegExp(`(?<=[.!?…][“"»)]?)(?<!(?:^|\\s)[${VELKE}]\\.)\\s+(?=[„"«(]?[${VELKE}])`, "u");
F.vety = text => String(text || "").split(DELIC).map(s => s.trim()).filter(Boolean);
F.cz = (n, a, b, c) => n === 1 ? a : (n >= 2 && n <= 4 ? b : c);
F.datum = t => new Date(t).toLocaleDateString("cs-CZ", { day: "numeric", month: "long", year: "numeric" });
F.dnes = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
F.den = 86400000;
F.zamichej = (pole, semeno) => { // deterministické míchání podle semene (aby se pořadí nepřeskupovalo při překreslení)
  const a = pole.slice(); let s = 0; for (const ch of String(semeno)) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  for (let i = a.length - 1; i > 0; i--) { s = (s * 1103515245 + 12345) >>> 0; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

/* ---------- ikony ---------- */
const P = {
  domu: '<path d="M4 11l8-6 8 6v8h-5v-5H9v5H4z"/>',
  temata: '<path d="M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z"/>',
  knihy: '<path d="M5 5h5a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H5zM19 5h-5a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h5z"/>',
  denik: '<path d="M7 4h10v16H7zM10 9h4M10 13h4"/>',
  napoveda: '<path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.4M12 17.5h.01"/>',
  hledat: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
  fokus: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  play: '<path d="M8 5l11 7-11 7z"/>',
  zpet: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  dal: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  seznam: '<path d="M5 7h14M5 12h14M5 17h9"/>',
  zarovka: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  schema: '<circle cx="6" cy="7" r="2"/><circle cx="18" cy="7" r="2"/><circle cx="12" cy="17" r="2"/><path d="M7.5 8.5l3.5 7M16.5 8.5l-3.5 7"/>',
  kniha: '<path d="M6 4h11v16H6zM9 4v16"/>',
  opak: '<path d="M4 12a8 8 0 0 1 14-5l2-2v6h-6l2-2a5.5 5.5 0 1 0 1.5 5"/>',
  osa: '<path d="M12 3v18M8 7h4M12 12h5M8 17h4"/>',
  mapa: '<circle cx="12" cy="12" r="2.5"/><circle cx="5" cy="6" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 7.3l3 3M17 7.3l-3 3M7 16.7l3-3M17 16.7l-3-3"/>',
  dialog: '<path d="M4 5h11v8H8l-4 3zM10 16h6l4 3v-8h-3"/>',
  vahy: '<path d="M12 4v16M6 20h12M5 8h14M5 8l-3 6h6zM19 8l-3 6h6z"/>',
  pero: '<path d="M4 20l4-1 11-11-3-3L5 16zM14 6l3 3"/>',
  citat: '<path d="M7 7h4v4c0 3-2 5-4 5M14 7h4v4c0 3-2 5-4 5"/>',
  otaz: '<circle cx="12" cy="12" r="8"/><path d="M10 10a2 2 0 1 1 2.7 1.9c-.4.2-.7.6-.7 1.1v.5M12 16h.01"/>',
  nast: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
  zaloha: '<path d="M12 4v11M7 10l5 5 5-5M5 19h14"/>',
  srdce: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
  hvezda: '<path d="M12 4l2.4 5 5.6.7-4.1 3.8 1 5.5L12 16.4 7.1 19l1-5.5L4 9.7 9.6 9z"/>',
  ven: '<path d="M14 5h5v5M19 5l-8 8M17 14v5H5V7h5"/>',
  smazat: '<path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/>',
  zavrit: '<path d="M6 6l12 12M18 6L6 18"/>'
};
F.ikona = (k, barva = "", vel = "") => `<span class="orb ${barva} ${vel}" aria-hidden="true"><svg viewBox="0 0 24 24">${P[k] || ""}</svg></span>`;
F.ik = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${P[k] || ""}</svg>`;

/* ---------- indexy obsahu ---------- */
const temata = {};
D.myslitele.forEach(m => temata[m.id] = Object.assign({ typ: "myslitel", nazev: m.jmeno }, m));
D.pojmy.forEach(p => temata[p.id] = Object.assign({ typ: "pojem" }, p));
const okruhy = {}; D.okruhy.forEach(o => okruhy[o.id] = o);
const obdobi = {}; D.obdobi.forEach(o => obdobi[o.id] = o);
const poradi = []; // globální doporučené pořadí
D.obdobi.forEach(ob => D.okruhy.filter(o => o.obdobi === ob.id).forEach(o => o.poradi.forEach(id => {
  if (temata[id]) { temata[id].okruh = o.id; poradi.push(id); }
})));
const knihy = {}; D.knihy.forEach(k => knihy[k.id] = k);
F.temata = temata; F.okruhy = okruhy; F.obdobi = obdobi; F.poradi = poradi; F.knihy = knihy;
F.kratkeJmeno = t => {
  if (!t) return "";
  if (t.typ === "pojem") return t.nazev;
  const z = { "georg-wilhelm-friedrich-hegel": "Hegel" };
  return z[t.id] || t.jmeno.replace(/\s*\(.*\)$/, "");
};
F.obrazek = id => (D.obrazky || {})[id] || null;

/* ---------- uložený stav ---------- */
const KLIC = "filka-v1";
const vychozi = () => ({ verze: 1, hotovo: {}, srs: {}, denik: [], knihy: {}, posledni: null,
  nast: { vzhled: "auto", pismo: "normal", pohyb: "auto", uvodVideno: false } });
let stav = vychozi();
F.ukladaniFunguje = true;
try {
  const t = "__filka_test__"; localStorage.setItem(t, "1"); localStorage.removeItem(t);
  const ulozeny = JSON.parse(localStorage.getItem(KLIC) || "null");
  if (ulozeny && typeof ulozeny === "object") stav = Object.assign(vychozi(), ulozeny, { nast: Object.assign(vychozi().nast, ulozeny.nast || {}) });
} catch (e) { F.ukladaniFunguje = false; }
F.stav = () => stav;
F.uloz = () => {
  if (!F.ukladaniFunguje) return false;
  try { localStorage.setItem(KLIC, JSON.stringify(stav)); return true; }
  catch (e) { F.ukladaniFunguje = false; F.vykresli(); return false; }
};
F.nahradStav = novy => { stav = Object.assign(vychozi(), novy, { nast: Object.assign(vychozi().nast, novy.nast || {}) }); F.uloz(); F.pouzijNastaveni(); };

F.jeHotovo = id => !!stav.hotovo[id];
F.oznacHotovo = id => {
  if (!stav.hotovo[id]) stav.hotovo[id] = Date.now();
  if (!stav.srs[id]) stav.srs[id] = { krok: 0, kdy: F.dnes() + F.den };
  F.uloz();
};
const INTERVALY = [1, 3, 7, 16, 35, 80];
// všechny otázky k tématu: hlavní (otazky.js) + další (otazky-navic-*.js); první možnost v „navíc“ je správná
F.otazkyTematu = id => {
  const out = [];
  if (D.otazky && D.otazky[id]) out.push(D.otazky[id]);
  ((D.otazkyNavic || {})[id] || []).forEach(q => out.push({ otazka: q.o, moznosti: q.m, spravne: 0, proc: q.p }));
  return out;
};
F.opakovatNyni = () => Object.keys(stav.srs).filter(id => temata[id] && F.otazkyTematu(id).length && stav.srs[id].kdy <= Date.now());
F.vysledekOpakovani = (id, dobre) => {
  const z = stav.srs[id] || { krok: 0 };
  const krok = dobre ? Math.min(z.krok + 1, INTERVALY.length - 1) : 0;
  stav.srs[id] = { krok, kdy: F.dnes() + INTERVALY[krok] * F.den };
  F.uloz();
};
F.dalsiTema = (po) => {
  // další nepřečtené téma: nejdřív v pořadí za "po", jinak od začátku
  const start = po ? poradi.indexOf(po) + 1 : 0;
  for (let i = 0; i < poradi.length; i++) { const id = poradi[(start + i) % poradi.length]; if (!stav.hotovo[id]) return id; }
  return null;
};
F.pokracovat = () => {
  if (stav.posledni && temata[stav.posledni] && !stav.hotovo[stav.posledni]) return stav.posledni;
  return F.dalsiTema(stav.posledni);
};
F.pocetHotovych = (ids = poradi) => ids.filter(id => stav.hotovo[id]).length;

/* ---------- nastavení ---------- */
F.pouzijNastaveni = () => {
  const r = document.documentElement, n = stav.nast;
  if (n.vzhled === "auto") r.removeAttribute("data-theme"); else r.setAttribute("data-theme", n.vzhled === "tmavy" ? "dark" : "light");
  r.setAttribute("data-pismo", n.pismo);
  if (n.pohyb === "auto") r.removeAttribute("data-pohyb"); else r.setAttribute("data-pohyb", n.pohyb);
};

/* ---------- slovníček ---------- */
const gl = [];
(D.slovnicek || []).forEach((s, i) => s.tvary.forEach(t => gl.push({ t, i })));
gl.sort((a, b) => b.t.length - a.t.length);
const pismena = "A-Za-zÀ-ž";
const glRe = gl.length ? new RegExp(`(^|[^${pismena}])(${gl.map(g => g.t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?![${pismena}])`, "gi") : null;
F.sGlosy = (text, pouzite) => {
  // vrátí HTML; první výskyt každého hesla na stránce se označí tlačítkem
  let html = esc(text);
  if (!glRe) return html;
  return html.replace(glRe, (cele, pred, slovo) => {
    const g = gl.find(x => x.t === slovo.toLowerCase());
    if (!g || pouzite.has(g.i)) return cele;
    pouzite.add(g.i);
    return `${pred}<button type="button" class="gl" data-gl="${g.i}" aria-label="${esc(slovo)} – vysvětlení pojmu">${slovo}</button>`;
  });
};
document.addEventListener("click", e => {
  const b = e.target.closest(".gl");
  const stara = F.$(".bublina");
  if (stara && !(b && stara.dataset.pro === b.dataset.gl)) stara.remove();
  if (!b) return;
  if (stara && stara.dataset.pro === b.dataset.gl) { stara.remove(); return; }
  const s = D.slovnicek[+b.dataset.gl];
  const bub = document.createElement("div");
  bub.className = "bublina glass pevne"; bub.dataset.pro = b.dataset.gl; bub.setAttribute("role", "tooltip");
  bub.innerHTML = `<b>${esc(s.heslo)}</b>${esc(s.vysvetleni)}`;
  document.body.appendChild(bub);
  const r = b.getBoundingClientRect(), w = bub.offsetWidth;
  bub.style.left = Math.max(16, Math.min(window.scrollX + r.left, window.scrollX + document.documentElement.clientWidth - w - 16)) + "px";
  bub.style.top = (window.scrollY + r.bottom + 8) + "px";
});
document.addEventListener("keydown", e => { if (e.key === "Escape") { const b = F.$(".bublina"); if (b) b.remove(); } });

/* ---------- obrázky ---------- */
F.img = (id, alt, tridy = "") => {
  const o = F.obrazek(id);
  const src = o && o.soubor ? o.soubor : `obrazky/ilustrace/${id}.svg`;
  return `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async" class="${tridy}" onerror="Filka.chybaObrazku(this)">`;
};
F.chybaObrazku = img => {
  const div = document.createElement("div");
  div.className = "zastupce"; div.setAttribute("role", "img"); div.setAttribute("aria-label", img.alt || "Obrázek není k dispozici");
  div.innerHTML = `${F.ikona("zarovka", "", "s")}`;
  img.replaceWith(div);
};

/* ---------- potvrzení (vlastní okno – funguje i tam, kde prohlížeč blokuje confirm) ---------- */
F.potvrd = (text, tlacitko, akce) => {
  let dlg = F.$("#potvrzeni");
  if (!dlg) { dlg = document.createElement("dialog"); dlg.id = "potvrzeni"; document.body.appendChild(dlg); }
  dlg.innerHTML = `<div class="hledani glass pevne" role="alertdialog" aria-labelledby="pt-t" style="max-width:480px;margin-top:20vh"><p id="pt-t" style="font-weight:600">${esc(text)}</p>
    <div class="akce" style="margin-top:14px"><button type="button" class="btn bez" id="pt-ano">${esc(tlacitko)}</button><button type="button" class="btn bez" id="pt-ne">Zrušit</button></div></div>`;
  dlg.showModal(); F.$("#pt-ne", dlg).focus();
  F.$("#pt-ne", dlg).onclick = () => dlg.close();
  F.$("#pt-ano", dlg).onclick = () => { dlg.close(); akce(); };
};

/* ---------- zprávy ---------- */
F.zprava = text => {
  const z = document.createElement("div");
  z.className = "zprava glass pevne"; z.setAttribute("role", "status"); z.textContent = text;
  document.body.appendChild(z); setTimeout(() => z.remove(), 3200);
};

/* ---------- směrování ---------- */
const obrazovky = {};
F.obrazovka = (nazev, fn) => obrazovky[nazev] = fn;
F.jdi = h => { if (location.hash === h) F.vykresli(); else location.hash = h; };
F.trasa = () => {
  const h = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
  const [cesta, dotaz] = h.split("?");
  const casti = cesta.split("/").filter(Boolean);
  return { casti, dotaz: new URLSearchParams(dotaz || "") };
};
const menu = [
  ["domu", "Domů", "", "#/"], ["temata", "Témata", "g", "#/temata"], ["knihy", "Knihy", "o", "#/knihy"],
  ["denik", "Deník", "p", "#/denik"], ["napoveda", "Nápověda", "t", "#/napoveda"]
];
const aktivniMenu = c => {
  const a = c[0] || "";
  if (a === "" ) return "domu";
  if (["tema", "temata", "okruh", "osa", "mapa", "dialog", "srovnani"].includes(a)) return "temata";
  if (a === "opakovani") return "domu";
  return a;
};
F.vykresli = () => {
  F.$$(".bublina").forEach(b => b.remove());
  const t = F.trasa();
  if (!stav.nast.uvodVideno && t.casti[0] !== "jak") { location.replace("#/jak"); return; }
  const klic = t.casti[0] || "domu";
  const fn = obrazovky[klic] || obrazovky.nenalezeno;
  const akt = aktivniMenu(t.casti);
  const root = F.$("#app");
  root.classList.toggle("rezim-uvod", klic === "jak");
  if (klic === "jak") {
    root.innerHTML = `<main id="obsah" class="uvod-obal" tabindex="-1">${fn(t)}</main>`;
  } else {
    const polozkyMenu = menu.map(([k, txt, b, h]) => `<a class="pol" href="${h}" ${k === akt ? 'aria-current="page"' : ""}>${F.ikona(k, b)}${txt}</a>`).join("");
    const spodniMenu = menu.map(([k, txt, b, h]) => `<a href="${h}" ${k === akt ? 'aria-current="page"' : ""}>${F.ikona(k, b)}${txt}</a>`).join("");
    const varovani = F.ukladaniFunguje ? "" : `<div class="upozorneni" role="alert"><span><b>Prohlížeč teď neukládá data.</b> Pokrok a deník se po zavření ztratí (např. v anonymním okně). Uložte si zálohu do souboru.</span><button class="btn bez" type="button" data-akce="export">Stáhnout zálohu</button></div>`;
    root.innerHTML = `
<nav class="menu glass" aria-label="Hlavní menu"><a class="znacka" href="#/">${F.ikona("zarovka", "", "l")}<span>Filka<small>studovna filozofie</small></span></a>${polozkyMenu}</nav>
<main id="obsah" tabindex="-1">
  <div class="horni glass">
    <a class="mznacka" href="#/">${F.ikona("zarovka")}Filka</a>
    <button class="hledat-pole" type="button" data-akce="hledat">${F.ik("hledat")}Hledat téma, myslitele, pojem nebo knihu…</button>
    <button class="pill jen-mobil" type="button" data-akce="hledat">${F.ik("hledat")}<span>Hledat</span></button>
    <button class="pill" type="button" data-akce="fokus" aria-pressed="${document.body.classList.contains("soustredeni")}">${F.ik("fokus")}<span>${document.body.classList.contains("soustredeni") ? "Ukončit soustředění" : "Soustředění"}</span></button>
  </div>
  ${varovani}
  <div class="obrazovka vstup">${fn(t)}</div>
</main>
<nav class="spodni glass" aria-label="Hlavní menu">${spodniMenu}</nav>`;
  }
  const h1 = F.$("h1");
  document.title = (h1 ? h1.textContent.trim() + " – " : "") + "Filka";
  if (F.poVykresleni) { const f = F.poVykresleni; F.poVykresleni = null; f(); }
};
let posledniHash = null;
window.addEventListener("hashchange", () => {
  const novy = location.hash;
  F.vykresli();
  if (novy !== posledniHash) { window.scrollTo(0, 0); const m = F.$("#obsah"); if (m) m.focus({ preventScroll: true }); }
  posledniHash = novy;
});

/* ---------- společné akce (delegace) ---------- */
document.addEventListener("click", e => {
  const el = e.target.closest("[data-akce]");
  if (!el) return;
  const a = el.dataset.akce;
  if (F.akce[a]) { e.preventDefault(); F.akce[a](el, e); }
});
F.akce = {
  fokus() { document.body.classList.toggle("soustredeni"); F.vykresli(); },
  zpet() { if (history.length > 1) history.back(); else F.jdi("#/temata"); }
};

/* ---------- start ---------- */
F.start = () => { F.pouzijNastaveni(); posledniHash = location.hash; F.vykresli(); };
})();
