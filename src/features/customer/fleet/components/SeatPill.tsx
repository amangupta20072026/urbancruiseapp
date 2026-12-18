/** SeatPill — the small green "4–7 Seater" label. */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing, Typography } from '@theme';

export const SeatPill: React.FC<{ text: string }> = ({ text }) =>
  text ? (
    <View style={styles.pill}>
      <Text style={styles.text} numberOfLines={1}>
        {text}
      </Text>
    </View>
  ) : null;

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.primaryTint,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
  },
  text: {
    ...Typography.caption,
    color: Colors.primaryDark,
    fontWeight: '700',
  },
});
