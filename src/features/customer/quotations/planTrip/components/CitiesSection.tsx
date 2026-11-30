/**
 * ------------------------------------------------------------------
 * CitiesSection — "Pan-India in 21 cities"
 * ------------------------------------------------------------------
 *   Pan-India in 21 cities                View all →
 *   (📍 Delhi) (📍 Mumbai) (📍 Bengaluru) (📍 Jaipur)
 *   (📍 Pune) (+16 more)
 *
 * The page shows the first PREVIEW_COUNT cities. "View all" and the
 * "+N more" chip both open the full list in a sheet (the screen owns
 * the sheet and passes onViewAll). CityChips is reused as the
 * content of that sheet.
 * ------------------------------------------------------------------ */
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MapPin } from 'lucide-react-native';

import { Colors, Radius, Spacing, Typography } from '@theme';

import type { CompanyProfile } from '../company';
import { SectionHeading } from './SectionHeading';

type Props = {
  cities: CompanyProfile['cities'];
  onViewAll: () => void;
};

const PREVIEW_COUNT = 5;

export const CitiesSection: React.FC<Props> = ({ cities, onViewAll }) => {
  if (cities.names.length === 0) return null;

  const hasMore = cities.names.length > PREVIEW_COUNT;
  const hiddenCount = cities.names.length - PREVIEW_COUNT;

  return (
    <View>
      <SectionHeading
        title={cities.title}
        actionLabel={hasMore ? 'View all' : undefined}
        onActionPress={onViewAll}
      />
      <View style={styles.chips}>
        <CityChips names={cities.names.slice(0, PREVIEW_COUNT)} />
        {hasMore ? (
          <Pressable
            onPress={onViewAll}
            style={({ pressed }) => [
              styles.chip,
              styles.moreChip,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={`Show all ${cities.names.length} cities`}
          >
            <Text style={[styles.chipText, styles.moreText]}>
              +{hiddenCount} more
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
};

/** City chips with a pin. Renders a fragment so the parent wraps. */
export const CityChips: React.FC<{ names: string[] }> = ({ names }) => (
  <>
    {names.map(name => (
      <View key={name} style={styles.chip}>
        <MapPin size={13} color={Colors.primaryDark} strokeWidth={2.25} />
        <Text style={styles.chipText}>{name}</Text>
      </View>
    ))}
  </>
);

/** Wrapping container for CityChips inside the sheet. */
export const CityChipsWrap: React.FC<{ names: string[] }> = ({ names }) => (
  <View style={styles.chips}>
    <CityChips names={names} />
  </View>
);

const styles = StyleSheet.create({
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.surface,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.primaryTint,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
  },
  chipText: {
    ...Typography.bodySmall,
    color: Colors.textPrimary,
  },
  moreChip: {
    backgroundColor: Colors.primaryTint,
  },
  moreText: {
    color: Colors.primaryDark,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.7,
  },
});
