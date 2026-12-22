/**
 * ------------------------------------------------------------------
 * HowItWorks — the three steps from enquiry to booking
 * ------------------------------------------------------------------
 *   ▌How it works
 *    Plan. Book. Travel. It’s that easy!
 *      ┌─────┐ ┌──────────────┐ ┌─────┐
 *      │ (3) │ │ (1)          │ │ (2) │
 *      │     │ │ illustration │ │     │
 *      │     │ │   Enquiry    │ │     │
 *      └─────┘ └──────────────┘ └─────┘
 *                  ▬  •  •
 *
 * A sliding carousel: the centred card is full size, its neighbours
 * are smaller and turned slightly away. Size, tilt and the dots follow
 * the finger on the UI thread (Reanimated).
 *
 * LOOP: the steps are rendered LOOP_COPIES times and the scroll
 * position is moved back to the middle copy without animation. The
 * copies are identical, so the jump cannot be seen.
 *
 * AUTO-SLIDE stops while the user drags, when "reduce motion" is on
 * and when a screen reader is running.
 *
 * The text and pictures come from the company profile (steps).
 * ------------------------------------------------------------------ */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Stop,
} from 'react-native-svg';

import { Colors, Radius, Spacing, Typography } from '@theme';

import { cardSurface } from '../cardStyle';
import type { CompanyStep } from '../company';
import { SectionHeading } from './SectionHeading';

type Props = {
  steps: CompanyStep[];
  /** The screen's side padding, so the carousel can reach both edges. */
  bleed?: number;
};

const AUTO_SLIDE_MS = 3500;
/** Card width as a share of the carousel width; the rest is the peek. */
const CARD_WIDTH_RATIO = 0.68;
/** Keeps the cards a sensible size on tablets and unfolded phones. */
const CARD_MAX_WIDTH = 300;
const CARD_GAP = Spacing.xs;
const CARD_PADDING = Spacing.md;
const SIDE_SCALE = 0.89;
const SIDE_TILT_DEG = 8;
const LOOP_COPIES = 5;
const MIDDLE_COPY = Math.floor(LOOP_COPIES / 2);
/** Brand-art navy for the card titles. */
const TITLE_NAVY = '#0B1F55';

/** Edge width of `cardSurface`; taken off the illustration width. */
const CARD_BORDER = Number(cardSurface.borderWidth ?? 0);

/** Number badge: a gold coin. Brand-art colours, kept local. */
const BADGE_SIZE = 40;
const GOLD_LIGHT = '#FFE58F';
const GOLD_DEEP = '#F5A300';
const GOLD_RIM = '#FFF3C4';
/** Dark brown, readable on both ends of the gold. */
const GOLD_NUMBER = '#5C3700';

const DOT_SIZE = 8;
const DOT_ACTIVE_WIDTH = 22;

