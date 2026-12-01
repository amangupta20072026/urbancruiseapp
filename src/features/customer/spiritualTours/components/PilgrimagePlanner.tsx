/**
 * ------------------------------------------------------------------
 * PilgrimagePlanner — top of the Spiritual Tours tab on Customer Home
 * ------------------------------------------------------------------
 * Design "A · Warm cream with mandala rings":
 *
 *   ┌───────────────────────────────────────┐
 *   │ SPIRITUAL TOURS           ◌ ◌ 🛕 ◌ ◌   │  cream card, thin
 *   │ Plan a pilgrimage with      (mandala  │  saffron border
 *   │ your family                  rings)   │
 *   │ Char Dham, Jyotirlinga, Ayodhya…       │
 *   │ ( Plan my yatra → )  (📞) (💬)          │
 *   └───────────────────────────────────────┘
 *   Choose your yatra                         ← heading for the
 *                                               tour list below
 *
 * - The temple is the app's existing service-temple.png (same art as
 *   the Spiritual Tours tile in the service switcher).
 * - The mandala rings are drawn with react-native-svg (solid and
 *   dashed circles in light saffron) behind the temple, decoration
 *   only.
 * - "Plan my yatra" opens YatraFormSheet (Home owns it, passes
 *   onPlan). Call / WhatsApp use the shared support contacts; a
 *   missing contact hides its button.
 * - The tour list itself stays unchanged below.
 * ------------------------------------------------------------------ */
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { ArrowRight, MessageCircle, Phone } from 'lucide-react-native';

import { Colors, Radius, Spacing, Typography } from '@theme';
import type { SupportContactActions } from '@features/customer/quotations';

const TEMPLE = require('@assets/images/service-temple.png');

/* Warm cream palette (Colors.ongoing #C2410C is the saffron base). */
const CREAM = '#FFF7ED';
const CREAM_BORDER = '#FED7AA';
const RING = '#FDBA74';
const TITLE_BROWN = '#431407';
const TEXT_BROWN = '#9A3412';

const TEMPLE_SIZE = 112;
const RINGS_SIZE = 210;

type Props = {
  onPlan: () => void;
  contact: Pick<SupportContactActions, 'onCall' | 'onWhatsApp'>;
};

export const PilgrimagePlanner: React.FC<Props> = ({ onPlan, contact }) => (
  <View>
    <View style={styles.card}>
      {/* Mandala rings + temple — decoration only. */}
      <View
        style={styles.rings}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Svg width={RINGS_SIZE} height={RINGS_SIZE} viewBox="0 0 210 210">
          <Circle
            cx={105}
            cy={105}
            r={40}
            fill="none"
            stroke={RING}
            strokeOpacity={0.55}
          />
          <Circle
            cx={105}
            cy={105}
            r={60}
            fill="none"
            stroke={RING}
            strokeOpacity={0.55}
            strokeDasharray="3 5"
          />
          <Circle
            cx={105}
            cy={105}
            r={80}
            fill="none"
            stroke={RING}
            strokeOpacity={0.55}
          />
          <Circle
            cx={105}
            cy={105}
            r={100}
            fill="none"
            stroke={RING}
            strokeOpacity={0.55}
            strokeDasharray="2 6"
          />
        </Svg>
      </View>
      <Image
        source={TEMPLE}
        style={styles.temple}
        resizeMode="contain"
        accessible={false}
      />

      <Text style={styles.tag}>SPIRITUAL TOURS</Text>
      <Text style={styles.title} accessibilityRole="header">
        Plan a pilgrimage with your family
      </Text>
      <Text style={styles.text}>Char Dham, Jyotirlinga, Ayodhya and more</Text>

      <View style={styles.actions}>
        <Pressable
          onPress={onPlan}
          style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Plan my yatra"
        >
          <Text style={styles.ctaText}>Plan my yatra</Text>
          <ArrowRight
            size={16}
            color={Colors.textOnPrimary}
            strokeWidth={2.5}
          />
        </Pressable>

        {contact.onCall ? (
          <Pressable
            onPress={contact.onCall}
            style={({ pressed }) => [styles.round, pressed && styles.pressed]}
            hitSlop={4}
            accessibilityRole="button"
            accessibilityLabel="Call a travel advisor"
          >
            <Phone size={18} color={Colors.ongoing} strokeWidth={2.25} />
          </Pressable>
        ) : null}

        {contact.onWhatsApp ? (
          <Pressable
            onPress={contact.onWhatsApp}
            style={({ pressed }) => [styles.round, pressed && styles.pressed]}
            hitSlop={4}
            accessibilityRole="button"
            accessibilityLabel="Message a travel advisor on WhatsApp"
          >
            <MessageCircle
              size={18}
              color={Colors.confirmed}
              strokeWidth={2.25}
            />
          </Pressable>
        ) : null}
      </View>
    </View>

    <Text style={styles.heading} accessibilityRole="header">
      Choose your yatra
    </Text>
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: CREAM,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: CREAM_BORDER,
    padding: Spacing.lg,
    overflow: 'hidden',
    minHeight: 160,
  },
  rings: {
    position: 'absolute',
    right: -40,
    top: -30,
  },
  temple: {
    position: 'absolute',
    right: Spacing.sm,
    top: 18,
    width: TEMPLE_SIZE,
    height: TEMPLE_SIZE,
  },
  tag: {
    ...Typography.caption,
    fontSize: 11,
    letterSpacing: 1,
    color: Colors.ongoing,
    fontWeight: '700',
  },
  title: {
    ...Typography.subtitle,
    fontSize: 19,
    lineHeight: 25,
    color: TITLE_BROWN,
    fontWeight: '800',
    marginTop: Spacing.xs,
    maxWidth: '62%',
  },
  text: {
    ...Typography.caption,
    color: TEXT_BROWN,
    marginTop: 4,
    maxWidth: '62%',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.ongoing,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  ctaText: {
    ...Typography.bodySmall,
    color: Colors.textOnPrimary,
    fontWeight: '700',
  },
  round: {
    width: 38,
    height: 38,
    borderRadius: Radius.circle,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: RING,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heading: {
    ...Typography.subtitle,
    color: Colors.textPrimary,
    fontWeight: '700',
    marginTop: Spacing.xl,
    marginBottom: Spacing.xs,
  },
  pressed: {
    opacity: 0.8,
  },
});
