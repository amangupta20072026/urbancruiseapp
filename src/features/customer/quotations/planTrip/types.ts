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
 * ------------------------------------------------------------------
 */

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
  pickupCity: string;
  dropCity: string;
  /**
   * Pickup date, ISO string (the start of that day). The form asks for
   * no pickup time and no trip type; the travel expert gets both on
   * the call.
   */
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
