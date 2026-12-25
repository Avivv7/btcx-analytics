#!/usr/bin/env python3
"""Collect all analyses and write docs/data.js for the dashboard (docs/index.html).

Usage: python3 publish.py [--db btcx_utxo.db] [--no-nodes] [--no-geo]
                          [--window 10080] [--signer-blocks 5040] [--rich 100]

  --db             UTXO database from utxo_to_sqlite.py (enables rich list + "unmoved %")
  --no-nodes       skip the node scan
  --no-geo         scan nodes but do not look up locations (no map)
  --window         blocks per history row (default 10080 = ~2 weeks)
  --signer-blocks  window for the current signer ranking (default 5040 = ~7 days)
  --rich           rich list length (default 100)

The output contains no IP addresses: nodes are aggregated by city, country and version.
Open docs/index.html locally to preview, then commit docs/ and enable GitHub Pages
(Settings -> Pages -> Deploy from a branch -> main, /docs).
"""
import argparse
import json
import os
import sqlite3
import sys
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone

import btcx_rpc
from history import REF_BT, nakamoto
from richlist import describe

HERE = os.path.dirname(os.path.abspath(__file__))


def build_history(hdrs, step, db_unspent, snap):
    rows = []
    for i in range(0, len(hdrs), step):
        chunk = hdrs[i:i + step]
        n = len(chunk)
        signers = Counter(hd.get("signer_address", "?") for hd in chunk)
        top = signers.most_common(2) + [("", 0)] * 2
        days = max((chunk[-1]["time"] - chunk[0]["time"]) / 86400, 1e-9)
        bts = sorted(hd["base_target"] for hd in chunk)
        minted = sum(1 for hd in chunk if hd["height"] <= snap) * 10e8
        rows.append({
            "date": datetime.fromtimestamp(chunk[0]["time"], timezone.utc).strftime("%Y-%m-%d"),
            "from": chunk[0]["height"], "to": chunk[-1]["height"],
            "signers": len(signers),
            "top1": round(100 * top[0][1] / n, 1),
            "top2": round(100 * (top[0][1] + top[1][1]) / n, 1),
            "nakamoto": nakamoto(signers, n),
            "capacity_tib": round(REF_BT / bts[n // 2]),
            "tx_per_day": round(sum(hd["nTx"] - 1 for hd in chunk) / days),
            "unmoved": round(100 * sum(db_unspent[hd["height"]] for hd in chunk) / minted, 1)
                       if minted else None,
        })
    return rows


def build_signers(hdrs, n):
    recent = hdrs[-n:]
    signers, plots = Counter(), defaultdict(set)
    for hd in recent:
        s = hd.get("signer_address", "?")
        signers[s] += 1
        plots[s].add(hd.get("pocx_proof", {}).get("account_id"))
    top, cum = [], 0
    for s, c in signers.most_common(20):
        cum += c
        top.append({"signer": s, "blocks": c, "share": round(100 * c / n, 2),
                    "cum": round(100 * cum / n, 2), "plots": len(plots[s])})
    return {"from": recent[0]["height"], "to": recent[-1]["height"], "blocks": n,
            "distinct": len(signers), "nakamoto": nakamoto(signers, n), "top": top}


def build_rich(con, limit):
    total, = con.execute("SELECT SUM(value) FROM utxos").fetchone()
    holders, = con.execute(
        "SELECT COUNT(DISTINCT scriptpubkey) FROM utxos WHERE value > 0").fetchone()
    height, = con.execute("SELECT MAX(height) FROM utxos").fetchone()
    balances = [v for (v,) in con.execute(
        "SELECT SUM(value) v FROM utxos GROUP BY scriptpubkey ORDER BY v DESC")]
    cum, n50 = 0, None
    for i, v in enumerate(balances, 1):
        cum += v
        if n50 is None and cum * 2 > total:
            n50 = i
            break
    rows = con.execute(
        "SELECT scriptpubkey, SUM(value) v, SUM(CASE WHEN coinbase=1 THEN value ELSE 0 END), "
        "MIN(height), MAX(height) FROM utxos GROUP BY scriptpubkey ORDER BY v DESC LIMIT ?",
        (limit,)).fetchall()
    top, cum = [], 0
    for rank, (spk, v, cb, h0, h1) in enumerate(rows, 1):
        cum += v
        top.append({"rank": rank, "address": describe(spk), "btcx": round(v / 1e8, 2),
                    "share": round(100 * v / total, 3), "cum": round(100 * cum / total, 2),
                    "mined": round(100 * cb / v), "first": h0, "last": h1})
    share = lambda k: round(100 * sum(balances[:k]) / total, 2)
    return {"height": height, "total_btcx": round(total / 1e8, 2), "holders": holders,
            "top1": share(1), "top10": share(10), "top100": share(100),
            "n_for_50": n50, "top": top}


def build_nodes(geo_enabled):
    import nodes as nodemod
    known = btcx_rpc.call("getnodeaddresses", 0)
    clearnet = [e for e in known if e["network"] in ("ipv4", "ipv6")]
    hidden = sum(1 for e in known if e["network"] not in ("ipv4", "ipv6"))
    results = []
    with ThreadPoolExecutor(64) as pool:
        for i, r in enumerate(pool.map(nodemod.probe, clearnet), 1):
            results.append(r)
            print(f"\rChecking nodes ... {i}/{len(clearnet)}", end="", file=sys.stderr)
    print(file=sys.stderr)
    found = [r for r in results if r["status"] == "btcx_node"]
    geo = nodemod.geolocate([r["address"] for r in found]) if geo_enabled and found else {}
    points, meta, countries = Counter(), {}, Counter()
    for r in found:
        g = geo.get(r["address"])
        if not g:
            countries["Unknown"] += 1
            continue
        key = (round(g["lat"], 1), round(g["lon"], 1))
        points[key] += 1
        meta[key] = (g.get("city") or "?", g.get("country") or "?")
        countries[g.get("country") or "?"] += 1
    versions = Counter(r.get("user_agent", "?").strip("/") for r in found)
    return {"reachable": len(found), "known": len(clearnet), "hidden": hidden,
            "points": [{"lat": k[0], "lon": k[1], "n": n, "city": meta[k][0], "country": meta[k][1]}
                       for k, n in points.items()],
            "countries": countries.most_common(), "versions": versions.most_common()}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--db")
    ap.add_argument("--no-nodes", action="store_true")
    ap.add_argument("--no-geo", action="store_true")
    ap.add_argument("--window", type=int, default=10080)
    ap.add_argument("--signer-blocks", type=int, default=5040)
    ap.add_argument("--rich", type=int, default=100)
    a = ap.parse_args()

    tip = btcx_rpc.call("getblockcount")
    hdrs = btcx_rpc.headers(1, tip)

    unspent, snap, rich = Counter(), 0, None
    if a.db:
        con = sqlite3.connect(a.db)
        for h, v in con.execute("SELECT height, SUM(value) FROM utxos WHERE coinbase=1 GROUP BY height"):
            unspent[h] = v
        snap = con.execute("SELECT MAX(height) FROM utxos").fetchone()[0] or 0
        print("Building rich list ...", file=sys.stderr)
        rich = build_rich(con, a.rich)

    data = {
        "generated": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC"),
        "tip": tip,
        "tip_time": datetime.fromtimestamp(hdrs[-1]["time"], timezone.utc).strftime("%Y-%m-%d %H:%M UTC"),
        "issued_btcx": tip * 10,
        "history": build_history(hdrs, a.window, unspent, snap),
        "signers": build_signers(hdrs, min(a.signer_blocks, len(hdrs))),
        "rich": rich,
        "nodes": None if a.no_nodes else build_nodes(not a.no_geo),
    }
    os.makedirs(os.path.join(HERE, "docs"), exist_ok=True)
    out = os.path.join(HERE, "docs", "data.js")
    with open(out, "w") as f:
        f.write("window.BTCX_DATA = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n")
    print(f"Written: {out}\nPreview: open {os.path.join(HERE, 'docs', 'index.html')}")


if __name__ == "__main__":
    main()
