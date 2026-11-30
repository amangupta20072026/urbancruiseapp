/**
 * ------------------------------------------------------------------
 * EventFormSheet — event transport enquiry, in a bottom sheet
 * ------------------------------------------------------------------
 * Opened from the Events tab on Customer Home (hero button, or an
 * occasion tile which pre-selects that type).
 *
 *   ┌──────────────────────────────── ✕ ┐
 *   │ Event details                     │  ← pinned
 *   │ Tell us about your event & guests │
 *   ├───────────────────────────────────┤
 *   │ Event type   (chips)              │
 *   │ Event city · Venue (optional)     │  ← scrolls
 *   │ Start date · End date             │
 *   │ Number of guests                  │
 *   │ Pickup points and notes           │
 *   ├───────────────────────────────────┤
 *   │ [     Send Event Enquiry  →     ] │  ← footer
 *   └───────────────────────────────────┘
 *
 * AFTER SENDING: the sheet swaps to a "Request sent" view with the
 * EVT number and a Done button (no new screen). Closing it after a
 * send clears the form for next time.
 *
 * RULES: all required except Venue and Notes. End date may equal the
 * start date (one-day event) but not be before it. Start date from
 * today. Errors show only after the first Send attempt.
 *
 * DRAFT: form state lives in this component (outside the
 * BottomSheetModal, whose content unmounts on close), so closing
 * without sending keeps what was typed.
 *
 * DATA (dummy): event types from props, submit to the in-memory
 * store (submitEventRequest). Swap for the API later.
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
  Building,
  Calendar,
  CalendarCheck,
  CircleCheckBig,
  MapPin,
  MessageSquare,
  Users,
  X,
} from 'lucide-react-native';

import { Colors, Radius, Shadows, Spacing, Typography } from '@theme';
import { logEvent } from '@services/telemetry';
import { formatDate, startOfDay } from '@features/customer/quotations';

import { submitEventRequest } from '../store';
import type { CustomerEventRequest, EventTypeOption } from '../types';
import { eventIcon } from './eventIcons';

/* ================================================================
 * Types and constants
 * ================================================================ */

export type EventFormSheetHandle = {
  /** Opens the sheet; `type` pre-selects an occasion. */
  present: (type?: EventTypeOption) => void;
  dismiss: () => void;
};

type Props = {
  eventTypes: readonly EventTypeOption[];
};

type IconType = React.ComponentType<{
  size?: number;
  color?: string;
  strokeWidth?: number;
}>;

const SNAP_POINTS = ['92%'];
const CITY_MAX_LENGTH = 60;
const VENUE_MAX_LENGTH = 120;
const NOTES_MAX_LENGTH = 500;
const GUESTS_MAX_DIGITS = 4;
/** Space the scroll content leaves for the pinned footer. */
const FOOTER_SPACE = 112;

/* ================================================================
 * Component
 * ================================================================ */

