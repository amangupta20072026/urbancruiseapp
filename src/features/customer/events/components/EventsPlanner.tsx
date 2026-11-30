/**
 * ------------------------------------------------------------------
 * EventsPlanner — content of the Events tab on Customer Home
 * ------------------------------------------------------------------
 * Shown to customers with no events yet. Invites them to plan
 * transport for an event; the form itself is EventFormSheet (Home
 * owns it and passes onPlan).
 *
 *   ┌───────────────────────────────────────┐
 *   │ EVENT TRANSPORT             🎉        │  purple hero
 *   │ Planning an event?                    │
 *   │ We'll move your guests        🚌      │
 *   │ ( Plan event transport → )            │
 *   └───────────────────────────────────────┘
 *   What's the occasion?
 *   [♥ Wedding] [💼 Corporate] [▭ Conference]   ← tap = form with
 *   [🎓 School] [🏆 Sports]    [… Other]          that type picked
 *   How it works       1 · 2 · 3
 *   Why Urban Cruise for events   (2 × 2, brochure features only)
 *   Rather talk to us?        (📞) (💬) (✉)
 *
 * Colours: purple (Colors.royal), the Events tab colour.
 * Claims: only the company's brochure features — nothing new.
 * ------------------------------------------------------------------ */
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  ArrowRight,
  BusFront,
  Headset,
  Mail,
  MessageCircle,
  PartyPopper,
  Phone,
  ReceiptText,
  UserRoundCheck,
} from 'lucide-react-native';

import { Colors, Radius, Spacing, Typography } from '@theme';
import type { SupportContactActions } from '@features/customer/quotations';

import type { EventTypeOption } from '../types';
import { eventIcon } from './eventIcons';

/* Purple shades for the hero (decorative circles and dark text). */
const PURPLE_DARK = '#6B21A8';
const PURPLE_MID = '#9333EA';
const PURPLE_SOFT = '#E9D5FF';
const PURPLE_BORDER = '#EADCF8';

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
      {/* ── Hero ───────────────────────────────────────── */}
      <View style={styles.hero}>
        <View
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <View style={[styles.circle, styles.circleTop]} />
          <View style={[styles.circle, styles.circleBottom]} />
          <View style={styles.heroIconTop}>
            <PartyPopper
              size={44}
              color={Colors.royalTint}
              strokeWidth={1.75}
            />
          </View>
          <View style={styles.heroIconBottom}>
            <BusFront size={34} color={PURPLE_SOFT} strokeWidth={1.75} />
          </View>
        </View>

        <Text style={styles.heroTag}>EVENT TRANSPORT</Text>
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
          <ArrowRight size={16} color={PURPLE_DARK} strokeWidth={2.5} />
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

  /* Hero */
  hero: {
    backgroundColor: Colors.royal,
    borderRadius: 22,
    padding: Spacing.lg,
    overflow: 'hidden',
  },
  circle: {
    position: 'absolute',
    borderRadius: Radius.circle,
  },
  circleTop: {
    width: 130,
    height: 130,
    right: -30,
    top: -34,
    backgroundColor: PURPLE_MID,
  },
  circleBottom: {
    width: 96,
    height: 96,
    right: 36,
    bottom: -40,
    backgroundColor: PURPLE_DARK,
  },
  heroIconTop: {
    position: 'absolute',
    right: 18,
    top: 18,
  },
  heroIconBottom: {
    position: 'absolute',
    right: 64,
    bottom: 14,
  },
  heroTag: {
    ...Typography.caption,
    fontSize: 11,
    letterSpacing: 1,
    color: PURPLE_SOFT,
    fontWeight: '700',
  },
  heroTitle: {
    ...Typography.subtitle,
    fontSize: 20,
    lineHeight: 26,
    color: Colors.textOnPrimary,
    fontWeight: '800',
    marginTop: Spacing.xs,
    maxWidth: '72%',
  },
  heroText: {
    ...Typography.caption,
    color: PURPLE_SOFT,
    marginTop: 4,
    maxWidth: '72%',
  },
  heroCta: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: Colors.surface,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    marginTop: Spacing.md,
  },
  heroCtaText: {
    ...Typography.bodySmall,
    color: PURPLE_DARK,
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
