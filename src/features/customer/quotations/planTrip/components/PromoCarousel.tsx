/**
 * ------------------------------------------------------------------
 * PromoCarousel — swipeable "travel ticket" slides
 * ------------------------------------------------------------------
 *   ┌──────────────────────────────┬ ─ ┬───────────┐
 *   │ PAN-INDIA                    ╎   │    🏢     │
 *   │ We're where you travel       ╎   │    21     │
 *   │ Delhi, Mumbai, Bengaluru…    ╎   │  cities   │
 *   │ ( Plan my trip → )           ╎   │           │
 *   └──────────────────────────────┴ ◡ ┴───────────┘
 *        main part (tone.solid)   tear   stub (tone.bg)
 *                    ━ • • •
 *
 * - Each slide is one ticket: a coloured main part, a dashed tear
 *   line with two punched notches, and a stub with the slide's icon,
 *   big value and unit. Colour comes from the slide's tone.
 * - Content rule: the stub carries the number; the title gives a
 *   reason to book and does not repeat the number.
 * - The tear line is a column of small white dashes (a dashed
 *   single-side border renders badly on Android). The notches are
 *   circles in the page colour (`pageColor`), so they look punched.
 * - One ticket per page (pagingEnabled); dots below show the page.
 * - Moves on by itself every AUTO_ADVANCE_MS, except while the user
 *   is touching it or when the phone has Reduce Motion turned on.
 * ------------------------------------------------------------------ */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { ArrowRight } from 'lucide-react-native';

import { Colors, Radius, Spacing, Typography } from '@theme';

import type { CompanySlide } from '../company';
import { companyIcon } from './companyIcons';
import { toneColors } from './companyTones';

const AUTO_ADVANCE_MS = 5000;
const TICKET_HEIGHT = 176;
const TICKET_RADIUS = 18;
const STUB_WIDTH = 96;
const TEAR_WIDTH = 2;
const NOTCH_SIZE = 20;
const DASH_COUNT = 12;

type Props = {
  slides: CompanySlide[];
  onPlanPress: () => void;
  /** The colour behind the carousel, used for the punched notches. */
  pageColor: string;
};

