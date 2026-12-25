import urllib.request, urllib.parse, json, time
UA="Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36"
API="https://wiki.biligame.com/xbgd/api.php"
def api(p):
    p=dict(p); p["format"]="json"
    for i in range(4):
        try:
            req=urllib.request.Request(API+"?"+urllib.parse.urlencode(p), headers={"User-Agent":UA})
            return json.loads(urllib.request.urlopen(req, timeout=40).read().decode())
        except Exception as e:
            time.sleep(2)
    return {}
def members(cat):
    out=[]; cont={}
    while True:
        p=dict(action="query", list="categorymembers", cmtitle="Category:"+cat, cmlimit="500", cmtype="page")
        p.update(cont); d=api(p)
        out += [m["title"] for m in d.get("query",{}).get("categorymembers",[])]
        if "continue" in d: cont=d["continue"]
        else: break
    return out
cats={c:members(c) for c in ["水生生物","海岸生物","陆生生物","友邻"]}
titles=[]
for c in cats: titles+=cats[c]
titles=list(dict.fromkeys(titles))
print("total", len(titles))
pages={}
for i in range(0,len(titles),40):
    chunk=titles[i:i+40]
    d=api(dict(action="query", prop="revisions", rvprop="content", rvslots="main", titles="|".join(chunk)))
    for p in d.get("query",{}).get("pages",{}).values():
        revs=p.get("revisions",[])
        pages[p["title"]]=revs[0]["slots"]["main"]["*"] if revs else ""
    time.sleep(0.2)
json.dump(cats, open("raw/biocats.json","w"), ensure_ascii=False, indent=1)
json.dump(pages, open("raw/biopages.json","w"), ensure_ascii=False)
print("fetched", len(pages))
