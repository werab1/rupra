/* Filka – hlavní obrazovky: Jak Filka funguje, Domů, Témata, okruh, stránka tématu, Knihy, Deník, Nápověda, Opakování. */
(function () {
"use strict";
const F = Filka, D = Filka.d, esc = F.esc;

const hlavicka = (kicker, nadpis, veta, tlacitko, obr) => `
<section class="hlava glass ${obr ? "s-obr" : ""}">
  ${obr ? `<div class="ramek">${obr}</div>` : ""}
  <div>
    ${kicker ? `<div class="kicker">${kicker}</div>` : ""}
    <h1>${nadpis}</h1>
    <p class="vedeni">${veta}</p>
    ${tlacitko ? `<div class="akce">${tlacitko}</div>` : ""}
  </div>
</section>`;
F.hlavicka = hlavicka;
const cta = (href, text, attrs = "") => `<a class="cta" href="${href}" ${attrs}>${F.ikona("play", "g")}${text}</a>`;
F.cta = cta;
const popisTematu = t => t.typ === "myslitel" ? `Myslitel · ${esc(t.roky)}` : "Pojem";
F.popisTematu = popisTematu;

/* ===== Jak Filka funguje (první spuštění + Nápověda) ===== */
const triKroky = () => `<div class="kroky3">
  <div class="krok">${F.ikona("temata", "g", "l")}<b>1. Vyber téma</b><span class="tlumene">Témata jsou v okruzích. Nevíš kde začít? Stiskni Pokračovat – Filka vybere další téma za tebe.</span></div>
  <div class="krok">${F.ikona("zarovka", "o", "l")}<b>2. Přečti si shrnutí a hlavní myšlenky</b><span class="tlumene">Tři věty a pět bodů. Hlubší výklad je schovaný, otevřeš ho, až budeš chtít.</span></div>
  <div class="krok">${F.ikona("check", "", "l")}<b>3. Ověř si, co sis zapamatoval</b><span class="tlumene">Každé téma končí jednou otázkou. Správná odpověď téma označí jako hotové.</span></div>
</div>`;
F.triKroky = triKroky;
F.obrazovka("jak", () => `
<section class="uvod glass pevne vstup" aria-labelledby="jak-h">
  <div class="kicker">Vítej ve Filce</div>
  <h1 id="jak-h">Jak Filka funguje</h1>
  <p class="vedeni">Filka je klidná studovna filozofie. Učíš se ve třech krocích, jedno téma po druhém.</p>
  ${triKroky()}
  <p class="mala tlumene" style="margin-top:18px">Tvůj pokrok a deník se ukládají jen v tomto prohlížeči. Zálohu si můžeš kdykoli stáhnout v Nápovědě. Tuto stránku tam najdeš znovu.</p>
  <div class="akce"><button class="cta" type="button" data-akce="zacit">${F.ikona("play", "g")}Začít</button></div>
</section>`);
F.akce.zacit = () => { F.stav().nast.uvodVideno = true; F.uloz(); F.jdi("#/"); };

/* ===== Domů ===== */
F.obrazovka("domu", () => {
  const s = F.stav();
  const dalsi = F.pokracovat();
  const t = dalsi && F.temata[dalsi];
  const hotovo = F.pocetHotovych(), celkem = F.poradi.length;
  const opak = F.opakovatNyni().length;
  const okruh = t && F.okruhy[t.okruh];
  let hlava;
  if (t) {
    const ok = okruh.poradi;
    hlava = hlavicka(`Domů · Další téma: ${esc(okruh.nazev)}, ${ok.indexOf(t.id) + 1} z ${ok.length}`,
      "Pokračuj ve studiu",
      `Na řadě je <b>${esc(t.nazev)}</b>: ${esc(t.heslo)}`,
      cta(`#/tema/${t.id}`, "Pokračovat") + (opak ? ` <a class="btn" href="#/opakovani">${F.ikona("opak", "o")}Zopakovat (${opak})</a>` : ""),
      F.img(t.id, ""));
  } else {
    hlava = hlavicka("Domů", "Všechna témata máš hotová",
      "Gratulace. Můžeš si témata zopakovat, číst knihy nebo psát do deníku.",
      opak ? `<a class="cta" href="#/opakovani">${F.ikona("opak", "g")}Zopakovat (${opak})</a>` : cta("#/temata", "Projít témata"));
  }
  const pr = celkem ? Math.round(hotovo / celkem * 100) : 0;
  let seznam = "";
  if (okruh) {
    seznam = `<section class="seznam glass" aria-labelledby="ok-h"><div class="zahlavi"><span id="ok-h">${esc(okruh.nazev)}</span><a class="odkaz" href="#/okruh/${okruh.id}">Celý okruh</a></div>
      ${okruh.poradi.map((id, i) => polozkaTematu(id, i + 1, id === t.id)).join("")}</section>`;
  }
  return `${hlava}
<section class="dlazdice glass" aria-labelledby="post-h"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:baseline"><h2 id="post-h" class="kicker">Tvůj postup</h2><span class="mala tlumene">${hotovo} z ${celkem} témat hotovo</span></div>
  <div class="metr" role="progressbar" aria-valuenow="${pr}" aria-valuemin="0" aria-valuemax="100" aria-label="Hotová témata"><i style="width:${pr}%"></i></div></section>
${seznam}`;
});

function polozkaTematu(id, n, jeDalsi) {
  const t = F.temata[id]; const h = F.jeHotovo(id);
  return `<a class="polozka ${jeDalsi ? "dalsi" : ""}" href="#/tema/${id}">
    <span class="n">${n}</span><span class="mini">${F.img(id, "")}</span>
    <span><b>${esc(t.nazev)}</b><small>${popisTematu(t)}</small></span>
    <span class="stav ${h ? "hotovo" : ""}">${h ? F.ik("check").replace("<svg", '<svg width="16" height="16" style="stroke:currentColor;fill:none;stroke-width:2.5"') + "Hotovo" : (jeDalsi ? "Další na řadě" : "")}</span></a>`;
}
F.polozkaTematu = polozkaTematu;

/* ===== Témata ===== */
F.obrazovka("temata", () => {
  const dalsi = F.pokracovat();
  const doporuceny = dalsi ? F.temata[dalsi].okruh : D.okruhy[0].id;
  const obdobi = D.obdobi.map(ob => `
<section class="obdobi" aria-labelledby="ob-${ob.id}"><h2 id="ob-${ob.id}">${esc(ob.nazev)}</h2>
  <div class="okruhy">${D.okruhy.filter(o => o.obdobi === ob.id).map(o => {
    const h = F.pocetHotovych(o.poradi), c = o.poradi.length;
    return `<a class="okruh glass" href="#/okruh/${o.id}"><span class="ramek">${F.img("okruh-" + o.id, "")}</span>
      <span><h3>${esc(o.nazev)}</h3><p>${esc(o.podtitul)}</p><span class="mala tlumene">${h} z ${c} hotovo</span>
      <span class="metr" aria-hidden="true"><i style="width:${Math.round(h / c * 100)}%"></i></span></span></a>`;
  }).join("")}</div></section>`).join("");
  return `${hlavicka("Témata", "Témata", "Vyber okruh a v něm téma. Okruhy jdou zhruba podle dějin, ale začít můžeš kdekoli.",
    `<a class="cta" href="#/okruh/${doporuceny}">${F.ikona("play", "g")}Otevřít: ${esc(F.okruhy[doporuceny].nazev)}</a>`)}
${obdobi}
<section aria-labelledby="dalsi-h"><h2 id="dalsi-h" class="sr">Další způsoby, jak témata procházet</h2>
<div class="nastroje">
  <a class="nastroj glass" href="#/osa">${F.ikona("osa", "")}<span>Časová osa<small>Události v pořadí</small></span></a>
  <a class="nastroj glass" href="#/mapa">${F.ikona("mapa", "t")}<span>Mapa vlivů<small>Kdo koho ovlivnil</small></span></a>
  <a class="nastroj glass" href="#/dialog">${F.ikona("dialog", "o")}<span>Sókratovský dialog<small>Rozhovor otázkami</small></span></a>
  <a class="nastroj glass" href="#/srovnani">${F.ikona("vahy", "p")}<span>Srovnání<small>Dva myslitelé vedle sebe</small></span></a>
</div></section>`;
});

/* ===== Okruh ===== */
F.obrazovka("okruh", t => {
  const o = F.okruhy[t.casti[1]];
  if (!o) return F.nenalezeno();
  const prvni = o.poradi.find(id => !F.jeHotovo(id)) || o.poradi[0];
  const h = F.pocetHotovych(o.poradi);
  return `<nav class="drobky glass" aria-label="Drobečková navigace"><ol><li><a href="#/">Domů</a></li><li><a href="#/temata">Témata</a></li><li aria-current="page">${esc(o.nazev)}</li></ol>
  <div class="vpravo"><button class="pill" type="button" data-akce="zpet">${F.ik("zpet")}Zpět</button></div></nav>
${hlavicka(`${esc(F.obdobi[o.obdobi].nazev)} · ${h} z ${o.poradi.length} hotovo`, esc(o.nazev), esc(o.popis) + " Témata jsou seřazená v doporučeném pořadí.",
    cta(`#/tema/${prvni}`, F.jeHotovo(prvni) ? "Otevřít první téma" : "Otevřít další téma"), F.img("okruh-" + o.id, ""))}
<section class="seznam glass" aria-label="Témata okruhu">${o.poradi.map((id, i) => polozkaTematu(id, i + 1, id === prvni && !F.jeHotovo(id))).join("")}</section>`;
});

/* ===== Stránka tématu ===== */
const typVazby = { vliv: "ovlivnil", polemika: "polemika", navaznost: "navázal" };
F.obrazovka("tema", tr => {
  const t = F.temata[tr.casti[1]];
  if (!t) return F.nenalezeno();
  const s = F.stav();
  if (s.posledni !== t.id) { s.posledni = t.id; F.uloz(); }
  const o = F.okruhy[t.okruh], pos = o.poradi.indexOf(t.id);
  const pouzite = new Set();
  const vety = F.vety(t.lehce);
  const shrnuti = vety.slice(0, 3).join(" "), zbytek = vety.slice(3).join(" ");
  const myslenky = (t.myslenky || []).slice(0, 5);
  const ob = F.obrazek(t.id);
  const altText = t.typ === "myslitel" ? `${t.nazev} – ${ob && ob.soubor ? "historické vyobrazení" : "ilustrace"}` : `${t.nazev} – ${ob && ob.soubor ? "obrázek k tématu" : "ilustrace Filky"}`;
  const popisek = ob && ob.soubor
    ? `${esc(ob.autor)}${ob.popis ? ", " + esc(ob.popis) : ""}. Licence: ${ob.licenceUrl ? `<a href="${esc(ob.licenceUrl)}" target="_blank" rel="noopener">${esc(ob.licence)}</a>` : esc(ob.licence)}. Zdroj: <a href="${esc(ob.commons)}" target="_blank" rel="noopener">Wikimedia Commons</a>.`
    : `Ilustrace Filky (schéma k tématu). Volné dílo.`;
  // souvislosti
  const vz = D.vazby.filter(v => v.od === t.id || v.k === t.id);
  const souvislosti = vz.map(v => {
    const jiny = v.od === t.id ? v.k : v.od, j = F.temata[jiny];
    const smer = v.typ === "polemika" ? "polemika" : (v.od === t.id ? (v.typ === "navaznost" ? "navázal na něj" : "ovlivnil") : (v.typ === "navaznost" ? "navazuje na" : "ovlivněn"));
    return `<div class="vazba"><span class="typ">${smer}</span><span><a class="odkaz" href="#/tema/${jiny}">${esc(j.nazev)}</a> – ${esc(v.pozn)}</span></div>`;
  }).join("");
  const autori = (t.autori || []).filter(a => F.temata[a]);
  const pojmyMyslitele = t.typ === "myslitel" ? D.pojmy.filter(p => (p.autori || []).includes(t.id)) : [];
  const schema = D.schemata[t.id];
  const knihy = (t.cteni || []).map(id => F.knihy[id]).filter(Boolean);
  // doporučení (převedené čtenářské cesty): sousedé v okruhu + související
  const doporuc = [];
  if (pos < o.poradi.length - 1) doporuc.push(o.poradi[pos + 1]);
  autori.concat(pojmyMyslitele.map(p => p.id)).forEach(id => { if (!doporuc.includes(id) && id !== t.id) doporuc.push(id); });
  const srov = D.srovnani.filter(x => x.a === t.id || x.b === t.id);
  if (F.posledniKviz !== t.id) { F.novyKviz(t.id); F.posledniKviz = t.id; }
  const hotovo = F.jeHotovo(t.id);
  const dalsiId = F.dalsiTema(t.id) || o.poradi[(pos + 1) % o.poradi.length];
  const dalsiT = F.temata[dalsiId];

  return `<nav class="drobky glass" aria-label="Drobečková navigace"><ol><li><a href="#/">Domů</a></li><li><a href="#/temata">Témata</a></li><li><a href="#/okruh/${o.id}">${esc(o.nazev)}</a></li><li aria-current="page">${esc(t.nazev)}</li></ol>
  <div class="vpravo"><span class="kicker">Téma ${pos + 1} z ${o.poradi.length}</span><button class="pill" type="button" data-akce="zpet">${F.ik("zpet")}Zpět</button></div></nav>
<div class="tema">
<article class="cteni glass pevne" aria-labelledby="t-h">
  <div class="kicker">${popisTematu(t)}${hotovo ? " · ✓ hotovo" : ""}</div>
  <h1 id="t-h">${esc(t.nazev)}</h1>
  <p class="heslo">${esc(t.heslo)}</p>

  <section class="oddil" aria-labelledby="s-shr"><h2 id="s-shr">${F.ikona("seznam", "", "s")}Shrnutí</h2><div class="text"><p>${F.sGlosy(shrnuti, pouzite)}</p></div></section>

  <section class="oddil" aria-labelledby="s-mys"><h2 id="s-mys">${F.ikona("zarovka", "o", "s")}Hlavní myšlenky</h2>
  <ol class="myslenky">${myslenky.map(m => `<li><span>${F.sGlosy(m, pouzite)}</span></li>`).join("")}</ol></section>

  ${schema ? `<section class="oddil" aria-labelledby="s-sch"><h2 id="s-sch">${F.ikona("schema", "t", "s")}Schéma: ${esc(schema.nadpis)}</h2>${F.schemaHTML(schema)}</section>` : ""}

  <section class="oddil">
  <details class="hlubsi"><summary><span>Hlubší výklad${t.typ === "myslitel" ? ", život, díla" : ""} a souvislosti</span><span class="pill"><span class="zavrene">Otevřít</span><span class="otevrene">Zavřít</span></span></summary>
  <div class="hlubsi-obsah text">
    ${zbytek ? `<h3>Pokračování výkladu</h3><p>${F.sGlosy(zbytek, pouzite)}</p>` : ""}
    <h3>Do hloubky</h3><p>${F.sGlosy(t.hloubka, pouzite)}</p>
    ${t.zivot ? `<h3>Život</h3><p>${esc(t.zivot)}</p>` : ""}
    ${t.dila && t.dila.length ? `<h3>Hlavní díla</h3><ul>${t.dila.map(d => `<li>${esc(d)}</li>`).join("")}</ul>` : ""}
    ${autori.length ? `<h3>Kdo s pojmem pracoval</h3><p>${autori.map(a => `<a class="odkaz" href="#/tema/${a}">${esc(F.temata[a].nazev)}</a>`).join(", ")}</p>` : ""}
    ${pojmyMyslitele.length ? `<h3>Pojmy k tomuto mysliteli</h3><p>${pojmyMyslitele.map(p => `<a class="odkaz" href="#/tema/${p.id}">${esc(p.nazev)}</a>`).join(", ")}</p>` : ""}
    ${souvislosti ? `<h3>Souvislosti s jinými mysliteli</h3><div class="vazby">${souvislosti}</div><p class="mala tlumene" style="margin-top:8px">Všechny vazby uvidíš v <a class="odkaz" href="#/mapa/${t.typ === "myslitel" ? t.id : ""}">Mapě vlivů</a>.</p>` : ""}
    ${srov.length ? `<h3>Srovnání</h3><p>${srov.map(x => `<a class="odkaz" href="#/srovnani/${x.id}">${esc(x.nazev)}</a>`).join(", ")}</p>` : ""}
    ${t.nejiste ? `<h3>Co je nejisté</h3><p class="nejiste">${esc(t.nejiste)}</p>` : ""}
  </div></details></section>

  ${knihy.length ? `<section class="oddil" aria-labelledby="s-kn"><h2 id="s-kn">${F.ikona("kniha", "o", "s")}Co si přečíst zdarma</h2>${knihy.map(F.knihaHTML).join("")}</section>` : ""}

  <section class="oddil kviz" aria-labelledby="s-kv" id="kviz"><h2 id="s-kv">${F.ikona("check", "g", "s")}Ověř si</h2>${F.kvizHTML(t.id, hotovo)}</section>

  <div class="dalsi-tema">${dalsiT ? `<a class="cta" href="#/tema/${dalsiId}">${F.ikona("dal", "g")}Další téma</a><span class="mala tlumene">${esc(dalsiT.nazev)}</span>` : ""}</div>
</article>
<aside class="bok">
  <figure class="obraz glass ${ob && ob.soubor ? "" : "ilustrace"}"><div class="plocha">${F.img(t.id, altText)}</div><figcaption>${popisek}</figcaption></figure>
  ${doporuc.length ? `<nav class="boxik glass" aria-labelledby="dop-h"><h2 id="dop-h">Doporučujeme dál</h2><ul>${doporuc.slice(0, 5).map(id => `<li><a class="odkaz" href="#/tema/${id}">${esc(F.temata[id].nazev)}</a></li>`).join("")}</ul></nav>` : ""}
</aside>
</div>`;
});

/* schéma */
F.schemaHTML = s => {
  if (s.typ === "trojice") return `<div class="schema trojice"><div class="uzel">${esc(s.a)}</div><div class="uzel">${esc(s.b)}</div><div class="uzel c">${esc(s.c)}</div>${s.pozn ? `<p class="pozn">${esc(s.pozn)}</p>` : ""}</div>`;
  if (s.typ === "tok") return `<ol class="schema tok" style="list-style:none">${s.kroky.map(k => `<li class="uzel">${esc(k)}</li>`).join("")}</ol>`;
  if (s.typ === "vrstvy") return `<ol class="schema vrstvy" style="list-style:none" aria-label="Od nejnižšího stupně po nejvyšší">${s.vrstvy.map((k, i) => `<li class="uzel" style="--i:${s.vrstvy.length - 1 - i}">${esc(k)}</li>`).join("")}</ol>`;
  if (s.typ === "dvojice") return `<div class="schema dvojice">${[s.leva, s.prava].map(x => `<div class="sl"><b>${esc(x.nazev)}</b><ul>${x.body.map(b => `<li>${esc(b)}</li>`).join("")}</ul></div>`).join("")}</div>`;
  return "";
};

/* kvíz: vždy 3 otázky z (až) 5; téma je hotové po 3 správných odpovědích */
const vyberKvizu = {};   // id tématu -> {otazky:[index…], dobre:Set}
F.novyKviz = id => { delete vyberKvizu[id]; };
const kvizPro = id => {
  if (!vyberKvizu[id]) {
    const vse = F.otazkyTematu(id).map((q, i) => i);
    const semeno = id + Date.now() + Math.random();
    vyberKvizu[id] = { otazky: F.zamichej(vse, semeno).slice(0, 3).sort((a, b) => a - b), dobre: new Set() };
  }
  return vyberKvizu[id];
};
F.kvizHTML = (id, hotovo) => {
  const vse = F.otazkyTematu(id), k = kvizPro(id);
  return `<p class="tlumene mala" style="margin-bottom:6px">Tři otázky k tomu, co jsi právě četl. Téma je hotové, když odpovíš správně na všechny tři.${vse.length > 3 ? " Při příštím otevření se otázky trochu obmění." : ""}</p>
  ${k.otazky.map((qi, n) => {
    const q = vse[qi], odp = k.dobre.has(qi);
    const moz = F.zamichej(q.moznosti.map((m, i) => ({ m, i })), id + qi);
    return `<div class="kviz-otazka" style="margin-top:18px"><p class="otazka" id="kv-${qi}"><span class="tlumene">${n + 1}/${k.otazky.length}</span> ${esc(q.otazka)}</p>
    <div role="group" aria-labelledby="kv-${qi}">${moz.map(x => `<button type="button" class="moznost ${odp && x.i === q.spravne ? "spravne" : ""}" ${odp ? "disabled" : ""} data-akce="odpoved" data-id="${id}" data-q="${qi}" data-i="${x.i}">${esc(x.m)}</button>`).join("")}</div>
    <div aria-live="polite" class="kv-vysledek">${odp ? `<div class="vysvetleni"><b>Správně.</b> ${esc(q.proc)}</div>` : ""}</div></div>`;
  }).join("")}
  <div aria-live="polite" class="kv-celkem">${hotovo ? `<p class="mala tlumene" style="margin-top:12px">Toto téma už máš hotové. Odpovídat můžeš znovu pro procvičení.</p>` : ""}</div>`;
};
F.akce.odpoved = el => {
  const id = el.dataset.id, qi = +el.dataset.q, q = F.otazkyTematu(id)[qi], dobre = +el.dataset.i === q.spravne;
  const skupina = el.parentElement, vysl = skupina.nextElementSibling;
  if (dobre) {
    F.$$(".moznost", skupina).forEach(b => { b.disabled = true; if (+b.dataset.i === q.spravne) b.classList.add("spravne"); });
    vysl.innerHTML = `<div class="vysvetleni"><b>Správně.</b> ${esc(q.proc)}</div>`;
    const k = kvizPro(id); k.dobre.add(qi);
    const zbyva = k.otazky.filter(x => !k.dobre.has(x)).length;
    const celkem = F.$(".kv-celkem");
    if (!zbyva) {
      const bylo = F.jeHotovo(id);
      F.oznacHotovo(id);
      celkem.innerHTML = bylo ? `<p class="mala tlumene" style="margin-top:12px">Všechny tři správně.</p>` : `<div class="hotovo-zprava">${F.ikona("check", "g")}Téma hotovo</div>`;
      const dalsi = F.$(".dalsi-tema .cta"); if (dalsi) dalsi.focus({ preventScroll: true });
    } else {
      celkem.innerHTML = `<p class="mala tlumene" style="margin-top:12px">Ještě ${zbyva} ${F.cz(zbyva, "otázka", "otázky", "otázek")}.</p>`;
    }
  } else {
    el.classList.add("spatne"); el.disabled = true;
    vysl.innerHTML = `<div class="vysvetleni"><b>Tohle není ono.</b> Zkus to znovu – nápověda je ve shrnutí a hlavních myšlenkách.</div>`;
  }
};

/* kniha */
const STAVY = [["", "Bez stavu"], ["chci", "Chci přečíst"], ["ctu", "Čtu"], ["precteno", "Přečteno"]];
F.STAVY = STAVY;
F.knihaHTML = k => {
  const st = F.stav().knihy[k.id] || "";
  const autor = k.autor && F.temata[k.autor] ? F.temata[k.autor].nazev : "";
  return `<div class="kniha"><div class="vlevo"><b>${esc(k.nazev)}</b><small>${esc(autor ? autor + " · " : "")}${k.overeno ? `${esc(k.jazyk)} · ${esc(k.zdroj)}${k.vydani ? " · " + esc(k.vydani) : ""}` : esc(k.kde)}</small></div>
  <div class="vpravo">${k.overeno ? `<a class="btn" href="${esc(k.url)}" target="_blank" rel="noopener">${F.ikona("ven", "o", "s")}Otevřít knihu<span class="sr"> (otevře se v novém okně)</span></a>` : `<span class="mala tlumene">Přímý odkaz nemáme</span>`}
  <label class="sr" for="st-${k.id}">Stav knihy ${esc(k.nazev)}</label>
  <select class="stavknihy" id="st-${k.id}" data-kniha="${k.id}">${STAVY.map(([v, t]) => `<option value="${v}" ${v === st ? "selected" : ""}>${t}</option>`).join("")}</select></div></div>`;
};
document.addEventListener("change", e => {
  const s = e.target.closest("select.stavknihy");
  if (!s) return;
  const st = F.stav();
  if (s.value) st.knihy[s.dataset.kniha] = s.value; else delete st.knihy[s.dataset.kniha];
  F.uloz(); F.zprava("Stav knihy uložen");
});

/* ===== Knihy ===== */
F.obrazovka("knihy", tr => {
  const filtr = tr.dotaz.get("stav") || "";
  const st = F.stav().knihy;
  const vse = D.knihy.slice().sort((a, b) => (F.poradi.indexOf(a.autor) + 1 || 999) - (F.poradi.indexOf(b.autor) + 1 || 999));
  const vyber = vse.filter(k => !filtr || st[k.id] === filtr);
  const posl = F.temata[F.stav().posledni];
  const kTematu = posl ? (posl.cteni || []).map(id => F.knihy[id]).find(k => k && k.overeno) : null;
  const ctu = vse.find(k => st[k.id] === "ctu" && k.overeno) || vse.find(k => st[k.id] === "chci" && k.overeno) || kTematu || F.knihy["platon-obrana"];
  const pocty = { "": vse.length }; STAVY.slice(1).forEach(([v]) => pocty[v] = vse.filter(k => st[k.id] === v).length);
  const overenych = vse.filter(k => k.overeno).length, cesky = vse.filter(k => k.jazyk === "česky").length;
  return `${hlavicka("Knihy", "Knihy", `Najdi a otevři volně dostupnou knihu. Máme ${overenych} ověřených odkazů, z toho ${cesky} ${F.cz(cesky, "kniha", "knihy", "knih")} v češtině; ostatní jsou v anglickém překladu.`,
    ctu ? `<a class="cta" href="${esc(ctu.url)}" target="_blank" rel="noopener">${F.ikona("kniha", "g")}Otevřít knihu<span class="sr">: ${esc(ctu.nazev)} (nové okno)</span></a><span class="mala tlumene">${st[ctu.id] === "ctu" ? "Právě čteš" : "Doporučujeme"}: <b>${esc(ctu.nazev)}</b></span>` : "")}
<section class="seznam glass" style="padding:16px 20px" aria-labelledby="kn-h">
  <h2 id="kn-h" class="sr">Seznam knih</h2>
  <div class="filtry" role="group" aria-label="Filtrovat podle stavu">
    ${[["", "Všechny"], ...STAVY.slice(1)].map(([v, t]) => `<a class="pill" href="#/knihy${v ? "?stav=" + v : ""}" aria-pressed="${v === filtr}">${t} (${pocty[v]})</a>`).join("")}
  </div>
  ${vyber.length ? vyber.map(F.knihaHTML).join("") : `<p class="tlumene" style="padding:16px 0">Tady zatím nic není. Stav knihy nastavíš v rozbalovacím seznamu u každé knihy.</p>`}
  <p class="mala tlumene" style="margin-top:12px">„Otevřít knihu“ vede na Wikisource nebo Internet Archive. Každý odkaz byl ověřen u zdroje. U knih bez odkazu píšeme, kde hledat.</p>
</section>`;
});

/* ===== Deník ===== */
const denIndex = (pole) => Math.floor(F.dnes() / F.den) % pole.length;
F.obrazovka("denik", () => {
  const s = F.stav();
  const c = D.citaty[denIndex(D.citaty)];
  const otazka = D.denniOtazky[denIndex(D.denniOtazky)];
  const autor = c.autor && F.temata[c.autor] ? `<a class="odkaz" href="#/tema/${c.autor}">${esc(F.temata[c.autor].nazev)}</a>` : esc(c.autorText || "");
  const zapisy = s.denik.slice().sort((a, b) => b.cas - a.cas);
  return `${hlavicka("Deník", "Deník", "Zapiš si myšlenku, otázku nebo to, co ti dnes došlo. Zápisky vidíš jen ty.", "")}
<div class="dva">
  <section class="dlazdice glass" aria-labelledby="cit-h"><h2 id="cit-h" class="kicker">${F.ikona("citat", "p", "s")} Citát dne</h2><p class="citat">„${esc(c.text)}“</p><p class="mala tlumene" style="margin-top:6px">${autor}${autor ? " · " : ""}${esc(c.misto)}</p></section>
  <section class="dlazdice glass" aria-labelledby="ot-h"><h2 id="ot-h" class="kicker">${F.ikona("otaz", "t", "s")} Otázka k zamyšlení</h2><p style="font-size:1.1em;font-weight:600">${esc(otazka)}</p><button class="btn bez" type="button" data-akce="odpovedet" style="margin-top:10px">Odpovědět v deníku</button></section>
</div>
<section class="seznam glass" style="padding:20px" aria-labelledby="zap-h">
  <h2 id="zap-h">Nový zápis</h2>
  <label for="zapis-text" class="sr">Text zápisu</label>
  <textarea id="zapis-text" placeholder="Co tě dnes zaujalo?"></textarea>
  <div class="akce" style="margin-top:12px"><button class="cta" type="button" data-akce="zapsat">${F.ikona("pero", "g")}Zapsat</button></div>
  <div style="margin-top:18px">${zapisy.length ? zapisy.map(z => `<article class="zapis"><div class="meta"><span>${F.datum(z.cas)}${z.tema && F.temata[z.tema] ? ` · <a class="odkaz" href="#/tema/${z.tema}">${esc(F.temata[z.tema].nazev)}</a>` : ""}</span>
    <button type="button" class="pill" data-akce="smazat-zapis" data-cas="${z.cas}">${F.ik("smazat")}Smazat</button></div><p>${esc(z.text)}</p></article>`).join("") : `<p class="tlumene">Zatím tu nic není. První zápis může být jedna věta.</p>`}</div>
</section>`;
});
F.akce.odpovedet = () => {
  const ta = F.$("#zapis-text");
  const otazka = D.denniOtazky[denIndex(D.denniOtazky)];
  if (!ta.value.startsWith(otazka)) ta.value = otazka + "\n\n" + ta.value;
  ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
};
F.akce.zapsat = () => {
  const ta = F.$("#zapis-text"), text = ta.value.trim();
  if (!text) { ta.focus(); F.zprava("Nejdřív něco napiš."); return; }
  const s = F.stav();
  s.denik.push({ cas: Date.now(), text, tema: s.posledni || null });
  const ok = F.uloz(); F.vykresli(); F.zprava(ok ? "Zapsáno" : "Zapsáno jen do zavření okna – uložte si zálohu.");
};
F.akce["smazat-zapis"] = el => F.potvrd("Opravdu smazat tento zápis? Nejde to vrátit.", "Smazat zápis", () => {
  const s = F.stav(); s.denik = s.denik.filter(z => String(z.cas) !== el.dataset.cas); F.uloz(); F.vykresli();
});

/* ===== Opakování ===== */
F.obrazovka("opakovani", () => {
  const fronta = F.opakovatNyni();
  if (!fronta.length) return hlavicka("Opakování", "Teď není co opakovat", "Otázky k hotovým tématům se vracejí po 1, 3, 7, 16 a více dnech. Až nějaká přijde na řadu, uvidíš na obrazovce Domů tlačítko Zopakovat.", cta("#/", "Zpět domů"));
  const id = fronta[0], t = F.temata[id], vse = F.otazkyTematu(id);
  const qi = F.opakQ && F.opakQ.id === id ? F.opakQ.qi : Math.floor(Math.random() * vse.length);
  F.opakQ = { id, qi };
  const q = vse[qi];
  const moz = F.zamichej(q.moznosti.map((m, i) => ({ m, i })), id + qi);
  return `${hlavicka(`Opakování · zbývá ${fronta.length}`, "Zopakuj si", `Otázka k tématu <a class="odkaz" href="#/tema/${id}">${esc(t.nazev)}</a>. Správná odpověď posune otázku na později, chybná ji vrátí na zítra.`, "")}
<section class="cteni glass pevne kviz"><p class="otazka" id="op-q">${esc(q.otazka)}</p>
<div role="group" aria-labelledby="op-q">${moz.map(x => `<button type="button" class="moznost" data-akce="opak-odpoved" data-id="${id}" data-q="${qi}" data-i="${x.i}">${esc(x.m)}</button>`).join("")}</div>
<div aria-live="polite" id="op-vysl"></div></section>`;
});
F.akce["opak-odpoved"] = el => {
  const id = el.dataset.id, q = F.otazkyTematu(id)[+el.dataset.q], dobre = +el.dataset.i === q.spravne;
  F.opakQ = null;
  F.$$(".moznost").forEach(b => { b.disabled = true; if (+b.dataset.i === q.spravne) b.classList.add("spravne"); });
  if (!dobre) el.classList.add("spatne");
  F.vysledekOpakovani(id, dobre);
  const zbyva = F.opakovatNyni().length;
  F.$("#op-vysl").innerHTML = `<div class="vysvetleni"><b>${dobre ? "Správně." : "Tentokrát ne."}</b> ${esc(q.proc)}</div>
  <div class="akce">${zbyva ? `<button class="cta" type="button" data-akce="obnov">${F.ikona("dal", "g")}Další otázka (${zbyva})</button>` : `<a class="cta" href="#/">${F.ikona("check", "g")}Hotovo – zpět domů</a>`}</div>`;
};
F.akce.obnov = () => F.vykresli();

/* ===== Nápověda ===== */
F.obrazovka("napoveda", () => {
  const n = F.stav().nast;
  const seg = (klic, moznosti) => `<div class="segment" role="group">${moznosti.map(([v, t]) => `<button type="button" data-akce="nastav" data-klic="${klic}" data-hodnota="${v}" aria-pressed="${n[klic] === v}">${t}</button>`).join("")}</div>`;
  const obrazku = Object.values(D.obrazky || {}).filter(o => o.soubor).length;
  return `${hlavicka("Nápověda", "Nápověda", "Jak Filka funguje, nastavení vzhledu a záloha tvých dat.", `<a class="cta" href="#/">${F.ikona("play", "g")}Začít</a>`)}
<section class="seznam glass" style="padding:22px" aria-labelledby="jak-h2"><h2 id="jak-h2">Jak Filka funguje</h2>${F.triKroky()}
  <ul class="text" style="margin:18px 0 0 1.2em;max-width:40em">
    <li><b>Pokračovat</b> na obrazovce Domů tě vždy pošle na další téma, které ještě nemáš hotové.</li>
    <li><b>Zopakovat</b> se objeví jen tehdy, když na tebe čekají otázky k opakování.</li>
    <li>Podtržená slova v textu jsou odborné pojmy – ťukni na ně a uvidíš krátké vysvětlení.</li>
    <li><b>Soustředění</b> (nahoře) schová menu a nechá jen text. Stejným tlačítkem ho vypneš.</li>
    <li><b>Hledat</b> prohledá témata, pojmy, knihy i slovníček.</li>
    <li>Na obrazovce Témata dole najdeš Časovou osu, Mapu vlivů, Sókratovský dialog a Srovnání.</li>
  </ul></section>
<section class="seznam glass" style="padding:22px" aria-labelledby="nas-h"><h2 id="nas-h">${F.ikona("nast", "", "s")} Nastavení</h2>
  <div class="nastaveni">
    <div class="volba"><span>Vzhled</span>${seg("vzhled", [["auto", "Podle systému"], ["svetly", "Den"], ["tmavy", "Noc"]])}</div>
    <div class="volba"><span>Velikost písma</span>${seg("pismo", [["normal", "Běžné"], ["velke", "Větší"]])}</div>
    <div class="volba"><span>Animace</span>${seg("pohyb", [["auto", "Podle systému"], ["omezit", "Omezit"], ["povolit", "Povolit"]])}</div>
  </div></section>
<section class="seznam glass" style="padding:22px" aria-labelledby="zal-h"><h2 id="zal-h">${F.ikona("zaloha", "o", "s")} Záloha dat</h2>
  <p class="text" style="max-width:40em">Pokrok, opakování, deník, stav knih a nastavení jsou uložené jen v tomto prohlížeči. Zálohu si stáhni do souboru a stejným souborem ji můžeš obnovit – i na jiném zařízení. Funguje i záloha ze staré verze aplikace.</p>
  <div class="akce">
    <button class="btn" type="button" data-akce="export">${F.ikona("zaloha", "o", "s")}Stáhnout zálohu</button>
    <label class="btn" for="import-soubor" style="cursor:pointer">${F.ikona("opak", "", "s")}Nahrát zálohu</label>
    <input type="file" id="import-soubor" accept=".json,application/json" class="sr" data-import>
    <button class="btn" type="button" data-akce="smazat-vse">${F.ikona("smazat", "r", "s")}Smazat všechna data</button>
  </div>
  <div id="import-vysledek" aria-live="polite"></div>
  ${F.ukladaniFunguje ? "" : `<p class="nejiste" style="margin-top:14px">Tento prohlížeč teď data neukládá (například anonymní okno nebo zakázané ukládání). Po zavření se změny ztratí – stáhni si zálohu.</p>`}
</section>
<section class="seznam glass" style="padding:22px" aria-labelledby="oo-h"><h2 id="oo-h">O obsahu a obrázcích</h2>
  <p class="text" style="max-width:40em">Filka obsahuje ${F.poradi.length} témat v ${D.okruhy.length} okruzích. U nejistých údajů je to výslovně napsané. ${obrazku} obrázků pochází z Wikimedia Commons (volné dílo nebo licence CC BY / CC BY-SA); autor a licence jsou pod každým obrázkem. Ostatní obrázky jsou jednoduché ilustrace Filky. <a class="odkaz" href="#/obrazky">Přehled všech obrázků</a>.</p>
</section>`;
});
F.akce.nastav = el => { F.stav().nast[el.dataset.klic] = el.dataset.hodnota; F.uloz(); F.pouzijNastaveni(); F.vykresli(); };

/* ===== Přehled obrázků ===== */
F.obrazovka("obrazky", () => {
  const radky = F.poradi.concat(D.okruhy.map(o => "okruh-" + o.id)).map(id => {
    const o = F.obrazek(id), nazev = F.temata[id] ? F.temata[id].nazev : "Okruh: " + F.okruhy[id.slice(6)].nazev;
    return `<tr><th scope="row">${esc(nazev)}</th><td>${o && o.soubor ? `${esc(o.autor)} · ${esc(o.licence)} · <a class="odkaz" href="${esc(o.commons)}" target="_blank" rel="noopener">Commons</a>` : "Ilustrace Filky"}</td></tr>`;
  }).join("");
  return `${hlavicka("Nápověda", "Obrázky a jejich autoři", "Seznam obrázků ke všem tématům a okruhům, s autorem, licencí a zdrojem.", `<a class="cta" href="#/napoveda">${F.ikona("zpet", "g")}Zpět do Nápovědy</a>`)}
<section class="seznam glass" style="padding:16px 20px;overflow-x:auto"><table class="srovnani-tab" style="min-width:0"><tbody>${radky}</tbody></table></section>`;
});

/* ===== Nenalezeno ===== */
F.nenalezeno = () => hlavicka("", "Tahle stránka tu není", "Odkaz je možná starý nebo neúplný.", cta("#/", "Zpět domů"));
F.obrazovka("nenalezeno", () => F.nenalezeno());
})();
