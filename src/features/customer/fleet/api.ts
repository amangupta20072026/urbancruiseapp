/**
 * ------------------------------------------------------------------
 * Fleet catalog — API
 * ------------------------------------------------------------------
 * GET /config/fleet is public (no session) and cached by the server
 * (Cache-Control + ETag). The axios client unwraps the
 * `{ data, requestId }` envelope, so `data` here is the catalog.
 * Vehicle photos are served by the same backend under
 * /config/fleet/images/ (see shared/utils/apiImageUrl.ts).
 * ------------------------------------------------------------------
 */
import { apiClient } from '@api/axios';
import { endpoints } from '@api/endpoints';
import { logError } from '@services/telemetry';

import { parseFleetCatalog } from './schema';
import type { FleetCatalog } from './types';

export async function fetchFleetCatalog(): Promise<FleetCatalog> {
  const { data } = await apiClient.get<unknown>(endpoints.config.fleet());
  const { categories, trustPoints, droppedCount } = parseFleetCatalog(data);

  if (droppedCount > 0) {
    // Non-fatal: the valid entries still load. Reported so a backend /
    // app contract drift is noticed instead of silently hiding vehicles.
    logError(
      new Error(`Dropped ${droppedCount} invalid fleet catalog entries`),
      {
        boundary: 'fleet.parse',
        extra: { droppedCount, loadedCategories: categories.length },
      },
    );
  }

  return { categories, trustPoints };
}
