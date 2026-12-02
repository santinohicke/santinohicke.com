---
# traducción fiel de ../homelab.md (sin datos nuevos)
linea: "My server at home: Docker, Linux and infrastructure as code. Several of my projects run on it."
rol: ""
---

## The problem

Deploying personal projects (Tex AI, the AlertAR backend), home automation and private services 24/7 with isolation, verifiable backups and secure remote access, without paying for multiple cloud services or exposing ports directly on the router.

## How it works

The project is split into two public repositories: the declarative infrastructure (`homelab-infrastructure`) and a monitoring and operations PWA (`homelab-dashboard`).

- **Infrastructure (`homelab-infrastructure`):** a server with Ubuntu Server (22.04 / 24.04 LTS) and Docker Compose on an isolated bridge network. It runs Nginx Proxy Manager (TLS 1.3), Vaultwarden, Home Assistant, Uptime Kuma, Portainer CE, Fail2ban and Pi-hole, with remote access through Tailscale and publishing with Tailscale Funnel behind proxies on Cloudflare Pages.
- **Dashboard (`homelab-dashboard`):** a React 19 + Tailwind CSS v4 (Vite) frontend on a Python stdlib backend. It includes an interactive 3D container rack with live logs and actions through the Portainer API, Uptime Kuma monitoring, SSD breakdown, an electricity consumption estimator in Argentine pesos, a local DropZone between PC and iPhone, an autonomous IT internship radar and a radar of in-person tech events in Buenos Aires.

## Technical decisions

- **3-2-1 backups with SQLite checkpoints:** daily Bash scripts via cron (03:00 AM) freeze SQLite databases (Vaultwarden, Home Assistant) with `.backup` before compressing, generate `SHA256SUMS` against degradation and keep a 14-day retention.
- **2-step résumé generation (~12 s) in the dashboard:** the AI only picks and orders real content as JSON on a fixed HTML template rendered with Edge Headless to a vector PDF (90–125 KB), with a no-AI fallback by tag matching.
- **Asynchronous radar without 504 timeouts:** multi-portal scraping (`ThreadPoolExecutor`) and evaluation with Gemini run in daemon threads (immediate `HTTP 200` and frontend polling) to avoid Nginx's `proxy_read_timeout`.

## What went wrong

- **Full HTML generation by an LLM:** at first the résumé generator asked the model for the entire HTML, which took 26–82 s and broke the formatting; moving to JSON selection in 2 steps cut the time to ~12 s and eliminated layout failures.
- **False positives in the log viewer:** container names like `fail2ban` or ICMP lines like `0 errors` triggered red alerts until a semantic classifier by priority (`getLogLineClass`) was introduced.

## Results

- **Energy consumption:** Intel processor at ~16W to 22W with estimated savings of ~92% compared to a conventional desktop PC.
- **Recovery and retention:** daily backups with strict 14-day rotation and documented guided recovery in under 5 minutes (`./scripts/restore.sh`).
- **Document generation:** A4 vector résumé in ~12 s (90–125 KB) versus 26–82 s with the initial approach.
