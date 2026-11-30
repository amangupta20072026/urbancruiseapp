/**
 * TrustStats — three numbers under the carousel ("4000+ Google
 * reviews · 21 Cities · 500+ Corporate clients"). Each stat has its
 * own icon colour (tone) so they read at a glance. Values are display
 * strings and are never parsed. The star icon is filled.
 */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing, Typography } from '@theme';

import type { CompanyStat } from '../company';
import { companyIcon } from './companyIcons';
import { toneColors } from './companyTones';

type Props = {
  stats: CompanyStat[];
};

export const TrustStats: React.FC<Props> = ({ stats }) => {
  if (stats.length === 0) return null;

  return (
    <View style={styles.row}>
      {stats.map(stat => {
        const Icon = companyIcon(stat.icon);
        const tone = toneColors(stat.tone);
        const filled = stat.icon === 'star';
        return (
          <View
            key={`${stat.value}-${stat.label}`}
            style={styles.tile}
            accessible
            accessibilityLabel={`${stat.value} ${stat.label}`}
          >
            <View style={[styles.iconWrap, { backgroundColor: tone.bg }]}>
              <Icon
                size={20}
                color={tone.fg}
                fill={filled ? tone.fg : 'none'}
                strokeWidth={2}
              />
            </View>
            <Text style={styles.value}>{stat.value}</Text>
            <Text style={styles.label} numberOfLines={2}>
              {stat.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  tile: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xs,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: Radius.circle,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  value: {
    ...Typography.subtitle,
    fontSize: 19,
    lineHeight: 24,
    color: Colors.textPrimary,
    fontWeight: '800',
  },
  label: {
    ...Typography.caption,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});
