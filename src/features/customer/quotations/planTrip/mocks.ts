/**
 * ------------------------------------------------------------------
 * Plan a Trip — dummy data
 * ------------------------------------------------------------------
 * Used until the manager approves the flow and the backend is
 * connected. Then:
 *   - MOCK_TRIP_REQUESTS → comes from the customer's open leads
 * ------------------------------------------------------------------
 */

import type { CustomerTripRequest } from './types';

/** Builds an ISO date a number of days from now at a fixed time. */
function daysFromNow(days: number, hours: number, minutes = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hours, minutes, 0, 0);
  return d.toISOString();
}

export const MOCK_TRIP_REQUESTS: readonly CustomerTripRequest[] = [
  {
    id: 'trip_mock_1',
    requestNumber: 'ENQ-2026-00124',
    pickupCity: 'Delhi',
    dropCity: 'Jaipur',
    pickupAt: daysFromNow(17, 0),
    returnAt: daysFromNow(19, 0),
    passengers: 4,
    notes: null,
    status: 'received',
    createdAt: daysFromNow(0, 10),
  },
];
