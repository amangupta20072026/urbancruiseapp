/**
 * ------------------------------------------------------------------
 * FleetSection — "Our fleet" on the Plan a Trip page
 * ------------------------------------------------------------------
 *   Our fleet                                  View all →
 *   Find the perfect vehicle for every journey.
 *   [Car & SUVs                         ›]
 *   [Luxury Cars, SUVs, Vans            ›]
 *   [Tempo Traveller                    ›]
 *   [Urbania                            ›]
 *   [Mini Bus                           ›]
 *   [Luxury Buses                       ›]
 *   [trust points from the backend]
 *
 * The catalog comes from the backend (GET /config/fleet):
 *   loading, nothing cached → two skeleton cards
 *   failed, nothing cached  → the section hides (the page never waits
 *                             on it); the Fleet screen has Try again
 *   empty catalog           → the section hides
 * The screen owns navigation and passes the two callbacks.
 * ------------------------------------------------------------------ */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Skeleton } from '@shared/components';
import { Colors, Radius, Spacing, Typography } from '@theme';

import { useFleet } from '../hooks/useFleet';
import { FleetCategoryCard } from './FleetCategoryCard';
import { FleetTrustStrip } from './FleetTrustStrip';
import { SectionHeading } from '@features/customer/quotations/planTrip/components/SectionHeading';

type Props = {
  onViewAll: () => void;
  onCategoryPress: (categoryId: string) => void;
};

export const FleetSection: React.FC<Props> = ({
  onViewAll,
  onCategoryPress,
}) => {
  const { categories, trustPoints, isLoading } = useFleet();

  if (!isLoading && categories.length === 0) return null;

  return (
    <View>
      <SectionHeading
        title="Our fleet"
        actionLabel="View all"
        onActionPress={onViewAll}
      />
      <Text style={styles.subtitle}>
        Find the perfect vehicle for every journey.
      </Text>

      <View style={styles.list}>
        {isLoading && categories.length === 0 ? (
          <>
            <Skeleton height={112} radius={Radius.lg} />
            <Skeleton height={112} radius={Radius.lg} />
          </>
        ) : (
          categories.map(category => (
            <FleetCategoryCard
              key={category.id}
              category={category}
              onPress={onCategoryPress}
            />
          ))
        )}
        {categories.length > 0 ? (
          <FleetTrustStrip points={trustPoints} />
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  subtitle: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    marginTop: -Spacing.sm,
    marginBottom: Spacing.md,
  },
  list: {
    gap: Spacing.md,
  },
});
