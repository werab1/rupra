"""Filka – sestaví obrazky/obrazky.js z obrazky/obrazky.json a nakreslí ilustrace (SVG)
pro témata a okruhy, ke kterým nemáme volný obrázek z Wikimedia Commons.
Spouštějte ze složky filka/:  python3 nastroje/sestav_obrazky.py
"""
import json, os, re, subprocess, hashlib, html

os.makedirs("obrazky/ilustrace", exist_ok=True)
meta = json.load(open("obrazky/obrazky.json", encoding="utf-8")) if os.path.exists("obrazky/obrazky.json") else {}

# načíst seznam témat a schémat přes Node (data jsou v JS souborech)
js = r"""
global.window=global;require('./obsah/00-zaklad.js');
const fs=require('fs');for(const f of fs.readdirSync('obsah').sort()) if(f!=='00-zaklad.js') require('./obsah/'+f);
const D=Filka.d;const out={temata:{},okruhy:{}};
D.myslitele.forEach(m=>out.temata[m.id]={nazev:m.jmeno,typ:'myslitel'});
D.pojmy.forEach(p=>out.temata[p.id]={nazev:p.nazev,typ:'pojem'});
D.okruhy.forEach(o=>out.okruhy['okruh-'+o.id]={nazev:o.nazev,typ:'okruh'});
for(const [k,s] of Object.entries(D.schemata)) if(out.temata[k]) out.temata[k].schema=s.typ;
console.log(JSON.stringify(out));
"""
data = json.loads(subprocess.check_output(["node", "-e", js]))
vse = {**data["temata"], **data["okruhy"]}

def h(s): return int(hashlib.md5(s.encode()).hexdigest(), 16)
def orb(cx, cy, r, barva):
    c = {"modra": ("#bff0ff", "#4fb6ff", "#0a63c9"), "zelena": ("#e3ffc2", "#7fe35a", "#2ea31f"),
         "zlata": ("#fff3c4", "#ffc94a", "#e8860a"), "fialova": ("#f1e3ff", "#b58cff", "#6a3fd1"),
         "tyrkys": ("#d4fff7", "#4fe0cf", "#0a9e93")}[barva]
    gid = f"o{cx}{cy}{r}{barva}"
    return (f'<radialGradient id="{gid}" cx=".5" cy=".3" r=".75"><stop offset="0" stop-color="{c[0]}"/><stop offset=".4" stop-color="{c[1]}"/><stop offset="1" stop-color="{c[2]}"/></radialGradient>',
            f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#{gid})" stroke="#fff" stroke-opacity=".8" stroke-width="2"/>'
            f'<ellipse cx="{cx}" cy="{cy - r*0.45}" rx="{r*0.62}" ry="{r*0.38}" fill="url(#lesk)"/>')
BARVY = ["modra", "zelena", "zlata", "fialova", "tyrkys"]

