/**
 * ------------------------------------------------------------------
 * SpiritualToursList — the region bands and tour cards
 * ------------------------------------------------------------------
 *   📍 NORTH TOURS
 *    🛕 Char Dham Yatra                 ›
 *    🛕 Ayodhya-Prayagraj-Varanasi      ›
 *   📍 WEST TOURS
 *    ॐ Ujjain-Omkareshwar               ›
 *
 * Used in two places, so both always look and behave the same:
 *   - SpiritualToursScreen (deep links, notifications)
 *   - the Spiritual Tours tab on Customer Home
 *
 * It is NOT a ScrollView: the parent owns scrolling and horizontal
 * padding. It renders its own loading, error and empty states, and
 * tapping a card opens the tour detail screen.
 *
 * Data: GET /config/spiritual-tours via useTourSections (cached), so
 * both places share one request.
 * ------------------------------------------------------------------ */
import React, { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { EmptyState, ErrorView, Skeleton } from '@shared/components';
import { Spacing } from '@theme';
import { logEvent } from '@services/telemetry';
import type { CustomerStackParamList } from '@navigation/types';

import { RegionHeader } from './RegionHeader';
import { TourCard } from './TourCard';
import { useTourSections } from '../hooks/useSpiritualTours';
import type { SpiritualTour } from '../types';

type Nav = NativeStackNavigationProp<CustomerStackParamList>;

/** Placeholder rows while the first load runs. Matches the row height. */
const SkeletonList: React.FC = () => (
  <View style={styles.skeletonWrap}>
    {[0, 1, 2, 3].map(i => (
      <Skeleton key={i} width="100%" height={76} radius={20} />
    ))}
  </View>
);

export const SpiritualToursList: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const { sections, isLoading, isError, isEmpty, refetch } = useTourSections();

  const onTourPress = useCallback(
    (tour: SpiritualTour) => {
      logEvent('spiritual_tours.tour_opened', {
        tourId: tour.id,
        region: tour.region,
      });
      navigation.navigate('SpiritualTourDetail', { tourId: tour.id });
    },
    [navigation],
  );

  const onRetry = useCallback(() => {
    refetch();
  }, [refetch]);

  return (
    <View>
      {isLoading ? <SkeletonList /> : null}

      {!isLoading && isError ? (
        <ErrorView
          title="Could not load tours"
          message="Please check your connection and try again."
          onRetry={onRetry}
        />
      ) : null}

      {isEmpty ? (
        <EmptyState
          title="No tours just yet"
          message="New spiritual journeys are being prepared. Please check back soon."
        />
      ) : null}

      {sections.map(section => (
        <View key={section.region} style={styles.section}>
          <RegionHeader label={section.label} />

          <View style={styles.rows}>
            {section.tours.map(tour => (
              <TourCard key={tour.id} tour={tour} onPress={onTourPress} />
            ))}
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    marginBottom: Spacing.lg,
  },
  rows: {
    // 8 pt between cards and 10 under the band: the cards must read
    // as belonging to the band above them, not float between bands.
    gap: Spacing.sm,
    marginTop: Spacing.sm + 2,
  },
  skeletonWrap: {
    gap: Spacing.sm,
  },
});
