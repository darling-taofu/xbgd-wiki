import urllib.request, urllib.parse, json, time, os, hashlib, io
from PIL import Image
UA="Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36"
API="https://wiki.biligame.com/xbgd/api.php"
def api(p):
    p=dict(p); p["format"]="json"
    req=urllib.request.Request(API+"?"+urllib.parse.urlencode(p), headers={"User-Agent":UA})
    return json.loads(urllib.request.urlopen(req, timeout=40).read().decode())
def dl(u):
    req=urllib.request.Request(u, headers={"User-Agent":UA,"Referer":"https://wiki.biligame.com/xbgd/"})
    return urllib.request.urlopen(req, timeout=60).read()
cats=json.load(open("raw/cats.json"))
titles=cats["种子"]
imgmap=json.load(open("raw/imgmap.json"))
os.makedirs("app/assets/img", exist_ok=True)
miss=0
for i in range(0,len(titles),50):
    chunk=titles[i:i+50]
    d=api(dict(action="query",prop="imageinfo",iiprop="url",iiurlwidth="200",
               titles="|".join("File:"+t+".png" for t in chunk)))
    urls={}
    for p in d.get("query",{}).get("pages",{}).values():
        ii=p.get("imageinfo")
        if ii:
            n=p["title"].split(":",1)[-1][:-4]
            urls[n]=ii[0].get("thumburl") or ii[0].get("url")
    for t in chunk:
        if t in imgmap: continue
        u=urls.get(t)
        if not u: miss+=1; continue
        try:
            im=Image.open(io.BytesIO(dl(u))).convert("RGBA"); im.thumbnail((180,180))
            fn=hashlib.md5(t.encode()).hexdigest()[:12]+".webp"
            im.save("app/assets/img/"+fn,"WEBP",quality=80,method=4)
            imgmap[t]=fn
        except Exception as e: print("err",t,e)
    time.sleep(0.2)
json.dump(imgmap, open("raw/imgmap.json","w"), ensure_ascii=False, indent=1)
print("seeds in map", sum(1 for t in titles if t in imgmap), "of", len(titles), "missing", miss)
