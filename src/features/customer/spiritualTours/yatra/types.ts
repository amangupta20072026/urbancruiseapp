/**
 * ------------------------------------------------------------------
 * Yatra requests — "Plan a pilgrimage" enquiries (Customer)
 * ------------------------------------------------------------------
 * From the Spiritual Tours tab on Customer Home. The customer picks a
 * tour from the catalog (or "Help me choose"), and a travel advisor
 * calls back with the plan and quotation. The app only creates the
 * enquiry.
 *
 * DUMMY FOR NOW: no backend. Shapes are kept close to a future API so
 * wiring it later only changes the store, not the screens.
 * ------------------------------------------------------------------ */

export type YatraRequestStatus = 'received';

/** What the form collects. */
export type YatraRequestInput = {
  /** Catalog tour id, or null for "Help me choose". */
  tourId: string | null;
  /** Shown back to the customer, e.g. "Char Dham Yatra". */
  tourTitle: string;
  startCity: string;
  /** ISO date (start of day, local). Tours have a fixed length. */
  travelDate: string;
  travellers: number;
  /** Elderly travellers, pickup, hotel preference … */
  notes: string | null;
};

export type CustomerYatraRequest = YatraRequestInput & {
  id: string;
  /** Shown to the customer, e.g. "YTR-2026-00042". */
  requestNumber: string;
  status: YatraRequestStatus;
  createdAt: string;
};
