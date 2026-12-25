exec(open("q.py").read())
import json,re
d=api(dict(action="query",list="categorymembers",cmtitle="Category:环境植物",cmlimit="100"))
titles=[x["title"] for x in d.get("query",{}).get("categorymembers",[])]
print(len(titles), titles)
pages={}
for i in range(0,len(titles),20):
    q=api(dict(action="query",prop="revisions",rvprop="content",rvslots="main",titles="|".join(titles[i:i+20])))
    for p in q.get("query",{}).get("pages",{}).values():
        pages[p["title"]]=(p.get("revisions") or [{}])[0].get("slots",{}).get("main",{}).get("*","")
json.dump(pages, open("raw/envpages.json","w"), ensure_ascii=False)
print("fetched", len(pages))
