<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { weatherStore, seedWeatherHistory } from '#lib/stores/weather.js';
  import { fetchWeatherHistory } from '#lib/api/rest.js';
  import { buildTempPlot } from '#lib/charts/plotHelpers.js';
  import { healthStore } from '#lib/stores/health.js';
  import { deriveStaleness } from '#lib/utils/staleness.js';
  import { ageSeconds } from '#lib/utils/time.js';
  import { startReseed } from '#lib/utils/reseed.js';
  import StalenessCaption from '#lib/atoms/StalenessCaption.svelte';
  import ChartHeader from '#lib/atoms/ChartHeader.svelte';

  let container: HTMLDivElement | undefined = $state();
  let observer: ResizeObserver | undefined;
  let unsubscribe: (() => void) | undefined;
  let stopReseed: (() => void) | undefined;

  function render() {
    if (!container) return;
    const state = $weatherStore;
    container.innerHTML = '';
    container.appendChild(buildTempPlot(state.history, container.clientWidth || 600));
  }

  async function bootstrap() {
    const now = Math.floor(Date.now() / 1000);
    try {
      const rows = await fetchWeatherHistory(now - 86400, now);
      seedWeatherHistory(rows);
    } catch {
      setTimeout(async () => {
        try {
          const rows2 = await fetchWeatherHistory(
            Math.floor(Date.now() / 1000) - 86400,
            Math.floor(Date.now() / 1000)
          );
          seedWeatherHistory(rows2);
        } catch {
          /* leave empty — chart will render empty axes */
        }
      }, 5000);
    }
  }

  onMount(() => {
    bootstrap();
    stopReseed = startReseed(bootstrap); // reconcile w/ server periodically + on tab-refocus
    unsubscribe = weatherStore.subscribe(render);
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(render);
      if (container) observer.observe(container);
    }
  });

  let weatherHealth = $derived($healthStore.data?.local?.weather);
  let tempLastTs = $derived($weatherStore.current?.ts ?? weatherHealth?.last_event_ts ?? null);
  let tempLevel = $derived((tempLastTs != null && weatherHealth?.staleness_threshold_sec)
    ? deriveStaleness(ageSeconds(tempLastTs), weatherHealth.staleness_threshold_sec)
    : 'fresh');

  onDestroy(() => {
    if (observer) observer.disconnect();
    if (stopReseed) stopReseed();
    if (unsubscribe) unsubscribe();
    if (container) container.innerHTML = '';
  });
</script>

<section class={['section', { 'is-stale-amber': tempLevel === 'amber', 'is-stale-red': tempLevel === 'red' }]}>
  <ChartHeader title="TEMPERATURE" sensor="OUTSIDE SENSOR" />
  <!-- WS-pushed source: caption permanently hidden, UI-14 (same as MuonChart) -->
  <StalenessCaption lastTs={tempLastTs} level="fresh" />
  <div bind:this={container} data-chart="temperature" class="chart-container"></div>
</section>

<style>
  .section {
    /* token: section-bottom-margin (UI-15) */
    margin-bottom: 80px;
  }
  /* Header is the shared ChartHeader atom (caption-placement UI-15 preserved:
     StalenessCaption below header; WS-pushed source hardcoded level='fresh'). */
  .chart-container {
    width: 100%;
    min-height: 180px;
  }
</style>
