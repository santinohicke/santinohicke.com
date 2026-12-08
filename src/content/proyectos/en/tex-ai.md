---
# traducción fiel de ../tex-ai.md (sin datos nuevos)
linea: "RAG assistant for financial regulations that cites every fact and doesn't make things up."
rol: ""
alt: "Placeholder image for Tex AI: financial regulations RAG assistant with verifiable citations"
---

## The problem

In trading desks, brokerages (ALyCs) and compliance departments in Argentina (CNV, UIF, BCRA, BYMA, Matba Rofex), operating manuals are scattered, and a generic model tends to make up settlement terms, parking periods or thresholds when it lacks context, with no auditable citations.

## How it works

Tex AI indexes 14 operating manuals (85 structural fragments) and answers only with what they contain, showing clickable `[n]` citations or stating that the fact is not in the manuals. It runs in Docker inside the homelab behind a proxy on Cloudflare Pages and Tailscale Funnel.

1. **Rewriting:** Claude Haiku turns follow-up questions with history into standalone queries.
2. **Hybrid retrieval:** Spanish BM25 (with stemming and domain acronyms) combined with `voyage-3.5` embeddings (1024 dimensions) through convex fusion (0.2 / 0.8).
3. **Reranking:** Claude Haiku scores the top 12 candidates from 0 to 3 with structured JSON output.
4. **Evidence decision:** if no fragment reaches relevance ≥ 2, it answers that there is no information without calling the generator model.
5. **Generation and validation:** Claude Opus writes with `[n]` citations in streaming and the backend validates that the citations exist, saving the full trace for the authenticated Inspector.

## Technical decisions

- **RAG instead of fine-tuning:** regulations change and every claim must be auditable back to a manual and section; updating a document means replacing a `.md` with an embeddings cache keyed by hash.
- **Structural chunking by headings (`##`/`###`):** it indexes `Manual > Section > Subsection` with a median of 430 characters instead of cutting at a fixed size, avoiding splitting answers across two blocks.
- **Public mode with no API spend + HMAC-SHA256 sessions:** the public demo answers 4 frequent pre-generated queries in the browser; free chat, history and the Inspector require a signed session (`timingSafeEqual`) and rate limiting (5 logins/min, 12 queries/min).

## What went wrong

- **Lexical search alone failed with paraphrases:** the previous homemade search gave 57.6% Recall@5 and only 8.2% on paraphrased questions; BM25 alone also stayed at 8.2% on paraphrases.
- **Classic RRF (`k=60`) made embeddings alone worse:** it lowered Recall@5 from 85.9% to 73.2% because it flattens the advantage of the top dense candidates. A parameter sweep (`scripts/eval/sweep.ts`) led to convex fusion 0.2 / 0.8.
- **Cosine similarity did not separate unanswerable questions:** the median for unanswerable questions (0.66) overlapped with that of valid ones (0.74), which forced adding reranking with Haiku before deciding whether to generate.

## Results

Reproducible evaluation (`npm run eval`, November 12, 2026) over 198 answerable questions (85 direct, 85 paraphrased, 28 follow-ups) and 12 unanswerable ones:

- **Recall@5:** rose from **57.6%** (previous search) to **94.9%** (full pipeline), with **100.0%** on direct, **88.2%** on paraphrased and **100.0%** on follow-up questions.
- **Recall@1 / Recall@3 / MRR@10 / nDCG@10:** 87.9% / 93.9% / 0.911 / 0.923.
- **Hallucination control:** 100.0% (12/12) of unanswerable questions correctly rejected and 5.6% false rejection on answerable questions.

## FAQ

### How do you build an AI assistant for Argentine financial regulation that doesn't make things up?

Tex AI, by Santino Hickethier, uses RAG plus an evidence rule: it retrieves passages from 14 operating manuals (CNV, UIF, BCRA, BYMA, Matba Rofex) with Spanish BM25 plus embeddings, scores them with a reranker and, if none reaches relevance 2 of 3, answers that the manuals don't cover it without calling the generator model. In the November 12, 2026 evaluation it correctly refused 12 of 12 unanswerable questions and reached 94.9% Recall@5; every answer carries `[n]` citations that the backend validates. The demo is at [tex-ai-app.pages.dev](https://tex-ai-app.pages.dev).
