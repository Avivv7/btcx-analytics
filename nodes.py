#!/usr/bin/env python3
"""Map of publicly reachable BTCX nodes.

Usage: python3 nodes.py [--no-geo]

Takes all node addresses your own node knows (getnodeaddresses), checks each one with a
real BTCX version handshake and writes btcx_nodes.html (map) and btcx_nodes.json (raw data,
contains IP addresses - do not publish it).

Geolocation uses the free ip-api.com batch API (plain HTTP): the IPs of the nodes found are
sent there. Use --no-geo to skip it.
Only nodes that accept incoming connections are visible; nodes behind NAT are not.
"""
import hashlib, json, os, random, socket, struct, sys, time, urllib.request
from collections import Counter
from concurrent.futures import ThreadPoolExecutor

import btcx_rpc

MAGIC = bytes.fromhex("a73c915e")  # BTCX mainnet message start
OUT = "btcx_nodes"


def msg(cmd, payload):
    chk = hashlib.sha256(hashlib.sha256(payload).digest()).digest()[:4]
    return MAGIC + cmd.encode().ljust(12, b"\0") + struct.pack("<I", len(payload)) + chk + payload


def version_payload():
    addr = struct.pack("<Q", 0) + b"\0" * 10 + b"\xff\xff" + b"\0" * 4 + struct.pack(">H", 0)
    return (struct.pack("<iQq", 70016, 0, int(time.time())) + addr + addr +
            struct.pack("<Q", random.getrandbits(64)) + b"\x00" + struct.pack("<i", 0) + b"\x00")


def recv_exact(s, n):
    buf = b""
    while len(buf) < n:
        chunk = s.recv(n - len(buf))
        if not chunk:
            raise ConnectionError
        buf += chunk
    return buf


def varint(b, i):
    n = b[i]
    if n < 0xfd:
        return n, i + 1
    size = {0xfd: 2, 0xfe: 4, 0xff: 8}[n]
    return int.from_bytes(b[i + 1:i + 1 + size], "little"), i + 1 + size


def probe(entry):
    host, port = entry["address"], entry["port"]
    res = {"address": host, "port": port, "net": entry["network"], "status": "offline"}
    try:
        with socket.create_connection((host, port), timeout=6) as s:
            res["status"] = "port_open"
            s.settimeout(8)
            s.sendall(msg("version", version_payload()))
            for _ in range(5):
                hdr = recv_exact(s, 24)
                if hdr[:4] != MAGIC:
                    res["status"] = "other_network"
                    return res
                cmd = hdr[4:16].rstrip(b"\0").decode()
                payload = recv_exact(s, struct.unpack("<I", hdr[16:20])[0])
                if cmd == "version":
                    ua_len, i = varint(payload, 80)
                    res["user_agent"] = payload[i:i + ua_len].decode(errors="replace")
                    res["height"] = struct.unpack("<i", payload[i + ua_len:i + ua_len + 4])[0]
                    res["status"] = "btcx_node"
                    return res
    except Exception:
        pass
    return res


def geolocate(ips):
    geo = {}
    for k in range(0, len(ips), 100):
        batch = [{"query": ip, "fields": "status,country,countryCode,city,lat,lon,query"}
                 for ip in ips[k:k + 100]]
        req = urllib.request.Request("http://ip-api.com/batch", json.dumps(batch).encode(),
                                     {"Content-Type": "application/json"})
        for r in json.load(urllib.request.urlopen(req, timeout=30)):
            if r.get("status") == "success":
                geo[r["query"]] = r
        if k + 100 < len(ips):
            time.sleep(4.5)  # free tier: 15 requests per minute
    return geo


