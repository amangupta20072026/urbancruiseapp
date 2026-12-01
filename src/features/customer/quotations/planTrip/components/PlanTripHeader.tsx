/**
 * ------------------------------------------------------------------
 * PlanTripHeader — top of Plan a Trip ("Brand swoosh" design)
 * ------------------------------------------------------------------
 *   (←)          [ Urban Cruise logo ]          (🎧)
 *        [India's|Most Preferred|Vehicle Rental Company]  ← animated
 *
 *   Plan a Trip                      ╲ orange / yellow
 *   Discover. Travel. Experience.     ╲ swoosh
 *  ╱ green swoosh                         ╱ green
 *
 * - The logo image (ucwithdesignandtext.png) replaces the brand
 *   text; it already carries "Urban Cruise", "Car & Bus Rentals" and
 *   "हर सफ़र है खास". That image is a 1280 × 1280 square with empty
 *   space around the logo, so it is shown through a "window" (a
 *   View with overflow hidden) sized to just the logo part, with the
 *   image shifted inside it. The file itself is used as it is.
 * - Background: curved shapes in the logo's orange, yellow and green
 *   (an echo of the leaf shapes in the UC mark), drawn with
 *   react-native-svg so they stay sharp on every screen. The drawing
 *   is made for a 330 × 214 box and scaled to cover the real size
 *   ("slice"), so it never stretches out of shape.
 * - The logo stays centred: when there is no headset button (no
 *   support phone) an empty spacer of the same size takes its place.
 * - HEADER_BG is exported so the screen can tint the status bar area
 *   above with the same colour.
 * ------------------------------------------------------------------ */
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { ArrowLeft, Headset } from 'lucide-react-native';

import { Colors, Radius, Spacing, Typography } from '@theme';

import type { CompanyHeader } from '../company';
import { PreferredBadge } from './PreferredBadge';

/** Header background — also used for the status bar area. */
export const HEADER_BG = '#F6FBF6';

/* Swoosh colours, taken from the logo. */
const ORANGE_LIGHT = '#FFE0B2';
const ORANGE = '#FFCC80';
const YELLOW_LINE = '#FFB300';
const GREEN_PALE = '#E3F2E4';
const GREEN_LIGHT = '#DCEFDD';
const GREEN = '#C8E6C9';
const BUTTON_BORDER = '#CFE3D1';

const LOGO = require('@assets/images/ucwithdesignandtext.png');
/**
 * ucwithdesignandtext.png is 1280 × 1280; the logo itself sits in
 * the box x 130–1149, y 301–979 (8 px margin around the artwork).
 * If the image file changes, update these numbers.
 */
const LOGO_IMAGE_SIZE = 1280;
const LOGO_BOX = { x: 130, y: 301, width: 1019, height: 678 };
/** Height the logo part is shown at, in points. */
const LOGO_HEIGHT = 88;
const LOGO_SCALE = LOGO_HEIGHT / LOGO_BOX.height;
const BUTTON_SIZE = 40;

type Props = {
  header: CompanyHeader;
  onBack: () => void;
  /** Calls support. Null hides the headset button. */
  onCall: (() => void) | null;
};

export const PlanTripHeader: React.FC<Props> = ({ header, onBack, onCall }) => (
  <View style={styles.band}>
    {/* Background swooshes — decoration only. */}
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 330 214"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Top right: orange / yellow, like the left leaf of "U". */}
        <Path
          d="M 180 -10 C 260 20, 300 90, 345 120 L 345 -10 Z"
          fill={ORANGE_LIGHT}
        />
        <Path
          d="M 230 -10 C 280 30, 310 60, 345 70 L 345 -10 Z"
          fill={ORANGE}
        />
        <Path
          d="M 205 -10 C 275 30, 305 95, 345 128"
          fill="none"
          stroke={YELLOW_LINE}
          strokeWidth={2}
        />
        {/* Bottom left: greens, like the "C" leaf. */}
        <Path
          d="M -10 150 C 60 120, 120 200, 200 214 L -10 214 Z"
          fill={GREEN_LIGHT}
        />
        <Path
          d="M -10 185 C 50 165, 100 214, 140 214 L -10 214 Z"
          fill={GREEN}
        />
        {/* Bottom right: a soft green hill. */}
        <Path
          d="M 250 214 C 270 170, 310 150, 345 150 L 345 214 Z"
          fill={GREEN_PALE}
        />
      </Svg>
    </View>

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

      <View
        style={styles.logoWindow}
        accessible
        accessibilityRole="image"
        accessibilityLabel="Urban Cruise, car and bus rentals"
      >
        <Image source={LOGO} style={styles.logoImage} resizeMode="stretch" />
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
      ) : (
        <View style={styles.spacer} />
      )}
    </View>

    {/* "India's | Most Preferred | Vehicle Rental Company" — animated. */}
    <View style={styles.badge}>
      <PreferredBadge />
    </View>

    <View style={styles.titleBlock}>
      <Text style={styles.title} accessibilityRole="header">
        {header.title}
      </Text>
      <Text style={styles.subtitle}>{header.subtitle}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  band: {
    backgroundColor: HEADER_BG,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xl,
    overflow: 'hidden',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  roundBtn: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: Radius.circle,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: BUTTON_BORDER,
  },
  spacer: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
  },
  logoWindow: {
    width: Math.round(LOGO_BOX.width * LOGO_SCALE),
    height: LOGO_HEIGHT,
    overflow: 'hidden',
  },
  logoImage: {
    position: 'absolute',
    left: -LOGO_BOX.x * LOGO_SCALE,
    top: -LOGO_BOX.y * LOGO_SCALE,
    width: LOGO_IMAGE_SIZE * LOGO_SCALE,
    height: LOGO_IMAGE_SIZE * LOGO_SCALE,
  },
  badge: {
    marginTop: Spacing.sm,
  },
  titleBlock: {
    marginTop: Spacing.md,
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
  pressed: {
    opacity: 0.7,
  },
});
