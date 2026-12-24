/**
 * ------------------------------------------------------------------
 * Fleet catalog — data hook
 * ------------------------------------------------------------------
 * One query (the whole catalog) feeds the Plan a Trip section, the Fleet
 * list and the vehicle detail screen. Persisted to MMKV by the app's
 * PersistQueryClientProvider, so a warm start or an offline start shows
 * the last catalog at once. A 5 minute staleTime plus the server's ETag
 * keeps revalidation cheap (a 304 has no body).
 *
 * Errors are `silent` (no global toast): the Plan a Trip section hides
 * itself, and the Fleet screen shows its own error view with Try again.
 * ------------------------------------------------------------------
 */
import { useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/queryKeys';

import { fetchFleetCatalog } from '../api';
import type { FleetCategory, FleetTrustPoint, FleetVehicle } from '../types';

const EMPTY: readonly FleetCategory[] = [];
const NO_TRUST_POINTS: readonly FleetTrustPoint[] = [];
const STALE_TIME_MS = 5 * 60 * 1000;

export type UseFleetResult = {
  categories: readonly FleetCategory[];
  trustPoints: readonly FleetTrustPoint[];
  /** True only while there is nothing cached to show. */
  isLoading: boolean;
  /** True only when the load failed and there is nothing cached to show. */
  isError: boolean;
  findVehicle: (vehicleId: string) => FleetVehicle | null;
  findCategory: (categoryId: string) => FleetCategory | null;
  refetch: () => void;
};

export function useFleet(): UseFleetResult {
  const query = useQuery({
    queryKey: queryKeys.customer.fleet.catalog(),
    queryFn: fetchFleetCatalog,
    staleTime: STALE_TIME_MS,
    meta: { silent: true },
  });

  const categories = query.data?.categories ?? EMPTY;
  const trustPoints = query.data?.trustPoints ?? NO_TRUST_POINTS;

  const vehiclesById = useMemo(() => {
    const map = new Map<string, FleetVehicle>();
    for (const category of categories) {
      for (const vehicle of category.vehicles) map.set(vehicle.id, vehicle);
    }
    return map;
  }, [categories]);

  const findVehicle = useCallback(
    (vehicleId: string) => vehiclesById.get(vehicleId) ?? null,
    [vehiclesById],
  );

  const findCategory = useCallback(
    (categoryId: string) =>
      categories.find(category => category.id === categoryId) ?? null,
    [categories],
  );

  const { refetch: queryRefetch } = query;
  const refetch = useCallback(() => {
    queryRefetch().catch(() => {
      // The error shows through the query state; nothing to do here.
    });
  }, [queryRefetch]);

  return {
    categories,
    trustPoints,
    isLoading: query.isLoading,
    isError: query.isError && categories.length === 0,
    findVehicle,
    findCategory,
    refetch,
  };
}
