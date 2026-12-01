/**
 * ------------------------------------------------------------------
 * YatraFormSheet — "Plan my yatra" enquiry, in a bottom sheet
 * ------------------------------------------------------------------
 * Opened from PilgrimagePlanner on the Spiritual Tours tab (Home).
 *
 *   ┌──────────────────────────────── ✕ ┐
 *   │ Plan your yatra                   │  ← pinned
 *   │ Our travel advisor will call you… │
 *   ├───────────────────────────────────┤
 *   │ Rather talk to us? 📞 Call 💬 WA  │
 *   │ Which yatra?  (tour chips +       │
 *   │               "Help me choose")   │  ← scrolls
 *   │ Starting city                     │
 *   │ Travel date · Travellers          │
 *   │ Notes (optional)                  │
 *   ├───────────────────────────────────┤
 *   │ [     Send Yatra Enquiry  →     ] │  ← footer
 *   └───────────────────────────────────┘
 *
 * TOURS: the chips come from the real tour catalog (the same cached
 * /config/spiritual-tours query the list uses), plus "Help me
 * choose". While the catalog loads, only "Help me choose" shows.
 *
 * AFTER SENDING: the sheet swaps to a "Request sent" view with the
 * YTR number and a Done button. Closing after a send clears the
 * form; closing without sending keeps the draft.
 *
 * RULES: all required except Notes. Travel date from today. Errors
 * show only after the first Send attempt. Only a start date is asked
 * because each tour has a fixed length.
 *
 * DATA (dummy): submit goes to the in-memory store
 * (submitYatraRequest). Swap for the API later.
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
  Calendar,
  CircleCheckBig,
  CircleHelp,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
  Users,
  X,
} from 'lucide-react-native';

import { Colors, Radius, Shadows, Spacing, Typography } from '@theme';
import { logEvent } from '@services/telemetry';
import {
  formatDate,
  startOfDay,
  type SupportContactActions,
} from '@features/customer/quotations';

import { useSpiritualTours } from '../hooks/useSpiritualTours';
import { submitYatraRequest } from '../yatra/store';
import type { CustomerYatraRequest } from '../yatra/types';

/* ================================================================
 * Types and constants
 * ================================================================ */

export type YatraFormSheetHandle = {
  present: () => void;
  dismiss: () => void;
};

type Props = {
  contact: Pick<SupportContactActions, 'onCall' | 'onWhatsApp'>;
};

type IconType = React.ComponentType<{
  size?: number;
  color?: string;
  strokeWidth?: number;
}>;

/** One choice in "Which yatra?". */
type YatraChoice = { id: string | null; label: string };

const HELP_ME_CHOOSE: YatraChoice = { id: null, label: 'Help me choose' };

const SNAP_POINTS = ['92%'];
const CITY_MAX_LENGTH = 60;
const NOTES_MAX_LENGTH = 500;
const TRAVELLERS_MAX_DIGITS = 3;
/** Space the scroll content leaves for the pinned footer. */
const FOOTER_SPACE = 112;
/** Soft saffron behind the "Rather talk to us?" row. */
const SAFFRON_WASH = '#FFF7ED';

/* ================================================================
 * Component
 * ================================================================ */

