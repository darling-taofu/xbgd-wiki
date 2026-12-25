#!/bin/bash
# 一键刷新：抓 BWIKI + 繁星档案馆 -> 生成 data.json -> 检查 -> 出更新包
set -e
cd "$(dirname "$0")"
python3 fetch.py
python3 fetch_img.py
python3 fetch_seed_img.py
python3 fetch_bio2.py
python3 fetch_bio_img.py
python3 fetch3.py
python3 fetch3_img.py
python3 fetch_env.py
python3 fetch_official.py
python3 build_data.py
python3 check_data.py
python3 make_update.py
