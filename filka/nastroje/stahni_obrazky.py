"""Stáhne obrázky z Wikimedia Commons pro témata Filky.
Použití: python3 nastroje/stahni_obrazky.py   (spouštět ze složky filka/)
Výsledek: obrazky/<id>.jpg a obrazky/obrazky.json (metadata: autor, licence, zdroj).
Bere jen volné licence: Public domain, CC0, CC BY, CC BY-SA (žádné NC/ND)."""
import json, os, re, sys, time, urllib.parse, urllib.request, io, html
from PIL import Image

UA = "FilkaStudyApp/1.0 (offline educational app; https://github.com/werab1/rupra)"
KANDIDATI = json.load(open("nastroje/obrazky-kandidati.json", encoding="utf-8"))
VYSTUP = "obrazky/obrazky.json"
hotovo = json.load(open(VYSTUP, encoding="utf-8")) if os.path.exists(VYSTUP) else {}

def get(url, binary=False, tries=8):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                data = r.read()
                return data if binary else json.loads(data)
        except urllib.error.HTTPError as e:
            wait = int(e.headers.get("retry-after") or 0) or (5 * (i + 1))
            print(f"  HTTP {e.code}, čekám {wait+2}s", flush=True)
            time.sleep(wait + 2)
        except Exception as e:
            print("  chyba", e, url[:120], flush=True); time.sleep(5 * (i + 1))
    raise RuntimeError("nepodařilo se: " + url)

def api(base, params):
    params.update({"format": "json", "formatversion": "2"})
    time.sleep(2)
    return get(base + "?" + urllib.parse.urlencode(params))

def cisty(t):
    t = re.sub(r"<[^>]+>", "", t or "")
    return html.unescape(re.sub(r"\s+", " ", t)).strip()

VOLNE = re.compile(r"^(public domain|pd|cc0|cc[ -]by([ -]sa)?[ -]?\d|cc[ -]by([ -]sa)?$|cc-by|cc-by-sa)", re.I)
def volna(lic):
    l = (lic or "").lower()
    if "nc" in re.split(r"[ -]", l) or "nd" in re.split(r"[ -]", l): return False
    return bool(VOLNE.match(l.strip())) or l.startswith("public domain") or "cc0" in l

CACHE = "nastroje/.cache-obrazky.json"
cache = json.load(open(CACHE)) if os.path.exists(CACHE) else {}
# 1) názvy obrázků článků (dávky po 40)
vsechny = sorted({t for k in KANDIDATI.values() for t in k.get("wiki", [])})
pageimg = cache.get("pageimg", {})
dotazano = set(cache.get("dotazano", []) or (list(pageimg) if pageimg else []))
nove = [t for t in vsechny if t not in dotazano]
for i in range(0, len(nove), 40):
    d = api("https://en.wikipedia.org/w/api.php", {"action": "query", "prop": "pageimages", "piprop": "name",
            "redirects": "1", "titles": "|".join(nove[i:i+40])})
    q = d["query"]; mapa = {}
    for r in q.get("normalized", []) + q.get("redirects", []): mapa[r["from"]] = r["to"]
    for p in q["pages"]:
        if p.get("pageimage"): pageimg[p["title"]] = "File:" + p["pageimage"]
    for t in nove[i:i+40]:
        dotazano.add(t)
        x = t
        while x in mapa: x = mapa[x]
        if x in pageimg: pageimg[t] = pageimg[x]
print("pageimages:", len(pageimg), flush=True)
cache["pageimg"] = pageimg; cache["dotazano"] = sorted(dotazano); json.dump(cache, open(CACHE, "w"))