export const HowItWorks: React.FC<Props> = ({ steps, bleed = Spacing.lg }) => {
  const total = steps.length;
  const loops = total > 1;
  const firstPage = loops ? total * MIDDLE_COPY : 0;

  const reduceMotion = useReducedMotion();
  const screenReader = useScreenReader();

  const scrollRef = useAnimatedRef<ScrollView>();
  const scrollX = useSharedValue(0);
  const [width, setWidth] = useState(0);
  const [page, setPage] = useState(firstPage);
  const [dragging, setDragging] = useState(false);
  const pageRef = useRef(firstPage);

  const cardWidth = Math.min(
    Math.round(width * CARD_WIDTH_RATIO),
    CARD_MAX_WIDTH,
  );
  const interval = cardWidth + CARD_GAP;
  const sideInset = (width - interval) / 2;

  const goTo = useCallback(
    (next: number, animated: boolean) => {
      scrollRef.current?.scrollTo({ x: next * interval, animated });
      pageRef.current = next;
      setPage(next);
    },
    [interval, scrollRef],
  );

  /** The same step, in the middle copy. */
  const toMiddle = useCallback(
    (p: number) => (loops ? total * MIDDLE_COPY + (p % total) : 0),
    [loops, total],
  );

  // Place the carousel on the current step once its width is known
  // (and again if the width changes, e.g. a foldable opening).
  useEffect(() => {
    if (width === 0) return;
    const target = toMiddle(pageRef.current);
    scrollX.value = target * interval;
    const frame = requestAnimationFrame(() => goTo(target, false));
    return () => cancelAnimationFrame(frame);
  }, [width, interval, toMiddle, goTo, scrollX]);

  // Auto-slide. The timer restarts after every page change.
  useEffect(() => {
    if (!loops || width === 0 || dragging || reduceMotion || screenReader) {
      return;
    }
    let frame = 0;
    const timer = setTimeout(() => {
      const base = toMiddle(page);
      if (base !== page) goTo(base, false);
      frame = requestAnimationFrame(() => goTo(base + 1, true));
    }, AUTO_SLIDE_MS);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [
    page,
    loops,
    width,
    dragging,
    reduceMotion,
    screenReader,
    toMiddle,
    goTo,
  ]);

  const onScroll = useAnimatedScrollHandler(event => {
    scrollX.value = event.contentOffset.x;
  });

  const onLayout = useCallback((e: LayoutChangeEvent) => {
    const next = Math.round(e.nativeEvent.layout.width);
    setWidth(prev => (prev === next ? prev : next));
  }, []);

  const onDragStart = useCallback(() => setDragging(true), []);
  const onDragEnd = useCallback(() => setDragging(false), []);

  const onMomentumEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (interval <= CARD_GAP) return;
      const landed = Math.round(e.nativeEvent.contentOffset.x / interval);
      const middle = toMiddle(landed);
      if (middle !== landed) {
        goTo(middle, false);
      } else {
        pageRef.current = landed;
        setPage(landed);
      }
    },
    [interval, toMiddle, goTo],
  );

  if (total === 0) return null;

  const cards = loops
    ? Array.from({ length: total * LOOP_COPIES }, (_, i) => i)
    : [0];

  return (
    <View>
      <SectionHeading
        title="How it works"
        subtitle="Plan. Book. Travel. It’s that easy!"
      />

      <View style={{ marginHorizontal: -bleed }} onLayout={onLayout}>
        <Backdrop />

        {width > 0 ? (
          <Animated.ScrollView
            ref={scrollRef}
            horizontal
            snapToInterval={interval}
            decelerationRate="fast"
            disableIntervalMomentum
            showsHorizontalScrollIndicator={false}
            contentOffset={{ x: firstPage * interval, y: 0 }}
            contentContainerStyle={[
              styles.track,
              { paddingHorizontal: sideInset },
            ]}
            onScroll={onScroll}
            scrollEventThrottle={16}
            onScrollBeginDrag={onDragStart}
            onScrollEndDrag={onDragEnd}
            onMomentumScrollEnd={onMomentumEnd}
          >
            {cards.map(position => {
              const index = position % total;
              return (
                <StepCard
                  key={position}
                  step={steps[index]!}
                  index={index}
                  total={total}
                  position={position}
                  width={cardWidth}
                  interval={interval}
                  scrollX={scrollX}
                  flat={reduceMotion}
                  // Screen readers get each step once, not every copy.
                  readable={
                    !loops || Math.floor(position / total) === MIDDLE_COPY
                  }
                  onPress={goTo}
                />
              );
            })}
          </Animated.ScrollView>
        ) : null}

        {loops ? (
          <View
            style={styles.dots}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            {steps.map((step, i) => (
              <Dot
                key={`${i}-${step.title}`}
                index={i}
                total={total}
                interval={interval}
                scrollX={scrollX}
              />
            ))}
          </View>
        ) : null}
      </View>
    </View>
  );
};

/* ---------------------------------------------------------------- */

type StepCardProps = {
  step: CompanyStep;
  index: number;
  total: number;
  /** Place in the looped track. */
  position: number;
  width: number;
  interval: number;
  scrollX: SharedValue<number>;
  /** No scale or tilt (reduce motion). */
  flat: boolean;
  readable: boolean;
  onPress: (position: number, animated: boolean) => void;
};

const StepCard: React.FC<StepCardProps> = ({
  step,
  index,
  total,
  position,
  width,
  interval,
  scrollX,
  flat,
  readable,
  onPress,
}) => {
  const animatedStyle = useAnimatedStyle(() => {
    // -1 = one card to the left, 0 = centred, 1 = to the right.
    const distance = interval > 0 ? position - scrollX.value / interval : 0;
    const scale = flat
      ? 1
      : interpolate(
          distance,
          [-1, 0, 1],
          [SIDE_SCALE, 1, SIDE_SCALE],
          Extrapolation.CLAMP,
        );
    const tilt = flat
      ? 0
      : interpolate(
          distance,
          [-1, 0, 1],
          [-SIDE_TILT_DEG, 0, SIDE_TILT_DEG],
          Extrapolation.CLAMP,
        );
    return {
      transform: [{ perspective: 900 }, { rotateY: `${tilt}deg` }, { scale }],
    };
  });

  // BOTH sides must be numbers. A bundled image carries its file size
  // (1302 × 1208) as a default style, so width '100%' + aspectRatio
  // leaves that height in place and the picture is drawn huge.
  const imageWidth = width - (CARD_PADDING + CARD_BORDER) * 2;
  const illustrationStyle = {
    width: imageWidth,
    height: Math.round(
      imageWidth / (step.aspectRatio > 0 ? step.aspectRatio : 1),
    ),
  };

  return (
    <Animated.View style={[styles.slot, { width }, animatedStyle]}>
      <Pressable
        style={styles.card}
        onPress={() => onPress(position, true)}
        accessible={readable}
        importantForAccessibility={readable ? 'yes' : 'no-hide-descendants'}
        accessibilityElementsHidden={!readable}
        accessibilityLabel={`Step ${index + 1} of ${total}: ${step.title}. ${
          step.text
        }`}
      >
        <NumberBadge value={index + 1} />

        <Image
          source={step.image}
          style={[styles.illustration, illustrationStyle]}
          resizeMode="contain"
          accessibilityIgnoresInvertColors
        />

        <Text style={styles.title}>{step.title}</Text>
        <Text style={styles.description}>{step.text}</Text>
      </Pressable>
    </Animated.View>
  );
};

