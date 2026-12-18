/**
 * VehicleImage — a vehicle photo that never leaves a hole: while the
 * photo is missing or fails to load, a quiet car icon is drawn instead.
 */
import React, { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { Car } from 'lucide-react-native';

import { Colors } from '@theme';

type Props = {
  uri: string | null;
  style?: StyleProp<ViewStyle>;
};

export const VehicleImage: React.FC<Props> = ({ uri, style }) => {
  const [failed, setFailed] = useState(false);

  if (!uri || failed) {
    return (
      <View
        style={[styles.placeholder, style]}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Car size={28} color={Colors.primary} strokeWidth={1.6} />
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={style as StyleProp<import('react-native').ImageStyle>}
      resizeMode="contain"
      onError={() => setFailed(true)}
      accessibilityIgnoresInvertColors
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
};

const styles = StyleSheet.create({
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primaryTint,
    borderRadius: 12,
  },
});
