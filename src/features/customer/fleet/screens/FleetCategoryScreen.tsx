/**
 * ------------------------------------------------------------------
 * FleetCategoryScreen (Customer) — the vehicles of one category
 * ------------------------------------------------------------------
 * Opened from a category title or "+N More" on the Our Fleet screen, or
 * from a category card on the Plan a Trip page.
 *
 *   ┌ ← Vans & Group Vehicles                     ┐
 *   │ Choose the right vehicle for your journey   │
 *   │ [photo] Tempo Traveller                   › │
 *   │         Pushback seats …   [9–26 Seater]    │
 *   └─────────────────────────────────────────────┘
 *
 * Tapping a row opens FleetVehicle (the vehicle details). A "Need help
 * choosing?" card under the list opens the Support screen (call /
 * WhatsApp / email) through "Contact Us".
 *
 *   loading (no cache) → skeleton rows
 *   error   (no cache) → ErrorView + Try again
 *   unknown category   → EmptyState with Go back
 * ------------------------------------------------------------------ */
import React, { useCallback } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import {
  EmptyState,
  ErrorView,
  SafeScreen,
  ScreenHeader,
  Skeleton,
} from '@shared/components';
import { Colors, Radius, Spacing } from '@theme';
import type { CustomerStackParamList } from '@navigation/types';

import { FleetHelpCard } from '../components/FleetHelpCard';
import { VehicleRow } from '../components/VehicleRow';
import { useFleet } from '../hooks/useFleet';

type Nav = NativeStackNavigationProp<CustomerStackParamList, 'FleetCategory'>;
type Route = RouteProp<CustomerStackParamList, 'FleetCategory'>;

const FleetCategoryScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const { categoryId } = useRoute<Route>().params;
  const { findCategory, isLoading, isError, refetch } = useFleet();
  const category = findCategory(categoryId);

  const onBack = useCallback(() => navigation.goBack(), [navigation]);
  const onContactPress = useCallback(
    () => navigation.navigate('Support'),
    [navigation],
  );
  const onVehiclePress = useCallback(
    (vehicleId: string) => navigation.navigate('FleetVehicle', { vehicleId }),
    [navigation],
  );

  let body: React.ReactNode;
  if (isLoading) {
    body = (
      <View style={styles.content}>
        <Skeleton height={92} radius={Radius.lg} />
        <Skeleton height={92} radius={Radius.lg} />
        <Skeleton height={92} radius={Radius.lg} />
      </View>
    );
  } else if (isError) {
    body = (
      <ErrorView
        title="Couldn't load the fleet"
        message="Please check your connection and try again."
        onRetry={refetch}
      />
    );
  } else if (!category) {
    body = (
      <EmptyState
        title="Category not found"
        message="This category is no longer listed."
        ctaLabel="Go back"
        onCtaPress={onBack}
      />
    );
  } else {
    body = (
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {category.vehicles.map(vehicle => (
          <VehicleRow
            key={vehicle.id}
            vehicle={vehicle}
            onPress={onVehiclePress}
          />
        ))}
        <FleetHelpCard onContactPress={onContactPress} />
      </ScrollView>
    );
  }

  return (
    <SafeScreen edges={['top']} backgroundColor={Colors.background}>
      <ScreenHeader
        title={category?.title ?? 'Our Fleet'}
        subtitle="Choose the right vehicle for your journey"
        onBack={onBack}
      />
      {body}
    </SafeScreen>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: Spacing.lg,
    gap: Spacing.md,
    paddingBottom: Spacing.xxxl,
  },
});

export default FleetCategoryScreen;
