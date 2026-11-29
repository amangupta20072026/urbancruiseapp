/**
 * ------------------------------------------------------------------
 * SpiritualToursScreen — what Urban Cruise offers
 * ------------------------------------------------------------------
 *   ┌────────────────────────────────────────┐
 *   │ ‹  [ Urban Cruise ]        ╱▲╲         │  fixed
 *   │ Spiritual                ╱▲███▲╲       │  (white,
 *   │ Tours                    █TEMPLE█      │   temple
 *   │ ───                      ▀▀▀▀▀▀▀       │   image)
 *   │ Explore India’s divine heritage …      │
 *   ├────────────────────────────────────────┤
 *   │ 📍 NORTH TOURS                         │  scrolls
 *   │  🛕 Char Dham Yatra                 ›  │
 *   │     Yamunotri · Gangotri · Kedar…      │
 *   │  🛕 Ayodhya-Prayagraj-Varanasi      ›  │
 *   │  🔱 Shakti peeth Tour (North, MP)   ›  │
 *   │                                        │
 *   │ 📍 WEST TOURS                          │
 *   │  ॐ Ujjain-Omkareshwar               ›  │
 *   │  🐘 Ashtvinayak Yatra               ›  │
 *   │  🕉 Jyotirlinga Tours (Mah. + Guj.) ›  │
 *   ├────────────────────────────────────────┤
 *   │ [ 🎧 Talk to a Travel Advisor ]        │  pinned
 *   └────────────────────────────────────────┘
 *
 * TWO PIECES OF TEXT PER TOUR, AND NO MORE
 *   Artwork, name, stops. No duration, no season, no price, no
 *   rating — those belong on the detail screen, one tap away.
 *
 *   The stops line is shown in full and wraps, so row height follows
 *   the content. Keep it to the stops: every extra kind of line makes
 *   the tours look more alike and pushes the last one off the bottom.
 *
 * ONE ACTION
 *   Tapping a row opens the detail. The only other thing on the
 *   screen is the advisor call bar, pinned so it is in thumb reach
 *   at any scroll position.
 *
 * WHERE THE CONTENT COMES FROM
 *   GET /config/spiritual-tours, cached and revalidated by
 *   useSpiritualTours. Nothing here is hard-coded, so ops adds a
 *   service with a backend deploy and no app release.
 *
 * FIXED HEADER, SCROLLING LIST
 *   The white hero (with the temple image) and the call bar are
 *   fixed; only the list between them scrolls, starting at the NORTH
 *   TOURS band. The whole page is white — there is no separate sheet.
 *
 * SHARED WITH CUSTOMER HOME
 *   The list itself (SpiritualToursList) and the advisor call
 *   (useAdvisorCall) are shared with the Spiritual Tours tab on
 *   Customer Home. Home is the normal way in; this screen stays for
 *   deep links and notifications that open the tours directly.
 *
 * LAYOUT NOTE — why SafeScreen is not used
 *   The hero paints its own top inset (so the temple can sit right
 *   under the status bar) and the call bar pads itself with
 *   `insets.bottom`.
 * ------------------------------------------------------------------ */
import React, { useCallback } from 'react';
import { ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Spacing } from '@theme';
import type { CustomerStackParamList } from '@navigation/types';

import { AdvisorCallBar } from '../components/AdvisorCallBar';
import { SpiritualToursList } from '../components/SpiritualToursList';
import { HERO_BG, SpiritualToursHero } from '../components/SpiritualToursHero';
import { useAdvisorCall } from '../hooks/useAdvisorCall';

type Nav = NativeStackNavigationProp<CustomerStackParamList>;

const SpiritualToursScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const onCallAdvisor = useAdvisorCall();

  const onBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  return (
    <View style={styles.root}>
      {/* Dark icons on the white hero. RN keeps a stack of these:
          unmounting this screen pops the entry and the screen
          underneath gets its own bar back automatically. */}
      <StatusBar
        barStyle="dark-content"
        backgroundColor={HERO_BG}
        translucent={false}
      />

      {/* Fixed: stays put while the list scrolls. */}
      <SpiritualToursHero onBack={onBack} topInset={insets.top} />

      {/* Only the list scrolls. */}
      <View style={styles.listArea}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            // With no call bar the list is the last thing on screen,
            // so it must clear the home indicator itself.
            !onCallAdvisor && { paddingBottom: Spacing.xl + insets.bottom },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <SpiritualToursList />
        </ScrollView>
      </View>

      <AdvisorCallBar onPress={onCallAdvisor} bottomInset={insets.bottom} />
    </View>
  );
};

export default SpiritualToursScreen;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: HERO_BG,
  },
  listArea: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xs,
    // The call bar is a sibling, not an overlay, so the scroll needs
    // no padding for it — only a little breathing room at the end.
    paddingBottom: Spacing.xl,
  },
});
