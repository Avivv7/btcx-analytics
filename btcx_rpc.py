"""Minimal JSON-RPC client for a local Bitcoin-PoCX (BTCX) node.

Configuration via environment variables (all optional):
  BTCX_DATADIR    node data directory (default depends on OS, see below)
  BTCX_RPC_URL    default http://127.0.0.1:8332/
  BTCX_RPC_USER   RPC user name   (if not set, the .cookie file is used)
  BTCX_RPC_PASS   RPC password
"""
import base64
import json
import os
import sys
import urllib.request


def default_datadir():
    if sys.platform == "darwin":
        return os.path.expanduser("~/Library/Application Support/Bitcoin-PoCX")
    if os.name == "nt":
        return os.path.join(os.environ.get("APPDATA", ""), "Bitcoin-PoCX")
    return os.path.expanduser("~/.bitcoin-pocx")


DATADIR = os.environ.get("BTCX_DATADIR", default_datadir())
URL = os.environ.get("BTCX_RPC_URL", "http://127.0.0.1:8332/")


def _auth():
    user, pw = os.environ.get("BTCX_RPC_USER"), os.environ.get("BTCX_RPC_PASS")
    if user and pw:
        token = f"{user}:{pw}"
    else:
        cookie = os.path.join(DATADIR, ".cookie")
        try:
            token = open(cookie).read().strip()
        except OSError:
            sys.exit(f"No RPC credentials: {cookie} not found. Set BTCX_DATADIR, "
                     f"or BTCX_RPC_USER and BTCX_RPC_PASS.")
    return "Basic " + base64.b64encode(token.encode()).decode()


def _post(body):
    req = urllib.request.Request(URL, json.dumps(body).encode(),
                                 {"Authorization": _auth(), "Content-Type": "application/json"})
    return json.load(urllib.request.urlopen(req))


def call(method, *params):
    res = _post({"jsonrpc": "1.0", "id": 0, "method": method, "params": list(params)})
    if res.get("error"):
        raise RuntimeError(res["error"])
    return res["result"]


def batch(calls):
    """calls: list of (method, [params]). Returns results in the same order."""
    body = [{"jsonrpc": "1.0", "id": i, "method": m, "params": p} for i, (m, p) in enumerate(calls)]
    res = sorted(_post(body), key=lambda r: r["id"])
    for r in res:
        if r.get("error"):
            raise RuntimeError(r["error"])
    return [r["result"] for r in res]


def headers(start, end, chunk=500, progress=True):
    """Block headers for heights start..end (inclusive)."""
    out = []
    for s in range(start, end + 1, chunk):
        hs = list(range(s, min(s + chunk, end + 1)))
        hashes = batch([("getblockhash", [h]) for h in hs])
        out += batch([("getblockheader", [x]) for x in hashes])
        if progress:
            print(f"\rReading blocks ... {hs[-1]}/{end}", end="", file=sys.stderr)
    if progress:
        print(file=sys.stderr)
    return out
