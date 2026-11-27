[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/cosmiklispos-design/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/cosmiklispos-design/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

# DealHound — Real Black Friday Deals, Checked

DealHound is a static Black Friday and Cyber Monday deal finder. It lists 32 real deals
across 8 categories and 6 stores — TVs, laptops, earbuds, vacuums, kitchen, smart home,
gaming and toys — each one found and checked on **Nov 27, 2026** by reading a deals source
that names the store and the price.

Every deal card shows the product, the store, a link to it at that store, the sale price,
the usual price, the discount, when it was checked, and the source that showed it. It also
carries an honest signal about whether the deal is real: **New low** (lowest price ever
tracked), **Strong price** (a solid cut on a good product), **Routine sale** (a modest cut
on something that goes on sale often), or **Inflated list** (the headline discount
overstates the real saving — DealHound says so, with the real number).

Search, filter by category, store and discount, and sort by biggest discount or lowest
price — all of it works in the browser with no network request.

## Run it

Serve `app/` over HTTP and open it in a browser:

```sh
cd app
python3 -m http.server 8080
```

Then open http://localhost:8080 — it works on desktop and on a phone.

To hand the entry in, run:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` into the output directory and writes
`dossier.json` there.

## How the deals were checked

Every deal was found in this session (Nov 27, 2026) by reading a deals roundup that names
the store and the price — CNN Underscored, MacRumors, PCWorld, ProductBible, Inksight,
Koupon, Home Automation Weekly, SVR Deals and 2nd Shift. Each deal in `app/data.js` records
the store, the sale and usual price, a link to the product at that store, the check time,
the source, and the signal with its evidence. Nothing was invented: if a price was not seen
in a source, it is not on the page.

---

Entered on [make.fun](https://make.fun) — referral code `fhhchmnw`.
