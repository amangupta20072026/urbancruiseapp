/**
 * companyTones — tone keys from the company profile → theme colours.
 *   fg: icon / text colour   bg: the soft bubble behind the icon
 * Unknown tones fall back to green (the brand colour).
 */
import { Colors } from '@theme';

import type { CompanyTone } from '../company';

export type ToneColors = { fg: string; bg: string };

const TONES: Record<CompanyTone, ToneColors> = {
  green: { fg: Colors.primaryDark, bg: Colors.primaryTint },
  amber: { fg: Colors.pending, bg: Colors.warningTint },
  blue: { fg: Colors.completed, bg: Colors.completedTint },
  orange: { fg: Colors.ongoing, bg: Colors.accentTint },
  purple: { fg: Colors.royal, bg: Colors.royalTint },
};

export function toneColors(tone: string): ToneColors {
  return (TONES as Record<string, ToneColors>)[tone] ?? TONES.green;
}
