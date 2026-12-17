# -*- coding: utf-8 -*-
"""奇門遁甲 (Qi Men Dun Jia) chart engine — Hermes plugin `qimen`.

Implements the Joey Yap Qi Men Dun Jia system as documented in the five
reference books studied for this plugin (Compendium 2nd ed., 540 Yang
Structure, Month Charts, The Doors, Sun Tzu Warcraft):

  * 時家奇門 (hour charts) with 拆補法 (Chai Bu Fa) structure determination
  * 月家奇門 (month charts): year-pillar three-yuan -> Yin 1/4/7 structure
  * Earth plate, Heaven plate, 8 Doors, 9 Stars, 8 Deities, 空亡, 馬星
  * 十干剋應 (100 stem combos) and ~40 classical formations (格局)
  * rule-based 用神 interpretations, auspicious time search, glossary

Solar terms and GanZhi come from the vendored pure-Python `lunar_python`
library (MIT, see vendor/lunar_python_LICENSE).
"""
from __future__ import annotations

import json
import re
import sys
from datetime import date, datetime, time, timedelta, timezone
from functools import lru_cache
from pathlib import Path
from typing import Any, Iterable
from zoneinfo import ZoneInfo

try:
    from . import content as C
except ImportError:  # loaded standalone (e.g. dashboard plugin_api)
    import content as C

_HERE = Path(__file__).resolve().parent
_VENDOR = _HERE / "vendor"
if str(_VENDOR) not in sys.path:
    sys.path.insert(0, str(_VENDOR))

from lunar_python import Solar  # type: ignore  # noqa: E402

# ------------------------------------------------------------------ constants

STEMS = "甲乙丙丁戊己庚辛壬癸"
BRANCHES = "子丑寅卯辰巳午未申酉戌亥"
STEM_IDX = {s: i for i, s in enumerate(STEMS)}
BRANCH_IDX = {b: i for i, b in enumerate(BRANCHES)}
PALACE_NUM = {v["name"]: k for k, v in C.PALACES.items()}
PALACE_WX = {k: v["element"] for k, v in C.PALACES.items()}
PALACE_BRANCHES = {
    1: ["子"], 2: ["未", "申"], 3: ["卯"], 4: ["辰", "巳"], 5: [],
    6: ["戌", "亥"], 7: ["酉"], 8: ["丑", "寅"], 9: ["午"],
}
BRANCH_PALACE = {"子": 1, "丑": 8, "寅": 8, "卯": 3, "辰": 4, "巳": 4,
                 "午": 9, "未": 2, "申": 2, "酉": 7, "戌": 6, "亥": 6}

# clockwise circular palace order used for heaven plate / doors / stars / deities
RING = [1, 8, 3, 4, 9, 2, 7, 6]  # Kan, Gen, Zhen, Xun, Li, Kun, Dui, Qian
RING_IDX = {p: i for i, p in enumerate(RING)}
OPPOSITE = {1: 9, 9: 1, 2: 8, 8: 2, 3: 7, 7: 3, 4: 6, 6: 4}

EARTH_SEQ = "戊己庚辛壬癸丁丙乙"
XUN_LEAD = "戊己庚辛壬癸"
XUN_NAMES = ["甲子旬", "甲戌旬", "甲申旬", "甲午旬", "甲辰旬", "甲寅旬"]
XUN_KONG = {0: ("戌", "亥"), 1: ("申", "酉"), 2: ("午", "未"),
            3: ("辰", "巳"), 4: ("寅", "卯"), 5: ("子", "丑")}
HORSE = {"申": "寅", "子": "寅", "辰": "寅", "寅": "申", "午": "申", "戌": "申",
         "巳": "亥", "酉": "亥", "丑": "亥", "亥": "巳", "卯": "巳", "未": "巳"}

DOOR_NATAL = {1: "休門", 8: "生門", 3: "傷門", 4: "杜門", 9: "景門", 2: "死門", 7: "驚門", 6: "開門"}
STAR_NATAL = {1: "天蓬", 8: "天任", 3: "天沖", 4: "天輔", 9: "天英", 2: "天芮", 7: "天柱", 6: "天心"}
DOOR_SEQ = [DOOR_NATAL[p] for p in RING]      # 休 生 傷 杜 景 死 驚 開
STAR_SEQ = [STAR_NATAL[p] for p in RING]      # 蓬 任 沖 輔 英 芮 柱 心
DEITY_YANG = ["值符", "螣蛇", "太陰", "六合", "勾陳", "朱雀", "九地", "九天"]
DEITY_YIN = ["值符", "九天", "九地", "玄武", "白虎", "六合", "太陰", "螣蛇"]

GAN_WX = {"甲": "木", "乙": "木", "丙": "火", "丁": "火", "戊": "土",
          "己": "土", "庚": "金", "辛": "金", "壬": "水", "癸": "水"}
ZHI_WX = {"子": "水", "丑": "土", "寅": "木", "卯": "木", "辰": "土", "巳": "火",
          "午": "火", "未": "土", "申": "金", "酉": "金", "戌": "土", "亥": "水"}
GAN_POL = {"甲": "陽", "乙": "陰", "丙": "陽", "丁": "陰", "戊": "陽",
           "己": "陰", "庚": "陽", "辛": "陰", "壬": "陽", "癸": "陰"}

# 24 solar terms -> (upper, middle, lower) structure number; Yang before 夏至
STRUCTURE_TABLE = {
    "冬至": (1, 7, 4), "小寒": (2, 8, 5), "大寒": (3, 9, 6),
    "立春": (8, 5, 2), "雨水": (9, 6, 3), "驚蟄": (1, 7, 4),
    "春分": (3, 9, 6), "清明": (4, 1, 7), "穀雨": (5, 2, 8),
    "立夏": (4, 1, 7), "小滿": (5, 2, 8), "芒種": (6, 3, 9),
    "夏至": (9, 3, 6), "小暑": (8, 2, 5), "大暑": (7, 1, 4),
    "立秋": (2, 5, 8), "處暑": (1, 4, 7), "白露": (9, 3, 6),
    "秋分": (7, 1, 4), "寒露": (6, 9, 3), "霜降": (5, 8, 2),
    "立冬": (6, 9, 3), "小雪": (5, 8, 2), "大雪": (4, 7, 1),
}
YANG_TERMS = {"冬至", "小寒", "大寒", "立春", "雨水", "驚蟄", "春分", "清明",
              "穀雨", "立夏", "小滿", "芒種"}
TERM_FIX = {"惊蛰": "驚蟄", "谷雨": "穀雨", "小满": "小滿", "芒种": "芒種", "处暑": "處暑"}
TERM_EN = {
    "冬至": "Winter Solstice", "小寒": "Lesser Cold", "大寒": "Greater Cold",
    "立春": "Coming of Spring", "雨水": "Rain Water", "驚蟄": "Awakening of Worms",
    "春分": "Spring Equinox", "清明": "Clear and Bright", "穀雨": "Grain Rain",
    "立夏": "Coming of Summer", "小滿": "Small Sprout", "芒種": "Planting of Thorny Crops",
    "夏至": "Summer Solstice", "小暑": "Lesser Heat", "大暑": "Greater Heat",
    "立秋": "Coming of Autumn", "處暑": "Heat Ends", "白露": "White Dew",
    "秋分": "Autumn Equinox", "寒露": "Cold Dew", "霜降": "Frosting",
    "立冬": "Coming of Winter", "小雪": "Lesser Snow", "大雪": "Greater Snow",
}
DUN_EN = {"陽": "Yang", "陰": "Yin"}
NUM_ZH = {1: "一", 2: "二", 3: "三", 4: "四", 5: "五", 6: "六", 7: "七", 8: "八", 9: "九"}

WX_GEN = {"木": "火", "火": "土", "土": "金", "金": "水", "水": "木"}
WX_CTL = {"木": "土", "土": "水", "水": "火", "火": "金", "金": "木"}
SEASON_STRENGTH = {
    "春": {"木": "旺", "火": "相", "水": "休", "金": "囚", "土": "死"},
    "夏": {"火": "旺", "土": "相", "木": "休", "水": "囚", "金": "死"},
    "秋": {"金": "旺", "水": "相", "土": "休", "火": "囚", "木": "死"},
    "冬": {"水": "旺", "木": "相", "金": "休", "土": "囚", "火": "死"},
}
GRAVE_PALACE = {"木": 2, "火": 6, "土": 4, "金": 8, "水": 4}  # element's 墓庫 palace
GRAVE_TEXT = {"木": "未庫（坤二）", "火": "戌庫（乾六）", "土": "辰庫（巽四）",
              "金": "丑庫（艮八）", "水": "辰庫（巽四）"}

COMBOS: dict[str, dict[str, str]] = json.loads(
    (_HERE / "data" / "stem_combos.json").read_text(encoding="utf-8")
)

TZ_CHOICES = [
    {"id": "Asia/Hong_Kong", "label": "香港 HKT", "short": "HKT"},
    {"id": "Asia/Macau", "label": "澳門", "short": "MFM"},
    {"id": "Asia/Taipei", "label": "台北", "short": "TPE"},
    {"id": "Asia/Shanghai", "label": "上海／中國", "short": "CST"},
    {"id": "Asia/Kuala_Lumpur", "label": "吉隆坡／馬來西亞", "short": "KL"},
    {"id": "Asia/Singapore", "label": "新加坡", "short": "SGT"},
    {"id": "Asia/Bangkok", "label": "曼谷", "short": "BKK"},
    {"id": "Asia/Tokyo", "label": "東京", "short": "JST"},
    {"id": "Asia/Seoul", "label": "首爾", "short": "KST"},
    {"id": "Australia/Sydney", "label": "悉尼", "short": "AEST"},
    {"id": "Europe/London", "label": "倫敦", "short": "LON"},
    {"id": "Europe/Paris", "label": "巴黎", "short": "PAR"},
    {"id": "America/New_York", "label": "紐約", "short": "NYC"},
    {"id": "America/Chicago", "label": "芝加哥", "short": "CHI"},
    {"id": "America/Los_Angeles", "label": "三藩市／洛杉磯", "short": "LA"},
    {"id": "America/Toronto", "label": "多倫多", "short": "TOR"},
    {"id": "America/Vancouver", "label": "溫哥華", "short": "YVR"},
    {"id": "UTC", "label": "UTC", "short": "UTC"},
]
DEFAULT_TZ = "Asia/Hong_Kong"
# Fixed UTC+8 (Chinese standard time / HKT) — no historical DST. ZoneInfo("Asia/Shanghai")
# would shift 1986–1991 births by +1 hour (China DST) and corrupt the hour pillar.
_SHANGHAI = timezone(timedelta(hours=8))


# ------------------------------------------------------------------ helpers

def _norm_term(name: str) -> str:
    return TERM_FIX.get(name, name)


def _sex_idx(gz: str) -> int:
    """Sexagenary index (0..59) of a GanZhi string."""
    s, b = STEM_IDX[gz[0]], BRANCH_IDX[gz[1]]
    for i in range(60):
        if i % 10 == s and i % 12 == b:
            return i
    raise ValueError(gz)


def _yuan_of(gz: str) -> tuple[str, str]:
    """Return (yuan, fu_tou_gz) for a day/year pillar using Chai Bu Fa."""
    idx = _sex_idx(gz)
    stem_i = STEM_IDX[gz[0]]
    ft_idx = (idx - (stem_i % 5)) % 60
    ft = STEMS[ft_idx % 10] + BRANCHES[ft_idx % 12]
    fb = BRANCHES[ft_idx % 12]
    if fb in "子午卯酉":
        y = "上"
    elif fb in "寅申巳亥":
        y = "中"
    else:
        y = "下"
    return y, ft


def _parse_dt(value: Any, tz: str = DEFAULT_TZ) -> datetime:
    tzi = ZoneInfo(tz)
    if value is None or value == "" or value == "now":
        return datetime.now(tzi).replace(second=0, microsecond=0)
    if isinstance(value, datetime):
        dt = value
        if dt.tzinfo is None:
            return dt.replace(tzinfo=tzi)
        return dt.astimezone(tzi)
    s = str(value).strip()
    s = s.replace("T", " ").replace("/", "-")
    m = re.match(r"^(\d{4})-(\d{1,2})-(\d{1,2})(?:\s+(\d{1,2}):(\d{2}))?", s)
    if not m:
        raise ValueError(f"日期時間格式無效：{value!r}（用 YYYY-MM-DD HH:MM）")
    y, mo, d = int(m.group(1)), int(m.group(2)), int(m.group(3))
    hh = int(m.group(4) or 0)
    mm = int(m.group(5) or 0)
    try:
        return datetime(y, mo, d, hh, mm, tzinfo=tzi)
    except ValueError as exc:
        raise ValueError(f"日期時間無效：{value!r}（{exc}）")


def _element_relation(a: str, b: str) -> str:
    if a == b:
        return "same"
    if WX_GEN[a] == b:
        return "a_gen_b"
    if WX_GEN[b] == a:
        return "b_gen_a"
    if WX_CTL[a] == b:
        return "a_ctl_b"
    if WX_CTL[b] == a:
        return "b_ctl_a"
    return "same"


