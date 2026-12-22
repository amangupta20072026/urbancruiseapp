/**
 * SectionHeading — title above a Plan a Trip section, with an
 * optional action link on the right ("Explore all →"). One place for
 * the spacing and type scale, so every section lines up. A short
 * green bar before the title marks each section start.
 */
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ArrowRight } from 'lucide-react-native';

import { Colors, Radius, Spacing, Typography } from '@theme';

type Props = {
  title: string;
  /** Optional line under the title. */
  subtitle?: string;
  actionLabel?: string;
  onActionPress?: () => void;
};

export const SectionHeading: React.FC<Props> = ({
  title,
  subtitle,
  actionLabel,
  onActionPress,
}) => (
  <View style={styles.container}>
    <View style={styles.row}>
      <View style={styles.titleRow}>
        <View
          style={styles.accent}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        />
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
      </View>
      {actionLabel && onActionPress ? (
        <Pressable
          onPress={onActionPress}
          style={({ pressed }) => [styles.action, pressed && styles.pressed]}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={`${actionLabel}, ${title}`}
        >
          <Text style={styles.actionText}>{actionLabel}</Text>
          <ArrowRight size={15} color={Colors.primaryDark} strokeWidth={2.5} />
        </Pressable>
      ) : null}
    </View>
    {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
  </View>
);

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flexShrink: 1,
  },
  accent: {
    width: 4,
    height: 18,
    borderRadius: Radius.xs,
    backgroundColor: Colors.primary,
  },
  title: {
    ...Typography.subtitle,
    fontSize: 18,
    lineHeight: 24,
    color: Colors.textPrimary,
    fontWeight: '700',
    flexShrink: 1,
  },
  subtitle: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionText: {
    ...Typography.bodySmall,
    color: Colors.primaryDark,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.7,
  },
});
