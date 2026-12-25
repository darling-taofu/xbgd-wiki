import json, re, os
pages=json.load(open("raw/pages.json"))
imgmap=json.load(open("raw/imgmap.json"))

def extract(text, names):
    for name in names:
        i=text.find("{{"+name)
        if i<0: continue
        depth=0; j=i
        while j < len(text)-1:
            if text[j:j+2]=="{{": depth+=1; j+=2; continue
            if text[j:j+2]=="}}":
                depth-=1; j+=2
                if depth==0: return text[i:j]
                continue
            j+=1
        return text[i:]
    return None

def fields(tpl):
    body=tpl[2:-2]; out={}
    for seg in re.split(r'\n\s*\|', body):
        if '=' in seg:
            k,v=seg.split('=',1); out[k.strip()]=v.strip()
    return out

def clean(s):
    s=re.sub(r'\{\{颜色\|[^|{}]*\|([^{}]*)\}\}', r'\1', s)
    s=re.sub(r'\{\{注音\|([^|{}]*)\|[^{}]*\}\}', r'\1', s)
    s=re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]', r'\1', s)
    s=re.sub(r'<br\s*/?>', '\n', s)
    return s.replace("'''","").replace("''","").strip()

def img(t): return imgmap.get(t,"")

flowers=[]; crops=[]; seeds={}
for title,text in pages.items():
    tpl=extract(text, ["植物","种子"])
    if not tpl: continue
    f=fields(tpl); c=f.get("类别")
    if c=="花":
        par=f.get("杂交组合","")
        parents=[x.strip() for x in par.split("+") if x.strip()] if par else []
        flowers.append(dict(n=title,g=f.get("分组",""),c=clean(f.get("颜色","")),r=int(f.get("稀有度","1") or 1),
            s=int(f.get("售价","0") or 0),m=f.get("成熟周期",""),o=clean(f.get("原产星系","")),
            ob=clean(f.get("获得途径","")),d=clean(f.get("描述","")),p=parents,
            v=clean(f.get("促成变异","")),img=img(title)))
    elif c=="作物":
        crops.append(dict(n=title,g=f.get("分组",""),t=f.get("类型",""),ft=f.get("果实类型",""),
            r=int(f.get("稀有度","1") or 1),s=int(f.get("售价","0") or 0),m=f.get("成熟周期",""),
            v=f.get("体力恢复",""),o=clean(f.get("原产星系","")),ob=clean(f.get("获得途径","")),
            d=clean(f.get("描述","")),img=img(title)))
    elif c=="种子":
        seeds[title]=dict(ob=clean(f.get("获得途径","")),s=int(f.get("售价","0") or 0),d=clean(f.get("描述","")),img=img(title))


# 矮牵牛：BWIKI 页面暂无模板数据，按 GameWith 配方与 gameta 售价补录
for name, col, rar, price, parent in [
    ("白矮牵牛","白色",1,2,[]),
    ("红矮牵牛","红色",1,2,[]),
    ("紫矮牵牛","紫色",1,2,[]),
    ("朝颜矮牵牛","红色、白色",3,12,["白矮牵牛","红矮牵牛"]),
    ("浅紫矮牵牛","紫色",3,12,["紫矮牵牛","紫矮牵牛"]),
    ("浅蓝矮牵牛","白色、蓝色",4,48,["朝颜矮牵牛","浅紫矮牵牛"]),
]:
    flowers.append(dict(n=name,g="矮牵牛",c=col,r=rar,s=price,m="1天",o="全地区",
        ob=("采集、花朵培育" if parent else "采集"),d="",p=parent,v="",img=imgmap.get(name,"")))

flowers.sort(key=lambda x:(x["g"], x["r"], x["n"]))
crops.sort(key=lambda x:(x["g"], x["r"], x["n"]))

# 反查：每种花能配出什么
kids={}
for fl in flowers:
    for p in fl["p"]:
        kids.setdefault(p,[]).append(fl["n"])
for fl in flowers:
    fl["k"]=kids.get(fl["n"],[])