export const PromoCarousel: React.FC<Props> = ({
  slides,
  onPlanPress,
  pageColor,
}) => {
  const reduceMotion = useReducedMotion();
  const scrollRef = useRef<ScrollView>(null);
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);
  const [dragging, setDragging] = useState(false);

  const onLayout = useCallback((e: LayoutChangeEvent) => {
    const next = Math.round(e.nativeEvent.layout.width);
    setWidth(prev => (prev === next ? prev : next));
  }, []);

  const onMomentumEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (width === 0) return;
      setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
      setDragging(false);
    },
    [width],
  );

  const onDragStart = useCallback(() => setDragging(true), []);

  // Auto-advance. A programmatic scroll does not fire
  // onMomentumScrollEnd on iOS, so the index is set here directly.
  useEffect(() => {
    if (reduceMotion || dragging || width === 0 || slides.length < 2) {
      return;
    }
    const timer = setTimeout(() => {
      const next = (index + 1) % slides.length;
      scrollRef.current?.scrollTo({ x: next * width, animated: true });
      setIndex(next);
    }, AUTO_ADVANCE_MS);
    return () => clearTimeout(timer);
  }, [index, width, dragging, reduceMotion, slides.length]);

  if (slides.length === 0) return null;

  return (
    <View>
      <View style={styles.viewport} onLayout={onLayout}>
        {width > 0 ? (
          <ScrollView
            ref={scrollRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScrollBeginDrag={onDragStart}
            onMomentumScrollEnd={onMomentumEnd}
          >
            {slides.map(slide => (
              <Ticket
                key={slide.id}
                slide={slide}
                width={width}
                pageColor={pageColor}
                onPlanPress={onPlanPress}
              />
            ))}
          </ScrollView>
        ) : null}
      </View>

      {slides.length > 1 ? (
        <View style={styles.dots} accessibilityElementsHidden>
          {slides.map((slide, i) => (
            <View
              key={slide.id}
              style={[styles.dot, i === index && styles.dotActive]}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
};

/* ---------------------------------------------------------------- */

const Ticket: React.FC<{
  slide: CompanySlide;
  width: number;
  pageColor: string;
  onPlanPress: () => void;
}> = ({ slide, width, pageColor, onPlanPress }) => {
  const tone = toneColors(slide.tone);
  const Icon = companyIcon(slide.icon);
  const filledIcon = slide.icon === 'star';
  // Centre of the tear line, from the ticket's left edge.
  const tearLeft = width - STUB_WIDTH - TEAR_WIDTH / 2;

  return (
    <View style={[styles.ticket, { width }]}>
      {/* Main part */}
      <View
        style={[styles.main, { backgroundColor: tone.solid }]}
        accessible
        accessibilityLabel={`${slide.title}. ${slide.text}. ${slide.value} ${slide.unit}.`}
      >
        <Text style={styles.tag} numberOfLines={1}>
          {slide.tag.toUpperCase()}
        </Text>
        <Text style={styles.title} numberOfLines={2}>
          {slide.title}
        </Text>
        <Text style={styles.text} numberOfLines={1}>
          {slide.text}
        </Text>

        {slide.showCta ? (
          <Pressable
            onPress={onPlanPress}
            style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Plan my trip"
          >
            <Text style={[styles.ctaText, { color: tone.solid }]}>
              Plan my trip
            </Text>
            <ArrowRight size={15} color={tone.solid} strokeWidth={2.5} />
          </Pressable>
        ) : null}
      </View>

      {/* Tear line: white dashes on the ticket colour. */}
      <View
        style={[styles.tear, { backgroundColor: tone.solid }]}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {Array.from({ length: DASH_COUNT }, (_, i) => (
          <View key={i} style={styles.dash} />
        ))}
      </View>

      {/* Stub */}
      <View
        style={[styles.stub, { backgroundColor: tone.bg }]}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Icon
          size={28}
          color={tone.fg}
          fill={filledIcon ? tone.fg : 'none'}
          strokeWidth={2}
        />
        <Text
          style={[styles.value, { color: tone.fg }]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {slide.value}
        </Text>
        <Text style={[styles.unit, { color: tone.fg }]} numberOfLines={2}>
          {slide.unit}
        </Text>
      </View>

      {/* Punched notches at the top and bottom of the tear line. */}
      <View
        pointerEvents="none"
        style={[
          styles.notch,
          styles.notchTop,
          { left: tearLeft - NOTCH_SIZE / 2, backgroundColor: pageColor },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.notch,
          styles.notchBottom,
          { left: tearLeft - NOTCH_SIZE / 2, backgroundColor: pageColor },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  viewport: {
    height: TICKET_HEIGHT,
  },
  ticket: {
    height: TICKET_HEIGHT,
    flexDirection: 'row',
    overflow: 'hidden',
  },

  /* Main part */
  main: {
    flex: 1,
    borderTopLeftRadius: TICKET_RADIUS,
    borderBottomLeftRadius: TICKET_RADIUS,
    paddingVertical: Spacing.md,
    paddingLeft: Spacing.lg,
    paddingRight: Spacing.md,
    justifyContent: 'center',
  },
  tag: {
    ...Typography.caption,
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 1,
    color: Colors.textOnPrimary,
    opacity: 0.8,
    fontWeight: '700',
  },
  title: {
    ...Typography.subtitle,
    fontSize: 18,
    lineHeight: 23,
    color: Colors.textOnPrimary,
    fontWeight: '800',
    marginTop: Spacing.sm,
  },
  text: {
    ...Typography.caption,
    color: Colors.textOnPrimary,
    opacity: 0.85,
    marginTop: 2,
  },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: Colors.surface,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    marginTop: Spacing.md,
  },
  ctaText: {
    ...Typography.bodySmall,
    fontWeight: '700',
  },

  /* Tear line */
  tear: {
    width: TEAR_WIDTH,
    alignItems: 'center',
    justifyContent: 'space-evenly',
    paddingVertical: NOTCH_SIZE / 2 + 4,
  },
  dash: {
    width: TEAR_WIDTH,
    height: 6,
    borderRadius: 1,
    backgroundColor: 'rgba(255,255,255,0.75)',
  },

  /* Stub */
  stub: {
    width: STUB_WIDTH,
    borderTopRightRadius: TICKET_RADIUS,
    borderBottomRightRadius: TICKET_RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xs,
  },
  value: {
    ...Typography.title,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '800',
    marginTop: Spacing.xs,
  },
  unit: {
    ...Typography.caption,
    fontWeight: '600',
    textAlign: 'center',
  },

  /* Notches */
  notch: {
    position: 'absolute',
    width: NOTCH_SIZE,
    height: NOTCH_SIZE,
    borderRadius: NOTCH_SIZE / 2,
  },
  notchTop: {
    top: -NOTCH_SIZE / 2,
  },
  notchBottom: {
    bottom: -NOTCH_SIZE / 2,
  },

  /* Dots */
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginTop: Spacing.sm,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primaryLight,
    opacity: 0.4,
  },
  dotActive: {
    width: 18,
    backgroundColor: Colors.primaryDark,
    opacity: 1,
  },
  pressed: {
    opacity: 0.8,
  },
});
