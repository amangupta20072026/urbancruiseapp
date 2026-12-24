/**
 * ------------------------------------------------------------------
 * API Endpoints — Central Registry
 * ------------------------------------------------------------------
 * Every URL in the app lives here. Feature code calls these
 * functions — never builds URL strings inline.
 * ------------------------------------------------------------------
 */

import type {
  BookingId,
  EnquiryId,
  PaymentId,
  QuotationId,
  TripId,
  VendorId,
  VehicleId,
  DriverId,
} from '@app-types/ids';

export const endpoints = {
  // Public server-driven config (no session needed). /config/app is
  // read by the bootstrap step in app/bootstrap/steps/appConfig.ts.
  config: {
    /** Vehicle brochure catalog: YouTube ids, grouping, specs. */
    brochures: () => '/config/brochures',
    /**
     * Spiritual tour catalog: the tours, their region, places and
     * card photography. Public and cached like brochures, so ops can
     * add a tour with a backend deploy and no app release.
     */
    spiritualTours: () => '/config/spiritual-tours',
    /**
     * Fleet catalog: categories and vehicles, each with a photo path
     * served by the same backend under /config/fleet/images/. Public and
     * cached like brochures, so ops can change a seat range or a photo
     * with a backend deploy and no app release.
     */
    fleet: () => '/config/fleet',
    /** Plan a Trip company page: offices, cities, social links, pictures. */
    companyProfile: () => '/config/company-profile',
  },

  auth: {
    requestOtp: () => '/auth/otp/request',
    verifyOtp: () => '/auth/otp/verify',
    refresh: () => '/auth/refresh',
    logout: () => '/auth/logout',
    me: () => '/auth/me',
    customerOnboard: () => '/auth/customer/onboard',
    /**
     * UC staff device security (MPIN + fingerprint). Every call sends
     * the refresh token in the body, never a bearer token, so all are
     * listed in publicEndpoints.ts.
     */
    uc: {
      challenge: () => '/auth/uc/challenge',
      securityStatus: () => '/auth/uc/security-status',
      registerDevice: () => '/auth/uc/device',
      enableBiometric: () => '/auth/uc/biometric/enable',
      disableBiometric: () => '/auth/uc/biometric/disable',
      unlockMpin: () => '/auth/uc/unlock/mpin',
      unlockBiometric: () => '/auth/uc/unlock/biometric',
      changeMpin: () => '/auth/uc/mpin/change',
    },
  },

  customer: {
    enquiries: {
      list: () => '/customer/enquiries',
      detail: (id: EnquiryId) => `/customer/enquiries/${id}`,
    },
    quotations: {
      list: () => '/customer/quotations',
      detail: (id: QuotationId) => `/customer/quotations/${id}`,
      confirm: (id: QuotationId) => `/customer/quotations/${id}/confirm`,
      addRemark: (id: QuotationId) => `/customer/quotations/${id}/remarks`,
    },
    bookings: {
      list: () => '/customer/bookings',
      detail: (id: BookingId) => `/customer/bookings/${id}`,
      acknowledge: (id: BookingId) => `/customer/bookings/${id}/acknowledge`,
      requestModification: (id: BookingId) =>
        `/customer/bookings/${id}/modifications`,
      passengers: (id: BookingId) => `/customer/bookings/${id}/passengers`,
    },
    trips: {
      live: (id: TripId) => `/customer/trips/${id}/live`,
    },
    payments: {
      summary: (id: BookingId) => `/customer/bookings/${id}/payments`,
      pay: (id: BookingId) => `/customer/bookings/${id}/payments/pay`,
      gstInvoice: (id: BookingId) =>
        `/customer/bookings/${id}/payments/invoice`,
      /** Financial-ledger list for the Payments tab. */
      list: () => '/customer/payments',
      /** One payment entry — powers PaymentDetailSheet. */
      detail: (id: PaymentId) => `/customer/payments/${id}`,
      /** PDF invoice for a paid entry. */
      invoiceFile: (id: PaymentId) => `/customer/payments/${id}/invoice`,
      /** PDF proof-of-attempt for a failed entry. */
      failureReceipt: (id: PaymentId) => `/customer/payments/${id}/receipt`,
    },

    /**
     * Post-trip feedback. `submit` is idempotent — the backend keys
     * on (bookingId, userId) so a retry of a failed submit does not
     * create a duplicate record. `list` powers the "My Feedback" tab.
     * `eligible` returns just the completed-trip projection used by
     * the "Select a Booking" list; the same data lives in bookings
     * but the ops team wants to be able to change eligibility rules
     * (grace window, no-show handling) without touching bookings.
     */
    feedback: {
      submit: (id: BookingId) => `/customer/bookings/${id}/feedback`,
      list: () => '/customer/feedback',
      eligible: () => '/customer/feedback/eligible',
    },
  },

  vendor: {
    dashboard: {
      /** VendorDashboardData: greeting, stats, vehicle status, recent bookings. */
      summary: () => '/vendor/dashboard',
      /** BookingTrend, params { days }. Booking counts only, no money. */
      trend: () => '/vendor/dashboard/trend',
    },
    assignments: {
      list: () => '/vendor/assignments',
      accept: (id: BookingId) => `/vendor/assignments/${id}/accept`,
      reject: (id: BookingId) => `/vendor/assignments/${id}/reject`,
    },
    vehicles: {
      list: () => '/vendor/vehicles',
      create: () => '/vendor/vehicles',
      detail: (id: VehicleId) => `/vendor/vehicles/${id}`,
      availability: (id: VehicleId) => `/vendor/vehicles/${id}/availability`,
    },
    drivers: {
      list: () => '/vendor/drivers',
      create: () => '/vendor/drivers',
      approve: (id: DriverId) => `/vendor/drivers/${id}/approve`,
    },
    trips: {
      list: () => '/vendor/trips',
      assignVehicle: (id: TripId) => `/vendor/trips/${id}/vehicle`,
      changeVehicle: (id: TripId) =>
        `/vendor/trips/${id}/vehicle/change-request`,
    },
    payments: {
      customerCollected: () => '/vendor/payments/customer-collected',
      payout: () => '/vendor/payments/payouts',
    },
  },

  driver: {
    trips: {
      list: () => '/driver/trips',
      detail: (id: TripId) => `/driver/trips/${id}`,
      acknowledge: (id: TripId) => `/driver/trips/${id}/acknowledge`,
      decline: (id: TripId) => `/driver/trips/${id}/decline`,
      submitOtp: (id: TripId) => `/driver/trips/${id}/otp`,
      startLeg: (id: TripId, leg: number) =>
        `/driver/trips/${id}/legs/${leg}/start`,
      endLeg: (id: TripId, leg: number) =>
        `/driver/trips/${id}/legs/${leg}/end`,
    },
    profile: () => '/driver/profile',
    registration: () => '/driver/registration',
  },

  uc: {
    /**
     * Which dashboard this staff member gets. Resolved by the SERVER from
     * the Saarthi department / sub-department / access role, read fresh on
     * each call so an HR change applies at once. The app uses the value to
     * choose a screen and nothing else — it never sends it back, and no
     * endpoint authorises anything from it.
     */
    workspace: () => '/uc/workspace',
    customers: {
      list: () => '/uc/customers',
      detail: (id: string) => `/uc/customers/${id}`,
    },
    enquiries: {
      list: () => '/uc/enquiries',
      create: () => '/uc/enquiries',
    },
    quotations: {
      list: () => '/uc/quotations',
      create: (enquiryId: EnquiryId) => `/uc/enquiries/${enquiryId}/quotations`,
    },
    /** All bookings across all customers (UC Bookings tab). */
    bookings: {
      list: () => '/uc/bookings',
    },
    /** All trips across all customers (UC Trips tab). One per booking. */
    trips: {
      list: () => '/uc/trips',
    },
    assignments: {
      assign: (bookingId: BookingId) => `/uc/bookings/${bookingId}/assign`,
      approveVehicleChange: (tripId: TripId) =>
        `/uc/trips/${tripId}/vehicle-change/approve`,
    },
    vendors: {
      list: () => '/uc/vendors',
      approve: (id: VendorId) => `/uc/vendors/${id}/approve`,
    },
    staff: {
      list: () => '/uc/staff',
      detail: (id: string) => `/uc/staff/${id}`,
    },
    /**
     * Caller ID: every customer, vendor, driver and UC staff number, for
     * the card shown on incoming calls. Send the stored version as
     * If-None-Match; 304 means nothing changed. 403 CALLER_ID_REVOKED
     * means delete the list (features/uc/callerId/sync.ts).
     */
    callerId: {
      /** Customers only. Kept for older app builds; this build uses `contacts`. */
      snapshot: () => '/uc/caller-id/snapshot',
      /** Customers, vendors, drivers and active UC staff (24 Nov 2026). */
      contacts: () => '/uc/caller-id/contacts',
    },
    drivers: {
      list: () => '/uc/drivers',
      detail: (id: DriverId) => `/uc/drivers/${id}`,
    },
    finance: {
      payins: () => '/uc/finance/payins',
      payouts: () => '/uc/finance/payouts',
    },
  },

  notifications: {
    list: () => '/notifications',
    markRead: (id: string) => `/notifications/${id}/read`,
    markAllRead: () => '/notifications/read-all',

    // FCM device-token registry. Backend upserts on register (one row
    // per user+device) and hard-deletes on unregister so a stale token
    // never receives another push after logout.
    tokens: {
      register: () => '/notifications/tokens',
      unregister: (deviceId: string) =>
        `/notifications/tokens/${encodeURIComponent(deviceId)}`,
    },
  },

  // App-level support surfaces (topic FAQs + free-text feedback).
  // The FAQ helpful-vote and topic-FAQ list endpoints are TODO —
  // add them here in the same shape when they ship.
  support: {
    // Non-booking-scoped app feedback from the "Feedback &
    // Suggestions" topic screen. Multipart when screenshots are
    // attached, JSON otherwise. Server dedupes by Idempotency-Key.
    feedback: () => '/support/feedback',
  },
} as const;
