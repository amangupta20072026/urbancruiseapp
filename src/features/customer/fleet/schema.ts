/**
 * ------------------------------------------------------------------
 * Fleet catalog — response validation
 * ------------------------------------------------------------------
 * Policy (same as the brochure catalog):
 *   - Wrong top-level shape  → FleetCatalogFormatError (the query
 *     fails; screens show their error or hidden state).
 *   - One bad vehicle or category → dropped, the rest load.
 *   - Unknown extra fields   → ignored (forward compatible).
 *   - A bad optional value   → safe default (no photo, empty lists)
 *     instead of dropping the vehicle.
 *   - A category keeps only the vehicles that exist; one left with
 *     none is dropped.
 * ------------------------------------------------------------------
 */
import { z } from 'zod';

import { resolveApiImageUrl } from '@features/shared/utils/apiImageUrl';
import type { FleetCatalog, FleetCategory, FleetVehicle } from './types';

/** Thrown when the response is not a fleet catalog at all. */
export class FleetCatalogFormatError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'FleetCatalogFormatError';
  }
}

const Text = z.string().trim().min(1);

/** A list that drops the entries that do not match, instead of failing. */
function lenientList<T extends z.ZodType>(item: T) {
  return z
    .array(z.unknown())
    .catch([])
    .transform(entries =>
      entries.flatMap(entry => {
        const parsed = item.safeParse(entry);
        return parsed.success ? [parsed.data as z.output<T>] : [];
      }),
    );
}

const Labelled = z.object({ icon: Text, label: Text });

const VehicleSchema = z.object({
  id: Text,
  categoryId: Text,
  name: Text,
  summary: z.string().trim().catch(''),
  seats: z.string().trim().catch(''),
  imagePath: z.string().nullable().catch(null),
  about: z.string().trim().catch(''),
  amenities: lenientList(Labelled),
  features: lenientList(Text),
  idealFor: lenientList(Labelled),
});

const CategorySchema = z.object({
  id: Text,
  title: Text,
  types: z.string().trim().catch(''),
  seats: z.string().trim().catch(''),
  vehicleIds: lenientList(Text),
  heroVehicleIds: lenientList(Text),
});

const RootSchema = z.object({
  categories: z.array(z.unknown()),
  vehicles: z.array(z.unknown()),
  // Missing on an older backend: the strip is simply hidden.
  trustPoints: lenientList(Labelled),
});

/** Most photos a category card shows. */
const MAX_HERO = 2;

export type ParsedFleetCatalog = FleetCatalog & {
  /** Vehicles and categories that were dropped for being invalid. */
  droppedCount: number;
};

export function parseFleetCatalog(raw: unknown): ParsedFleetCatalog {
  const root = RootSchema.safeParse(raw);
  if (!root.success) {
    throw new FleetCatalogFormatError(
      'Fleet catalog must be an object with `categories` and `vehicles` arrays',
    );
  }

  let droppedCount = 0;

  const vehicles = new Map<string, FleetVehicle>();
  for (const entry of root.data.vehicles) {
    const parsed = VehicleSchema.safeParse(entry);
    if (!parsed.success) {
      droppedCount += 1;
      continue;
    }
    const v = parsed.data;
    if (vehicles.has(v.id)) continue; // duplicate id: first one wins
    vehicles.set(v.id, {
      id: v.id,
      categoryId: v.categoryId,
      name: v.name,
      summary: v.summary,
      seats: v.seats,
      imageUrl: resolveApiImageUrl(v.imagePath),
      about: v.about,
      amenities: v.amenities,
      features: v.features,
      idealFor: v.idealFor,
    });
  }

  const categories: FleetCategory[] = [];
  const seenCategories = new Set<string>();
  for (const entry of root.data.categories) {
    const parsed = CategorySchema.safeParse(entry);
    if (!parsed.success) {
      droppedCount += 1;
      continue;
    }
    const c = parsed.data;
    if (seenCategories.has(c.id)) continue;
    seenCategories.add(c.id);

    const own = c.vehicleIds.flatMap(id => {
      const v = vehicles.get(id);
      return v ? [v] : [];
    });
    if (own.length === 0) {
      droppedCount += 1;
      continue;
    }

    const heroes = c.heroVehicleIds
      .flatMap(id => own.filter(v => v.id === id))
      .slice(0, MAX_HERO);

    categories.push({
      id: c.id,
      title: c.title,
      types: c.types,
      seats: c.seats,
      vehicles: own,
      heroVehicles: heroes.length > 0 ? heroes : own.slice(0, MAX_HERO),
    });
  }

  return { categories, trustPoints: root.data.trustPoints, droppedCount };
}
