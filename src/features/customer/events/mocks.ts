/**
 * Dummy event types for the Events tab and the event form.
 * Replace with backend data when the events API exists; keep the
 * EventTypeOption shape.
 */
import type { EventTypeOption } from './types';

export const MOCK_EVENT_TYPES: readonly EventTypeOption[] = [
  { value: 'wedding', label: 'Wedding', icon: 'wedding' },
  { value: 'corporate', label: 'Corporate', icon: 'corporate' },
  { value: 'conference', label: 'Conference', icon: 'conference' },
  { value: 'school', label: 'School / college', icon: 'school' },
  { value: 'sports', label: 'Sports / concert', icon: 'sports' },
  { value: 'other', label: 'Other', icon: 'other' },
];
