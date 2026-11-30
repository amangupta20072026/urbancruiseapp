/**
 * ------------------------------------------------------------------
 * PromoCarousel — swipeable brand slides under the header
 * ------------------------------------------------------------------
 *   ┌──────────────────────────────────────────┐
 *   │ (★ India's most preferred)        ╭────╮ │
 *   │ Vehicle rental company for        │pic │ │
 *   │ every journey                     ╰────╯ │
 *   │ Cars, vans and buses across India        │
 *   │ ( Plan my trip → )                       │
 *   └──────────────────────────────────────────┘
 *                    ━ • •
 *
 * - One slide per page (pagingEnabled), dots below show the page.
 * - Moves on by itself every AUTO_ADVANCE_MS, except while the user
 *   is touching it or when the phone has Reduce Motion turned on.
 * - A slide shows its picture when it has one, otherwise a big icon
 *   in a coloured circle (tone).
 * - Slides share one fixed height so the page does not jump.
 * ------------------------------------------------------------------ */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Image,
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
import { ArrowRight, Star } from 'lucide-react-native';

import { Colors, Radius, Shadows, Spacing, Typography } from '@theme';

import type { CompanySlide } from '../company';
import { companyIcon } from './companyIcons';
import { toneColors } from './companyTones';

const AUTO_ADVANCE_MS = 5000;
const SLIDE_HEIGHT = 188;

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
              <Slide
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

const Slide: React.FC<{
  slide: CompanySlide;
  width: number;
  onPlanPress: () => void;
}> = ({ slide, width, onPlanPress }) => {
  const tone = toneColors(slide.tone);
  const Icon = companyIcon(slide.icon);

  return (
    <View style={[styles.slide, { width }]}>
      <View style={styles.card}>
        <View style={styles.textCol}>
          <View style={styles.badge}>
            <View style={styles.badgeIcon}>
              <Star
                size={11}
                color={Colors.textOnPrimary}
                fill={Colors.textOnPrimary}
              />
            </View>
            <Text style={styles.badgeText} numberOfLines={1}>
              {slide.badge}
            </Text>
          </View>

          <Text style={styles.title} numberOfLines={3}>
            {slide.title}
          </Text>
          <Text style={styles.text} numberOfLines={2}>
            {slide.text}
          </Text>

          {slide.showCta ? (
            <Pressable
              onPress={onPlanPress}
              style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel="Plan my trip"
            >
              <Text style={styles.ctaText}>Plan my trip</Text>
              <ArrowRight
                size={16}
                color={Colors.textOnPrimary}
                strokeWidth={2.5}
              />
            </Pressable>
          ) : null}
        </View>

        <View
          style={styles.art}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {slide.image ? (
            <Image
              source={slide.image}
              style={styles.image}
              resizeMode="contain"
            />
          ) : (
            <View style={[styles.iconBubble, { backgroundColor: tone.bg }]}>
              <Icon size={54} color={tone.fg} strokeWidth={1.75} />
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  viewport: {
    height: SLIDE_HEIGHT,
    borderRadius: 20,
    overflow: 'hidden',
  },
  slide: {
    height: SLIDE_HEIGHT,
  },
  card: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    paddingLeft: Spacing.lg,
    paddingRight: Spacing.sm,
    paddingVertical: Spacing.md,
  },
  textCol: {
    flex: 1,
    gap: Spacing.xs,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: Colors.accentTint,
    borderRadius: Radius.pill,
    paddingLeft: 4,
    paddingRight: Spacing.sm,
    paddingVertical: 3,
  },
  badgeIcon: {
    width: 18,
    height: 18,
    borderRadius: Radius.circle,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    ...Typography.caption,
    color: Colors.ongoing,
    fontWeight: '700',
  },
  title: {
    ...Typography.subtitle,
    fontSize: 18,
    lineHeight: 23,
    color: Colors.textPrimary,
    fontWeight: '800',
    marginTop: 2,
  },
  text: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: Colors.primaryDark,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    marginTop: Spacing.xs,
    ...Shadows.xs,
  },
  ctaText: {
    ...Typography.bodySmall,
    color: Colors.textOnPrimary,
    fontWeight: '700',
  },
  art: {
    width: 118,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: 118,
    height: 132,
  },
  iconBubble: {
    width: 104,
    height: 104,
    borderRadius: Radius.circle,
    alignItems: 'center',
    justifyContent: 'center',
  },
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
