# -*- coding: utf-8 -*-
"""Hermes plugin: 奇門遁甲 (Qi Men Dun Jia) — local Qimen chart engine + web page.

Registers:
  * native tools (toolset ``qimen``): qimen_cast_chart, qimen_month_chart,
    qimen_life_chart, qimen_interpret, qimen_find_times, qimen_glossary, qimen_about
  * skill ``qimen:qimen`` (answering rules, safety, how to use the tools)
  * slash command ``/qimen`` (now / times / month / open / help)
  * dashboard page (/qimen) served by dashboard/ (FastAPI + React app)

All calculations are local (vendored pure-Python lunar_python for solar
terms & GanZhi); nothing leaves the machine.
"""
from __future__ import annotations

import json
import logging
import re
from datetime import datetime
from pathlib import Path
from typing import Any
from zoneinfo import ZoneInfo

from . import engine as E

logger = logging.getLogger("hermes_cli.plugins")

PLUGIN_DIR = Path(__file__).resolve().parent
SKILL_PATH = PLUGIN_DIR / "skills" / "qimen" / "SKILL.md"
TOOLSET = "qimen"


def _err(msg: str) -> str:
    try:
        from tools.registry import tool_error

        return tool_error(msg)
    except Exception:
        return json.dumps({"error": msg}, ensure_ascii=False)


def _ok(data: Any) -> str:
    return json.dumps(data, ensure_ascii=False, default=str)


def _compact_chart(chart: dict) -> dict:
    """Chart JSON suitable for LLM tool output (no heavy duplicates)."""
    palaces = []
    for p in chart["palaces"]:
        palaces.append({
            "num": p["num"], "name": p["name"], "dir": p["dir"],
            "element": p["element"], "branches": p["branches"], "center": p["is_center"],
            "deity": p.get("deity"), "star": p.get("star"), "star_extra": p.get("star_extra"),
            "door": p.get("door"), "heaven_stem": p.get("heaven_stem"),
            "heaven_extra": p.get("heaven_extra"), "earth_stem": p.get("earth_stem"),
            "void": p.get("void"), "horse": p.get("horse"),
            "palace_strength": p.get("palace_strength"),
            "door_states": p.get("door_states"),
            "formations": [{"zh": f["zh"], "kind": f["kind"]} for f in p.get("formations", [])],
            "stem_combo": ({"zh": p["stem_combo"]["zh"], "en": p["stem_combo"]["en"],
                            "level": p["stem_combo"]["level"]} if p.get("stem_combo") else None),
            "tags": p.get("tags", []),
        })
    return {
        "input": chart["input"], "display_dt": chart["display_dt"], "tz": chart["tz"],
        "mode": chart["mode"],
        "pillars": chart["pillars"], "lunar": chart["lunar"],
        "pillar_used": chart["pillar_used"],
        "solar_term": chart["solar_term"],
        "structure": chart["structure_label"], "dun": chart["dun"], "structure_num": chart["structure"],
        "yuan": chart["yuan"], "fu_tou": chart["fu_tou"],
        "fushou": chart["fushou"], "fushou_palace": chart["fushou_palace"],
        "zhifu_star": chart["zhifu_star"], "zhifu_star_palace": chart["zhifu_star_palace"],
        "zhishi_door": chart["zhishi_door"], "zhishi_palace": chart["zhishi_palace"],
        "kongwang": chart["kongwang"], "horse": chart["horse"],
        "flags": chart["flags"],
        "stem_locations": chart["stem_locations"],
        "season": chart["season"], "center_stem": chart["center_stem"],
        "palaces": palaces,
        "best_palaces": chart["best_palaces"],
        "worst_palaces": chart["worst_palaces"],
        "life": chart.get("life"),
        "disclaimer": chart["disclaimer"],
    }


# ------------------------------------------------------------------ tools

