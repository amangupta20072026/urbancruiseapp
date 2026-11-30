/**
 * SectionHeading — title above a Plan a Trip section, with an
 * optional action link on the right ("Explore all →"). One place for
 * the spacing and type scale, so every section lines up.
 */
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ArrowRight } from 'lucide-react-native';

import { Colors, Spacing, Typography } from '@theme';

type Props = {
  title: string;
  actionLabel?: string;
  onActionPress?: () => void;
};

export const SectionHeading: React.FC<Props> = ({
  title,
  actionLabel,
  onActionPress,
}) => (
  <View style={styles.row}>
    <Text style={styles.title} accessibilityRole="header">
      {title}
    </Text>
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
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  title: {
    ...Typography.subtitle,
    fontSize: 18,
    lineHeight: 24,
    color: Colors.textPrimary,
    fontWeight: '700',
    flexShrink: 1,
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
