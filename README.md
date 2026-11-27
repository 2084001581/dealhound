# dealhound

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/2084001581/dealhound/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/2084001581/dealhound/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

DealHound — a static Black Friday and Cyber Monday deal finder. 59 real deals, each checked against its store: sale price, usual price, a verdict with evidence, and when the price was checked. Searchable and filterable by category, store and discount, with a signal that says whether a deal is really a deal. Plain static files, no network requests.

## How it works

`main.ts` (Node 22, standard library only) validates every deal before it goes out — sale below usual, discount maths that add up, a real https link on the named store, a verdict and a check time — then copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the kit's own `buildDossier` from `vendor/makefun-frontend.ts` (kept exactly as shipped).

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Serve the site locally with `node serve.ts`, then open http://localhost:8080.

## License

MIT — see [LICENSE](LICENSE).
