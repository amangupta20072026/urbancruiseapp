/**
 * ------------------------------------------------------------------
 * Yatra requests — in-memory store (DUMMY, no backend)
 * ------------------------------------------------------------------
 * Same pattern as the Plan a Trip and Events stores: a module-level
 * list with useSyncExternalStore. Nothing is saved; the list resets
 * when the app restarts.
 *
 * WHEN THE BACKEND EXISTS: replace submitYatraRequest with a POST
 * mutation and useYatraRequests with a query. Keep the shapes in
 * types.ts so the screens do not change.
 * ------------------------------------------------------------------ */
import { useSyncExternalStore } from 'react';

import type { CustomerYatraRequest, YatraRequestInput } from './types';

let requests: readonly CustomerYatraRequest[] = [];
const listeners = new Set<() => void>();

function emit(): void {
  listeners.forEach(listener => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): readonly CustomerYatraRequest[] {
  return requests;
}

/** Dummy number, e.g. "YTR-2026-48213". The backend will assign real ones. */
function makeRequestNumber(now: Date): string {
  const n = Math.floor(10_000 + Math.random() * 90_000);
  return `YTR-${now.getFullYear()}-${String(n).padStart(5, '0')}`;
}

/** All yatra requests of the customer, newest first. */
export function useYatraRequests(): readonly CustomerYatraRequest[] {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export function submitYatraRequest(
  input: YatraRequestInput,
): CustomerYatraRequest {
  const now = new Date();
  const request: CustomerYatraRequest = {
    ...input,
    id: `yatra_${now.getTime()}`,
    requestNumber: makeRequestNumber(now),
    status: 'received',
    createdAt: now.toISOString(),
  };
  requests = [request, ...requests];
  emit();
  return request;
}
