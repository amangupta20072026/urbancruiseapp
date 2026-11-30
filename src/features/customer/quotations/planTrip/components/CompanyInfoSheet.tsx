/**
 * ------------------------------------------------------------------
 * CompanyInfoSheet — bottom sheet for "Explore all" / "View all"
 * ------------------------------------------------------------------
 * A plain read-only sheet: title, subtitle, close ✕, and whatever
 * content the screen passes as children (the full fleet list, all
 * cities). Opens at SNAP height; the content scrolls inside.
 *
 * Android Back closes the sheet instead of leaving the screen.
 * ------------------------------------------------------------------ */
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import { BackHandler, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
  type BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';

import { Colors, Radius, Spacing, Typography } from '@theme';

export type CompanyInfoSheetHandle = {
  present: () => void;
  dismiss: () => void;
};

type Props = {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
};

const SNAP_POINTS = ['70%'];

export const CompanyInfoSheet = forwardRef<CompanyInfoSheetHandle, Props>(
  ({ title, subtitle, children }, ref) => {
    const insets = useSafeAreaInsets();
    const sheetRef = useRef<BottomSheetModal>(null);
    const isOpenRef = useRef(false);

    useImperativeHandle(
      ref,
      () => ({
        present: () => sheetRef.current?.present(),
        dismiss: () => sheetRef.current?.dismiss(),
      }),
      [],
    );

    const onChange = useCallback((index: number) => {
      isOpenRef.current = index >= 0;
    }, []);

    useEffect(() => {
      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        () => {
          if (!isOpenRef.current) return false;
          sheetRef.current?.dismiss();
          return true;
        },
      );
      return () => subscription.remove();
    }, []);

    const close = useCallback(() => sheetRef.current?.dismiss(), []);

    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => (
        <BottomSheetBackdrop
          {...props}
          appearsOnIndex={0}
          disappearsOnIndex={-1}
          opacity={0.55}
          pressBehavior="close"
        />
      ),
      [],
    );

    return (
      <BottomSheetModal
        ref={sheetRef}
        snapPoints={SNAP_POINTS}
        index={0}
        topInset={insets.top}
        backdropComponent={renderBackdrop}
        handleIndicatorStyle={styles.handle}
        backgroundStyle={styles.sheetBg}
        enablePanDownToClose
        enableDynamicSizing={false}
        onChange={onChange}
      >
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.title} accessibilityRole="header">
              {title}
            </Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </View>
          <Pressable
            onPress={close}
            style={({ pressed }) => [
              styles.closeBtn,
              pressed && styles.pressed,
            ]}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Close"
          >
            <X size={22} color={Colors.textPrimary} strokeWidth={2.25} />
          </Pressable>
        </View>

        <BottomSheetScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingBottom: Spacing.xl + insets.bottom },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {children}
        </BottomSheetScrollView>
      </BottomSheetModal>
    );
  },
);

CompanyInfoSheet.displayName = 'CompanyInfoSheet';

const styles = StyleSheet.create({
  sheetBg: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.xxl,
    borderTopRightRadius: Radius.xxl,
  },
  handle: {
    backgroundColor: Colors.border,
    width: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xs,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...Typography.title,
    color: Colors.textPrimary,
    fontWeight: '800',
  },
  subtitle: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.circle,
    backgroundColor: Colors.backgroundSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
  },
  pressed: {
    opacity: 0.7,
  },
});
