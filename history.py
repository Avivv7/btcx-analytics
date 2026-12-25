#!/usr/bin/env python3
"""Network history since genesis, in fixed block windows.

Usage: python3 history.py [WINDOW] [UTXO_DB]

  WINDOW   blocks per row (default 10080 = ~2 weeks)
  UTXO_DB  optional database from utxo_to_sqlite.py; adds the column "unmoved %"

Columns:
  signers   distinct block signers in the window
  top1/top2 share of blocks signed by the largest one / two signers
  nakamoto  signers needed for >50% of blocks
  cap TiB   estimated network capacity (median base target; ~1 TiB = 36650387592)
  tx/day    non-coinbase transactions per day
  unmoved % block rewards of that window that have never been spent (as of snapshot)

Writes btcx_history.csv to the current directory.
"""
import csv
import os
import sqlite3
import sys
from collections import Counter
from datetime import datetime, timezone

import btcx_rpc

REF_BT = 36650387592


def nakamoto(counter, total):
    cum = 0
    for k, (_, c) in enumerate(counter.most_common(), 1):
        cum += c
        if cum * 2 > total:
            return k
    return len(counter)


def main():
    step = int(sys.argv[1]) if len(sys.argv) > 1 else 10080
    db = sys.argv[2] if len(sys.argv) > 2 else None
    tip = btcx_rpc.call("getblockcount")
    hdrs = btcx_rpc.headers(1, tip)

    unspent, snap = Counter(), 0
    if db and os.path.exists(db):
        con = sqlite3.connect(db)
        for h, v in con.execute("SELECT height, SUM(value) FROM utxos WHERE coinbase=1 GROUP BY height"):
            unspent[h] = v
        snap = con.execute("SELECT MAX(height) FROM utxos").fetchone()[0] or 0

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
            "from_date": datetime.fromtimestamp(chunk[0]["time"], timezone.utc).strftime("%Y-%m-%d"),
            "blocks": f"{chunk[0]['height']}-{chunk[-1]['height']}",
            "signers": len(signers),
            "top1_pct": round(100 * top[0][1] / n, 1),
            "top2_pct": round(100 * (top[0][1] + top[1][1]) / n, 1),
            "nakamoto": nakamoto(signers, n),
            "capacity_tib": round(REF_BT / bts[n // 2]),
            "tx_per_day": round(sum(hd["nTx"] - 1 for hd in chunk) / days),
            "unmoved_pct": round(100 * sum(unspent[hd["height"]] for hd in chunk) / minted, 1)
                           if minted else "",
        })

    cols = list(rows[0].keys())
    heads = ["from", "blocks", "signers", "top1%", "top2%", "nakam.", "cap TiB", "tx/day", "unmoved%"]
    widths = [10, 15, 7, 6, 6, 6, 9, 7, 8]
    print("  ".join(h.rjust(w) for h, w in zip(heads, widths)))
    for r in rows:
        print("  ".join(str(r[c]).rjust(w) for c, w in zip(cols, widths)))
    with open("btcx_history.csv", "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=cols)
        w.writeheader()
        w.writerows(rows)
    print("\nSaved: btcx_history.csv")


if __name__ == "__main__":
    main()
