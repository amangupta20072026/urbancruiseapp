/**
 * ------------------------------------------------------------------
 * companyIcons — icon keys from the company profile → lucide icons
 * ------------------------------------------------------------------
 * The profile sends icon KEYS (strings) so a future backend can pick
 * icons without an app update. Unknown keys fall back to BadgeCheck,
 * so a new key from a newer backend never breaks an older app.
 * ------------------------------------------------------------------ */
import type React from 'react';
import {
  BadgeCheck,
  Building2,
  Bus,
  BusFront,
  CalendarCheck2,
  CalendarDays,
  Car,
  CarFront,
  Caravan,
  Gem,
  Handshake,
  Headset,
  PartyPopper,
  PhoneCall,
  ReceiptText,
  SprayCan,
  Star,
  UserRoundCheck,
  Van,
  Wrench,
} from 'lucide-react-native';

import type { CompanyIconKey } from '../company';

export type CompanyIconComponent = React.ComponentType<{
  size?: number;
  color?: string;
  strokeWidth?: number;
  fill?: string;
}>;

const ICONS: Record<CompanyIconKey, CompanyIconComponent> = {
  star: Star,
  city: Building2,
  company: Handshake,
  plan: CalendarDays,
  call: PhoneCall,
  celebrate: PartyPopper,
  vehicle: Wrench,
  support: Headset,
  pricing: ReceiptText,
  driver: UserRoundCheck,
  cleaning: SprayCan,
  no_cancel: CalendarCheck2,
  car: CarFront,
  suv: Car,
  luxury: Gem,
  van: Van,
  traveller: Caravan,
  minibus: Bus,
  bus: BusFront,
};

export function companyIcon(key: string): CompanyIconComponent {
  return (ICONS as Record<string, CompanyIconComponent>)[key] ?? BadgeCheck;
}
