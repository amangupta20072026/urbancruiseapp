/**
 * ------------------------------------------------------------------
 * FleetScreen (Customer) — "Our Fleet"
 * ------------------------------------------------------------------
 * Opened from "View all" in the Plan a Trip "Our fleet" section. One
 * card per category with a row of vehicle photos, from the backend
 * catalog (GET /config/fleet).
 *
 *   ┌ ← Our Fleet                                 ┐
 *   │ [ All vehicles are well-maintained … ]      │
 *   │ ┃ 01. Cars & SUVs                         › │
 *   │   Typical capacity: 4–7 passengers          │
 *   │   [Sedan] [SUV / MUV]                       │
 *   │ ┃ 04. Buses                               › │
 *   │   [Mini Bus] [Luxury Bus] [+3 More]
 *   └─────────────────────────────────────────────┘
 *
 *   category title / "+N More"  → FleetCategory (the vehicle list)
 *   vehicle photo               → FleetVehicle (the vehicle details)
 *
 *   loading (no cache) → skeleton cards
 *   error   (no cache) → ErrorView + Try again
 *   empty catalog      → EmptyState
 * ------------------------------------------------------------------ */
import React, { useCallback } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ShieldCheck } from 'lucide-react-native';

import {
  EmptyState,
  ErrorView,
  SafeScreen,
  ScreenHeader,
  Skeleton,
} from '@shared/components';
import { Colors, Radius, Spacing, Typography } from '@theme';
import type { CustomerStackParamList } from '@navigation/types';

import { FleetOverviewCard } from '../components/FleetOverviewCard';
import { useFleet } from '../hooks/useFleet';

type Nav = NativeStackNavigationProp<CustomerStackParamList, 'FleetCatalog'>;

const FleetScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const { categories, isLoading, isError, refetch } = useFleet();

  const onBack = useCallback(() => navigation.goBack(), [navigation]);
  const onOpenCategory = useCallback(
    (categoryId: string) =>
      navigation.navigate('FleetCategory', { categoryId }),
    [navigation],
  );
  const onOpenVehicle = useCallback(
    (vehicleId: string) => navigation.navigate('FleetVehicle', { vehicleId }),
    [navigation],
  );

  return (
    <SafeScreen edges={['top']} backgroundColor={Colors.background}>
      <ScreenHeader
        title="Our Fleet"
        subtitle="Choose the perfect vehicle for every journey"
        onBack={onBack}
      />

      {isLoading ? (
        <View style={styles.content}>
          <Skeleton height={64} radius={Radius.lg} />
          <Skeleton height={150} radius={Radius.lg} />
          <Skeleton height={150} radius={Radius.lg} />
          <Skeleton height={150} radius={Radius.lg} />
        </View>
      ) : isError ? (
        <ErrorView
          title="Couldn't load the fleet"
          message="Please check your connection and try again."
          onRetry={refetch}
        />
      ) : categories.length === 0 ? (
        <EmptyState
          title="No vehicles to show yet"
          message="Please check back soon."
        />
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.notice}>
            <ShieldCheck size={22} color={Colors.primaryDark} strokeWidth={2} />
            <Text style={styles.noticeText}>
              All vehicles are well-maintained, sanitized and driven by
              experienced professionals.
            </Text>
          </View>

          {categories.map((category, index) => (
            <FleetOverviewCard
              key={category.id}
              category={category}
              index={index}
              onOpenCategory={onOpenCategory}
              onOpenVehicle={onOpenVehicle}
            />
          ))}
        </ScrollView>
      )}
    </SafeScreen>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: Spacing.lg,
    gap: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    backgroundColor: Colors.primaryTint,
  },
  noticeText: {
    ...Typography.bodySmall,
    flex: 1,
    color: Colors.textPrimary,
  },
});

export default FleetScreen;
