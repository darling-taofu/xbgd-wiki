import json
d=json.load(open("app/assets/data.json"))
warn=[]
for k in ["flowers","crops","creatures","envplants"]:
    for x in d.get(k,[]):
        o=x.get("o","")
        if o=="星屿特产" or (o and "星屿" in o and not any(s in o for s in ("H83","H84","T31"))):
            warn.append("%s: %s -> %s" % (k, x.get("n"), o))
if warn:
    print("[警告] 有 %d 条地区不够具体（可能是新条目还没被 BWIKI 收录）：" % len(warn))
    for w in warn[:40]: print("   ", w)
else:
    print("[检查通过] 没有笼统的“星屿特产”")
missimg=0
for k in ["flowers","crops","creatures","cloths","furniture","dishes","materials","envplants"]:
    n=sum(1 for x in d.get(k,[]) if not x.get("img"))
    if n: print("   %s 缺图 %d 条" % (k,n)); missimg+=n
if not missimg: print("[检查通过] 所有条目都有图")