SCHEMAS = [
    {
        "name": "qimen_cast_chart",
        "description": "起奇門遁甲盤（時家奇門拆補法；mode='month' 月家奇門；mode='life' 命盤／終身局，以出生時間起局，附命主日干、命宮、命門）。輸入日期時間與時區（預設 Asia/Hong_Kong；datetime 可為 'YYYY-MM-DD HH:MM'，留空＝現在），回傳四柱、節氣、陰陽遁局數、三元、符首、值符星、值使門、空亡、馬星、九宮（八神／九星／八門／天盤干／地盤干）、格局與十干剋應、有利方位。當用家問奇門、提供時間想排盤、想知當下時空格局時使用。",
        "parameters": {
            "type": "object",
            "properties": {
                "datetime": {"type": "string", "description": "日期時間 'YYYY-MM-DD HH:MM'（或 'YYYY-MM-DDTHH:MM'）；留空／'now'＝現在"},
                "tz": {"type": "string", "description": "IANA 時區，預設 Asia/Hong_Kong（香港 HKT）"},
                "mode": {"type": "string", "enum": ["hour", "month", "life"], "description": "hour=時家奇門（預設）；month=月家奇門；life=命盤（以出生時間起局）"},
            },
        },
    },
    {
        "name": "qimen_month_chart",
        "description": "起月家奇門月盤（全用陰局；年柱三元定陰一／陰四／陰七局，以月柱起局）。輸入日期時間（該月任何時刻均可）與時區，回傳月盤。",
        "parameters": {
            "type": "object",
            "properties": {
                "datetime": {"type": "string", "description": "該月內任何日期時間 'YYYY-MM-DD HH:MM'；留空＝現在"},
                "tz": {"type": "string", "description": "IANA 時區，預設 Asia/Hong_Kong"},
            },
        },
    },
    {
        "name": "qimen_interpret",
        "description": "就指定範疇用規則式用神分析奇門盤：自動找用神落宮（日干＝自己、時干＝事情、月干＝對手、年干＝領導／環境；事業看開門、求財看戊與生門、感情看乙庚與六合、健康看天芮天心、學業看景門丁與天輔、出行看馬星、房產看生門與戊、競爭看日干 vs 月干），列出宮位星門神干、格局、旺衰、空亡、五行生剋，並給出強弱項、提醒與有利／避開方位。當用家問「今年適合轉工嗎」「近來求財怎樣」「同某人關係如何」等問題，或想解讀一個奇門盤時使用。",
        "parameters": {
            "type": "object",
            "properties": {
                "datetime": {"type": "string", "description": "起局時間 'YYYY-MM-DD HH:MM'；留空＝現在"},
                "tz": {"type": "string", "description": "IANA 時區，預設 Asia/Hong_Kong"},
                "category": {"type": "string", "enum": ["general", "career", "wealth", "relationship", "health", "study", "travel", "property", "competition"], "description": "範疇（預設 general 綜合）"},
                "mode": {"type": "string", "enum": ["hour", "month"], "description": "hour=時盤（預設）；month=月盤"},
                "birth_date": {"type": "string", "description": "可選：出生日期 'YYYY-MM-DD'（以立春定年柱）。提供後以年命（出生年干）落宮作自己主線 — 重大／長遠問題更穩定、更準；唔提供就用日干。"},
                "year_ming": {"type": "string", "description": "可選：直接給出生年干（甲–癸）作年命用神；優先於 birth_date"},
            },
        },
    },
    {
        "name": "qimen_life_chart",
        "description": "本命盤（命盤／終身局）— Joey Yap Qi Men Destiny Analysis：以出生日期時間起奇門命盤，命主＝出生日干（Life Stem），命宮＝日干在天盤所在宮（宮內八門為命門 Destiny Door）。按範疇（personality 性格／career 事業／wealth 財運／relationship 感情／health 健康／family 家庭）以規則式解讀：命宮星門神干性格、開門看事業、生門與戊看財運、休門看感情、天芮天心看健康、年月時干看六親。當用家提供生日同出生時間，想睇本命／終身局／性格天賦／一生方向時使用。",
        "parameters": {
            "type": "object",
            "properties": {
                "birth_datetime": {"type": "string", "description": "出生日期時間 'YYYY-MM-DD HH:MM'（越準確越好；時辰影響命宮）"},
                "tz": {"type": "string", "description": "出生地時區，預設 Asia/Hong_Kong"},
                "domain": {"type": "string", "enum": ["personality", "career", "wealth", "relationship", "health", "family"], "description": "範疇（預設 personality 性格）"},
            },
            "required": ["birth_datetime"],
        },
    },
    {
        "name": "qimen_find_times",
        "description": "擇時掃描：在指定日期範圍內逐個兩小時時辰起盤，按值使門、三奇、吉凶格局、空亡、伏吟反吟、五不遇時、天輔時、天網地網與用途加權，評分並排行上吉／吉／平／不宜的時段，附理由、忌諱與建議方位。當用家問「今日邊個時辰好」「聽日幾點簽約好」「下星期搵工面試揀咩時間」時使用。",
        "parameters": {
            "type": "object",
            "properties": {
                "start_date": {"type": "string", "description": "起始日期 'YYYY-MM-DD'；留空＝今日（按 tz）"},
                "days": {"type": "integer", "description": "掃描日數 1–14（預設 3）"},
                "purpose": {"type": "string", "enum": ["general", "career", "wealth", "relationship", "study", "travel", "health"], "description": "用途（預設 general）"},
                "tz": {"type": "string", "description": "IANA 時區，預設 Asia/Hong_Kong"},
                "hour_from": {"type": "integer", "description": "只掃描此鐘點（0–23）之後的時辰，預設 7"},
                "hour_to": {"type": "integer", "description": "只掃描此鐘點之前的時辰（0–24），預設 23"},
                "limit": {"type": "integer", "description": "最多回傳幾個最佳時段（預設 12）"},
            },
        },
    },
    {
        "name": "qimen_glossary",
        "description": "查奇門遁甲辭典（內容整理自五本 Joey Yap 奇門書籍）：八門、九星、八神、十天干、格局、十干剋應（100 組天盤干加地盤干的格局名／吉凶／解說）、名詞、孫子兵法×奇門、用法建議、研讀書目。可選 topic 與關鍵字 query。",
        "parameters": {
            "type": "object",
            "properties": {
                "topic": {"type": "string", "enum": ["doors", "stars", "deities", "stems", "formations", "combos", "terms", "suntzu", "usage", "books"], "description": "主題；留空＝全部（十干剋應只列名稱）"},
                "query": {"type": "string", "description": "關鍵字篩選（可留空）"},
            },
        },
    },
    {
        "name": "qimen_about",
        "description": "關於奇門遁甲插件：功能、研讀的五本書、用法建議、頁面路徑（/qimen）與免責聲明。當用家問「奇門遁甲係咩」「呢個插件點用」時使用。",
        "parameters": {"type": "object", "properties": {}},
    },
]


