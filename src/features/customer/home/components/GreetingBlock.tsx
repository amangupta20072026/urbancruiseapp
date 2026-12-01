/**
 * ------------------------------------------------------------------
 * GreetingBlock (Customer Home)
 * ------------------------------------------------------------------
 *   Good afternoon, Testing 👋          ┌──────────────┐
 *   Let's plan your next journey        │ (📅) 1       │
 *                                       │      Dec 2026│
 *                                       │      Tue     │
 *                                       └──────────────┘
 *
 * Time-aware greeting under the header. Composes:
 *   - `Good morning|afternoon|evening` from the shared getGreeting
 *     (features/shared/utils), the same as the UC dashboard
 *   - user's first name
 *   - a wave emoji
 *   - a muted subtitle line
 *   - today's date card on the right — the shared DateCard, exactly
 *     as on the UC and Vendor dashboards (display only, not a button)
 *
 * The greeting stays on ONE line: if it does not fit next to the date
 * card (a long name), its font shrinks to at most 75 %, then ends in
 * "…" — the same rule as the UC dashboard greeting.
 *
 * Time of day and date are read at render time — not reactive to the
 * clock. Leaving the screen open past noon or midnight won't refresh
 * them until the next render; an accepted trade-off vs. a timer.
 * ------------------------------------------------------------------ */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Colors, Spacing, Typography } from '@theme';
import { DateCard } from '@shared/components';
import { getGreeting } from '@shared/utils';

type Props = {
  firstName: string;
  /** Sub-headline under the greeting. Injected so copy can vary
   * without another prop churn. */
  subtitle?: string;
};

const DEFAULT_SUBTITLE = "Let's plan your next journey";

export const GreetingBlock: React.FC<Props> = ({
  firstName,
  subtitle = DEFAULT_SUBTITLE,
}) => {
  const now = new Date();
  const greeting = getGreeting();

  return (
    <View style={styles.row}>
      <View style={styles.left}>
        {firstName ? (
          <Text
            style={styles.headline}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.75}
            accessibilityRole="header"
            accessibilityLabel={`${greeting}, ${firstName}`}
          >
            {greeting}, {firstName}
            <Text style={styles.emoji}> 👋</Text>
          </Text>
        ) : (
          // Profile not hydrated yet: a skeleton bar in place of the
          // name rather than a placeholder like "there". In production
          // this is only the few frames between bootstrap dispatching
          // userReceived and the home screen painting.
          <View style={styles.skeletonRow}>
            <Text style={styles.headline}>{greeting},</Text>
            <View style={styles.skeletonBar} />
          </View>
        )}
        <Text style={styles.subtitle} numberOfLines={2}>
          {subtitle}
        </Text>
      </View>

      <DateCard now={now} />
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.lg,
  },
  left: {
    flex: 1,
    gap: 6,
  },
  headline: {
    ...Typography.h5,
    color: Colors.textPrimary,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  emoji: {
    fontWeight: '400',
  },
  subtitle: {
    ...Typography.body,
    color: Colors.textSecondary,
  },
  skeletonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  skeletonBar: {
    height: 20,
    width: 90,
    borderRadius: 6,
    backgroundColor: '#E5E7EB',
  },
});
