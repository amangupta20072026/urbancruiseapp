/**
 * ------------------------------------------------------------------
 * Plan a Trip — types
 * ------------------------------------------------------------------
 * A "trip request" (shown to the customer as an "enquiry") is the
 * lead a customer creates from the app. In
 * production it becomes a row in Pinaak's `leads` table, where the
 * presales team calls the customer and the travel advisor prepares
 * the quotation. The app only creates it and shows its status.
 *
 * Trip types are plain strings decided by the backend (the dropdown
 * renders whatever list it sends), so `tripType` is a string and not
 * a fixed union.
 * ------------------------------------------------------------------
 */

/** One option of the trip type dropdown, as sent by the backend. */
export type PlanTripTypeOption = {
  /** Value saved on the lead (varchar). */
  value: string;
  /** Text shown to the customer. */
  label: string;
  /** Not used by the form any more: the drop date is shown and required for every trip type. Kept so the backend list shape does not change. */
  needsReturnDate: boolean;
};

/**
 * Customer-facing status of a trip request. Only "received" exists
 * for now: the customer sees "Our travel expert will call you" until
 * a quotation is sent, and the quotation then shows in the list.
 */
export type TripRequestStatus = 'received';

export type CustomerTripRequest = {
  id: string;
  /**
   * Enquiry number shown to the customer, e.g. ENQ-2026-00124.
   * Built from the Pinaak lead id, so presales finds it as Lead #124.
   */
  requestNumber: string;
  tripType: string;
  tripTypeLabel: string;
  pickupCity: string;
  dropCity: string;
  /** Pickup date and time, ISO string. */
  pickupAt: string;
  /** Drop date (required for every trip type), ISO string. Field name stays `returnAt` to match the lead's data. */
  returnAt: string | null;
  passengers: number;
  notes: string | null;
  status: TripRequestStatus;
  /** When the customer submitted it, ISO string. */
  createdAt: string;
};

/** What the Plan a Trip form submits. */
export type PlanTripInput = Omit<
  CustomerTripRequest,
  'id' | 'requestNumber' | 'status' | 'createdAt'
>;
