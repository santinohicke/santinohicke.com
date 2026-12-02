---
# traducción fiel de ../alertar.md (sin datos nuevos)
linea: "Smart underpasses: an ESP32 detects obstructions and water and runs a traffic light, even if the Internet goes down."
rol: ""
alt: "Placeholder image for AlertAR: smart monitoring of underpasses with an ESP32 and a web dashboard"
---

## The problem

Underpasses (tunnels under the train tracks) flood or get obstructed and need immediate on-site signalling together with centralized visibility, without a network outage leaving the traffic light out of service.

## How it works

A team project with a three-part architecture: a field node (ESP32), a central backend and a live web dashboard.

- **ESP32 firmware (`AlertAR-2/src/`):** it measures obstructions in two lanes with ultrasonic sensors and the water level, applies hysteresis and confirmation times to resolve one of nine local states, and controls an LED traffic light and an LCD screen.
- **Fault-tolerant connectivity:** every state change becomes an event, is persisted in a queue on LittleFS that survives restarts and is sent over HTTPS with retries when the connection comes back.
- **Backend and dashboard (`backend/`):** a Flask + SQLite API deployed with gunicorn and Tailscale Funnel that validates per-device keys and prevents duplicates; the web dashboard shows live status, history, statistics, export and a map of CABA.

## Technical decisions

- **Autonomous local safety:** the traffic light logic runs entirely on the ESP32 without waiting for a server response, prioritizing offline operation.
- **Reproducible simulation before physical hardware:** circuit and firmware validated in PlatformIO + Wokwi sending continuous events to the real server, with a `demo` branch separate from `main` for presentations and secrets control in CI (`scripts/verificar_secretos.sh`).

## Results

- **Firmware:** 2,700 combinations of the state machine, queue and protocol verified with C++ tests (`tests/`).
- **Backend:** 48 passing tests covering the API, dashboard, authentication, statistics, export and rate limits (`backend/tests/`).
- **Load test (November 2026):** over 252,000 stored events, a simulation of 20 dashboards and 10 ESP32s for 60 s had no rejections; the full export of one underpass (84,000 events, 19 MB) took about 3 s.
- **Project pending:** physical validation of sensors, actuators and power supply on real hardware (`docs/estado.md`).

## 3D presentation

<link rel="stylesheet" href="/alertar/embed.css" />
<div class="alertar-embed" data-alertar-embed data-alertar-state="poster" data-alertar-src="https://alertar-presentacion.pages.dev/" data-alertar-title="Interactive 3D hardware presentation for AlertAR">
<div class="alertar-embed__stage" data-alertar-stage>
<img class="alertar-embed__poster" src="/alertar/poster.jpg" alt="Buenos Aires underpass: poster for the interactive 3D presentation of AlertAR" width="800" height="600" loading="lazy" decoding="async" />
</div>
<div class="alertar-embed__bar">
<p class="alertar-embed__note">Interactive Three.js presentation showing the AlertAR hardware breakdown (use → and ← arrow keys to step through).</p>
<div class="alertar-embed__actions">
<button type="button" class="btn btn--primary" data-alertar-trigger>View 3D render</button>
<a class="btn" href="https://alertar-presentacion.pages.dev/" target="_blank" rel="noopener">Open presentation in new tab <span aria-hidden="true">↗</span></a>
</div>
</div>
</div>
<script type="module" src="/alertar/embed.js"></script>
