# 奇門遁甲（Qi Men Dun Jia）— Hermes plugin

本機奇門遁甲插件：時家奇門（拆補法）、月家奇門、**本命盤（命盤／終身局）**、年命用神、九宮盤（八神／九星／八門／天盤干／地盤干）、格局與十干剋應、規則式用神解讀、吉時掃描，以及內置 Hermes Web UI／桌面 App 互動頁面。全部計算在本機進行，唔需要上網。

研讀來源（`/workspace/books/`，Joey Yap 奇門系統）：
- *Qi Men Dun Jia Compendium (2nd ed.)* — 六種盤、九宮、1080 局、八門九星八神、格局、用神、**Destiny Analysis 命盤（pp.931–952）**、九星在命盤的條件斷語（pp.935–941）
- *Qi Men Dun Jia 540 Yang Structure* — 十干剋應 100 組、540 局格局
- *Qi Men Dun Jia Month Charts* — 月家奇門（全陰局、年柱三元定局）
- *The Doors* — 八門屬性、門宮關係、Destiny Door 性格
- *Sun Tzu Warcraft* — 孫子兵法 × 奇門策略

## 內容

| 部分 | 位置 | 說明 |
|---|---|---|
| 引擎 | `engine.py`, `content.py`, `data/stem_combos.json` | 排盤（hour / month / **life**）、解讀（9 範疇 + 6 命盤範疇）、年命、擇時、辭典（純 Python；節氣／干支用 vendored `lunar_python` 1.5.0，MIT；**固定 UTC+8，避免 1986–1991 中國夏令時偏移**） |
| Hermes 工具 | `__init__.py` | 7 個：`qimen_cast_chart`, `qimen_month_chart`, `qimen_life_chart`, `qimen_interpret`, `qimen_find_times`, `qimen_glossary`, `qimen_about`（toolset `qimen`） |
| 技能 | `skills/qimen/SKILL.md`（`qimen:qimen`） | 解讀流程、用神對應、命盤／年命、安全界線、語言風格 |
| 指令 | `/qimen` | `now` / `times [purpose]` / `month` / `open` / `about` / `help` |
| Web UI 頁 | `dashboard/`（`/qimen`，v1.1.0） | 預設簡易「問事」模式：**問而家嘅事**（可選填出生日期用年命）／**睇我嘅本命盤**（出生日期、時間、時區）；開「詳細盤」先見盤面、解讀、擇時、月盤、辭典、用法 |
| 桌面 App 頁 | `desktop/src/plugin.jsx` → `/opt/data/desktop-plugins/qimen/plugin.js` | 同一個 React app（共用 `dashboard/src/app.jsx`），經 `ctx.rest` 取數 |

## API（`/api/plugins/qimen`）

- `GET /meta` — 版本、範疇（含 `life_domains`）、用途、時區、用法、書目
- `GET /chart?dt=&tz=&mode=hour|month|life` — 完整盤面 JSON（life 附 `life` 命主／命宮／命門）
- `GET /month?dt=&tz=` — 月盤 + 說明
- `GET /interpret?dt=&tz=&mode=&category=&birth_date=&year_ming=` — 用神解讀；`birth_date`／`year_ming` 令解讀以**年命（出生年干，天盤落宮）**作自己主線
- `GET /interpret_life?birth_dt=&tz=&domain=personality|career|wealth|relationship|health|family` — 命盤（Destiny Analysis）解讀
- `GET /auspicious?date=&days=&purpose=&tz=&hour_from=&hour_to=&limit=` — 吉時掃描
- `GET /glossary?topic=&q=` — 辭典（doors / stars / deities / stems / formations / combos / terms / suntzu / usage / books）

## 方法

- **時家奇門**：拆補法 — 實際節氣定陰陽遁局數（陽遁順、陰遁逆），日柱符頭地支定上／中／下元（子午卯酉上元、寅申巳亥中元、辰戌丑未下元）；子時 23:00 換日。用神（日干／時干／月干／年干、戊、乙、庚、丁等）以**天盤**落宮為主，地盤看過去／對方；甲藏於戊。
- **年命**：出生年干（以立春定年柱）＝較穩定嘅根基；重大／長遠問題以年命落宮做主線，未知年命以日干（古典：重大事情以年命為主）。
- **月家奇門**：全用陰局，年柱三元定陰一／陰四／陰七局，以月柱起符首、值符、值使。
- **命盤（Destiny Chart／終身局）**：以出生年月日時（當地鐘面時間）起局；**Life Stem 命主＝出生日干**，落天盤所在宮即**命宮**，宮內八門為 **Destiny Door 命門**；性格看命宮星門神干 + 九星八門組合 + Compendium 九星條件斷語；事業→開門宮、財運→生門宮與戊、感情／婚姻→休門宮、健康→天芮（弱點）／天心（調理）／生門（生機）、家庭→年干（父母）／月干（兄弟姊妹）／時干（子女）與命宮生剋。
- **解讀**：規則式 — 自己宮與事情宮五行生剋、旺相休囚死、空亡馬星、八神／九星／八門吉凶、格局、十干剋應；命宮依季節旺衰。
- **十干剋應**：100 組由 540 Yang Structure 內文整理；吉凶以書中標記（P 吉、半吉、凶）為準（該書詳解以「戊加丙＝青龍返首、丙加戊＝飛鳥跌穴」為準，本插件跟書）。

## 驗證（對照書中例子）

- Sofia（1989-09-24 03:10）→ 日主丁、命宮離九宮，天輔・六合・生門、地盤己 — 與 Compendium p.946 完全吻合。
- Jenny 的對象（1974-01-23 04:10）→ 休門在巽四宮，天芮・六合・乙 — 與 p.950–951 完全吻合。
- James（1990-08-11 08:00）→ 開門在坤二宮、天心 — 與 p.948–949 主要斷語吻合（書中敘述另提九地與丙／庚，與其自身盤面不符，疑為書中示例筆誤）。

## 使用提示

- 頁面用瀏覽器 `localStorage` 記住你嘅出生日期／時間／時區（只存喺呢部裝置，唔上傳）；「本命盤」下次打開會自動填入並重新排盤，可隨時按「清除已儲存資料」。問事頁嘅「年命」出生日期亦會記住。
- 出生時間於時辰交界（如 02:55、08:55）時，請以出生證明為準；網上部分流派用真太陽時，本插件跟書中示例用當地鐘面時間。
- 輸入時區選項包括香港、澳門、台北、上海、吉隆坡、新加坡、曼谷、東京、首爾、悉尼、倫敦、巴黎、紐約、芝加哥、洛杉磯、多倫多、溫哥華、UTC。

## 建置

```bash
bash scripts/build_ui.sh   # 重建 dashboard/dist/index.js 同 /opt/data/desktop-plugins/qimen/plugin.js
hermes plugins enable qimen --no-allow-tool-override
hermes plugins doctor qimen
```

頁面回應式設計（≥1020px 兩欄；窄螢幕單欄），跟隨 Hermes 主題（`--midground` / `--background-base`）。免責：奇門只供認識處境、規劃與決策參考，唔係預言或定論；健康、法律、財務等重大決定請諮詢專業人士。

## 範圍限制

- 五本書未包含**年盤、日盤、風水盤**與 **Annual Destiny Analysis（流年命盤）** 的排法（Compendium TOC 顯示為獨立書目）；本插件只實作時盤、月盤、命盤。
- 經典吉凶格與十干剋應以書中為準，不同流派（如超神接氣、置閏法、茅山法）會有差異。
