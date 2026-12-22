/**
 * ------------------------------------------------------------------
 * HowItWorks — the three steps from enquiry to booking
 * ------------------------------------------------------------------
 *   ▌How it works
 *   ①┌──────────────────────────────────────────┐
 *    │ [illustration]  ENQUIRY                  │
 *    │                 Share your Travel Plan … │
 *    └──────────────────────────────────────────┘
 *   ②┌──────────────────────────────────────────┐
 *    │ [illustration]  SELECT VEHICLE           │
 *    └──────────────────────────────────────────┘
 *   ③ …
 *
 * One card per step: an illustration on the left, the title and a
 * short line on the right, and a gold number badge that hangs over the
 * card's top-left edge. Steps stack vertically so the text stays easy
 * to read on a narrow phone. The text and the pictures come from the
 * company profile (steps).
 * ------------------------------------------------------------------ */
import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { Colors, Spacing, Typography } from '@theme';

import { cardSurface } from '../cardStyle';

import type { CompanyStep } from '../company';
import { SectionHeading } from './SectionHeading';

type Props = {
  steps: CompanyStep[];
};

/** Width of the illustration; its height follows the step's aspect ratio. */
const ILLUSTRATION_WIDTH = 116;
/** How far the number badge hangs above the card. */
const BADGE_SIZE = 34;
const BADGE_OVERHANG = 14;

export const HowItWorks: React.FC<Props> = ({ steps }) => {
  if (steps.length === 0) return null;

  return (
    <View>
      <SectionHeading title="How it works" />
      <View style={styles.list}>
        {steps.map((step, index) => {
          const illustrationStyle = {
            aspectRatio: step.aspectRatio > 0 ? step.aspectRatio : 1,
          };
          return (
            <View
              key={`${index}-${step.title}`}
              style={styles.card}
              accessible
              accessibilityLabel={`Step ${index + 1}: ${step.title}. ${
                step.text
              }`}
            >
              <View
                style={styles.badge}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
              >
                <Text style={styles.badgeText}>{index + 1}</Text>
              </View>

              <Image
                source={step.image}
                style={[styles.illustration, illustrationStyle]}
                resizeMode="contain"
                accessibilityIgnoresInvertColors
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
              />

              <View style={styles.text}>
                <Text style={styles.title}>{step.title}</Text>
                <Text style={styles.description}>{step.text}</Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  list: {
    // Room above each card for the badge that hangs over its edge.
    gap: Spacing.lg + BADGE_OVERHANG,
    paddingTop: BADGE_OVERHANG,
  },
  card: {
    ...cardSurface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
  },
  badge: {
    position: 'absolute',
    top: -BADGE_OVERHANG,
    left: Spacing.md,
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    borderRadius: BADGE_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    // The brand gold at about 35 % opacity.
    backgroundColor: `${Colors.secondary}59`,
    zIndex: 1,
  },
  badgeText: {
    ...Typography.body,
    color: Colors.pendingDark,
    fontWeight: '800',
    includeFontPadding: false,
  },
  illustration: {
    width: ILLUSTRATION_WIDTH,
  },
  text: {
    flex: 1,
    gap: Spacing.xs,
  },
  title: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '800',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  description: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
});
