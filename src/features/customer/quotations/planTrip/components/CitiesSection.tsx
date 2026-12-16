/**
 * ------------------------------------------------------------------
 * CitiesSection — "Pan-India in 21 Cities"
 * ------------------------------------------------------------------
 * Banner uses the existing Pan-India Travel Route Banner.png image.
 * City grid, highlighted city, View All and +N more remain unchanged.
 * ------------------------------------------------------------------
 */

import React from 'react';
import {
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { ArrowRight } from 'lucide-react-native';

import { Colors, Radius, Shadows, Spacing, Typography } from '@theme';

import type { CompanyProfile } from '../company';

type Props = {
  cities: CompanyProfile['cities'];
  onViewAll: () => void;
};

/** Cities shown on the page (3 columns × 4 rows). */
const PREVIEW_COUNT = 12;
const COLUMNS = 3;

/**
 * Existing Pan-India travel route banner.
 * Path relative to this component:
 * src/features/customer/quotations/planTrip/components/
 */
const PAN_INDIA_BANNER = require('../../../../../assets/images/Pan-India Travel Route Banner.png');

export const CitiesSection: React.FC<Props> = ({ cities, onViewAll }) => {
  const { names, highlighted } = cities;

  if (names.length === 0) return null;

  const visibleNames = names.slice(0, PREVIEW_COUNT);
  const hiddenCount = names.length - visibleNames.length;

  return (
    <View style={styles.card}>
      <View style={styles.clip}>
        {/* Pan-India image banner */}
        <ImageBackground
          source={PAN_INDIA_BANNER}
          style={styles.banner}
          resizeMode="cover"
          imageStyle={styles.bannerImage}
        >
          <View
            accessible
            accessibilityRole="header"
            accessibilityLabel={cities.title}
          >
            <Text style={styles.bannerLead}>{cities.lead}</Text>

            <Text style={styles.bannerCount}>
              <Text style={styles.bannerNumber}>{names.length}</Text> Cities
            </Text>
          </View>

          {cities.subtitle ? (
            <Text style={styles.bannerSubtitle}>{cities.subtitle}</Text>
          ) : null}
        </ImageBackground>

        {/* Cities */}
        <View style={styles.body}>
          <Pressable
            onPress={onViewAll}
            style={({ pressed }) => [styles.viewAll, pressed && styles.pressed]}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`View all, ${cities.title}`}
          >
            <Text style={styles.viewAllText}>View all</Text>

            <ArrowRight
              size={16}
              color={Colors.primaryDark}
              strokeWidth={2.5}
            />
          </Pressable>

          <CityGrid names={visibleNames} highlighted={highlighted} />

          {hiddenCount > 0 ? (
            <Pressable
              onPress={onViewAll}
              style={({ pressed }) => [
                styles.moreChip,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Show ${hiddenCount} more cities`}
            >
              <Text style={styles.moreText}>+{hiddenCount} more</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
};

/**
 * City chips in a 3-column grid.
 * Highlighted cities get a blue fill and border.
 */
export const CityGrid: React.FC<{
  names: string[];
  highlighted?: string[];
}> = ({ names, highlighted }) => {
  const rows: string[][] = [];

  for (let i = 0; i < names.length; i += COLUMNS) {
    rows.push(names.slice(i, i + COLUMNS));
  }

  return (
    <View style={styles.grid}>
      {rows.map(row => (
        <View key={row[0]} style={styles.gridRow}>
          {row.map(name => {
            const isHighlighted = highlighted?.includes(name) ?? false;

            return (
              <View
                key={name}
                style={[
                  styles.cell,
                  styles.chip,
                  isHighlighted && styles.chipHighlighted,
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    isHighlighted && styles.chipTextHighlighted,
                  ]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.85}
                >
                  {name}
                </Text>
              </View>
            );
          })}

          {Array.from({ length: COLUMNS - row.length }, (_, i) => (
            <View key={`spacer-${i}`} style={styles.cell} />
          ))}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  /* Card */
  card: {
    borderRadius: Radius.xxl,
    backgroundColor: Colors.surface,
    ...Shadows.sm,
  },

  clip: {
    borderRadius: Radius.xxl,
    overflow: 'hidden',
  },

  /* Image banner */
  banner: {
    minHeight: 150,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    justifyContent: 'center',
  },

  bannerImage: {
    borderTopLeftRadius: Radius.xxl,
    borderTopRightRadius: Radius.xxl,
  },

  bannerLead: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
    color: Colors.white,
  },

  bannerCount: {
    fontSize: 36,
    lineHeight: 44,
    fontWeight: '800',
    color: Colors.white,
  },

  bannerNumber: {
    color: Colors.secondary,
  },

  bannerSubtitle: {
    ...Typography.bodySmall,
    marginTop: Spacing.xs,
    color: Colors.white,
  },

  /* Body */
  body: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },

  viewAll: {
    alignSelf: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  viewAllText: {
    ...Typography.bodySmall,
    color: Colors.primaryDark,
    fontWeight: '700',
  },

  /* City grid */
  grid: {
    gap: Spacing.sm,
  },

  gridRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },

  cell: {
    flex: 1,
    minWidth: 0,
  },

  chip: {
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.xs,
  },

  chipHighlighted: {
    backgroundColor: Colors.completedTint,
    borderColor: Colors.completed,
    borderWidth: 1.5,
  },

  chipText: {
    ...Typography.bodySmall,
    color: Colors.textPrimary,
    fontWeight: '600',
    textAlign: 'center',
  },

  chipTextHighlighted: {
    fontWeight: '700',
  },

  /* +N more */
  moreChip: {
    alignSelf: 'center',
    minWidth: 160,
    height: 44,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },

  moreText: {
    ...Typography.bodySmall,
    color: Colors.primaryDark,
    fontWeight: '700',
  },

  pressed: {
    opacity: 0.7,
  },
});