export const YatraFormSheet = forwardRef<YatraFormSheetHandle, Props>(
  ({ contact }, ref) => {
    const insets = useSafeAreaInsets();
    const sheetRef = useRef<BottomSheetModal>(null);
    const isOpenRef = useRef(false);

    /* -------- Tour choices from the catalog -------- */
    const toursQuery = useSpiritualTours();
    const choices = useMemo<YatraChoice[]>(() => {
      const tours = toursQuery.data ?? [];
      return [
        ...tours.map(tour => ({ id: tour.id, label: tour.title })),
        HELP_ME_CHOOSE,
      ];
    }, [toursQuery.data]);

    /* -------- Form state (survives closing the sheet) -------- */
    const [choice, setChoice] = useState<YatraChoice | null>(null);
    const [startCity, setStartCity] = useState('');
    const [travelDate, setTravelDate] = useState<Date | null>(null);
    const [travellers, setTravellers] = useState('');
    const [notes, setNotes] = useState('');
    const [triedSubmit, setTriedSubmit] = useState(false);
    const [sent, setSent] = useState<CustomerYatraRequest | null>(null);
    const [showDatePicker, setShowDatePicker] = useState(false);

    const resetForm = useCallback(() => {
      setChoice(null);
      setStartCity('');
      setTravelDate(null);
      setTravellers('');
      setNotes('');
      setTriedSubmit(false);
      setSent(null);
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        present: () => {
          logEvent('spiritual_tours.yatra_form_opened');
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
      const count = Number(travellers);
      return {
        choice: choice === null,
        startCity: startCity.trim().length === 0,
        travelDate: travelDate === null,
        travellers:
          travellers.trim().length === 0 ||
          !Number.isInteger(count) ||
          count <= 0,
      };
    }, [choice, startCity, travelDate, travellers]);

    const hasErrors = Object.values(errors).some(Boolean);
    const showError = (key: keyof typeof errors) => triedSubmit && errors[key];

    const onSubmit = useCallback(() => {
      setTriedSubmit(true);
      if (hasErrors || !choice || !travelDate) return;

      const trimmedNotes = notes.trim();
      const request = submitYatraRequest({
        tourId: choice.id,
        tourTitle: choice.label,
        startCity: startCity.trim(),
        travelDate: startOfDay(travelDate).toISOString(),
        travellers: Number(travellers),
        notes: trimmedNotes.length > 0 ? trimmedNotes : null,
      });
      logEvent('spiritual_tours.yatra_enquiry_sent', {
        tourId: choice.id ?? 'help_me_choose',
        travellers: Number(travellers),
      });
      setSent(request);
    }, [hasErrors, choice, travelDate, notes, startCity, travellers]);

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
              accessibilityLabel={isSent ? 'Done' : 'Send yatra enquiry'}
            >
              <Text style={styles.submitText}>
                {isSent ? 'Done' : 'Send Yatra Enquiry'}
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

    const hasContact = !!contact.onCall || !!contact.onWhatsApp;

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
              {isSent ? 'Request sent' : 'Plan your yatra'}
            </Text>
            <Text style={styles.subtitle}>
              {isSent
                ? 'Thank you for choosing Urban Cruise'
                : 'Our travel advisor will call you with the plan'}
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
            {hasContact ? (
              <View style={styles.talkRow}>
                <Text style={styles.talkText}>Rather talk to us?</Text>
                {contact.onCall ? (
                  <Pressable
                    onPress={contact.onCall}
                    style={({ pressed }) => [
                      styles.talkLink,
                      pressed && styles.pressed,
                    ]}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Call"
                  >
                    <Phone
                      size={15}
                      color={Colors.primaryDark}
                      strokeWidth={2.25}
                    />
                    <Text
                      style={[
                        styles.talkLinkText,
                        { color: Colors.primaryDark },
                      ]}
                    >
                      Call
                    </Text>
                  </Pressable>
                ) : null}
                {contact.onWhatsApp ? (
                  <Pressable
                    onPress={contact.onWhatsApp}
                    style={({ pressed }) => [
                      styles.talkLink,
                      pressed && styles.pressed,
                    ]}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="WhatsApp"
                  >
                    <MessageCircle
                      size={15}
                      color={Colors.confirmed}
                      strokeWidth={2.25}
                    />
                    <Text
                      style={[styles.talkLinkText, { color: Colors.confirmed }]}
                    >
                      WhatsApp
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            ) : null}

            <FieldLabel text="Which yatra?" required />
            <View
              style={[styles.chips, showError('choice') && styles.chipsError]}
              accessibilityRole="radiogroup"
            >
              {choices.map(item => {
                const active =
                  choice !== null &&
                  choice.id === item.id &&
                  choice.label === item.label;
                const isHelp = item.id === null;
                return (
                  <Pressable
                    key={item.id ?? 'help'}
                    onPress={() => setChoice(item)}
                    style={({ pressed }) => [
                      styles.chip,
                      active && styles.chipActive,
                      pressed && styles.pressed,
                    ]}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: active }}
                    accessibilityLabel={item.label}
                  >
                    {isHelp ? (
                      <CircleHelp
                        size={14}
                        color={active ? Colors.textOnPrimary : Colors.ongoing}
                        strokeWidth={2.25}
                      />
                    ) : null}
                    <Text
                      style={[styles.chipText, active && styles.chipTextActive]}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.fieldGap} />

            <FieldLabel text="Starting City" required />
            <InputRow
              LeadingIcon={MapPin}
              iconColor={Colors.ongoing}
              placeholder="Where will you start from?"
              value={startCity}
              onChangeText={setStartCity}
              hasError={showError('startCity')}
              autoCapitalize="words"
              maxLength={CITY_MAX_LENGTH}
              accessibilityLabel="Starting city"
            />

            <View style={styles.fieldGap} />

            <View style={styles.row}>
              <View style={styles.rowItem}>
                <FieldLabel text="Travel Date" required />
                <PressableRow
                  LeadingIcon={Calendar}
                  placeholder="Select"
                  value={travelDate ? formatDate(travelDate) : ''}
                  onPress={() => setShowDatePicker(true)}
                  hasError={showError('travelDate')}
                  accessibilityLabel="Travel date"
                />
              </View>
              <View style={styles.rowItem}>
                <FieldLabel text="Travellers" required />
                <InputRow
                  LeadingIcon={Users}
                  placeholder="Number"
                  value={travellers}
                  onChangeText={t => setTravellers(t.replace(/[^0-9]/g, ''))}
                  keyboardType="number-pad"
                  maxLength={TRAVELLERS_MAX_DIGITS}
                  hasError={showError('travellers')}
                  accessibilityLabel="Number of travellers"
                />
              </View>
            </View>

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
                  'Elderly travellers, pickup, hotel preference…\nAnything we should know'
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
        )}

        {/* Native date picker (datetimepicker v9: onValueChange /
            onDismiss), same pattern as the Plan a Trip form. */}
        {showDatePicker ? (
          <DateTimePicker
            value={travelDate ?? new Date()}
            mode="date"
            minimumDate={startOfDay(new Date())}
            onValueChange={(_event, selected) => {
              setShowDatePicker(false);
              setTravelDate(selected);
            }}
            onDismiss={() => setShowDatePicker(false)}
          />
        ) : null}
      </BottomSheetModal>
    );
  },
);

YatraFormSheet.displayName = 'YatraFormSheet';

/* ================================================================
 * "Request sent" view
 * ================================================================ */

const SentView: React.FC<{ request: CustomerYatraRequest }> = ({ request }) => (
  <View style={styles.sent} accessible accessibilityLiveRegion="polite">
    <View style={styles.sentIcon}>
      <CircleCheckBig size={40} color={Colors.ongoing} strokeWidth={2} />
    </View>
    <Text style={styles.sentTitle}>We've got your yatra request</Text>
    <Text style={styles.sentText}>
      Our travel advisor will call you soon to plan your yatra and share a
      quotation.
    </Text>
    <View style={styles.sentIdBox}>
      <Text style={styles.sentIdLabel}>Enquiry ID</Text>
      <Text style={styles.sentId}>{request.requestNumber}</Text>
    </View>
    <Text style={styles.sentSummary}>
      {request.tourTitle} · from {request.startCity} · {request.travellers}{' '}
      {request.travellers === 1 ? 'traveller' : 'travellers'}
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

  /* Talk row */
  talkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.md,
    backgroundColor: SAFFRON_WASH,
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.lg,
  },
  talkText: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
  talkLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  talkLinkText: {
    ...Typography.bodySmall,
    fontWeight: '700',
  },

  /* Yatra chips */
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
    backgroundColor: Colors.ongoing,
    borderColor: Colors.ongoing,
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
    backgroundColor: Colors.accentTint,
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
    backgroundColor: Colors.accentTint,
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
    color: Colors.ongoing,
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
    backgroundColor: Colors.ongoing,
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
