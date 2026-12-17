# -*- coding: utf-8 -*-
"""Backend API for the 奇門遁甲 Hermes dashboard page (mounted at /api/plugins/qimen).

Endpoints
  GET /meta        plugin version, categories, purposes, timezones, usage, books
  GET /chart       ?dt=&tz=&mode=hour|month       full chart JSON
  GET /interpret   ?dt=&tz=&mode=&category=       rule-based useful-god reading
  GET /auspicious  ?date=&days=&purpose=&tz=&hour_from=&hour_to=&limit=
  GET /glossary    ?topic=&q=                     dictionary data
  GET /month       ?dt=&tz=                       month chart + note

Everything is computed locally in-process by engine.py (vendored lunar_python).
"""
from __future__ import annotations

import sys
from pathlib import Path
from typing import Any

from fastapi import APIRouter, HTTPException, Query

PLUGIN_DIR = Path(__file__).resolve().parent.parent
if str(PLUGIN_DIR) not in sys.path:
    sys.path.insert(0, str(PLUGIN_DIR))

import engine as E  # noqa: E402

router = APIRouter()


def _wrap(fn, *args, **kwargs) -> Any:
    try:
        return fn(*args, **kwargs)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except HTTPException:
        raise
    except Exception as exc:  # pragma: no cover
        raise HTTPException(status_code=500, detail=f"奇門引擎錯誤：{exc}")


@router.get("/meta")
def meta() -> dict:
    from datetime import datetime
    from zoneinfo import ZoneInfo

    now = datetime.now(ZoneInfo(E.DEFAULT_TZ)).strftime("%Y-%m-%dT%H:%M")
    return {
        "name": "奇門遁甲",
        "en": "Qi Men Dun Jia",
        "version": E.C.PLUGIN_VERSION,
        "now": now,
        "default_tz": E.DEFAULT_TZ,
        "tz_choices": E.TZ_CHOICES,
        "categories": [
            {"id": k, "label": v["label"], "en": v["en"], "intro": v["intro"]}
            for k, v in E.CATEGORIES.items()
        ],
        "purposes": [{"id": k, "label": v["label"], "en": v["en"]} for k, v in E.PURPOSES.items()],
        "life_domains": [
            {"id": k, "label": v["label"], "en": v["en"], "intro": v["intro"]}
            for k, v in E.LIFE_DOMAINS.items()
        ],
        "usage": E.C.USAGE_IDEAS,
        "books": E.C.BOOKS,
        "terms": E.C.TERMS,
        "disclaimer": E.C.DISCLAIMER,
        "page": "/qimen",
    }


@router.get("/chart")
def chart(
    dt: str | None = Query(default=None),
    tz: str = Query(default=E.DEFAULT_TZ),
    mode: str = Query(default="hour"),
) -> dict:
    return _wrap(E.cast_chart, dt, tz, mode)


@router.get("/month")
def month(
    dt: str | None = Query(default=None),
    tz: str = Query(default=E.DEFAULT_TZ),
) -> dict:
    return _wrap(E.month_summary, dt, tz)


@router.get("/interpret")
def interpret(
    dt: str | None = Query(default=None),
    tz: str = Query(default=E.DEFAULT_TZ),
    mode: str = Query(default="hour"),
    category: str = Query(default="general"),
    year_ming: str | None = Query(default=None),
    birth_date: str | None = Query(default=None),
) -> dict:
    def _run() -> dict:
        ch = E.cast_chart(dt, tz, mode)
        ym = None
        if year_ming:
            ym = year_ming.strip()[:1]
        elif birth_date:
            ym = E.year_stem_for_date(birth_date, tz)["stem"]
        out = E.interpret_chart(ch, category, year_ming=ym)
        out["palaces_brief"] = [
            {"num": p["num"], "name": p["name"], "dir": p["dir"]}
            for p in ch["palaces"]
        ]
        if birth_date:
            out["birth_date"] = birth_date
            out["birth_year_pillar"] = E.year_stem_for_date(birth_date, tz)["year_pillar"]
        return out
    return _wrap(_run)


@router.get("/interpret_life")
def interpret_life(
    birth_dt: str = Query(..., description="出生日期時間 YYYY-MM-DDTHH:MM"),
    tz: str = Query(default=E.DEFAULT_TZ),
    domain: str = Query(default="personality"),
) -> dict:
    """Destiny chart (命盤 / 終身局): birth date & time chart + Joey Yap Qi Men Destiny reading."""
    def _run() -> dict:
        ch = E.cast_chart(birth_dt, tz, "life")
        return E.interpret_life(ch, domain)
    return _wrap(_run)


@router.get("/auspicious")
def auspicious(
    date: str | None = Query(default=None),
    days: int = Query(default=3),
    purpose: str = Query(default="general"),
    tz: str = Query(default=E.DEFAULT_TZ),
    hour_from: int = Query(default=7),
    hour_to: int = Query(default=23),
    limit: int = Query(default=12),
) -> dict:
    return _wrap(E.find_times, date, days, purpose, tz, hour_from, hour_to, limit)


@router.get("/glossary")
def glossary(
    topic: str | None = Query(default=None),
    q: str | None = Query(default=None),
) -> dict:
    topic = topic if topic and topic != "all" else None
    data = _wrap(E.get_glossary, topic, q)
    # compact combos when viewing everything
    if topic is None and "combos" in data["topics"]:
        items = data["topics"]["combos"]["items"]
        data["topics"]["combos"]["items"] = {
            k: {"zh": v["zh"], "en": v["en"], "level": v["level"]} for k, v in items.items()
        }
        data["topics"]["combos"]["note"] = "topic=combos 回傳全部解說"
    return data
