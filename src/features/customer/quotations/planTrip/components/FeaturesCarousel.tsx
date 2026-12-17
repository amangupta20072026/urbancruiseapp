/**
 * ------------------------------------------------------------------
 * FeaturesCarousel — Why Urban Cruise
 * ------------------------------------------------------------------
 * One large card at a time.
 * Automatically slides every 3 seconds.
 * Infinite looping + manual swipe + pagination dots.
 * ------------------------------------------------------------------
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';

import { Dimensions, ScrollView, StyleSheet, Text, View } from 'react-native';

import Svg, { Path } from 'react-native-svg';

import { ArrowRight } from 'lucide-react-native';

import { Colors, Radius, Shadows, Spacing } from '@theme';

import type { CompanyProfile } from '../company';

import { companyIcon } from './companyIcons';
import { toneColors } from './companyTones';

type Props = {
  features: CompanyProfile['features'];
  bleed: number;
};

const AUTO_SLIDE_INTERVAL = 3000;

const SCREEN_WIDTH = Dimensions.get('window').width;

export const FeaturesCarousel: React.FC<Props> = ({ features, bleed }) => {
  const items = features.items;
  const total = items.length;

  const cardWidth = SCREEN_WIDTH - bleed * 2;

  const scrollRef = useRef<ScrollView>(null);

  const [activeIndex, setActiveIndex] = useState(0);

  const activeIndexRef = useRef(0);
  const isDraggingRef = useRef(false);

  // Three copies allow continuous looping.
  const carouselItems = [...items, ...items, ...items];

  // Start at the middle copy.
  const initialOffset = total * cardWidth;

  // Move carousel to a logical feature index.
  const moveToIndex = useCallback(
    (index: number, animated = true) => {
      if (total === 0) return;

      const nextIndex = ((index % total) + total) % total;

      activeIndexRef.current = nextIndex;
      setActiveIndex(nextIndex);

      scrollRef.current?.scrollTo({
        x: (total + nextIndex) * cardWidth,
        animated,
      });
    },
    [total, cardWidth],
  );

  // Automatic slide every 3 seconds.
  useEffect(() => {
    if (total <= 1) return;

    const interval = setInterval(() => {
      if (isDraggingRef.current) return;

      const nextIndex = (activeIndexRef.current + 1) % total;

      moveToIndex(nextIndex, true);
    }, AUTO_SLIDE_INTERVAL);

    return () => clearInterval(interval);
  }, [total, moveToIndex]);

  // Handle manual swipe and infinite-loop positioning.
  const handleMomentumEnd = useCallback(
    (event: any) => {
      if (total === 0 || cardWidth <= 0) return;

      const offsetX = event.nativeEvent.contentOffset.x;

      const physicalIndex = Math.round(offsetX / cardWidth);

      const logicalIndex = ((physicalIndex % total) + total) % total;

      activeIndexRef.current = logicalIndex;
      setActiveIndex(logicalIndex);

      // Return to the middle copy when reaching outer copies.
      if (physicalIndex < total || physicalIndex >= total * 2) {
        scrollRef.current?.scrollTo({
          x: (total + logicalIndex) * cardWidth,
          animated: false,
        });
      }

      isDraggingRef.current = false;
    },
    [total, cardWidth],
  );

  // Handle drag ending without momentum.
  const handleScrollEndDrag = useCallback(
    (event: any) => {
      if (cardWidth <= 0) return;

      const offsetX = event.nativeEvent.contentOffset.x;

      const nearestOffset = Math.round(offsetX / cardWidth) * cardWidth;

      if (Math.abs(offsetX - nearestOffset) < 2) {
        handleMomentumEnd(event);
      }
    },
    [cardWidth, handleMomentumEnd],
  );

  if (total === 0) return null;

  return (
    <View style={styles.container}>
      {/* Section heading */}
      <View style={styles.headingContainer}>
        <View style={styles.headingRow}>
          <View style={styles.headingAccent} />

          <Text style={styles.heading}>Why Urban Cruise</Text>
        </View>

        <Text style={styles.subtitle}>Travel smarter, ride better with us</Text>
      </View>

      {/* Single-card carousel */}
      <ScrollView
        ref={scrollRef}
        horizontal
        snapToInterval={cardWidth}
        snapToAlignment="start"
        decelerationRate="fast"
        disableIntervalMomentum
        showsHorizontalScrollIndicator={false}
        bounces={false}
        contentOffset={{
          x: initialOffset,
          y: 0,
        }}
        onScrollBeginDrag={() => {
          isDraggingRef.current = true;
        }}
        onMomentumScrollEnd={handleMomentumEnd}
        onScrollEndDrag={handleScrollEndDrag}
        scrollEventThrottle={16}
        style={styles.carousel}
        contentContainerStyle={styles.carouselContent}
      >
        {carouselItems.map((item, index) => {
          const Icon = companyIcon(item.icon);
          const tone = toneColors(item.tone);

          return (
            <View
              key={`${item.title}-${index}`}
              style={[styles.card, { width: cardWidth }]}
              accessible
              accessibilityLabel={`${item.title}. ${item.text}`}
            >
              {/* Pastel bottom wave */}
              <View style={styles.waveContainer} pointerEvents="none">
                <Svg
                  width="100%"
                  height="65"
                  viewBox="0 0 400 65"
                  preserveAspectRatio="none"
                >
                  <Path
                    d="M0 30 C80 0 130 12 200 35 C270 60 330 48 400 12 L400 65 L0 65 Z"
                    fill={tone.bg}
                    opacity={0.8}
                  />
                </Svg>
              </View>

              {/* Card content */}
              <View style={styles.cardContent}>
                {/* Feature icon */}
                <View style={[styles.iconWrap, { backgroundColor: tone.bg }]}>
                  <Icon size={42} color={tone.fg} strokeWidth={2} />
                </View>

                {/* Feature title and description */}
                <View style={styles.textContainer}>
                  <Text style={styles.cardTitle}>{item.title}</Text>

                  <Text style={styles.cardDescription}>{item.text}</Text>
                </View>

                {/* Arrow */}
                <View
                  style={[styles.arrowCircle, { backgroundColor: tone.bg }]}
                >
                  <ArrowRight size={22} color={tone.fg} strokeWidth={2.5} />
                </View>
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Pagination dots */}
      <View style={styles.pagination}>
        {items.map((item, index) => (
          <View
            key={item.title}
            style={[styles.dot, index === activeIndex && styles.activeDot]}
          />
        ))}
      </View>
    </View>
  );
};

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

  carousel: {
    marginHorizontal: 0,
    overflow: 'hidden',
  },

  carouselContent: {
    paddingVertical: Spacing.sm,
  },

  /* Feature card */
  card: {
    minHeight: 180,
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xl,
    borderRadius: Radius.xxl,
    backgroundColor: Colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
    overflow: 'hidden',
    ...Shadows.md,
  },

  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    zIndex: 1,
  },

  /* Icon */
  iconWrap: {
    width: 82,
    height: 90,
    borderRadius: Radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  /* Text */
  textContainer: {
    flex: 1,
    minWidth: 0,
  },

  cardTitle: {
    fontSize: 20,
    lineHeight: 27,
    fontWeight: '800',
    color: Colors.textPrimary,
  },

  cardDescription: {
    fontSize: 15,
    lineHeight: 21,
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
  },

  /* Arrow */
  arrowCircle: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  /* Wave */
  waveContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 55,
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
