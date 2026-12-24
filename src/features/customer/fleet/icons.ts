/**
 * Icon keys the backend sends → lucide icons. An unknown key gets a
 * default icon, so a newer backend never breaks an older app.
 */
import {
  Armchair,
  BatteryCharging,
  BedDouble,
  Briefcase,
  CircleCheck,
  Headphones,
  Heart,
  Landmark,
  Luggage,
  MapPin,
  Music,
  Plane,
  ShieldCheck,
  ShowerHead,
  Snowflake,
  Sofa,
  Sun,
  UserCheck,
  Users,
  UsersRound,
} from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';

const AMENITY_ICONS: Readonly<Record<string, LucideIcon>> = {
  ac: Snowflake,
  music: Music,
  charging: BatteryCharging,
  recliner: Armchair,
  luggage: Luggage,
  berth: BedDouble,
  washroom: ShowerHead,
  sunroof: Sun,
  leather: Sofa,
};

const IDEAL_FOR_ICONS: Readonly<Record<string, LucideIcon>> = {
  family: Users,
  group: UsersRound,
  pilgrimage: Landmark,
  corporate: Briefcase,
  wedding: Heart,
  airport: Plane,
  local: MapPin,
};

const TRUST_ICONS: Readonly<Record<string, LucideIcon>> = {
  maintained: ShieldCheck,
  support: Headphones,
  driver: UserCheck,
};

export function amenityIcon(key: string): LucideIcon {
  return AMENITY_ICONS[key] ?? CircleCheck;
}

export function idealForIcon(key: string): LucideIcon {
  return IDEAL_FOR_ICONS[key] ?? CircleCheck;
}

export function trustIcon(key: string): LucideIcon {
  return TRUST_ICONS[key] ?? CircleCheck;
}