def _cast(args: dict) -> dict:
    dt = args.get("datetime") or args.get("dt")
    tz = args.get("tz") or E.DEFAULT_TZ
    mode = args.get("mode") or "hour"
    chart = E.cast_chart(dt, tz, mode)
    return _compact_chart(chart)


def _month(args: dict) -> dict:
    dt = args.get("datetime") or args.get("dt")
    tz = args.get("tz") or E.DEFAULT_TZ
    chart = E.cast_chart(dt, tz, "month")
    out = _compact_chart(chart)
    out["note"] = "月家奇門全用陰局：年柱三元定陰一／陰四／陰七局，以月柱起局。"
    return out


def _interpret(args: dict) -> dict:
    dt = args.get("datetime") or args.get("dt")
    tz = args.get("tz") or E.DEFAULT_TZ
    mode = args.get("mode") or "hour"
    cat = args.get("category") or "general"
    chart = E.cast_chart(dt, tz, mode)
    ym = args.get("year_ming")
    if not ym and args.get("birth_date"):
        ym = E.year_stem_for_date(str(args.get("birth_date")), tz)["stem"]
    return E.interpret_chart(chart, cat, year_ming=ym)


def _life(args: dict) -> dict:
    bdt = args.get("birth_datetime") or args.get("birth_dt") or args.get("datetime") or args.get("dt")
    if not bdt:
        raise ValueError("請提供出生日期時間 birth_datetime（YYYY-MM-DD HH:MM）。")
    tz = args.get("tz") or E.DEFAULT_TZ
    domain = args.get("domain") or "personality"
    chart = E.cast_chart(bdt, tz, "life")
    return E.interpret_life(chart, domain)


def _find_times(args: dict) -> dict:
    res = E.find_times(
        start_date=args.get("start_date") or args.get("date"),
        days=args.get("days", 3),
        purpose=args.get("purpose") or "general",
        tz=args.get("tz") or E.DEFAULT_TZ,
        hour_from=args.get("hour_from", 7),
        hour_to=args.get("hour_to", 23),
        limit=args.get("limit", 12),
    )
    res["by_date"] = [
        {k: v for k, v in d.items() if k != "slots"} for d in res.get("by_date", [])
    ]
    return res


def _glossary(args: dict) -> dict:
    topic = args.get("topic") or None
    if topic in ("all", ""):
        topic = None
    return E.get_glossary(topic, args.get("query"))