REL_TEXT = {
    "same": "比和（同氣）",
    "a_gen_b": "我生彼（付出、滋養）",
    "b_gen_a": "彼生我（得助、回流）",
    "a_ctl_b": "我剋彼（主導、掌控）",
    "b_ctl_a": "彼剋我（受制、壓力）",
}
REL_VERDICT = {
    "same": ("平", "同氣比和：勢均力敵，平穩但少突破，宜按部就班。"),
    "a_gen_b": ("付出", "我宮生彼宮：需要你主動付出、投入心力，過程較費力，但方向可行。"),
    "b_gen_a": ("順", "彼宮生我宮：事情或對方回流支持你，較順、易得助力。"),
    "a_ctl_b": ("可控", "我宮剋彼宮：你佔主導，能掌握局面、推動事情，但需防過強。"),
    "b_ctl_a": ("需謹慎", "彼宮剋我宮：事情壓力較大、阻力在你之上，宜守、宜改期或換方法。"),
}


def _season_of_branch(branch: str) -> str:
    if branch in "寅卯辰":
        return "春"
    if branch in "巳午未":
        return "夏"
    if branch in "申酉戌":
        return "秋"
    return "冬"


def _strength(element: str, season: str) -> str:
    return SEASON_STRENGTH[season][element]


def _fmt_dt(dt: datetime) -> str:
    return dt.strftime("%Y-%m-%dT%H:%M")


def _display_dt(dt: datetime, tz: str) -> str:
    return dt.strftime("%Y-%m-%d %H:%M")


# ------------------------------------------------------------------ pillars & term

@lru_cache(maxsize=4096)
def _pillars_cached(civil_iso: str) -> dict:
    """civil_iso = 'YYYY-MM-DD HH:MM:SS' in Asia/Shanghai."""
    dt = datetime.strptime(civil_iso, "%Y-%m-%d %H:%M:%S")
    solar = Solar.fromYmdHms(dt.year, dt.month, dt.day, dt.hour, dt.minute, dt.second)
    lunar = solar.getLunar()
    ec = lunar.getEightChar()
    ec.setSect(1)  # 子時 23:00 起換日
    prev = lunar.getPrevJieQi(False)
    nxt = lunar.getNextJieQi(False)
    return {
        "year": ec.getYear(), "month": ec.getMonth(),
        "day": ec.getDay(), "hour": ec.getTime(),
        "term": _norm_term(prev.getName()),
        "term_at": prev.getSolar().toYmdHms(),
        "next_term": _norm_term(nxt.getName()),
        "next_term_at": nxt.getSolar().toYmdHms(),
        "lunar": f"{lunar.getYearInChinese()}年{lunar.getMonthInChinese()}月{lunar.getDayInChinese()}",
    }


def _pillars_for(dt_local: datetime) -> dict:
    """Eight characters + solar term for an aware datetime (converted to UTC+8)."""
    dt_sh = dt_local.astimezone(_SHANGHAI)
    return _pillars_cached(dt_sh.strftime("%Y-%m-%d %H:%M:%S"))


# ------------------------------------------------------------------ formations

def _au(level: str) -> str:
    return level


def _f_huanglong(c: dict, p: dict) -> bool:
    # 青龍返首：天盤戊（符首／甲）加地盤丙（540 Yang Structure / Compendium）
    return p["heaven_stem"] == "戊" and p["earth_stem"] == "丙"


def _f_huanglong2(c: dict, p: dict) -> bool:
    # 飛鳥跌穴：天盤丙加地盤戊（丙火返歸甲木之母）
    return p["heaven_stem"] == "丙" and p["earth_stem"] == "戊"


def _f_yunv(c: dict, p: dict) -> bool:
    return p["heaven_stem"] == "丁" and p["num"] == c["zhishi_palace"]


def _f_Rule_stem_pair(h: str, e: str):
    def check(c: dict, p: dict) -> bool:
        return p["heaven_stem"] == h and p["earth_stem"] == e
    return check


def _f_palace_stem(stem: str, palaces: Iterable[int]):
    ps = set(palaces)
    def check(c: dict, p: dict) -> bool:
        return p["heaven_stem"] == stem and p["num"] in ps
    return check


def _f_qinglong_taozou(c, p):  # 乙+辛
    return p["heaven_stem"] == "乙" and p["earth_stem"] == "辛"


def _f_baihu(c, p):  # 辛+乙
    return p["heaven_stem"] == "辛" and p["earth_stem"] == "乙"


def _f_tengshe(c, p):  # 癸+丁
    return p["heaven_stem"] == "癸" and p["earth_stem"] == "丁"


def _f_zhuque(c, p):  # 丁+癸
    return p["heaven_stem"] == "丁" and p["earth_stem"] == "癸"


def _f_yinghuo_ru_bai(c, p):  # 丙+庚
    return p["heaven_stem"] == "丙" and p["earth_stem"] == "庚"


def _f_taibai_ru_ying(c, p):  # 庚+丙
    return p["heaven_stem"] == "庚" and p["earth_stem"] == "丙"


def _f_qinglong_zuo(c, p):  # 乙+庚
    return p["heaven_stem"] == "乙" and p["earth_stem"] == "庚"


def _f_zhifu_feigong(c, p):  # 符首+庚
    return p["heaven_stem"] == c["fushou"] and p["earth_stem"] == "庚"


def _f_zhifu_fugong(c, p):  # 庚+符首
    return p["heaven_stem"] == "庚" and p["earth_stem"] == c["fushou"]


def _f_qige(c, p):  # 庚+乙丙丁
    return p["heaven_stem"] == "庚" and p["earth_stem"] in ("乙", "丙", "丁")


def _f_dunge(c, p):  # 大格 庚+癸 ; 小格 庚+壬 ; 刑格 庚+己 ; 戰格 庚+庚
    return p["heaven_stem"] == "庚" and p["earth_stem"] == "癸"


def _f_xiaoge(c, p):
    return p["heaven_stem"] == "庚" and p["earth_stem"] == "壬"


def _f_xingge(c, p):
    return p["heaven_stem"] == "庚" and p["earth_stem"] == "己"


def _f_zhange(c, p):
    return p["heaven_stem"] == "庚" and p["earth_stem"] == "庚"


def _f_shige(c, p):
    h = p["heaven_stem"]
    if h != "庚":
        return False
    e = p["earth_stem"]
    targets = {c["effective_stems"].get("hour"), c["effective_stems"].get("day")}
    targets.discard(None)
    return e in targets


def _f_jixing(c, p):
    h, n = p["heaven_stem"], p["num"]
    return ((h == "戊" and n == 3) or (h == "己" and n == 2) or (h == "庚" and n == 8)
            or (h == "辛" and n == 9) or (h == "壬" and n == 4) or (h == "癸" and n == 4))


def _f_sanqi_rumu(c, p):
    h, n = p["heaven_stem"], p["num"]
    if h == "乙" and n in (6, 2):
        return True
    if h == "丙" and n in (6, 1):
        return True
    if h == "丁" and n in (1, 8):
        return True
    return False


def _f_sanqi_shouzhi(c, p):
    h, n = p["heaven_stem"], p["num"]
    if h in ("丙", "丁") and n == 1:
        return True
    if h == "乙" and n in (6, 7):
        return True
    return False


def _f_menpo(c, p):
    if not p.get("door"):
        return False
    return WX_CTL.get(C.DOORS[p["door"]]["element"]) == p["element"]


def _f_yun_dun(c, p):
    return (p["heaven_stem"] == "乙" and p["earth_stem"] == "辛"
            and p.get("door") in ("休門", "生門", "開門"))


def _f_long_dun(c, p):
    return p["heaven_stem"] == "乙" and p.get("door") in ("休門", "生門", "開門") and p["num"] == 1


def _f_hu_dun(c, p):
    h, e, n = p["heaven_stem"], p["earth_stem"], p["num"]
    if h == "乙" and e == "辛" and p.get("door") == "開門" and n == 8:
        return True
    return h == "庚" and p.get("door") == "開門" and n == 7


def _f_feng_dun(c, p):
    return p["heaven_stem"] == "乙" and p.get("door") in ("休門", "生門", "開門") and p["num"] == 4


def _f_tian_dun(c, p):
    h, e, d = p["heaven_stem"], p["earth_stem"], p.get("door")
    return h == "丙" and ((e == "丁" and d == "生門") or (e == "戊" and d == "生門") or d == "開門")


def _f_di_dun(c, p):
    return p["heaven_stem"] == "乙" and p["earth_stem"] == "己" and p.get("door") == "開門"


def _f_ren_dun(c, p):
    return p["heaven_stem"] == "丁" and p.get("door") == "休門" and p.get("deity") == "太陰"


def _f_shen_dun(c, p):
    return p["heaven_stem"] == "丙" and p.get("door") == "生門" and p.get("deity") == "九天"


def _f_gui_dun(c, p):
    h, d, g = p["heaven_stem"], p.get("door"), p.get("deity")
    return (h == "乙" and d == "杜門" and g == "九地") or (
        h == "丁" and d in ("休門", "生門", "開門") and g == "九地")


def _f_sanzha(c, p):
    return (p["heaven_stem"] in ("乙", "丙", "丁") and p.get("door") in ("休門", "生門", "開門")
            and p.get("deity") in ("太陰", "九地", "六合"))


def _f_sanzha_zhen(c, p):
    return p["heaven_stem"] in ("乙", "丙", "丁") and p.get("door") in ("休門", "生門", "開門") and p.get("deity") == "太陰"


def _f_sanzha_chong(c, p):
    return p["heaven_stem"] in ("乙", "丙", "丁") and p.get("door") in ("休門", "生門", "開門") and p.get("deity") == "九地"


def _f_sanzha_xiu(c, p):
    return p["heaven_stem"] in ("乙", "丙", "丁") and p.get("door") in ("休門", "生門", "開門") and p.get("deity") == "六合"


def _f_tianjia(c, p):
    return p["heaven_stem"] in ("乙", "丙", "丁") and p.get("door") == "景門" and p.get("deity") == "九天"


def _f_dijia(c, p):
    return p["heaven_stem"] in ("丁", "己", "癸") and p.get("door") == "杜門" and p.get("deity") in ("九地", "太陰", "六合")


def _f_renjia(c, p):
    return p["heaven_stem"] == "壬" and p.get("door") == "驚門" and p.get("deity") == "九天"


def _f_shenjia(c, p):
    return p["heaven_stem"] in ("丁", "己", "癸") and p.get("door") == "傷門" and p.get("deity") in ("九地", "太陰", "六合")


def _f_guijia(c, p):
    return p["heaven_stem"] in ("丁", "己", "癸") and p.get("door") == "死門" and p.get("deity") in ("九地", "太陰", "六合")


def _f_xiangzuo(c, p):
    return p["heaven_stem"] in ("乙", "丙", "丁") and p["earth_stem"] == c["fushou"]


def _f_quanyi(c, p):
    return p["heaven_stem"] == c["fushou"] and p["earth_stem"] in ("乙", "丙", "丁")


def _f_sanqi_jiaohui(c, p):
    return p["heaven_stem"] in ("乙", "丙", "丁") and p["earth_stem"] in ("乙", "丙", "丁") and p["heaven_stem"] != p["earth_stem"]


