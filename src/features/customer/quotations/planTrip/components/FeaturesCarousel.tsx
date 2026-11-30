/**
 * ------------------------------------------------------------------
 * FeaturesCarousel — "Why Urban Cruise", swiped sideways
 * ------------------------------------------------------------------
 *   [🔧 Well-maintained] [🎧 24/7 support] [🧾 Transparent…  ›
 *
 * Cards scroll horizontally and snap one card at a time. The next
 * card peeks in from the right so it is clear there is more. The
 * scroll runs edge to edge (it cancels the screen's side padding
 * with `bleed`) so cards do not get cut at the padding line.
 * ------------------------------------------------------------------ */
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing, Typography } from '@theme';

import type { CompanyProfile } from '../company';
import { companyIcon } from './companyIcons';
import { toneColors } from './companyTones';
import { SectionHeading } from './SectionHeading';

type Props = {
  features: CompanyProfile['features'];
  /** The screen's horizontal padding, so the scroll can run edge to edge. */
  bleed: number;
};

const CARD_WIDTH = 148;
const CARD_GAP = Spacing.sm;

export const FeaturesCarousel: React.FC<Props> = ({ features, bleed }) => {
  if (features.items.length === 0) return null;

  return (
    <View>
      <SectionHeading title={features.title} />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_WIDTH + CARD_GAP}
        decelerationRate="fast"
        style={{ marginHorizontal: -bleed }}
        contentContainerStyle={[styles.row, { paddingHorizontal: bleed }]}
      >
        {features.items.map(item => {
          const Icon = companyIcon(item.icon);
          const tone = toneColors(item.tone);
          return (
            <View
              key={item.title}
              style={styles.card}
              accessible
              accessibilityLabel={`${item.title}. ${item.text}`}
            >
              <View style={[styles.iconWrap, { backgroundColor: tone.bg }]}>
                <Icon size={20} color={tone.fg} strokeWidth={2} />
              </View>
              <Text style={styles.title} numberOfLines={2}>
                {item.title}
              </Text>
              <Text style={styles.text} numberOfLines={2}>
                {item.text}
              </Text>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    gap: CARD_GAP,
  },
  card: {
    width: CARD_WIDTH,
    backgroundColor: Colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    padding: Spacing.md,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: Radius.circle,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  title: {
    ...Typography.bodySmall,
    color: Colors.textPrimary,
    fontWeight: '700',
  },
  text: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginTop: 2,
  },
});
