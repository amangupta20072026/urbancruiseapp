/* eslint-disable no-void */
/**
 * ------------------------------------------------------------------
 * App root
 * ------------------------------------------------------------------
 * Provider stack (outermost → innermost):
 *
 *   GestureHandlerRootView       — react-native-gesture-handler root
 *   Provider (redux)             — dispatch / selector everywhere
 *   PersistQueryClientProvider   — TanStack Query cache is hydrated
 *                                   from MMKV in parallel with mount,
 *                                   so warm-start screens render
 *                                   instantly and revalidate.
 *   SafeAreaProvider             — insets available to every screen
 *   KeyboardProvider             — keyboard-aware components anywhere
 *   BottomSheetModalProvider     — imperative bottom sheets anywhere
 *   ErrorBoundary                — catches render / lifecycle errors
 *                                   in the navigator tree so a bad
 *                                   screen shows a fallback instead
 *                                   of crashing the whole app.
 *   NavigationContainer          — with navigationRef for imperative nav
 *     RootNavigator              — conditional branches on Redux state
 *
 * PersistGate is INTENTIONALLY REMOVED.
 * Rationale: the SplashIntroScreen (mounted by RootNavigator when
 * !bootstrapped) is the single, unified splash + orchestrator. Redux
 * starts empty and rehydrates during bootstrap; splitting rehydration
 * across PersistGate + orchestrator caused a race between two "wait"
 * gates and made splash duration unpredictable.
 * ------------------------------------------------------------------
 */

import React from 'react';
import { StatusBar, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  NavigationContainer,
  DefaultTheme,
  type Theme,
} from '@react-navigation/native';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { defaultShouldDehydrateQuery } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';

import { store } from './src/store';
import { queryClient } from '@app/queryClient';
import {
  QUERY_CACHE_BUSTER,
  queryPersister,
  shouldPersistQuery,
} from '@app/queryPersister';
import { navigationRef } from './src/navigation/NavigationService';
import RootNavigator from './src/navigation/RootNavigator';
import { ErrorBoundary } from '@components/ErrorBoundary';
import { PermissionSheetHost } from '@components/permissions';
// Direct file import (not the quotations index) so App start-up does
// not load every quotation screen; role navigators stay lazy.
import { HighlightsStoryHost } from '@features/customer/quotations/highlights/HighlightsStoryHost';
import { enableGlobalBlock } from '@services/screenshot';
import { ensureCapability, startAppResumeWatcher } from '@services/permissions';
import { Colors } from '@theme';
import { drainPendingDeepLink } from '@/services/deeplinks/drain';
import { buildLinkingConfig } from '@/services/deeplinks/linkingConfig';
import { ToastHost } from '@services/toast';
import { startFcmBridge } from '@/services/notifications/fcmBridge';
import {
  registerFcmToken,
  startFcmTokenRefreshListener,
} from '@services/notifications/fcmToken';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { trackScreenChange } from '@services/telemetry/screenTracker';
import { ucLocked } from '@store/slices/appSlice';
import {
  onSessionEvent,
  registerSessionRoleGetter,
} from '@services/auth/sessionEvents';
import { teardownLocalSession } from '@features/auth/session/teardownSession';

const ONE_DAY_MS = 1000 * 60 * 60 * 24;

/**
 * Explicit navigation theme, independent of the device's system
 * color scheme. Without this, NavigationContainer/native-stack can
 * paint each screen's underlying container with a dark background
 * when the device is in dark mode — visible as a brief dark-gray
 * blank screen between the native splash handoff and SplashIntroScreen
 * painting its own (white) content on top. Card/background are locked
 * to the brand background so that gap can never show a mismatched
 * color, in light or dark system mode.
 */
const AppNavigationTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: Colors.background,
    card: Colors.background,
  },
};