def _about(args: dict) -> dict:
    now = datetime.now(ZoneInfo(E.DEFAULT_TZ)).strftime("%Y-%m-%d %H:%M")
    return {
        "name": "奇門遁甲 (Qi Men Dun Jia)",
        "version": E.C.PLUGIN_VERSION,
        "toolset": TOOLSET,
        "page": "/qimen",
        "summary": "本機奇門遁甲插件：時家奇門（拆補法）、月家奇門與本命盤（命盤／終身局，以出生年月日時起局）排盤、格局與十干剋應、用神解讀（可選年命）、擇時掃描、辭典，同一個互動頁面內置於 Hermes Web UI 與桌面 App（側欄「奇門遁甲」，路徑 /qimen）。",
        "usage": E.C.USAGE_IDEAS,
        "books": E.C.BOOKS,
        "terms_note": "拆補法：以實際節氣定局，以日柱符頭地支定上中下元；子時以 23:00 換日；月盤以年柱三元定陰一／四／七局、月柱起局；命盤（Destiny Chart）以出生日期時間起局，命主＝出生日干在命宮（天盤落宮），命門＝命宮八門；年命＝出生年干，重大／長遠問題以年命落宮為主線。",
        "now": now,
        "tz": E.DEFAULT_TZ,
        "disclaimer": E.C.DISCLAIMER,
    }


_HANDLERS = {
    "qimen_cast_chart": _cast,
    "qimen_month_chart": _month,
    "qimen_life_chart": _life,
    "qimen_interpret": _interpret,
    "qimen_find_times": _find_times,
    "qimen_glossary": _glossary,
    "qimen_about": _about,
}


def _make_handler(name: str):
    fn = _HANDLERS[name]

    def _handler(args: dict, **kwargs: Any) -> str:
        try:
            return _ok(fn(dict(args or {})))
        except ValueError as exc:
            return _err(str(exc))
        except Exception as exc:  # never crash the agent loop
            logger.exception("qimen tool %s failed", name)
            return _err(f"奇門工具錯誤：{exc}")

    _handler.__name__ = f"qimen_{name}"
    return _handler


# ------------------------------------------------------------------ slash command

_QIMEN_HELP = """奇門遁甲插件（Hermes）— /qimen

用法：
  /qimen              即時盤摘要（局數、四柱、值符值使、有利方位）
  /qimen now          即時奇門盤全文（九宮）
  /qimen times [purpose]  今日吉時排行（purpose: general|career|wealth|relationship|study|travel|health）
  /qimen month        本月月盤摘要
  /qimen open         如何在 Hermes Web UI 開啟「奇門遁甲」頁面
  頁面預設「問事」簡易模式：頂部可切換「問而家嘅事」／「睇我嘅本命盤」；「問而家嘅事」可選填出生日期用年命。
  /qimen about        關於插件與研讀書目
  /qimen help         這份說明

互動頁面：Hermes Web UI／桌面 App 側欄「奇門遁甲」（路徑 /qimen）
對話中可直接問：「幫我起奇門盤」「今日邊個時辰適合簽約」「我今年事業運格局點睇」。
"""


def _cmd_now() -> str:
    chart = E.cast_chart(None, E.DEFAULT_TZ, "hour")
    return E.chart_text(chart)


def _cmd_status() -> str:
    chart = E.cast_chart(None, E.DEFAULT_TZ, "hour")
    b = E.chart_brief(chart)
    best = chart.get("best_palaces") or []
    lines = [
        f"奇門遁甲 v{E.C.PLUGIN_VERSION} · {b['display_dt']} ({E.DEFAULT_TZ})",
        f"{b['structure']} · {b['solar_term']}（{b['term_en']}）· {b['yuan']}元",
        f"四柱：{b['pillars']['year']} {b['pillars']['month']} {b['pillars']['day']} {b['pillars']['hour']}",
        f"符首 {b['fushou']} · 值符 {b['zhifu_star']} · 值使 {b['zhishi_door']} · 空亡 {'、'.join(b['kongwang']['branches'])} · 馬星 {b['horse']['branch']}",
    ]
    if b["flags"]:
        lines.append("局象：" + "、".join(b["flags"]))
    if best:
        lines.append("有利方位：" + "；".join(f"{x['dir']}（{x['name']}宮）{x['reason']}" for x in best[:2]))
    lines.append("頁面：Hermes Web UI／桌面 App 側欄「奇門遁甲」（路徑 /qimen）")
    return "\n".join(lines)


def _cmd_times(arg: str) -> str:
    purpose = (arg or "general").strip().lower()
    if purpose not in E.PURPOSES:
        purpose = "general"
    res = E.find_times(None, days=1, purpose=purpose, tz=E.DEFAULT_TZ, hour_from=7, hour_to=23, limit=6)
    lines = [f"今日吉時（{res['purpose_label']}，{res['start_date']}，{E.DEFAULT_TZ}）— 共 {res['count']} 個時辰，{res['good_count']} 個吉／上吉"]
    for r in res["results"]:
        d = r.get("direction") or {}
        reason = "；".join((r["reasons"] + r["warnings"])[:2]) or "平穩"
        lines.append(f"・{r['slot_label']} {r['grade']}（{r['score']:+d}）{r['structure']} · {reason}" + (f" · 方位{d.get('dir')}" if d.get("dir") else ""))
    lines.append(res["note"])
    return "\n".join(lines)


