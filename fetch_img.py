import urllib.request, urllib.parse, json, time, os, hashlib, io
from PIL import Image
UA="Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36"
API="https://wiki.biligame.com/xbgd/api.php"
def api(params):
    params=dict(params); params.update(format="json")
    for i in range(4):
        try:
            req=urllib.request.Request(API+"?"+urllib.parse.urlencode(params), headers={"User-Agent":UA})
            return json.loads(urllib.request.urlopen(req, timeout=40).read().decode())
        except Exception as e:
            print("retry", e); time.sleep(2)
    return {}
def dl(url):
    for i in range(3):
        try:
            req=urllib.request.Request(url, headers={"User-Agent":UA,"Referer":"https://wiki.biligame.com/xbgd/"})
            return urllib.request.urlopen(req, timeout=60).read()
        except Exception as e:
            print("dl retry", e); time.sleep(2)
    return None

cats=json.load(open("raw/cats.json"))
titles=[]
for c in ["花","作物"]: titles += cats[c]
titles=list(dict.fromkeys(titles))
os.makedirs("app/assets/img", exist_ok=True)

urls={}
for i in range(0,len(titles),50):
    chunk=titles[i:i+50]
    d=api(dict(action="query", prop="imageinfo", iiprop="url", iiurlwidth="200",
               titles="|".join("File:"+t+".png" for t in chunk)))
    norm={}
    for n in d.get("query",{}).get("normalized",[]): norm[n["to"]]=n["from"]
    for p in d.get("query",{}).get("pages",{}).values():
        t=p["title"]
        if t in norm: t=norm[t]
        # normalized strips "File:" too; map back
        ii=p.get("imageinfo")
        if ii and "缩略图" not in t:
            # find original title from chunk
            pass
        if ii:
            urls[t]=ii[0].get("thumburl") or ii[0].get("url")
    time.sleep(0.2)

# map normalized titles to original titles
# redo matching: query returned title may be "文件:白百合.png" normalized from "File:白百合.png"
def match(t):
    name=t.split(":",1)[-1]
    for x in titles:
        if x+".png"==name: return x
    return None
mapping={}
for t,u in urls.items():
    m=match(t)
    if m: mapping[m]=u
print("found urls", len(mapping), "of", len(titles), "raw", len(urls))

imgmap={}
for idx,(t,u) in enumerate(mapping.items()):
    raw=dl(u)
    if not raw: continue
    try:
        im=Image.open(io.BytesIO(raw)).convert("RGBA")
        im.thumbnail((180,180))
        h=hashlib.md5(t.encode()).hexdigest()[:12]
        fn=h+".webp"
        im.save("app/assets/img/"+fn, "WEBP", quality=80, method=4)
        imgmap[t]=fn
    except Exception as e:
        print("imgerr",t,e)
    if idx%30==0: print(idx, t, len(raw))
json.dump(imgmap, open("raw/imgmap.json","w"), ensure_ascii=False, indent=1)
print("saved", len(imgmap), "total size", sum(os.path.getsize("app/assets/img/"+f) for f in os.listdir("app/assets/img")))
