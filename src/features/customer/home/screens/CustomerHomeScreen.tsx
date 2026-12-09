/**
 * ------------------------------------------------------------------
 * CustomerHomeScreen
 * ------------------------------------------------------------------
 */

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
import {
  useSupportContact,
  useOpenQuotationDetail,
} from '@features/customer/quotations';
import type { CustomerStackParamList } from '@navigation/types';

import { selectFirstName } from '@store/selectors/userSelectors';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { welcomeDismissed } from '@store/slices/appSlice';
import { asQuotationId } from '@app-types/ids';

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
  const dispatch = useAppDispatch();
  const pendingWelcome = useAppSelector(s => s.app.pendingWelcome);
  const onWelcomeDismiss = useCallback(() => {
    dispatch(welcomeDismissed());
  }, [dispatch]);

  const { mode, change: changeServiceMode } = useServiceMode();

  const onServiceModeChange = useCallback(
    (next: ServiceMode) => {
      if (next === 'spiritual_tour' && mode !== 'spiritual_tour') {
        logEvent('home.spiritual_tours_opened');
      }
      changeServiceMode(next);
    },
    [changeServiceMode, mode],
  );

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

  const [toursPulling, setToursPulling] = useState(false);
  const onToursRefresh = useCallback(() => {
    setToursPulling(true);
    tours.refetch().finally(() => setToursPulling(false));
  }, [tours]);

  const { quotation, upcomingTrip, isLoading, isRefreshing, error, refresh } =
    useHomeData();

  /* -------- Navigation Handlers -------- */

  const openQuotationDetail = useOpenQuotationDetail();

  const onReviewQuotation = useCallback(() => {
    logEvent('home.cta_tapped', {
      cta: 'review_quotation',
      quotation_id: quotation?.id ?? '',
    });
    if (!quotation) return;

    // Open the exact quotation detail screen (handles highlights story automatically)
    openQuotationDetail(
      { quotationId: asQuotationId(quotation.id) },
      quotation.approvalStatus,
    );
  }, [quotation, openQuotationDetail]);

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

          <View style={styles.tabsBlock} onLayout={onTabsLayout}>
            <ServiceSwitcher value={mode} onChange={onServiceModeChange} />
          </View>

          <View style={{ minHeight: tabContentMinHeight }}>
            {renderTabContent()}
          </View>
        </Animated.ScrollView>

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
    paddingBottom: Spacing.xxxxl * 2,
  },
  body: {
    flex: 1,
  },
  tabsBlock: {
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
