/**
 * Turns the photo path the backend sends (e.g. /config/fleet/images/x.webp)
 * into a full URL on the API host. Anything that is not a plain path under
 * the API base is rejected, so a bad value can never point the image
 * loader at another site.
 */
import { ENV } from '@config/env';

const SAFE_PATH = /^\/[A-Za-z0-9/_.-]+$/;

export function resolveFleetImageUrl(
  path: string | null | undefined,
): string | null {
  if (typeof path !== 'string') return null;
  if (!SAFE_PATH.test(path) || path.includes('..') || path.includes('//')) {
    return null;
  }
  return `${ENV.apiUrl.replace(/\/+$/, '')}${path}`;
}
