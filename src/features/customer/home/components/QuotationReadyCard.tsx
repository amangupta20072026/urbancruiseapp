/**
 * ------------------------------------------------------------------
 * QuotationReadyCard (compact · midnight-indigo hero)
 * ------------------------------------------------------------------
 * Hero card on the Home screen when the customer has an active
 * quotation. Same row layout as the Quotations list card, but
 * shorter:
 *
 *   ┌────────────────────────────────────────────────────────┐
 *   │ [◷ Pending] [⇄ Round Trip]           Quotation ID      │
 *   │                                  QU-2026-640318   ⧉    │
 *   │ (📄) Your quotation is ready!                           │
 *   │ 📍 Pune  →  📍 Pune                                      │
 *   │ 📅 22 Oct – 26 Oct 2026  ◷ 2 Days  👥 4 Passengers      │
 *   │ [           Review Quotation  →            ]            │
 *   └────────────────────────────────────────────────────────┘
 *
 * TWO DIFFERENT STATUSES
 *   - `approvalStatus` (top-left pill): the customer's side.
 *   - `status` (headline + icon): ours — "ready" or "being prepared"
 *     (amber, disabled "In Progress" button).
 *
 * LOOK
 *   Deep indigo gradient + gold accents, so the hero stands apart
 *   from the green used everywhere else on Home. All colours live
 *   in the palette block below — change them there only. Status
 *   pills stay light (tinted) so they pop on the dark surface.
 *
 * DATES AND DAYS
 *   Dates, days and passengers share ONE row (wraps only on very
 *   narrow screens). Dates drop the repeated year when both dates
 *   are in the same year. `durationDays` is the billed-day count
 *   from the backend — never counted from the dates here.
 * ------------------------------------------------------------------ */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';
import {
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileText,
  Users,
  XCircle,
} from 'lucide-react-native';

import { Colors, Radius, Shadows, Spacing, Typography } from '@theme';
import { getTripTypeOption } from '@features/customer/quotations/tripTypeOptions';
import type { QuotationStatus } from '@features/customer/quotations/types';
import type { QuotationSummary } from '../types';

type Props = {
  quotation: QuotationSummary;
  onReviewPress: () => void;
};

/* ------------------------------------------------------------------ */
/* Palette                                                            */
/* ------------------------------------------------------------------ */

/* Midnight-indigo hero. Swap the block to re-theme, e.g. a sunset
 * card: GRAD_FROM '#9A3412', GRAD_TO '#EA580C', GOLD '#FDE68A'. */
const GRAD_FROM = '#1E1B4B'; // indigo-950
const GRAD_TO = '#3730A3'; // indigo-800
const CARD_BORDER = 'rgba(255,255,255,0.14)';
const GOLD = '#FFD54F'; // = Colors.secondaryLight
const ON_DARK = '#FFFFFF';
const ON_DARK_SOFT = '#C7D2FE'; // indigo-200 — secondary text/icons
const GLASS = 'rgba(255,255,255,0.14)'; // trip pill + glass fills
const GLASS_BORDER = 'rgba(255,255,255,0.22)';
const READY_ICON = '#86EFAC'; // soft green tick — the only green here
const READY_ICON_BG = 'rgba(134,239,172,0.18)';
const PREP_ICON = '#FCD34D';
const PREP_ICON_BG = 'rgba(252,211,77,0.18)';
const CTA_BG = '#F9A825'; // = Colors.secondary
const CTA_TEXT = '#1E1B4B';
const CTA_DISABLED_BG = 'rgba(255,255,255,0.18)';
const CTA_DISABLED_TEXT = 'rgba(255,255,255,0.65)';

type IconComponent = React.ComponentType<{
  size?: number;
  color?: string;
  strokeWidth?: number;
}>;

/** Approval pill. Pending text is deep orange (#C2410C) on its tint
 *  — ~5:1, readable — rather than the lighter warning amber. */
const APPROVAL_VISUAL: Record<
  QuotationStatus,
  { label: string; fg: string; bg: string; Icon: IconComponent }
> = {
  pending: { label: 'Pending', fg: '#C2410C', bg: '#FFEDD5', Icon: Clock },
  accepted: {
    label: 'Accepted',
    fg: Colors.primaryDark,
    bg: Colors.primaryTint,
    Icon: CheckCircle2,
  },
  expired: {
    label: 'Expired',
    fg: '#B91C1C',
    bg: Colors.errorTint,
    Icon: XCircle,
  },
};

/** Solid green map pin with a white hole, as in the design. Lucide's
 *  MapPin is an outline; filling it also fills the hole. */
