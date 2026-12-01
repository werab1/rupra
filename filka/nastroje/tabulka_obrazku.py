"""Vypíše tabulku obrázků (Markdown) do OBRAZKY.md: téma, soubor, autor, licence, zdroj,
a seznam témat, ke kterým nemáme fotografii (mají ilustraci Filky).
Spouštějte ze složky filka/:  python3 nastroje/tabulka_obrazku.py"""
import json, subprocess

js = r"""
global.window=global;require('./obsah/00-zaklad.js');const fs=require('fs');
for(const f of fs.readdirSync('obsah').sort()) if(f!=='00-zaklad.js') require('./obsah/'+f);
require('./obrazky/obrazky.js');const D=Filka.d;const nazvy={};
D.myslitele.forEach(m=>nazvy[m.id]=m.jmeno);D.pojmy.forEach(p=>nazvy[p.id]=p.nazev);
D.okruhy.forEach(o=>nazvy['okruh-'+o.id]='Okruh: '+o.nazev);
const poradi=[];D.okruhy.forEach(o=>{poradi.push('okruh-'+o.id);o.poradi.forEach(i=>poradi.push(i))});
console.log(JSON.stringify({nazvy,poradi,obrazky:D.obrazky}));
"""
d = json.loads(subprocess.check_output(["node", "-e", js]))
radky, chybi = [], []
for i in d["poradi"]:
    o = d["obrazky"].get(i, {})
    n = d["nazvy"][i]
    if o.get("soubor"):
        lic = f"[{o['licence']}]({o['licenceUrl']})" if o.get("licenceUrl") else o["licence"]
        autor = o["autor"].replace("|", "/")
        radky.append(f"| {n} | `{o['soubor']}` | {autor} | {lic} | [Commons]({o['commons']}) |")
    else:
        chybi.append(f"- {n} → `obrazky/ilustrace/{i}.svg`")
out = ["# Obrázky ve Filce", "",
       f"Fotografií a historických děl z Wikimedia Commons: **{len(radky)}**. Ilustrací Filky (SVG): **{len(chybi)}**.", "",
       "Všechny obrázky z Commons mají licenci volné dílo (public domain), CC0, CC BY nebo CC BY-SA. Údaje pocházejí z metadat Commons (extmetadata).", "",
       "| Téma | Soubor | Autor | Licence | Zdroj |", "|---|---|---|---|---|", *radky, "",
       "## Témata bez fotografie (mají ilustraci Filky)", "",
       "U těchto témat se nepodařilo najít nebo stáhnout vhodný volný obrázek. Místo něj se zobrazí jednoduchá ilustrace ve stylu aplikace, označená jako ilustrace Filky.", "",
       *chybi, ""]
open("OBRAZKY.md", "w", encoding="utf-8").write("\n".join(out))
print(len(radky), "s fotografií,", len(chybi), "s ilustrací")