FORMATIONS = [
    # ---- auspicious 吉格
    ("qinglong_fanshou", "青龍返首", "Green Dragon Returns", "吉", "天盤戊（符首）加地盤丙：大吉之格，諸事順遂、貴人相助、事業財運皆宜；若落墓或擊刑則吉力大減。", _f_huanglong),
    ("feiniao_diexue", "飛鳥跌穴", "Flying Bird Fall into Cave", "吉", "天盤丙加地盤戊：大吉，謀事順遂、名利雙收、貴人提攜，利合作投資與出行。", _f_huanglong2),
    ("yunv_shoumen", "玉女守門", "Jade Maiden Watching the Door", "吉", "天盤丁奇與值使門同宮：利人際、談判、考試、感情與訴訟中介，易得人和。", _f_yunv),
    ("sanqi_deshi_ri", "三奇得使（日奇）", "Yi Noble Receives Envoy", "吉", "天盤乙奇落乾六或離九宮：得平台與貴人，利晉升、協商、新職。", _f_palace_stem("乙", (6, 9))),
    ("sanqi_deshi_yue", "三奇得使（月奇）", "Bing Noble Receives Envoy", "吉", "天盤丙奇落坎一或坤二宮：利才華展現、事業推進、談判與婚姻。", _f_palace_stem("丙", (1, 2))),
    ("sanqi_deshi_xing", "三奇得使（星奇）", "Ding Noble Receives Envoy", "吉", "天盤丁奇落巽四或艮八宮：利發揮潛能、事業與婚姻。", _f_palace_stem("丁", (4, 8))),
    ("sanqi_shengdian_ri", "三奇昇殿（日奇）", "Yi Noble Rising Palace", "吉", "天盤乙奇落震三宮（日出扶桑）：利求知、調查、宣傳、出行與婚嫁。", _f_palace_stem("乙", (3,))),
    ("sanqi_shengdian_yue", "三奇昇殿（月奇）", "Bing Noble Rising Palace", "吉", "天盤丙奇落離九宮（月照端門）：利法律、正義、事業與擴展。", _f_palace_stem("丙", (9,))),
    ("sanqi_shengdian_xing", "三奇昇殿（星奇）", "Ding Noble Rising Palace", "吉", "天盤丁奇落兌七宮（丁見西方）：利財務、投資、出行與婚嫁。", _f_palace_stem("丁", (7,))),
    ("qiyou_luwei_ri", "奇游祿位（日旺）", "Sun Prosperity", "吉", "天盤乙奇落巽四或坎一宮：乙奇得祿，利文教、協商與求財。", _f_palace_stem("乙", (4, 1))),
    ("qiyou_luwei_yue", "奇游祿位（月旺）", "Moon Prosperity", "吉", "天盤丙奇落巽四或震三宮：丙奇得祿，利宣傳、求名與行動。", _f_palace_stem("丙", (4, 3))),
    ("qiyou_luwei_xing", "奇游祿位（星旺）", "Star Prosperity", "吉", "天盤丁奇落巽四或離九宮：丁奇得祿，利文書、策劃與考試。", _f_palace_stem("丁", (4, 9))),
    ("tian_dun", "天遁", "Heavenly Dun", "吉", "丙奇加丁或戊，配生門（或丙奇開門）：主穩定、守成、公告、置業與公義之事。", _f_tian_dun),
    ("di_dun", "地遁", "Earthly Dun", "吉", "乙奇加己，配開門：利建立根基、工程建設、教育與修心。", _f_di_dun),
    ("ren_dun", "人遁", "Man Dun", "吉", "丁奇配休門、太陰：利招募人才、人際與幕後安排。", _f_ren_dun),
    ("long_dun", "龍遁", "Dragon Dun", "吉", "乙奇配休／生／開門落坎一宮：利大項目、新開始、婚姻生育、水相關之事。", _f_long_dun),
    ("hu_dun", "虎遁", "Tiger Dun", "吉", "乙加辛配開門落艮八，或庚配開門落兌七：利積極與隱蔽行動、升遷與競爭。", _f_hu_dun),
    ("feng_dun", "風遁", "Wind Dun", "吉", "乙奇配休／生／開門落巽四宮：利宣傳、市場推廣、修復關係。", _f_feng_dun),
    ("yun_dun", "雲遁", "Cloud Dun", "吉", "乙奇加辛，配休／生／開門：利修心、學習、遠行與改變習慣。", _f_yun_dun),
    ("shen_dun", "神遁", "Deity Dun", "吉", "丙奇配生門、九天：利冥想、正義、宗教與凝聚力量。", _f_shen_dun),
    ("gui_dun", "鬼遁", "Ghost Dun", "吉", "乙奇配杜門九地，或丁奇配休／生／開門九地：利調查、保密、出其不意。", _f_gui_dun),
    ("sanzha_zhen", "真詐", "Real Deception", "吉", "三奇配休／生／開門、太陰：利暗中行事、示弱藏拙、修心。", _f_sanzha_zhen),
    ("sanzha_chong", "重詐", "Double Deception", "吉", "三奇配休／生／開門、九地：利長期潛伏、蓄勢、穩守。", _f_sanzha_chong),
    ("sanzha_xiu", "休詐", "Nobility Deception", "吉", "三奇配休／生／開門、六合：利結盟、談判、中介與感情。", _f_sanzha_xiu),
    ("tianjia", "天假", "Heavenly Fake", "吉", "三奇配景門、九天：利宣傳、申請、公開表現。", _f_tianjia),
    ("dijia", "地假", "Earthly Fake", "吉", "丁己癸配杜門、九地／太陰／六合：利隱藏、密謀、私下協調。", _f_dijia),
    ("renjia", "人假", "Man Fake", "吉", "壬配驚門、九天：利口才交鋒、提醒與揭露。", _f_renjia),
    ("shenjia", "神假", "Deity Fake", "吉", "丁己癸配傷門、九地／太陰／六合：利低調行動、解決問題。", _f_shenjia),
    ("guijia", "鬼假", "Ghost Fake", "吉", "丁己癸配死門、九地／太陰／六合：利了結舊事、靜守。", _f_guijia),
    ("xiangzuo", "相佐格", "Super Assisting Structure", "吉", "三奇加臨符首：利得人相助、升遷、貸款與合作。", _f_xiangzuo),
    ("quanyi", "權怡格", "Huan Yi / Quan Yi", "吉", "符首加臨三奇：利培訓、學習、技能提升與貴人指點。", _f_quanyi),
    ("sanqi_jiaohui", "三奇交會", "Three Nobles in Harmony", "吉", "三奇互加（乙丙丁相臨）：利合作、文書與多元發展，遇吉門更佳。", _f_sanqi_jiaohui),
    # ---- inauspicious 凶格
    ("qinglong_taozou", "青龍逃走", "Green Dragon Escape", "凶", "天盤乙加地盤辛：主破財、計劃受阻，宜靜不宜動。", _f_qinglong_taozou),
    ("baihu_changkuang", "白虎猖狂", "Ferocious White Tiger", "凶", "天盤辛加地盤乙：主脾氣暴躁、談判破裂、婚姻不利，忌重大決定。", _f_baihu),
    ("tengshe_yaojiao", "螣蛇妖嬌", "Tangling Snake", "凶", "天盤癸加地盤丁：主纏繞、爭執、官非拖長，宜避。", _f_tengshe),
    ("zhuque_toujiang", "朱雀投江", "Red Phoenix Diving Water", "凶", "天盤丁加地盤癸：主口舌是非、文書出錯、溝通受阻。", _f_zhuque),
    ("yinghuo_ru_bai", "熒惑入白", "Shimmering Enters White", "凶", "天盤丙加地盤庚：主阻力、事與願違，宜退守再謀。", _f_yinghuo_ru_bai),
    ("taibai_ru_ying", "太白入熒惑", "Great White Enters Shimmer", "凶", "天盤庚加地盤丙：利客不利主，主動出擊者或得利，守方易損。", _f_taibai_ru_ying),
    ("zhange", "戰格", "War Structure", "凶", "天盤庚加地盤庚：主爭鬥、損傷與錯誤決定，忌衝突。", _f_zhange),
    ("dage", "大格", "Big Structure", "凶", "天盤庚加地盤癸：主行程受阻、支援不足、計劃延誤。", _f_dunge),
    ("xiaoge", "小格（伏格）", "Small Structure", "凶", "天盤庚加地盤壬：主迷茫失路、財運不通、出行易病。", _f_xiaoge),
    ("xingge", "刑格", "Punishment Structure", "凶", "天盤庚加地盤己：主是非、訴訟、破財與健康問題，宜守。", _f_xingge),
    ("shige", "時格（伏干格）", "Hour Structure", "凶", "天盤庚加時干：主暗藏危機、重要決定易出錯。", _f_shige),
    ("zhifu_feigong", "天乙飛宮格", "Flying Palace Structure", "凶", "符首加地盤庚：主外力打亂計劃，宜重新部署。", _f_zhifu_feigong),
    ("zhifu_fugong", "天乙伏宮格", "Sitting Palace Structure", "凶", "天盤庚加地盤符首：主失去支持、內部不和，宜防守。", _f_zhifu_fugong),
    ("jixing", "六儀擊刑", "Six Crest Striking Punishment", "凶", "六儀落其刑宮（戊震、己坤、庚艮、辛離、壬巽、癸巽）：主刑傷、阻滯與內部問題。", _f_jixing),
    ("sanqi_rumu", "三奇入墓", "Three Noble Enters Grave", "凶", "乙落乾／坤、丙落乾／坎、丁落坎／艮：三奇受困，吉力盡失、事多停滯。", _f_sanqi_rumu),
    ("sanqi_shouzhi", "三奇受制", "Three Noble Restricting", "凶", "丙丁落坎、乙落乾／兌：三奇受剋制，時機易失、判斷易錯。", _f_sanqi_shouzhi),
    ("menpo", "門迫格", "Door Forcing Structure", "凶", "門剋宮：事情易失控、行動難見效，宜等待或換方法。", _f_menpo),
]
FORMATION_META = {
    f[0]: {"id": f[0], "zh": f[1], "en": f[2], "kind": f[3], "desc": f[4]}
    for f in FORMATIONS
}


# ------------------------------------------------------------------ chart

def _find_earth_palace(earth: dict[int, str], stem: str) -> int:
    for p, s in earth.items():
        if s == stem:
            return p
    # 甲 is hidden: treat as 戊
    if stem == "甲":
        for p, s in earth.items():
            if s == "戊":
                return p
    return 5