HTML = """<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<title>BTCX Nodes</title>
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css">
<script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"></script>
<style>body{margin:0;font:14px system-ui,sans-serif}#map{height:70vh}
#info{padding:12px 16px}table{border-collapse:collapse}td,th{padding:3px 10px;text-align:left}
th{border-bottom:1px solid #999}</style></head><body><div id="map"></div><div id="info"></div>
<script>
const D = __DATA__;
const map = L.map('map').setView([30, 10], 2);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  {attribution: '&copy; OpenStreetMap'}).addTo(map);
for (const p of D.points) {
  L.circleMarker([p.lat, p.lon], {radius: 5 + 3 * Math.sqrt(p.n), color: '#e07b00',
    fillOpacity: 0.6}).addTo(map).bindPopup(`${p.city}, ${p.country}: ${p.n} node(s)`);
}
const rows = (o) => Object.entries(o).map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('');
document.getElementById('info').innerHTML =
  `<h2>BTCX Nodes (${D.when})</h2><p>${D.summary}</p>` +
  `<table style="display:inline-table;margin-right:40px"><tr><th>Country</th><th>Nodes</th></tr>${rows(D.countries)}</table>` +
  `<table style="display:inline-table"><tr><th>Version</th><th>Nodes</th></tr>${rows(D.versions)}</table>`;
</script></body></html>"""


def main():
    known = btcx_rpc.call("getnodeaddresses", 0)
    peers = btcx_rpc.call("getpeerinfo")
    clearnet = [e for e in known if e["network"] in ("ipv4", "ipv6")]
    hidden = Counter(e["network"] for e in known if e["network"] not in ("ipv4", "ipv6"))
    print(f"Known addresses: {len(known)} ({len(clearnet)} IPv4/IPv6), "
          f"currently connected: {len(peers)}", file=sys.stderr)

    done = 0
    results = []
    with ThreadPoolExecutor(64) as pool:
        for r in pool.map(probe, clearnet):
            results.append(r)
            done += 1
            print(f"\rChecking nodes ... {done}/{len(clearnet)}", end="", file=sys.stderr)
    print(file=sys.stderr)

    nodes = [r for r in results if r["status"] == "btcx_node"]
    status = Counter(r["status"] for r in results)
    geo = {}
    if "--no-geo" not in sys.argv:
        print("Looking up locations ...", file=sys.stderr)
        geo = geolocate([r["address"] for r in nodes])

    points, countries = Counter(), Counter()
    meta = {}
    for r in nodes:
        g = geo.get(r["address"])
        if not g:
            countries["unknown"] += 1
            continue
        key = (round(g["lat"], 1), round(g["lon"], 1))
        points[key] += 1
        meta[key] = (g.get("city") or "?", g.get("country") or "?")
        countries[g.get("country") or "?"] += 1
        r.update(country=g.get("country"), city=g.get("city"))
    versions = Counter(r.get("user_agent", "?") for r in nodes)

    summary = (f"{len(nodes)} reachable BTCX nodes out of {len(clearnet)} known IPv4/IPv6 addresses. "
               f"Unreachable or stale: {status['offline'] + status['port_open']}. "
               f"Tor/I2P/CJDNS addresses (not checked, no location): "
               f"{sum(hidden.values())} {dict(hidden) if hidden else ''}. "
               f"Nodes behind NAT/firewalls are not visible.")
    data = {
        "when": time.strftime("%Y-%m-%d %H:%M"),
        "summary": summary,
        "points": [{"lat": k[0], "lon": k[1], "n": n, "city": meta[k][0], "country": meta[k][1]}
                   for k, n in points.items()],
        "countries": dict(countries.most_common()),
        "versions": dict(versions.most_common()),
    }
    with open(OUT + ".html", "w") as f:
        f.write(HTML.replace("__DATA__", json.dumps(data, ensure_ascii=False)))
    with open(OUT + ".json", "w") as f:
        json.dump(nodes, f, indent=1, ensure_ascii=False)

    print("\n" + summary)
    print("\nBy country:")
    for c, n in countries.most_common(15):
        print(f"  {n:>4}  {c}")
    print("\nBy version:")
    for v, n in versions.most_common(10):
        print(f"  {n:>4}  {v}")
    print(f"\nMap: {OUT}.html   Raw data (contains IPs): {OUT}.json")


if __name__ == "__main__":
    main()