# 配方
recipes=[]
for fl in flowers:
    if len(fl["p"])==2 and fl["p"][0] in [x["n"] for x in flowers] and fl["p"][1] in [x["n"] for x in flowers]:
        recipes.append(dict(g=fl["g"],a=fl["p"][0],b=fl["p"][1],o=fl["n"]))

# 花分组
groups=[]
gs={}
for fl in flowers: gs.setdefault(fl["g"],[]).append(fl)
for g,arr in gs.items():
    base=[x["n"] for x in arr if not x["p"]]
    groups.append(dict(n=g, base=base, cnt=len(arr), o=arr[0]["o"], top=[x["n"] for x in arr if x["r"]==max(y["r"] for y in arr)][:4]))

# 作物分组
cgs={}
for cr in crops: cgs.setdefault(cr["g"],[]).append(cr)
cropgroups=[dict(n=g, cnt=len(arr), t=arr[0]["t"], variants=[x["ft"] for x in arr]) for g,arr in cgs.items()]


GUIDE = {
 "rules": [
  "必须是同一种花；同色自交也要放两株。",
  "两株种在相邻格（横竖斜都算），旁边要留空格。",
  "每天给两株浇水（雨雪天自动浇），好友、访客帮浇能提高概率。",
  "第二天在空地上有概率长出新花，不是必出。",
  "新花长出来马上移走，空位才能继续长。",
  "只有配方里的颜色组合才会出花，随便两色放一起没用。",
  "第三种基础色要露卡树 13 级解锁高山区域；自己星球没卖的，去好友星球买。",
  "稀有花摘多了会退化：蓝 7 次、紫 6 次、金 5 次。配出第一株先留着当亲本。",
  "每天出的高品质花有上限：蓝 10 朵、紫 8 朵、金 6 朵。"
 ],
 "layouts": [
  {"n":"两株并排（推荐）","grid":["A B □"],"d":"最省事。同色自交就放两株同色。"},
  {"n":"四角 + 中间（5 株）","grid":["B □ B","□ A □","B □ B"],"d":"省亲本，空出的 4 格长新花。"},
  {"n":"3×3 围中间空","grid":["A B A","B □ B","A B A"],"d":"省地方，新花长在正中间。"},
  {"n":"十字围一圈","grid":["B B B","B A B","B B B"],"d":"两边数量不一样时用。"},
  {"n":"两排交错（量产）","grid":["A B A B A","B A B A B","□ □ □ □ □"],"d":"整排铺开，组和组之间留一行空。"}
 ],
 "grades": [
  {"n":"普通（白）","pick":""},
  {"n":"优质（蓝）","pick":"7"},
  {"n":"珍稀（紫）","pick":"6"},
  {"n":"特等（金）","pick":"5"}
 ],
 "note": "杂交看概率，没出就继续浇水，别把亲本扔了。"
}

# ---------- 二期：生物与友邻 ----------
biofields=json.load(open("raw/biofields.json"))
bioimg=json.load(open("raw/bioimgmap.json"))
creatures=[]
for t,f in biofields.items():
    cat=f.get("类别")
    if cat not in ("水生生物","海岸生物","陆生生物"): continue
    creatures.append(dict(n=t, cat=cat, t=f.get("类型",""), sub=f.get("细分",""),
        r=int(f.get("稀有度","1") or 1), d=clean(f.get("描述","")),
        ob=clean(f.get("获得途径","")), s=int(f.get("售价","0") or 0),
        sp=f.get("星级售价",""), g=f.get("分组",""), o=f.get("地区",""),
        pl=f.get("出没地",""), tm=f.get("出没时间",""), w=f.get("活跃天气",""),
        sz=f.get("活跃季节",""), bs=f.get("体型",""), dim=f.get("尺寸",""),
        sci=f.get("学名",""), tank=f.get("万象展台",""), kp=clean(f.get("万象科普","")),
        fc=clean(f.get("首次捕获","")), isles=f.get("星屿生物及赶海物",""),
        img=bioimg.get(t,"")))

