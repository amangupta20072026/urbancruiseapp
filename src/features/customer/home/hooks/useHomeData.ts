/* eslint-disable no-void */
/**
 * ------------------------------------------------------------------
 * useHomeData — the Customer Home screen's data-fetch orchestrator
 * ------------------------------------------------------------------
 */

import { useQuery } from '@tanstack/react-query';
import { useCallback } from 'react';
import { useSelector } from 'react-redux';

import { queryKeys } from '@constants/queryKeys';
import { delayLikeApi } from '@mocks/helpers/delay';
import { getFixtureUpcomingTripForUser } from '@mocks/fixtures/customerHome';
import { selectUserId } from '@store/selectors/userSelectors';
import { asISODateTime } from '@app-types/datetime';

import { MOCK_CUSTOMER_QUOTATIONS } from '@features/customer/quotations/mocks';
import type { CustomerQuotationListItem } from '@features/customer/quotations/types';

import type { QuotationSummary, UpcomingTrip } from '../types';

/* ------------------------------------------------------------------ */
/* Individual fetchers                                                */
/* ------------------------------------------------------------------ */

/**
 * Maps a list item to the Home screen's QuotationSummary shape.
 */
function mapToHomeSummary(item: CustomerQuotationListItem): QuotationSummary {
  return {
    id: item.id,
    quotationNumber: item.quotationNumber,
    approvalStatus: item.status, // 'pending' | 'accepted' | 'expired'
    tripType: item.tripType,
    fromCity: item.stops[0],
    toCity: item.stops[item.stops.length - 1],
    travelDate: asISODateTime(item.travelDateStart),
    travelEndDate: asISODateTime(item.travelDateEnd),
    durationDays: item.days,
    optionsCount: 0, // List item doesn't have options count; card doesn't strictly need it.
    passengerCount: item.adults + item.children,
    status: 'ready', // It's an issued quotation, so it's 'ready' for review.
  };
}

async function fetchQuotation(): Promise<QuotationSummary | null> {
  // TODO(backend): replace with GET /customer/quotations?status=pending&sort=createdAt desc
  await delayLikeApi();

  // Find the latest pending quotation from the actual list
  const latestPending = MOCK_CUSTOMER_QUOTATIONS.filter(
    q => q.status === 'pending',
  ).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))[0];

  return latestPending ? mapToHomeSummary(latestPending) : null;
}

async function fetchUpcomingTrip(userId: string): Promise<UpcomingTrip | null> {
  await delayLikeApi();
  return getFixtureUpcomingTripForUser(userId);
}

/* ------------------------------------------------------------------ */
/* Hook                                                               */
/* ------------------------------------------------------------------ */

export function useHomeData() {
  const userId = useSelector(selectUserId);

  const isEnabled = userId.length > 0;

  const quotationQuery = useQuery({
    queryKey: queryKeys.customer.home.quotation(userId),
    queryFn: () => fetchQuotation(),
    enabled: isEnabled,
    staleTime: 30_000,
  });

  const upcomingTripQuery = useQuery({
    queryKey: queryKeys.customer.home.upcomingTrip(userId),
    queryFn: () => fetchUpcomingTrip(userId),
    enabled: isEnabled,
    staleTime: 30_000,
  });

  const isLoading =
    (quotationQuery.isLoading && quotationQuery.fetchStatus !== 'idle') ||
    (upcomingTripQuery.isLoading && upcomingTripQuery.fetchStatus !== 'idle');

  const refresh = useCallback(() => {
    void quotationQuery.refetch();
    void upcomingTripQuery.refetch();
  }, [quotationQuery, upcomingTripQuery]);

  const isRefreshing =
    quotationQuery.isFetching || upcomingTripQuery.isFetching;

  const error = quotationQuery.error ?? upcomingTripQuery.error ?? null;

  return {
    quotation: quotationQuery.data ?? null,
    upcomingTrip: upcomingTripQuery.data ?? null,
    isLoading,
    isRefreshing,
    error,
    refresh,
  };
}
