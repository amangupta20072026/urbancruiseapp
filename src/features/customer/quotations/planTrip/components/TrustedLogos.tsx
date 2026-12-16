/**
 * ------------------------------------------------------------------
 * TrustedLogos — "Trusted by 500+ companies in India"
 * ------------------------------------------------------------------
 *   ─────── 🛡 Trusted by 500+ companies in India ───────
 *   ┌────────────────────────────────────────────────────┐
 *   │░ INDIRA IVF | IIT | ISKCON | JioSaavn | LIVSPACE  ░│ ← slides left
 *   │ ─────────────────────────────────────────────────── │
 *   │░ ZEE | accenture | CATHAY | CEAT | EY | General   ░│ → slides right
 *   └────────────────────────────────────────────────────┘
 *    ░ = soft white fade at both edges, so logos glide in and out
 *
 * Two lanes, each its own image, sliding in OPPOSITE directions at
 * slightly different speeds. Every logo is drawn about twice as large
 * as in the old single-strip version, so names are readable.
 *
 * HOW THE LOOP WORKS
 *   A lane image is repeated side by side. When the track has moved by
 *   exactly one image width, it jumps back by one image width, which
 *   looks identical, so there is no visible seam. Each lane image has a
 *   white gap and a divider built into its right end, so the join looks
 *   like any other gap between two logos.
 *   Enough copies are drawn to cover wide screens (tablets) too.
 *
 * HOW IT MOVES
 *   A frame callback on the UI thread advances the position by
 *   `speed × time since last frame`. It does not depend on the JS
 *   thread, and it keeps its position when paused, so the strip carries
 *   on from where it stopped instead of jumping back to the start.
 *
 * - Reduce Motion on → no animation; each lane can be swiped by hand.
 * - The loop pauses while the screen is not focused (saves battery).
 * ------------------------------------------------------------------ */
import React, { useCallback, useEffect, useState } from 'react';
import {
  Image,
  type LayoutChangeEvent,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { ShieldCheck } from 'lucide-react-native';
import Animated, {
  useAnimatedStyle,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { Colors, Spacing, Typography } from '@theme';

import { CARD_RADIUS, cardSurface } from '../cardStyle';

import type { CompanyClients, CompanyLogoLane } from '../company';

type Props = {
  clients: CompanyClients;
};

/** Height of one lane in points. Logos are drawn at this scale. */
const LANE_HEIGHT = 46;
/** Width of the soft white fade at each edge of the card. */
const FADE_WIDTH = 28;
/** Slide speed in points per second: [first lane, second lane]. */
const LANE_SPEEDS = [26, 22] as const;
/**
 * Longest time step (ms) one frame may move the strip. After a stall
 * (e.g. the app was paused) the first frame reports a long gap; without
 * this cap the strip would jump.
 */
const MAX_FRAME_MS = 64;

type Direction = 'left' | 'right';

/**
 * Moves the track by `step` and wraps it back into (-width, 0].
 * One full image width looks identical to none, so the wrap is invisible.
 * (A step is always far smaller than the width, so one wrap is enough.)
 */
export function advanceOffset(
  offset: number,
  step: number,
  width: number,
): number {
  'worklet';
  const next = offset + step;
  if (next <= -width) {
    return next + width;
  }
  if (next > 0) {
    return next - width;
  }
  return next;
}

/* ── Edge fade ──────────────────────────────────────────────────── */

const FadeEdge: React.FC<{ side: 'left' | 'right' }> = ({ side }) => {
  const id = `trustedFade${side}`;
  const fromOpacity = side === 'left' ? 1 : 0;
  const toOpacity = side === 'left' ? 0 : 1;

  return (
    <View
      pointerEvents="none"
      style={[
        styles.fade,
        side === 'left' ? styles.fadeLeft : styles.fadeRight,
      ]}
    >
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0">
            <Stop
              offset="0"
              stopColor={Colors.surface}
              stopOpacity={fromOpacity}
            />
            <Stop
              offset="1"
              stopColor={Colors.surface}
              stopOpacity={toOpacity}
            />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
};

/* ── One sliding lane ───────────────────────────────────────────── */

type LaneProps = {
  lane: CompanyLogoLane;
  direction: Direction;
  /** Points per second. */
  speed: number;
  /** Width of the visible area, 0 until measured. */
  viewportWidth: number;
  /** Slide only when true (focused and Reduce Motion off). */
  animate: boolean;
  reduceMotion: boolean;
};

const LogoLane: React.FC<LaneProps> = ({
  lane,
  direction,
  speed,
  viewportWidth,
  animate,
  reduceMotion,
}) => {
  const ratio = lane.aspectRatio > 0 ? lane.aspectRatio : 12;
  const imageWidth = Math.round(LANE_HEIGHT * ratio);
  const imageStyle = { width: imageWidth, height: LANE_HEIGHT };

  /**
   * Position of the track, always in (-imageWidth, 0]. Moving one full
   * image width looks identical to not moving, so it wraps around.
   */
  const offset = useSharedValue(0);
  const running = useSharedValue(false);

  useEffect(() => {
    running.set(animate);
  }, [animate, running]);

  const sign = direction === 'left' ? -1 : 1;

  useFrameCallback(frame => {
    if (!running.get()) {
      return;
    }
    const elapsed = frame.timeSincePreviousFrame;
    if (elapsed === null) {
      return;
    }
    const step = (sign * speed * Math.min(elapsed, MAX_FRAME_MS)) / 1000;
    offset.set(advanceOffset(offset.get(), step, imageWidth));
  });

  const slideStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.get() }],
  }));

  if (reduceMotion) {
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.lane}
      >
        <Image
          source={lane.image}
          style={imageStyle}
          resizeMode="contain"
          fadeDuration={0}
        />
      </ScrollView>
    );
  }

  // Enough copies to fill the screen plus one that is moving in.
  const copies = Math.max(2, Math.ceil(viewportWidth / imageWidth) + 1);

  return (
    <View style={styles.lane}>
      <Animated.View
        renderToHardwareTextureAndroid
        style={[styles.track, { width: imageWidth * copies }, slideStyle]}
      >
        {Array.from({ length: copies }, (_, index) => (
          <Image
            key={index}
            source={lane.image}
            style={imageStyle}
            resizeMode="contain"
            fadeDuration={0}
          />
        ))}
      </Animated.View>
    </View>
  );
};