# 2) metadata z Commons
soubory = sorted({f for k in KANDIDATI.values() for f in k.get("soubory", [])} | set(pageimg.values()))
meta = cache.get("meta", {})
chybi = [f for f in soubory if f not in meta and f not in cache.get("zadne", [])]
for i in range(0, len(chybi), 20):
    d = api("https://commons.wikimedia.org/w/api.php", {"action": "query", "prop": "imageinfo",
            "iiprop": "url|extmetadata|size", "iiurlwidth": "800", "redirects": "1", "titles": "|".join(chybi[i:i+20])})
    q = d["query"]; zpet = {}
    for t in chybi[i:i+20]:
        x = t
        for r in q.get("normalized", []) + q.get("redirects", []):
            if r["from"] == x: x = r["to"]
        for r in q.get("redirects", []):
            if r["from"] == x: x = r["to"]
        zpet[x] = t
    for p in q["pages"]:
        if "imageinfo" not in p: continue
        ii = p["imageinfo"][0]; em = ii.get("extmetadata", {})
        meta[zpet.get(p["title"], p["title"])] = {
            "nazev": p["title"], "thumb": ii.get("thumburl") or ii["url"], "stranka": ii["descriptionurl"],
            "autor": cisty(em.get("Artist", {}).get("value")) or "neuveden",
            "licence": cisty(em.get("LicenseShortName", {}).get("value")),
            "licenceUrl": cisty(em.get("LicenseUrl", {}).get("value")),
            "popis": cisty(em.get("ObjectName", {}).get("value"))}
print("metadata:", len(meta), flush=True)
cache["meta"] = meta; cache["zadne"] = [f for f in chybi if f not in meta]; json.dump(cache, open(CACHE, "w"))

# 3) výběr a stažení
pouzite = {v["commons"] for v in hotovo.values() if v.get("commons")}
# pořadí: nejdřív témata (myslitelé mají přednost u portrétů), obrázky okruhů až nakonec
MYSL = set(json.load(open("nastroje/.myslitele.json"))) if os.path.exists("nastroje/.myslitele.json") else set()
for tid, k in sorted(KANDIDATI.items(), key=lambda x: (x[0].startswith("okruh-"), x[0] not in MYSL)):
    if tid in hotovo and hotovo[tid].get("soubor"): continue
    kand = list(k.get("soubory", [])) + [pageimg[t] for t in k.get("wiki", []) if t in pageimg]
    vybrano = None
    for f in kand:
        m = meta.get(f)
        if not m: continue
        if not volna(m["licence"]): print(f"  {tid}: {f} nevolná licence ({m['licence']})"); continue
        if m["stranka"] in pouzite and not k.get("smi_opakovat"): continue
        if m["thumb"].lower().endswith((".svg", ".svg.png")) and not k.get("svg_ok"): pass
        vybrano = m; break
    if not vybrano:
        print(f"{tid}: NENALEZENO", flush=True); hotovo[tid] = {"soubor": None}; continue
    time.sleep(2)
    url = vybrano["thumb"].replace("://thumb.wikimedia.org/", "://upload.wikimedia.org/").split("?")[0]
    try: data = get(url, binary=True, tries=4)
    except RuntimeError: print(f"{tid}: STAŽENÍ SELHALO", flush=True); continue
    im = Image.open(io.BytesIO(data))
    if im.mode in ("RGBA", "LA", "P"):
        im = im.convert("RGBA"); bg = Image.new("RGB", im.size, (255, 255, 255)); bg.paste(im, mask=im.split()[-1]); im = bg
    else: im = im.convert("RGB")
    if im.width > 800: im = im.resize((800, round(im.height * 800 / im.width)), Image.LANCZOS)
    cesta = f"obrazky/{tid}.jpg"; im.save(cesta, "JPEG", quality=82, optimize=True, progressive=True)
    hotovo[tid] = {"soubor": cesta, "commons": vybrano["stranka"], "nazevSouboru": vybrano["nazev"],
                   "autor": vybrano["autor"], "licence": vybrano["licence"], "licenceUrl": vybrano["licenceUrl"],
                   "sirka": im.width, "vyska": im.height}
    pouzite.add(vybrano["stranka"])
    print(f"{tid}: {vybrano['nazev']} [{vybrano['licence']}]", flush=True)
    json.dump(hotovo, open(VYSTUP, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump(hotovo, open(VYSTUP, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("HOTOVO", sum(1 for v in hotovo.values() if v.get("soubor")), "/", len(hotovo))