friends=[]
for t,f in biofields.items():
    if not f.get("名称") or not f.get("职业"): continue
    friends.append(dict(n=t, en=f.get("英文名",""), job=f.get("职业",""), sex=f.get("性别",""),
        gx=f.get("星系",""), lim=(f.get("活动限定","")=="是"), tag=f.get("标语",""),
        intro=clean(f.get("介绍","")), line=clean(f.get("台词","")),
        cv=(f.get("中文CV","") or "")+(" / " if (f.get("中文CV") and f.get("日文CV")) else "")+(f.get("日文CV","") or ""),
        bd=f.get("生日",""), meet=f.get("邂逅星屿",""),
        good=f.get("擅长能力",""), bad=f.get("不擅长",""),
        like=f.get("喜爱",""), hate=f.get("反感",""), fav=f.get("好感",""),
        img=bioimg.get(t,""),
        intim=[clean(f.get("亲密度%d"%i,"")) for i in range(1,9)]))

creatures.sort(key=lambda x:(x["cat"], x["sub"], x["r"], x["n"]))
friends.sort(key=lambda x:(x["gx"] or "", x["n"]))

# 官方（繁星档案馆）补充：缺失的鱼 + 环境植物
envplants=[]
if os.path.exists("raw/official_extra.json"):
    off=json.load(open("raw/official_extra.json"))
    for x in off.get("extra_fish",[]): creatures.append(x)
    creatures.sort(key=lambda x:(x["cat"], x["sub"], x["r"], x["n"]))
    for x in off.get("envplants",[]):
        if not x.get("t"):
            x["t"]="灌木丛" if "丛" in x["n"] else "树木"
        gr=x.get("gr") or []
        ded=[]
        for g in gr:
            if g and (not ded or ded[-1]!=g): ded.append(g)
        x["gr"]=ded
        envplants.append(x)
    envplants.sort(key=lambda x:(x.get("t",""), x["n"]))

# 用 BWIKI 环境植物数据补全（原产星系、星屿特产、掉落等）
envpages=json.load(open("raw/envpages.json")) if os.path.exists("raw/envpages.json") else {}
if envpages and envplants:
    epmap={}
    for _t,_txt in envpages.items():
        _tpl=extract(_txt,["植物"])
        if _tpl: epmap[_t.replace("（植物）","")]=fields(_tpl)
    def _ei(v):
        try: return int(v)
        except: return 0
    for x in envplants:
        w=epmap.get(x["n"])
        if not w: continue
        if w.get("类型"): x["t"]=w["类型"]
        if w.get("原产星系"): x["o"]=clean(w["原产星系"])
        if w.get("成熟周期"): x["m"]=w["成熟周期"]
        x["r"]=_ei(w.get("稀有度","1")) or 1
        x["d"]=clean(w.get("描述",""))
        x["ob"]=clean(w.get("获得途径",""))
        x["s"]=_ei(w.get("售价","0"))
        x["isles"]=w.get("星屿特产","")
        x["kd"]=clean(w.get("砍伐掉落",""))
        x["sd"]=clean(w.get("摇晃掉落",""))
        st=w.get("生长阶段","")
        if st: x["gr"]=[q.strip() for q in st.split("→") if q.strip()]
print("creatures", len(creatures), "friends", len(friends))

# ---------- 三期：服装 / 家具 / 食谱 / 材料 ----------
def toint(v):
    try: return int(v)
    except: return 0

shopcats=json.load(open("raw/shopcats.json"))
shopfields=json.load(open("raw/shopfields.json"))
shopimg=json.load(open("raw/shopimgmap.json")) if os.path.exists("raw/shopimgmap.json") else {}

cloths=[]
for t in shopcats.get("服饰",[]):
    f=shopfields.get(t,{})
    if not f: continue
    cloths.append(dict(n=t, cat=f.get("类别",""), t=f.get("类型",""), r=toint(f.get("稀有度","1")),
        d=clean(f.get("描述","")), m=clean(f.get("漫谈","")), ob=clean(f.get("获得途径","")),
        s=toint(f.get("售价","0")), buy=toint(f.get("购买价","0")), rp=toint(f.get("回收价","0")),
        col=f.get("颜色",""), mat=f.get("材质",""), sty=f.get("风格",""), gs=f.get("所属套组",""),
        img=shopimg.get(t,"")))

