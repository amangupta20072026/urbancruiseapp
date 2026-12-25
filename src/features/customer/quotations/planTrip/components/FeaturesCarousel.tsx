/**
 * ------------------------------------------------------------------
 * FeaturesCarousel — Why Urban Cruise
 * ------------------------------------------------------------------
 * Picture cards (illustration, title, bullet points) from the backend.
 * Same card width and side peek as "How it works" (carouselSize.ts).
 *
 * Slides every 5 seconds and loops. Auto-slide stops while the user
 * drags, when "reduce motion" is on and when a screen reader runs.
 * ------------------------------------------------------------------
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { ChevronRight } from 'lucide-react-native';

import { Colors, Radius, Spacing } from '@theme';

import { cardSurface } from '../cardStyle';
import { CARD_GAP, CARD_PADDING, carouselCardWidth } from '../carouselSize';
import type { CompanyProfile } from '../company';

type Props = {
  features: CompanyProfile['features'];
  /** The screen's side padding, so the carousel can reach both edges. */
  bleed: number;
};

const AUTO_SLIDE_MS = 5000;
/** The list is repeated so it can loop; the user stays in the middle. */
const LOOP_COPIES = 5;
const MIDDLE_COPY = Math.floor(LOOP_COPIES / 2);
/** Picture width as a share of the space inside the card. */
const PICTURE_RATIO = 0.85;

export const FeaturesCarousel: React.FC<Props> = ({ features, bleed }) => {
  const items = features.items;
  const total = items.length;
  const loops = total > 1;
  const firstPage = loops ? total * MIDDLE_COPY : 0;

  const reduceMotion = useReducedMotion();
  const screenReader = useScreenReader();

  const scrollRef = useRef<ScrollView>(null);
  const [width, setWidth] = useState(0);
  const [page, setPage] = useState(firstPage);
  const [dragging, setDragging] = useState(false);
  const pageRef = useRef(firstPage);

  const cardWidth = carouselCardWidth(width);
  const interval = cardWidth + CARD_GAP;
  const sideInset = (width - interval) / 2;
  const pictureWidth = Math.round(
    (cardWidth - CARD_PADDING * 2) * PICTURE_RATIO,
  );

  const goTo = useCallback(
    (next: number, animated: boolean) => {
      scrollRef.current?.scrollTo({ x: next * interval, animated });
      pageRef.current = next;
      setPage(next);
    },
    [interval],
  );

  /** The same card, in the middle copy. */
  const toMiddle = useCallback(
    (p: number) => (loops ? total * MIDDLE_COPY + (p % total) : 0),
    [loops, total],
  );

  // Place the carousel once its width is known (or changes).
  useEffect(() => {
    if (width === 0) return;
    const frame = requestAnimationFrame(() =>
      goTo(toMiddle(pageRef.current), false),
    );
    return () => cancelAnimationFrame(frame);
  }, [width, toMiddle, goTo]);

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
  const activeIndex = page % total;

  return (
    <View style={styles.container}>
      {/* Section heading */}
      <View style={styles.headingContainer}>
        <View style={styles.headingRow}>
          <View style={styles.headingAccent} />
          <Text style={styles.heading}>{features.title}</Text>
        </View>
        <Text style={styles.subtitle}>Travel smarter, ride better with us</Text>
      </View>

      <View style={{ marginHorizontal: -bleed }} onLayout={onLayout}>
        {width > 0 ? (
          <ScrollView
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
            onScrollBeginDrag={onDragStart}
            onScrollEndDrag={onDragEnd}
            onMomentumScrollEnd={onMomentumEnd}
          >
            {cards.map(position => {
              const item = items[position % total]!;
              // Screen readers get each card once, not every copy.
              const readable =
                !loops || Math.floor(position / total) === MIDDLE_COPY;
              return (
                <View
                  key={position}
                  style={[styles.card, { width: cardWidth }]}
                  accessible={readable}
                  importantForAccessibility={
                    readable ? 'yes' : 'no-hide-descendants'
                  }
                  accessibilityElementsHidden={!readable}
                  accessibilityLabel={`${item.title}. ${item.points.join(
                    '. ',
                  )}`}
                >
                  <Image
                    source={item.image}
                    style={{
                      width: pictureWidth,
                      height: Math.round(pictureWidth / item.aspectRatio),
                    }}
                    resizeMode="contain"
                  />
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  {item.points.map(point => (
                    <View key={point} style={styles.point}>
                      <ChevronRight
                        size={14}
                        color={Colors.accent}
                        strokeWidth={3}
                        style={styles.bullet}
                      />
                      <Text style={styles.pointText}>{point}</Text>
                    </View>
                  ))}
                </View>
              );
            })}
          </ScrollView>
        ) : null}
      </View>

      {loops ? (
        <View style={styles.pagination}>
          {items.map((item, index) => (
            <View
              key={item.title}
              style={[styles.dot, index === activeIndex && styles.activeDot]}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
};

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
  container: {
    width: '100%',
  },

  /* Heading */
  headingContainer: {
    marginBottom: Spacing.md,
  },

  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },

  headingAccent: {
    width: 4,
    height: 22,
    borderRadius: Radius.pill,
    backgroundColor: Colors.completed,
  },

  heading: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700',
    color: Colors.textPrimary,
  },

  subtitle: {
    fontSize: 13,
    lineHeight: 19,
    color: Colors.textSecondary,
    marginTop: 5,
  },

  track: {
    paddingVertical: Spacing.sm,
  },

  /* Feature card */
  card: {
    ...cardSurface,
    marginHorizontal: CARD_GAP / 2,
    alignItems: 'center',
    padding: CARD_PADDING,
    paddingBottom: Spacing.lg,
  },

  cardTitle: {
    fontSize: 17,
    lineHeight: 23,
    fontWeight: '800',
    color: Colors.textPrimary,
    textAlign: 'center',
    marginTop: Spacing.sm,
    marginBottom: Spacing.xs,
  },

  point: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },

  bullet: {
    marginTop: 2,
  },

  pointText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    color: Colors.textSecondary,
  },

  /* Pagination */
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 7,
    marginTop: Spacing.md,
  },

  dot: {
    width: 7,
    height: 7,
    borderRadius: Radius.pill,
    backgroundColor: Colors.border,
  },

  activeDot: {
    width: 23,
    backgroundColor: Colors.completed,
  },
});