def motiv(id_, typ):
    """Vrátí (defs, tělo) abstraktního motivu podle typu schématu nebo podle id."""
    b = BARVY[h(id_) % 5]; b2 = BARVY[(h(id_) // 5) % 5]
    defs, body = [], []
    def add(o): defs.append(o[0]); body.append(o[1])
    if typ == "tok":
        pts = [(140, 300), (260, 250), (380, 300), (500, 250), (620, 300)][:4 + h(id_) % 2]
        body.append('<path d="M' + " L".join(f"{x} {y}" for x, y in pts) + '" stroke="#fff" stroke-opacity=".8" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="2 14"/>')
        for i, (x, y) in enumerate(pts): add(orb(x, y, 46 if i == len(pts) - 1 else 34, b if i < len(pts) - 1 else b2))
    elif typ == "dvojice":
        body.append('<path d="M290 300 Q400 240 510 300" stroke="#fff" stroke-opacity=".8" stroke-width="5" fill="none"/>')
        add(orb(250, 300, 80, b)); add(orb(550, 300, 80, b2))
    elif typ == "trojice":
        body.append('<path d="M260 360 L540 360 L400 190 Z" stroke="#fff" stroke-opacity=".7" stroke-width="4" fill="none"/>')
        add(orb(260, 360, 58, b)); add(orb(540, 360, 58, b)); add(orb(400, 190, 74, b2))
    elif typ == "vrstvy":
        for i in range(4):
            w = 420 - i * 80; y = 420 - i * 70
            body.append(f'<rect x="{400 - w/2}" y="{y - 26}" width="{w}" height="52" rx="26" fill="#fff" fill-opacity="{.35 + i*.12}" stroke="#fff" stroke-opacity=".9"/>')
        add(orb(400, 150, 44, b2))
    else:
        k = h(id_) % 4
        if k == 0:  # záře
            for i in range(12):
                body.append(f'<line x1="400" y1="300" x2="{400 + 230*__import__("math").cos(i*0.5236):.0f}" y2="{300 + 230*__import__("math").sin(i*0.5236):.0f}" stroke="#fff" stroke-opacity=".35" stroke-width="10" stroke-linecap="round"/>')
            add(orb(400, 300, 110, b))
        elif k == 1:  # souhvězdí
            import random; r = random.Random(h(id_))
            pts = [(r.randint(150, 650), r.randint(150, 450)) for _ in range(6)]
            body.append('<path d="M' + " L".join(f"{x} {y}" for x, y in pts) + '" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none"/>')
            for i, (x, y) in enumerate(pts): add(orb(x, y, 22 + (i % 3) * 10, b if i % 2 else b2))
        elif k == 2:  # vlny a bublina
            for i in range(4):
                body.append(f'<path d="M80 {360 + i*28} Q240 {320 + i*28} 400 {360 + i*28} T720 {360 + i*28}" stroke="#fff" stroke-opacity="{.7 - i*.12}" stroke-width="6" fill="none"/>')
            add(orb(400, 220, 90, b))
        else:  # soustředné kruhy
            for i, rr in enumerate([210, 160, 110]):
                body.append(f'<circle cx="400" cy="300" r="{rr}" fill="none" stroke="#fff" stroke-opacity="{.25 + i*.2}" stroke-width="4"/>')
            add(orb(400, 300, 64, b)); add(orb(560, 190, 26, b2))
    return "".join(defs), "".join(body)

def svg(id_, info):
    defs, body = motiv(id_, info.get("schema"))
    nazev = html.escape(info["nazev"])
    velikost = 40 if len(info["nazev"]) < 26 else 32 if len(info["nazev"]) < 40 else 26
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 640" role="img" aria-label="Ilustrace Filky: {nazev}">
<defs><linearGradient id="nebe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f8ee8"/><stop offset=".7" stop-color="#9fd8ff"/><stop offset="1" stop-color="#dff4ff"/></linearGradient>
<linearGradient id="trava" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8f56a"/><stop offset="1" stop-color="#3fae27"/></linearGradient>
<linearGradient id="lesk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>{defs}</defs>
<rect width="800" height="640" fill="url(#nebe)"/>
<path d="M0 560 Q200 500 420 535 T800 520 V640 H0Z" fill="url(#trava)"/>
{body}
</svg>
'''

def autor_cesky(a):
    a = (a or "").strip()
    # Commons někdy vrací totéž jméno dvakrát za sebou („Unknown authorUnknown author“)
    for n in range(1, len(a) // 2 + 1):
        if len(a) % n == 0 and a == a[:n] * (len(a) // n) and len(a) // n > 1: a = a[:n]; break
    if a.lower().startswith(("unknown", "see filename")) or a.lower() in ("anonymous", "anonym", "neuveden", ""):
        return "Neznámý autor"
    return a[:160]
def licence_cesky(l):
    return "volné dílo (public domain)" if (l or "").lower().startswith(("public domain", "pd")) else l

# ručně vyřazené obrázky (stažené automaticky, ale nezobrazují dané téma)
VYRAZENE = {"pseudo-dionysios": "soubor Plotin.jpg zobrazuje Plótína, ne Pseudo-Dionýsia"}

vystup = {}
ilustraci = 0
for id_, info in vse.items():
    m = meta.get(id_)
    if m and m.get("soubor") and os.path.exists(m["soubor"]) and id_ not in VYRAZENE:
        vystup[id_] = {k: m[k] for k in ("soubor", "commons", "nazevSouboru", "autor", "licence", "licenceUrl") if k in m}
        vystup[id_]["autor"] = autor_cesky(m.get("autor")); vystup[id_]["licence"] = licence_cesky(m.get("licence"))
    else:
        open(f"obrazky/ilustrace/{id_}.svg", "w", encoding="utf-8").write(svg(id_, info))
        vystup[id_] = {"soubor": None, "ilustrace": f"obrazky/ilustrace/{id_}.svg"}
        ilustraci += 1
for i in VYRAZENE:
    if os.path.exists(f"obrazky/{i}.jpg"): os.remove(f"obrazky/{i}.jpg")
# odstranit staré ilustrace k tématům, která už mají fotografii
for f in os.listdir("obrazky/ilustrace"):
    i = f[:-4]
    if i in vystup and vystup[i].get("soubor"): os.remove(f"obrazky/ilustrace/{f}")

hlava = ("/* Filka – údaje o obrázcích. Vytvořeno skriptem nastroje/sestav_obrazky.py z obrazky/obrazky.json.\n"
         "   soubor: cesta k obrázku z Wikimedia Commons; commons: stránka souboru; autor, licence, licenceUrl.\n"
         "   soubor: null = obrázek nemáme, zobrazí se ilustrace Filky z obrazky/ilustrace/. */\n")
open("obrazky/obrazky.js", "w", encoding="utf-8").write(hlava + "Filka.pridej(\"obrazky\", " + json.dumps(vystup, ensure_ascii=False, indent=1) + ");\n")
print("fotografií:", sum(1 for v in vystup.values() if v.get("soubor")), "ilustrací:", ilustraci, "celkem:", len(vystup))
