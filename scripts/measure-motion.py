#!/usr/bin/env python3
"""Замер motion-метрик на собранном hub/out (после next build hub+blog и merge-blog.mjs).

Usage: python scripts/measure-motion.py --out <file.json> [--runs 5] [--port 4173] [--only <substr>]
Метрики на страницу x тема x вьюпорт x режим движения: lcp_ms, cls, inp_ms,
anim_max, reduce_transform (только в режиме reduce), плюс общий js_gzip_bytes.
"""
import argparse, gzip, json, statistics, subprocess, sys, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "hub" / "out"
PAGES = ["/", "/en/", "/about/", "/intent/", "/blog/assembly-point/"]
THEMES = ["light", "dark"]
VIEWPORTS = {"desktop": (1280, 800, 1), "mobile": (390, 844, 4)}  # w, h, cpu throttle
MODES = ["motion", "reduce"]

INIT = """
window.__m = {lcp: 0, cls: 0, inp: 0};
new PerformanceObserver(l => { for (const e of l.getEntries()) window.__m.lcp = e.startTime; })
  .observe({type: 'largest-contentful-paint', buffered: true});
new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__m.cls += e.value; })
  .observe({type: 'layout-shift', buffered: true});
new PerformanceObserver(l => { for (const e of l.getEntries()) if (e.interactionId) window.__m.inp = Math.max(window.__m.inp, e.duration); })
  .observe({type: 'event', durationThreshold: 16, buffered: true});
"""

COUNT_TRANSFORM = """() => document.getAnimations().filter(a => {
  try { return a.effect.getKeyframes().some(k => Object.keys(k).some(p => /transform|translate|scale|rotate/.test(p))); }
  catch (e) { return false; }
}).length"""


ACTIVE = """() => document.getAnimations().filter(a => {
  const p = a.effect.getComputedTiming().progress;
  return p !== null && p > 0 && p < 1;
}).length"""  # анимации, реально идущие в кадре (не заполненные scroll-driven вне диапазона)


def js_gzip_bytes():
    total = 0
    for p in OUT_DIR.rglob("*.js"):
        if "_next" in p.parts:
            total += len(gzip.compress(p.read_bytes(), 6))
    return total


def run_once(browser, base, path, theme, vp, mode):
    w, h, cpu = VIEWPORTS[vp]
    ctx = browser.new_context(viewport={"width": w, "height": h},
                              reduced_motion="reduce" if mode == "reduce" else "no-preference",
                              color_scheme=theme)
    ctx.add_init_script(f"try{{localStorage.setItem('theme','{theme}')}}catch(e){{}}" + INIT)
    page = ctx.new_page()
    if cpu > 1:
        cdp = ctx.new_cdp_session(page)
        cdp.send("Emulation.setCPUThrottlingRate", {"rate": cpu})
    page.goto(base + path, wait_until="load")
    page.wait_for_timeout(1500)
    anim_max = 0
    height = page.evaluate("document.documentElement.scrollHeight")
    y = 0
    while y < height:
        page.evaluate(f"window.scrollTo(0, {y})")
        page.wait_for_timeout(120)
        anim_max = max(anim_max, page.evaluate(ACTIVE))
        y += h // 2
    page.evaluate("window.scrollTo(0, 0)")
    reduce_transform = page.evaluate(COUNT_TRANSFORM) if mode == "reduce" else None
    # INP: клик по первой кнопке меню «О нас»/«About», иначе по первой кнопке
    btn = page.locator("button[aria-haspopup], header button").first
    if btn.count():
        btn.click()
        page.wait_for_timeout(400)
    m = page.evaluate("window.__m")
    ctx.close()
    return {"lcp_ms": m["lcp"], "cls": m["cls"], "inp_ms": m["inp"],
            "anim_max": anim_max, "reduce_transform": reduce_transform}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--runs", type=int, default=5)
    ap.add_argument("--port", type=int, default=4173)
    ap.add_argument("--only", default="")
    a = ap.parse_args()
    if not OUT_DIR.exists():
        sys.exit(f"нет {OUT_DIR}: сначала build hub+blog и node scripts/merge-blog.mjs")
    from playwright.sync_api import sync_playwright
    srv = subprocess.Popen([sys.executable, "-m", "http.server", str(a.port), "--directory", str(OUT_DIR)],
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1.0)
    base = f"http://127.0.0.1:{a.port}"
    result = {"js_gzip_bytes": js_gzip_bytes(), "runs": a.runs, "cases": {}}
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(channel="msedge")
            for path in PAGES:
                if a.only and path not in a.only.split(","):
                    continue
                for theme in THEMES:
                    for vp in VIEWPORTS:
                        for mode in MODES:
                            rs = [run_once(browser, base, path, theme, vp, mode) for _ in range(a.runs)]
                            agg = {}
                            for k in ("lcp_ms", "cls", "inp_ms"):
                                agg[k] = round(statistics.median(r[k] for r in rs), 4)
                            agg["anim_max"] = max(r["anim_max"] for r in rs)
                            agg["reduce_transform"] = (max(r["reduce_transform"] for r in rs)
                                                       if mode == "reduce" else None)
                            key = f"{path}|{theme}|{vp}|{mode}"
                            result["cases"][key] = agg
                            print(key, agg, flush=True)
            browser.close()
    finally:
        srv.terminate()
        srv.wait(timeout=10)
    Path(a.out).write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    print("written", a.out, "js_gzip_bytes", result["js_gzip_bytes"])


if __name__ == "__main__":
    main()
