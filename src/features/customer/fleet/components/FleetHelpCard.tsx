/**
 * FleetHelpCard — "Need help choosing?" with a Contact Us button, shown
 * under the vehicles of every fleet category.
 *   [headset]  Need help choosing?
 *              Our travel experts are here for you.
 *   [            Contact Us            ]
 */
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Headphones } from 'lucide-react-native';

import { Colors, Radius, Spacing, Typography } from '@theme';

type Props = {
  onContactPress: () => void;
};

export const FleetHelpCard: React.FC<Props> = ({ onContactPress }) => (
  <View style={styles.card}>
    <View style={styles.top}>
      <Headphones size={36} color={Colors.primaryDark} strokeWidth={1.75} />
      <View style={styles.text}>
        <Text style={styles.title} accessibilityRole="header">
          Need help choosing?
        </Text>
        <Text style={styles.subtitle}>
          Our travel experts are here for you.
        </Text>
      </View>
    </View>
    <Pressable
      onPress={onContactPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel="Contact Us"
      accessibilityHint="Opens the ways to reach Urban Cruise"
    >
      <Text style={styles.buttonText}>Contact Us</Text>
    </Pressable>
  </View>
);

const styles = StyleSheet.create({
  card: {
    gap: Spacing.md,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    backgroundColor: Colors.primaryTint,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...Typography.body,
    color: Colors.primaryDark,
    fontWeight: '700',
  },
  subtitle: {
    ...Typography.bodySmall,
    color: Colors.textPrimary,
  },
  button: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.md,
    backgroundColor: Colors.primaryDark,
  },
  pressed: {
    opacity: 0.85,
  },
  buttonText: {
    ...Typography.body,
    color: Colors.textOnPrimary,
    fontWeight: '700',
  },
});
