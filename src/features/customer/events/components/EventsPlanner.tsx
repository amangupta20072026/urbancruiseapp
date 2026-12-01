/**
 * ------------------------------------------------------------------
 * EventsPlanner — content of the Events tab on Customer Home
 * ------------------------------------------------------------------
 * Shown to customers with no events yet. Invites them to plan
 * transport for an event; the form itself is EventFormSheet (Home
 * owns it and passes onPlan).
 *
 *   ┌───────────────────────────────────────┐
 *   │ (✨ Event transport)     · ✦  🎉  ▪ ·  │  lavender card,
 *   │ Planning an event?        ▪ (events  ✦ │  confetti burst
 *   │ We'll move your guests       .png)  · │  around the image
 *   │ Cars, vans and buses…    ·  ▪     ✦   │
 *   │ ( Plan event transport → )            │
 *   └───────────────────────────────────────┘
 *   What's the occasion?
 *   [♥ Wedding] [💼 Corporate] [▭ Conference]   ← tap = form with
 *   [🎓 School] [🏆 Sports]    [… Other]          that type picked
 *   How it works       1 · 2 · 3
 *   Why Urban Cruise for events   (2 × 2, brochure features only)
 *   Rather talk to us?        (📞) (💬) (✉)
 *
 * Card design "B · Confetti burst": light lavender with a thin purple
 * border, the app's existing events.png on a soft circle, and small
 * confetti pieces and sparkles drawn with react-native-svg
 * (decoration only). Matches the cream yatra card on the Spiritual
 * Tours tab.
 *
 * Colours: purple (Colors.royal), the Events tab colour.
 * Claims: only the company's brochure features — nothing new.
 * ------------------------------------------------------------------ */
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import {
  ArrowRight,
  BusFront,
  Headset,
  Mail,
  MessageCircle,
  Phone,
  ReceiptText,
  Sparkles,
  UserRoundCheck,
} from 'lucide-react-native';

import { Colors, Radius, Spacing, Typography } from '@theme';
import type { SupportContactActions } from '@features/customer/quotations';

import type { EventTypeOption } from '../types';
import { eventIcon } from './eventIcons';

const EVENTS_IMAGE = require('@assets/images/events.png');

/* Lavender card palette (Colors.royal #7E22CE is the purple base). */
const LAVENDER = '#FAF5FF';
const LAVENDER_BORDER = '#E9D5FF';
const TITLE_PURPLE = '#3B0764';
const TEXT_PURPLE = '#6B21A8';
const PURPLE_BORDER = '#EADCF8';

/* Confetti colours. */
const CONFETTI_PURPLE = '#A855F7';
const CONFETTI_AMBER = '#F59E0B';
const CONFETTI_GREEN = '#22C55E';
const CONFETTI_PINK = '#EC4899';
const SPARKLE_GOLD = '#FBBF24';
const SPARKLE_LILAC = '#C084FC';

const IMAGE_SIZE = 84;

type Props = {
  eventTypes: readonly EventTypeOption[];
  /** Opens the event form; `type` pre-selects an occasion. */
  onPlan: (type?: EventTypeOption) => void;
  contact: SupportContactActions;
};

const STEPS = [
  { title: 'Share your event', text: 'Date, city and number of guests' },
  { title: 'Expert plans your fleet', text: 'Right vehicles and a quotation' },
  { title: 'Enjoy your event', text: 'We handle the guest travel' },
];

const REASONS = [
  {
    title: 'Cars to buses',
    text: 'Right vehicle for every guest',
    Icon: BusFront,
  },
  { title: '24/7 support', text: 'Always there to assist', Icon: Headset },
  {
    title: 'Experienced drivers',
    text: 'Trained and courteous',
    Icon: UserRoundCheck,
  },
  {
    title: 'Transparent pricing',
    text: 'No hidden charges',
    Icon: ReceiptText,
  },
];