/* ── Section ────────────────────────────────────────────────────── */

export const TrustedLogos: React.FC<Props> = ({ clients }) => {
  const reduceMotion = useReducedMotion();
  const isFocused = useIsFocused();
  const [viewportWidth, setViewportWidth] = useState(0);

  const onLayout = useCallback((event: LayoutChangeEvent) => {
    const width = Math.round(event.nativeEvent.layout.width);
    setViewportWidth(prev => (prev === width ? prev : width));
  }, []);

  const animate = !reduceMotion && isFocused;

  return (
    <View>
      <View style={styles.headlineRow}>
        <View style={styles.rule} />
        <View style={styles.headlineChip}>
          <ShieldCheck
            size={14}
            color={Colors.primaryDark}
            strokeWidth={2.25}
          />
          <Text style={styles.headline} accessibilityRole="header">
            {clients.headline}
          </Text>
        </View>
        <View style={styles.rule} />
      </View>

      {clients.logoLanes.length > 0 ? (
        <View
          style={styles.card}
          accessible
          accessibilityLabel="Logos of companies that travel with Urban Cruise"
        >
          {/* The clip is on this inner view so the card keeps its shadow. */}
          <View style={styles.clip} onLayout={onLayout}>
            {clients.logoLanes.map((lane, index) => (
              <React.Fragment key={lane.id}>
                {index > 0 ? <View style={styles.laneRule} /> : null}
                <LogoLane
                  lane={lane}
                  direction={index % 2 === 0 ? 'left' : 'right'}
                  speed={LANE_SPEEDS[index % LANE_SPEEDS.length]}
                  viewportWidth={viewportWidth}
                  animate={animate}
                  reduceMotion={reduceMotion}
                />
              </React.Fragment>
            ))}

            <FadeEdge side="left" />
            <FadeEdge side="right" />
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
  headlineChip: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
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
  },
  clip: {
    // One pt less than the card, which has a 1 pt edge.
    borderRadius: CARD_RADIUS - 1,
    overflow: 'hidden',
    paddingVertical: Spacing.md,
  },
  lane: {
    height: LANE_HEIGHT,
  },
  track: {
    flexDirection: 'row',
    height: LANE_HEIGHT,
  },
  laneRule: {
    height: 1,
    marginVertical: Spacing.sm,
    marginHorizontal: Spacing.lg,
    backgroundColor: Colors.primaryTint,
  },
  fade: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: FADE_WIDTH,
  },
  fadeLeft: {
    left: 0,
  },
  fadeRight: {
    right: 0,
  },
});
