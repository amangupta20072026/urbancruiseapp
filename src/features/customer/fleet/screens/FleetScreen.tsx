/**
 * ------------------------------------------------------------------
 * FleetScreen (Customer) — "Our Fleet"
 * ------------------------------------------------------------------
 * Opened from "View all" or a category card in the Plan a Trip "Our
 * fleet" section. Every vehicle, grouped by category, from the
 * backend catalog (GET /config/fleet).
 *
 *   ┌ ← Our Fleet                                 ┐
 *   │ [ All vehicles are well-maintained … ]      │
 *   │ ▌Cars & SUVs                    [4–7 Seater]│
 *   │   [photo] Sedan                          ›  │
 *   │ ▌Buses                         [20–56 Seater]│
 *   └─────────────────────────────────────────────┘
 *
 *   loading (no cache) → skeleton rows
 *   error   (no cache) → ErrorView + Try again
 *   empty catalog      → EmptyState
 * `categoryId` (from a category card) scrolls that group into view.
 * ------------------------------------------------------------------ */
import React, { useCallback, useEffect, useRef } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { LayoutChangeEvent } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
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

import { SeatPill } from '../components/SeatPill';
import { VehicleRow } from '../components/VehicleRow';
import { useFleet } from '../hooks/useFleet';

type Nav = NativeStackNavigationProp<CustomerStackParamList, 'FleetCatalog'>;
type Route = RouteProp<CustomerStackParamList, 'FleetCatalog'>;

const FleetScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const categoryId = useRoute<Route>().params?.categoryId;
  const { categories, isLoading, isError, refetch } = useFleet();

  const scrollRef = useRef<ScrollView>(null);
  const groupTops = useRef<Record<string, number>>({});
  const scrolledTo = useRef<string | null>(null);

  const scrollToGroup = useCallback((id: string | undefined) => {
    if (!id || scrolledTo.current === id) return;
    const top = groupTops.current[id];
    if (top === undefined) return;
    scrolledTo.current = id;
    scrollRef.current?.scrollTo({
      y: Math.max(top - Spacing.sm, 0),
      animated: false,
    });
  }, []);

  // The groups mount after the catalog loads, so try again when it does.
  useEffect(() => {
    scrollToGroup(categoryId);
  }, [categoryId, categories, scrollToGroup]);

  const onGroupLayout = useCallback(
    (id: string) => (event: LayoutChangeEvent) => {
      groupTops.current[id] = event.nativeEvent.layout.y;
      scrollToGroup(categoryId);
    },
    [categoryId, scrollToGroup],
  );

  const onBack = useCallback(() => navigation.goBack(), [navigation]);
  const onVehiclePress = useCallback(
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
          <Skeleton height={92} radius={Radius.lg} />
          <Skeleton height={92} radius={Radius.lg} />
          <Skeleton height={92} radius={Radius.lg} />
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
          ref={scrollRef}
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

          {categories.map(category => (
            <View
              key={category.id}
              style={styles.group}
              onLayout={onGroupLayout(category.id)}
            >
              <View style={styles.groupHeader}>
                <View style={styles.groupTitleRow}>
                  <View style={styles.groupBar} />
                  <Text style={styles.groupTitle} numberOfLines={1}>
                    {category.title}
                  </Text>
                </View>
                <SeatPill text={category.seats} />
              </View>
              {category.vehicles.map(vehicle => (
                <VehicleRow
                  key={vehicle.id}
                  vehicle={vehicle}
                  onPress={onVehiclePress}
                />
              ))}
            </View>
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
  group: {
    gap: Spacing.md,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  groupTitleRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  groupBar: {
    width: 4,
    height: 18,
    borderRadius: 2,
    backgroundColor: Colors.primary,
  },
  groupTitle: {
    ...Typography.body,
    flexShrink: 1,
    color: Colors.textPrimary,
    fontWeight: '700',
  },
});

export default FleetScreen;