const SolidPin: React.FC = () => (
  <Svg width={16} height={16} viewBox="0 0 24 24">
    <Path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7Zm0 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z"
      fill={GOLD}
    />
  </Svg>
);

/* ------------------------------------------------------------------ */
/* Formatters                                                         */
/* ------------------------------------------------------------------ */

const fmtDay = (d: Date, withYear: boolean): string =>
  d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    ...(withYear ? { year: 'numeric' as const } : {}),
  });

/** "22 Oct – 26 Oct 2026" (same year) or "28 Dec 2026 – 03 Jan 2027". */
const fmtRange = (startIso: string, endIso: string): string => {
  const start = new Date(startIso);
  const end = new Date(endIso);
  const sameYear = start.getFullYear() === end.getFullYear();
  return `${fmtDay(start, !sameYear)} – ${fmtDay(end, true)}`;
};

const plural = (n: number, one: string, many: string): string =>
  `${n} ${n === 1 ? one : many}`;

/* ------------------------------------------------------------------ */
/* Component                                                          */
/* ------------------------------------------------------------------ */

export const QuotationReadyCard: React.FC<Props> = ({
  quotation,
  onReviewPress,
}) => {
  const isReady = quotation.status === 'ready';
  const approval = APPROVAL_VISUAL[quotation.approvalStatus];
  const tripType = getTripTypeOption(quotation.tripType);
  const TripIcon = tripType.Icon;
  const ApprovalIcon = approval.Icon;

  const dateRange = fmtRange(quotation.travelDate, quotation.travelEndDate);
  const days = plural(quotation.durationDays, 'Day', 'Days');
  const passengers = plural(
    quotation.passengerCount,
    'Passenger',
    'Passengers',
  );

  /* -------- Copy quotation number -------- */
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    },
    [],
  );

  const onCopy = useCallback(() => {
    Clipboard.setString(quotation.quotationNumber);
    setCopied(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopied(false), 1500);
  }, [quotation.quotationNumber]);

  return (
    <View style={styles.card}>
      {/* Gradient + soft decorative rings (behind everything) */}
      <Svg
        style={StyleSheet.absoluteFill}
        width="100%"
        height="100%"
        pointerEvents="none"
      >
        <Defs>
          <LinearGradient id="qrcBg" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={GRAD_FROM} />
            <Stop offset="1" stopColor={GRAD_TO} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#qrcBg)" />
        <Circle cx="92%" cy="8%" r="70" fill="#FFFFFF" fillOpacity={0.06} />
        <Circle cx="100%" cy="52%" r="44" fill={GOLD} fillOpacity={0.08} />
        <Circle cx="4%" cy="108%" r="60" fill="#FFFFFF" fillOpacity={0.05} />
      </Svg>

      {/* ── Top row: approval · trip type | quotation ID ───── */}
      <View style={styles.topRow}>
        <View style={styles.pillRow}>
          <View style={[styles.pill, { backgroundColor: approval.bg }]}>
            <ApprovalIcon size={13} color={approval.fg} strokeWidth={2.4} />
            <Text style={[styles.pillText, { color: approval.fg }]}>
              {approval.label}
            </Text>
          </View>
          <View style={[styles.pill, styles.tripPill]}>
            <TripIcon size={13} color={ON_DARK_SOFT} strokeWidth={2.2} />
            <Text style={[styles.pillText, styles.tripPillText]}>
              {tripType.label}
            </Text>
          </View>
        </View>

        <View style={styles.idBlock}>
          <Text style={styles.idLabel}>Quotation ID</Text>
          <View style={styles.idRow}>
            <Text style={styles.idValue} numberOfLines={1}>
              {quotation.quotationNumber}
            </Text>
            <Pressable
              onPress={onCopy}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={
                copied
                  ? 'Quotation ID copied'
                  : `Copy quotation ID ${quotation.quotationNumber}`
              }
              style={({ pressed }) => pressed && styles.pressed}
            >
              {copied ? (
                <Check size={15} color={READY_ICON} strokeWidth={3} />
              ) : (
                <Copy size={15} color={ON_DARK_SOFT} strokeWidth={2} />
              )}
            </Pressable>
          </View>
        </View>
      </View>

      {/* ── Headline (status icon + title) ───────────────────── */}
      <View style={styles.headlineRow}>
        <View
          style={[styles.headlineIcon, !isReady && styles.headlineIconAmber]}
        >
          <FileText
            size={13}
            color={isReady ? READY_ICON : PREP_ICON}
            strokeWidth={2.4}
          />
        </View>
        <Text style={styles.headline} numberOfLines={1}>
          {isReady
            ? 'Your quotation is ready!'
            : 'Your quotation is being prepared'}
        </Text>
      </View>

      {/* ── Route ───────────────────────────────────────────── */}
      <View
        style={styles.routeRow}
        accessible
        accessibilityLabel={`${quotation.fromCity} to ${quotation.toCity}`}
      >
        <View style={styles.cityGroup}>
          <SolidPin />
          <Text style={styles.city} numberOfLines={1}>
            {quotation.fromCity}
          </Text>
        </View>
        <ArrowRight size={18} color={GOLD} strokeWidth={2.4} />
        <View style={styles.cityGroup}>
          <SolidPin />
          <Text style={styles.city} numberOfLines={1}>
            {quotation.toCity}
          </Text>
        </View>
      </View>

      {/* ── Meta: dates · days · passengers (one row) ───────── */}
      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <Calendar size={14} color={ON_DARK_SOFT} strokeWidth={2} />
          <Text style={styles.metaText}>{dateRange}</Text>
        </View>
        <View style={styles.metaItem}>
          <Clock size={14} color={ON_DARK_SOFT} strokeWidth={2} />
          <Text style={styles.metaText}>{days}</Text>
        </View>
        <View style={styles.metaItem}>
          <Users size={14} color={ON_DARK_SOFT} strokeWidth={2} />
          <Text style={styles.metaText}>{passengers}</Text>
        </View>
      </View>

      {/* ── CTA ─────────────────────────────────────────────── */}
      <Pressable
        onPress={onReviewPress}
        accessibilityRole="button"
        accessibilityLabel={
          isReady
            ? `Review quotation ${quotation.quotationNumber}`
            : 'Quotation in progress'
        }
        disabled={!isReady}
        style={({ pressed }) => [
          styles.cta,
          !isReady && styles.ctaDisabled,
          pressed && isReady && styles.pressed,
        ]}
      >
        <Text style={[styles.ctaText, !isReady && styles.ctaTextDisabled]}>
          {isReady ? 'Review Quotation' : 'In Progress'}
        </Text>
        {isReady ? (
          <ArrowRight size={18} color={CTA_TEXT} strokeWidth={2.6} />
        ) : null}
      </Pressable>
    </View>
  );
};

