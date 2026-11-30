/**
 * ------------------------------------------------------------------
 * Event requests — in-memory store (DUMMY, no backend)
 * ------------------------------------------------------------------
 * Same pattern as the Plan a Trip store: a module-level list with
 * useSyncExternalStore, so screens re-render when a request is
 * added. Nothing is saved; the list resets when the app restarts.
 *
 * WHEN THE BACKEND EXISTS: replace submitEventRequest with a POST
 * mutation and useEventRequests with a query. Keep the shapes in
 * types.ts so the screens do not change.
 * ------------------------------------------------------------------ */
import { useSyncExternalStore } from 'react';

import type { CustomerEventRequest, EventRequestInput } from './types';

let requests: readonly CustomerEventRequest[] = [];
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

function getSnapshot(): readonly CustomerEventRequest[] {
  return requests;
}

/** Dummy number, e.g. "EVT-2026-48213". The backend will assign real ones. */
function makeRequestNumber(now: Date): string {
  const n = Math.floor(10_000 + Math.random() * 90_000);
  return `EVT-${now.getFullYear()}-${String(n).padStart(5, '0')}`;
}

/** All event requests of the customer, newest first. */
export function useEventRequests(): readonly CustomerEventRequest[] {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export function submitEventRequest(
  input: EventRequestInput,
): CustomerEventRequest {
  const now = new Date();
  const request: CustomerEventRequest = {
    ...input,
    id: `event_${now.getTime()}`,
    requestNumber: makeRequestNumber(now),
    status: 'received',
    createdAt: now.toISOString(),
  };
  requests = [request, ...requests];
  emit();
  return request;
}
