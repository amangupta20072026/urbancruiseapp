/**
 * ------------------------------------------------------------------
 * VehicleDetailScreen (Customer) — one vehicle
 * ------------------------------------------------------------------
 *   ←
 *   [ photo ]
 *   Tempo Traveller                      [9–26 Seater]
 *   [AC] [Music] [Charging] [Recliner] [Luggage]
 *   About this vehicle
 *   Features            ✓ … ✓ …
 *   Ideal For           [Family] [Group] [Pilgrimage] [Corporate]
 *
 * Every word and icon comes from the backend catalog. A section with
 * nothing in it is left out. One photo per vehicle, no share or
 * favourite buttons.
 *
 *   loading (no cache)  → skeleton
 *   error   (no cache)  → ErrorView + Try again
 *   vehicle not found   → EmptyState (e.g. it was removed)
 * ------------------------------------------------------------------ */
import React, { useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ArrowLeft, Check } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';

import {
  EmptyState,
  ErrorView,
  SafeScreen,
  Skeleton,
} from '@shared/components';
import { Colors, Radius, Spacing, Typography } from '@theme';
import type { CustomerStackParamList } from '@navigation/types';

import { SeatPill } from '../components/SeatPill';
import { VehicleImage } from '../components/VehicleImage';
import { useFleet } from '../hooks/useFleet';
import { amenityIcon, idealForIcon } from '../icons';

type Nav = NativeStackNavigationProp<CustomerStackParamList, 'FleetVehicle'>;
type Route = RouteProp<CustomerStackParamList, 'FleetVehicle'>;

const IconTile: React.FC<{ Icon: LucideIcon; label: string }> = ({
  Icon,
  label,
}) => (
  <View style={styles.tile}>
    <View style={styles.tileIcon}>
      <Icon size={22} color={Colors.primaryDark} strokeWidth={1.9} />
    </View>
    <Text style={styles.tileLabel} numberOfLines={2}>
      {label}
    </Text>
  </View>
);

const VehicleDetailScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const { vehicleId } = useRoute<Route>().params;
  const { findVehicle, isLoading, isError, refetch } = useFleet();
  const vehicle = findVehicle(vehicleId);

  const onBack = useCallback(() => navigation.goBack(), [navigation]);

  const backButton = (
    <Pressable
      onPress={onBack}
      style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel="Go back"
    >
      <ArrowLeft size={22} color={Colors.textPrimary} strokeWidth={2.25} />
    </Pressable>
  );

  let body: React.ReactNode;
  if (isLoading) {
    body = (
      <View style={styles.content}>
        <Skeleton height={200} radius={Radius.lg} />
        <Skeleton height={28} width="60%" />
        <Skeleton height={80} radius={Radius.lg} />
        <Skeleton height={120} radius={Radius.lg} />
      </View>
    );
  } else if (isError) {
    body = (
      <ErrorView
        title="Couldn't load this vehicle"
        message="Please check your connection and try again."
        onRetry={refetch}
      />
    );
  } else if (!vehicle) {
    body = (
      <EmptyState
        title="Vehicle not found"
        message="This vehicle is no longer listed."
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
        <VehicleImage uri={vehicle.imageUrl} style={styles.photo} />

        <View style={styles.titleRow}>
          <Text
            style={styles.title}
            numberOfLines={2}
            accessibilityRole="header"
          >
            {vehicle.name}
          </Text>
          <SeatPill text={vehicle.seats} />
        </View>

        {vehicle.amenities.length > 0 ? (
          <View style={styles.tiles}>
            {vehicle.amenities.map(item => (
              <IconTile
                key={`${item.icon}-${item.label}`}
                Icon={amenityIcon(item.icon)}
                label={item.label}
              />
            ))}
          </View>
        ) : null}

        {vehicle.about ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>About this vehicle</Text>
            <Text style={styles.about}>{vehicle.about}</Text>
          </View>
        ) : null}

        {vehicle.features.length > 0 ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Features</Text>
            <View style={styles.features}>
              {vehicle.features.map(feature => (
                <View key={feature} style={styles.feature}>
                  <Check
                    size={16}
                    color={Colors.primaryDark}
                    strokeWidth={2.75}
                  />
                  <Text style={styles.featureText}>{feature}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {vehicle.idealFor.length > 0 ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Ideal For</Text>
            <View style={styles.tiles}>
              {vehicle.idealFor.map(item => (
                <IconTile
                  key={`${item.icon}-${item.label}`}
                  Icon={idealForIcon(item.icon)}
                  label={item.label}
                />
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>
    );
  }

  return (
    <SafeScreen edges={['top']} backgroundColor={Colors.surface}>
      <View style={styles.topBar}>{backButton}</View>
      {body}
    </SafeScreen>
  );
};

const styles = StyleSheet.create({
  topBar: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
  content: {
    padding: Spacing.lg,
    gap: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  photo: {
    width: '100%',
    height: 210,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  title: {
    ...Typography.h2,
    flex: 1,
    color: Colors.textPrimary,
  },
  tiles: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  tile: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.xs + 2,
  },
  tileIcon: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primaryTint,
  },
  tileLabel: {
    ...Typography.caption,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  card: {
    gap: Spacing.md,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surfaceMuted,
  },
  cardTitle: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '700',
  },
  about: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
  features: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: Spacing.sm + 2,
  },
  feature: {
    width: '50%',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.xs + 2,
    paddingRight: Spacing.sm,
  },
  featureText: {
    ...Typography.bodySmall,
    flex: 1,
    color: Colors.textPrimary,
  },
});

export default VehicleDetailScreen;
