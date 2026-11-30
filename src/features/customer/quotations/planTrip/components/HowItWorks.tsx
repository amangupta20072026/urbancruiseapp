/**
 * ------------------------------------------------------------------
 * HowItWorks — what happens after the customer sends the form
 * ------------------------------------------------------------------
 *      ①              ②              ③
 *    (📅) · · · · · (📞) · · · · · (🎉)
 *   Plan your     Expert calls    Enjoy your
 *     trip           you           journey
 *
 * Three steps side by side in one card, joined by a dotted line
 * behind the icons. The dotted line is made of small dots (not a
 * dashed border — dashed single-side borders render badly on
 * Android). Built for 3 steps; more steps still lay out, just
 * narrower.
 * ------------------------------------------------------------------ */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing, Typography } from '@theme';

import type { CompanyStep } from '../company';
import { companyIcon } from './companyIcons';
import { toneColors } from './companyTones';
import { SectionHeading } from './SectionHeading';

type Props = {
  steps: CompanyStep[];
};

const BUBBLE = 56;
const CARD_PADDING_TOP = Spacing.lg;
const DOT_COUNT = 22;

export const HowItWorks: React.FC<Props> = ({ steps }) => {
  if (steps.length === 0) return null;

  return (
    <View>
      <SectionHeading title="How it works" />
      <View style={styles.card}>
        {steps.length > 1 ? (
          <View
            style={styles.dotLine}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            {Array.from({ length: DOT_COUNT }, (_, i) => (
              <View key={i} style={styles.dot} />
            ))}
          </View>
        ) : null}

        {steps.map((step, index) => {
          const Icon = companyIcon(step.icon);
          const tone = toneColors(step.tone);
          return (
            <View
              key={`${index}-${step.title}`}
              style={styles.step}
              accessible
              accessibilityLabel={`Step ${index + 1}: ${step.title}. ${
                step.text
              }`}
            >
              <View style={[styles.bubble, { backgroundColor: tone.bg }]}>
                <Icon size={26} color={tone.fg} strokeWidth={2} />
                <View style={styles.number}>
                  <Text style={styles.numberText}>{index + 1}</Text>
                </View>
              </View>
              <Text style={styles.title} numberOfLines={2}>
                {step.title}
              </Text>
              <Text style={styles.text} numberOfLines={2}>
                {step.text}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    paddingTop: CARD_PADDING_TOP,
    paddingBottom: Spacing.md,
    paddingHorizontal: Spacing.xs,
  },
  dotLine: {
    position: 'absolute',
    top: CARD_PADDING_TOP + BUBBLE / 2 - 1,
    left: '22%',
    right: '22%',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: Colors.primaryLight,
  },
  step: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: Spacing.xs,
  },
  bubble: {
    width: BUBBLE,
    height: BUBBLE,
    borderRadius: Radius.circle,
    alignItems: 'center',
    justifyContent: 'center',
    // Ring in the card colour so the dotted line stops at the edge.
    borderWidth: 3,
    borderColor: Colors.surface,
  },
  number: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: Radius.circle,
    backgroundColor: Colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.surface,
  },
  numberText: {
    ...Typography.caption,
    fontSize: 11,
    lineHeight: 14,
    color: Colors.textOnPrimary,
    fontWeight: '800',
  },
  title: {
    ...Typography.bodySmall,
    color: Colors.textPrimary,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: Spacing.sm,
  },
  text: {
    ...Typography.caption,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 2,
  },
});
