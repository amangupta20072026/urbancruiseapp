/**
 * ------------------------------------------------------------------
 * cardStyle — the one card look used across Plan a Trip
 * ------------------------------------------------------------------
 * Every card on the screen (Talk to us, How it works, fleet tiles,
 * features, offices, social, trusted logos) takes its surface from
 * here, so radius, edge and shadow cannot drift apart.
 *
 *   cardSurface   white card, 24 pt corners, hairline edge and a soft
 *                 lift. It does NOT clip its children: iOS cuts a
 *                 shadow off when `overflow: 'hidden'` sits on the same
 *                 view. A card that must clip (a sliding logo strip)
 *                 puts the clip on an inner view — see TrustedLogos.
 *   tileSurface   the smaller version for grid tiles and carousel
 *                 cards (20 pt corners).
 *   iconTile(n)   rounded-square icon holder of n × n pt. Corners are
 *                 32 % of the size, so every tile keeps the same shape
 *                 at any size.
 * ------------------------------------------------------------------ */
import type { ViewStyle } from 'react-native';

import { Colors, Radius, Shadows } from '@theme';

/** Corner radius of a full-width card. */
export const CARD_RADIUS = Radius.xxl;
/** Corner radius of a tile or carousel card. */
export const TILE_RADIUS = Radius.xl;

/**
 * Soft lift under a card. Built from the theme's `Shadows.xs` and
 * softened for a flat, modern look. Android draws the shadow from
 * `elevation`; iOS from the shadow* fields.
 */
const SOFT_SHADOW: ViewStyle = {
  ...Shadows.xs,
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.06,
  shadowRadius: 12,
  elevation: 2,
};

export const cardSurface: ViewStyle = {
  backgroundColor: Colors.surface,
  borderRadius: CARD_RADIUS,
  borderWidth: 1,
  borderColor: Colors.borderLight,
  ...SOFT_SHADOW,
};

export const tileSurface: ViewStyle = {
  backgroundColor: Colors.surface,
  borderRadius: TILE_RADIUS,
  borderWidth: 1,
  borderColor: Colors.borderLight,
  ...SOFT_SHADOW,
};

/** Rounded-square holder for an icon. Add a backgroundColor. */
export function iconTile(size: number): ViewStyle {
  return {
    width: size,
    height: size,
    borderRadius: Math.round(size * 0.32),
    alignItems: 'center',
    justifyContent: 'center',
  };
}
