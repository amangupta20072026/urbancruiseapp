// src/navigation/types.ts
import type { NavigatorScreenParams } from '@react-navigation/native';
import type { BookingId, QuotationId, TripId } from '@app-types/ids';
import type { UserRole } from '@rbac/roles';
import type { SharedScreensFor } from '@rbac/screenAccess';
import type { VehicleTierKey } from '@features/customer/quotations/vehicleTierOptions';
import type { UcTripStatusFilter } from '@features/uc/trips/types';
// Value import (not `import type`) — the tab param list types below use
// `[MORE_ROUTE_NAME]` as a computed key so that renaming the constant
// is a single-point-of-truth change caught by TypeScript everywhere.
import { MORE_ROUTE_NAME } from './tabs/shared/routeNames';

/* ---------------------- Root ---------------------- */
export type RootStackParamList = {
  SplashIntro: undefined;
  OnboardingFlow: NavigatorScreenParams<OnboardingParamList>;
  AuthFlow: NavigatorScreenParams<AuthParamList>;
  CustomerFlow: NavigatorScreenParams<CustomerStackParamList>;
  VendorFlow: NavigatorScreenParams<VendorStackParamList>;
  DriverFlow: NavigatorScreenParams<DriverStackParamList>;
  UcFlow: NavigatorScreenParams<UcStackParamList>;
  /** UC staff: set the MPIN right after an OTP login. */
  UcSetupFlow: undefined;
  /** UC staff: unlock needed while the app is open (24 h rule). */
  UcLock: undefined;
};

/* -------------------- Onboarding -------------------- */
// SplashIntro is now handled at the ROOT level (bootstrap gate),
// not inside OnboardingFlow.
export type OnboardingParamList = {
  Onboarding: undefined;
};

/* --------------------- Auth ------------------------- */
export type AuthParamList = {
  Login: { role: UserRole };
  OtpVerify: {
    role: UserRole;
    phone: string;
    /** Handle returned by /auth/otp/request; echoed back on verify. */
    requestId?: string;
    /** Server-suggested resend cooldown; overrides RESEND_SECONDS if present. */
    resendAfterSeconds?: number;
    /**
     * Delivery channel the server used. Currently always `'sms'` —
     * kept as a union type for forward compatibility.
     */
    channel?: 'sms';
    /**
     * True when the number matched a QA test mobile and the server
     * did not dispatch a real OTP. The screen shows a hint so QA
     * enters the fixed test code.
     */
    testMode?: boolean;
  };
  /**
   * New customer only: /auth/otp/verify returned
   * 'onboarding_required'. The token is single-use, bound to this
   * device, and expires after `expiresInSeconds`. Kept in navigation
   * state (memory only, never persisted).
   */
  CustomerProfileSetup: {
    onboardingToken: string;
    expiresInSeconds: number;
    /** 10-digit verified mobile, display only (never sent again). */
    phone: string;
  };
  Support: undefined;
};

/* ------------------ Shared screens ------------------ */
/**
 * Screens built once and reused by several roles. WHICH roles get
 * each one is decided only by `SCREEN_ACCESS` in
 * src/rbac/screenAccess.ts; each role's ParamList below picks up its
 * share through `SharedParamsFor<role>`, and the navigators register
 * the same set through `renderSharedScreens`. All take no params.
 */
export type SharedStackParamList = {
  Settings: undefined;
  /**
   * Contact card (phone / WhatsApp / email). Also registered in the
   * Auth stack for the login screen's "Contact Support" link.
   */
  Support: undefined;
  AboutUrbanCruise: undefined;
  /** Signed-in user's own profile; data comes from the access token. */
  Profile: undefined;
  /** Signed-in user's own inbox; the backend scopes it by token. */
  NotificationCentre: undefined;
  /**
   * Rich "Help & Support" hub: contact channels + topic tiles. The
   * tiles shown are filtered by role with the same access table.
   */
  HelpSupport: undefined;
  /**
   * Per-topic help screens opened from HelpSupport tiles.
   * FeedbackHelp is a submission form, not an FAQ list.
   */
  QuotationHelp: undefined;
  BookingHelp: undefined;
  PaymentsHelp: undefined;
  AccountHelp: undefined;
  SafetyHelp: undefined;
  FeedbackHelp: undefined;
  /** Per-channel notification toggles, reached from Settings. */
  NotificationPreferences: undefined;
};

