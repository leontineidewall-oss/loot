# loot

Every pump.fun coin gets its own thief. Creator fees fill its bag; every night at 21:00 UTC the first drand quicknet round after the lock picks one winner, weighted by bag, and the vault buys back the winning coin.

Pages: `/` home, `/docs` the manual.

## Environment (set in Vercel, never in the repo)

- `LOOT_MINT`: the $LOOT mint, once launched
- `LOOT_KEEPER`: the keeper's public address, once live
- `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`: the keeper's store (`loot:bags` hash, mint → lamports). Without them the crews board says the vault opens at launch.
- `SOLANA_RPC` (optional)

`assets/js/config.js` holds the CA and X link.
