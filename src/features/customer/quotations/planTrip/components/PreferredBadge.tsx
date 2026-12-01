/**
 * ------------------------------------------------------------------
 * PreferredBadge — "India's | Most Preferred | Vehicle Rental Company"
 * ------------------------------------------------------------------
 *    ╭─────────╮
 *    │ India's ├──────────────────┬──────────────────────────╮
 *    ╰─────────╯ Most Preferred   │ Vehicle Rental Company   │
 *                ─────────────────┴──────────────────────────╯
 *      red tag      green ribbon         yellow ribbon
 *
 * Drawn in code (not an image) so it is sharp on every phone and each
 * part can move on its own. Animation, every time the screen mounts:
 *   1. Red "India's" pops in with a bounce, settling at a −4° tilt.
 *   2. Green "Most Preferred" slides out from behind it.
 *   3. Yellow "Vehicle Rental Company" unrolls to the right
 *      (a clip that widens — the text is never squashed).
 *   4. A soft shine sweeps across the badge every SHINE_EVERY_MS
 *      while the screen is focused.
 *
 * Reduce Motion on → everything shows at once, no shine.
 *
 * HOW THE UNROLL WORKS: an invisible copy of the yellow ribbon is
 * laid out outside the row just to measure its natural size. The
 * visible ribbon sits inside a clip View (overflow hidden) at that
 * fixed size, and the clip's width animates 0 → full width.
 * ------------------------------------------------------------------ */
import React, { useCallback, useEffect, useState } from 'react';
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

/* Badge colours (from the brand badge artwork). */
const RED = '#D32F2F';
const GREEN = '#2E7D32';
const YELLOW = '#FFD54F';
const GOLD_BORDER = '#FFC107';
const ORANGE_BORDER = '#FF9800';
const DARK_GREEN_TEXT = '#1B5E20';
const WHITE = '#FFFFFF';

/* Timing (ms). */
const GREEN_DELAY = 420;
const YELLOW_DELAY = 780;
const SHINE_START_DELAY = 1500;
const SHINE_PASS_MS = 900;
const SHINE_EVERY_MS = 3200;

const RED_TILT_DEG = -4;
const SHINE_WIDTH = 26;

