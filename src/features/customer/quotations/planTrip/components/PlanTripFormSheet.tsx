/**
 * ------------------------------------------------------------------
 * PlanTripFormSheet — the trip form, in a bottom sheet
 * ------------------------------------------------------------------
 * Opened from Plan a Trip ("Plan my trip" sticky button or the hero
 * link). The company page stays visible behind it, so the customer
 * never feels they left.
 *
 *   ┌──────────────────────────────── ✕ ┐
 *   │ Trip details                      │  ← pinned
 *   │ Where and when are you travelling?│
 *   ├───────────────────────────────────┤
 *   │ Don't want to fill the form?      │  ← Call / WhatsApp / Email
 *   │ Trip type, pickup, drop, date,    │
 *   │ time, return date, passengers,    │  ← scrolls
 *   │ notes                             │
 *   ├───────────────────────────────────┤
 *   │ [        Send Enquiry  →        ] │  ← BottomSheetFooter
 *   └───────────────────────────────────┘
 *
 * FIELDS AND RULES — unchanged from the old full-screen form:
 *   All required except Notes. Return date only for trip types that
 *   need it. Errors show only after the first Send attempt. Pickup
 *   must be in the future; return date not before pickup date.
 *
 * DRAFT: form state lives in THIS component (outside the
 * BottomSheetModal, whose content unmounts on close), so closing the
 * sheet keeps what the customer typed until they leave the screen.
 *
 * KEYBOARD: BottomSheetScrollView + BottomSheetTextInput, the same
 * setup as NeedChangesSheet, so the sheet moves the focused field
 * above the keyboard.
 *
 * BACK (Android): closes the sheet (draft kept) instead of leaving
 * the screen underneath.
 *
 * DATA (dummy for now): trip types from MOCK_PLAN_TRIP_TYPES, submit
 * to the in-memory store (submitTripRequest). Swap both for the API
 * when the backend is connected; this component keeps its shape.
 * ------------------------------------------------------------------ */
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  BackHandler,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  BottomSheetBackdrop,
  BottomSheetFooter,
  BottomSheetModal,
  BottomSheetScrollView,
  BottomSheetTextInput,
  type BottomSheetBackdropProps,
  type BottomSheetFooterProps,
} from '@gorhom/bottom-sheet';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowRight,
  Calendar,
  CalendarCheck,
  ChevronDown,
  Clock,
  MapPin,
  MessageSquare,
  Route,
  Users,
  X,
} from 'lucide-react-native';

import { Colors, Radius, Shadows, Spacing, Typography } from '@theme';

import type { SupportContactActions } from '../company';
import {
  combineDateAndTime,
  formatDate,
  formatTime,
  startOfDay,
} from '../format';
import { MOCK_PLAN_TRIP_TYPES } from '../mocks';
import { submitTripRequest } from '../store';
import type { PlanTripTypeOption } from '../types';
import { TalkToUsCard } from './TalkToUsCard';

/* ================================================================
 * Types and constants
 * ================================================================ */

export type PlanTripFormSheetHandle = {
  present: () => void;
  dismiss: () => void;
};

type Props = {
  /** Talk-instead actions shown at the top of the form. */
  contact: SupportContactActions;
  /** Called after a successful submit, with the new request id. */
  onSubmitted: (requestId: string) => void;
};

type IconType = React.ComponentType<{
  size?: number;
  color?: string;
  strokeWidth?: number;
}>;

const SNAP_POINTS = ['92%'];
const CITY_MAX_LENGTH = 60;
const NOTES_MAX_LENGTH = 500;
const PASSENGERS_MAX_DIGITS = 3;
/** Space the scroll content leaves for the pinned footer. */
const FOOTER_SPACE = 112;

/* ================================================================
 * Component
 * ================================================================ */

