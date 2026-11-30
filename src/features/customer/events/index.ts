/**
 * Events (Customer) — event transport enquiries.
 * Used by the Events tab on Customer Home. Dummy data for now.
 */
export { EventsPlanner } from './components/EventsPlanner';
export {
  EventFormSheet,
  type EventFormSheetHandle,
} from './components/EventFormSheet';
export { MOCK_EVENT_TYPES } from './mocks';
export { submitEventRequest, useEventRequests } from './store';
export type {
  CustomerEventRequest,
  EventRequestInput,
  EventRequestStatus,
  EventTypeIconKey,
  EventTypeOption,
} from './types';
