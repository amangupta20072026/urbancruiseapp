/**
 * ------------------------------------------------------------------
 * SocialRow — "Loved by travellers": all social numbers in one card
 * ------------------------------------------------------------------
 *   (G)     (f)    (◎)    (in)    (▶)      ← real brand icons on a
 *  4000+   10K+   2000+   1000+   1000+      soft circle in the
 *  Reviews Followers …                       brand's colour
 *
 * Icons are PNGs in src/assets/images/social/ (48 × 48, icons8
 * "Color" style). They are drawn at ICON_SIZE (24 pt) so a 48 px file
 * stays sharp on 2× screens. A platform with no icon file (e.g. a new
 * one from a future backend) falls back to a letter in its colour.
 *
 * TAP: a platform with a `url` opens that page (the platform's app if
 * installed, else the browser). One with no url is not tappable. If
 * the phone cannot open it, a toast says so.
 *
 * Credit: icons8's free licence needs "Icons by Icons8" with a link
 * somewhere in the app unless the company has a paid plan.
 * ------------------------------------------------------------------ */
import React, { useCallback } from 'react';
import {
  Image,
  type ImageSourcePropType,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { logEvent } from '@services/telemetry';
import { toast } from '@services/toast';

import { Colors, Radius, Spacing, Typography } from '@theme';

import type { CompanyProfile } from '../company';
import { SectionHeading } from './SectionHeading';

type Props = {
  social: CompanyProfile['social'];
};

const ICON_SIZE = 24;
const CIRCLE_SIZE = 40;

type PlatformStyle = {
  icon: ImageSourcePropType | null;
  /** Soft circle behind the icon. */
  tint: string;
  /** Fallback letter + its colour when there is no icon. */
  letter: string;
  color: string;
};

const PLATFORMS: Record<string, PlatformStyle> = {
  google: {
    icon: require('@assets/images/social/google.png'),
    tint: '#E8F0FE',
    letter: 'G',
    color: '#4285F4',
  },
  facebook: {
    icon: require('@assets/images/social/facebook.png'),
    tint: '#E7F0FD',
    letter: 'f',
    color: '#1877F2',
  },
  instagram: {
    icon: require('@assets/images/social/instagram.png'),
    tint: '#FDE8EF',
    letter: 'IG',
    color: '#E4405F',
  },
  linkedin: {
    icon: require('@assets/images/social/linkedin.png'),
    tint: '#E6F0FA',
    letter: 'in',
    color: '#0A66C2',
  },
  youtube: {
    icon: require('@assets/images/social/youtube.png'),
    tint: '#FFE5E5',
    letter: '▶',
    color: '#FF0000',
  },
};

const DEFAULT_PLATFORM: PlatformStyle = {
  icon: null,
  tint: Colors.primaryTint,
  letter: '•',
  color: Colors.primaryDark,
};

export const SocialRow: React.FC<Props> = ({ social }) => {
  const openPage = useCallback((platform: string, url: string) => {
    logEvent('plan_trip.social_opened', { platform });
    Linking.openURL(url).catch(() => {
      toast.error('Could not open the page', {
        description: 'Please try again in a moment.',
      });
    });
  }, []);

  if (social.items.length === 0) return null;

  return (
    <View>
      <SectionHeading title={social.title} />
      <View style={styles.card}>
        {social.items.map(item => {
          const platform = PLATFORMS[item.platform] ?? DEFAULT_PLATFORM;
          const url = item.url;
          const content = (
            <>
              <View style={[styles.circle, { backgroundColor: platform.tint }]}>
                {platform.icon ? (
                  <Image
                    source={platform.icon}
                    style={styles.icon}
                    resizeMode="contain"
                  />
                ) : (
                  <Text
                    style={[styles.letter, { color: platform.color }]}
                    numberOfLines={1}
                  >
                    {platform.letter}
                  </Text>
                )}
              </View>
              <Text style={styles.value} numberOfLines={1}>
                {item.value}
              </Text>
              <Text style={styles.label} numberOfLines={1}>
                {item.label}
              </Text>
            </>
          );

          const a11yLabel = `${item.name}: ${item.value} ${item.label}`;

          return url ? (
            <Pressable
              key={item.platform}
              onPress={() => openPage(item.platform, url)}
              style={({ pressed }) => [styles.cell, pressed && styles.pressed]}
              accessibilityRole="link"
              accessibilityLabel={a11yLabel}
              accessibilityHint={`Opens Urban Cruise on ${item.name}`}
            >
              {content}
            </Pressable>
          ) : (
            <View
              key={item.platform}
              style={styles.cell}
              accessible
              accessibilityLabel={a11yLabel}
            >
              {content}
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
  circle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: Radius.circle,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  icon: {
    width: ICON_SIZE,
    height: ICON_SIZE,
  },
  letter: {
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
  pressed: {
    opacity: 0.6,
  },
});
