import urllib.request, urllib.parse, json, time, os
UA="Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36"
API="https://wiki.biligame.com/xbgd/api.php"
def api(params):
    params=dict(params); params.update(format="json")
    url=API+"?"+urllib.parse.urlencode(params)
    for i in range(4):
        try:
            req=urllib.request.Request(url, headers={"User-Agent":UA})
            return json.loads(urllib.request.urlopen(req, timeout=40).read().decode())
        except Exception as e:
            print("retry", e); time.sleep(2)
    return {}

def cat_members(cat):
    out=[]; cont={}
    while True:
        p=dict(action="query", list="categorymembers", cmtitle="Category:"+cat, cmlimit="500", cmtype="page")
        p.update(cont); d=api(p)
        ms=d.get("query",{}).get("categorymembers",[])
        out += [(m["title"],m["ns"]) for m in ms]
        if "continue" in d: cont=d["continue"]
        else: break
    return out

def get_wikitext(titles):
    out={}
    for i in range(0,len(titles),40):
        chunk=titles[i:i+40]
        d=api(dict(action="query", prop="revisions", rvprop="content", rvslots="main", titles="|".join(chunk)))
        pages=d.get("query",{}).get("pages",{})
        for p in pages.values():
            revs=p.get("revisions",[])
            out[p["title"]]=revs[0]["slots"]["main"]["*"] if revs else ""
        time.sleep(0.2)
    return out

def get_thumb(titles):
    out={}
    for i in range(0,len(titles),50):
        chunk=titles[i:i+50]
        d=api(dict(action="query", prop="pageimages", pithumbsize="300", pilimit="50", titles="|".join(chunk)))
        for p in d.get("query",{}).get("pages",{}).values():
            th=p.get("thumbnail")
            if th: out[p["title"]]=th["source"]
        time.sleep(0.2)
    return out

cats=["花","作物","种子"]
cats_data={}
for c in cats:
    m=cat_members(c); cats_data[c]=[t for t,ns in m if ns==0]
    print(c, len(cats_data[c]))
json.dump(cats_data, open("raw/cats.json","w"), ensure_ascii=False, indent=1)
alltitles=[]
for c in cats: alltitles += cats_data[c]
alltitles=list(dict.fromkeys(alltitles))
print("unique", len(alltitles))
wt=get_wikitext(alltitles)
json.dump(wt, open("raw/pages.json","w"), ensure_ascii=False)
print("wikitext", len(wt))
th=get_thumb(alltitles)
json.dump(th, open("raw/images.json","w"), ensure_ascii=False, indent=1)
print("thumbs", len(th), "of", len(alltitles))
