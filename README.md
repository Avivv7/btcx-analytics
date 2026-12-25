# btcx-analytics

Small, dependency-free Python scripts to analyse the **Bitcoin-PoCX (BTCX)** network with your
**own node**: rich list, block-signer concentration, network history since genesis and a map of
reachable nodes.

All numbers come straight from your node's RPC interface and its UTXO set, so anyone can
reproduce and check them. Nothing here needs a third-party API, except the optional
geolocation in `nodes.py`.

> Community tool, not affiliated with the PoC Consortium. Read-only: the scripts never send
> transactions or touch your wallet.

## Requirements

- A fully synced Bitcoin-PoCX node (`bitcoind`, Phoenix's managed node works too) with RPC enabled
- Python 3.8+ (standard library only), `sqlite3` is part of Python

## Configuration

The scripts read the RPC cookie from the node's data directory. Defaults:

| OS | Data directory |
|---|---|
| macOS | `~/Library/Application Support/Bitcoin-PoCX` |
| Linux | `~/.bitcoin-pocx` |
| Windows | `%APPDATA%\Bitcoin-PoCX` |

Override with environment variables if needed:

```bash
export BTCX_DATADIR="/path/to/datadir"        # where .cookie lives
export BTCX_RPC_URL="http://127.0.0.1:8332/"  # default
export BTCX_RPC_USER=... BTCX_RPC_PASS=...    # instead of the cookie
```

## Scripts

### 1. Rich list (`dump_utxo.py` + `richlist.py`)

```bash
python3 dump_utxo.py utxo.dat
curl -sSLO https://raw.githubusercontent.com/PoC-Consortium/bitcoin/pocx-31.x/contrib/utxo-tools/utxo_to_sqlite.py
python3 utxo_to_sqlite.py utxo.dat btcx_utxo.db
python3 richlist.py btcx_utxo.db 100 --mining
```

`--mining` adds how much of each balance comes from block rewards and the first/last block
height, which separates miners from addresses that received coins.
`utxo_to_sqlite.py` reports an "unknown network (a73c915e)"; that is the BTCX mainnet and expected.

### 2. Block-signer concentration (`signer_stats.py`)

```bash
python3 signer_stats.py 5040     # last ~7 days
```

Shows who signs the blocks (pool forging address or solo miner), their share, how many plot
addresses mined for them, and the Nakamoto coefficient (signers needed for >50 % of blocks).

### 3. History since genesis (`history.py`)

```bash
python3 history.py 10080 btcx_utxo.db    # 2-week windows; the DB is optional
```

Per window: distinct signers, top-1 / top-2 share, Nakamoto coefficient, estimated capacity,
real transactions per day and the share of block rewards never moved since. Writes
`btcx_history.csv`. Reading all headers takes one to three minutes.

### 4. Node map (`nodes.py`)

```bash
python3 nodes.py            # or: python3 nodes.py --no-geo
```

Checks every address your node knows with a real BTCX handshake and writes `btcx_nodes.html`
(world map, by city) and `btcx_nodes.json`.

**Privacy:** geolocation sends the IPs of the nodes found to the free ip-api.com batch API
(plain HTTP). `btcx_nodes.json` contains IP addresses: share the map and summary, not the raw
file. Only nodes accepting incoming connections are visible, so the count is a lower bound.

### 5. Public website (`publish.py` + `docs/`)

```bash
python3 publish.py --db btcx_utxo.db       # add --no-nodes or --no-geo if you like
open docs/index.html                       # local preview
```

`publish.py` runs all analyses and writes `docs/data.js`. Commit `docs/` and enable GitHub
Pages once (Settings -> Pages -> Deploy from a branch -> `main`, folder `/docs`); the site
is then served at `https://<user>.github.io/btcx-analytics/`. Re-run and commit `data.js`
whenever you want to refresh it. The export contains no IP addresses (nodes are aggregated by
city, country and version).

The site has a home page and these areas:

| Page | File | Content |
|---|---|---|
| Home | `docs/index.html` | What BTCX is, live figures, way into the other pages |
| Comparison | `docs/comparison.html` | Interactive Bitcoin vs BTCX, energy, who can mine, fair launch (`facts.html` redirects here) |
| How it works | `docs/how.html` | Plotting and finding a block, as a 3D model that follows the scroll |
| Nodes | `docs/nodes.html` | Zoomable world map (no overlapping markers or labels), countries, versions |
| Network | `docs/network.html` | Capacity, block-signer concentration, rich list (currently not in the menu) |
| History | `docs/history.html` | Burstcoin/Signum, Chia, what BTCX changes, all papers as PDF (`research.html` redirects here) |
| Start mining | `docs/start-mining.html` | Setting up the Phoenix wallet, plotting, solo or pool, average wait for a block |
| Get BTCX | `docs/get-btcx.html` | Atomic swaps with Satchel as a 3D model, supported coins, why no listing fees, how to verify |

The BTCX whitepaper in `docs/papers/` is a PDF we made from the official Markdown text (MIT licence).
All other papers link to the PDFs at their publishers.

Research figures live in **`docs/research.js`** (one file, every figure with a source URL).
`node tools/export_research.js` writes static copies to `docs/data/` (JSON and CSV). Every
table on the Network page also has CSV/JSON download buttons.

The map uses Natural Earth borders (public domain) via the `world-atlas` npm package:
`node tools/build_world.js docs` rebuilds `docs/world.js` (1:50m) and `docs/world10.js`
(1:10m, loaded only when zooming in). Needs `npm install world-atlas topojson-client`.

## Caveats

- **Addresses are not people.** One entity can use many addresses; one address can belong to a
  pool or service holding funds for many users.
- **Capacity is an estimate**, derived from the median base target (~1 TiB at genesis base target).
- **Unspent ≠ unsold forever.** "Unmoved" only means the coins have not moved *up to the snapshot*.
- **Signer ≠ owner of the capacity.** With forging assignments the pool signs blocks for plots it
  does not own.

## Contributing

Issues and pull requests welcome: more metrics, Tor support for `nodes.py`, charts, translations.

## License

MIT, see [LICENSE](LICENSE).

Typography and clarity take cues from [bitcoin.org](https://bitcoin.org); this project is not affiliated with it.
Titillium Web and Geist Mono (lettering of the 3D models) are bundled under the SIL Open Font License (`docs/assets/fonts/OFL.txt`, `OFL-Geist.txt`).
