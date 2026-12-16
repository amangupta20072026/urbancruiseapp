/**
 * ------------------------------------------------------------------
 * Company profile — the "Know Urban Cruise" content on Plan a Trip
 * ------------------------------------------------------------------
 * Shaped like a future backend response (GET /config/company-profile)
 * so wiring the backend later only changes where the data comes
 * from (see useCompanyProfile), not the screen.
 *
 * RULES FOR THE FUTURE BACKEND (same as the other /config payloads):
 *   - Add fields freely; never rename or remove one once the backend
 *     ships (old apps read them). Until then this is app-only dummy
 *     data and can still change.
 *   - Icons and colours are string keys, not components or hex. The
 *     app maps known keys and falls back for unknown ones, so the
 *     backend can add a new key without breaking old apps.
 *   - Images: today they are bundled app images. When the backend
 *     sends them they become `{ uri: 'https://…' }` — the same
 *     `ImageSourcePropType` the components already take.
 * ------------------------------------------------------------------ */
import type { ImageSourcePropType } from 'react-native';

/** Icon keys the app knows. Unknown keys fall back to a default. */
export type CompanyIconKey =
  // Slides
  | 'star'
  | 'city'
  | 'company'
  // How it works
  | 'plan'
  | 'call'
  | 'celebrate'
  // Features
  | 'vehicle'
  | 'support'
  | 'pricing'
  | 'driver'
  | 'cleaning'
  | 'no_cancel'
  // Fleet
  | 'car'
  | 'suv'
  | 'luxury'
  | 'van'
  | 'traveller'
  | 'minibus'
  | 'bus';

/**
 * Colour family for an icon bubble. Unknown values fall back to
 * 'green'. Mapped to theme colours in components/companyTones.ts.
 */
export type CompanyTone = 'green' | 'amber' | 'blue' | 'orange' | 'purple';

/**
 * Top of the screen: big title and a one-line subtitle. The brand
 * name and tagline come from the logo image itself
 * (ucwithdesignandtext.png), so they are not text fields here.
 */
export type CompanyHeader = {
  title: string;
  subtitle: string;
};

/**
 * One slide of the promo carousel, drawn as a travel ticket:
 * a coloured main part (tag, title, text, "Plan my trip") and a stub
 * on the right with the icon, a big value and its unit.
 */
export type CompanySlide = {
  id: string;
  /** Small caps line at the top, e.g. "Pan-India". */
  tag: string;
  title: string;
  text: string;
  /** Big number on the stub. Display string, never parsed. */
  value: string;
  /** Word under the value, e.g. "cities". */
  unit: string;
  icon: CompanyIconKey | string;
  /** Ticket colour. */
  tone: CompanyTone | string;
  /** Show the "Plan my trip" pill on this slide. */
  showCta: boolean;
};

export type CompanyStep = {
  title: string;
  text: string;
  icon: CompanyIconKey | string;
  tone: CompanyTone | string;
};

/** One tile of the 3 × 2 fleet grid on the page. */
export type CompanyFleetTile = {
  label: string;
  icon: CompanyIconKey | string;
};

export type CompanyFleetGroup = {
  id: string;
  /** Group heading, e.g. "Cars". */
  title: string;
  icon: CompanyIconKey | string;
  /** Vehicle types in this group, e.g. ["Car", "SUV", …]. */
  types: string[];
};

export type CompanyFeature = {
  title: string;
  /** Short line under the title, e.g. "Clean, comfortable, safe". */
  text: string;
  icon: CompanyIconKey | string;
  tone: CompanyTone | string;
};

export type CompanySocialPlatform =
  | 'google'
  | 'facebook'
  | 'instagram'
  | 'linkedin'
  | 'youtube';

export type CompanySocial = {
  platform: CompanySocialPlatform | string;
  /** Display name, e.g. "Google". */
  name: string;
  /** Display string, e.g. "4000+". */
  value: string;
  /** e.g. "Reviews", "Followers". */
  label: string;
  /**
   * Public page opened on tap (https). Null = not tappable. Android
   * and iOS open the platform's app when it is installed.
   */
  url: string | null;
};

/**
 * One company office, shown as a card in "Our offices".
 * Every contact field is optional (null / empty) so a future backend
 * can send an office without, say, an email; the button just hides.
 */
export type CompanyOffice = {
  id: string;
  /** Big line on the card, e.g. "Mumbai". */
  city: string;
  /** Small line under the city, e.g. "Kandivali East". */
  area: string;
  /** Full postal address, shown as written. */
  address: string;
  /** Shows a small "Head office" tag on the card. */
  isHeadOffice: boolean;
  /**
   * Display strings, e.g. "+91 93240 48224". One number calls
   * straight away; two or more ask which number to call (Android
   * shows at most 2, so keep it to 2).
   */
  phones: string[];
  email: string | null;
  /** Office web page (https). Null hides the link. */
  website: string | null;
  /**
   * What Google Maps searches for on "Directions". Usually the
   * address; can be a place name or "lat,lng" for a precise pin.
   */
  mapQuery: string;
  /** Colour of the office icon. */
  tone: CompanyTone | string;
};

/**
 * One row of client logos in the "Trusted by" card. Each lane is its own
 * image (many logos side by side). Lanes slide in opposite directions.
 */
export type CompanyLogoLane = {
  /** Stable key for the lane (React list key). */
  id: string;
  /** One image holding the logos of this lane in a row. */
  image: ImageSourcePropType;
  /** width / height of `image` (needed for remote images). */
  aspectRatio: number;
};

export type CompanyClients = {
  headline: string;
  /** Logo lanes, top to bottom. An empty list hides the card. */
  logoLanes: CompanyLogoLane[];
};

export type CompanyProfile = {
  header: CompanyHeader;
  slides: CompanySlide[];
  steps: CompanyStep[];
  fleet: {
    title: string;
    /** Shown in the "Explore all" sheet. */
    subtitle: string;
    /** The tiles on the page (best kept to 6 for a 3 × 2 grid). */
    featured: CompanyFleetTile[];
    /** Every vehicle type, grouped, for the "Explore all" sheet. */
    groups: CompanyFleetGroup[];
  };
  features: {
    title: string;
    items: CompanyFeature[];
  };
  cities: {
    /** Full title, e.g. "Pan-India in 21 cities". Used by the "View all" sheet and screen readers. */
    title: string;
    /** First line of the banner, e.g. "Pan-India in". The city count follows it. */
    lead: string;
    /** Shown in the banner and in the "View all" sheet. */
    subtitle: string;
    /** Display order. The first 12 show on the page; all of them show in the sheet. */
    names: string[];
    /** City names drawn with the blue highlight (must match `names`). */
    highlighted?: string[];
  };
  social: {
    title: string;
    items: CompanySocial[];
  };
  offices: {
    title: string;
    subtitle: string;
    items: CompanyOffice[];
  };
  clients: CompanyClients;
};
