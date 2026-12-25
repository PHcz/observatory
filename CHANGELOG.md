# Changelog

Schema changes beyond the v1 schema in [CLAUDE.md](CLAUDE.md). Migrations are yoyo files in `migrations/`; obs-api does not auto-apply them — run `apply_migrations()` before restarting on upgrade.

## Migrations

- `0005` forecast (`forecast_hourly`/`forecast_daily`/`forecast_meta`)
- `0006` `air_quality`+`air_quality_meta`
- `0007` `nmdb_counts`+`nmdb_meta`
- `0008` `alerts` (threshold-alert log)
- `0009` `muon_weekly_summary` (weekly MIP-peak gain-drift)
- `0010` `indoor_air`+`indoor_events` (indoor CO₂ node, multi-node keyed)
- `0011` extra NOAA columns on `space_weather` (solar-wind density, IMF Bz/Bt, GOES ≥10 MeV protons, NOAA R/S/G scales)