export const PreferredBadge: React.FC = () => {
  const reduceMotion = useReducedMotion();
  const isFocused = useIsFocused();

  /* 0 → 1 progress for each part. */
  const red = useSharedValue(reduceMotion ? 1 : 0);
  const green = useSharedValue(reduceMotion ? 1 : 0);
  const yellow = useSharedValue(reduceMotion ? 1 : 0);
  const shineX = useSharedValue(-SHINE_WIDTH * 2);

  const [yellowSize, setYellowSize] = useState({ width: 0, height: 0 });
  const [rowWidth, setRowWidth] = useState(0);

  const onYellowLayout = useCallback((e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setYellowSize(prev =>
      prev.width === width && prev.height === height ? prev : { width, height },
    );
  }, []);

  const onRowLayout = useCallback((e: LayoutChangeEvent) => {
    const width = e.nativeEvent.layout.width;
    setRowWidth(prev => (prev === width ? prev : width));
  }, []);

  /* Entrance: once, on mount. */
  useEffect(() => {
    if (reduceMotion) {
      red.set(1);
      green.set(1);
      yellow.set(1);
      return;
    }
    red.set(withSpring(1, { damping: 9, stiffness: 140, mass: 0.7 }));
    green.set(
      withDelay(
        GREEN_DELAY,
        withTiming(1, { duration: 420, easing: Easing.out(Easing.cubic) }),
      ),
    );
    yellow.set(
      withDelay(
        YELLOW_DELAY,
        withTiming(1, { duration: 520, easing: Easing.out(Easing.cubic) }),
      ),
    );
  }, [reduceMotion, red, green, yellow]);

  /* Shine: repeats while focused, after the entrance. */
  useEffect(() => {
    if (reduceMotion || !isFocused || rowWidth === 0) {
      cancelAnimation(shineX);
      shineX.set(-SHINE_WIDTH * 2);
      return;
    }
    const start = -SHINE_WIDTH * 2;
    const end = rowWidth + SHINE_WIDTH;
    shineX.set(start);
    shineX.set(
      withDelay(
        SHINE_START_DELAY,
        withRepeat(
          withSequence(
            withTiming(end, {
              duration: SHINE_PASS_MS,
              easing: Easing.inOut(Easing.quad),
            }),
            withDelay(
              SHINE_EVERY_MS - SHINE_PASS_MS,
              withTiming(start, { duration: 0 }),
            ),
          ),
          -1,
          false,
        ),
      ),
    );
    return () => cancelAnimation(shineX);
  }, [reduceMotion, isFocused, rowWidth, shineX]);

  /* -------- Animated styles -------- */
  const redStyle = useAnimatedStyle(() => {
    const p = red.get();
    return {
      opacity: Math.min(1, p * 1.5),
      transform: [
        { scale: p },
        { rotate: `${-20 + (20 + RED_TILT_DEG) * p}deg` },
      ],
    };
  });

  const greenStyle = useAnimatedStyle(() => {
    const p = green.get();
    return {
      opacity: p,
      transform: [{ translateX: -40 * (1 - p) }],
    };
  });

  const yellowWidth = yellowSize.width;
  const yellowClipStyle = useAnimatedStyle(
    () => ({ width: yellowWidth * yellow.get() }),
    [yellowWidth],
  );

  const shineStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shineX.get() }, { rotate: '20deg' }],
  }));

  return (
    <View
      style={styles.wrap}
      accessible
      accessibilityRole="text"
      accessibilityLabel="India's most preferred vehicle rental company"
    >
      <View style={styles.row} onLayout={onRowLayout}>
        <Animated.View style={[styles.red, redStyle]}>
          <Animated.Text style={styles.redText}>India's</Animated.Text>
        </Animated.View>

        <Animated.View style={[styles.green, greenStyle]}>
          <Animated.Text style={styles.greenText}>Most Preferred</Animated.Text>
        </Animated.View>

        {/* Clip that widens to unroll the yellow ribbon. */}
        <Animated.View
          style={[
            styles.yellowClip,
            { height: yellowSize.height },
            yellowClipStyle,
          ]}
        >
          {yellowSize.width > 0 ? (
            <View
              style={[
                styles.yellow,
                styles.yellowInClip,
                { width: yellowSize.width },
              ]}
            >
              <Animated.Text style={styles.yellowText} numberOfLines={1}>
                Vehicle Rental Company
              </Animated.Text>
            </View>
          ) : null}
        </Animated.View>

        {/* Shine sweep over the whole row. */}
        <View style={styles.shineClip} pointerEvents="none">
          <Animated.View style={[styles.shine, shineStyle]} />
        </View>
      </View>

      {/* Invisible copy, only to measure the yellow ribbon's size. */}
      <View
        style={[styles.yellow, styles.measure]}
        onLayout={onYellowLayout}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Animated.Text style={styles.yellowText} numberOfLines={1}>
          Vehicle Rental Company
        </Animated.Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  /* Red tag */
  red: {
    zIndex: 3,
    backgroundColor: RED,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: GOLD_BORDER,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  redText: {
    color: WHITE,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '900',
    fontStyle: 'italic',
  },

  /* Green ribbon */
  green: {
    zIndex: 2,
    marginLeft: -8,
    backgroundColor: GREEN,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    borderWidth: 2,
    borderLeftWidth: 0,
    borderColor: GOLD_BORDER,
    paddingLeft: 14,
    paddingRight: 10,
    paddingVertical: 4,
  },
  greenText: {
    color: WHITE,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '800',
  },

  /* Yellow ribbon */
  yellowClip: {
    zIndex: 1,
    marginLeft: -6,
    overflow: 'hidden',
  },
  yellow: {
    alignSelf: 'flex-start',
    backgroundColor: YELLOW,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    borderWidth: 2,
    borderLeftWidth: 0,
    borderColor: ORANGE_BORDER,
    paddingLeft: 12,
    paddingRight: 10,
    paddingVertical: 5,
  },
  yellowInClip: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  measure: {
    position: 'absolute',
    opacity: 0,
    left: 0,
    top: 0,
  },
  yellowText: {
    color: DARK_GREEN_TEXT,
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '800',
  },

  /* Shine */
  shineClip: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    overflow: 'hidden',
    borderRadius: 10,
    zIndex: 4,
  },
  shine: {
    position: 'absolute',
    top: -12,
    bottom: -12,
    width: SHINE_WIDTH,
    backgroundColor: 'rgba(255,255,255,0.45)',
  },
});
