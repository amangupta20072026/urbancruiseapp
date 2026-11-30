/**
 * ------------------------------------------------------------------
 * TalkToUsCard — Call / WhatsApp / Email instead of the form
 * ------------------------------------------------------------------
 * Two looks:
 *
 *   variant="card"  (company page, after the trust stats)
 *     ┌──────────────────────────────────────┐
 *     │ (🎧) Prefer to talk to us?            │
 *     │      Our travel experts are happy…   │
 *     │ (📞 Call) (💬 WhatsApp) (✉ Email)     │
 *     └──────────────────────────────────────┘
 *
 *   variant="compact"  (top of the form sheet)
 *     Don't want to fill the form?
 *     📞 Call   💬 WhatsApp   ✉ Email
 *
 * Actions come from useSupportContact. A missing contact hides its
 * button; with none at all the whole card hides.
 * ------------------------------------------------------------------ */
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Headset, Mail, MessageCircle, Phone } from 'lucide-react-native';

import { Colors, Radius, Spacing, Typography } from '@theme';

import type { SupportContactActions } from '../company';

type Props = SupportContactActions & {
  variant: 'card' | 'compact';
};

type Action = {
  key: 'call' | 'whatsapp' | 'email';
  label: string;
  Icon: typeof Phone;
  color: string;
  tint: string;
  onPress: () => void;
};

export const TalkToUsCard: React.FC<Props> = ({
  variant,
  onCall,
  onWhatsApp,
  onEmail,
}) => {
  const actions: Action[] = [];
  if (onCall) {
    actions.push({
      key: 'call',
      label: 'Call',
      Icon: Phone,
      color: Colors.primaryDark,
      tint: Colors.primaryTint,
      onPress: onCall,
    });
  }
  if (onWhatsApp) {
    actions.push({
      key: 'whatsapp',
      label: 'WhatsApp',
      Icon: MessageCircle,
      color: Colors.confirmed,
      tint: Colors.successTint,
      onPress: onWhatsApp,
    });
  }
  if (onEmail) {
    actions.push({
      key: 'email',
      label: 'Email',
      Icon: Mail,
      color: Colors.completed,
      tint: Colors.completedTint,
      onPress: onEmail,
    });
  }

  if (actions.length === 0) return null;

  if (variant === 'compact') {
    return (
      <View style={styles.compact}>
        <Text style={styles.compactTitle}>Don't want to fill the form?</Text>
        <View style={styles.compactRow}>
          {actions.map(({ key, label, Icon, color, onPress }) => (
            <Pressable
              key={key}
              onPress={onPress}
              style={({ pressed }) => [
                styles.compactLink,
                pressed && styles.pressed,
              ]}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={label}
            >
              <Icon size={16} color={color} strokeWidth={2.25} />
              <Text style={[styles.compactLinkText, { color }]}>{label}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.headRow}>
        <View style={styles.avatar}>
          <Headset size={22} color={Colors.primaryDark} strokeWidth={2} />
        </View>
        <View style={styles.headText}>
          <Text style={styles.title} accessibilityRole="header">
            Prefer to talk to us?
          </Text>
          <Text style={styles.subtitle}>
            Our travel experts are happy to help
          </Text>
        </View>
      </View>

      <View style={styles.buttonRow}>
        {actions.map(({ key, label, Icon, color, tint, onPress }) => (
          <Pressable
            key={key}
            onPress={onPress}
            style={({ pressed }) => [
              styles.button,
              { backgroundColor: tint },
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={label}
          >
            <Icon size={17} color={color} strokeWidth={2.25} />
            <Text style={[styles.buttonText, { color }]} numberOfLines={1}>
              {label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  /* Card */
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    padding: Spacing.md,
  },
  headRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: Radius.circle,
    backgroundColor: Colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headText: {
    flex: 1,
  },
  title: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '700',
  },
  subtitle: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginTop: 1,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  button: {
    flex: 1,
    height: 44,
    borderRadius: Radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: Spacing.xs,
  },
  buttonText: {
    ...Typography.bodySmall,
    fontWeight: '700',
    flexShrink: 1,
  },

  /* Compact */
  compact: {
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  compactTitle: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
  compactRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.lg,
    marginTop: Spacing.xs,
  },
  compactLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 2,
  },
  compactLinkText: {
    ...Typography.bodySmall,
    fontWeight: '700',
  },

  pressed: {
    opacity: 0.7,
  },
});
