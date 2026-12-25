/**
 * Validates GET /config/company-profile.
 *   - A missing section or wrong shape fails the query (error view).
 *   - One bad list entry is dropped, the rest load.
 *   - Unknown extra fields are ignored.
 */
import { z } from 'zod';

import { resolveApiImageUrl } from '@features/shared/utils/apiImageUrl';

import type { CompanyProfile } from './types';

const Text = z.string().trim().min(1);
const Link = z
  .string()
  .regex(/^https:\/\//)
  .nullable()
  .catch(null);

function lenientList<T extends z.ZodType>(item: T) {
  return z.array(z.unknown()).transform(entries =>
    entries.flatMap(entry => {
      const parsed = item.safeParse(entry);
      return parsed.success ? [parsed.data as z.output<T>] : [];
    }),
  );
}

/** A picture path from the backend → an image source. Bad path = entry dropped. */
const Picture = z.string().transform((path, ctx) => {
  const uri = resolveApiImageUrl(path);
  if (uri === null) {
    ctx.addIssue({ code: 'custom', message: 'bad image path' });
    return z.NEVER;
  }
  return { uri };
});
const Ratio = z.number().positive();
const heading = { title: Text, subtitle: Text };

const ProfileSchema = z.object({
  header: z.object(heading),
  slides: lenientList(
    z.object({ id: Text, title: Text, text: Text, icon: Text, tint: Text }),
  ),
  steps: lenientList(
    z.object({ title: Text, text: Text, image: Picture, aspectRatio: Ratio }),
  ),
  features: z.object({
    title: Text,
    items: lenientList(
      z.object({
        title: Text,
        image: Picture,
        aspectRatio: Ratio,
        points: lenientList(Text),
      }),
    ),
  }),
  cities: z.object({
    ...heading,
    lead: Text,
    names: lenientList(Text),
    highlighted: lenientList(Text).optional(),
  }),
  social: z.object({
    ...heading,
    items: lenientList(
      z.object({
        platform: Text,
        name: Text,
        value: Text,
        label: Text,
        url: Link,
      }),
    ),
  }),
  offices: z.object({
    ...heading,
    items: lenientList(
      z.object({
        id: Text,
        city: Text,
        area: Text,
        address: Text,
        isHeadOffice: z.boolean(),
        phones: lenientList(Text),
        email: Text.nullable().catch(null),
        website: Link,
        mapQuery: Text,
        tone: Text,
      }),
    ),
  }),
  clients: z.object({
    headline: Text,
    logoLanes: lenientList(
      z.object({ id: Text, image: Picture, aspectRatio: Ratio }),
    ),
  }),
});

export function parseCompanyProfile(raw: unknown): CompanyProfile {
  return ProfileSchema.parse(raw);
}
