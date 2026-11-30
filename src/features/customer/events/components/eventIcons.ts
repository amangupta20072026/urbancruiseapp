/**
 * Event type icon keys → lucide icons. Unknown keys fall back to
 * PartyPopper, so a new type from a newer backend never breaks an
 * older app.
 */
import type React from 'react';
import {
  Briefcase,
  Ellipsis,
  GraduationCap,
  Heart,
  PartyPopper,
  Presentation,
  Trophy,
} from 'lucide-react-native';

import type { EventTypeIconKey } from '../types';

export type EventIconComponent = React.ComponentType<{
  size?: number;
  color?: string;
  strokeWidth?: number;
}>;

const ICONS: Record<EventTypeIconKey, EventIconComponent> = {
  wedding: Heart,
  corporate: Briefcase,
  conference: Presentation,
  school: GraduationCap,
  sports: Trophy,
  other: Ellipsis,
};

export function eventIcon(key: string): EventIconComponent {
  return (ICONS as Record<string, EventIconComponent>)[key] ?? PartyPopper;
}
