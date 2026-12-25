import json, time, hashlib, io, os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
exec(open("q.py").read())
cats=json.load(open("raw/shopcats.json"))
titles=[]
for c in cats: titles+=cats[c]
titles=list(dict.fromkeys(titles))
print("titles",len(titles))

def grab_batch(chunk):
    d=api(dict(action="query",prop="imageinfo",iiprop="url",iiurlwidth="200",
               titles="|".join("File:"+t+".png" for t in chunk)))
    got={}
    for p in d.get("query",{}).get("pages",{}).values():
        ii=p.get("imageinfo")
        if ii:
            nm=p["title"].split(":",1)[-1]
            if nm.endswith(".png"): nm=nm[:-4]
            got[nm]=ii[0].get("thumburl") or ii[0].get("url")
    return got

urls={}
for i in range(0,len(titles),40):
    chunk=titles[i:i+40]
    urls.update(grab_batch(chunk))
    if i%400==0: print("info",i,len(urls))
    time.sleep(0.15)
print("found urls",len(urls))

def dl(u):
    for i in range(3):
        try:
            import urllib.request
            req=urllib.request.Request(u, headers={"User-Agent":"Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36","Referer":"https://wiki.biligame.com/xbgd/"})
            return urllib.request.urlopen(req, timeout=60).read()
        except Exception as e:
            time.sleep(1.5)
    return None

imgmap=json.load(open("raw/shopimgmap.json")) if os.path.exists("raw/shopimgmap.json") else json.load(open("raw/imgmap.json"))
out={}
def work(item):
    k,u=item
    if k in imgmap: return (k,imgmap[k])
    raw=dl(u)
    if not raw: return (k,None)
    try:
        im=Image.open(io.BytesIO(raw)).convert("RGBA"); im.thumbnail((180,180))
        fn=hashlib.md5(k.encode()).hexdigest()[:12]+".webp"
        im.save("app/assets/img/"+fn,"WEBP",quality=80,method=4)
        return (k,fn)
    except Exception as e:
        return (k,None)

with ThreadPoolExecutor(max_workers=6) as ex:
    for i,(k,fn) in enumerate(ex.map(work, urls.items())):
        if fn: out[k]=fn
        if i%200==0: print("dl",i,len(out))
print("done",len(out))
json.dump(out, open("raw/shopimgmap.json","w"), ensure_ascii=False, indent=1)