@lru_cache(maxsize=1024)
def _cast_cached(dt_iso: str, tz: str, mode: str) -> dict:
    """Cached internal chart cast. Callers must not mutate the returned dict."""
    tzi = ZoneInfo(tz)
    dt_local = datetime.strptime(dt_iso, "%Y-%m-%dT%H:%M").replace(tzinfo=tzi)
    pil = _pillars_for(dt_local)
    year, month, day, hour = pil["year"], pil["month"], pil["day"], pil["hour"]

    if mode == "month":
        pillar = month
        pillar_label = "月柱"
        dun = "陰"
        y_yuan, y_ft = _yuan_of(year)
        structure = {"上": 1, "中": 4, "下": 7}[y_yuan]
        yuan, fu_tou = y_yuan, y_ft
        term_name = pil["term"]
    else:
        pillar = hour
        pillar_label = "時柱"
        y_yuan, y_ft = _yuan_of(day)
        term_name = pil["term"]
        dun = "陽" if term_name in YANG_TERMS else "陰"
        upper, middle, lower = STRUCTURE_TABLE[term_name]
        structure = {"上": upper, "中": middle, "下": lower}[y_yuan]
        yuan, fu_tou = y_yuan, y_ft

    yang = dun == "陽"
    idx = _sex_idx(pillar)
    xun_no = idx // 10
    xun_name = XUN_NAMES[xun_no]
    lead = XUN_LEAD[xun_no]
    offset = idx % 10
    p_stem, p_branch = pillar[0], pillar[1]

    # ---- Earth plate
    earth: dict[int, str] = {}
    for k, stem in enumerate(EARTH_SEQ):
        if yang:
            pal = ((structure - 1 + k) % 9) + 1
        else:
            pal = ((structure - 1 - k) % 9) + 1
        earth[pal] = stem

    fushou_palace = _find_earth_palace(earth, lead)
    fushou_ring = 2 if fushou_palace == 5 else fushou_palace

    eff_hour_stem = lead if p_stem == "甲" else p_stem
    hour_palace = _find_earth_palace(earth, eff_hour_stem)
    hour_ring = 2 if hour_palace == 5 else hour_palace

    # ---- Heaven plate: rotate the clockwise ring so 符首 lands on hour stem palace
    ring_stems = {p: earth[p] for p in RING}
    center_stem = earth[5]
    shift = (RING_IDX[hour_ring] - RING_IDX[fushou_ring]) % 8
    heaven: dict[int, str] = {}
    heaven_extra: dict[int, str] = {}
    for i, src_p in enumerate(RING):
        dst_p = RING[(i + shift) % 8]
        heaven[dst_p] = ring_stems[src_p]
        if src_p == 2:  # Kun slot carries the centre stem
            heaven_extra[dst_p] = center_stem

    # ---- Doors
    zhishi_door = DOOR_NATAL[fushou_ring]
    if yang:
        num = ((fushou_palace - 1 + offset) % 9) + 1
    else:
        num = ((fushou_palace - 1 - offset) % 9) + 1
    door_start = 2 if num == 5 else num
    doors: dict[int, str] = {}
    di = DOOR_SEQ.index(zhishi_door)
    for j in range(8):
        pal = RING[(RING_IDX[door_start] + j) % 8]
        doors[pal] = DOOR_SEQ[(di + j) % 8]
    zhishi_palace = door_start

    # ---- Stars
    lead_star_unit = STAR_NATAL[fushou_ring]
    lead_star = ("天禽" if fushou_palace == 5 else STAR_NATAL[fushou_palace])
    stars: dict[int, str] = {}
    si = STAR_SEQ.index(lead_star_unit)
    for j in range(8):
        pal = RING[(RING_IDX[hour_ring] + j) % 8]
        stars[pal] = STAR_SEQ[(si + j) % 8]
    zhifu_star_palace = hour_ring

    # ---- Deities
    seq = DEITY_YANG if yang else DEITY_YIN
    deities: dict[int, str] = {}
    for j in range(8):
        pal = RING[(RING_IDX[hour_ring] + j) % 8]
        deities[pal] = seq[j]

    # ---- 空亡 / 馬星
    kong_branches = list(XUN_KONG[xun_no])
    kong_palaces = sorted({BRANCH_PALACE[b] for b in kong_branches})
    horse_branch = HORSE[p_branch]
    horse_palace = BRANCH_PALACE[horse_branch]

    # ---- four pillar stems -> earth palace
    pillar_gz = {"year": year, "month": month, "day": day, "hour": hour}

    def _stem_loc(stem: str) -> dict:
        resolved = "戊" if stem == "甲" else stem
        pal = None
        for num in RING:
            if heaven.get(num) == resolved or heaven_extra.get(num) == resolved:
                pal = num
                break
        plate = "heaven"
        if pal is None:  # should not happen; fall back to the earth plate
            pal = _find_earth_palace(earth, resolved)
            plate = "earth"
        return {"stem": stem, "resolved": resolved, "palace": pal, "hidden": stem == "甲", "plate": plate}

    stem_locations = {k: _stem_loc(v[0]) for k, v in pillar_gz.items()}
    effective_stems = {k: v["resolved"] for k, v in stem_locations.items()}

    # ---- chart flags
    flags = []
    fuyin = shift == 0
    fanyin = shift == 4
    if fuyin:
        flags.append({"id": "fuyin", "zh": "伏吟", "kind": "凶",
                      "text": "九星、天盤干回歸本位（伏吟）：主停滯、反覆、原地踏步，宜守不宜攻。"})
    if fanyin:
        flags.append({"id": "fanyin", "zh": "反吟", "kind": "凶",
                      "text": "九星、天盤干落對宮（反吟）：主反覆、變動、事與願違。"})
    # 五不遇時: hour stem controls day stem, same polarity
    hs, ds = effective_stems["hour"], effective_stems["day"]
    wubu = (WX_CTL.get(GAN_WX[hs]) == GAN_WX[ds] and GAN_POL[hs] == GAN_POL[ds] and hs != ds)
    if wubu:
        flags.append({"id": "wubu_yushi", "zh": "五不遇時", "kind": "凶",
                      "text": f"時干{hs}剋日干{ds}（同陰陽）：主阻礙、人我失和，為凶時，大事宜避。"})
    # 天輔時 (天顯時格)
    tianfu = False
    if pillar[0] == "甲":
        day_stem = day[0]
        if day_stem in "甲己" and pillar in ("甲子", "甲戌"):
            tianfu = True
        elif day_stem in "乙庚" and pillar == "甲申":
            tianfu = True
        elif day_stem in "丙辛" and pillar == "甲午":
            tianfu = True
        elif day_stem in "丁壬" and pillar == "甲辰":
            tianfu = True
        elif day_stem in "戊癸" and pillar == "甲寅":
            tianfu = True
    if tianfu:
        flags.append({"id": "tianfu_shi", "zh": "天輔時（天顯時格）", "kind": "吉",
                      "text": "六甲吉時配日干：百事多吉，利求職、簽約、發佈、出行。"})
    if p_stem == "癸":
        flags.append({"id": "tianwang", "zh": "天網四張", "kind": "凶",
                      "text": "時干為癸（天網四張）：極凶，事多敗、宜守不宜攻，出行易迷路。"})
    if p_stem == "壬":
        flags.append({"id": "diwang", "zh": "地網遮蔽", "kind": "凶",
                      "text": "時干為壬（地網遮蔽）：防機密外洩、資訊錯誤，宜保密與核實。"})

    season = _season_of_branch(month[1])

    chart: dict[str, Any] = {
        "input": {"dt": dt_iso, "tz": tz, "mode": mode},
        "display_dt": _display_dt(dt_local, tz),
        "tz": tz,
        "mode": mode,
        "pillars": pillar_gz,
        "lunar": pil["lunar"],
        "pillar_used": {
            "label": pillar_label, "gz": pillar, "stem": p_stem, "branch": p_branch,
            "xun": xun_name, "xun_no": xun_no, "fushou": lead, "offset": offset,
        },
        "solar_term": {
            "name": term_name, "en": TERM_EN.get(term_name, ""), "at": pil["term_at"],
            "next": pil["next_term"], "next_at": pil["next_term_at"],
        },
        "dun": dun, "dun_en": DUN_EN[dun],
        "structure": structure,
        "structure_label": f"{dun}遁{NUM_ZH[structure]}局",
        "yuan": yuan, "fu_tou": fu_tou,
        "fushou": lead, "fushou_palace": fushou_palace,
        "zhifu_star": lead_star, "zhifu_star_palace": zhifu_star_palace,
        "zhifu_star_unit": lead_star_unit,
        "zhishi_door": zhishi_door, "zhishi_palace": zhishi_palace,
        "kongwang": {"branches": kong_branches, "palaces": kong_palaces},
        "horse": {"branch": horse_branch, "palace": horse_palace},
        "flags": flags,
        "flag_ids": [f["id"] for f in flags],
        "stem_locations": stem_locations,
        "effective_stems": effective_stems,
        "season": season,
        "center_stem": center_stem,
        "shift": shift,
        "palaces": [],
        "disclaimer": C.DISCLAIMER,
        "version": C.PLUGIN_VERSION,
    }

    # ---- palace objects
    palaces = []
    for row in C.GRID:
        for num in row:
            meta = C.PALACES[num]
            is_center = num == 5
            heaven_stem = None if is_center else heaven.get(num)
            extra = heaven_extra.get(num) if not is_center else None
            earth_stem = earth[num]
            door = None if is_center else doors.get(num)
            star_unit = None if is_center else stars.get(num)
            star_extra = "天禽" if (not is_center and star_unit == "天芮") else None
            star_main = star_unit
            deity = None if is_center else deities.get(num)
            p_obj: dict[str, Any] = {
                "num": num, "name": meta["name"], "pinyin": meta["pinyin"],
                "dir": meta["dir"], "element": meta["element"], "branches": meta["branches"],
                "note": meta["note"], "is_center": is_center,
                "earth_stem": earth_stem,
                "heaven_stem": heaven_stem, "heaven_extra": extra,
                "door": door, "star": star_main, "star_extra": star_extra,
                "deity": deity,
                "void": num in kong_palaces,
                "horse": num == horse_palace,
                "is_zhishi": num == zhishi_palace,
                "is_zhifu": num == zhifu_star_palace,
                "palace_strength": _strength(meta["element"], season),
            }
            if not is_center:
                door_info = C.DOORS.get(door or "", {})
                star_info = C.STARS.get(star_unit or "", {})
                p_obj["door_info"] = {
                    "en": door_info.get("en", ""), "element": door_info.get("element", ""),
                    "class": door_info.get("class", ""), "keywords": door_info.get("keywords", []),
                }
                p_obj["deity_info"] = {
                    "en": C.DEITIES.get(deity or "", {}).get("en", ""),
                    "class": C.DEITIES.get(deity or "", {}).get("class", ""),
                }
                p_obj["star_info"] = {
                    "en": star_info.get("en", ""), "element": star_info.get("element", ""),
                    "class": star_info.get("class", ""),
                }
                if door:
                    de, pe = door_info.get("element", ""), meta["element"]
                    rel = _element_relation(de, pe)
                    labels = {
                        "same": "比和", "a_gen_b": "和（門生宮）", "b_gen_a": "義（宮生門）",
                        "a_ctl_b": "迫（門剋宮）", "b_ctl_a": "制（宮剋門）",
                    }
                    states = [labels.get(rel, rel)]
                    if GRAVE_PALACE.get(de) == num:
                        states.append("入墓")
                    if DOOR_NATAL.get(num) == door:
                        states.append("伏吟")
                    if OPPOSITE.get(num) and DOOR_NATAL.get(OPPOSITE[num]) == door:
                        states.append("反吟")
                    p_obj["door_states"] = states
                    p_obj["door_relation"] = labels.get(rel, rel)
            p_obj["strength"] = {
                "door": _strength(C.DOORS[door]["element"], season) if door else None,
                "star": _strength(C.STARS[star_unit]["element"], season) if (star_unit and star_unit in C.STARS) else None,
            }
            # 十干剋應 (heaven over earth)
            if not is_center and heaven_stem:
                combo = COMBOS.get(heaven_stem + earth_stem)
                if combo:
                    p_obj["stem_combo"] = {
                        "key": heaven_stem + earth_stem,
                        "zh": combo["zh"], "en": combo["en"],
                        "level": combo["level"], "desc": combo["desc"],
                    }
            palaces.append(p_obj)
    chart["palaces"] = palaces
    by_num = {p["num"]: p for p in palaces}

    # formations (per palace)
    for p in palaces:
        keys = []
        if not p["is_center"]:
            for fid, zh, en, kind, desc, fn in FORMATIONS:
                try:
                    if fn(chart, p):
                        keys.append(fid)
                except Exception:
                    pass
        p["formation_keys"] = keys
        p["formations"] = [FORMATION_META[k] for k in keys]

    # useful-god tags on palaces
    tags: dict[int, list[str]] = {i: [] for i in range(1, 10)}
    for k, label in (("day", "日干"), ("hour", "時干"), ("month", "月干"), ("year", "年干")):
        loc = stem_locations[k]
        tags[loc["palace"]].append(f"{label}（{loc['stem']}）")
    tags[zhishi_palace].append(f"值使門（{zhishi_door}）")
    tags[zhifu_star_palace].append(f"值符星（{lead_star}）")
    tags[horse_palace].append(f"馬星（{horse_branch}）")
    for p in palaces:
        p["tags"] = tags.get(p["num"], [])

    # best palaces (direction guide)
    def _palace_score(p: dict) -> int:
        if p["is_center"]:
            return -99
        s = 0
        if p["door"]:
            s += {"開門": 4, "休門": 3, "生門": 4, "杜門": 1, "景門": 1,
                  "死門": -3, "驚門": -2, "傷門": -3}.get(p["door"], 0)
        if p["deity"] in ("值符", "太陰", "六合", "九地", "九天"):
            s += 1
        elif p["deity"] in ("螣蛇", "白虎", "玄武", "勾陳", "朱雀"):
            s -= 1
        if p["star"] in ("天沖", "天輔", "天心", "天任", "天芮"):
            s += 1
        elif p["star"] in ("天蓬", "天柱", "天英"):
            s -= 1
        for k in p["formation_keys"]:
            s += 2 if FORMATION_META[k]["kind"] == "吉" else -2
        if any(x in ("乙", "丙", "丁") for x in (p["heaven_stem"], p["heaven_extra"]) if x):
            s += 2
        if p["void"]:
            s -= 3
        if p["palace_strength"] in ("旺", "相"):
            s += 1
        elif p["palace_strength"] in ("囚", "死"):
            s -= 1
        return s

    ranked = sorted([p for p in palaces if not p["is_center"]], key=_palace_score, reverse=True)
    chart["palace_scores"] = {str(p["num"]): _palace_score(p) for p in palaces}
    chart["best_palaces"] = [
        {"num": p["num"], "name": p["name"], "dir": p["dir"], "score": _palace_score(p),
         "door": p["door"], "deity": p["deity"], "star": p["star"],
         "heaven_stem": p["heaven_stem"], "reason": _best_reason(p)}
        for p in ranked[:3]
    ]
    chart["worst_palaces"] = [
        {"num": p["num"], "name": p["name"], "dir": p["dir"], "score": _palace_score(p),
         "door": p["door"]} for p in ranked[-2:]
    ]

    # ---- Destiny chart (命盤 / 終身局) markers: Life Stem = day-of-birth stem on the HEAVEN plate
    day_stem0 = pillar_gz["day"][0]
    lookup_stem = "戊" if day_stem0 == "甲" else day_stem0
    lp = next((p for p in palaces if not p["is_center"] and (
        p.get("heaven_stem") == lookup_stem or p.get("heaven_extra") == lookup_stem)), None)
    if lp is None:  # fallback: earth plate, then Kun 2 (centre lodges to Kun)
        lp = next((p for p in palaces if p.get("earth_stem") == lookup_stem), None) or by_num[2]
    chart["life"] = {
        "life_stem": day_stem0, "life_stem_lookup": lookup_stem,
        "life_palace": lp["num"], "life_palace_name": lp["name"],
        "life_palace_label": f"{lp['name']}{NUM_ZH[lp['num']]}宮（{lp['dir']}）",
        "destiny_door": lp.get("door"), "life_star": lp.get("star"),
        "life_star_extra": lp.get("star_extra"), "life_deity": lp.get("deity"),
        "life_heaven_stem": lp.get("heaven_stem"), "life_earth_stem": lp.get("earth_stem"),
        "is_hidden_jia": day_stem0 == "甲",
        "note": "命盤：以出生年月日時起局；命主＝出生日干（Life Stem），落宮即命宮，宮內八門為命門（Destiny Door）。",
    }
    return chart


def _best_reason(p: dict) -> str:
    bits = []
    if p.get("door"):
        bits.append(f"{p['door']}（{C.DOORS[p['door']]['class']}）")
    for x in (p.get("heaven_stem"), p.get("heaven_extra")):
        if x in ("乙", "丙", "丁"):
            bits.append(f"{x}奇")
    for k in p.get("formation_keys", [])[:2]:
        bits.append(FORMATION_META[k]["zh"])
    if p.get("void"):
        bits.append("空亡")
    return "、".join(bits) if bits else "平穩"


def cast_chart(dt: Any = None, tz: str = DEFAULT_TZ, mode: str = "hour") -> dict:
    """Public chart cast returning a fresh dict."""
    if mode not in ("hour", "month", "life"):
        mode = "hour"
    dt_local = _parse_dt(dt, tz)
    iso = _fmt_dt(dt_local)
    chart = _cast_cached(iso, tz, mode)
    # shallow copy at the level we might mutate (we don't mutate nested data)
    out = dict(chart)
    return out


def get_palace(chart: dict, num: int) -> dict:
    for p in chart["palaces"]:
        if p["num"] == num:
            return p
    raise KeyError(num)


# ------------------------------------------------------------------ useful gods & interpretation

