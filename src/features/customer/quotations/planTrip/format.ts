/**
 * ------------------------------------------------------------------
 * Plan a Trip — date and text helpers
 * ------------------------------------------------------------------
 */

import type { CustomerTripRequest } from './types';

/** 12 Dec 2026 */
export const formatDate = (d: Date): string =>
  d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

/** Midnight at the start of the given day. */
export function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

/** "Delhi → Jaipur" */
export const routeLabel = (
  r: Pick<CustomerTripRequest, 'pickupCity' | 'dropCity'>,
): string => `${r.pickupCity} → ${r.dropCity}`;

/** "1 passenger" / "4 passengers" */
export const passengersLabel = (n: number): string =>
  `${n} ${n === 1 ? 'passenger' : 'passengers'}`;
