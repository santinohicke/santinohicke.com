---
# traducción fiel de ../novate.md (sin datos nuevos)
linea: "Revenue-share with a buy-out option that executes itself, on Solana."
rol: ""
alt: "Placeholder image for Novate: revenue-share agreements with a buy-out option on Solana"
---

## The problem

Thousands of side projects (micro-SaaS) get stalled because the dev has no time for marketing and sales, while a growth operator doesn't want to buy a product blindly without first checking that it makes revenue.

## How it works

Built with the EdUCA team for the Dev3pack Global Hackathon 2026 on Solana devnet with test USDC. It turns each product into an on-chain agreement (`Deal`) between dev and operator:

1. **Publishing and license:** the dev sets the revenue split, target per period, required streak, inactivity window and buy-out formula (`Fixed`, `Tiered` or `Multiple`). The operator accepts the published version or negotiates privately (`open_negotiation` / `counter_offer`) until the terms are locked and they receive the operating license.
2. **Instant split with no vault:** every USDC sale is split in the same transaction through `transfer_checked` between the platform (3%), the dev and the operator; the program never holds funds.
3. **Buy-out or reversion:** once the consecutive target streak is met, the operator can buy the product (`buyout`); if they don't pay, 100% of their share goes to the dev until the price is covered (forced purchase). If the inactivity window passes with no sales before the unlock, `revert` returns the license to the dev.

## Technical decisions

- **Solana and SPL USDC without a vault:** sub-cent fees make it viable to split small subscriptions in a single transaction without intermediate custody, with integer arithmetic (`u128`, `checked_*`) where `fee + dev + operator == amount` and the rounding remainder goes to the dev.
- **Lazy period closing:** expired periods are closed inside the next call to `pay`, `buyout` or `revert`, avoiding cron jobs or off-chain keepers.
- **Static frontend + private cover storage:** static Next.js export with `@solana/kit` and a TypeScript client generated with Codama from the Anchor IDL. Cover images are uploaded with an Ed25519 signature (valid for 5 min), a magic-bytes check (≤ 1 MB) to a private R2 bucket with limits in KV (5/h per wallet, 20/day per IP, 10,000/month, 1 GB total).

## What went wrong

- **Blocking bug `S1` found in the security review:** if a dev closed a deal and created another with the same `deal_id`, the PDA matched and an old negotiation could be counter-offered or accepted on the new deal. It was fixed by storing the creation slot in `Deal` and validating `StaleNegotiation` in `counter_offer` and `accept_negotiation`, together with `S2` (require `Open` in `counter_offer`) and `S9` (ignore query strings in the image cache).
- **Open limit `S10`:** found near the end of the hackathon; any minimal `pay` (dust) resets the inactivity window. It was documented in `SECURITY.md` to require a minimum amount or the period's target in a future version.

## Results

- **2nd place in Argentina** at the Dev3pack Global Hackathon 2026 (team EdUCA) and entry into the Dev3pack accelerator.
- **65 Rust tests** with LiteSVM (`anchor/programs/novate/tests/`) covering invariants, time jumps, forced buy-out, reversion and security regression, plus a review documented in `SECURITY.md` (no external audit).

## FAQ

### How can you hand a side project to someone else and split the revenue on-chain?

Novate, team EdUCA's project (with Santino Hickethier) for the Dev3pack Global Hackathon 2026, does it with an on-chain agreement on Solana: the dev publishes the revenue split, the per-period goal and the buyout formula; every USDC sale is split in the same transaction between the platform (3%), the dev and the operator, and the program never holds funds. If the operator hits the goal streak they can buy the product (buyout); if sales stop, the license goes back to the dev. It runs on Solana devnet with test USDC; the demo is at [novate.pages.dev](https://novate.pages.dev).
