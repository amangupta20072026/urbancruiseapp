/**
 * VehicleRow — one vehicle on the Fleet list: photo, name, one-line
 * summary, seat pill and a chevron. Tapping opens the vehicle detail.
 */
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';

import { Colors, Radius, Shadows, Spacing, Typography } from '@theme';

import type { FleetVehicle } from '../types';
import { SeatPill } from './SeatPill';
import { VehicleImage } from './VehicleImage';

type Props = {
  vehicle: FleetVehicle;
  onPress: (vehicleId: string) => void;
};

export const VehicleRow: React.FC<Props> = ({ vehicle, onPress }) => (
  <Pressable
    onPress={() => onPress(vehicle.id)}
    style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    accessibilityRole="button"
    accessibilityLabel={`${vehicle.name}, ${vehicle.seats}`}
    accessibilityHint="Shows the vehicle details"
  >
    <VehicleImage uri={vehicle.imageUrl} style={styles.photo} />
    <View style={styles.body}>
      <Text style={styles.name} numberOfLines={1}>
        {vehicle.name}
      </Text>
      {vehicle.summary ? (
        <Text style={styles.summary} numberOfLines={2}>
          {vehicle.summary}
        </Text>
      ) : null}
      <SeatPill text={vehicle.seats} />
    </View>
    <ChevronRight size={20} color={Colors.textSecondary} strokeWidth={2.25} />
  </Pressable>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.sm + 2,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.xs,
  },
  pressed: {
    opacity: 0.85,
  },
  photo: {
    width: 104,
    height: 70,
  },
  body: {
    flex: 1,
    gap: 3,
  },
  name: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '700',
  },
  summary: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
});
