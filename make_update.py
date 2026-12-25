import zipfile, os, json, sys
out = sys.argv[1] if len(sys.argv)>1 else "update-v1.0.0.zip"
d=json.load(open("app/assets/data.json"))
out = out.replace("v1.0.0","v"+d["ver"])
z=zipfile.ZipFile(out,"w",zipfile.ZIP_DEFLATED)
z.write("app/assets/data.json","data.json")
for f in sorted(os.listdir("app/assets/img")):
    z.write("app/assets/img/"+f,"img/"+f)
z.close()
print(out, round(os.path.getsize(out)/1024), "KB")