export const EventFormSheet = forwardRef<EventFormSheetHandle, Props>(
  ({ eventTypes }, ref) => {
    const insets = useSafeAreaInsets();
    const sheetRef = useRef<BottomSheetModal>(null);
    const isOpenRef = useRef(false);

    /* -------- Form state (survives closing the sheet) -------- */
    const [eventType, setEventType] = useState<EventTypeOption | null>(null);
    const [city, setCity] = useState('');
    const [venue, setVenue] = useState('');
    const [startDate, setStartDate] = useState<Date | null>(null);
    const [endDate, setEndDate] = useState<Date | null>(null);
    const [guests, setGuests] = useState('');
    const [notes, setNotes] = useState('');
    const [triedSubmit, setTriedSubmit] = useState(false);
    const [sent, setSent] = useState<CustomerEventRequest | null>(null);

    const [showStartPicker, setShowStartPicker] = useState(false);
    const [showEndPicker, setShowEndPicker] = useState(false);

    const resetForm = useCallback(() => {
      setEventType(null);
      setCity('');
      setVenue('');
      setStartDate(null);
      setEndDate(null);
      setGuests('');
      setNotes('');
      setTriedSubmit(false);
      setSent(null);
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        present: (type?: EventTypeOption) => {
          if (type) setEventType(type);
          logEvent('events.form_opened', { eventType: type?.value ?? 'none' });
          sheetRef.current?.present();
        },
        dismiss: () => sheetRef.current?.dismiss(),
      }),
      [],
    );

    /* -------- Sheet open state + Android back -------- */
    const sentRef = useRef(false);
    sentRef.current = sent !== null;

    const onSheetChange = useCallback(
      (index: number) => {
        isOpenRef.current = index >= 0;
        // Closed after a successful send → start fresh next time.
        if (index < 0 && sentRef.current) resetForm();
      },
      [resetForm],
    );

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

    /* -------- Validation -------- */
    const errors = useMemo(() => {
      const guestCount = Number(guests);
      return {
        eventType: eventType === null,
        city: city.trim().length === 0,
        startDate: startDate === null,
        endDate: endDate === null,
        endBeforeStart:
          startDate !== null &&
          endDate !== null &&
          startOfDay(endDate).getTime() < startOfDay(startDate).getTime(),
        guests:
          guests.trim().length === 0 ||
          !Number.isInteger(guestCount) ||
          guestCount <= 0,
      };
    }, [eventType, city, startDate, endDate, guests]);

    const hasErrors = Object.values(errors).some(Boolean);
    const showError = (key: keyof typeof errors) => triedSubmit && errors[key];

    const onSubmit = useCallback(() => {
      setTriedSubmit(true);
      if (hasErrors || !eventType || !startDate || !endDate) return;

      const trimmedVenue = venue.trim();
      const trimmedNotes = notes.trim();
      const request = submitEventRequest({
        eventType: eventType.value,
        eventTypeLabel: eventType.label,
        city: city.trim(),
        venue: trimmedVenue.length > 0 ? trimmedVenue : null,
        startDate: startOfDay(startDate).toISOString(),
        endDate: startOfDay(endDate).toISOString(),
        guests: Number(guests),
        notes: trimmedNotes.length > 0 ? trimmedNotes : null,
      });
      logEvent('events.enquiry_sent', {
        eventType: eventType.value,
        guests: Number(guests),
      });
      setSent(request);
    }, [hasErrors, eventType, startDate, endDate, venue, notes, city, guests]);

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

    const isSent = sent !== null;
    const showSubmitHint = triedSubmit && hasErrors && !isSent;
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
              onPress={isSent ? close : onSubmit}
              style={({ pressed }) => [
                styles.submitBtn,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={isSent ? 'Done' : 'Send event enquiry'}
            >
              <Text style={styles.submitText}>
                {isSent ? 'Done' : 'Send Event Enquiry'}
              </Text>
              {isSent ? null : (
                <ArrowRight
                  size={18}
                  color={Colors.textOnPrimary}
                  strokeWidth={2.5}
                />
              )}
            </Pressable>
          </View>
        </BottomSheetFooter>
      ),
      [insets.bottom, isSent, close, onSubmit, showSubmitHint],
    );

    /* -------- Render -------- */
    return (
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
        {/* Pinned header */}
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.title} accessibilityRole="header">
              {isSent ? 'Request sent' : 'Event details'}
            </Text>
            <Text style={styles.subtitle}>
              {isSent
                ? 'Thank you for choosing Urban Cruise'
                : 'Tell us about your event and guests'}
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

        {sent ? (
          <SentView request={sent} />
        ) : (
          <BottomSheetScrollView
            contentContainerStyle={[
              styles.scroll,
              { paddingBottom: FOOTER_SPACE + insets.bottom },
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <FieldLabel text="Event Type" required />
            <View
              style={[
                styles.chips,
                showError('eventType') && styles.chipsError,
              ]}
              accessibilityRole="radiogroup"
            >
              {eventTypes.map(type => {
                const active = eventType?.value === type.value;
                const Icon = eventIcon(type.icon);
                return (
                  <Pressable
                    key={type.value}
                    onPress={() => setEventType(type)}
                    style={({ pressed }) => [
                      styles.chip,
                      active && styles.chipActive,
                      pressed && styles.pressed,
                    ]}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: active }}
                    accessibilityLabel={type.label}
                  >
                    <Icon
                      size={14}
                      color={active ? Colors.textOnPrimary : Colors.royal}
                      strokeWidth={2.25}
                    />
                    <Text
                      style={[styles.chipText, active && styles.chipTextActive]}
                    >
                      {type.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.fieldGap} />

            <FieldLabel text="Event City" required />
            <InputRow
              LeadingIcon={MapPin}
              iconColor={Colors.royal}
              placeholder="Enter event city"
              value={city}
              onChangeText={setCity}
              hasError={showError('city')}
              autoCapitalize="words"
              maxLength={CITY_MAX_LENGTH}
              accessibilityLabel="Event city"
            />

            <View style={styles.fieldGap} />

            <FieldLabel text="Venue" optional />
            <InputRow
              LeadingIcon={Building}
              placeholder="Hotel, hall or address"
              value={venue}
              onChangeText={setVenue}
              autoCapitalize="words"
              maxLength={VENUE_MAX_LENGTH}
              accessibilityLabel="Venue"
            />

            <View style={styles.fieldGap} />

            <View style={styles.row}>
              <View style={styles.rowItem}>
                <FieldLabel text="Start Date" required />
                <PressableRow
                  LeadingIcon={Calendar}
                  placeholder="Select"
                  value={startDate ? formatDate(startDate) : ''}
                  onPress={() => setShowStartPicker(true)}
                  hasError={showError('startDate')}
                  accessibilityLabel="Start date"
                />
              </View>
              <View style={styles.rowItem}>
                <FieldLabel text="End Date" required />
                <PressableRow
                  LeadingIcon={CalendarCheck}
                  placeholder="Select"
                  value={endDate ? formatDate(endDate) : ''}
                  onPress={() => setShowEndPicker(true)}
                  hasError={showError('endDate') || showError('endBeforeStart')}
                  accessibilityLabel="End date"
                />
              </View>
            </View>
            {showError('endBeforeStart') ? (
              <Text style={styles.errorText}>
                End date can't be before the start date.
              </Text>
            ) : null}

            <View style={styles.fieldGap} />

            <FieldLabel text="Number of Guests" required />
            <InputRow
              LeadingIcon={Users}
              placeholder="Approx. number of guests"
              value={guests}
              onChangeText={t => setGuests(t.replace(/[^0-9]/g, ''))}
              keyboardType="number-pad"
              maxLength={GUESTS_MAX_DIGITS}
              hasError={showError('guests')}
              accessibilityLabel="Number of guests"
            />

            <View style={styles.fieldGap} />

            <FieldLabel text="Pickup Points and Notes" optional />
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
                  'Airport, railway station, hotels…\nAnything else we should know'
                }
                placeholderTextColor={Colors.textTertiary}
                value={notes}
                onChangeText={setNotes}
                maxLength={NOTES_MAX_LENGTH}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                accessibilityLabel="Pickup points and notes"
              />
            </View>
          </BottomSheetScrollView>
        )}

        {/* Native date pickers (datetimepicker v9: onValueChange /
            onDismiss), same pattern as the Plan a Trip form. */}
        {showStartPicker ? (
          <DateTimePicker
            value={startDate ?? new Date()}
            mode="date"
            minimumDate={startOfDay(new Date())}
            onValueChange={(_event, selected) => {
              setShowStartPicker(false);
              setStartDate(selected);
            }}
            onDismiss={() => setShowStartPicker(false)}
          />
        ) : null}
        {showEndPicker ? (
          <DateTimePicker
            value={endDate ?? startDate ?? new Date()}
            mode="date"
            minimumDate={startOfDay(startDate ?? new Date())}
            onValueChange={(_event, selected) => {
              setShowEndPicker(false);
              setEndDate(selected);
            }}
            onDismiss={() => setShowEndPicker(false)}
          />
        ) : null}
      </BottomSheetModal>
    );
  },
);

EventFormSheet.displayName = 'EventFormSheet';

/* ================================================================
 * "Request sent" view
 * ================================================================ */

const SentView: React.FC<{ request: CustomerEventRequest }> = ({ request }) => (
  <View style={styles.sent} accessible accessibilityLiveRegion="polite">
    <View style={styles.sentIcon}>
      <CircleCheckBig size={40} color={Colors.royal} strokeWidth={2} />
    </View>
    <Text style={styles.sentTitle}>We've got your event request</Text>
    <Text style={styles.sentText}>
      Our event team will call you soon to plan the vehicles and share a
      quotation.
    </Text>
    <View style={styles.sentIdBox}>
      <Text style={styles.sentIdLabel}>Enquiry ID</Text>
      <Text style={styles.sentId}>{request.requestNumber}</Text>
    </View>
    <Text style={styles.sentSummary}>
      {request.eventTypeLabel} · {request.city} · {request.guests} guests
    </Text>
  </View>
);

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
  accessibilityLabel: string;
};