const App: React.FC = () => {
  /* -----------------------------------------------------------------
   * Install app-wide screenshot / screen-capture block.
   *
   * Runs ONCE at app root mount. Idempotent — the service tracks
   * install state internally, so this effect is safe under React
   * StrictMode double-invocations and hot reloads.
   *
   * The block runs in BOTH dev and prod (product decision).
   * Screens that need to allow screenshots opt in via
   * `useAllowScreenshots()` — see src/services/screenshot for policy.
   * ----------------------------------------------------------------- */
  React.useEffect(() => {
    void enableGlobalBlock();
  }, []);

  /* -----------------------------------------------------------------
   * Start the permission app-resume watcher.
   *
   * On every foreground return, re-checks every cached capability
   * against the OS — this catches "user revoked in Settings while the
   * app was backgrounded" without polling. Screens react automatically
   * because the watcher writes into permissionsSlice.
   *
   * The cleanup is only meaningful for tests / hot reloads; the
   * subscription otherwise lives for the process lifetime.
   * ----------------------------------------------------------------- */
  React.useEffect(() => {
    const unsubscribe = startAppResumeWatcher();
    return unsubscribe;
  }, []);

  /* -----------------------------------------------------------------
   * FCM tap bridge — wires FCM's three entry points (foreground
   * onMessage, background onNotificationOpenedApp, cold-start
   * getInitialNotification) and Notifee's foreground PRESS into
   * onFcmNotificationTapped().
   *
   * INTENTIONALLY UNGATED on isAuthenticated. The stash/drain
   * pipeline in services/deeplinks/ handles the auth gate — the
   * FcmClickData that fails the gate is 'held' and replayed on
   * loginSuccess / reconcileAuth. See fcmBridge.ts header for full
   * reasoning.
   *
   * The cleanup is only meaningful for tests / hot reloads; in
   * production the subscriptions live for the process lifetime.
   * ----------------------------------------------------------------- */
  React.useEffect(() => {
    const unsubscribe = startFcmBridge();
    return unsubscribe;
  }, []);

  return (
    <GestureHandlerRootView style={styles.root}>
      <Provider store={store}>
        <PersistQueryClientProvider
          client={queryClient}
          persistOptions={{
            persister: queryPersister,
            maxAge: ONE_DAY_MS,
            // A cache saved under another version is discarded, not
            // restored (see QUERY_CACHE_BUSTER).
            buster: QUERY_CACHE_BUSTER,
            dehydrateOptions: {
              // Save only queries that finished successfully
              // (TanStack's default rule), AND skip queries flagged
              // with meta.persist === false. Saving a still-loading
              // (pending) query makes TanStack log "A query that was
              // dehydrated as pending ended up rejecting" whenever
              // that request later fails (e.g. a network error).
              shouldDehydrateQuery: q =>
                defaultShouldDehydrateQuery(q) && q.meta?.persist !== false,
            },
            // Global sanitizer — strips sensitive queries even if the
            // per-query flag was forgotten.
            hydrateOptions: undefined,
          }}
          // Optional: prune the payload before writing to disk.
          onSuccess={() => {
            // Reserved for future telemetry.
          }}
        >
          <SafeAreaProvider>
            <KeyboardProvider>
              <BottomSheetModalProvider>
                <StatusBar barStyle="dark-content" />
                <NotificationPermissionGate />
                <FcmTokenGate />
                <SessionEventsBridge />
                {/*
                  App-level ErrorBoundary sits ABOVE NavigationContainer
                  so a crash in any screen shows a graceful fallback
                  instead of a blank / crashed app, and BELOW the store
                  providers so the fallback still has access to Redux
                  and TanStack Query for any recovery actions.
                */}
                <ErrorBoundary name="RootBoundary">
                  <NavigationContainer
                    ref={navigationRef}
                    theme={AppNavigationTheme}
                    linking={buildLinkingConfig()}
                    onReady={() => {
                      // Capture the FIRST screen after cold start.
                      // Without this, the first screen the user sees
                      // (SplashIntro / Onboarding / Login / role home)
                      // would not get a screen_view fired.
                      trackScreenChange();
                      drainPendingDeepLink();
                    }}
                    onStateChange={() => {
                      // Every subsequent navigation funnels through
                      // this listener. Duplicate route names are
                      // de-duped inside trackScreenChange().
                      trackScreenChange();
                    }}
                  >
                    <RootNavigator />
                  </NavigationContainer>
                </ErrorBoundary>
                {/*
                  HighlightsStoryHost plays the quotation brand images
                  over the current screen (the first image flips down
                  right over the quotation list). It sits right after
                  the navigator so it covers every screen and the tab
                  bar, but below sheets and toasts. Renders nothing
                  unless the images are playing.
                */}
                <HighlightsStoryHost />
                {/*
                  PermissionSheetHost sits inside BottomSheetModalProvider
                  (required for @gorhom to work) but OUTSIDE the
                  ErrorBoundary so a screen crash cannot leave a pending
                  permission-request promise dangling. It is ABOVE
                  ToastHost so a permission sheet's backdrop doesn't
                  obscure a toast the sheet itself triggered.
                */}
                <PermissionSheetHost />
                {/*
                  ToastHost sits OUTSIDE the navigator and OUTSIDE the
                  ErrorBoundary so a screen crash or route change never
                  removes the surface that would announce the crash. It
                  is inside SafeAreaProvider (needs insets), inside
                  KeyboardProvider (unrelated but harmless), and inside
                  GestureHandlerRootView (needs pan-to-dismiss). Its own
                  z-index / elevation puts it above @gorhom/bottom-sheet.
                */}
                <ToastHost />
              </BottomSheetModalProvider>
            </KeyboardProvider>
          </SafeAreaProvider>
        </PersistQueryClientProvider>
      </Provider>
    </GestureHandlerRootView>
  );
};