furniture=[]
for t in shopcats.get("家具",[]):
    f=shopfields.get(t,{})
    if not f: continue
    furniture.append(dict(n=t, cat=f.get("类别",""), t=f.get("类型",""), sub=f.get("细分",""),
        r=toint(f.get("稀有度","1")), d=clean(f.get("描述","")), m=clean(f.get("漫谈","")),
        ob=clean(f.get("获得途径","")), s=toint(f.get("售价","0")), buy=toint(f.get("购买价","0")),
        load=f.get("负荷",""), col=f.get("颜色",""), mat=f.get("材质",""), sty=f.get("风格",""),
        dim=f.get("尺寸",""), gs=f.get("所属套组",""), mats=clean(f.get("制作材料","")),
        img=shopimg.get(t,"")))

dishes=[]
for t in shopcats.get("菜肴",[]):
    f=shopfields.get(t,{})
    if not f: continue
    dishes.append(dict(n=t, t=f.get("类型",""), r=toint(f.get("稀有度","1")), d=clean(f.get("描述","")),
        ob=clean(f.get("获得途径","")), s=toint(f.get("菜谱售价","0")), diff=f.get("难度",""),
        tool=f.get("厨具",""), ing=clean(f.get("食材","")), tags=f.get("标签",""), flavor=f.get("调味",""),
        tm=f.get("烹饪时间",""), ab=f.get("烹饪能力",""), up=f.get("概率升阶",""), hp=f.get("体力恢复",""),
        eff=f.get("食用效果",""), effd=clean(f.get("效果说明","")), first=clean(f.get("首次探索","")),
        get=clean(f.get("菜谱获得途径","")), img=shopimg.get(t,"")))

materials=[]
for c in ["杂物","采摘材料","采集物","肥料"]:
    for t in shopcats.get(c,[]):
        f=shopfields.get(t,{})
        if not f: continue
        materials.append(dict(n=t, cat=f.get("类别",c), t=f.get("类型",""), r=toint(f.get("稀有度","1")),
            d=clean(f.get("描述","")), ob=clean(f.get("获得途径","")), s=toint(f.get("售价","0")),
            o=f.get("原产星系","") or f.get("产区",""),
            isles=f.get("星屿掉落","") or f.get("星屿特产",""),
            fx=clean(f.get("肥料效果","")), img=shopimg.get(t,"")))

cloths.sort(key=lambda x:(x["cat"],x["n"]))
furniture.sort(key=lambda x:(x["cat"],x["n"]))
dishes.sort(key=lambda x:(x["t"],x["n"]))
materials.sort(key=lambda x:(x["cat"],x["n"]))
print("cloths",len(cloths),"furniture",len(furniture),"dishes",len(dishes),"materials",len(materials))

data=dict(ver="1.4.0", date="2026-12-26", src="星布谷地 BWIKI + 繁星档案馆", flowers=flowers, crops=crops, creatures=creatures, friends=friends, envplants=envplants, cloths=cloths, furniture=furniture, dishes=dishes, materials=materials,
          seeds=[dict(n=k,**v) for k,v in seeds.items()], recipes=recipes, groups=groups, cropgroups=cropgroups, guide=GUIDE)
json.dump(data, open("app/assets/data.json","w"), ensure_ascii=False, separators=(",",":"))
import os
print("flowers",len(flowers),"crops",len(crops),"seeds",len(seeds),"recipes",len(recipes),"groups",len(groups))
print("size", os.path.getsize("app/assets/data.json")//1024, "KB")
print("no img flowers:", [x["n"] for x in flowers if not x["img"]][:10])
print("no img crops:", [x["n"] for x in crops if not x["img"]][:10])
print("sample recipe", recipes[:3])
print("groups", [(g["n"],g["cnt"]) for g in groups])
