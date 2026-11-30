/**
 * ------------------------------------------------------------------
 * PlanTripHeader — the soft green band at the top of Plan a Trip
 * ------------------------------------------------------------------
 *   (←)  Urban Cruise                         (🎧)
 *        हर सफ़र है खास
 *
 *   Plan a Trip                       🏢 🏛 🏢
 *   Discover. Travel. Experience.        🚌
 *
 * It scrolls with the page (not pinned). The skyline and bus are
 * lucide icons in light greens, drawn as decoration only. The
 * headset button calls support; it hides when no phone is set.
 * The status bar area above is tinted by SafeScreen in the screen.
 * ------------------------------------------------------------------ */
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  ArrowLeft,
  Building2,
  BusFront,
  Headset,
  Landmark,
} from 'lucide-react-native';

import { Colors, Radius, Spacing, Typography } from '@theme';

import type { CompanyHeader } from '../company';

/** Light greens for the decorative skyline (darker = closer). */
const SKYLINE_FAR = '#C9E7D1';
const SKYLINE_NEAR = '#A8D8B5';

type Props = {
  header: CompanyHeader;
  onBack: () => void;
  /** Calls support. Null hides the headset button. */
  onCall: (() => void) | null;
};

export const PlanTripHeader: React.FC<Props> = ({ header, onBack, onCall }) => (
  <View style={styles.band}>
    <View style={styles.topRow}>
      <Pressable
        onPress={onBack}
        style={({ pressed }) => [styles.roundBtn, pressed && styles.pressed]}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel="Go back"
      >
        <ArrowLeft size={20} color={Colors.primaryDark} strokeWidth={2.25} />
      </Pressable>

      <View style={styles.brand}>
        <Text style={styles.brandName}>{header.brandName}</Text>
        <Text style={styles.tagline}>{header.tagline}</Text>
      </View>

      {onCall ? (
        <Pressable
          onPress={onCall}
          style={({ pressed }) => [styles.roundBtn, pressed && styles.pressed]}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel="Call a travel expert"
        >
          <Headset size={19} color={Colors.primaryDark} strokeWidth={2.25} />
        </Pressable>
      ) : null}
    </View>

    <View style={styles.titleRow}>
      <View style={styles.titleCol}>
        <Text style={styles.title} accessibilityRole="header">
          {header.title}
        </Text>
        <Text style={styles.subtitle}>{header.subtitle}</Text>
      </View>

      {/* Decorative skyline + bus. Hidden from screen readers. */}
      <View
        style={styles.art}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <View style={styles.skyline}>
          <Building2 size={34} color={SKYLINE_FAR} strokeWidth={1.75} />
          <Landmark size={42} color={SKYLINE_NEAR} strokeWidth={1.75} />
          <Building2 size={46} color={SKYLINE_FAR} strokeWidth={1.75} />
        </View>
        <View style={styles.bus}>
          <BusFront size={52} color={Colors.primaryDark} strokeWidth={1.75} />
        </View>
      </View>
    </View>
  </View>
);

const styles = StyleSheet.create({
  band: {
    backgroundColor: Colors.primaryTint,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xxl,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  roundBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.circle,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: SKYLINE_FAR,
  },
  brand: {
    flex: 1,
  },
  brandName: {
    ...Typography.body,
    color: Colors.primaryDark,
    fontWeight: '800',
  },
  tagline: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginTop: Spacing.lg,
  },
  titleCol: {
    flex: 1,
  },
  title: {
    ...Typography.title,
    fontSize: 30,
    lineHeight: 36,
    color: Colors.textPrimary,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  art: {
    width: 128,
    height: 72,
  },
  skyline: {
    position: 'absolute',
    right: 0,
    bottom: 10,
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  bus: {
    position: 'absolute',
    right: 30,
    bottom: -6,
  },
  pressed: {
    opacity: 0.7,
  },
});
