<script lang="ts">
  import { indoorStore } from '#lib/stores/indoor.js';
  import { healthStore } from '#lib/stores/health.js';
  import { deriveStaleness } from '#lib/utils/staleness.js';
  import { dewPointC, dewComfort } from '#lib/utils/dewpoint.js';
  import StalenessCaption from '#lib/atoms/StalenessCaption.svelte';

  let node = $derived($indoorStore.current?.nodes?.[0] ?? null);
  let roomLabel = $derived((node?.node_id ?? 'indoor').replace(/-/g, ' '));

  // Staleness — prefer the health source, fall back to the current row's age.
  let indoorHealth = $derived($healthStore.data?.local?.indoor ?? null);
  let ageS = $derived(node?.age_sec ?? null);
  let threshold = $derived(indoorHealth?.staleness_threshold_sec ?? 240);
  let level = $derived(ageS == null ? 'fresh' : deriveStaleness(ageS, threshold));
  let lastTs = $derived(node?.ts ?? indoorHealth?.last_event_ts ?? null);

  // CO2 traffic-light band.
  let co2 = $derived(node?.co2_ppm ?? null);
  let band = $derived(co2 == null ? 'unknown' : co2 < 800 ? 'good' : co2 < 1200 ? 'moderate' : 'poor');
  let co2Verdict = $derived({ good: 'Fresh', moderate: 'Stuffy — consider airing', poor: 'Ventilate', unknown: '—' }[band]);

  const f = (v: number | null | undefined, d: number): string => (v == null ? null : v.toFixed(d)) as string;
  let co2Str = $derived(co2 == null ? null : String(co2));
  let tempStr = $derived(f(node?.temp_c, 1));
  let humStr = $derived(f(node?.humidity_pct, 0));
  let presStr = $derived(f(node?.pressure_hpa, 0));
  let dewStr =
    $derived(node?.temp_c != null && node?.humidity_pct != null
      ? `${dewPointC(node.temp_c, node.humidity_pct)}°C`
      : '—');
  let dewComfortStr =
    $derived(node?.temp_c != null && node?.humidity_pct != null
      ? dewComfort(dewPointC(node.temp_c, node.humidity_pct))
      : null);
</script>

<section
  class={['stats-row', {
    'is-stale-amber': level === 'amber',
    'is-stale-red': level === 'red',
  }]}
  aria-label="Indoor air"
>
  <div class="stat">
    <div class="stat-label">CO₂ · {roomLabel}</div>
    <div class="stat-value band-{band}">
      {#if co2Str !== null}{co2Str}<span class="stat-unit">ppm</span>{:else}—{/if}
    </div>
    <div class="stat-meta">indoor air quality</div>
    <div class="stat-subnote band-{band}">{co2Verdict}</div>
    {#if level !== 'fresh'}<StalenessCaption {lastTs} />{/if}
  </div>

  <div class="stat">
    <div class="stat-label">Temp</div>
    <div class="stat-value">{#if tempStr !== null}{tempStr}<span class="stat-unit">°C</span>{:else}—{/if}</div>
    <div class="stat-meta">indoor · SCD-41 sensor</div>
  </div>

  <div class="stat">
    <div class="stat-label">Humidity</div>
    <div class="stat-value">{#if humStr !== null}{humStr}<span class="stat-unit">%</span>{:else}—{/if}</div>
    <div class="stat-meta">relative · dew point {dewStr}</div>
    {#if dewComfortStr}<div class="stat-subnote comfort">{dewComfortStr}</div>{/if}
  </div>

  <div class="stat">
    <div class="stat-label">Pressure</div>
    <div class="stat-value">{#if presStr !== null}{presStr}{:else}—{/if}</div>
    <div class="stat-meta">hPa · indoor</div>
  </div>
</section>

<style>
  /* Mirrors StatsRow (same tokens/design) so indoor reads as one system. */
  .stats-row {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 48px;
    margin-bottom: 80px;
  }
  @media (max-width: 900px) {
    .stats-row {
      grid-template-columns: 1fr 1fr;
      gap: 48px;
      margin-bottom: 48px;
    }
  }
  @media (max-width: 600px) {
    .stats-row {
      grid-template-columns: 1fr 1fr;
      gap: 32px 24px;
      align-items: start;
    }
  }
  .stat {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .stat-label {
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.2em;
    color: var(--accent-soft);
    text-transform: uppercase;
    margin-bottom: 0;
  }
  .stat-value {
    font-size: 44px;
    font-weight: 400;
    line-height: 1;
    letter-spacing: -0.035em;
    font-variant-numeric: tabular-nums;
    color: var(--text);
  }
  .stat-unit {
    font-size: 24px;
    font-weight: 400;
    margin-left: 2px;
  }
  .stat-meta {
    font-size: 13px;
    font-weight: 400;
    color: var(--text-muted);
    margin-top: 4px;
  }
  .stat-subnote {
    font-size: 11px;
    font-weight: 500;
    margin-top: 4px;
    line-height: 1.4;
  }
  /* Dew-comfort guide — muted, matches the outdoor humidity subnote. */
  .stat-subnote.comfort {
    color: var(--text-muted);
    font-weight: 400;
  }
  /* CO2 traffic-light bands (value + verdict). */
  .band-good {
    color: var(--accent, #6b8e6b);
  }
  .band-moderate {
    color: #c2913b;
  }
  .band-poor {
    color: #c0563f;
  }
  .band-unknown {
    color: var(--text-muted);
  }
</style>