export const EventsPlanner: React.FC<Props> = ({
  eventTypes,
  onPlan,
  contact,
}) => {
  const contactButtons = [
    {
      key: 'call',
      label: 'Call',
      Icon: Phone,
      fg: Colors.primaryDark,
      bg: Colors.primaryTint,
      onPress: contact.onCall,
    },
    {
      key: 'whatsapp',
      label: 'WhatsApp',
      Icon: MessageCircle,
      fg: Colors.confirmed,
      bg: Colors.successTint,
      onPress: contact.onWhatsApp,
    },
    {
      key: 'email',
      label: 'Email',
      Icon: Mail,
      fg: Colors.completed,
      bg: Colors.completedTint,
      onPress: contact.onEmail,
    },
  ].filter(b => b.onPress !== null);

  return (
    <View style={styles.wrap}>
      {/* ── Hero card ──────────────────────────────────── */}
      <View style={styles.hero}>
        {/* Confetti burst + image — decoration only. */}
        <View
          style={styles.burst}
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <Svg width={170} height={160} viewBox="0 0 170 160">
            <Circle cx={100} cy={80} r={56} fill={Colors.royalTint} />
            <Rect
              x={40}
              y={22}
              width={8}
              height={4}
              rx={2}
              fill={CONFETTI_PURPLE}
              transform="rotate(30 44 24)"
            />
            <Rect
              x={150}
              y={30}
              width={9}
              height={4}
              rx={2}
              fill={CONFETTI_AMBER}
              transform="rotate(-25 154 32)"
            />
            <Rect
              x={56}
              y={128}
              width={9}
              height={4}
              rx={2}
              fill={CONFETTI_GREEN}
              transform="rotate(20 60 130)"
            />
            <Rect
              x={154}
              y={120}
              width={8}
              height={4}
              rx={2}
              fill={CONFETTI_PINK}
              transform="rotate(-40 158 122)"
            />
            <Circle cx={34} cy={70} r={3} fill={CONFETTI_AMBER} />
            <Circle cx={160} cy={76} r={3} fill={CONFETTI_PURPLE} />
            <Circle cx={120} cy={14} r={2.5} fill={CONFETTI_GREEN} />
            <Circle cx={96} cy={146} r={2.5} fill={CONFETTI_PINK} />
            <Path
              d="M 70 40 l 4 8 l 8 4 l -8 4 l -4 8 l -4 -8 l -8 -4 l 8 -4 Z"
              fill={SPARKLE_GOLD}
            />
            <Path
              d="M 140 100 l 3 6 l 6 3 l -6 3 l -3 6 l -3 -6 l -6 -3 l 6 -3 Z"
              fill={SPARKLE_LILAC}
            />
          </Svg>
          <Image
            source={EVENTS_IMAGE}
            style={styles.image}
            resizeMode="contain"
          />
        </View>

        <View style={styles.pill}>
          <Sparkles size={12} color={Colors.royal} strokeWidth={2.25} />
          <Text style={styles.pillText}>Event transport</Text>
        </View>
        <Text style={styles.heroTitle} accessibilityRole="header">
          Planning an event? We'll move your guests
        </Text>
        <Text style={styles.heroText}>
          Cars, vans and buses for every guest
        </Text>
        <Pressable
          onPress={() => onPlan()}
          style={({ pressed }) => [styles.heroCta, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Plan event transport"
        >
          <Text style={styles.heroCtaText}>Plan event transport</Text>
          <ArrowRight
            size={16}
            color={Colors.textOnPrimary}
            strokeWidth={2.5}
          />
        </Pressable>
      </View>

      {/* ── Occasions ──────────────────────────────────── */}
      <Text style={styles.heading} accessibilityRole="header">
        What's the occasion?
      </Text>
      <View style={styles.typeGrid}>
        {eventTypes.map(type => {
          const Icon = eventIcon(type.icon);
          return (
            <Pressable
              key={type.value}
              onPress={() => onPlan(type)}
              style={({ pressed }) => [
                styles.typeTile,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Plan transport for: ${type.label}`}
            >
              <Icon size={22} color={Colors.royal} strokeWidth={2} />
              <Text style={styles.typeText} numberOfLines={2}>
                {type.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* ── How it works ───────────────────────────────── */}
      <Text style={styles.heading} accessibilityRole="header">
        How it works
      </Text>
      <View style={styles.card}>
        {STEPS.map((step, i) => (
          <View
            key={step.title}
            style={[styles.stepRow, i > 0 && styles.stepGap]}
            accessible
            accessibilityLabel={`Step ${i + 1}: ${step.title}. ${step.text}`}
          >
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>{i + 1}</Text>
            </View>
            <View style={styles.stepBody}>
              <Text style={styles.stepTitle}>{step.title}</Text>
              <Text style={styles.stepText}>{step.text}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* ── Why Urban Cruise ───────────────────────────── */}
      <Text style={styles.heading} accessibilityRole="header">
        Why Urban Cruise for events
      </Text>
      <View style={styles.reasonGrid}>
        {REASONS.map(({ title, text, Icon }) => (
          <View
            key={title}
            style={styles.reasonCell}
            accessible
            accessibilityLabel={`${title}. ${text}`}
          >
            <Icon size={20} color={Colors.royal} strokeWidth={2} />
            <Text style={styles.reasonTitle}>{title}</Text>
            <Text style={styles.reasonText}>{text}</Text>
          </View>
        ))}
      </View>

      {/* ── Talk to us ─────────────────────────────────── */}
      {contactButtons.length > 0 ? (
        <View style={[styles.card, styles.talkRow]}>
          <View style={styles.talkText}>
            <Text style={styles.talkTitle}>Rather talk to us?</Text>
            <Text style={styles.talkSub}>Our event team is happy to help</Text>
          </View>
          {contactButtons.map(({ key, label, Icon, fg, bg, onPress }) => (
            <Pressable
              key={key}
              onPress={onPress ?? undefined}
              style={({ pressed }) => [
                styles.talkBtn,
                { backgroundColor: bg },
                pressed && styles.pressed,
              ]}
              hitSlop={4}
              accessibilityRole="button"
              accessibilityLabel={label}
            >
              <Icon size={18} color={fg} strokeWidth={2.25} />
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: Spacing.xl,
  },

  /* Hero card */
  hero: {
    backgroundColor: LAVENDER,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: LAVENDER_BORDER,
    padding: Spacing.lg,
    overflow: 'hidden',
    minHeight: 160,
  },
  burst: {
    position: 'absolute',
    right: 0,
    top: 0,
    width: 170,
    height: 160,
  },
  image: {
    position: 'absolute',
    // Centred on the soft circle (cx 100, cy 80 in the drawing).
    left: 100 - IMAGE_SIZE / 2,
    top: 80 - IMAGE_SIZE / 2,
    width: IMAGE_SIZE,
    height: IMAGE_SIZE,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    backgroundColor: Colors.royalTint,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
  },
  pillText: {
    ...Typography.caption,
    color: Colors.royal,
    fontWeight: '700',
  },
  heroTitle: {
    ...Typography.subtitle,
    fontSize: 19,
    lineHeight: 25,
    color: TITLE_PURPLE,
    fontWeight: '800',
    marginTop: Spacing.sm,
    maxWidth: '60%',
  },
  heroText: {
    ...Typography.caption,
    color: TEXT_PURPLE,
    marginTop: 4,
    maxWidth: '60%',
  },
  heroCta: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: Colors.royal,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    marginTop: Spacing.md,
  },
  heroCtaText: {
    ...Typography.bodySmall,
    color: Colors.textOnPrimary,
    fontWeight: '700',
  },

  heading: {
    ...Typography.subtitle,
    color: Colors.textPrimary,
    fontWeight: '700',
    marginTop: Spacing.xl,
    marginBottom: Spacing.md,
  },

  /* Occasions */
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: Spacing.sm,
  },
  typeTile: {
    width: '32%',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: PURPLE_BORDER,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xs,
  },
  typeText: {
    ...Typography.caption,
    color: Colors.textPrimary,
    fontWeight: '600',
    textAlign: 'center',
  },

  /* Cards */
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    padding: Spacing.md,
  },

  /* How it works */
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  stepGap: {
    marginTop: Spacing.md,
  },
  stepNumber: {
    width: 30,
    height: 30,
    borderRadius: Radius.circle,
    backgroundColor: Colors.royalTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    ...Typography.bodySmall,
    color: Colors.royal,
    fontWeight: '800',
  },
  stepBody: {
    flex: 1,
  },
  stepTitle: {
    ...Typography.bodySmall,
    color: Colors.textPrimary,
    fontWeight: '700',
  },
  stepText: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },

  /* Why */
  reasonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: Spacing.sm,
  },
  reasonCell: {
    width: '48.5%',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    padding: Spacing.md,
    gap: 3,
  },
  reasonTitle: {
    ...Typography.bodySmall,
    color: Colors.textPrimary,
    fontWeight: '700',
    marginTop: Spacing.xs,
  },
  reasonText: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },

  /* Talk */
  talkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.xl,
  },
  talkText: {
    flex: 1,
  },
  talkTitle: {
    ...Typography.bodySmall,
    color: Colors.textPrimary,
    fontWeight: '700',
  },
  talkSub: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  talkBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.circle,
    alignItems: 'center',
    justifyContent: 'center',
  },

  pressed: {
    opacity: 0.8,
  },
});
