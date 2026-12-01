/**
 * ------------------------------------------------------------------
 * CustomerHomeScreen
 * ------------------------------------------------------------------
 * The Customer Home tab. Composition:
 *
 *   [AppHeader: brand + bell + avatar — shared by every role]
 *   [Greeting]                      ← scrolls away
 *   [Service switcher]              ← pins under the header (see
 *                                     "Pinned tabs" in the component)
 *   [Content of the active tab ↓]
 *
 * ── Service tabs ─────────────────────────────────────────────────
 * The switcher is a real tab bar. Tapping a tile highlights it and
 * swaps the content below, inside Home — no screen is pushed.
 *   Vehicle Rental  → the layout below (hero card, trips, fleet)
 *   Spiritual Tours → PilgrimagePlanner ("Plan my yatra" card with
 *                     Call / WhatsApp; its form is YatraFormSheet,
 *                     owned by this screen) above SpiritualToursList.
 *                     The "Talk to a Travel Advisor" button lives on
 *                     each tour's detail screen.
 *   Events          → EventsPlanner (plan event transport); its
 *                     form is EventFormSheet, owned by this screen
 * On a tab change, if the user had scrolled past the greeting, the
 * new content starts at the top, right under the pinned tabs.
 * Pull-to-refresh reloads the active tab (none for Events).
 *
 * ── Vehicle Rental tab ───────────────────────────────────────────
 *   [HERO CARD  — exactly one, chosen by the priority ladder below]
 *   ─────────────────────────────────────────────
 *   [Upcoming Trip — always renders; iconified empty state]
 *   ─────────────────────────────────────────────
 *   [Explore our fleet — real brochure catalog; hidden if it can't load]
 *   ─────────────────────────────────────────────
 *   [Made-in-India footer]
 *
 * Recent Activity used to sit where the fleet is now. It was removed
 * because it repeated the Notification Centre (bell) — same events,
 * same grouping, same tap targets.
 *
 * ── Hero card priority ladder ────────────────────────────────────
 *   1. quotation.status === 'ready'       → QuotationReadyCard
 *   2. quotation.status === 'in_progress' → QuotationPreparingCard
 *   3. otherwise                          → RequestQuotationCard
 *                                           ("Plan your next journey")
 *
 * The ladder is strict — only ONE hero card renders. This matches
 * how the product wants the home screen to guide the user's next
 * action: at any moment there is exactly one "most important thing"
 * we're asking them to look at.
 *
 * "Upcoming Trip" is deliberately NOT part of the ladder — it's an
 * always-visible section of its own, independent of whichever hero card is showing. A
 * ready quotation and a confirmed trip aren't mutually exclusive in
 * the product, so hiding one behind the other was a bug, not a
 * feature — see git history on this file for the prior 4-rung ladder.
 *
 * ── Non-hero state handling (Vehicle Rental tab) ─────────────────
 *   - Loading (first mount, no cached data) → screen-level spinner
 *   - Error                                 → ErrorView with retry
 *   - Upcoming Trip empty                   → iconified empty state
 *   - Fleet loading / failed / empty        → skeleton / hidden
 *     (FleetCarousel handles its own states; it never blocks Home)
 *
 * ── Navigation intents ───────────────────────────────────────────
 *   - Bell / Avatar → handled inside the shared AppHeader
 *     (NotificationCentre / Profile)
 *   - Card CTAs / View All → TODO(nav) — placeholders emit
 *     home.cta_tapped so we still capture intent while the
 *     destinations are being built.
 * ------------------------------------------------------------------ */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  type LayoutChangeEvent,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CalendarClock } from 'lucide-react-native';

import { AppHeader, SafeScreen, ErrorView } from '@shared/components';
import { Colors, Radius, Spacing, Typography } from '@theme';
import type { BrochureEntry } from '@features/customer/brochures';
import {
  PilgrimagePlanner,
  SpiritualToursList,
  useSpiritualTours,
  YatraFormSheet,
  type YatraFormSheetHandle,
} from '@features/customer/spiritualTours';

