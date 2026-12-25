/**
 * One card size for the Plan a Trip carousels ("How it works" and
 * "Why Urban Cruise"), so the two sections always match.
 */
import { Spacing } from '@theme';

/** Card width as a share of the carousel width; the rest is the peek. */
const CARD_WIDTH_RATIO = 0.68;
/** Keeps the cards a sensible size on tablets and unfolded phones. */
const CARD_MAX_WIDTH = 300;

export const CARD_GAP = Spacing.xs;
export const CARD_PADDING = Spacing.md;

export function carouselCardWidth(carouselWidth: number): number {
  return Math.min(Math.round(carouselWidth * CARD_WIDTH_RATIO), CARD_MAX_WIDTH);
}
