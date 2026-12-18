/**
 * ------------------------------------------------------------------
 * FleetOverviewCard — one category on the Our Fleet screen
 * ------------------------------------------------------------------
 *   ┃ 01. Cars & SUVs                                   ›
 *     Typical capacity: 4–7 passengers
 *   [photo]      [photo]      [photo]
 *   Tempo        Force        Luxury Van          (3 or fewer: all shown)
 *   [photo]      [photo]      [ +3 More ]         (more than 3: first 2
 *   Mini Bus     Luxury Bus                        and a "+N More" tile)
 *
 *   - The title row and "+N More" open the category's vehicle list.
 *   - A vehicle photo opens that vehicle's details.
 *   - Three slots per row, so each photo is large.
 * ------------------------------------------------------------------ */
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';

import { Colors, Radius, Shadows, Spacing, Typography } from '@theme';

import { formatCapacity } from '../format';
import type { FleetCategory } from '../types';
import { VehicleImage } from './VehicleImage';

const SLOTS = 3;
const PHOTO_HEIGHT = 68;

type Props = {
  category: FleetCategory;
  /** 0-based position, shown as "01.", "02." … */
  index: number;
  onOpenCategory: (categoryId: string) => void;
  onOpenVehicle: (vehicleId: string) => void;
};

export const FleetOverviewCard: React.FC<Props> = ({
  category,
  index,
  onOpenCategory,
  onOpenVehicle,
}) => {
  const number = String(index + 1).padStart(2, '0');
  const hasMore = category.vehicles.length > SLOTS;
  const shown = hasMore
    ? category.vehicles.slice(0, SLOTS - 1)
    : category.vehicles;
  const hiddenCount = category.vehicles.length - shown.length;
  const emptySlots = SLOTS - shown.length - (hasMore ? 1 : 0);

  return (
    <View style={styles.card}>
      <Pressable
        onPress={() => onOpenCategory(category.id)}
        style={({ pressed }) => [styles.header, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel={`${category.title}, ${category.seats}`}
        accessibilityHint="Shows the vehicles in this category"
      >
        <View style={styles.headerText}>
          <View style={styles.titleRow}>
            <View style={styles.bar} />
            <Text style={styles.title} numberOfLines={2}>
              {number}. {category.title}
            </Text>
          </View>
          {category.seats ? (
            <Text style={styles.capacity}>
              {formatCapacity(category.seats)}
            </Text>
          ) : null}
        </View>
        <ChevronRight size={22} color={Colors.primaryDark} strokeWidth={2.5} />
      </Pressable>

      <View style={styles.row}>
        {shown.map(vehicle => (
          <Pressable
            key={vehicle.id}
            onPress={() => onOpenVehicle(vehicle.id)}
            style={({ pressed }) => [styles.slot, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={`${vehicle.name}, ${vehicle.seats}`}
            accessibilityHint="Shows the vehicle details"
          >
            <VehicleImage uri={vehicle.imageUrl} style={styles.photo} />
            <Text style={styles.label} numberOfLines={2}>
              {vehicle.name}
            </Text>
          </Pressable>
        ))}
        {hasMore ? (
          <Pressable
            onPress={() => onOpenCategory(category.id)}
            style={({ pressed }) => [styles.slot, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={`Show ${hiddenCount} more vehicles in ${category.title}`}
          >
            <View style={styles.more}>
              <Text style={styles.moreText}>+{hiddenCount} More</Text>
            </View>
          </Pressable>
        ) : null}
        {Array.from({ length: emptySlots }, (_, i) => (
          <View key={`empty-${i}`} style={styles.slot} />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.xs,
  },
  pressed: {
    opacity: 0.8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  headerText: {
    flex: 1,
    gap: 3,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  bar: {
    width: 3,
    height: 18,
    borderRadius: 2,
    backgroundColor: Colors.primary,
  },
  title: {
    ...Typography.body,
    flexShrink: 1,
    color: Colors.textPrimary,
    fontWeight: '700',
  },
  capacity: {
    ...Typography.caption,
    color: Colors.textSecondary,
    paddingLeft: Spacing.sm + 3,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  slot: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    gap: Spacing.xs + 2,
  },
  photo: {
    width: '100%',
    height: PHOTO_HEIGHT,
  },
  label: {
    ...Typography.caption,
    color: Colors.textPrimary,
    fontWeight: '600',
    textAlign: 'center',
  },
  more: {
    width: '100%',
    height: PHOTO_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.md,
    backgroundColor: Colors.primaryTint,
  },
  moreText: {
    ...Typography.caption,
    color: Colors.primaryDark,
    fontWeight: '700',
  },
});