import {
  EventFormSheet,
  EventsPlanner,
  MOCK_EVENT_TYPES,
  type EventFormSheetHandle,
  type EventTypeOption,
} from '@features/customer/events';
import { useSupportContact } from '@features/customer/quotations';
import type { CustomerStackParamList } from '@navigation/types';

import { selectFirstName } from '@store/selectors/userSelectors';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { welcomeDismissed } from '@store/slices/appSlice';

import { useHomeData } from '../hooks/useHomeData';
import { useServiceMode } from '../hooks/useServiceMode';
import type { ServiceMode } from '../types';
import { GreetingBlock } from '../components/GreetingBlock';
import { ServiceSwitcher } from '../components/ServiceSwitcher';
import { QuotationReadyCard } from '../components/QuotationReadyCard';
import { QuotationPreparingCard } from '../components/QuotationPreparingCard';
import { RequestQuotationCard } from '../components/RequestQuotationCard';
import { UpcomingTripCard } from '../components/UpcomingTripCard';
import { SectionHeader } from '../components/SectionHeader';
import { FleetCarousel } from '../components/FleetCarousel';
import { MadeInIndiaFooter } from '../components/MadeInIndiaFooter';
import { WelcomeOverlay } from '../components/WelcomeOverlay';
import { logEvent } from '@services/telemetry/logEvent';

type CustomerNavigation = NativeStackNavigationProp<CustomerStackParamList>;

