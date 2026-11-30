/**
 * companyTones — tone keys from the company profile → theme colours.
 *   fg:    icon / text colour on the soft background
 *   bg:    the soft bubble or panel behind an icon
 *   solid: a strong fill that white text can sit on (ticket cards)
 * Unknown tones fall back to green (the brand colour).
 */
import { Colors } from '@theme';

import type { CompanyTone } from '../company';

export type ToneColors = { fg: string; bg: string; solid: string };

/**
 * Darker amber for white text: the theme's amber (Colors.pending,
 * #F59E0B) is too light for white text to read on.
 */
const AMBER_SOLID = '#B45309';

const TONES: Record<CompanyTone, ToneColors> = {
  green: {
    fg: Colors.primaryDark,
    bg: Colors.primaryTint,
    solid: Colors.primaryDark,
  },
  amber: { fg: AMBER_SOLID, bg: Colors.warningTint, solid: AMBER_SOLID },
  blue: {
    fg: Colors.completed,
    bg: Colors.completedTint,
    solid: Colors.completed,
  },
  orange: { fg: Colors.ongoing, bg: Colors.accentTint, solid: Colors.ongoing },
  purple: { fg: Colors.royal, bg: Colors.royalTint, solid: Colors.royal },
};

export function toneColors(tone: string): ToneColors {
  return (TONES as Record<string, ToneColors>)[tone] ?? TONES.green;
}