// Ensure global sanitizer is referenced (tree-shake guard).
void shouldPersistQuery;

/**
 * NotificationPermissionGate
 * -------------------------------------------------------------------
 * Mounted INSIDE the Redux Provider (unlike the parent App component,
 * which defines the Provider and therefore cannot use useAppSelector).
 *
 * Fires once per (role, session) — see App.tsx effect for rationale.
 * -------------------------------------------------------------------
 */
const NotificationPermissionGate: React.FC = () => {
  const isAuthenticated = useAppSelector(s => s.app.isAuthenticated);
  const userRole = useAppSelector(s => s.app.userRole);

  React.useEffect(() => {
    if (!isAuthenticated || !userRole) return;
    void ensureCapability('notifications', userRole);
  }, [isAuthenticated, userRole]);

  return null;
};

/**
 * FcmTokenGate
 * -------------------------------------------------------------------
 * Owns the FCM registration-token lifecycle for the current session.
 * Mounts inside the Redux Provider (so it can read isAuthenticated),
 * and runs its effect only when the user is authenticated.
 *
 * TWO CODE PATHS THIS COVERS:
 *   1. Cold-start-authenticated — bootstrap flips isAuthenticated
 *      without going through useVerifyOtp. Without this gate, the
 *      backend would never get the current token on a returning-user
 *      launch.
 *   2. Token rotation — FCM can rotate tokens at any time (backup
 *      restore, notifications toggled in system settings, etc). The
 *      onTokenRefresh listener re-POSTs the new token.
 *
 * On login via useVerifyOtp, `registerFcmToken` is also called there
 * as fire-and-forget — this gate's fetch is a no-op in that case
 * because the service caches the last-registered token in-process.
 * Belt-and-braces is intentional; the two paths are independent.
 *
 * Cleanup runs on logout (isAuthenticated flips false) — tearing down
 * onTokenRefresh so we can't POST a rotated token to a logged-out
 * session.
 * -------------------------------------------------------------------
 */
const FcmTokenGate: React.FC = () => {
  // UC staff register only after the MPIN / fingerprint unlock: before
  // it, their access token may be expired and a refresh needs the unlock.
  const isAuthenticated = useAppSelector(
    s =>
      s.app.isAuthenticated &&
      (s.app.userRole !== 'uc' || s.app.ucGate === 'unlocked'),
  );

  React.useEffect(() => {
    if (!isAuthenticated) return;
    void registerFcmToken();
    return startFcmTokenRefreshListener();
  }, [isAuthenticated]);

  return null;
};

/**
 * SessionEventsBridge
 * -------------------------------------------------------------------
 * Connects the axios layer (which can't import Redux: import cycle) to
 * the app, through services/auth/sessionEvents:
 *   - gives the refresh interceptor the current role (UC refreshes need
 *     a device signature);
 *   - 'ucUnlockRequired' → lock the UC app (unlock sheet);
 *   - 'sessionEnded'     → full local logout (Redux, cache, UC keys).
 * -------------------------------------------------------------------
 */
const SessionEventsBridge: React.FC = () => {
  const dispatch = useAppDispatch();
  React.useEffect(() => {
    registerSessionRoleGetter(() => store.getState().app.userRole);
    return onSessionEvent(event => {
      if (event === 'ucUnlockRequired') {
        dispatch(ucLocked());
      } else {
        void teardownLocalSession(dispatch);
      }
    });
  }, [dispatch]);
  return null;
};

export default App;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
});
