import json, urllib.request, time, hashlib, io, os
from PIL import Image

BASE="https://act-api-takumi-static.mihoyo.com"
UA="Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36"

def oapi(url):
    for i in range(4):
        try:
            req=urllib.request.Request(url, headers={"User-Agent":UA,"x-rpc-wiki_app":"hyg"})
            return json.loads(urllib.request.urlopen(req, timeout=40).read().decode())
        except Exception as e:
            print("retry", e); time.sleep(2)
    return {}

def detail(cid):
    j=oapi(BASE+f"/hoyowiki/hyg/wapi/entry_page?app_sn=hyg_wiki&entry_page_id={cid}&lang=zh-cn")
    return j.get("data",{}).get("page",{})

def profile(p):
    for m in p.get("modules",[]):
        for c in m.get("components",[]):
            if c.get("component_id")=="profile_base_info":
                try: return json.loads(c["data"])
                except Exception: return {}
    return {}

def kvmap(lst):
    d={}
    for x in (lst or []):
        v=x.get("value")
        if isinstance(v,list): v="、".join(v)
        d[x.get("key")]=v
    return d

def dl(url):
    import urllib.request
    for i in range(3):
        try:
            req=urllib.request.Request(url, headers={"User-Agent":UA,"Referer":"https://baike.mihoyo.com/"})
            return urllib.request.urlopen(req, timeout=60).read()
        except Exception:
            time.sleep(1.5)
    return None

def save_img(key,url):
    if not url: return ""
    raw=dl(url)
    if not raw: return ""
    try:
        im=Image.open(io.BytesIO(raw)).convert("RGBA"); im.thumbnail((180,180))
        fn=hashlib.md5(("off_"+key).encode()).hexdigest()[:12]+".webp"
        im.save("app/assets/img/"+fn,"WEBP",quality=80,method=4)
        return fn
    except Exception as e:
        print("img err",key,e); return ""

def ext_filters(e):
    txt=e.get("ext") or ""
    out={}
    try:
        j=json.loads(txt)
        for k,v in j.items():
            fl=v.get("filter",{}).get("text","")
            try:
                arr=json.loads(fl)
                for a in arr:
                    if "/" in a:
                        kk,vv=a.split("/",1); out[kk]=vv
            except Exception: pass
    except Exception: pass
    return out

RAR={"普通":1,"优质":3,"珍稀":4,"特等":5}

def main():
    channels=oapi(BASE+"/common/blackboard/hyg_wiki/v1/home/content/list?app_sn=hyg_wiki&channel_id=11")
    ch=channels.get("data",{}).get("list",[{}])[0].get("children",[])
    print("channels", [(c["name"], len(c.get("list") or [])) for c in ch])
    json.dump(ch, open("raw/official_channels.json","w"), ensure_ascii=False)

    data=json.load(open("app/assets/data.json"))
    have=set()
    for k in ["flowers","crops","creatures","dishes","materials","friends"]:
        for x in data.get(k,[]): have.add(x["n"])

    extra_fish=[]; envplants=[]
    got=0
    for c in ch:
        nm=c["name"]
        items=c.get("list") or []
        if nm=="环境植物":
            for e in items:
                p=detail(e["content_id"]); prof=profile(p); time.sleep(0.15)
                kv=kvmap(prof.get("list"))
                ex=ext_filters(e)
                grp=[g.get("tab_name","") for g in (prof.get("growth") or [])]
                img=save_img(e["title"], prof.get("image") or e.get("icon"))
                envplants.append(dict(n=e["title"], cat="环境植物", t=ex.get("分类",""),
                    o=kv.get("原产星系",""), m=kv.get("成熟周期",""), gr=grp,
                    img=img))
                got+=1
        else:
            for e in items:
                if e["title"] in have: continue
                if nm in ("水生生物","陆地生物","海岸生物"):
                    p=detail(e["content_id"]); prof=profile(p); time.sleep(0.15)
                    kv=kvmap(prof.get("list")); ex=ext_filters(e)
                    cat=nm; sub=ex.get("水域","") or ex.get("分类","") or ""
                    r=RAR.get(ex.get("品质",""),1)
                    img=save_img(e["title"], prof.get("image") or e.get("icon"))
                    extra_fish.append(dict(n=e["title"], cat=cat, t="水生生物" if cat=="水生生物" else "陆生生物",
                        sub=sub, r=r, d=(prof.get("abstract") or ""), ob=("钓鱼、海域钓取" if sub=="海鱼" else ("钓鱼、河域钓取" if sub=="河鱼" else ("捕虫" if cat=="陆生生物" else "赶海、海岸区域捕获"))),
                        s=0, sp="", g="", o=kv.get("地区",""), pl=kv.get("出没地",""), tm=kv.get("出没时间",""),
                        w=kv.get("活跃天气",""), sz=kv.get("活跃季节",""), bs=kv.get("体型",""), dim=kv.get("尺寸",""),
                        sci=kv.get("学名",""), tank=kv.get("万象馆分区",""), kp="", fc="", isles="", img=img))
                    got+=1
                else:
                    print("missing in", nm, e["title"])

    json.dump(dict(envplants=envplants, extra_fish=extra_fish), open("raw/official_extra.json","w"), ensure_ascii=False, indent=1)
    print("envplants", len(envplants), "extra fish", len(extra_fish), "fetched", got)
    print("sample env", envplants[0] if envplants else None)
    print("sample fish", extra_fish[0] if extra_fish else None)

if __name__=="__main__":
    main()
