/**
 * ------------------------------------------------------------------
 * React Query Persister — MMKV backed (async API)
 * ------------------------------------------------------------------
 * Persists the TanStack Query cache across cold starts so screens
 * like Dashboard / Customers-list render from cache instantly and
 * revalidate in the background.
 *
 * We use `createAsyncStoragePersister` (the non-deprecated API).
 * MMKV is synchronous under the hood, so we wrap its ops in
 * `Promise.resolve()` — this is the recommended pattern per the
 * TanStack docs and imposes zero perf cost (no real I/O wait,
 * just a microtask).
 *
 * IMPORTANT: `gcTime` on the QueryClient must be >= `maxAge` set
 * in App.tsx's persistOptions. Our queryClient sets gcTime=24h.
 *
 * Sensitive queries (auth/me, payment tokens) must set
 * `meta: { persist: false }` and get filtered out at dehydrate.
 *
 * CACHE VERSION (`QUERY_CACHE_BUSTER`):
 *   The saved cache is restored on start-up BEFORE any refetch, so a
 *   screen first renders whatever shape was saved by the previous
 *   build. When a release changes the shape of ANY persisted query's
 *   data (renamed field, new enum value, removed key…), bump
 *   QUERY_CACHE_BUSTER: a saved cache with a different version is
 *   discarded instead of restored, and screens fetch fresh data.
 * ------------------------------------------------------------------
 */

import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import { createMMKV } from 'react-native-mmkv';
import type { PersistedClient } from '@tanstack/react-query-persist-client';

const queryStore = createMMKV({ id: 'urbancruise-query-cache' });

/**
 * Version of the persisted cache's data shapes. Bump on every change
 * to the shape of persisted query data (see header). History:
 *   '2' — UC dashboard redesign: stat keys (revenue → quotations),
 *         booking statuses (lower-case), recent bookings `pickupAt`.
 *   '3' — UC customer trip history: Trip gains `progressStep`,
 *         `tripType`, `passengers`.
 *   '4' — UC quotations list: `travelDate` → `travelDateStart` +
 *         `travelDateEnd`; `vehicleLabel` → `vehicleName` +
 *         `seatingCapacity`; `amountPaise` removed.
 *   '5' — UC Directory (customers / vendors / drivers) now real API
 *         data: new shapes, no booking / trip counts. The customers
 *         list was saved to disk before; it no longer is (PII).
 *   '6' — Spiritual Tours detail redesign: a tour's `facts` is now a
 *         list of { icon, label, value, note }, `sections` replaces
 *         itinerary / inclusions / exclusions / pricing / pricingNote,
 *         and tagline / heroImages / highlights are gone.
 *   '7' — Customer Home quotation summary gains quotationNumber,
 *         approvalStatus, tripType, travelEndDate, durationDays and
 *         passengerCount.
 *   '8' — Customer Home upcoming trip gains tripType (One Way /
 *         Round Trip / Pickup & Drop).
 *   '9' — Brochure entries gain imageUrl; Customer Home drops the
 *         recent-activity feed.
 *  '10' — Persisting now saves only successfully-fetched queries
 *         (pending / failed ones are no longer written to disk), so
 *         caches saved by older builds are discarded once.
 *  '11' — Fleet catalog is now { categories, trustPoints } (was a list
 *         of categories).
 *  '12' — Company profile "Why Urban Cruise" items now carry a picture
 *         and bullet points.
 */
export const QUERY_CACHE_BUSTER = '12';

/**
 * AsyncStorage-shaped adapter over the sync MMKV instance.
 * The `Promise.resolve()` wrap is idiomatic — see:
 * https://tanstack.com/query/latest/docs/framework/react/plugins/createAsyncStoragePersister
 */
const mmkvAsyncAdapter = {
  getItem: (key: string): Promise<string | null> => {
    const value = queryStore.getString(key);
    return Promise.resolve(value === undefined ? null : value);
  },
  setItem: (key: string, value: string): Promise<void> => {
    queryStore.set(key, value);
    return Promise.resolve();
  },
  removeItem: (key: string): Promise<void> => {
    queryStore.remove(key);
    return Promise.resolve();
  },
};

export const queryPersister = createAsyncStoragePersister({
  storage: mmkvAsyncAdapter,
  key: 'urbancruise-react-query',
  // Throttled writes — default 1s is fine, but pin the value for clarity.
  throttleTime: 1000,
  serialize: JSON.stringify,
  deserialize: JSON.parse,
});

/**
 * Optional post-dehydrate sanitizer. Filters any query flagged with
 * `meta.persist === false` before it's written to disk. Use as a
 * belt-and-braces alongside `shouldDehydrateQuery` on the provider.
 */
export function shouldPersistQuery(client: PersistedClient): PersistedClient {
  return {
    ...client,
    clientState: {
      ...client.clientState,
      queries: client.clientState.queries.filter(
        q => q.meta?.persist !== false,
      ),
    },
  };
}
