/**
 * FleetCategoryCard — one category on the Plan a Trip page.
 *   ┌────────────────────────────────────────┐
 *   │ [photos]   01. Cars & SUVs           › │
 *   │            Sedan • SUV • MUV           │
 *   │            [4–7 Seater]                │
 *   └────────────────────────────────────────┘
 * One hero photo fills the picture box; two overlap diagonally.
 */
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';

import { Colors, Radius, Shadows, Spacing, Typography } from '@theme';

import type { FleetCategory } from '../types';
import { SeatPill } from './SeatPill';
import { VehicleImage } from './VehicleImage';

type Props = {
  category: FleetCategory;
  /** 0-based position, shown as "01.", "02." … */
  index: number;
  onPress: (categoryId: string) => void;
};

export const FleetCategoryCard: React.FC<Props> = ({
  category,
  index,
  onPress,
}) => {
  const [first, second] = category.heroVehicles;
  const number = String(index + 1).padStart(2, '0');

  return (
    <Pressable
      onPress={() => onPress(category.id)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`${category.title}, ${category.seats}`}
      accessibilityHint="Shows the vehicles in this category"
    >
      <View style={styles.photos}>
        {second ? (
          <>
            <VehicleImage uri={first.imageUrl} style={styles.photoBack} />
            <VehicleImage uri={second.imageUrl} style={styles.photoFront} />
          </>
        ) : first ? (
          <VehicleImage uri={first.imageUrl} style={styles.photoSingle} />
        ) : null}
      </View>

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {number}. {category.title}
        </Text>
        {category.types ? (
          <Text style={styles.types} numberOfLines={3}>
            {category.types}
          </Text>
        ) : null}
        <SeatPill text={category.seats} />
      </View>

      <ChevronRight size={20} color={Colors.primaryDark} strokeWidth={2.5} />
    </Pressable>
  );
};

const PHOTO_BOX_WIDTH = 124;
const PHOTO_BOX_HEIGHT = 88;

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.xs,
  },
  pressed: {
    opacity: 0.85,
  },
  photos: {
    width: PHOTO_BOX_WIDTH,
    height: PHOTO_BOX_HEIGHT,
  },
  photoSingle: {
    width: PHOTO_BOX_WIDTH,
    height: PHOTO_BOX_HEIGHT,
  },
  photoBack: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 92,
    height: 56,
  },
  photoFront: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 100,
    height: 62,
  },
  body: {
    flex: 1,
    gap: Spacing.xs,
  },
  title: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '700',
  },
  types: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
});
