/**
 * ------------------------------------------------------------------
 * FleetSection — "Our fleet" grid + "Explore all"
 * ------------------------------------------------------------------
 *   Our fleet                        Explore all →
 *   ┌────────┐  ┌────────┐  ┌────────┐
 *   │  [🚗]  │  │  [🚙]  │  │  [💎]  │
 *   │  Cars  │  │  SUVs  │  │ Luxury │
 *   └────────┘  └────────┘  └────────┘
 *   (second row: Traveller, Mini Bus, Buses)
 *
 * Three tiles per row (profile.fleet.featured), each an icon holder
 * above the name. "Explore all" opens
 * the full grouped list (FleetGroupsList) in a sheet — the screen
 * owns the sheet and passes onExplore. Browse-only; no prices.
 *
 * FleetGroupsList is the content of that sheet: Cars / Vans / Buses
 * with every vehicle type as a chip.
 * ------------------------------------------------------------------ */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing, Typography } from '@theme';

import { iconTile, tileSurface } from '../cardStyle';

import type { CompanyFleetGroup, CompanyProfile } from '../company';
import { companyIcon } from './companyIcons';
import { SectionHeading } from './SectionHeading';

type Props = {
  fleet: CompanyProfile['fleet'];
  onExplore: () => void;
};

export const FleetSection: React.FC<Props> = ({ fleet, onExplore }) => {
  if (fleet.featured.length === 0) return null;

  return (
    <View>
      <SectionHeading
        title={fleet.title}
        actionLabel={fleet.groups.length > 0 ? 'Explore all' : undefined}
        onActionPress={onExplore}
      />
      <View style={styles.grid}>
        {fleet.featured.map(tile => {
          const Icon = companyIcon(tile.icon);
          return (
            <View key={tile.label} style={styles.tile}>
              <View style={styles.tileIcon}>
                <Icon size={22} color={Colors.primaryDark} strokeWidth={2} />
              </View>
              <Text style={styles.tileText} numberOfLines={1}>
                {tile.label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

/* ---------------------------------------------------------------- */

export const FleetGroupsList: React.FC<{ groups: CompanyFleetGroup[] }> = ({
  groups,
}) => (
  <View>
    {groups.map((group, index) => {
      const Icon = companyIcon(group.icon);
      return (
        <View
          key={group.id}
          style={[styles.group, index > 0 && styles.groupDivider]}
        >
          <View style={styles.groupHeader}>
            <View style={styles.groupIcon}>
              <Icon size={18} color={Colors.primaryDark} strokeWidth={2} />
            </View>
            <Text style={styles.groupTitle} accessibilityRole="header">
              {group.title}
            </Text>
          </View>
          <View style={styles.chips}>
            {group.types.map(type => (
              <View key={type} style={styles.chip}>
                <Text style={styles.chipText}>{type}</Text>
              </View>
            ))}
          </View>
        </View>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  /* Grid */
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: Spacing.sm,
  },
  tile: {
    ...tileSurface,
    // Three per row with an 8 pt gap.
    width: '32%',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xs,
  },
  tileIcon: {
    ...iconTile(44),
    backgroundColor: Colors.primaryTint,
  },
  tileText: {
    ...Typography.bodySmall,
    color: Colors.textPrimary,
    fontWeight: '600',
    textAlign: 'center',
    alignSelf: 'stretch',
  },

  /* Groups (sheet) */
  group: {
    paddingVertical: Spacing.md,
  },
  groupDivider: {
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  groupIcon: {
    width: 32,
    height: 32,
    borderRadius: Radius.circle,
    backgroundColor: Colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupTitle: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '700',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chip: {
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
  },
  chipText: {
    ...Typography.bodySmall,
    color: Colors.textPrimary,
  },
});
