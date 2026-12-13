/**
 * ------------------------------------------------------------------
 * UpcomingTripCard
 * ------------------------------------------------------------------
 * Shows the customer's next trip below the "Upcoming Trip" section
 * header. Brand mix (gold stripe + driver box, green reporting box +
 * pickup pin, orange drop pin + CTA), laid out for a portrait phone:
 *
 *   ┌▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀┐ ← gold stripe
 *   │ ╭[📅 Upcoming]│[✈ One Way]│Trip ID: TRP-2026-0847 ⧉╮ │
 *   │ Delhi → Agra                                         │
 *   │ 📅 12 May – 15 May 2026 | ◷ 3 Days | 👥 2 Passengers │
 *   │ ┌─────────────────────────┐ ┌──────────────────────┐ │
 *   │ │ (👤) │ Driver Assigned ✓│ │ 📅 │ Driver Reporting │ │
 *   │ │      │ Amit Kumar       │ │    │ 15 May 2026,     │ │
 *   │ │      │ 📞 +91 98765…    │ │    │ 1:30 PM          │ │
 *   │ └─────────────────────────┘ └──────────────────────┘ │
 *   │ 📍 Pickup: Delhi (2:30 PM, 12 May 2026) │ 📍 Drop: …  │
 *   │ [            View Trip  →                         ]  │
 *   └──────────────────────────────────────────────────────┘
 *
 * TOP ROW
 *   One outlined bar with three segments:
 *     status chip · trip type (One Way / Round Trip / Pickup & Drop)
 *     · Trip ID + copy.
 *   The chip reads "Upcoming" (calendar icon) for a confirmed trip,
 *   "Pending" or "In Progress" otherwise, in the status colours from
 *   ../types. The trip type uses the shared icon + label from
 *   quotations/tripTypeOptions.ts, same as the Home quotation card.
 *   The Trip ID text shrinks slightly instead of clipping on narrow
 *   phones.
 *
 * META ROW
 *   Date range · days · passengers on one line (wraps only on very
 *   narrow screens). The year is shown once when both dates share it.
 *
 * NARROW SCREENS
 *   - Driver and Reporting are two tinted boxes side by side; long
 *     text wraps inside its own box.
 *   - Pickup and Drop sit side by side and each wraps inside its own
 *     half.
 *
 * DATA RULES
 *   - Everything shown is sent by the backend; nothing is computed
 *     here. `durationDays` is the billed day count, not counted from
 *     the dates (same rule as the quotation card).
 *   - Every optional field (driver, reporting time, expected drop)
 *     hides its own item when absent — the card never prints a
 *     placeholder. A panel with nothing to show is not rendered.
 *   - Until a driver is assigned, `driverDetailsNote` (when present)
 *     is shown in the left driver box instead of the driver.
 *   - When only one box of the driver row exists (driver OR reporting
 *     time), it takes the full width.
 *
 * TAPS
 *   Only "View Trip" opens the trip. The copy icon copies the trip
 *   number and flashes a ✓ for 1.5 s (same pattern as the quotation
 *   card).
 *
 * The driver avatar is an icon until a real image arrives.
 * Vehicle, distance and drive-time fields stay on the `UpcomingTrip`
 * type but this design no longer shows them (nor a vehicle image).
 * ------------------------------------------------------------------ */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import {
  ArrowRight,
  Calendar,
  CalendarCheck,
  Car,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  MapPin,
  Phone,
  User,
  Users,
} from 'lucide-react-native';

import { Colors, Radius, Shadows, Spacing, Typography } from '@theme';
import { getTripTypeOption } from '@features/customer/quotations/tripTypeOptions';
import {
  UPCOMING_STATUS_COLOR,
  type UpcomingTrip,
  type UpcomingTripStatus,
} from '../types';

type Props = {
  trip: UpcomingTrip;
  onViewPress: () => void;
};

/* ------------------------------------------------------------------ */
/* Formatters                                                         */
/* ------------------------------------------------------------------ */

const fmtDate = (iso: string): string =>
  new Date(iso).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