/** The shared screens role `R` has, as ParamList entries. */
export type SharedParamsFor<R extends UserRole> = Pick<
  SharedStackParamList,
  SharedScreensFor<R>
>;

/* ------------------ Customer stack ------------------ */
export type CustomerStackParamList = {
  CustomerTabs: NavigatorScreenParams<CustomerTabParamList>;
  // "Plan your next journey" flow (customer-initiated enquiry).
  // RequestQuotation → QuotationSuccess uses navigation.replace()
  // so pressing Back from success does not return to a completed form.
  // In this pass QuotationSuccess.requestId is a client-generated
  // placeholder; once /customer/enquiries is wired, the same param
  // will carry the server's enquiry id — no route-shape change.
  RequestQuotation: undefined;
  QuotationSuccess: { requestId: string };
  /**
   * The in-app Spiritual Tours catalog, opened from the "Spiritual Tours"
   * tile on Customer Home. Customer-only, so it lives here rather than in
   * SharedStackParamList.
   */
  SpiritualTours: undefined;
  /**
   * One tour from that catalog. `tourId` is the catalog's slug (e.g.
   * "char-dham-yatra"), NOT an index: the screen looks it up in the same
   * cached catalog the list used, so an id that ops has since removed
   * shows a "no longer listed" state rather than the wrong tour.
   */
  SpiritualTourDetail: { tourId: string };
  /**
   * Three brand images (5 s each) shown before QuotationDetail for
   * Pending / Accepted quotations. Takes exactly the QuotationDetail
   * params and forwards them via `replace` when done. Open it through
   * `useOpenQuotationDetail` (in-app) or a deep link — never directly.
   */
  QuotationHighlights: CustomerStackParamList['QuotationDetail'];
  QuotationDetail: {
    quotationId: QuotationId;
    /**
     * When true, the QuotationDetail screen auto-presents its
     * ContinueToBookingSheet on landing. Used by the Payments tab's
     * pending-payment "Pay Now" CTA — tapping it should route the
     * customer straight to the confirm-and-continue sheet for the
     * parent quotation, not just to the quotation screen. Default
     * (undefined / false) = normal open, no sheet.
     */
    openContinueSheet?: boolean;
    /**
     * When true, QuotationDetail auto-presents its NeedChangesSheet on
     * landing. Used by the Quotations list's "Need Changes" button on
     * pending cards. Default (undefined / false) = normal open.
     */
    openNeedChangesSheet?: boolean;
    /**
     * One-shot: select this vehicle option in "Choose Your Vehicle"
     * on arrival. Set by VehicleVideo / CompareVehicles via
     * `popTo('QuotationDetail', …, { merge: true })`; the screen clears
     * it after applying it.
     */
    selectVehicleOptionId?: string;
  };

  // -----------------------------------------------------------------
  // Vehicle brochures (YouTube videos + compare). Reached from
  // QuotationDetail and from Home's "Explore our fleet".
  // -----------------------------------------------------------------
  /**
   * Grouped list: vehicle type → seater → tier. From a pending
   * quotation it can hand "Select this vehicle" on to VehicleVideo.
   * `browseOnly: true` (accepted / expired quotations, whose vehicle is
   * locked in) never offers Select — the list is for looking only.
   * No params / no `quotationId` (Home's "Explore our fleet") is
   * browse-only too: there is no quotation to select into.
   */
  VehicleBrochures:
    | { quotationId?: QuotationId; browseOnly?: boolean }
    | undefined;
  /**
   * One brochure's videos and facilities. `select` is present only
   * when exactly one vehicle option of a pending quotation is being
   * viewed; it shows the price and the "Select this vehicle" CTA.
   */
  VehicleVideo: {
    groupKey: string;
    tier: VehicleTierKey;
    select?: { quotationId: QuotationId; optionId: string };
  };
  /** Every vehicle option side by side; `focusOptionId` is highlighted. */
  CompareVehicles: { quotationId: QuotationId; focusOptionId: string };

  // -----------------------------------------------------------------
  // Fleet catalog (from Plan a Trip's "Our fleet"). Photos and text come
  // from GET /config/fleet.
  // -----------------------------------------------------------------
  /** Our Fleet: one card per category with a row of vehicle photos. */
  FleetCatalog: undefined;
  /** The vehicles of one category (opened from a category or "+N More"). */
  FleetCategory: { categoryId: string };
  /** One vehicle: photo, amenities, about, features and ideal-for. */
  FleetVehicle: { vehicleId: string };

  /** Booking Details for one trip. `tripId` omitted → the booking's
   *  first trip (one-trip bookings, deep links). */
  BookingDetail: { bookingId: BookingId; tripId?: TripId };
  /** Every trip of a booking that has more than one trip. */
  BookingTrips: { bookingId: BookingId };
  Feedback: { bookingId: BookingId };
  // General customer feedback (from More sheet — no booking scope).
  // Distinct from booking-scoped `Feedback` above.
  CustomerFeedback: undefined;
  Referrals: undefined;
} & SharedParamsFor<'customer'>;