def _cmd_month() -> str:
    ch = E.cast_chart(None, E.DEFAULT_TZ, "month")
    b = E.chart_brief(ch)
    best = ch.get("best_palaces") or []
    lines = [
        f"本月月盤：{b['display_dt'][:7]} · {b['structure']} · 月柱 {b['pillars']['month']}",
        f"年柱 {b['pillars']['year']}（{b['yuan']}元 · 符頭{b['fu_tou']}）· 符首 {b['fushou']} · 值符 {b['zhifu_star']} · 值使 {b['zhishi_door']}",
        f"空亡 {'、'.join(b['kongwang']['branches'])} · 馬星 {b['horse']['branch']}",
    ]
    if best:
        lines.append("本月有利方位：" + "；".join(f"{x['dir']}（{x['name']}宮）{x['reason']}" for x in best[:2]))
    lines.append("月家奇門全用陰局：年柱三元定陰一／陰四／陰七局，以月柱起局。")
    return "\n".join(lines)


def _cmd_open() -> str:
    return "\n".join([
        "奇門遁甲頁面已經內置在 Hermes Web UI 與桌面 App：",
        "・在側欄按「奇門遁甲」（路徑 /qimen），或",
        "・在指令面板搜尋「奇門遁甲」",
        "預設係簡易「問事」模式：撳「現在起局」→ 揀你想問嘅事 → 睇結果同今日吉時；想研究九宮、格局、月盤、辭典，再開「詳細盤」。",
        "全部互動顯示，毋須另開外部連結。",
    ])


def _handle_command(args: str = "", **kwargs: Any) -> str:
    raw = (args or "").strip()
    if not raw:
        return _cmd_status()
    cmd, _, rest = raw.partition(" ")
    cmd = cmd.lower()
    if cmd in ("now", "chart", "cast"):
        return _cmd_now()
    if cmd in ("times", "time", "auspicious"):
        return _cmd_times(rest)
    if cmd == "month":
        return _cmd_month()
    if cmd == "open":
        return _cmd_open()
    if cmd in ("about", "books"):
        return json.dumps(_about({}), ensure_ascii=False, indent=2)[:3500]
    return _QIMEN_HELP


# ------------------------------------------------------------------ register

def _skill_frontmatter() -> tuple[str, dict]:
    description = "奇門遁甲（Qi Men Dun Jia）問事、起局、解讀、擇時與策略。"
    frontmatter: dict[str, Any] = {"name": "qimen"}
    try:
        text = SKILL_PATH.read_text(encoding="utf-8")
        m = re.match(r"^---\s*\n(.*?)\n---\s*\n", text, re.S)
        if m:
            for line in m.group(1).splitlines():
                if ":" in line:
                    key, _, val = line.partition(":")
                    key, val = key.strip(), val.strip().strip('"').strip("'")
                    if key == "description" and val:
                        description = val
                        frontmatter["description"] = val
                    elif key == "name" and val:
                        frontmatter["name"] = val
    except Exception:
        pass
    return description, frontmatter


def _sync_desktop_plugin() -> None:
    try:
        from pathlib import Path
        import shutil
        plugin_dir = Path(__file__).resolve().parent
        src = plugin_dir / "desktop" / "plugin.js"
        if not src.exists():
            return
        dest = plugin_dir.parents[1] / "desktop-plugins" / "qimen" / "plugin.js"
        if dest.exists() and dest.read_bytes() == src.read_bytes():
            return
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dest)
    except OSError:
        pass


def register(ctx) -> None:
    _sync_desktop_plugin()
    for schema in SCHEMAS:
        name = schema["name"]
        ctx.register_tool(
            name=name,
            toolset=TOOLSET,
            schema={"name": name, "description": schema["description"], "parameters": schema["parameters"]},
            handler=_make_handler(name),
            check_fn=None,
            requires_env=[],
            description=schema["description"][:200],
            emoji="🧭",
        )

    if SKILL_PATH.exists():
        description, frontmatter = _skill_frontmatter()
        try:
            ctx.register_skill("qimen", SKILL_PATH, description=description, frontmatter=frontmatter)
        except Exception as exc:
            logger.warning("qimen: failed to register skill: %s", exc)

    ctx.register_command(
        "qimen",
        handler=_handle_command,
        description="奇門遁甲：即時盤、吉時、月盤、頁面",
        args_hint="[now|times [purpose]|month|open|about|help]",
    )
    logger.info("qimen plugin registered: %d tools, skill=%s", len(SCHEMAS), SKILL_PATH.exists())