/** "12 May – 15 May 2026" (same year) or "28 Dec 2026 – 03 Jan 2027". */
const fmtRange = (startIso: string, endIso: string): string => {
  const start = new Date(startIso);
  const end = new Date(endIso);
  const sameYear = start.getFullYear() === end.getFullYear();
  const day = (d: Date, withYear: boolean): string =>
    d.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      ...(withYear ? { year: 'numeric' as const } : {}),
    });
  return `${day(start, !sameYear)} – ${day(end, true)}`;
};

const fmtTime = (iso: string): string =>
  new Date(iso).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

const plural = (n: number, one: string, many: string): string =>
  `${n} ${n === 1 ? one : many}`;

/* ------------------------------------------------------------------ */
/* Small pieces                                                       */
/* ------------------------------------------------------------------ */

/** Top-left chip: label + icon per trip status. A confirmed trip is
 *  simply "Upcoming" — the customer's mental model of it. */
const STATUS_CHIP: Record<
  UpcomingTripStatus,
  { label: string; Icon: typeof Calendar }
> = {
  confirmed: { label: 'Upcoming', Icon: Calendar },
  pending: { label: 'Pending', Icon: Clock },
  in_progress: { label: 'In Progress', Icon: Car },
};

/* ------------------------------------------------------------------ */
/* Component                                                          */
/* ------------------------------------------------------------------ */

