/**
 * useCompanyProfile — content for the Plan a Trip company page, from
 * GET /config/company-profile. The query cache is persisted to MMKV, so a
 * warm or offline start shows the last loaded content.
 */
import { useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/queryKeys';

import { fetchCompanyProfile } from './api';
import type { CompanyProfile } from './types';

const STALE_TIME_MS = 5 * 60 * 1000;

export type UseCompanyProfileResult = {
  profile: CompanyProfile | null;
  /** True only while there is nothing cached to show. */
  isLoading: boolean;
  /** True only when the load failed and there is nothing cached to show. */
  isError: boolean;
  refetch: () => void;
};

export function useCompanyProfile(): UseCompanyProfileResult {
  const query = useQuery({
    queryKey: queryKeys.customer.companyProfile(),
    queryFn: fetchCompanyProfile,
    staleTime: STALE_TIME_MS,
    meta: { silent: true },
  });

  const { refetch: queryRefetch } = query;
  const refetch = useCallback(() => {
    queryRefetch().catch(() => {
      // The error shows through the query state.
    });
  }, [queryRefetch]);

  return {
    profile: query.data ?? null,
    isLoading: query.isLoading,
    isError: query.isError && query.data === undefined,
    refetch,
  };
}
