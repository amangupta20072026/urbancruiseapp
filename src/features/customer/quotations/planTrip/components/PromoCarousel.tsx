/**
 * ------------------------------------------------------------------
 * PromoCarousel — sliding banner, one card at a time
 * ------------------------------------------------------------------
 *   ┌────────────────────────────────────────┐
 *   │                 ( 🇮🇳 )                 │  tinted icon circle
 *   │           Pan India Service            │
 *   │  Available in 21+ Cities across India  │
 *   └────────────────────────────────────────┘
 *                   ▬  •  •  •
 *
 * - Same card look as the onboarding feature cards.
 * - Each page is padded so the card's shadow is not cut off.
 * - Moves on by itself every AUTO_ADVANCE_MS, except while the user
 *   is touching it or when the phone has Reduce Motion turned on.
 * ------------------------------------------------------------------ */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { Bus, Headset, ShieldCheck } from 'lucide-react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { Colors, Radius, Spacing, Typography } from '@theme';

import { cardSurface } from '../cardStyle';

import type { CompanySlide } from '../company';

const AUTO_ADVANCE_MS = 5000;
/** The banner height. The icon and padding are sized to fit inside it. */
const MIN_HEIGHT = 172;
const ICON_CIRCLE = 76;
const ICON_SIZE = 44;
/** The flag is 4 : 3 and drawn edge to edge, so it looks as big as the icons. */
const FLAG_HEIGHT = 33;

const TINTS: Record<string, string> = {
  primary: Colors.primary,
  secondary: Colors.secondary,
  accent: Colors.accent,
  info: Colors.info,
};

type Props = {
  slides: CompanySlide[];
};

export const PromoCarousel: React.FC<Props> = ({ slides }) => {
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
              <SlideCard key={slide.id} slide={slide} width={width} />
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

const SlideCard: React.FC<{ slide: CompanySlide; width: number }> = ({
  slide,
  width,
}) => {
  const color = TINTS[slide.tint] ?? Colors.primary;

  return (
    <View style={[styles.page, { width }]}>
      <View
        style={styles.card}
        accessible
        accessibilityLabel={`${slide.title}. ${slide.text}.`}
      >
        {/* 14% of the tint, as on the onboarding cards. */}
        <View style={[styles.iconCircle, { backgroundColor: `${color}24` }]}>
          <SlideIcon name={slide.icon} color={color} />
        </View>
        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.text}>{slide.text}</Text>
      </View>
    </View>
  );
};

const SlideIcon: React.FC<{ name: string; color: string }> = ({
  name,
  color,
}) => {
  switch (name) {
    case 'flag':
      return <IndiaFlag />;
    case 'bus':
      return <Bus size={ICON_SIZE} color={color} />;
    case 'headset':
      return <Headset size={ICON_SIZE} color={color} />;
    default:
      return <ShieldCheck size={ICON_SIZE} color={color} />;
  }
};

/** Tricolour flag, drawn like the one on the onboarding screen. */
const IndiaFlag: React.FC = () => (
  <Svg width={ICON_SIZE} height={FLAG_HEIGHT} viewBox="4 6 16 12">
    <Path d="M4 6h16v4H4z" fill="#FF9933" />
    <Path d="M4 10h16v4H4z" fill="#FFFFFF" />
    <Path d="M4 14h16v4H4z" fill="#138808" />
    <Circle
      cx={12}
      cy={12}
      r={1.6}
      fill="none"
      stroke="#000080"
      strokeWidth={0.6}
    />
    <Circle cx={12} cy={12} r={0.3} fill="#000080" />
  </Svg>
);

const styles = StyleSheet.create({
  viewport: {
    minHeight: MIN_HEIGHT,
  },
  page: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.xs,
  },
  card: {
    ...cardSurface,
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xs,
  },
  iconCircle: {
    width: ICON_CIRCLE,
    height: ICON_CIRCLE,
    borderRadius: Radius.circle,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  title: {
    ...Typography.subtitle,
    color: Colors.textPrimary,
    fontWeight: '800',
    textAlign: 'center',
  },
  text: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.xxs,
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
});