export const UpcomingTripCard: React.FC<Props> = ({ trip, onViewPress }) => {
  const statusColor = UPCOMING_STATUS_COLOR[trip.status];
  const chip = STATUS_CHIP[trip.status];
  const ChipIcon = chip.Icon;
  const tripType = getTripTypeOption(trip.tripType);
  const TripIcon = tripType.Icon;

  const dateRange = fmtRange(trip.scheduledAt, trip.travelEndDate);
  const days = plural(trip.durationDays, 'Day', 'Days');
  const passengers = plural(trip.passengerCount, 'Passenger', 'Passengers');

  /* -------- Copy trip number -------- */
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    },
    [],
  );

  const onCopy = useCallback(() => {
    Clipboard.setString(trip.tripNumber);
    setCopied(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopied(false), 1500);
  }, [trip.tripNumber]);

  /* -------- Driver row parts -------- */
  const hasDriverBox = Boolean(trip.driver) || Boolean(trip.driverDetailsNote);
  const hasReporting = Boolean(trip.driverReportingAt);

  return (
    <View style={styles.card}>
      {/* Green stripe along the top edge. */}
      <View style={styles.stripe} />

      <View style={styles.inner}>
        {/* ── Top bar: status · trip type · trip ID ─────────── */}
        <View style={styles.topBar}>
          <View style={[styles.chip, { backgroundColor: statusColor.bg }]}>
            <ChipIcon size={15} color={statusColor.fg} strokeWidth={2.2} />
            <Text style={[styles.chipText, { color: statusColor.fg }]}>
              {chip.label}
            </Text>
          </View>

          <View style={styles.topDivider} />

          <View
            style={styles.typeSeg}
            accessible
            accessibilityLabel={`Trip type ${tripType.label}`}
          >
            <TripIcon
              size={14}
              color={Colors.textSecondary}
              strokeWidth={2.2}
            />
            <Text style={styles.typeText} numberOfLines={1}>
              {tripType.label}
            </Text>
          </View>

          <View style={styles.topDivider} />

          <View style={styles.idSeg}>
            <Text
              style={styles.idText}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
            >
              Trip ID: {trip.tripNumber}
            </Text>
            <Pressable
              onPress={onCopy}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={
                copied ? 'Trip ID copied' : `Copy trip ID ${trip.tripNumber}`
              }
              style={({ pressed }) => pressed && styles.pressed}
            >
              {copied ? (
                <Check size={14} color={Colors.primaryDark} strokeWidth={3} />
              ) : (
                <Copy size={14} color={Colors.textTertiary} strokeWidth={2} />
              )}
            </Pressable>
          </View>
        </View>

        {/* ── Route ─────────────────────────────────────────── */}
        <View
          style={styles.routeRow}
          accessible
          accessibilityLabel={`${trip.fromCity} to ${trip.toCity}`}
        >
          <Text style={styles.city} numberOfLines={1}>
            {trip.fromCity}
          </Text>
          <ArrowRight size={24} color={Colors.accent} strokeWidth={2.6} />
          <Text style={styles.city} numberOfLines={1}>
            {trip.toCity}
          </Text>
        </View>

        {/* ── Dates | days | passengers ─────────────────────── */}
        <View style={styles.rangeRow}>
          <View style={[styles.rangeItem, styles.flexShrink]}>
            <Calendar size={14} color={Colors.textSecondary} strokeWidth={2} />
            <Text
              style={[styles.rangeText, styles.flexShrink]}
              numberOfLines={1}
            >
              {dateRange}
            </Text>
          </View>
          <View style={styles.rangeDivider} />
          <View style={styles.rangeItem}>
            <Clock size={14} color={Colors.textSecondary} strokeWidth={2} />
            <Text style={styles.rangeText} numberOfLines={1}>
              {days}
            </Text>
          </View>
          <View style={styles.rangeDivider} />
          <View style={styles.rangeItem}>
            <Users size={14} color={Colors.textSecondary} strokeWidth={2} />
            <Text style={styles.rangeText} numberOfLines={1}>
              {passengers}
            </Text>
          </View>
        </View>

        {/* ── Driver row: driver box | reporting ────────────── */}
        {hasDriverBox || hasReporting ? (
          <View style={styles.driverRow}>
            {hasDriverBox ? (
              <View style={styles.driverBox}>
                {trip.driver ? (
                  <>
                    <View style={styles.avatar}>
                      <User
                        size={28}
                        color={Colors.pendingDark}
                        strokeWidth={1.8}
                      />
                    </View>
                    <View style={[styles.boxRule, styles.boxRuleAmber]} />
                    <View style={styles.flexShrink}>
                      <View style={styles.inline}>
                        <Text style={styles.amberLabel} numberOfLines={1}>
                          Driver Assigned
                        </Text>
                        <CheckCircle2
                          size={15}
                          color={Colors.primaryDark}
                          strokeWidth={2.4}
                        />
                      </View>
                      <Text style={styles.driverName} numberOfLines={1}>
                        {trip.driver.name}
                      </Text>
                      <View style={styles.inline}>
                        <Phone
                          size={13}
                          color={Colors.textPrimary}
                          strokeWidth={2}
                        />
                        <Text style={styles.driverPhone} numberOfLines={1}>
                          {trip.driver.phone}
                        </Text>
                      </View>
                    </View>
                  </>
                ) : (
                  <>
                    <View style={styles.avatar}>
                      <User
                        size={28}
                        color={Colors.textSecondary}
                        strokeWidth={1.8}
                      />
                    </View>
                    <Text style={[styles.subText, styles.flexShrink]}>
                      {trip.driverDetailsNote}
                    </Text>
                  </>
                )}
              </View>
            ) : null}

            {trip.driverReportingAt ? (
              <View
                style={[
                  styles.reportingCol,
                  hasDriverBox ? styles.reportingSplit : styles.reportingFull,
                ]}
              >
                <CalendarCheck
                  size={24}
                  color={Colors.primaryDark}
                  strokeWidth={2}
                />
                <View style={styles.boxRule} />
                <View style={styles.flexShrink}>
                  <Text style={styles.greenLabel}>Driver Reporting</Text>
                  <Text style={styles.reportingText}>
                    {fmtDate(trip.driverReportingAt)},{' '}
                    {fmtTime(trip.driverReportingAt)}
                  </Text>
                </View>
              </View>
            ) : null}
          </View>
        ) : null}

        {/* ── Pickup | Drop ─────────────────────────────────── */}
        <View style={styles.stopsRow}>
          <View style={styles.stopCol}>
            <MapPin size={16} color={Colors.primaryDark} strokeWidth={2.4} />
            <Text style={[styles.stopText, styles.flexShrink]}>
              <Text style={styles.stopLabel}>Pickup: </Text>
              {trip.fromCity} ({fmtTime(trip.scheduledAt)},{' '}
              {fmtDate(trip.scheduledAt)})
            </Text>
          </View>
          <View style={styles.stopDivider} />
          <View style={styles.stopCol}>
            <MapPin size={16} color={Colors.accent} strokeWidth={2.4} />
            <Text style={[styles.stopText, styles.flexShrink]}>
              <Text style={styles.stopLabel}>Drop: </Text>
              {trip.toCity}
              {trip.expectedDropAt
                ? ` (${fmtTime(trip.expectedDropAt)}, ${fmtDate(
                    trip.expectedDropAt,
                  )})`
                : ''}
            </Text>
          </View>
        </View>

        {/* ── CTA (full width) ──────────────────────────────── */}
        <Pressable
          onPress={onViewPress}
          accessibilityRole="button"
          accessibilityLabel={`View trip, ${trip.fromCity} to ${trip.toCity}`}
          style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
        >
          <Text style={styles.ctaText}>View Trip</Text>
          <ArrowRight
            size={20}
            color={Colors.textOnPrimary}
            strokeWidth={2.4}
          />
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.amberWashBorder,
    overflow: 'hidden',
    ...Shadows.xs,
  },
  stripe: {
    height: 5,
    backgroundColor: Colors.secondary,
  },
  inner: {
    padding: Spacing.md,
    gap: Spacing.sm + 4,
  },
  pressed: { opacity: 0.85 },
  flexShrink: { flexShrink: 1 },
  inline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  /* Top bar: status chip | trip type | trip ID */
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 3,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  chipText: {
    ...Typography.caption,
    fontSize: 12.5,
    fontWeight: '800',
  },
  topDivider: {
    width: 1,
    height: 18,
    backgroundColor: Colors.border,
  },
  typeSeg: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: Spacing.sm,
  },
  typeText: {
    ...Typography.caption,
    fontSize: 12,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  idSeg: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    paddingLeft: Spacing.sm,
    paddingRight: Spacing.sm,
  },
  idText: {
    ...Typography.caption,
    fontSize: 12,
    color: Colors.textPrimary,
    flexShrink: 1,
  },

  /* Route + range */
  routeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 4,
  },
  city: {
    ...Typography.h1,
    flexShrink: 1,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  rangeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm - 2,
  },
  rangeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rangeDivider: {
    width: 1,
    height: 16,
    backgroundColor: Colors.border,
  },
  rangeText: {
    ...Typography.bodySmall,
    fontSize: 12,
    color: Colors.textPrimary,
  },

  subText: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },

  /* Driver row */
  driverRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: Spacing.sm,
  },
  driverBox: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: Spacing.sm + 2,
    borderRadius: Radius.md,
    backgroundColor: Colors.amberWash,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: Radius.circle,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.amberWashBorder,
  },
  boxRule: {
    width: 1,
    alignSelf: 'stretch',
    backgroundColor: Colors.greenWashBorder,
  },
  /* Inside the amber driver box the divider is amber too. */
  boxRuleAmber: {
    backgroundColor: Colors.amberWashBorder,
  },
  /* Reporting box: a fixed share of the row beside the driver box
   * (explicit width — fractional flex values squeezed it on device),
   * or the full row when there is no driver box. */
  reportingCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: Spacing.sm + 2,
    borderRadius: Radius.md,
    backgroundColor: Colors.greenWash,
  },
  reportingSplit: {
    width: '40%',
  },
  reportingFull: {
    flex: 1,
  },
  amberLabel: {
    ...Typography.bodySmall,
    fontSize: 12.5,
    fontWeight: '800',
    color: Colors.pendingDark,
    flexShrink: 1,
  },
  greenLabel: {
    ...Typography.bodySmall,
    fontSize: 12.5,
    fontWeight: '800',
    color: Colors.primaryDark,
    flexShrink: 1,
  },
  driverName: {
    ...Typography.body,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  driverPhone: {
    ...Typography.bodySmall,
    fontSize: 12.5,
    fontWeight: '700',
    color: Colors.textPrimary,
    flexShrink: 1,
  },
  reportingText: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },

  /* Pickup | Drop */
  stopsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  stopCol: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 5,
  },
  stopDivider: {
    width: 1,
    alignSelf: 'stretch',
    backgroundColor: Colors.border,
  },
  stopText: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  stopLabel: {
    fontWeight: '800',
    color: Colors.textPrimary,
  },

  /* CTA */
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm + 2,
    paddingVertical: Spacing.md - 2,
    // Deep brand orange: white text on it passes AA (5.18:1), which
    // the lighter accent orange does not.
    backgroundColor: Colors.ongoing,
    borderRadius: Radius.lg,
  },
  ctaText: {
    ...Typography.body,
    fontSize: 17,
    fontWeight: '800',
    color: Colors.textOnPrimary,
  },
});