export const PlanTripFormSheet = forwardRef<PlanTripFormSheetHandle, Props>(
  ({ contact, onSubmitted }, ref) => {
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

    /* -------- Form state (survives closing the sheet) -------- */
    const [tripType, setTripType] = useState<PlanTripTypeOption | null>(null);
    const [pickupCity, setPickupCity] = useState('');
    const [dropCity, setDropCity] = useState('');
    const [pickupDate, setPickupDate] = useState<Date | null>(null);
    const [pickupTime, setPickupTime] = useState<Date | null>(null);
    const [returnDate, setReturnDate] = useState<Date | null>(null);
    const [passengers, setPassengers] = useState('');
    const [notes, setNotes] = useState('');

    /* -------- Picker UI state -------- */
    const [showTripTypePicker, setShowTripTypePicker] = useState(false);
    const [showPickupDatePicker, setShowPickupDatePicker] = useState(false);
    const [showPickupTimePicker, setShowPickupTimePicker] = useState(false);
    const [showReturnDatePicker, setShowReturnDatePicker] = useState(false);

    const [triedSubmit, setTriedSubmit] = useState(false);

    const needsReturnDate = tripType?.needsReturnDate ?? false;

    /* -------- Sheet open state + Android back -------- */
    const onSheetChange = useCallback((index: number) => {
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

    const close = useCallback(() => {
      sheetRef.current?.dismiss();
    }, []);

    /* -------- Handlers -------- */
    const onTripTypeSelect = useCallback((option: PlanTripTypeOption) => {
      setTripType(option);
      // A return date only belongs to trip types that ask for it.
      if (!option.needsReturnDate) setReturnDate(null);
      setShowTripTypePicker(false);
    }, []);

    /* -------- Validation -------- */
    const errors = useMemo(() => {
      const pickupAt =
        pickupDate && pickupTime
          ? combineDateAndTime(pickupDate, pickupTime)
          : null;
      const passengerCount = Number(passengers);
      return {
        tripType: tripType === null,
        pickupCity: pickupCity.trim().length === 0,
        dropCity: dropCity.trim().length === 0,
        pickupDate: pickupDate === null,
        pickupTime: pickupTime === null,
        pickupInPast: pickupAt !== null && pickupAt.getTime() <= Date.now(),
        returnDate: needsReturnDate && returnDate === null,
        returnBeforePickup:
          needsReturnDate &&
          returnDate !== null &&
          pickupDate !== null &&
          startOfDay(returnDate).getTime() < startOfDay(pickupDate).getTime(),
        passengers:
          passengers.trim().length === 0 ||
          !Number.isInteger(passengerCount) ||
          passengerCount <= 0,
      };
    }, [
      tripType,
      pickupCity,
      dropCity,
      pickupDate,
      pickupTime,
      needsReturnDate,
      returnDate,
      passengers,
    ]);

    const hasErrors = Object.values(errors).some(Boolean);
    const showError = (key: keyof typeof errors) => triedSubmit && errors[key];

    const onSubmit = useCallback(() => {
      setTriedSubmit(true);
      if (hasErrors || !tripType || !pickupDate || !pickupTime) return;

      const trimmedNotes = notes.trim();
      const request = submitTripRequest({
        tripType: tripType.value,
        tripTypeLabel: tripType.label,
        pickupCity: pickupCity.trim(),
        dropCity: dropCity.trim(),
        pickupAt: combineDateAndTime(pickupDate, pickupTime).toISOString(),
        returnAt:
          needsReturnDate && returnDate
            ? startOfDay(returnDate).toISOString()
            : null,
        passengers: Number(passengers),
        notes: trimmedNotes.length > 0 ? trimmedNotes : null,
      });

      sheetRef.current?.dismiss();
      onSubmitted(request.id);
    }, [
      hasErrors,
      tripType,
      pickupDate,
      pickupTime,
      notes,
      pickupCity,
      dropCity,
      needsReturnDate,
      returnDate,
      passengers,
      onSubmitted,
    ]);

    /* -------- Sheet parts -------- */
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

    const showSubmitHint = triedSubmit && hasErrors;
    const renderFooter = useCallback(
      (props: BottomSheetFooterProps) => (
        <BottomSheetFooter {...props}>
          <View
            style={[
              styles.footer,
              { paddingBottom: Math.max(insets.bottom, Spacing.md) },
            ]}
          >
            {showSubmitHint ? (
              <Text style={styles.submitHint}>
                Fill in the fields marked in red.
              </Text>
            ) : null}
            <Pressable
              onPress={onSubmit}
              style={({ pressed }) => [
                styles.submitBtn,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Send enquiry"
            >
              <Text style={styles.submitText}>Send Enquiry</Text>
              <ArrowRight
                size={18}
                color={Colors.textOnPrimary}
                strokeWidth={2.5}
              />
            </Pressable>
          </View>
        </BottomSheetFooter>
      ),
      [insets.bottom, onSubmit, showSubmitHint],
    );

    /* -------- Render -------- */
    return (
      <>
        <BottomSheetModal
          ref={sheetRef}
          snapPoints={SNAP_POINTS}
          index={0}
          topInset={insets.top}
          backdropComponent={renderBackdrop}
          footerComponent={renderFooter}
          handleIndicatorStyle={styles.handle}
          backgroundStyle={styles.sheetBg}
          enablePanDownToClose
          enableDynamicSizing={false}
          enableOverDrag={false}
          keyboardBehavior={Platform.OS === 'ios' ? 'extend' : 'interactive'}
          keyboardBlurBehavior="restore"
          onChange={onSheetChange}
        >
          {/* Pinned header — the ✕ never scrolls away. */}
          <View style={styles.header}>
            <View style={styles.headerText}>
              <Text style={styles.title} accessibilityRole="header">
                Trip details
              </Text>
              <Text style={styles.subtitle}>
                Where and when are you travelling?
              </Text>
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
              { paddingBottom: FOOTER_SPACE + insets.bottom },
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <TalkToUsCard variant="compact" {...contact} />

            <View style={styles.groupGap} />

            <FieldLabel text="Trip Type" required />
            <PressableRow
              LeadingIcon={Route}
              placeholder="Select trip type"
              value={tripType?.label ?? ''}
              onPress={() => setShowTripTypePicker(true)}
              hasError={showError('tripType')}
              trailingChevron
              accessibilityLabel="Trip type"
            />

            <View style={styles.fieldGap} />

            <FieldLabel text="Pickup City" required />
            <InputRow
              LeadingIcon={MapPin}
              iconColor={Colors.primaryDark}
              placeholder="Enter pickup city"
              value={pickupCity}
              onChangeText={setPickupCity}
              hasError={showError('pickupCity')}
              autoCapitalize="words"
              maxLength={CITY_MAX_LENGTH}
              accessibilityLabel="Pickup city"
            />

            <View style={styles.fieldGap} />

            <FieldLabel text="Drop City" required />
            <InputRow
              LeadingIcon={MapPin}
              iconColor={Colors.ongoing}
              placeholder="Enter drop city"
              value={dropCity}
              onChangeText={setDropCity}
              hasError={showError('dropCity')}
              autoCapitalize="words"
              maxLength={CITY_MAX_LENGTH}
              accessibilityLabel="Drop city"
            />

            <View style={styles.fieldGap} />

            <View style={styles.row}>
              <View style={styles.rowItem}>
                <FieldLabel text="Pickup Date" required />
                <PressableRow
                  LeadingIcon={Calendar}
                  placeholder="Select date"
                  value={pickupDate ? formatDate(pickupDate) : ''}
                  onPress={() => setShowPickupDatePicker(true)}
                  hasError={showError('pickupDate')}
                  accessibilityLabel="Pickup date"
                />
              </View>
              <View style={styles.rowItem}>
                <FieldLabel text="Pickup Time" required />
                <PressableRow
                  LeadingIcon={Clock}
                  placeholder="Select time"
                  value={pickupTime ? formatTime(pickupTime) : ''}
                  onPress={() => setShowPickupTimePicker(true)}
                  hasError={
                    showError('pickupTime') || showError('pickupInPast')
                  }
                  accessibilityLabel="Pickup time"
                />
              </View>
            </View>
            {showError('pickupInPast') ? (
              <Text style={styles.errorText}>
                Pickup time has already passed. Choose a later time.
              </Text>
            ) : null}

            {needsReturnDate ? (
              <>
                <View style={styles.fieldGap} />
                <FieldLabel text="Return Date" required />
                <PressableRow
                  LeadingIcon={CalendarCheck}
                  placeholder="Select return date"
                  value={returnDate ? formatDate(returnDate) : ''}
                  onPress={() => setShowReturnDatePicker(true)}
                  hasError={
                    showError('returnDate') || showError('returnBeforePickup')
                  }
                  accessibilityLabel="Return date"
                />
                {showError('returnBeforePickup') ? (
                  <Text style={styles.errorText}>
                    Return date can't be before the pickup date.
                  </Text>
                ) : null}
              </>
            ) : null}

            <View style={styles.divider} />

            <FieldLabel text="Number of Passengers" required />
            <InputRow
              LeadingIcon={Users}
              placeholder="Enter number"
              value={passengers}
              onChangeText={t => setPassengers(t.replace(/[^0-9]/g, ''))}
              keyboardType="number-pad"
              maxLength={PASSENGERS_MAX_DIGITS}
              hasError={showError('passengers')}
              accessibilityLabel="Number of passengers"
            />

            <View style={styles.fieldGap} />

            <FieldLabel text="Notes" optional />
            <View style={styles.textareaWrap}>
              <View style={styles.textareaIcon}>
                <MessageSquare
                  size={18}
                  color={Colors.textTertiary}
                  strokeWidth={2}
                />
              </View>
              <BottomSheetTextInput
                style={styles.textarea}
                placeholder={
                  'Anything we should know?\n(luggage, stops, vehicle preference)'
                }
                placeholderTextColor={Colors.textTertiary}
                value={notes}
                onChangeText={setNotes}
                maxLength={NOTES_MAX_LENGTH}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                accessibilityLabel="Notes"
              />
            </View>
          </BottomSheetScrollView>

          {/* ── Native pickers ───────────────────────────────
           * datetimepicker v9: `onValueChange` when a value is
           * picked, `onDismiss` when cancelled. Both unmount the
           * picker so the toggle-and-remount pattern keeps working
           * on Android. Same as the old full-screen form. */}
          {showPickupDatePicker ? (
            <DateTimePicker
              value={pickupDate ?? new Date()}
              mode="date"
              minimumDate={startOfDay(new Date())}
              onValueChange={(_event, selected) => {
                setShowPickupDatePicker(false);
                setPickupDate(selected);
              }}
              onDismiss={() => setShowPickupDatePicker(false)}
            />
          ) : null}
          {showPickupTimePicker ? (
            <DateTimePicker
              value={pickupTime ?? new Date()}
              mode="time"
              onValueChange={(_event, selected) => {
                setShowPickupTimePicker(false);
                setPickupTime(selected);
              }}
              onDismiss={() => setShowPickupTimePicker(false)}
            />
          ) : null}
          {showReturnDatePicker ? (
            <DateTimePicker
              value={returnDate ?? pickupDate ?? new Date()}
              mode="date"
              minimumDate={startOfDay(pickupDate ?? new Date())}
              onValueChange={(_event, selected) => {
                setShowReturnDatePicker(false);
                setReturnDate(selected);
              }}
              onDismiss={() => setShowReturnDatePicker(false)}
            />
          ) : null}
        </BottomSheetModal>

        {/* Outside the sheet so it stacks above it. */}
        <TripTypePickerModal
          visible={showTripTypePicker}
          options={MOCK_PLAN_TRIP_TYPES}
          selected={tripType?.value ?? null}
          onSelect={onTripTypeSelect}
          onDismiss={() => setShowTripTypePicker(false)}
        />
      </>
    );
  },
);

PlanTripFormSheet.displayName = 'PlanTripFormSheet';

/* ================================================================
 * Field primitives (local)
 * ================================================================ */

const FieldLabel: React.FC<{
  text: string;
  required?: boolean;
  optional?: boolean;
}> = ({ text, required, optional }) => (
  <Text style={styles.fieldLabel}>
    {text}
    {required ? <Text style={styles.required}> *</Text> : null}
    {optional ? <Text style={styles.optional}> (optional)</Text> : null}
  </Text>
);

type InputRowProps = {
  LeadingIcon: IconType;
  iconColor?: string;
  placeholder: string;
  value: string;
  onChangeText: (t: string) => void;
  keyboardType?: 'default' | 'number-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words';
  maxLength?: number;
  hasError?: boolean;
  accessibilityLabel: string;
};

const InputRow: React.FC<InputRowProps> = ({
  LeadingIcon,
  iconColor = Colors.textTertiary,
  placeholder,
  value,
  onChangeText,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  maxLength,
  hasError,
  accessibilityLabel,
}) => (
  <View style={[styles.inputRow, hasError && styles.inputRowError]}>
    <LeadingIcon size={18} color={iconColor} strokeWidth={2} />
    <BottomSheetTextInput
      style={styles.inputText}
      placeholder={placeholder}
      placeholderTextColor={Colors.textTertiary}
      value={value}
      onChangeText={onChangeText}
      keyboardType={keyboardType}
      autoCapitalize={autoCapitalize}
      maxLength={maxLength}
      accessibilityLabel={accessibilityLabel}
    />
  </View>
);

type PressableRowProps = {
  LeadingIcon: IconType;
  placeholder: string;
  value: string;
  onPress: () => void;
  hasError?: boolean;
  trailingChevron?: boolean;
  accessibilityLabel: string;
};

const PressableRow: React.FC<PressableRowProps> = ({
  LeadingIcon,
  placeholder,
  value,
  onPress,
  hasError,
  trailingChevron,
  accessibilityLabel,
}) => (
  <Pressable
    onPress={onPress}
    style={({ pressed }) => [
      styles.inputRow,
      hasError && styles.inputRowError,
      pressed && styles.pressed,
    ]}
    accessibilityRole="button"
    accessibilityLabel={`${accessibilityLabel}, ${value || 'not selected'}`}
  >
    <LeadingIcon size={18} color={Colors.textTertiary} strokeWidth={2} />
    <Text
      style={[styles.inputText, !value && styles.placeholderText]}
      numberOfLines={1}
    >
      {value || placeholder}
    </Text>
    {trailingChevron ? (
      <ChevronDown size={18} color={Colors.textTertiary} strokeWidth={2} />
    ) : null}
  </Pressable>
);

/* -------- Trip type picker -------------------------------------- */

const TripTypePickerModal: React.FC<{
  visible: boolean;
  options: readonly PlanTripTypeOption[];
  selected: string | null;
  onSelect: (option: PlanTripTypeOption) => void;
  onDismiss: () => void;
}> = ({ visible, options, selected, onSelect, onDismiss }) => (
  <Modal
    visible={visible}
    transparent
    animationType="fade"
    onRequestClose={onDismiss}
  >
    <Pressable style={styles.modalBackdrop} onPress={onDismiss}>
      <Pressable style={styles.modalSheet} onPress={() => undefined}>
        <View style={styles.modalHandle} />
        <Text style={styles.modalTitle}>Trip Type</Text>
        {options.map(opt => {
          const isActive = opt.value === selected;
          return (
            <Pressable
              key={opt.value}
              onPress={() => onSelect(opt)}
              style={({ pressed }) => [
                styles.modalOption,
                isActive && styles.modalOptionActive,
                pressed && styles.pressed,
              ]}
              accessibilityRole="radio"
              accessibilityState={{ checked: isActive }}
            >
              <Text
                style={[
                  styles.modalOptionText,
                  isActive && styles.modalOptionTextActive,
                ]}
              >
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </Pressable>
    </Pressable>
  </Modal>
);

/* ================================================================
 * Styles
 * ================================================================ */

const styles = StyleSheet.create({
  /* Sheet chrome */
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
    paddingTop: Spacing.lg,
  },

  /* Field primitives */
  fieldLabel: {
    ...Typography.label,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
    fontWeight: '600',
  },
  required: {
    color: Colors.error,
    fontWeight: '700',
  },
  optional: {
    color: Colors.textTertiary,
    fontWeight: '400',
  },
  fieldGap: {
    height: Spacing.md,
  },
  groupGap: {
    height: Spacing.lg,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: Spacing.lg,
  },
  errorText: {
    ...Typography.caption,
    color: Colors.error,
    marginTop: Spacing.sm,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    height: 48,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  inputRowError: {
    borderColor: Colors.error,
  },
  inputText: {
    ...Typography.body,
    color: Colors.textPrimary,
    flex: 1,
    padding: 0, // remove Android default vertical padding
  },
  placeholderText: {
    color: Colors.textTertiary,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  rowItem: {
    flex: 1,
  },
  textareaWrap: {
    flexDirection: 'row',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    minHeight: 96,
  },
  textareaIcon: {
    paddingTop: 2,
  },
  textarea: {
    ...Typography.body,
    color: Colors.textPrimary,
    flex: 1,
    padding: 0,
    minHeight: 72,
  },

  /* Footer */
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    gap: Spacing.sm,
  },
  submitHint: {
    ...Typography.caption,
    color: Colors.error,
    textAlign: 'center',
  },
  submitBtn: {
    height: 52,
    borderRadius: Radius.md,
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    ...Shadows.sm,
  },
  submitText: {
    ...Typography.button,
    color: Colors.textOnPrimary,
    fontWeight: '700',
  },

  /* Trip type modal */
  modalBackdrop: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xl,
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: Radius.pill,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginBottom: Spacing.md,
  },
  modalTitle: {
    ...Typography.subtitle,
    color: Colors.textPrimary,
    fontWeight: '700',
    marginBottom: Spacing.sm,
  },
  modalOption: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.sm,
  },
  modalOptionActive: {
    backgroundColor: Colors.primaryTint,
  },
  modalOptionText: {
    ...Typography.body,
    color: Colors.textPrimary,
  },
  modalOptionTextActive: {
    color: Colors.primary,
    fontWeight: '700',
  },

  pressed: {
    opacity: 0.75,
  },
});
