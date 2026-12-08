/**
 * ------------------------------------------------------------------
 * TrustedLogos — "Trusted by 500+ companies in India"
 * ------------------------------------------------------------------
 *   ───── Trusted by 500+ companies in India ─────
 *   ┌────────────────────────────────────────────┐
 *   │ ‹ INDIRA IVF | IIT | ISKCON | ZEE | acc… ‹ │  ← slides left
 *   └────────────────────────────────────────────┘
 *
 * The logo strip image slides slowly to the left and loops without a
 * gap (two copies side by side; when the first has fully left, the
 * position jumps back by one copy, which looks the same).
 *
 * The image is drawn at a fixed height with its width taken from
 * the profile's aspect ratio, so it is never cropped or squashed.
 *
 * - Reduce Motion on → no animation; the strip can be swiped by hand.
 * - The loop stops while the screen is not focused (saves battery).
 * ------------------------------------------------------------------ */
import React, { useEffect } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { Colors, Spacing, Typography } from '@theme';

import { CARD_RADIUS, cardSurface } from '../cardStyle';

import type { CompanyClients } from '../company';

type Props = {
  clients: CompanyClients;
};

const LOGO_HEIGHT = 52;
/** Slide speed in points per second. */
const SPEED = 28;

export const TrustedLogos: React.FC<Props> = ({ clients }) => {
  const reduceMotion = useReducedMotion();
  const isFocused = useIsFocused();
  const offset = useSharedValue(0);

  const ratio = clients.logosAspectRatio > 0 ? clients.logosAspectRatio : 5;
  const stripWidth = Math.round(LOGO_HEIGHT * ratio);
  const animate = !!clients.logosImage && !reduceMotion && isFocused;

  useEffect(() => {
    if (!animate) {
      cancelAnimation(offset);
      return;
    }
    offset.set(0);
    offset.set(
      withRepeat(
        withTiming(-stripWidth, {
          duration: (stripWidth / SPEED) * 1000,
          easing: Easing.linear,
        }),
        -1,
        false,
      ),
    );
    return () => cancelAnimation(offset);
  }, [animate, offset, stripWidth]);

  const slideStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.get() }],
  }));

  return (
    <View>
      <View style={styles.headlineRow}>
        <View style={styles.rule} />
        <Text style={styles.headline} accessibilityRole="header">
          {clients.headline}
        </Text>
        <View style={styles.rule} />
      </View>

      {clients.logosImage ? (
        <View
          style={styles.card}
          accessible
          accessibilityLabel="Logos of companies that travel with Urban Cruise"
        >
          {/* The clip is on this inner view so the card keeps its shadow. */}
          <View style={styles.clip}>
            {reduceMotion ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <Image
                  source={clients.logosImage}
                  style={{ width: stripWidth, height: LOGO_HEIGHT }}
                  resizeMode="contain"
                />
              </ScrollView>
            ) : (
              <Animated.View style={[styles.track, slideStyle]}>
                <Image
                  source={clients.logosImage}
                  style={{ width: stripWidth, height: LOGO_HEIGHT }}
                  resizeMode="contain"
                />
                <Image
                  source={clients.logosImage}
                  style={{ width: stripWidth, height: LOGO_HEIGHT }}
                  resizeMode="contain"
                />
              </Animated.View>
            )}
          </View>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  headlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  rule: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.primaryTint,
  },
  headline: {
    ...Typography.bodySmall,
    color: Colors.textPrimary,
    fontWeight: '700',
    textAlign: 'center',
    flexShrink: 1,
  },
  card: {
    ...cardSurface,
    paddingVertical: Spacing.md,
  },
  clip: {
    // One pt less than the card, which has a 1 pt edge.
    borderRadius: CARD_RADIUS - 1,
    overflow: 'hidden',
  },
  track: {
    flexDirection: 'row',
  },
});
