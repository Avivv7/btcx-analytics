#!/usr/bin/env python3
"""Rich list from a UTXO database created with utxo_to_sqlite.py.

Usage: python3 richlist.py btcx_utxo.db [N] [--mining]

  N         number of entries (default 50)
  --mining  add columns: share of balance from block rewards, first/last height
"""
import sqlite3
import sys

HRP = "pocx"  # mainnet
CHARSET = "qpzry9x8gf2tvdw0s3jn54khce6mua7l"


def _polymod(values):
    gen = [0x3B6A57B2, 0x26508E6D, 0x1EA119FA, 0x3D4233DD, 0x2A1462B3]
    chk = 1
    for v in values:
        b = chk >> 25
        chk = (chk & 0x1FFFFFF) << 5 ^ v
        for i in range(5):
            chk ^= gen[i] if ((b >> i) & 1) else 0
    return chk


def _convertbits(data, frombits, tobits):
    acc, bits, ret, maxv = 0, 0, [], (1 << tobits) - 1
    for value in data:
        acc = (acc << frombits) | value
        bits += frombits
        while bits >= tobits:
            bits -= tobits
            ret.append((acc >> bits) & maxv)
    if bits:
        ret.append((acc << (tobits - bits)) & maxv)
    return ret


def segwit_address(version, program):
    const = 1 if version == 0 else 0x2BC830A3  # bech32 / bech32m
    data = [version] + _convertbits(program, 8, 5)
    hrp_exp = [ord(c) >> 5 for c in HRP] + [0] + [ord(c) & 31 for c in HRP]
    pm = _polymod(hrp_exp + data + [0] * 6) ^ const
    checksum = [(pm >> 5 * (5 - i)) & 31 for i in range(6)]
    return HRP + "1" + "".join(CHARSET[d] for d in data + checksum)


def describe(spk_hex):
    spk = bytes.fromhex(spk_hex)
    if len(spk) >= 4 and spk[1] == len(spk) - 2 and (spk[0] == 0 or 0x51 <= spk[0] <= 0x60):
        return segwit_address(0 if spk[0] == 0 else spk[0] - 0x50, spk[2:])
    return "script:" + spk_hex


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    mining = "--mining" in sys.argv
    if not args:
        sys.exit(__doc__)
    db, limit = args[0], int(args[1]) if len(args) > 1 else 50
    con = sqlite3.connect(db)
    total, = con.execute("SELECT SUM(value) FROM utxos").fetchone()
    holders, = con.execute(
        "SELECT COUNT(DISTINCT scriptpubkey) FROM utxos WHERE value > 0").fetchone()
    height, = con.execute("SELECT MAX(height) FROM utxos").fetchone()
    rows = con.execute(
        "SELECT scriptpubkey, SUM(value) v, "
        "SUM(CASE WHEN coinbase=1 THEN value ELSE 0 END), MIN(height), MAX(height) "
        "FROM utxos GROUP BY scriptpubkey ORDER BY v DESC LIMIT ?", (limit,)).fetchall()

    print(f"Total: {total / 1e8:,.2f} BTCX on {holders:,} addresses (snapshot height {height})\n")
    head = f"{'Rank':>4}  {'BTCX':>14}  {'Share':>7}  {'Cumul.':>7}"
    if mining:
        head += f"  {'Mined':>6}  {'From':>7}  {'To':>7}"
    print(head + "  Address")
    cum = 0
    for rank, (spk, value, cb, h0, h1) in enumerate(rows, 1):
        cum += value
        line = f"{rank:>4}  {value / 1e8:>14,.2f}  {100 * value / total:>6.2f}%  {100 * cum / total:>6.2f}%"
        if mining:
            line += f"  {100 * cb / value:>5.0f}%  {h0:>7}  {h1:>7}"
        print(line + "  " + describe(spk))


if __name__ == "__main__":
    main()