CATEGORIES: dict[str, dict[str, Any]] = {
    "general": {
        "label": "綜合", "en": "General",
        "intro": "以日干宮為自己、時干宮為事情走向，再看月干（對手）與年干（環境）。",
        "gods": [
            {"kind": "stem", "key": "day", "label": "日干（自己）"},
            {"kind": "stem", "key": "hour", "label": "時干（事情／結果）"},
            {"kind": "stem", "key": "month", "label": "月干（對手）"},
            {"kind": "stem", "key": "year", "label": "年干（領導／環境）"},
        ],
    },
    "career": {
        "label": "事業", "en": "Career",
        "intro": "以開門為事業機會、日干為自己、時干為事情結果；升遷亦看開門與值符。",
        "gods": [
            {"kind": "door", "name": "開門", "label": "開門（事業機會）"},
            {"kind": "stem", "key": "day", "label": "日干（自己）"},
            {"kind": "stem", "key": "hour", "label": "時干（事情／結果）"},
            {"kind": "deity", "name": "值符", "label": "值符（領導／貴人）"},
        ],
    },
    "wealth": {
        "label": "求財", "en": "Wealth",
        "intro": "戊為資本、生門為利潤，日干為自己、時干為求財之事；宜見生門旺相、戊不受制。",
        "gods": [
            {"kind": "stem", "name": "戊", "label": "戊（資本）"},
            {"kind": "door", "name": "生門", "label": "生門（利潤）"},
            {"kind": "stem", "key": "day", "label": "日干（自己）"},
            {"kind": "stem", "key": "hour", "label": "時干（求財之事）"},
        ],
    },
    "relationship": {
        "label": "感情", "en": "Relationship",
        "intro": "乙為女方／柔的一方、庚為男方／剛的一方，六合為關係；再看日干與時干。",
        "gods": [
            {"kind": "stem", "name": "乙", "label": "乙（女方／柔方）"},
            {"kind": "stem", "name": "庚", "label": "庚（男方／剛方）"},
            {"kind": "deity", "name": "六合", "label": "六合（關係／連結）"},
            {"kind": "stem", "key": "day", "label": "日干（自己）"},
            {"kind": "stem", "key": "hour", "label": "時干（對方／事件）"},
        ],
    },
    "health": {
        "label": "健康", "en": "Health",
        "intro": "天芮為病氣、天心為醫生／調理、生門為生命力；日干為本人。",
        "gods": [
            {"kind": "star", "name": "天芮", "label": "天芮（病氣）"},
            {"kind": "star", "name": "天心", "label": "天心（醫生／調理）"},
            {"kind": "door", "name": "生門", "label": "生門（生命力）"},
            {"kind": "stem", "key": "day", "label": "日干（本人）"},
        ],
    },
    "study": {
        "label": "學業／考試", "en": "Study & Exams",
        "intro": "景門主考試、丁主文書與靈感、天輔主師長與學習；日干為自己。",
        "gods": [
            {"kind": "door", "name": "景門", "label": "景門（考試／文件）"},
            {"kind": "stem", "name": "丁", "label": "丁（知識／靈感）"},
            {"kind": "star", "name": "天輔", "label": "天輔（師長／學習）"},
            {"kind": "stem", "key": "day", "label": "日干（自己）"},
        ],
    },
    "travel": {
        "label": "出行／搬遷", "en": "Travel & Move",
        "intro": "馬星主移動、生門主順遂、日干為自己、時干為行程。",
        "gods": [
            {"kind": "horse", "label": "馬星（出行／移動）"},
            {"kind": "door", "name": "生門", "label": "生門（順遂）"},
            {"kind": "stem", "key": "day", "label": "日干（自己）"},
            {"kind": "stem", "key": "hour", "label": "時干（行程）"},
        ],
    },
    "property": {
        "label": "房產／置業", "en": "Property",
        "intro": "生門主物業、戊主資金，日干為自己、時干為交易。",
        "gods": [
            {"kind": "door", "name": "生門", "label": "生門（物業）"},
            {"kind": "stem", "name": "戊", "label": "戊（資金）"},
            {"kind": "stem", "key": "day", "label": "日干（自己）"},
            {"kind": "stem", "key": "hour", "label": "時干（交易）"},
        ],
    },
    "competition": {
        "label": "競爭／談判", "en": "Competition",
        "intro": "日干為自己、月干為對手、時干為結果；以五行生剋與吉凶格局比較雙方。",
        "gods": [
            {"kind": "stem", "key": "day", "label": "日干（自己）"},
            {"kind": "stem", "key": "month", "label": "月干（對手）"},
            {"kind": "stem", "key": "hour", "label": "時干（結果）"},
            {"kind": "deity", "name": "六合", "label": "六合（談判／協議）"},
        ],
    },
}


def _resolve_god(chart: dict, spec: dict) -> dict:
    """Resolve a useful god to a palace and build an entry."""
    palaces = chart["palaces"]
    by_num = {p["num"]: p for p in palaces}
    kind = spec["kind"]
    label = spec.get("label", "")
    name = ""
    palace = None
    if kind == "stem":
        if spec.get("key"):
            loc = chart["stem_locations"][spec["key"]]
            name = loc["stem"]
            pal = loc["palace"]
            palace = by_num[2 if pal == 5 else pal]
        else:
            name = spec["name"]
            found = _heaven_palace_of_stem(chart, name)
            if found is not None:
                palace = found
            else:
                resolved = "戊" if name == "甲" else name
                earth_map = {p["num"]: p["earth_stem"] for p in palaces}
                pal = _find_earth_palace(earth_map, resolved)
                palace = by_num[2 if pal == 5 else pal]
    elif kind == "door":
        name = spec["name"]
        palace = next((p for p in palaces if p.get("door") == name), None)
    elif kind == "star":
        name = spec["name"]
        if name == "天禽":
            palace = next((p for p in palaces if p.get("star_extra") == "天禽"), None)
        else:
            palace = next((p for p in palaces if p.get("star") == name), None)
    elif kind == "deity":
        name = spec["name"]
        palace = next((p for p in palaces if p.get("deity") == name), None)
    elif kind == "horse":
        name = chart["horse"]["branch"]
        palace = by_num[chart["horse"]["palace"]]
    else:
        palace = None
    if palace is None:
        palace = by_num[5]
    return {"kind": kind, "name": name, "label": label, "palace_num": palace["num"], "palace": palace}


def _palace_notes(chart: dict, p: dict) -> tuple[list[str], list[str], list[str]]:
    """Return (strengths, cautions, neutral_notes) texts for a palace."""
    s, w, n = [], [], []
    if p.get("door"):
        di = C.DOORS[p["door"]]
        if di["class"] == "吉":
            s.append(f"{p['door']}（{di['en']}，吉門）：{di['keywords'][0]}之象")
        elif di["class"] == "凶":
            w.append(f"{p['door']}（{di['en']}，凶門）：易有{di['keywords'][0]}之事")
        else:
            n.append(f"{p['door']}（{di['en']}，中平）：{di['keywords'][0]}之象")
    if p.get("deity"):
        dd = C.DEITIES[p["deity"]]
        if dd["class"] == "吉":
            s.append(f"八神{p['deity']}：{dd['keywords'][0]}得力")
        else:
            w.append(f"八神{p['deity']}：防{dd['keywords'][0]}")
    if p.get("star"):
        sd = C.STARS.get(p["star"], {})
        if sd.get("class") == "吉":
            s.append(f"{p['star']}（{sd['en']}，吉星）：{sd['keywords'][0]}")
        elif sd.get("class") == "凶":
            w.append(f"{p['star']}（{sd['en']}，凶星）：留意{sd['keywords'][0]}")
        if p.get("star_extra") == "天禽":
            n.append("天禽星寄此宮同行：中正穩重之力")
    for k in p.get("formation_keys", []):
        f = FORMATION_META[k]
        if f["kind"] == "吉":
            s.append(f"格局「{f['zh']}」（吉）：{f['desc']}")
        else:
            w.append(f"格局「{f['zh']}」（凶）：{f['desc']}")
    if p.get("void"):
        w.append("此宮逢空亡：事情易落空、減力或延遲；吉格凶格遇空皆減。")
    if p.get("horse"):
        n.append(f"馬星（{chart['horse']['branch']}）在此：主移動、快速、出行。")
    if p.get("heaven_stem") in ("乙", "丙", "丁") or p.get("heaven_extra") in ("乙", "丙", "丁"):
        q = p.get("heaven_stem") if p.get("heaven_stem") in ("乙", "丙", "丁") else p.get("heaven_extra")
        s.append(f"天盤得{q}奇：三奇吉氣加持")
    if p.get("palace_strength") in ("旺", "相"):
        s.append(f"宮位五行{_season_zh(chart['season'])}季{_strength(p['element'], chart['season'])}：有力")
    elif p.get("palace_strength") in ("囚", "死"):
        w.append(f"宮位五行{_season_zh(chart['season'])}季{_strength(p['element'], chart['season'])}：力弱")
    return s, w, n


def _season_zh(season: str) -> str:
    return {"春": "春", "夏": "夏", "秋": "秋", "冬": "冬"}.get(season, season)


def _palace_score_for_reading(p: dict, chart: dict) -> int:
    s = 0
    if p.get("door"):
        s += {"開門": 2, "休門": 2, "生門": 3, "杜門": 0, "景門": 0,
              "死門": -2, "驚門": -2, "傷門": -2}.get(p["door"], 0)
    if p.get("deity") in ("值符", "太陰", "六合", "九地", "九天"):
        s += 1
    elif p.get("deity") in ("螣蛇", "白虎", "玄武", "勾陳", "朱雀"):
        s -= 1
    if p.get("star") in ("天沖", "天輔", "天心", "天任", "天芮"):
        s += 1
    elif p.get("star") in ("天蓬", "天柱", "天英"):
        s -= 1
    for k in p.get("formation_keys", []):
        s += 2 if FORMATION_META[k]["kind"] == "吉" else -2
    if any(x in ("乙", "丙", "丁") for x in (p.get("heaven_stem"), p.get("heaven_extra")) if x):
        s += 1
    if p.get("void"):
        s -= 2
    if p.get("palace_strength") in ("旺", "相"):
        s += 1
    elif p.get("palace_strength") in ("囚", "死"):
        s -= 1
    return s


def _god_card(chart: dict, g: dict, self_palace: dict) -> dict:
    p = g["palace"]
    rel = _element_relation(self_palace["element"], p["element"])
    strengths, cautions, notes = _palace_notes(chart, p)
    score = _palace_score_for_reading(p, chart)
    combo = p.get("stem_combo")
    return {
        "kind": g["kind"], "name": g["name"], "label": g["label"],
        "palace_num": p["num"], "palace_name": p["name"], "dir": p["dir"],
        "palace_label": f"{p['name']}{NUM_ZH[p['num']]}宮（{p['dir']}）",
        "element": p["element"], "strength": p["palace_strength"],
        "door": p.get("door"), "star": p.get("star"),
        "star_extra": p.get("star_extra"), "deity": p.get("deity"),
        "heaven_stem": p.get("heaven_stem"), "heaven_extra": p.get("heaven_extra"),
        "earth_stem": p.get("earth_stem"),
        "void": p.get("void"), "horse": p.get("horse"),
        "formations": [{"zh": FORMATION_META[k]["zh"], "kind": FORMATION_META[k]["kind"]}
                       for k in p.get("formation_keys", [])],
        "stem_combo": combo,
        "relation": rel, "relation_text": REL_TEXT[rel],
        "score": score,
        "strengths": strengths[:4], "cautions": cautions[:4], "notes": notes[:3],
        "palace": p,
    }


def _heaven_palace_of_stem(chart: dict, stem: str) -> dict | None:
    """Palace where a stem sits on the Heaven plate (甲 is hidden under 戊); fallback earth plate."""
    lookup = "戊" if stem == "甲" else stem
    for p in chart["palaces"]:
        if p.get("is_center"):
            continue
        if p.get("heaven_stem") == lookup or p.get("heaven_extra") == lookup:
            return p
    for p in chart["palaces"]:
        if p.get("earth_stem") == lookup:
            return p
    return None


def year_stem_for_date(birth_date: Any, tz: str = DEFAULT_TZ) -> dict:
    """Birth-year stem/branch (立春 boundary) for a 'YYYY-MM-DD' date — used for 年命 (Life Stem)."""
    s0 = str(birth_date or "").strip().replace("/", "-")
    m = re.match(r"^(\d{4})-(\d{1,2})-(\d{1,2})", s0)
    if not m:
        raise ValueError(f"出生日期格式無效：{birth_date!r}（用 YYYY-MM-DD）")
    y, mo, d = int(m.group(1)), int(m.group(2)), int(m.group(3))
    try:
        dt = datetime(y, mo, d, 12, 0, tzinfo=ZoneInfo(tz))
    except ValueError as exc:
        raise ValueError(f"出生日期無效：{birth_date!r}（{exc}）")
    pil = _pillars_for(dt)
    return {"date": f"{y:04d}-{mo:02d}-{d:02d}", "year_pillar": pil["year"], "stem": pil["year"][0], "branch": pil["year"][1]}


