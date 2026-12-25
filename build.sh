#!/bin/bash
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"
AJ="${ANDROID_JAR:-$ROOT/sdk/android.jar}"
AAPT_JAR="${AAPT_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}"
KS="$ROOT/keystore.jks"
KS_PASS="${XBGD_KS_PASS:-}"
if [ -z "$KS_PASS" ]; then
  echo "请先设置环境变量 XBGD_KS_PASS（密钥库密码）"; exit 1
fi
if [ ! -f "$ROOT/app/assets/data.json" ] || [ ! -d "$ROOT/app/assets/img" ]; then
  echo "缺少图鉴数据或图片：请先运行 ./refresh.sh 抓取"; exit 1
fi
cd "$ROOT/app"
rm -rf build && mkdir -p build/gen build/obj build/compiled
aapt2 compile --dir res -o build/compiled/res.zip
aapt2 link -o build/base.apk -I "$AAPT_JAR" --manifest AndroidManifest.xml -A assets build/compiled/res.zip \
  --java build/gen --min-sdk-version 24 --target-sdk-version 34 --auto-add-overlay
javac -nowarn -source 8 -target 8 -bootclasspath "$AJ" -d build/obj $(find build/gen src -name "*.java")
java -cp "$ROOT/tools/r8.jar" com.android.tools.r8.D8 --min-api 21 --lib "$AJ" --output build build/obj/com/dsh/xbgd/*.class
cd build && zip -q -j base.apk classes.dex && cd ..
zipalign -f -p 4 build/base.apk build/aligned.apk
if [ ! -f "$KS" ]; then
  keytool -genkeypair -keystore "$KS" -alias xbgd -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass "$KS_PASS" -keypass "$KS_PASS" -dname "CN=xbgd" >/dev/null 2>&1
fi
apksigner sign --ks "$KS" --ks-pass "pass:$KS_PASS" --key-pass "pass:$KS_PASS" --out build/xbgd.apk build/aligned.apk
apksigner verify --print-certs build/xbgd.apk | head -3
ls -lh build/xbgd.apk
