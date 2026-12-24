/**
 * Fleet catalog types (GET /config/fleet). The backend owns the content;
 * `icon` is a string key the app maps to its own icon, and an unknown key
 * falls back to a default icon (see icons.ts), so a newer backend never
 * breaks an older app.
 */

export type FleetAmenity = { icon: string; label: string };
export type FleetIdealFor = { icon: string; label: string };

export type FleetTrustPoint = { icon: string; label: string };

export type FleetVehicle = {
  id: string;
  categoryId: string;
  name: string;
  /** One line shown on the list row. */
  summary: string;
  /** Display text, e.g. "9–26 Seater". */
  seats: string;
  /** Absolute photo URL, or null when the photo is missing or invalid. */
  imageUrl: string | null;
  about: string;
  amenities: FleetAmenity[];
  features: string[];
  idealFor: FleetIdealFor[];
};

export type FleetCategory = {
  id: string;
  title: string;
  /** Vehicle types for display, e.g. "Sedan • SUV • MUV". */
  types: string;
  /** Display text for the whole category, e.g. "4–7 Seater". */
  seats: string;
  vehicles: FleetVehicle[];
  /** One or two vehicles whose photos decorate the category card. */
  heroVehicles: FleetVehicle[];
};

export type FleetCatalog = {
  categories: FleetCategory[];
  trustPoints: FleetTrustPoint[];
};