def interpret_chart(chart: dict, category: str = "general", year_ming: str | None = None) -> dict:
    """Rule-based 用神 interpretation for one category.

    year_ming: optional birth-year stem (年命, e.g. '庚') — when supplied, the person is read from
    the palace where that stem sits on the Heaven plate (more stable than the day stem, used for
    important/long-term questions; classical rule: 重大事情以年命為主，不知道年命以日干為主).
    """
    cat = CATEGORIES.get(category) or CATEGORIES["general"]
    by_num = {p["num"]: p for p in chart["palaces"]}
    self_loc = chart["stem_locations"]["day"]
    self_palace = by_num[self_loc["palace"]]
    used_year_ming = None
    if year_ming:
        ym = str(year_ming).strip()[:1]
        if ym in "甲乙丙丁戊己庚辛壬癸":
            yp = _heaven_palace_of_stem(chart, ym)
            if yp is not None:
                used_year_ming = ym
                self_palace = yp
                self_loc = {"stem": ym, "palace": yp["num"], "source": "year_ming"}
    event_loc = chart["stem_locations"]["hour"]
    event_palace = by_num[event_loc["palace"]]

    gods = []
    for spec in cat["gods"]:
        if used_year_ming and spec.get("key") == "day":
            g = {"kind": "stem", "name": used_year_ming,
                 "label": f"年命（自己·{used_year_ming}）",
                 "palace_num": self_palace["num"], "palace": self_palace}
        else:
            g = _resolve_god(chart, spec)
        gods.append(_god_card(chart, g, self_palace))

    rel = _element_relation(self_palace["element"], event_palace["element"])
    rel_verdict, rel_text = REL_VERDICT[rel]

    score = sum(g["score"] for g in gods)
    score += {"順": 3, "可控": 1, "平": 0, "付出": -1, "需謹慎": -3}.get(rel_verdict, 0)
    if self_palace.get("void"):
        score -= 2
    if event_palace.get("void"):
        score -= 2
    if "wubu_yushi" in chart["flag_ids"]:
        score -= 3
    if "fuyin" in chart["flag_ids"]:
        score -= 1
    if "fanyin" in chart["flag_ids"]:
        score -= 1
    if "tianfu_shi" in chart["flag_ids"]:
        score += 2

    # aggregate bullets (dedupe)
    def _collect(key: str, limit: int = 4) -> list[str]:
        out, seen = [], set()
        for g in gods:
            for t in g.get(key, []):
                core = t.split("：")[0] + "|" + t.split("：", 1)[-1][:24]
                if core not in seen:
                    seen.add(core)
                    out.append(f"{g['label']} @ {g['palace_label']}：{t}")
        return out[:limit]

    strengths = _collect("strengths", 4)
    cautions = _collect("cautions", 4)
    advice = []

    # direction advice from best palaces
    best = chart.get("best_palaces", [])
    for b in best[:2]:
        advice.append(f"有利方位：{b['dir']}（{b['name']}{NUM_ZH[b['num']]}宮）— {b['reason']}")
    worst = chart.get("worst_palaces", [])
    if worst:
        w = worst[-1]
        advice.append(f"避開方位：{w['dir']}（{w['name']}{NUM_ZH[w['num']]}宮）— {w.get('door') or '凶格'}，氣場較弱")

    # category-specific textual advice
    cat_advice = {
        "career": "事業看開門與值符：開門宮吉、無空亡者宜主動爭取；若開門受制或空亡，先累積條件、等下一局。",
        "wealth": "求財看生門與戊：生門、戊同宮或相生、無空亡為佳；戊逢庚、空亡者慎防破財。",
        "relationship": "感情看乙、庚兩宮與六合：兩宮相生比和、六合無空亡為和順；相剋或逢驚門、空亡宜多溝通。",
        "health": "健康看天芮與天心：天芮受制、天心旺相為佳；此解讀不能代替醫療意見，身體不適請及早求醫。",
        "study": "學業看景門、丁與天輔：景門丁奇旺相利考試文書；空亡或凶門則宜再準備。",
        "travel": "出行看馬星與生門：馬星動、生門開闊為順；避開死門、傷門方位與空亡時段。",
        "property": "置業看生門與戊：生門旺、戊有氣、不空亡為佳；大格、刑格或空亡宜再議價或延後。",
        "competition": "競爭看日干與月干：日干宮吉、月干宮弱或空亡為我優；反之宜謀不宜力敵。",
        "general": "先看日干宮（自己）與時干宮（事情）的五行生剋：彼生我為順、我生彼為付出、彼剋我宜謹慎。",
    }
    advice.insert(0, cat_advice.get(category, cat_advice["general"]))

    if rel_verdict in ("順", "可控"):
        verdict = "順" if score >= 5 else "平"
    elif rel_verdict == "需謹慎":
        verdict = "需謹慎"
    else:
        verdict = "順" if score >= 7 else ("平" if score >= 0 else "需謹慎")
    if score >= 8 and verdict != "需謹慎":
        verdict = "順"
    elif score <= -4:
        verdict = "需謹慎"

    rel_short = {
        "same": "同氣比和", "a_gen_b": "需先付出、後見回報", "b_gen_a": "得助順遂",
        "a_ctl_b": "我佔主導", "b_ctl_a": "受制於事",
    }.get(rel, "平")
    if verdict == "順":
        headline = f"整體偏向有利（{rel_short}）"
    elif verdict == "平":
        headline = f"局勢平穩（{rel_short}）"
    else:
        headline = f"宜先謹慎（{rel_short}）"
    if "wubu_yushi" in chart["flag_ids"]:
        cautions.insert(0, "此局為五不遇時（時干剋日干）：大事宜避，先處理可控的小事。")

    if used_year_ming:
        advice.insert(0, f"此解讀以年命{used_year_ming}（出生年干）落宮為主線：年命代表較穩定的根基與長線運勢；日干則看當下狀態。")
    return {
        "category": category if category in CATEGORIES else "general",
        "category_label": cat["label"], "category_en": cat["en"], "intro": cat["intro"],
        "year_ming": used_year_ming, "self_source": "year_ming" if used_year_ming else "day",
        "verdict": verdict,
        "score": score,
        "headline": headline,
        "gods": [{k: v for k, v in g.items() if k != "palace"} for g in gods],
        "self_vs_event": {
            "self": {"palace_num": self_palace["num"], "name": self_palace["name"],
                     "dir": self_palace["dir"], "element": self_palace["element"],
                     "stem": self_loc["stem"]},
            "event": {"palace_num": event_palace["num"], "name": event_palace["name"],
                      "dir": event_palace["dir"], "element": event_palace["element"],
                      "stem": event_loc["stem"]},
            "relation": rel, "verdict": rel_verdict, "text": rel_text,
        },
        "strengths": strengths,
        "cautions": cautions,
        "advice": advice,
        "best_directions": best[:2],
        "flags": chart["flags"],
        "chart_brief": chart_brief(chart),
        "disclaimer": C.DISCLAIMER,
    }



# ------------------------------------------------------------------ Destiny Analysis（命盤 / 終身局）

LIFE_DOMAINS: dict[str, dict[str, Any]] = {
    "personality": {
        "label": "性格", "en": "Personality",
        "intro": "以命宮（日主落宮）的九星、八門、八神與天地盤干，看性格、天賦與處事風格。",
        "gods": [{"kind": "stem", "key": "day", "label": "日主（自己）"}],
    },
    "career": {
        "label": "事業", "en": "Career",
        "intro": "以開門落宮看事業機會、工作風格與適合行業，再對照命宮。",
        "gods": [
            {"kind": "door", "name": "開門", "label": "開門（事業）"},
            {"kind": "stem", "key": "day", "label": "日主（自己）"},
        ],
    },
    "wealth": {
        "label": "財運", "en": "Wealth",
        "intro": "以生門落宮看財源與財運；戊為資本，日主為自己。",
        "gods": [
            {"kind": "door", "name": "生門", "label": "生門（財源）"},
            {"kind": "stem", "name": "戊", "label": "戊（資本）"},
            {"kind": "stem", "key": "day", "label": "日主（自己）"},
        ],
    },
    "relationship": {
        "label": "感情", "en": "Relationship",
        "intro": "以休門落宮看感情與婚姻（Qi Men Destiny Analysis 以休門為感情用神）；乙為柔方、庚為剛方。",
        "gods": [
            {"kind": "door", "name": "休門", "label": "休門（感情／婚姻）"},
            {"kind": "stem", "name": "乙", "label": "乙（柔方／女）"},
            {"kind": "stem", "name": "庚", "label": "庚（剛方／男）"},
        ],
    },
    "health": {
        "label": "健康", "en": "Health",
        "intro": "以天芮落宮看體質弱點、天心落宮看調理方向；生門為生機。",
        "gods": [
            {"kind": "star", "name": "天芮", "label": "天芮（病氣／弱點）"},
            {"kind": "star", "name": "天心", "label": "天心（醫生／調理）"},
            {"kind": "door", "name": "生門", "label": "生門（生機）"},
        ],
    },
    "family": {
        "label": "家庭", "en": "Family",
        "intro": "年干為父母、月干為兄弟姊妹、時干為子女；日主為自己。",
        "gods": [
            {"kind": "stem", "key": "year", "label": "年干（父母）"},
            {"kind": "stem", "key": "month", "label": "月干（兄弟姊妹）"},
            {"kind": "stem", "key": "hour", "label": "時干（子女）"},
            {"kind": "stem", "key": "day", "label": "日主（自己）"},
        ],
    },
}

# Compendium, "The 10 Stems Reference in Destiny Analysis"
LIFE_STEM_ROLES = {
    "甲": "父親、兄長、老師、有才幹、貴人",
    "乙": "姑姨、姊妹、僧道、藝術家",
    "丙": "兒子、孫、侄、詩人、作家",
    "丁": "女兒、孫女、媒人",
    "戊": "主管、老師、守護者、理財者",
    "己": "母親、家務、農人、策略者",
    "庚": "祖父、指揮、法官、軍人、外科",
    "辛": "祖母、警察、司法人員",
    "壬": "母親、說客、海員、運輸、軍警",
    "癸": "母親、姑姨、顧問、心理／諮詢",
}

# Compendium pp.942-944, "The 9 Stars and the 8 Doors Effect on One's Character"
LIFE_COMBOS: dict[tuple[str, str], str] = {
    ("開門", "天心"): "開門配天心：醫生、中醫／玄學顧問、療癒者之象；管理與解難能力強；若休囚無力則為肯做肯捱的實幹型。",
    ("生門", "天任"): "生門配天任（土生金，號「地神」）：一生較易成功、富足安穩，利實業、置業、穩定累積。",
    ("休門", "天蓬"): "休門配天蓬：旺相時宜軍警、保安、紀律部隊；休囚時適合調查、危機處理、多才多藝的幕後角色。",
    ("傷門", "天沖"): "傷門配天沖：旺相如軍官／團隊領袖；力弱時由基層做起，宜運動、紀律部隊、工程等講求身手與紀律的行業。",
    ("杜門", "天輔"): "杜門配天輔：慢工出細活的學者型；旺相宜教育、研究、技術；入墓休囚則偏宗教、靈性、玄學。",
    ("景門", "天英"): "景門配天英：名氣、舞台、公眾表達之象；旺相宜政治、演藝、公關、品牌；力弱時宜幕後或與火相關行業。",
    ("死門", "天芮"): "死門配天芮：旺相時口才與調解力強，宜外交、律師、談判、醫療；休囚則宜專注專業、避免硬碰。",
    ("驚門", "天柱"): "驚門配天柱：策略、口才、政策顧問、老師之象；旺相宜法律、教育、顧問、傳媒。",
}


def _life_bullet(text: str) -> str:
    return re.sub(r"（[A-Za-z][^）]*）", "", str(text or "")).strip()



def _life_omens(chart: dict, lp: dict) -> list[str]:
    """Compendium pp.935-941 — 9 Stars in Destiny Analysis (classical condition statements, simplified)."""
    out: list[str] = []
    star = lp.get("star") or ""
    extra = lp.get("star_extra")
    st = lp.get("palace_strength")
    timely = st in ("旺", "相")
    has_sanqi = any(x in ("乙", "丙", "丁") for x in (lp.get("heaven_stem"), lp.get("heaven_extra"), lp.get("earth_stem")) if x)
    has_ji_door = lp.get("door") in ("開門", "休門", "生門")
    fkeys = lp.get("formation_keys", [])
    bad_struct = lp.get("void") or any(FORMATION_META[k]["kind"] == "凶" for k in fkeys)
    has_grave = any("墓" in FORMATION_META[k]["zh"] for k in fkeys)
    hour_stem = chart["pillars"]["hour"][0]
    hour_pal = _heaven_palace_of_stem(chart, hour_stem)
    if star == "天輔":
        if timely and has_sanqi:
            out.append("天輔得時又會三奇：學業成就好、名聲佳，利教育、研究、文化與顧問。")
        elif not timely:
            out.append("天輔失時：學業或文書路上較多波折，可靠後天努力與持續進修補足。")
    elif star == "天沖":
        if timely:
            out.append("天沖得時：利紀律部隊、防守、工程或專業領域嘅重要職位。")
    elif star == "天禽" or extra == "天禽":
        if has_sanqi or has_ji_door:
            out.append("天禽會三奇或吉門：有領導一方嘅氣場，宜政府、機構高層或掌權位置。")
    elif star == "天英":
        if lp.get("num") == 3:
            out.append("天英在震宮：利政府／公職機構發展，較易升遷。")
        elif lp.get("num") == 9 and has_sanqi:
            out.append("天英在離宮會吉干：有禮、受歡迎，宜銷售、公關、顧問等人際工作。")
        elif lp.get("num") == 9:
            out.append("天英在離宮：目標感強、全力以赴；留意有時過於執著。")
    elif star == "天柱":
        if lp.get("num") == 7:
            out.append("天柱在兌宮：口才與說服力出眾，宜文職、法律、教育、傳媒。")
        elif not timely:
            out.append("天柱失時：街頭智慧強、學嘢快；善用說服力時要留意誠信。")
    elif star == "天心":
        if lp.get("num") == 9 and has_ji_door:
            out.append("天心在離宮得吉門：多才多藝、可成棟樑；利醫療、管理、療癒。")
        elif lp.get("num") == 9:
            out.append("天心在離宮：有良醫／療癒者潛質，宜專業技術與服務。")
        if lp.get("void") or has_grave:
            out.append("天心逢空亡或入墓：名聲容易伴隨是非，宜低調做事、用成果說話。")
    elif star == "天任":
        metal_comp = lp.get("element") == "金" or any(GAN_WX.get(x) == "金" for x in (lp.get("heaven_stem"), lp.get("heaven_extra"), lp.get("earth_stem")) if x)
        if metal_comp:
            out.append("天任在金屬宮位／同宮有金：利置業、地產、資產累積，有做資產型生意嘅潛質。")
        elif lp.get("num") == 7:
            out.append("天任在兌宮：較易成為行業或社群領袖、擔任高層。")
        else:
            out.append("天任：勤懇穩重，生活與事業較平順安穩。")
    elif star == "天芮":
        if has_ji_door:
            out.append("天芮會吉門：宜法律、司法、檢控、調解等專業，把研究精神用喺正途。")
        elif bad_struct:
            out.append("天芮同宮見凶格／空亡：心思機敏、善謀略，但要用喺正途，否則易招是非。")
    elif star == "天蓬":
        if hour_pal is not None and hour_pal.get("num") == lp.get("num"):
            out.append("天蓬與時干同宮：有將領、軍警、邊防或開創型領袖嘅氣質。")
        if lp.get("num") == 1 and has_ji_door:
            out.append("天蓬在坎宮會吉門：行事果斷、目標導向；古書評為險中求勝，宜守正。")
    return out