export type CustomerTabParamList = {
  Home: undefined;
  Quotations: undefined;
  Bookings: undefined;
  Payments: undefined;
  [MORE_ROUTE_NAME]: undefined;
};

/* ------------------- Vendor stack ------------------- */
export type VendorStackParamList = {
  VendorTabs: NavigatorScreenParams<VendorTabParamList>;
} & SharedParamsFor<'vendor'>;

export type VendorTabParamList = {
  Dashboard: undefined;
  Bookings: undefined;
  Fleet: undefined;
  Drivers: undefined;
  [MORE_ROUTE_NAME]: undefined;
};

/* ------------------- Driver stack ------------------- */
export type DriverStackParamList = {
  DriverTabs: NavigatorScreenParams<DriverTabParamList>;
} & SharedParamsFor<'driver'>;

export type DriverTabParamList = {
  Home: undefined;
  MyTrips: undefined;
  Emergency: undefined;
  Earnings: undefined;
  [MORE_ROUTE_NAME]: undefined;
};

/* --------------------- UC stack --------------------- */
export type UcStackParamList = {
  UcTabs: NavigatorScreenParams<UcTabParamList>;
  /**
   * Bottom tabs for the 'general' workspace (Finance, IT, HR,
   * Digital Marketing, unset). UcNavigator registers exactly one of
   * UcTabs / UcWorkplaceTabs as its initial route, decided by
   * GET /api/v1/uc/workspace.
   */
  UcWorkplaceTabs: NavigatorScreenParams<UcWorkplaceTabParamList>;
  CustomersList: undefined;
  CustomerDetail: { customerId: string };

  // More-sheet destinations. Some bodies are still the shared
  // ComingSoon component; real screens land in `features/uc/<domain>/`
  // without touching the navigator wiring.
  VendorsList: undefined;
  Payments: undefined;
  DriversList: undefined;
  Performance: undefined;

  /**
   * Directory hub — hosts the Customers / Vendors / UC Staff / Drivers
   * top tabs. Replaces the four separate More-sheet entries.
   */
  Directory: undefined;

  /** Settings › Security › Change MPIN. UC only. */
  UcChangeMpin: undefined;
  /** Settings › Caller ID. UC only, Android 10+. */
  UcCallerId: undefined;
} & SharedParamsFor<'uc'>;

export type UcWorkplaceTabParamList = {
  Dashboard: undefined;
  /** UC staff only — no customers, vendors or drivers. */
  Directory: undefined;
  Performance: undefined;
  [MORE_ROUTE_NAME]: undefined;
};

export type UcTabParamList = {
  Dashboard: undefined;
  Quotations: undefined;
  Bookings: undefined;
  /**
   * `status` opens the tab on that chip (e.g. the dashboard's
   * Upcoming Trips › View All). Applied once, then cleared.
   */
  Trips: { status?: UcTripStatusFilter } | undefined;
  [MORE_ROUTE_NAME]: undefined;
};

/* ================================================================
 * React Navigation global typing
 * ================================================================ */
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
