/**
 * ------------------------------------------------------------------
 * PlanTripScreen  (Customer)
 * ------------------------------------------------------------------
 * "Plan a Trip" — first the customer gets to know Urban Cruise, then
 * plans the trip. No quotation, price or payment detail is shown
 * here; those come only in the quotation.
 *
 * LAYOUT (everything scrolls except the floating button):
 *   PlanTripHeader    — "Brand swoosh" band: ←, logo, 🎧 call,
 *                       "Plan a Trip", "Discover. Travel. Experience."
 *   PromoCarousel     — sliding banner of 4 cards: Pan India, vehicles,
 *                       24/7 support, trusted companies
 *   TalkToUsCard      — Call / WhatsApp / Email instead of the form
 *   HowItWorks        — 3 step cards with illustrations
 *   FleetSection      — category cards from the backend, "View all" → Fleet screen
 *   FeaturesCarousel  — "Why Urban Cruise", swiped sideways
 *   CitiesSection     — banner card + 12 cities, "View all" → cities sheet
 *   OfficesSection    — Delhi NCR + Mumbai (head office) cards with
 *                       Directions / Call / Email
 *   SocialRow         — social numbers in one card
 *   TrustedLogos      — client logos sliding sideways
 *   [Floating pill: Plan my trip] over a faint skyline
 *
 * FORM: PlanTripFormSheet (bottom sheet). On submit it replaces this
 * screen with "QuotationSuccess", so Back does not return to a
 * filled form.
 *
 * ROUTE: still registered as "RequestQuotation", so every existing
 * entry point opens this screen without changes.
 *
 * DATA:
 *   - Company content (incl. offices): useCompanyProfile →
 *     GET /config/company-profile.
 *   - Submit: in-memory store for now (submitTripRequest).
 *   - Call / WhatsApp / Email: the support contacts the app already
 *     gets from /config/app (real, not dummy).
 * ------------------------------------------------------------------
 */

import React, { useCallback, useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowRight,
  Building2,
  Church,
  Landmark,
  Plane,
  Route,
} from 'lucide-react-native';

import {
  ErrorView,
  SafeScreen,
  ScreenHeader,
  Skeleton,
} from '@shared/components';
import { Colors, Radius, Shadows, Spacing, Typography } from '@theme';
import { logEvent } from '@services/telemetry';
import type { CustomerStackParamList } from '@navigation/types';

import { FleetSection } from '@features/customer/fleet';

import { useCompanyProfile, useSupportContact } from '../planTrip/company';
import { CitiesSection, CityGrid } from '../planTrip/components/CitiesSection';
import {
  CompanyInfoSheet,
  type CompanyInfoSheetHandle,
} from '../planTrip/components/CompanyInfoSheet';
import { FeaturesCarousel } from '../planTrip/components/FeaturesCarousel';
import { HowItWorks } from '../planTrip/components/HowItWorks';
import {
  PlanTripFormSheet,
  type PlanTripFormSheetHandle,
} from '../planTrip/components/PlanTripFormSheet';
import {
  HEADER_BG,
  PlanTripHeader,
} from '../planTrip/components/PlanTripHeader';
import { OfficesSection } from '../planTrip/components/OfficesSection';
import { PromoCarousel } from '../planTrip/components/PromoCarousel';
import { SocialRow } from '../planTrip/components/SocialRow';
import { TalkToUsCard } from '../planTrip/components/TalkToUsCard';
import { TrustedLogos } from '../planTrip/components/TrustedLogos';

type Nav = NativeStackNavigationProp<
  CustomerStackParamList,
  'RequestQuotation'
>;

/** Page background — a hint of green so white cards stand out. */
const PAGE_BG = '#F5F8F5';
/** Faint skyline behind the floating button. */
const SKYLINE = '#D7EBDB';
const SIDE_PADDING = Spacing.lg;
const CTA_HEIGHT = 54;

const PlanTripScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const { profile, isError, refetch } = useCompanyProfile();
  const contact = useSupportContact();

  const formRef = useRef<PlanTripFormSheetHandle>(null);
  const citiesSheetRef = useRef<CompanyInfoSheetHandle>(null);

  const bottomPad = Math.max(insets.bottom, Spacing.md);

  const openForm = useCallback((from: 'button' | 'hero') => {
    logEvent('plan_trip.form_opened', { from });
    formRef.current?.present();
  }, []);
  const onButtonPress = useCallback(() => openForm('button'), [openForm]);

  const onViewFleet = useCallback(
    () => navigation.navigate('FleetCatalog'),
    [navigation],
  );
  const onFleetCategoryPress = useCallback(
    (categoryId: string) =>
      navigation.navigate('FleetCategory', { categoryId }),
    [navigation],
  );
  const onViewCities = useCallback(() => citiesSheetRef.current?.present(), []);

  const onBack = useCallback(() => navigation.goBack(), [navigation]);

  const onSubmitted = useCallback(
    (requestId: string) => {
      navigation.replace('QuotationSuccess', { requestId });
    },
    [navigation],
  );

  return (
    <SafeScreen edges={['top']} backgroundColor={HEADER_BG}>
      <ScrollView
        style={styles.scrollBg}
        contentContainerStyle={{
          paddingBottom: CTA_HEIGHT + Spacing.lg * 2 + bottomPad,
        }}
        showsVerticalScrollIndicator={false}
      >
        {profile ? (
          <>
            <PlanTripHeader
              header={profile.header}
              onBack={onBack}
              onCall={contact.onCall}
            />

            <View style={styles.body}>
              <View style={styles.carouselGap} />
              <PromoCarousel slides={profile.slides} />

              <View style={styles.gapSm} />
              <TalkToUsCard variant="card" {...contact} />

              <View style={styles.gap} />
              <HowItWorks steps={profile.steps} />

              <View style={styles.gap} />
              <FleetSection
                onViewAll={onViewFleet}
                onCategoryPress={onFleetCategoryPress}
              />

              <View style={styles.gap} />
              <FeaturesCarousel
                features={profile.features}
                bleed={SIDE_PADDING}
              />

              <View style={styles.gap} />
              <CitiesSection cities={profile.cities} onViewAll={onViewCities} />

              <View style={styles.gap} />
              <OfficesSection offices={profile.offices} />

              <View style={styles.gap} />
              <SocialRow social={profile.social} />

              <View style={styles.gap} />
              <TrustedLogos clients={profile.clients} />
            </View>
          </>
        ) : (
          // Nothing cached yet. Back and the contact buttons still work.
          <>
            <ScreenHeader title="Plan a Trip" onBack={onBack} />
            <View style={styles.body}>
              <TalkToUsCard variant="card" {...contact} />
              <View style={styles.gap} />
              {isError ? (
                <ErrorView onRetry={refetch} />
              ) : (
                <Skeleton height={200} />
              )}
            </View>
          </>
        )}
      </ScrollView>

      {/* ── Floating "Plan my trip" over a faint skyline ──────── */}
      <View
        style={[styles.ctaBand, { paddingBottom: bottomPad }]}
        pointerEvents="box-none"
      >
        <View
          style={styles.skyline}
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <Church size={40} color={SKYLINE} strokeWidth={1.5} />
          <Landmark size={34} color={SKYLINE} strokeWidth={1.5} />
          <Building2 size={42} color={SKYLINE} strokeWidth={1.5} />
          <Plane size={26} color={SKYLINE} strokeWidth={1.5} />
        </View>

        <Pressable
          onPress={onButtonPress}
          style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Plan my trip"
        >
          <Route size={20} color={Colors.textOnPrimary} strokeWidth={2.25} />
          <Text style={styles.ctaText}>Plan my trip</Text>
          <ArrowRight
            size={18}
            color={Colors.textOnPrimary}
            strokeWidth={2.5}
          />
        </Pressable>
      </View>

      {/* ── Sheets ─────────────────────────────────────────────── */}
      {profile ? (
        <>
          <CompanyInfoSheet
            ref={citiesSheetRef}
            title={profile.cities.title}
            subtitle={profile.cities.subtitle}
          >
            <CityGrid
              names={profile.cities.names}
              highlighted={profile.cities.highlighted}
            />
          </CompanyInfoSheet>
        </>
      ) : null}

      <PlanTripFormSheet
        ref={formRef}
        contact={contact}
        onSubmitted={onSubmitted}
      />
    </SafeScreen>
  );
};

export default PlanTripScreen;

const styles = StyleSheet.create({
  scrollBg: {
    flex: 1,
    backgroundColor: PAGE_BG,
  },
  body: {
    paddingHorizontal: SIDE_PADDING,
  },
  carouselGap: {
    height: Spacing.md,
  },
  gap: {
    height: Spacing.xl,
  },
  gapSm: {
    height: Spacing.md,
  },

  /* Floating button */
  ctaBand: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    backgroundColor: PAGE_BG,
  },
  skyline: {
    position: 'absolute',
    left: Spacing.sm,
    right: Spacing.sm,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  cta: {
    height: CTA_HEIGHT,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primaryDark,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    ...Shadows.md,
  },
  ctaText: {
    ...Typography.button,
    fontSize: 16,
    color: Colors.textOnPrimary,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
  },
});
