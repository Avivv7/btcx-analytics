#!/usr/bin/env python3
"""Write a UTXO snapshot of the current chain tip via RPC (no bitcoin-cli needed).

Usage: python3 dump_utxo.py [OUTPUT_PATH]      (default: ./utxo.dat)

Then convert it to SQLite with utxo_to_sqlite.py from the Bitcoin-PoCX source tree:
  curl -sSLO https://raw.githubusercontent.com/PoC-Consortium/bitcoin/pocx-31.x/contrib/utxo-tools/utxo_to_sqlite.py
  python3 utxo_to_sqlite.py utxo.dat btcx_utxo.db
"""
import os
import sys

import btcx_rpc

path = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else "utxo.dat")
if os.path.exists(path):
    sys.exit(f"{path} already exists - remove it or choose another path.")
print("Writing snapshot, this can take a moment ...", file=sys.stderr)
res = btcx_rpc.call("dumptxoutset", path, "latest")
print(f"{res['coins_written']} coins at height {res['base_height']} -> {res['path']}")
