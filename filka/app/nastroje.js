/* Filka – nástroje: Časová osa, Mapa vlivů, Sókratovský dialog, Srovnání, Hledání, Záloha (export/import). */
(function () {
"use strict";
const F = Filka, D = Filka.d, esc = F.esc;
const drobky = (nazev, rodic) => `<nav class="drobky glass" aria-label="Drobečková navigace"><ol><li><a href="#/">Domů</a></li><li><a href="#/temata">Témata</a></li>${rodic ? `<li><a href="${rodic[1]}">${rodic[0]}</a></li>` : ""}<li aria-current="page">${nazev}</li></ol>
  <div class="vpravo"><button class="pill" type="button" data-akce="zpet">${F.ik("zpet")}Zpět</button></div></nav>`;

/* ===== Časová osa ===== */
const rokText = r => r < 0 ? `${-r} př. n. l.` : `${r}`;
F.obrazovka("osa", () => {
  const ud = D.udalosti.slice().sort((a, b) => a.rok - b.rok);
  const hranice = [[-Infinity, "Starověk"], [500, "Středověk"], [1450, "Novověk"], [1900, "20. století"]];
  let posledni = null, html = "";
  ud.forEach(u => {
    const ob = hranice.filter(h => u.rok >= h[0]).pop()[1];
    if (ob !== posledni) { html += `<li class="obdobi-znacka">${ob}</li>`; posledni = ob; }
    html += `<li><span class="rok">${rokText(u.rok)}${u.nejiste ? " (přibližně)" : ""}</span> – ${esc(u.text)}${u.tema && F.temata[u.tema] ? ` <a class="odkaz" href="#/tema/${u.tema}">${esc(F.temata[u.tema].nazev)}</a>` : ""}</li>`;
  });
  const prvni = F.pokracovat() || F.poradi[0];
  return `${drobky("Časová osa")}
${F.hlavicka("Témata", "Časová osa", "Hlavní události v dějinách filozofie od Thaléta po Chartu 77. U nejistých dat je napsáno „přibližně“.", F.cta(`#/tema/${prvni}`, "Pokračovat ve studiu"))}
<section class="cteni glass pevne"><ol class="osa">${html}</ol></section>`;
});

/* ===== Mapa vlivů ===== */
F.obrazovka("mapa", tr => {
  const myslitele = F.poradi.filter(id => F.temata[id].typ === "myslitel");
  const id = myslitele.includes(tr.casti[1]) ? tr.casti[1] : (myslitele.includes(F.stav().posledni) ? F.stav().posledni : "hegel");
  const t = F.temata[id];
  const z = D.vazby.filter(v => v.k === id && v.typ !== "polemika");
  const na = D.vazby.filter(v => v.od === id && v.typ !== "polemika");
  const pol = D.vazby.filter(v => v.typ === "polemika" && (v.od === id || v.k === id));
  const uzel = (jid, pozn) => { const j = F.temata[jid]; return `<a class="mapa-uzel" href="#/mapa/${jid}" title="${esc(pozn)}"><span class="mini">${F.img(jid, "")}</span><span>${esc(j.nazev)}<small>${esc(pozn.length > 70 ? pozn.slice(0, 68) + "…" : pozn)}</small></span></a>`; };
  const sloupec = (nadpis, seznam, klic) => `<div class="mapa-sloupec"><h3>${nadpis}</h3>${seznam.length ? seznam.map(v => uzel(v[klic], v.pozn)).join("") : `<p class="mala tlumene" style="text-align:center">Žádná vazba v datech</p>`}</div>`;
  return `${drobky("Mapa vlivů")}
${F.hlavicka("Témata", "Mapa vlivů", "Vyber myslitele a uvidíš, kdo ho ovlivnil, koho ovlivnil on a s kým se přel. Ťuknutím na jméno se mapa přesune na něj.",
    `<a class="cta" href="#/tema/${id}">${F.ikona("play", "g")}Otevřít téma</a><span class="mala tlumene">${esc(t.nazev)}</span>`)}
<section class="mapa glass pevne" aria-label="Mapa vlivů: ${esc(t.nazev)}">
  <label for="mapa-vyber" class="kicker">Myslitel uprostřed mapy</label>
  <select id="mapa-vyber" class="stavknihy" style="width:100%;margin:6px 0 18px;font-size:17px">${myslitele.map(m => `<option value="${m}" ${m === id ? "selected" : ""}>${esc(F.temata[m].nazev)}</option>`).join("")}</select>
  <div class="mapa-plocha">
    ${sloupec("Ovlivnili ho", z, "od")}
    <div class="mapa-stred"><span class="ramek">${F.img(id, "")}</span><b style="font-size:20px">${esc(t.nazev)}</b><span class="mala tlumene">${esc(t.roky)}</span></div>
    ${sloupec("Ovlivnil", na, "k")}
  </div>
  ${pol.length ? `<h3 style="margin:22px 0 8px">Polemiky a spory</h3><div class="mapa-sloupec" style="grid-template-columns:repeat(auto-fill,minmax(240px,1fr))">${pol.map(v => uzel(v.od === id ? v.k : v.od, v.pozn)).join("")}</div>` : ""}
</section>`;
});
document.addEventListener("change", e => { if (e.target.id === "mapa-vyber") F.jdi("#/mapa/" + e.target.value); });

/* ===== Sókratovský dialog ===== */
const prubeh = {}; // id dialogu -> [{krok, volba}]
F.obrazovka("dialog", tr => {
  const d = D.dialogy.find(x => x.id === tr.casti[1]);
  if (!d) {
    return `${drobky("Sókratovský dialog")}
${F.hlavicka("Témata", "Sókratovský dialog", "Vyber otázku a Sókratés tě povede rozhovorem. Odpovídáš výběrem z možností, nic nemusíš psát.", `<a class="cta" href="#/dialog/${D.dialogy[0].id}">${F.ikona("play", "g")}Začít: ${esc(D.dialogy[0].nazev)}</a>`)}
<section class="seznam glass">${D.dialogy.map((x, i) => `<a class="polozka" href="#/dialog/${x.id}"><span class="n">${i + 1}</span><span class="mini">${F.img(x.tema, "")}</span><span><b>${esc(x.nazev)}</b><small>${esc(x.uvod)}</small></span><span></span></a>`).join("")}</section>`;
  }
  const hist = prubeh[d.id] || (prubeh[d.id] = []);
  let krokId = "start";
  let chat = `<p class="tlumene mala">${esc(d.uvod)}</p>`;
  hist.forEach(h => {
    const k = d.kroky[h.krok], v = k.volby[h.volba];
    chat += `<div class="repl sokrates"><span class="kdo">Sókratés</span>${esc(k.sokrates)}</div><div class="repl ty"><span class="kdo">Ty</span>${esc(v.text)}${v.poznamka ? `<span class="pozn">${esc(v.poznamka)}</span>` : ""}</div>`;
    krokId = v.dalsi;
  });
  const k = d.kroky[krokId];
  chat += `<div class="repl sokrates" id="posledni-repl"><span class="kdo">Sókratés</span>${esc(k.sokrates)}</div>`;
  const konec = !k.volby;
  const volby = konec ? `<div class="akce"><a class="btn" href="#/tema/${d.tema}">${F.ikona("zarovka", "o", "s")}Téma: ${esc(F.temata[d.tema].nazev)}</a><button class="btn bez" type="button" data-akce="dialog-znovu" data-d="${d.id}">Začít znovu</button></div>`
    : `<div role="group" aria-label="Tvoje odpověď">${k.volby.map((v, i) => `<button type="button" class="moznost" data-akce="dialog-volba" data-d="${d.id}" data-k="${krokId}" data-v="${i}">${esc(v.text)}</button>`).join("")}</div>`;
  const dalsi = D.dialogy[(D.dialogy.indexOf(d) + 1) % D.dialogy.length];
  return `${drobky(esc(d.nazev), ["Sókratovský dialog", "#/dialog"])}
${F.hlavicka("Sókratovský dialog", esc(d.nazev), "Odpovídej podle sebe. Sókratés se bude ptát dál, dokud nenarazíte na rozpor – nebo na pravdu.",
    konec ? `<a class="cta" href="#/dialog/${dalsi.id}">${F.ikona("dal", "g")}Další dialog</a>` : "")}
<section class="cteni glass pevne" aria-live="polite"><div class="chat">${chat}</div><div style="margin-top:14px">${volby}</div></section>`;
});
F.akce["dialog-volba"] = el => { (prubeh[el.dataset.d] = prubeh[el.dataset.d] || []).push({ krok: el.dataset.k, volba: +el.dataset.v }); F.poVykresleni = () => { const p = F.$("#posledni-repl"); if (p) p.scrollIntoView({ block: "center", behavior: "smooth" }); }; F.vykresli(); };
F.akce["dialog-znovu"] = el => { prubeh[el.dataset.d] = []; F.vykresli(); };

/* ===== Srovnání ===== */
F.obrazovka("srovnani", tr => {
  const s = D.srovnani.find(x => x.id === tr.casti[1]);
  if (!s) {
    return `${drobky("Srovnání")}
${F.hlavicka("Témata", "Srovnání", "Dva myslitelé nebo dvě tradice vedle sebe: v čem se shodují a v čem se liší.", `<a class="cta" href="#/srovnani/${D.srovnani[0].id}">${F.ikona("play", "g")}Otevřít: ${esc(D.srovnani[0].nazev)}</a>`)}
<section class="seznam glass">${D.srovnani.map((x, i) => `<a class="polozka" href="#/srovnani/${x.id}"><span class="n">${i + 1}</span><span class="mini">${F.img(x.a, "")}</span><span><b>${esc(x.nazev)}</b><small>${esc(F.temata[x.a].nazev)} · ${esc(F.temata[x.b].nazev)}</small></span><span></span></a>`).join("")}</section>`;
  }
  const A = F.temata[s.a], B = F.temata[s.b];
  const dalsi = D.srovnani[(D.srovnani.indexOf(s) + 1) % D.srovnani.length];
  return `${drobky(esc(s.nazev), ["Srovnání", "#/srovnani"])}
${F.hlavicka("Srovnání", esc(s.nazev), "Stejné otázky, dvě odpovědi. Pod tabulkou je, v čem se shodují a v čem se liší.", `<a class="cta" href="#/srovnani/${dalsi.id}">${F.ikona("dal", "g")}Další srovnání</a>`)}
<section class="cteni glass pevne">
<table class="srovnani-tab"><thead><tr><th scope="col"><span class="sr">Otázka</span></th><th scope="col"><a class="odkaz" href="#/tema/${A.id}">${esc(A.nazev)}</a></th><th scope="col"><a class="odkaz" href="#/tema/${B.id}">${esc(B.nazev)}</a></th></tr></thead>
<tbody>${s.body.map(r => `<tr><th scope="row">${esc(r[0])}</th><td data-kdo="${esc(A.nazev)}">${esc(r[1])}</td><td data-kdo="${esc(B.nazev)}">${esc(r[2])}</td></tr>`).join("")}</tbody></table>
<div class="oddil"><h2>Shoda</h2><p>${esc(s.shoda)}</p></div>
<div class="oddil"><h2>Rozdíl</h2><p>${esc(s.rozdil)}</p></div>
</section>`;
});

/* ===== Hledání ===== */
const bezDiak = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
let rejstrik = null;
const postavRejstrik = () => {
  rejstrik = [];
  F.poradi.forEach(id => { const t = F.temata[id]; rejstrik.push({ h: `#/tema/${id}`, n: t.nazev, p: F.popisTematu(t) + " · " + F.okruhy[t.okruh].nazev, k: bezDiak(t.nazev), x: bezDiak([t.heslo, t.lehce, (t.myslenky || []).join(" ")].join(" ")) }); });
  D.okruhy.forEach(o => rejstrik.push({ h: `#/okruh/${o.id}`, n: o.nazev, p: "Okruh · " + o.podtitul, k: bezDiak(o.nazev), x: bezDiak(o.popis) }));
  D.knihy.forEach(k => rejstrik.push({ h: "#/knihy", n: k.nazev, p: "Kniha" + (k.autor && F.temata[k.autor] ? " · " + F.temata[k.autor].nazev : ""), k: bezDiak(k.nazev), x: bezDiak(k.vydani) }));
  D.slovnicek.forEach(s => rejstrik.push({ h: null, n: s.heslo, p: "Slovníček: " + s.vysvetleni, k: bezDiak(s.heslo), x: "" }));
};
F.akce.hledat = () => {
  if (!rejstrik) postavRejstrik();
  let dlg = F.$("#hledani");
  if (!dlg) {
    dlg = document.createElement("dialog"); dlg.id = "hledani"; dlg.setAttribute("aria-label", "Hledat");
    dlg.innerHTML = `<div class="hledani glass pevne"><div style="display:flex;gap:10px;align-items:center"><label for="hledani-pole" class="sr">Hledat</label>
      <input type="search" id="hledani-pole" placeholder="Např. Hegel, dialektika, gnóze, Bible…" autocomplete="off">
      <button type="button" class="pill" data-akce="zavrit-hledani">${F.ik("zavrit")}Zavřít</button></div>
      <p class="mala tlumene" id="hledani-info">Piš a výsledky se ukážou hned.</p><div class="vysledky" role="list"></div></div>`;
    document.body.appendChild(dlg);
    dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
    F.$("#hledani-pole", dlg).addEventListener("input", e => ukazVysledky(e.target.value));
    F.$("#hledani-pole", dlg).addEventListener("keydown", e => { if (e.key === "Escape") { e.preventDefault(); dlg.close(); } });
    window.addEventListener("hashchange", () => { if (dlg.open) dlg.close(); });
  }
  dlg.showModal(); const p = F.$("#hledani-pole", dlg); p.value = ""; ukazVysledky(""); p.focus();
};
F.akce["zavrit-hledani"] = () => F.$("#hledani").close();
function ukazVysledky(q) {
  const box = F.$("#hledani .vysledky"), info = F.$("#hledani-info");
  const d = bezDiak(q.trim());
  if (d.length < 2) { box.innerHTML = ""; info.textContent = "Piš a výsledky se ukážou hned."; return; }
  const v = rejstrik.map(r => ({ r, s: r.k.startsWith(d) ? 3 : r.k.includes(d) ? 2 : r.x.includes(d) ? 1 : 0 })).filter(x => x.s).sort((a, b) => b.s - a.s).slice(0, 30);
  info.textContent = v.length ? `Nalezeno: ${v.length}${v.length === 30 ? " a více" : ""}` : "Nic nenalezeno. Zkus jiné slovo.";
  box.innerHTML = v.map(({ r }) => r.h ? `<a class="vysledek" role="listitem" href="${r.h}" data-akce="vysledek">${esc(r.n)}<small>${esc(r.p)}</small></a>` : `<div class="vysledek" role="listitem"><b>${esc(r.n)}</b><small>${esc(r.p)}</small></div>`).join("");
}
F.akce.vysledek = el => { F.$("#hledani").close(); F.jdi(el.getAttribute("href")); };

/* ===== Záloha ===== */
F.akce.export = () => {
  const data = { aplikace: "Filka", verze: 1, vytvoreno: new Date().toISOString(), data: F.stav() };
  const blob = new Blob([JSON.stringify(data, null, 1)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = `filka-zaloha-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  F.zprava("Záloha stažena");
};
F.akce["smazat-vse"] = () => F.potvrd("Opravdu smazat veškerý pokrok, deník a nastavení? Doporučujeme nejdřív stáhnout zálohu.", "Smazat všechno", () => {
  F.nahradStav({}); F.stav().nast.uvodVideno = true; F.uloz(); F.vykresli(); F.zprava("Data smazána");
});
const normId = s => bezDiak(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const najdiTema = (klic) => {
  if (F.temata[klic]) return klic;
  const n = normId(klic);
  if (F.temata[n]) return n;
  const podleJmena = F.poradi.find(id => normId(F.temata[id].nazev) === n || normId(F.temata[id].nazev).split("-").pop() === n);
  return podleJmena || null;
};
const mapujStavKnihy = s => { const x = bezDiak(s); if (/prect|hotov|done|read$/.test(x)) return "precteno"; if (/ctu|cte|reading/.test(x)) return "ctu"; if (/chci|want|plan/.test(x)) return "chci"; return null; };
const casZ = v => { if (typeof v === "number") return v < 1e11 ? v * 1000 : v; const t = Date.parse(v); return isNaN(t) ? Date.now() : t; };
F.importuj = (json) => {
  const zprava = [];
  // 1) nová záloha Filky
  if (json && json.aplikace === "Filka" && json.data) { F.nahradStav(json.data); F.stav().nast.uvodVideno = true; F.uloz(); return ["Záloha Filky byla obnovena."]; }
  // 2) stará záloha (karty, denik, knihy, srs, dny, nast)
  const stary = json && (json.karty || json.denik || json.knihy || json.srs) ? json : (json && json.data && (json.data.karty || json.data.denik) ? json.data : null);
  if (!stary) throw new Error("Soubor nevypadá jako záloha Filky ani staré verze.");
  const s = F.stav(); let hot = 0, nez = [];
  const karty = stary.karty || {};
  const zaznamy = Array.isArray(karty) ? karty.map(k => [k.id || k.tema || k.klic, k]) : Object.entries(karty);
  zaznamy.forEach(([klic, k]) => {
    if (!klic) return;
    const hotove = k === true || (k && (k.rozumim === true || k.rozumim === 1 || k.hotovo === true));
    if (!hotove) return;
    const id = najdiTema(klic);
    if (id) { if (!s.hotovo[id]) { s.hotovo[id] = typeof k === "object" && k.kdy ? casZ(k.kdy) : Date.now(); hot++; } if (!s.srs[id]) s.srs[id] = { krok: 0, kdy: F.dnes() + F.den }; }
    else nez.push(klic);
  });
  let zap = 0;
  const denik = Array.isArray(stary.denik) ? stary.denik : (stary.denik && typeof stary.denik === "object" ? Object.values(stary.denik) : []);
  denik.forEach(z => {
    const text = typeof z === "string" ? z : (z.text || z.obsah || z.zapis || z.myslenka || z.poznamka || "");
    if (!String(text).trim()) return;
    const cas = typeof z === "object" ? casZ(z.cas || z.datum || z.date || z.kdy || z.t || Date.now()) : Date.now();
    if (s.denik.some(x => x.text === text && Math.abs(x.cas - cas) < 1000)) return;
    s.denik.push({ cas, text: String(text), tema: typeof z === "object" && z.tema ? najdiTema(z.tema) : null }); zap++;
  });
  let kn = 0;
  if (stary.knihy && typeof stary.knihy === "object") Object.entries(stary.knihy).forEach(([klic, v]) => {
    const st = mapujStavKnihy(typeof v === "object" ? (v.stav || v.status || "") : v);
    const id = F.knihy[klic] ? klic : D.knihy.find(k => normId(k.nazev) === normId(klic) || normId(k.id) === normId(klic));
    const kid = typeof id === "string" ? id : id && id.id;
    if (st && kid) { s.knihy[kid] = st; kn++; }
  });
  let op = 0;
  if (stary.srs && typeof stary.srs === "object") Object.entries(stary.srs).forEach(([klic, v]) => {
    const id = najdiTema(klic); if (!id) return;
    const kdy = v && (v.due || v.kdy || v.dalsi || v.next) ? casZ(v.due || v.kdy || v.dalsi || v.next) : F.dnes();
    s.srs[id] = { krok: Math.min(+(v && (v.box || v.krok || v.level)) || 0, 5), kdy }; op++;
  });
  if (stary.nast && typeof stary.nast === "object") {
    const t = bezDiak(stary.nast.tema || stary.nast.motiv || stary.nast.theme || "");
    if (/tmav|dark/.test(t)) s.nast.vzhled = "tmavy"; else if (/svet|light/.test(t)) s.nast.vzhled = "svetly";
  }
  s.nast.uvodVideno = true; F.uloz(); F.pouzijNastaveni();
  zprava.push(`Stará záloha načtena: ${hot} ${F.cz(hot, "hotové téma", "hotová témata", "hotových témat")}, ${zap} ${F.cz(zap, "zápis", "zápisy", "zápisů")} v deníku, ${kn} ${F.cz(kn, "stav knihy", "stavy knih", "stavů knih")}, ${op} ${F.cz(op, "položka", "položky", "položek")} opakování.`);
  if (nez.length) zprava.push(`Tato témata ze staré verze ve Filce nejsou, a proto se nepřenesla: ${nez.slice(0, 20).join(", ")}${nez.length > 20 ? " a další" : ""}. Deník se přenáší vždy celý.`);
  if (stary.dny) zprava.push("Série dní (dny) se nepřenáší – nová verze je záměrně nepoužívá.");
  return zprava;
};
document.addEventListener("change", e => {
  if (!e.target.matches("[data-import]")) return;
  const soubor = e.target.files[0]; if (!soubor) return;
  const r = new FileReader();
  r.onload = () => {
    let vysl;
    try { vysl = F.importuj(JSON.parse(r.result)); F.vykresli(); F.zprava("Import hotový"); const box = F.$("#import-vysledek"); if (box) box.innerHTML = `<div class="vysvetleni">${vysl.map(esc).join("<br>")}</div>`; }
    catch (err) { const box = F.$("#import-vysledek"); if (box) box.innerHTML = `<div class="vysvetleni"><b>Import se nepovedl.</b> ${esc(err.message || "Soubor nejde přečíst.")}</div>`; }
  };
  r.readAsText(soubor);
});
})();