const CustomerHomeScreen: React.FC = () => {
  const navigation = useNavigation<CustomerNavigation>();

  const firstName = useSelector(selectFirstName);
  // First-time welcome: set only for a just-created account (see
  // useCustomerOnboard), session-only, cleared when closed.
  const dispatch = useAppDispatch();
  const pendingWelcome = useAppSelector(s => s.app.pendingWelcome);
  const onWelcomeDismiss = useCallback(() => {
    dispatch(welcomeDismissed());
  }, [dispatch]);

  const { mode, change: changeServiceMode } = useServiceMode();

  /* All three tiles are tabs: the hook stores the choice (and logs
   * home.service_mode_changed only when it actually changes).
   * 'home.spiritual_tours_opened' is still sent when Spiritual Tours
   * becomes active, so the tours funnel keeps its entry event. */
  const onServiceModeChange = useCallback(
    (next: ServiceMode) => {
      if (next === 'spiritual_tour' && mode !== 'spiritual_tour') {
        logEvent('home.spiritual_tours_opened');
      }
      changeServiceMode(next);
    },
    [changeServiceMode, mode],
  );

  /* -------- Pinned tabs + "start at the top" on tab change --------
   * WHY NOT ScrollView sticky headers
   *   With the New Architecture on Android, buttons inside a
   *   ScrollView sticky header stop receiving taps once the header is
   *   pinned (hit-testing uses the header's original position, not
   *   where it is drawn). So the switcher is rendered twice:
   *     1. In the scroll content, under the greeting (scrolls away).
   *     2. A pinned copy laid OVER the ScrollView, at its top. It is
   *        invisible and ignores touches until the user scrolls past
   *        the point where copy 1 reaches the top, then it shows and
   *        takes taps. It is not inside the ScrollView, so taps work.
   *   Visibility is switched on the UI thread (no flicker); touch
   *   handling follows a moment later through React state.
   *
   * On a tab change, if the user is past the greeting, jump so the
   * new content starts right under the pinned tabs.
   *
   * SHORT TABS (e.g. Events)
   *   That jump only works if the page is tall enough to stay
   *   scrolled down to the tabs. So the tab content gets a minimum
   *   height of "viewport minus tabs": even a short tab can sit
   *   right under the pinned tabs instead of snapping back to the
   *   greeting. */
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const scrollY = useSharedValue(0);
  const tabsY = useSharedValue(0);
  const tabsPinnedSV = useSharedValue(false);
  const [tabsPinned, setTabsPinned] = useState(false);
  const isFirstModeRef = useRef(true);
  const [viewportHeight, setViewportHeight] = useState(0);
  const [tabsHeight, setTabsHeight] = useState(0);

  const onScroll = useAnimatedScrollHandler({
    onScroll: event => {
      const y = event.contentOffset.y;
      scrollY.set(y);
      // tabsY is 0 until the first layout; never pin before that.
      const pinned = tabsY.get() > 0 && y >= tabsY.get();
      if (pinned !== tabsPinnedSV.get()) {
        tabsPinnedSV.set(pinned);
        scheduleOnRN(setTabsPinned, pinned);
      }
    },
  });

  const onTabsLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const { y, height } = event.nativeEvent.layout;
      tabsY.set(y);
      setTabsHeight(prev => (prev === height ? prev : height));
    },
    [tabsY],
  );

  const onViewportLayout = useCallback((event: LayoutChangeEvent) => {
    const { height } = event.nativeEvent.layout;
    setViewportHeight(prev => (prev === height ? prev : height));
  }, []);

  const tabContentMinHeight = Math.max(0, viewportHeight - tabsHeight);

  const pinnedTabsStyle = useAnimatedStyle(() => ({
    opacity: tabsPinnedSV.get() ? 1 : 0,
  }));

  useEffect(() => {
    if (isFirstModeRef.current) {
      isFirstModeRef.current = false;
      return;
    }
    const top = tabsY.get();
    if (scrollY.get() > top) {
      scrollRef.current?.scrollTo({ y: top, animated: false });
    }
  }, [mode, scrollRef, scrollY, tabsY]);

  /* -------- Events tab --------
   * Event transport enquiry (dummy data). The form sheet lives here
   * so it can open over Home; the tab content only asks to open it. */
  const eventFormRef = useRef<EventFormSheetHandle>(null);
  const openEventForm = useCallback((type?: EventTypeOption) => {
    eventFormRef.current?.present(type);
  }, []);
  const eventContact = useSupportContact({
    analyticsEvent: 'events.contact',
    whatsappMessage:
      "Hi Urban Cruise, I'd like to plan transport for an event.",
    emailSubject: 'Event transport enquiry',
    emailBody:
      "Hi Urban Cruise,\n\nI'd like to plan transport for an event.\n\nThanks.",
  });

  /* -------- Spiritual Tours tab --------
   * "Plan my yatra" enquiry (dummy data). The form sheet lives here so
   * it can open over Home; the tab content only asks to open it. */
  const yatraFormRef = useRef<YatraFormSheetHandle>(null);
  const openYatraForm = useCallback(() => {
    yatraFormRef.current?.present();
  }, []);
  const yatraContact = useSupportContact({
    analyticsEvent: 'spiritual_tours.contact',
    whatsappMessage: "Hi Urban Cruise, I'd like to plan a spiritual tour.",
    emailSubject: 'Spiritual tour enquiry',
    emailBody:
      "Hi Urban Cruise,\n\nI'd like to plan a spiritual tour.\n\nThanks.",
  });

  const tours = useSpiritualTours();

  // Own flag for the pull spinner: the query's isRefetching is also
  // true for silent background refreshes, which must not spin.
  const [toursPulling, setToursPulling] = useState(false);
  const onToursRefresh = useCallback(() => {
    setToursPulling(true);
    tours.refetch().finally(() => setToursPulling(false));
  }, [tours]);

  const { quotation, upcomingTrip, isLoading, isRefreshing, error, refresh } =
    useHomeData();

  /* -------- Placeholder handlers for CTAs whose destinations
   * haven't been built yet. Grep for TODO(nav) to find them all.
   * Each fires home.cta_tapped so we can still see intent + prioritise
   * which unbuilt screen is most needed. -------- */

  const onReviewQuotation = useCallback(() => {
    logEvent('home.cta_tapped', {
      cta: 'review_quotation',
      quotation_id: quotation?.id ?? '',
    });
    // TODO(nav): navigate to Quotation review once the screen is built
  }, [quotation?.id]);

  const onRequestQuotation = useCallback(() => {
    logEvent('home.cta_tapped', { cta: 'request_quotation' });
    navigation.navigate('RequestQuotation');
  }, [navigation]);

  const onViewTrip = useCallback(() => {
    logEvent('home.cta_tapped', {
      cta: 'view_trip',
      trip_id: upcomingTrip?.id ?? '',
    });
    // TODO(nav): navigate to Trip detail
  }, [upcomingTrip?.id]);

  /* Explore our fleet — browse-only: no quotation, so no `select`. */
  const onOpenVehicle = useCallback(
    (entry: BrochureEntry) => {
      logEvent('home.cta_tapped', {
        cta: 'fleet_vehicle',
        group_key: entry.groupKey,
        tier: entry.tier,
      });
      navigation.navigate('VehicleVideo', {
        groupKey: entry.groupKey,
        tier: entry.tier,
      });
    },
    [navigation],
  );

  const onViewAllFleet = useCallback(() => {
    logEvent('home.cta_tapped', { cta: 'fleet_view_all' });
    navigation.navigate('VehicleBrochures');
  }, [navigation]);

  const onViewAllTrips = useCallback(() => {
    logEvent('home.cta_tapped', { cta: 'view_all_trips' });
    // TODO(nav): navigate to Trips list
  }, []);

  /* -------- Hero card selection (strict priority ladder) --------
   *
   *   1. Ready quotation      → review it
   *   2. In-progress quotation → status card ("being prepared")
   *   3. Upcoming trip         → surface it as the hero
   *   4. Nothing pending       → invite to plan a new journey
   *
   * The ladder is expressed as an inline ternary chain so React only
   * mounts the chosen card. useMemo would be pointless — the check
   * is cheaper than the memo bookkeeping.
   * ------------------------------------------------------------- */

  const renderHero = () => {
    if (quotation && quotation.status === 'ready') {
      return (
        <QuotationReadyCard
          quotation={quotation}
          onReviewPress={onReviewQuotation}
        />
      );
    }
    if (quotation && quotation.status === 'in_progress') {
      return <QuotationPreparingCard />;
    }
    return <RequestQuotationCard onRequestPress={onRequestQuotation} />;
  };

  const renderVehicleRental = () => {
    if (error) {
      return (
        <View style={styles.errorWrap}>
          <ErrorView onRetry={refresh} />
        </View>
      );
    }
    if (isLoading) {
      return (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="small" color={Colors.primary} />
        </View>
      );
    }
    return (
      <>
        {renderHero()}

        {/* Upcoming Trip — always renders; iconified empty state. */}
        <SectionHeader
          title="Upcoming Trip"
          onActionPress={upcomingTrip ? onViewAllTrips : undefined}
        />
        {upcomingTrip ? (
          <UpcomingTripCard trip={upcomingTrip} onViewPress={onViewTrip} />
        ) : (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <CalendarClock
                size={28}
                color={Colors.textTertiary}
                strokeWidth={1.75}
              />
            </View>
            <Text style={styles.emptyTitle}>No upcoming trips yet</Text>
            <Text style={styles.emptySubtitle}>
              Your next confirmed trip will show up here.
            </Text>
          </View>
        )}

        {/* Explore our fleet — real brochure catalog. */}
        <SectionHeader
          title="Explore our fleet"
          subtitle="Watch the vehicles before you book"
          onActionPress={onViewAllFleet}
        />
        <FleetCarousel onOpenVehicle={onOpenVehicle} />

        <MadeInIndiaFooter />
      </>
    );
  };

  const renderTabContent = () => {
    switch (mode) {
      case 'spiritual_tour':
        return (
          <View style={styles.toursWrap}>
            <PilgrimagePlanner onPlan={openYatraForm} contact={yatraContact} />
            <SpiritualToursList />
          </View>
        );
      case 'events':
        return (
          <EventsPlanner
            eventTypes={MOCK_EVENT_TYPES}
            onPlan={openEventForm}
            contact={eventContact}
          />
        );
      default:
        return renderVehicleRental();
    }
  };

  /* -------- Render -------- */

  const isToursTab = mode === 'spiritual_tour';

  return (
    <SafeScreen edges={['top']} backgroundColor={Colors.background}>
      <AppHeader />

      <View style={styles.body}>
        <Animated.ScrollView
          ref={scrollRef}
          style={styles.scrollBg}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
          onScroll={onScroll}
          onLayout={onViewportLayout}
          scrollEventThrottle={16}
          refreshControl={
            <RefreshControl
              enabled={mode !== 'events'}
              refreshing={
                isToursTab ? toursPulling : isRefreshing && !isLoading
              }
              onRefresh={isToursTab ? onToursRefresh : refresh}
              tintColor={Colors.primary}
            />
          }
        >
          <GreetingBlock firstName={firstName} />

          {/* Switcher in the content — scrolls away under the header. */}
          <View style={styles.tabsBlock} onLayout={onTabsLayout}>
            <ServiceSwitcher value={mode} onChange={onServiceModeChange} />
          </View>

          {/* Min height: see "SHORT TABS" in the pinned-tabs notes. */}
          <View style={{ minHeight: tabContentMinHeight }}>
            {renderTabContent()}
          </View>
        </Animated.ScrollView>

        {/* Pinned copy — shown and tappable only once the one above
            has scrolled up to the top (see "Pinned tabs"). */}
        <Animated.View
          style={[styles.tabsBlock, styles.pinnedTabs, pinnedTabsStyle]}
          pointerEvents={tabsPinned ? 'auto' : 'none'}
          accessibilityElementsHidden={!tabsPinned}
          importantForAccessibility={
            tabsPinned ? 'auto' : 'no-hide-descendants'
          }
        >
          <ServiceSwitcher value={mode} onChange={onServiceModeChange} />
        </Animated.View>
      </View>

      <EventFormSheet ref={eventFormRef} eventTypes={MOCK_EVENT_TYPES} />
      <YatraFormSheet ref={yatraFormRef} contact={yatraContact} />

      <WelcomeOverlay
        visible={pendingWelcome}
        firstName={firstName}
        onDismiss={onWelcomeDismiss}
      />
    </SafeScreen>
  );
};

export default CustomerHomeScreen;

/* ------------------------------------------------------------------ */
/* Styles                                                             */
/* ------------------------------------------------------------------ */

const styles = StyleSheet.create({
  scrollBg: {
    backgroundColor: Colors.backgroundSecondary,
  },
  scroll: {
    // Room under the footer so the floating tab bar never covers it.
    paddingBottom: Spacing.xxxxl * 2,
  },
  body: {
    flex: 1,
  },
  tabsBlock: {
    // Opaque, so the pinned copy hides the content scrolling under it.
    backgroundColor: Colors.backgroundSecondary,
  },
  pinnedTabs: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  toursWrap: {
    paddingHorizontal: Spacing.lg,
  },
  loadingWrap: {
    paddingVertical: Spacing.xxl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorWrap: {
    paddingVertical: Spacing.xxl,
  },
  emptyCard: {
    marginHorizontal: Spacing.xl,
    paddingVertical: Spacing.xxl,
    paddingHorizontal: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    alignItems: 'center',
    gap: 8,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: Radius.circle,
    backgroundColor: Colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    ...Typography.subtitle,
    color: Colors.textPrimary,
    fontWeight: '700',
  },
  emptySubtitle: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});