def interpret_life(chart: dict, domain: str = "personality") -> dict:
    """Joey Yap Qi Men Destiny Analysis (Compendium pp.931-951) — rule-based, birth chart based."""
    dom_id = domain if domain in LIFE_DOMAINS else "personality"
    dom = LIFE_DOMAINS[dom_id]
    by_num = {p["num"]: p for p in chart["palaces"]}
    life = chart.get("life") or {}
    day_stem = chart["pillars"]["day"][0]
    lp = by_num.get(life.get("life_palace")) or _heaven_palace_of_stem(chart, day_stem) or by_num[2]
    gods = []
    for spec in dom["gods"]:
        g = _resolve_god(chart, spec)
        gods.append(_god_card(chart, g, lp))

    life_palace_label = f"{lp['name']}{NUM_ZH[lp['num']]}宮（{lp['dir']}）"
    star = lp.get("star") or ""
    door = lp.get("door") or ""
    deity = lp.get("deity") or ""
    star_i = C.STARS.get(star, {})
    door_i = C.DOORS.get(door, {})
    deity_i = C.DEITIES.get(deity, {})
    combo_line = LIFE_COMBOS.get((door, star))
    omens = _life_omens(chart, lp)

    # ---- character / plain bullets
    character: list[str] = []
    if star:
        character.append(f"九星 {star}（{star_i.get('en','')}）：{star_i.get('overview','')}")
    if lp.get("star_extra") == "天禽":
        character.append("天禽星寄宮同行：中正、穩重、有原則，能兼顧大局。")
    if door:
        character.append(f"八門 {door}（{door_i.get('en','')}）：{door_i.get('overview','')}")
    if deity:
        character.append(f"八神 {deity}（{deity_i.get('en','')}）：{deity_i.get('overview','')}")
    if combo_line:
        character.append(combo_line)

    # strengths / cautions (plain sentences for layman + gods for detail)
    strengths: list[str] = []
    cautions: list[str] = []
    if star:
        kws = "、".join(star_i.get("keywords", [])[:4])
        line = f"{star}星：{star_i.get('overview','')}"
        if star_i.get("class") == "吉":
            strengths.append(line)
        elif star_i.get("class") == "凶":
            cautions.append(f"{star}星（{kws}）：特質較強，需以紀律與準備駕馭，唔好衝動。")
    if door:
        if door_i.get("class") == "吉":
            strengths.append(f"{door}：{door_i.get('overview','')}")
        else:
            cautions.append(f"{door}：{door_i.get('overview','')}")
        if door_i.get("weaknesses") and dom_id == "personality":
            cautions.append(f"{door}要注意：{door_i['weaknesses']}")
    if deity:
        if deity_i.get("class") == "吉":
            strengths.append(f"八神{deity}：{deity_i.get('overview','')}")
        else:
            cautions.append(f"八神{deity}：{deity_i.get('overview','')}")
    if dom_id == "personality" and strengths:
        short = []
        if star:
            short.append(f"{star}星：{'、'.join(star_i.get('keywords', [])[:5])}")
        if door:
            short.append(f"{door}：{door_i.get('strengths') or '、'.join(door_i.get('keywords', [])[:4])}")
        if deity:
            short.append(f"八神{deity}：{'、'.join(deity_i.get('keywords', [])[:4])}")
        if lp.get("palace_strength") in ("旺", "相"):
            short.append(f"命宮在{_season_zh(chart['season'])}季{lp['palace_strength']}：氣勢充足")
        strengths = short
    if lp.get("void"):
        cautions.append("命宮逢空亡：部分力量會落空、延遲或起伏，宜用後天紀律與穩定環境補足。")
    if lp.get("palace_strength") in ("囚", "死"):
        cautions.append(f"命宮五行在{_season_zh(chart['season'])}季為{lp['palace_strength']}：氣勢偏弱，宜借時機、團隊與耐性累積。")
    elif lp.get("palace_strength") in ("旺", "相"):
        strengths.append(f"命宮五行在{_season_zh(chart['season'])}季{lp['palace_strength']}：本身氣勢充足，發揮較順。")

    # domain bullets from gods (@ palace style, same as interpret_chart)
    def _collect(key: str, limit: int = 4) -> list[str]:
        out, seen = [], set()
        for g in gods:
            for t in g.get(key, []):
                line = f"{g['label']} @ {g['palace_label']}：{t}"
                core = line[:70]
                if core not in seen:
                    seen.add(core)
                    out.append(line)
        return out[:limit]

    domain_strengths = _collect("strengths", 4)
    domain_cautions = _collect("cautions", 4)

    # family relations
    family_lines = []
    if dom_id == "family":
        for g in gods:
            if g["label"].startswith("日主"):
                continue
            family_lines.append({
                "label": g["label"], "stem": g["name"], "palace_label": g["palace_label"],
                "relation_text": g["relation_text"], "strengths": g["strengths"][:2], "cautions": g["cautions"][:2],
            })

    # score / verdict
    if dom_id == "personality":
        score = _palace_score_for_reading(lp, chart)
        verdict = "順" if score >= 5 else "平"
        headline = f"日主{day_stem}落{lp['name']}{NUM_ZH[lp['num']]}宮：" + "・".join(x for x in (star, door, deity) if x)
    else:
        score = sum(g["score"] for g in gods)
        if lp.get("void"):
            score -= 2
        verdict = "順" if score >= 6 else ("平" if score >= 0 else "需謹慎")
        main = gods[0]
        headline = f"{dom['label']}：{main['label']} 落 {main['palace_label']}（" + "・".join(x for x in (main.get('star'), main.get('door'), main.get('deity')) if x) + "）"

    # advice
    advice = []
    if dom_id == "personality":
        advice.append("順住命宮星門神嘅特質發揮，同時用上述提醒補位；命盤係認識自己嘅地圖，後天選擇同努力一樣重要。")
        if combo_line:
            advice.insert(0, combo_line)
    elif dom_id == "career":
        m = gods[0]
        rel = m["relation"]
        rel_txt = {"same": "事業宮與命宮同氣：工作與你性格一致，做起來較順。",
                   "a_gen_b": "你生事業宮：你付出較多、主動開拓，回報稍後才到。",
                   "b_gen_a": "事業宮生命宮：工作滋養你，較易因事業得名得利。",
                   "a_ctl_b": "你剋事業宮：你較能主導工作節奏與方向。",
                   "b_ctl_a": "事業宮剋命宮：工作要求較高、壓力較大，宜量力與揀合適環境。"}.get(rel, "")
        if rel_txt:
            advice.append(rel_txt)
        advice.append("以開門宮的行業特質為方向；若開門宮吉而無空亡，宜主動爭取管理、開創或對外發展的機會。")
    elif dom_id == "wealth":
        m = gods[0]
        advice.append("生門宮睇財源與賺錢方式；戊宮睇資本與儲蓄。生門旺相、無空亡、與命宮相生，較易聚財。")
        advice.append("以生門宮與戊宮所示的方向累積：先建立穩定現金流，再考慮擴張或投資。")
    elif dom_id == "relationship":
        m = gods[0]
        rel_txt = {"same": "感情宮與命宮同氣：相處模式接近，較易互相理解。",
                   "a_gen_b": "你生感情宮：你在關係中付出較多，宜留意平衡。",
                   "b_gen_a": "感情宮生命宮：伴侶／關係對你有滋養。",
                   "a_ctl_b": "你剋感情宮：你在關係中較主導，宜多聆聽。",
                   "b_ctl_a": "感情宮剋命宮：關係壓力較大，宜多溝通與設界線。"}.get(m["relation"], "")
        if rel_txt:
            advice.append(rel_txt)
        advice.append("以休門宮的星神干睇伴侶特質與相處方式；乙為柔方、庚為剛方，可對照兩宮生剋看互動。")
    elif dom_id == "health":
        advice.append("天芮宮顯示體質上要多留意的弱點，天心宮顯示較適合的調理／求醫方向；生門宮睇元氣。")
        advice.append("呢部分只作養生與生活作息參考，唔可以代替醫療診斷；身體不適請及早求醫。")
    elif dom_id == "family":
        advice.append("年干宮睇與父母長輩的緣分，月干宮睇兄弟姊妹／同輩，時干宮睇子女晚輩；以各宮與命宮的生剋看親疏遠近。")
        advice.append("緣分深淺只係傾向：多啲溝通、體諒與實際行動，可以改變關係質素。")
    advice.insert(0, dom["intro"])

    return {
        "mode": "life", "domain": dom_id, "domain_label": dom["label"], "domain_en": dom["en"],
        "intro": dom["intro"], "headline": headline,
        "verdict": verdict, "score": score,
        "life": {
            "life_stem": day_stem, "life_stem_en": C.STEMS_INFO.get(day_stem, {}).get("en", ""),
            "life_stem_title": C.STEMS_INFO.get(day_stem, {}).get("title", ""),
            "life_palace": lp["num"], "life_palace_name": lp["name"], "dir": lp["dir"],
            "life_palace_label": life_palace_label,
            "destiny_door": door, "life_star": star, "life_star_extra": lp.get("star_extra"),
            "life_deity": deity, "life_heaven_stem": lp.get("heaven_stem"), "life_earth_stem": lp.get("earth_stem"),
            "palace_strength": lp.get("palace_strength"), "void": bool(lp.get("void")),
            "is_hidden_jia": day_stem == "甲",
            "stem_role": LIFE_STEM_ROLES.get(day_stem, ""),
        },
        "character": character,
        "combo": combo_line,
        "omens": omens,
        "gods": [{k: v for k, v in g.items() if k != "palace"} for g in gods],
        "strengths": strengths if dom_id == "personality" else (domain_strengths or strengths),
        "cautions": cautions if dom_id == "personality" else (domain_cautions or cautions),
        "family": family_lines,
        "advice": advice,
        "flags": chart["flags"],
        "chart_brief": chart_brief(chart),
        "disclaimer": C.DISCLAIMER,
    }

def chart_brief(chart: dict) -> dict:
    p = chart["pillars"]
    return {
        "dt": chart["input"]["dt"], "tz": chart["tz"], "mode": chart["mode"],
        "display_dt": chart["display_dt"],
        "pillars": p,
        "structure": chart["structure_label"],
        "dun": chart["dun"], "structure_num": chart["structure"],
        "solar_term": chart["solar_term"]["name"],
        "term_en": chart["solar_term"]["en"],
        "yuan": chart["yuan"], "fu_tou": chart["fu_tou"],
        "fushou": chart["fushou"],
        "zhifu_star": chart["zhifu_star"], "zhifu_star_palace": chart["zhifu_star_palace"],
        "zhishi_door": chart["zhishi_door"], "zhishi_palace": chart["zhishi_palace"],
        "kongwang": chart["kongwang"], "horse": chart["horse"],
        "flags": [f["zh"] for f in chart["flags"]],
        "life": chart.get("life") or None,
    }


# ------------------------------------------------------------------ auspicious time scan

PURPOSES = {
    "general": {"label": "一般", "en": "General"},
    "career": {"label": "事業／面試／發佈", "en": "Career"},
    "wealth": {"label": "求財／簽約／投資", "en": "Wealth"},
    "relationship": {"label": "感情／會面／合作", "en": "Relationship"},
    "study": {"label": "考試／學習", "en": "Study"},
    "travel": {"label": "出行／搬遷", "en": "Travel"},
    "health": {"label": "療養／求醫", "en": "Health"},
}

DOOR_QUALITY = {"開門": 3, "休門": 3, "生門": 4, "杜門": 1, "景門": 1,
                "死門": -3, "驚門": -2, "傷門": -3}

SLOT_LABELS = [
    ("子", "23:00–00:59"), ("丑", "01:00–02:59"), ("寅", "03:00–04:59"),
    ("卯", "05:00–06:59"), ("辰", "07:00–08:59"), ("巳", "09:00–10:59"),
    ("午", "11:00–12:59"), ("未", "13:00–14:59"), ("申", "15:00–16:59"),
    ("酉", "17:00–18:59"), ("戌", "19:00–20:59"), ("亥", "21:00–22:59"),
]


