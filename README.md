# 星布谷Wiki

《星布谷地》图鉴 App（Android）。包含鲜花、作物、种子、鱼、海岸生物、虫、岛民、服装、家具、食谱、材料、环境植物，以及杂交配方、种植方法、反向查询、收藏、收集打勾和在线更新。

## 声明

- 这是非官方同人作品，与米哈游 / HoYoverse 无关。
- 游戏图片、名称、文字说明的版权归米哈游所有。
- 本仓库不包含游戏素材（图片、数据都由脚本从公开百科获取），仅供学习交流，请勿商用。
- 代码以 MIT 许可开源（见 LICENSE）。

## 目录结构

- `app/`：Android 工程（WebView 壳 + 页面）
  - `app/src/com/dsh/xbgd/MainActivity.java`
  - `app/assets/index.html`、`app.css`、`app.js`
  - `app/assets/img/`：抓取到的图片（不提交）
  - `app/assets/data.json`：生成的数据（不提交）
  - `app/assets/app_config.json`：更新地址配置（不提交）
- `fetch*.py`、`build_data.py`、`check_data.py`：抓取和整理数据
- `refresh.sh`：一键抓取（BWIKI + 繁星档案馆）
- `make_update.py`：生成数据更新包
- `build.sh`：打包

## 从源码构建

需要：Linux（Ubuntu arm64 可用）、Java 17+、Android SDK 的两个 jar（android-23 用于资源，android-35 用于编译）、`aapt2` / `zipalign` / `apksigner`、Python 3 和 Pillow。

1. 把 `app_config.example.json` 复制成 `app/assets/app_config.json`，填上你的更新地址（可以留空，留空就没有在线更新）。
2. 抓数据：`./refresh.sh`（联网抓 BWIKI 和繁星档案馆，要花一些时间）。
3. 设置密钥库密码：`export XBGD_KS_PASS=你的密码`。
4. 打包：`./build.sh`，生成 `app/build/xbgd.apk`。
   - 第一次会自动生成 `keystore.jks`，请自己保存好，别提交到仓库。

## 更新机制

- **图鉴数据**：`app/assets/app_config.json` 的 `data_urls`（zip，里面是 data.json）。打开 App 自动检查，或在「更新」页手动检查。
- **软件更新**：同一文件里的 `app_update_urls`（JSON 清单地址数组：ver / code / url，按顺序取最高版本）。发现新版本会弹一次提示，点「现在更新」会用系统下载器下载安装包并弹出安装界面。

## 免责声明

数据来自玩家维护的《星布谷地》BWIKI 和米游社「繁星档案馆」，可能有错漏，也不一定是最新版本。请以游戏内显示为准。
