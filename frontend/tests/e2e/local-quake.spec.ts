import { test, expect } from '@playwright/test';

// The quake list is seeded by the WebSocket snapshot. Mock it with one local
// BGS event so these tests do not depend on a real UK quake in the last 24 h
// (they failed on every quiet day). The place name is made up on purpose.
const LOCAL_QUAKE = {
  ts: Math.floor(Date.now() / 1000) - 600,
  source: 'bgs',
  magnitude: 1.2,
  place: 'TEST REGION',
  depth_km: 5,
  is_local: true,
};

test.describe('UI-18 local-quake highlighting', () => {
  test.beforeEach(async ({ page }) => {
    await page.routeWebSocket(/\/ws$/, (ws) => {
      ws.send(JSON.stringify({ type: 'snapshot', data: { earthquakes_recent: [LOCAL_QUAKE] } }));
    });
  });

  test('BGS row has is-local class with sage left border', async ({ page }) => {
    await page.goto('/');
    const localRow = page.locator('.quake-row.is-local').first();
    await expect(localRow).toBeVisible({ timeout: 10000 });
    const borderLeft = await localRow.evaluate((el) => getComputedStyle(el).borderLeftWidth);
    expect(borderLeft).toBe('4px');
  });

  test('local row has aria-label prefix "Local event:"', async ({ page }) => {
    await page.goto('/');
    const localRow = page.locator('.quake-row.is-local').first();
    await expect(localRow).toBeVisible({ timeout: 10000 });
    const ariaLabel = await localRow.getAttribute('aria-label');
    expect(ariaLabel).toBe('Local event: TEST REGION');
  });
});
