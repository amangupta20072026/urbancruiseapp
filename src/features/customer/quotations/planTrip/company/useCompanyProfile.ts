/**
 * ------------------------------------------------------------------
 * useCompanyProfile — content for the Plan a Trip company page
 * ------------------------------------------------------------------
 * DUMMY FOR NOW: returns MOCK_COMPANY_PROFILE synchronously.
 *
 * WHEN THE BACKEND EXISTS (GET /config/company-profile):
 *   Replace the body with a TanStack Query call, like useBrochures:
 *     - add endpoints.config.companyProfile()
 *     - useQuery({ queryKey: ['config', 'companyProfile'], … })
 *     - map image URLs to `{ uri }`
 *   Keep the return shape ({ profile, isLoading, isError, refetch })
 *   so PlanTripScreen does not change. A persisted query whose shape
 *   is new needs no QUERY_CACHE_BUSTER bump.
 * ------------------------------------------------------------------ */
import { MOCK_COMPANY_PROFILE } from './mocks';
import type { CompanyProfile } from './types';

export type UseCompanyProfileResult = {
  profile: CompanyProfile | null;
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
};

const noop = () => undefined;

export function useCompanyProfile(): UseCompanyProfileResult {
  return {
    profile: MOCK_COMPANY_PROFILE,
    isLoading: false,
    isError: false,
    refetch: noop,
  };
}
