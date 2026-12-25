import urllib.request, urllib.parse, json, time, os, hashlib, io
from PIL import Image
UA="Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36"
API="https://wiki.biligame.com/xbgd/api.php"
def api(p):
    p=dict(p); p["format"]="json"
    for i in range(4):
        try:
            req=urllib.request.Request(API+"?"+urllib.parse.urlencode(p), headers={"User-Agent":UA})
            return json.loads(urllib.request.urlopen(req, timeout=40).read().decode())
        except Exception as e:
            print("retry",e); time.sleep(2)
    return {}
def dl(u):
    for i in range(3):
        try:
            req=urllib.request.Request(u, headers={"User-Agent":UA,"Referer":"https://wiki.biligame.com/xbgd/"})
            return urllib.request.urlopen(req, timeout=60).read()
        except Exception as e:
            print("dl retry",e); time.sleep(2)
    return None
cats=json.load(open("raw/biocats.json"))
creatures=[]
for c in ["水生生物","海岸生物","陆生生物"]: creatures += cats[c]
friends=[t for t in cats["友邻"] if t not in ("友邻预设","幻雪")]
print("creatures",len(creatures),"friends",len(friends))

def grab(pairs, tag):
    """pairs: list of (key, File title)"""
    out={}
    for i in range(0,len(pairs),40):
        chunk=pairs[i:i+40]
        d=api(dict(action="query",prop="imageinfo",iiprop="url",iiurlwidth="200",
                   titles="|".join("File:"+ft for _,ft in chunk)))
        got={}
        for p in d.get("query",{}).get("pages",{}).values():
            ii=p.get("imageinfo")
            if ii:
                nm=p["title"].split(":",1)[-1]
                got[nm]=ii[0].get("thumburl") or ii[0].get("url")
        for key,ft in chunk:
            u=got.get(ft)
            if u: out[key]=u
        time.sleep(0.2)
    print(tag,"found",len(out),"of",len(pairs))
    return out

c_pairs=[(t, t+".png") for t in creatures]
f_pairs=[(t, "头像 "+t+".png") for t in friends]
cu=grab(c_pairs,"creature"); fu=grab(f_pairs,"friend")
urls={}; urls.update(cu); urls.update(fu)
imgmap=json.load(open("raw/imgmap.json"))
newmap={}
for i,(k,u) in enumerate(urls.items()):
    if k in imgmap: newmap[k]=imgmap[k]; continue
    raw=dl(u)
    if not raw: continue
    try:
        im=Image.open(io.BytesIO(raw)).convert("RGBA"); im.thumbnail((180,180))
        fn=hashlib.md5(k.encode()).hexdigest()[:12]+".webp"
        im.save("app/assets/img/"+fn,"WEBP",quality=80,method=4)
        newmap[k]=fn
    except Exception as e: print("imgerr",k,e)
    if i%40==0: print(i,k,len(raw))
print("downloaded",len(newmap),"of",len(urls))
json.dump(newmap, open("raw/bioimgmap.json","w"), ensure_ascii=False, indent=1)