/* ---------------------------------------------------------------- */

/** Step number in a golden circle. The card's label reads it out. */
const NumberBadge: React.FC<{ value: number }> = ({ value }) => (
  <View style={styles.badge}>
    <Svg
      width={BADGE_SIZE}
      height={BADGE_SIZE}
      viewBox="0 0 40 40"
      style={StyleSheet.absoluteFill}
    >
      <Defs>
        <LinearGradient id="stepGold" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={GOLD_LIGHT} />
          <Stop offset="1" stopColor={GOLD_DEEP} />
        </LinearGradient>
      </Defs>
      <Circle cx="20" cy="20" r="19" fill="url(#stepGold)" />
      <Circle
        cx="20"
        cy="20"
        r="15.5"
        fill="none"
        stroke={GOLD_RIM}
        strokeWidth="1.5"
      />
    </Svg>
    <Text style={styles.badgeText}>{value}</Text>
  </View>
);

/* ---------------------------------------------------------------- */

const Dot: React.FC<{
  index: number;
  total: number;
  interval: number;
  scrollX: SharedValue<number>;
}> = ({ index, total, interval, scrollX }) => {
  const animatedStyle = useAnimatedStyle(() => {
    const raw = interval > 0 ? scrollX.value / interval : 0;
    const current = ((raw % total) + total) % total;
    const direct = Math.abs(current - index);
    // The shorter way round, so the dots also blend from last to first.
    const distance = Math.min(direct, total - direct);
    const active = Math.max(0, 1 - distance);
    return {
      width: DOT_SIZE + (DOT_ACTIVE_WIDTH - DOT_SIZE) * active,
      backgroundColor: active > 0.5 ? Colors.primary : Colors.border,
    };
  });

  return <Animated.View style={[styles.dot, animatedStyle]} />;
};

/* ---------------------------------------------------------------- */

/** Two soft green waves behind the cards. Decoration only. */
const Backdrop: React.FC = () => (
  <View
    style={StyleSheet.absoluteFill}
    pointerEvents="none"
    accessibilityElementsHidden
    importantForAccessibility="no-hide-descendants"
  >
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 400 400"
      preserveAspectRatio="none"
    >
      <Path
        d="M0 70 C70 40 120 130 210 90 C290 55 330 20 400 10 L400 120 C300 160 80 180 0 150 Z"
        fill={Colors.primaryTint}
        opacity={0.6}
      />
      <Path
        d="M0 340 C80 300 150 390 240 370 C310 355 350 320 400 325 L400 400 L0 400 Z"
        fill={Colors.primaryTint}
        opacity={0.8}
      />
    </Svg>
  </View>
);

/* ---------------------------------------------------------------- */

function useScreenReader(): boolean {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isScreenReaderEnabled().then(value => {
      if (mounted) setEnabled(value);
    });
    const subscription = AccessibilityInfo.addEventListener(
      'screenReaderChanged',
      setEnabled,
    );
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  return enabled;
}

const styles = StyleSheet.create({
  track: {
    paddingVertical: Spacing.md,
  },
  slot: {
    marginHorizontal: CARD_GAP / 2,
  },
  card: {
    ...cardSurface,
    flex: 1,
    alignItems: 'center',
    padding: CARD_PADDING,
    paddingBottom: Spacing.xl,
  },
  badge: {
    position: 'absolute',
    top: Spacing.md,
    left: Spacing.md,
    zIndex: 1,
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    ...Typography.body,
    color: GOLD_NUMBER,
    fontWeight: '800',
    includeFontPadding: false,
  },
  illustration: {
    marginTop: Spacing.lg,
  },
  title: {
    ...Typography.subtitle,
    fontSize: 19,
    lineHeight: 25,
    color: TITLE_NAVY,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: Spacing.sm,
  },
  description: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingBottom: Spacing.md,
  },
  dot: {
    height: DOT_SIZE,
    borderRadius: Radius.pill,
  },
});
