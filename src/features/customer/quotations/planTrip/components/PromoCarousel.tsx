/**
 * ------------------------------------------------------------------
 * PromoCarousel — swipeable hero cards
 * ------------------------------------------------------------------
 *   ┌────────────────────────────────────────────────┐
 *   │ [ PAN-INDIA ]                    ┌───────────┐ │
 *   │ We're where you travel           │    🏢     │ │
 *   │ Delhi, Mumbai, Bengaluru…        │    21     │ │
 *   │ ( Plan my trip → )               │  cities   │ │
 *   │                                  └───────────┘ │
 *   └────────────────────────────────────────────────┘
 *        card (tone.solid)            frosted stat panel
 *                    ━ • • •
 *
 * - Each slide is one rounded card in the slide's tone colour, with
 *   soft circles in the corner for depth, a tag pill, the title, one
 *   line of text and (when the slide has one) a "Plan my trip" button.
 * - The stat panel on the right carries the slide's icon, big value
 *   and unit. Content rule: the panel carries the number; the title
 *   gives a reason to book and does not repeat the number.
 * - The panel and circles are translucent white on the tone colour, so
 *   every tone works without extra colours.
 * - No shadow here on purpose: the pages sit edge to edge inside a
 *   horizontal ScrollView, which would cut a shadow off at its edges.
 * - One card per page (pagingEnabled); dots below show the page.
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

import { CARD_RADIUS } from '../cardStyle';

import type { CompanySlide } from '../company';
import { companyIcon } from './companyIcons';
import { toneColors } from './companyTones';

const AUTO_ADVANCE_MS = 5000;
const CARD_HEIGHT = 188;
const STAT_WIDTH = 92;

/** Translucent white layers on top of the tone colour. */
const GLASS_FILL = 'rgba(255,255,255,0.16)';
const GLASS_EDGE = 'rgba(255,255,255,0.28)';
const TAG_FILL = 'rgba(255,255,255,0.18)';
const CIRCLE_FILL = 'rgba(255,255,255,0.08)';

type Props = {
  slides: CompanySlide[];
  onPlanPress: () => void;
};

export const PromoCarousel: React.FC<Props> = ({ slides, onPlanPress }) => {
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
              <HeroCard
                key={slide.id}
                slide={slide}
                width={width}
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

const HeroCard: React.FC<{
  slide: CompanySlide;
  width: number;
  onPlanPress: () => void;
}> = ({ slide, width, onPlanPress }) => {
  const tone = toneColors(slide.tone);
  const Icon = companyIcon(slide.icon);
  const filledIcon = slide.icon === 'star';

  return (
    <View style={[styles.card, { width, backgroundColor: tone.solid }]}>
      {/* Soft circles in the corner, for depth. Decoration only. */}
      <View
        pointerEvents="none"
        style={[styles.circle, styles.circleLarge]}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      />
      <View
        pointerEvents="none"
        style={[styles.circle, styles.circleSmall]}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      />

      {/* Text and button */}
      <View
        style={styles.content}
        accessible
        accessibilityLabel={`${slide.title}. ${slide.text}. ${slide.value} ${slide.unit}.`}
      >
        <View style={styles.tagPill}>
          <Text style={styles.tag} numberOfLines={1}>
            {slide.tag.toUpperCase()}
          </Text>
        </View>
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

      {/* Stat panel. Its text is already in the label above. */}
      <View
        style={styles.stat}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Icon
          size={26}
          color={Colors.textOnPrimary}
          fill={filledIcon ? Colors.textOnPrimary : 'none'}
          strokeWidth={2}
        />
        <Text
          style={styles.value}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
        >
          {slide.value}
        </Text>
        <Text style={styles.unit} numberOfLines={2}>
          {slide.unit}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  viewport: {
    height: CARD_HEIGHT,
  },

  /* Card */
  card: {
    height: CARD_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: CARD_RADIUS,
    overflow: 'hidden',
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  circle: {
    position: 'absolute',
    backgroundColor: CIRCLE_FILL,
    borderRadius: Radius.circle,
  },
  circleLarge: {
    width: 200,
    height: 200,
    top: -70,
    right: -60,
  },
  circleSmall: {
    width: 110,
    height: 110,
    bottom: -40,
    right: 60,
  },

  /* Text side */
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  tagPill: {
    alignSelf: 'flex-start',
    backgroundColor: TAG_FILL,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
  },
  tag: {
    ...Typography.caption,
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 1,
    color: Colors.textOnPrimary,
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
    opacity: 0.9,
    marginTop: 2,
  },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: Colors.surface,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 8,
    marginTop: Spacing.md,
  },
  ctaText: {
    ...Typography.bodySmall,
    fontWeight: '700',
  },

  /* Stat panel */
  stat: {
    width: STAT_WIDTH,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xs,
    borderRadius: Radius.xl,
    backgroundColor: GLASS_FILL,
    borderWidth: 1,
    borderColor: GLASS_EDGE,
  },
  value: {
    ...Typography.title,
    fontSize: 26,
    lineHeight: 32,
    color: Colors.textOnPrimary,
    fontWeight: '800',
    marginTop: Spacing.xs,
  },
  unit: {
    ...Typography.caption,
    color: Colors.textOnPrimary,
    fontWeight: '600',
    textAlign: 'center',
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