/* ---------------- Styles ---------------- */

const styles = StyleSheet.create({
  card: {
    marginHorizontal: Spacing.md,
    padding: Spacing.md,
    backgroundColor: GRAD_FROM,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: CARD_BORDER,
    overflow: 'hidden',
    ...Shadows.xs,
    shadowColor: GRAD_FROM,
  },
  pressed: {
    opacity: 0.8,
  },

  /* Top row */
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  pillRow: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs + 2,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  pillText: {
    ...Typography.caption,
    fontWeight: '700',
  },
  tripPill: {
    backgroundColor: GLASS,
    borderWidth: 1,
    borderColor: GLASS_BORDER,
  },
  tripPillText: {
    fontWeight: '500',
    color: ON_DARK,
  },
  idBlock: {
    alignItems: 'flex-end',
  },
  idLabel: {
    ...Typography.caption,
    fontSize: 11,
    color: ON_DARK_SOFT,
  },
  idRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  idValue: {
    ...Typography.bodySmall,
    fontWeight: '800',
    color: ON_DARK,
  },

  /* Headline */
  headlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.sm + 2,
  },
  headlineIcon: {
    width: 24,
    height: 24,
    borderRadius: Radius.circle,
    backgroundColor: READY_ICON_BG,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headlineIconAmber: {
    backgroundColor: PREP_ICON_BG,
  },
  headline: {
    ...Typography.h2,
    flexShrink: 1,
    fontSize: 19,
    lineHeight: 24,
    fontWeight: '800',
    color: ON_DARK,
  },

  /* Route */
  routeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  cityGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 1,
  },
  city: {
    ...Typography.subtitle,
    flexShrink: 1,
    fontSize: 16,
    fontWeight: '800',
    color: ON_DARK,
  },

  /* Meta row — dates · days · passengers */
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    columnGap: Spacing.md,
    rowGap: 4,
    marginTop: Spacing.sm,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    ...Typography.bodySmall,
    fontSize: 12.5,
    color: ON_DARK_SOFT,
  },

  /* CTA */
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.md,
    paddingVertical: Spacing.sm + 4,
    borderRadius: Radius.lg,
    backgroundColor: CTA_BG,
    ...Shadows.xs,
  },
  ctaDisabled: {
    backgroundColor: CTA_DISABLED_BG,
  },
  ctaText: {
    ...Typography.body,
    fontSize: 15,
    fontWeight: '800',
    color: CTA_TEXT,
  },
  ctaTextDisabled: {
    color: CTA_DISABLED_TEXT,
  },
});