const PressableRow: React.FC<PressableRowProps> = ({
  LeadingIcon,
  placeholder,
  value,
  onPress,
  hasError,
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
  </Pressable>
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

  /* Event type chips */
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    borderRadius: Radius.md,
  },
  chipsError: {
    borderWidth: 1,
    borderColor: Colors.error,
    padding: Spacing.xs,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
  },
  chipActive: {
    backgroundColor: Colors.royal,
    borderColor: Colors.royal,
  },
  chipText: {
    ...Typography.bodySmall,
    color: Colors.textPrimary,
  },
  chipTextActive: {
    color: Colors.textOnPrimary,
    fontWeight: '700',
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
    padding: 0,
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

  /* Sent view */
  sent: {
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xxl,
    gap: Spacing.sm,
  },
  sentIcon: {
    width: 80,
    height: 80,
    borderRadius: Radius.circle,
    backgroundColor: Colors.royalTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  sentTitle: {
    ...Typography.subtitle,
    color: Colors.textPrimary,
    fontWeight: '800',
    textAlign: 'center',
  },
  sentText: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  sentIdBox: {
    alignItems: 'center',
    backgroundColor: Colors.royalTint,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    marginTop: Spacing.md,
  },
  sentIdLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  sentId: {
    ...Typography.subtitle,
    color: Colors.royal,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  sentSummary: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
    textAlign: 'center',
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
    backgroundColor: Colors.royal,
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

  pressed: {
    opacity: 0.8,
  },
});
