/** FleetTrustStrip — short promises under the fleet cards, from the backend. */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing, Typography } from '@theme';

import { trustIcon } from '../icons';
import type { FleetTrustPoint } from '../types';

type Props = {
  points: readonly FleetTrustPoint[];
};

export const FleetTrustStrip: React.FC<Props> = ({ points }) => {
  if (points.length === 0) return null;

  return (
    <View style={styles.strip}>
      {points.map(({ icon, label }) => {
        const Icon = trustIcon(icon);
        return (
          <View key={label} style={styles.item}>
            <Icon size={22} color={Colors.primaryDark} strokeWidth={2} />
            <Text style={styles.label}>{label}</Text>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  strip: {
    flexDirection: 'row',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    backgroundColor: Colors.primaryTint,
  },
  item: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs + 2,
  },
  label: {
    ...Typography.caption,
    flex: 1,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
});
