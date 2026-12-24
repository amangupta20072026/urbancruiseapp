/** GET /config/company-profile — public, cached by the server (ETag). */
import { apiClient } from '@api/axios';
import { endpoints } from '@api/endpoints';

import { parseCompanyProfile } from './schema';
import type { CompanyProfile } from './types';

export async function fetchCompanyProfile(): Promise<CompanyProfile> {
  const { data } = await apiClient.get<unknown>(
    endpoints.config.companyProfile(),
  );
  return parseCompanyProfile(data);
}
