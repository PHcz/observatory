# Build diary

History of how Phase 1 was built. Current design and rules are in [CLAUDE.md](CLAUDE.md).

- 23 May 2026: project brief ([observatory_brief.md](observatory_brief.md)) updated.

## Phase 1 build plan, by weekend

| Weekend | Task |
|---|---|
| 1 | **Wipe and reinstall Pi 4** (fresh Pi OS Lite, 64-bit, Bookworm). Hostname `observatory`, static IP reserved on router. Boot, update, install Mosquitto + SQLite + FastAPI skeleton. Test wiring with a USB-connected BME280 to confirm the pipeline works. Confirm `http://observatory.local:8000` works from laptop. Set up weekly backup cron to a USB stick. |
| 2 | Configure Pimoroni Enviro Weather: flash latest firmware, run provisioning to set wifi + MQTT broker. Mount in Stevenson screen outside. Verify readings arrive at the Pi's MQTT broker. |
| 3 | Muon detector setup. PicoMuon = plug and play. |
| 4 | External API pollers — earthquakes (USGS+EMSC+BGS) and space weather (NOAA). |
| 5 | Remaining external pollers — lightning and aurora. |
| 6–7 | SvelteKit web app with `adapter-static`, Hyborg theme. WebSocket live updates. Build locally, deploy to Pi via rsync. |
| 8+ | Polish, ongoing data collection, decide on Phase 2 additions. |
