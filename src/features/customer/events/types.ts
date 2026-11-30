/**
 * ------------------------------------------------------------------
 * Events — event transport enquiries (Customer)
 * ------------------------------------------------------------------
 * A customer tells us about an event (wedding, corporate event,
 * conference …) and our team plans the vehicles to move the guests.
 * Like Plan a Trip, the app only creates the enquiry; calling, fleet
 * planning and the quotation happen with the team.
 *
 * DUMMY FOR NOW: no backend. Shapes are kept close to a future API
 * so wiring it later only changes the store, not the screens.
 * ------------------------------------------------------------------ */

/** Icon keys for event types. Unknown keys fall back to a default. */
export type EventTypeIconKey =
  | 'wedding'
  | 'corporate'
  | 'conference'
  | 'school'
  | 'sports'
  | 'other';

/** One occasion the customer can pick (backend-driven later). */
export type EventTypeOption = {
  /** Stable value sent to the backend, e.g. "wedding". */
  value: string;
  label: string;
  icon: EventTypeIconKey | string;
};

export type EventRequestStatus = 'received';

/** What the form collects. */
export type EventRequestInput = {
  eventType: string;
  eventTypeLabel: string;
  city: string;
  venue: string | null;
  /** ISO date (start of day, local). */
  startDate: string;
  /** ISO date (start of day, local). Same day as start for 1-day events. */
  endDate: string;
  guests: number;
  /** Pickup points (airport, station, hotels) and anything else. */
  notes: string | null;
};

export type CustomerEventRequest = EventRequestInput & {
  id: string;
  /** Shown to the customer, e.g. "EVT-2026-00042". */
  requestNumber: string;
  status: EventRequestStatus;
  createdAt: string;
};
