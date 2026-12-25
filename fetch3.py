exec(open("q.py").read())
def members(cat):
    out=[]; cont={}
    while True:
        p=dict(action="query",list="categorymembers",cmtitle="Category:"+cat,cmlimit="500",cmtype="page"); p.update(cont)
        d=api(p); out+=[m["title"] for m in d.get("query",{}).get("categorymembers",[])]
        if "continue" in d: cont=d["continue"]
        else: break
    return out
cats={}
for c in ["服饰","家具","菜肴","肥料","杂物","采集物","采摘材料"]:
    cats[c]=members(c); print(c,len(cats[c]))
json.dump(cats,open("raw/shopcats.json","w"),ensure_ascii=False,indent=1)
titles=[]
for c in cats: titles+=cats[c]
titles=list(dict.fromkeys(titles))
print("total",len(titles))
pages={}
for i in range(0,len(titles),40):
    d=api(dict(action="query",prop="revisions",rvprop="content",rvslots="main",titles="|".join(titles[i:i+40])))
    for p in d.get("query",{}).get("pages",{}).values():
        revs=p.get("revisions",[])
        pages[p["title"]]=revs[0]["slots"]["main"]["*"] if revs else ""
    time.sleep(0.15)
    if i%200==0: print(i)
json.dump(pages,open("raw/shoppages.json","w"),ensure_ascii=False)
print("fetched",len(pages))
