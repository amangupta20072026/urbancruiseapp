/**
 * ------------------------------------------------------------------
 * EventsComingSoon — content of the Events tab on Customer Home
 * ------------------------------------------------------------------
 *   ┌──────────────────────────────┐
 *   │          [ events.png ]      │
 *   │      Events coming soon      │
 *   │  We're getting event travel  │
 *   │  ready for you. Check back … │
 *   └──────────────────────────────┘
 *
 * Placeholder until the Events feature is built. Same card look as
 * Home's "No upcoming trips yet" empty state, so it feels native.
 * Replace this component with the real Events content when it ships.
 * ------------------------------------------------------------------ */
import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing, Typography } from '@theme';

const EVENTS_IMAGE = require('@assets/images/events.png');

export const EventsComingSoon: React.FC = () => (
  <View style={styles.card} accessibilityRole="summary">
    <Image
      source={EVENTS_IMAGE}
      resizeMode="contain"
      style={styles.image}
      accessibilityIgnoresInvertColors
    />
    <Text style={styles.title}>Events coming soon</Text>
    <Text style={styles.subtitle}>
      We're getting event travel ready for you. Check back soon.
    </Text>
  </View>
);

const styles = StyleSheet.create({
  card: {
    marginHorizontal: Spacing.xl,
    paddingVertical: Spacing.xxl,
    paddingHorizontal: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  image: {
    width: 96,
    height: 72,
    marginBottom: Spacing.xs,
  },
  title: {
    ...Typography.subtitle,
    color: Colors.textPrimary,
    fontWeight: '700',
  },
  subtitle: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});