def _score_chart(chart: dict, purpose: str = "general") -> dict:
    by_num = {p["num"]: p for p in chart["palaces"]}
    score = 0
    reasons: list[str] = []
    warns: list[str] = []

    q = DOOR_QUALITY.get(chart["zhishi_door"], 0)
    score += q
    if q >= 3:
        reasons.append(f"值使{chart['zhishi_door']}（吉門）")
    elif q <= -2:
        warns.append(f"值使{chart['zhishi_door']}（凶門）")

    eps = chart["zhishi_palace"]  # where lead star / envoy lands
    # The hour-stem palace is where 值符星 landed (zhifu_star_palace)
    hour_p = by_num[chart["zhifu_star_palace"]]
    day_p = by_num[chart["stem_locations"]["day"]["palace"]]

    def _p_score(p: dict, weight: float, label: str) -> int:
        s = 0
        dq = DOOR_QUALITY.get(p.get("door") or "", 0)
        s += int(dq * weight)
        if dq >= 3:
            reasons.append(f"{label}落{p['name']}{NUM_ZH[p['num']]}宮得{p['door']}")
        elif dq <= -2:
            warns.append(f"{label}落{p['name']}{NUM_ZH[p['num']]}宮逢{p['door']}")
        for x in (p.get("heaven_stem"), p.get("heaven_extra")):
            if x in ("乙", "丙", "丁"):
                s += 2
                reasons.append(f"{label}得{x}奇")
        for k in p.get("formation_keys", []):
            f = FORMATION_META[k]
            s += 2 if f["kind"] == "吉" else -2
            if f["kind"] == "吉":
                reasons.append(f"{label}格：{f['zh']}")
            else:
                warns.append(f"{label}格：{f['zh']}")
        if p.get("void"):
            s -= 3
            warns.append(f"{label}逢空亡")
        if p.get("deity") in ("值符", "太陰", "六合", "九地", "九天"):
            s += 1
        elif p.get("deity") in ("螣蛇", "白虎", "玄武", "勾陳", "朱雀"):
            s -= 1
        return s

    score += _p_score(hour_p, 0.9, "時干")
    score += _p_score(day_p, 0.5, "日干")

    if "wubu_yushi" in chart["flag_ids"]:
        score -= 4
        warns.append("五不遇時")
    if "fuyin" in chart["flag_ids"]:
        score -= 2
        warns.append("伏吟")
    if "fanyin" in chart["flag_ids"]:
        score -= 2
        warns.append("反吟")
    if "tianfu_shi" in chart["flag_ids"]:
        score += 3
        reasons.append("天輔時（天顯時格）")
    if "tianwang" in chart["flag_ids"]:
        score -= 3
        warns.append("天網四張")
    if "diwang" in chart["flag_ids"]:
        score -= 1
        warns.append("地網遮蔽")

    # purpose weights
    if purpose == "career":
        if hour_p.get("door") == "開門":
            score += 2
        if any(p.get("door") == "開門" and p["num"] == hour_p["num"] for p in chart["palaces"]):
            pass
    elif purpose == "wealth":
        if hour_p.get("door") == "生門":
            score += 3
        if any(x == "戊" for x in (hour_p.get("heaven_stem"), hour_p.get("heaven_extra"))):
            score += 1
            reasons.append("戊（資本）在時干宮")
    elif purpose == "relationship":
        if hour_p.get("deity") == "六合" or day_p.get("deity") == "六合":
            score += 2
            reasons.append("六合臨日／時宮")
    elif purpose == "study":
        if hour_p.get("door") == "景門":
            score += 2
        if any(x == "丁" for x in (hour_p.get("heaven_stem"), hour_p.get("heaven_extra"))):
            score += 2
            reasons.append("丁奇在時干宮")
        if hour_p.get("star") == "天輔":
            score += 1
    elif purpose == "travel":
        if hour_p.get("horse") or day_p.get("horse"):
            score += 2
            reasons.append("馬星臨日／時宮")
        if hour_p.get("door") in ("開門", "生門"):
            score += 1
    elif purpose == "health":
        if day_p.get("star") == "天芮" or hour_p.get("star") == "天芮":
            score -= 2
            warns.append("天芮臨日／時宮")
        if day_p.get("star") == "天心":
            score += 2
            reasons.append("天心臨日干宮")

    if score >= 9:
        grade = "上吉"
    elif score >= 5:
        grade = "吉"
    elif score >= 1:
        grade = "平"
    else:
        grade = "不宜"

    best_dir = chart["best_palaces"][0] if chart.get("best_palaces") else None
    return {
        "score": score, "grade": grade,
        "reasons": _dedupe_list(reasons)[:5],
        "warnings": _dedupe_list(warns)[:5],
        "direction": ({"dir": best_dir["dir"], "palace": best_dir["name"],
                       "reason": best_dir["reason"]} if best_dir else None),
    }


def _dedupe_list(items: Iterable[str]) -> list[str]:
    out, seen = [], set()
    for x in items:
        if x not in seen:
            seen.add(x)
            out.append(x)
    return out


def find_times(start_date: Any = None, days: int = 3, purpose: str = "general",
               tz: str = DEFAULT_TZ, hour_from: int = 7, hour_to: int = 23,
               limit: int = 12) -> dict:
    """Scan 12 two-hour slots per day for auspicious hours."""
    days = max(1, min(int(days or 1), 14))
    if start_date is None or start_date == "":
        start = _parse_dt(None, tz).date()
    elif isinstance(start_date, date) and not isinstance(start_date, datetime):
        start = start_date
    else:
        s = str(start_date).strip().replace("/", "-")
        try:
            start = datetime.strptime(s[:10], "%Y-%m-%d").date()
        except Exception:
            start = _parse_dt(start_date, tz).date()
    purpose = purpose if purpose in PURPOSES else "general"
    hour_from = max(0, min(23, int(hour_from)))
    hour_to = max(hour_from + 1, min(24, int(hour_to)))
    tzi = ZoneInfo(tz)
    results = []
    for d_i in range(days):
        day = start + timedelta(days=d_i)
        for zhi, span in SLOT_LABELS:
            # centre of the two-hour slot: 子=00:00, 丑=02:00 ... 亥=22:00
            center_h = (BRANCH_IDX[zhi] * 2) % 24
            slot_start_h = (center_h - 1) % 24
            # simple hour range filter using the slot start hour
            if not (hour_from <= slot_start_h < hour_to):
                continue
            center = datetime(day.year, day.month, day.day, center_h, 0, tzinfo=tzi)
            chart = cast_chart(center.strftime("%Y-%m-%dT%H:%M"), tz, "hour")
            sc = _score_chart(chart, purpose)
            slot_start = center - timedelta(hours=1)
            results.append({
                "dt": center.strftime("%Y-%m-%dT%H:%M"),
                "dt_center": center.strftime("%Y-%m-%d %H:%M"),
                "date": day.isoformat(),
                "zhi": zhi,
                "slot_label": f"{zhi}時 {span}",
                "slot_start": slot_start.strftime("%H:%M"),
                "slot_end": (center + timedelta(hours=1) - timedelta(minutes=1)).strftime("%H:%M"),
                "pillars": chart["pillars"],
                "structure": chart["structure_label"],
                "pillar": chart["pillar_used"]["gz"],
                "zhifu_star": chart["zhifu_star"], "zhishi_door": chart["zhishi_door"],
                "score": sc["score"], "grade": sc["grade"],
                "reasons": sc["reasons"], "warnings": sc["warnings"],
                "direction": sc["direction"],
                "flags": [f["zh"] for f in chart["flags"]],
            })
    results.sort(key=lambda r: (r["score"], r["dt"]), reverse=True)
    top = results[:limit]
    good = [r for r in results if r["grade"] in ("上吉", "吉")]
    return {
        "start_date": start.isoformat(), "days": days, "purpose": purpose,
        "purpose_label": PURPOSES[purpose]["label"], "tz": tz,
        "hour_from": hour_from, "hour_to": hour_to,
        "count": len(results), "good_count": len(good),
        "results": top,
        "by_date": _group_by_date(results),
        "note": "評分為規則式加權（值使門、三奇、吉凶格、空亡、五不遇時、日／時干宮與用途），只供擇時參考。",
        "disclaimer": C.DISCLAIMER,
    }


def _group_by_date(results: list[dict]) -> list[dict]:
    dates: dict[str, list[dict]] = {}
    for r in results:
        dates.setdefault(r["date"], []).append(r)
    out = []
    for d, items in dates.items():
        items = sorted(items, key=lambda r: (r["score"], r["dt"]), reverse=True)
        best = items[0]
        out.append({
            "date": d, "best": best["slot_label"], "best_grade": best["grade"],
            "best_score": best["score"], "best_dt": best["dt"],
            "best_direction": (best.get("direction") or {}).get("dir"),
            "slots": [{"dt": x["dt"], "slot_label": x["slot_label"], "grade": x["grade"],
                       "score": x["score"], "zhi": x["zhi"]} for x in sorted(items, key=lambda r: r["dt"])],
        })
    return out


# ------------------------------------------------------------------ glossary

def get_glossary(topic: str | None = None, q: str | None = None) -> dict:
    """Return glossary data; optional topic filter and substring query."""
    topics = {
        "doors": {"label": "八門", "en": "The 8 Doors", "items": C.DOORS},
        "stars": {"label": "九星", "en": "The 9 Stars", "items": C.STARS},
        "deities": {"label": "八神", "en": "The 8 Deities", "items": C.DEITIES},
        "stems": {"label": "十天干", "en": "The 10 Stems", "items": C.STEMS_INFO},
        "formations": {
            "label": "格局", "en": "Formations",
            "items": {f[0]: {"zh": f[1], "en": f[2], "kind": f[3], "desc": f[4]} for f in FORMATIONS},
        },
        "combos": {
            "label": "十干剋應", "en": "Stem & Stem Combos",
            "items": {k: {"zh": v["zh"], "en": v["en"], "level": v["level"], "desc": v["desc"]}
                      for k, v in COMBOS.items()},
        },
        "terms": {"label": "名詞", "en": "Terms", "items": C.TERMS},
        "suntzu": {"label": "孫子兵法 × 奇門", "en": "Sun Tzu Warcraft", "items": C.SUN_TZU},
        "usage": {"label": "用法建議", "en": "How to use", "items": C.USAGE_IDEAS},
        "books": {"label": "研讀書目", "en": "Sources", "items": C.BOOKS},
    }
    if topic and topic in topics:
        data = {topic: topics[topic]}
    else:
        data = topics
    query = (q or "").strip().lower()
    if query:
        def _hit(item: Any) -> bool:
            try:
                blob = json.dumps(item, ensure_ascii=False).lower()
            except Exception:
                blob = str(item).lower()
            return query in blob
        filtered = {}
        for t, obj in data.items():
            items = obj["items"]
            if isinstance(items, dict):
                picked = {k: v for k, v in items.items() if _hit(k) or _hit(v)}
            else:
                picked = [x for x in items if _hit(x)]
            filtered[t] = {"label": obj["label"], "en": obj["en"], "items": picked}
        data = filtered
    return {"topics": data, "disclaimer": C.DISCLAIMER}


def month_summary(dt: Any = None, tz: str = DEFAULT_TZ) -> dict:
    ch = cast_chart(dt, tz, "month")
    return {
        "chart": ch,
        "brief": chart_brief(ch),
        "note": "月家奇門全用陰局：年柱三元定陰一／陰四／陰七局，以月柱（而非時柱）起符首、值符、值使。",
    }


# ------------------------------------------------------------------ plain text helpers (for /qimen)

def chart_text(chart: dict) -> str:
    b = chart_brief(chart)
    lines = [
        f"奇門遁甲 · {b['display_dt']}（{b['tz']}）",
        f"四柱：{b['pillars']['year']}年 {b['pillars']['month']}月 {b['pillars']['day']}日 {b['pillars']['hour']}時",
        f"{b['structure']} · {b['solar_term']}（{b['term_en']}）· {b['yuan']} · 符頭{b['fu_tou']}",
        f"符首 {b['fushou']} · 值符 {b['zhifu_star']} · 值使 {b['zhishi_door']}",
        f"空亡 {'、'.join(b['kongwang']['branches'])} · 馬星 {b['horse']['branch']}",
    ]
    if b["flags"]:
        lines.append("局象：" + "、".join(b["flags"]))
    for p in chart["palaces"]:
        if p["is_center"]:
            continue
        comp = []
        if p.get("deity"):
            comp.append(p["deity"])
        if p.get("star"):
            comp.append(p["star"] + ("+天禽" if p.get("star_extra") == "天禽" else ""))
        if p.get("door"):
            comp.append(p["door"])
        hs = p.get("heaven_stem") or ""
        if p.get("heaven_extra"):
            hs += "+" + p["heaven_extra"]
        comp.append(f"天盤{hs}/地盤{p['earth_stem']}")
        marks = []
        if p.get("void"):
            marks.append("空亡")
        if p.get("horse"):
            marks.append("馬星")
        mk = ("〔" + "、".join(marks) + "〕") if marks else ""
        fz = (" [" + "、".join(FORMATION_META[k]["zh"] for k in p.get("formation_keys", [])) + "]") if p.get("formation_keys") else ""
        lines.append(f"{p['name']}{NUM_ZH[p['num']]}宮（{p['dir']}）：{' · '.join(comp)}{mk}{fz}")
    best = chart.get("best_palaces") or []
    if best:
        lines.append("有利方位：" + "；".join(f"{x['dir']}（{x['name']}{NUM_ZH[x['num']]}宮）{x['reason']}" for x in best[:2]))
    lines.append(chart["disclaimer"])
    return "\n".join(lines)
