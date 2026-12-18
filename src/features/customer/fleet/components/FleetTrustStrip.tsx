/** FleetTrustStrip — three short promises under the fleet cards. */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Headphones, ShieldCheck, UserCheck } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';

import { Colors, Radius, Spacing, Typography } from '@theme';

const ITEMS: ReadonlyArray<{ Icon: LucideIcon; label: string }> = [
  { Icon: ShieldCheck, label: 'Well Maintained Vehicles' },
  { Icon: Headphones, label: '24/7 Customer Support' },
  { Icon: UserCheck, label: 'Experienced Drivers' },
];

export const FleetTrustStrip: React.FC = () => (
  <View style={styles.strip}>
    {ITEMS.map(({ Icon, label }) => (
      <View key={label} style={styles.item}>
        <Icon size={22} color={Colors.primaryDark} strokeWidth={2} />
        <Text style={styles.label}>{label}</Text>
      </View>
    ))}
  </View>
);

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
