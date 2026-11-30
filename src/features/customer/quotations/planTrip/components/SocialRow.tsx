/**
 * SocialRow — "Loved by travellers": all social numbers in one card.
 *   (G)     (f)    (IG)    (in)    (▶)
 *  4000+   10K+   2000+   1000+   1000+
 * Reviews Followers …
 * Platform marks are a letter in the platform's colour (the icon set
 * has no brand logos).
 */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing, Typography } from '@theme';

import type { CompanyProfile } from '../company';
import { SectionHeading } from './SectionHeading';

type Props = {
  social: CompanyProfile['social'];
};

const PLATFORM_MARK: Record<string, { letter: string; color: string }> = {
  google: { letter: 'G', color: '#4285F4' },
  facebook: { letter: 'f', color: '#1877F2' },
  instagram: { letter: 'IG', color: '#C13584' },
  linkedin: { letter: 'in', color: '#0A66C2' },
  youtube: { letter: '▶', color: '#FF0000' },
};

const DEFAULT_MARK = { letter: '•', color: Colors.primaryDark };

export const SocialRow: React.FC<Props> = ({ social }) => {
  if (social.items.length === 0) return null;

  return (
    <View>
      <SectionHeading title={social.title} />
      <View style={styles.card}>
        {social.items.map(item => {
          const mark = PLATFORM_MARK[item.platform] ?? DEFAULT_MARK;
          return (
            <View
              key={item.platform}
              style={styles.cell}
              accessible
              accessibilityLabel={`${item.name}: ${item.value} ${item.label}`}
            >
              <View style={[styles.mark, { borderColor: mark.color }]}>
                <Text
                  style={[styles.markText, { color: mark.color }]}
                  numberOfLines={1}
                >
                  {mark.letter}
                </Text>
              </View>
              <Text style={styles.value} numberOfLines={1}>
                {item.value}
              </Text>
              <Text style={styles.label} numberOfLines={1}>
                {item.label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xs,
  },
  cell: {
    flex: 1,
    alignItems: 'center',
  },
  mark: {
    width: 36,
    height: 36,
    borderRadius: Radius.circle,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  markText: {
    ...Typography.bodySmall,
    fontWeight: '800',
  },
  value: {
    ...Typography.bodySmall,
    color: Colors.textPrimary,
    fontWeight: '800',
  },
  label: {
    ...Typography.caption,
    fontSize: 11,
    color: Colors.textSecondary,
  },
});
