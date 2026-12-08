/**
 * ------------------------------------------------------------------
 * OfficesSection — "Our offices" on Plan a Trip
 * ------------------------------------------------------------------
 *   Our offices
 *   Visit us or reach the team near you
 *   ┌────────────────────────────────────────┐
 *   │ (🏢) Mumbai              [Head office] │
 *   │      Kandivali East                    │
 *   │ 📍 B-203, Laxmi Sadan, …               │
 *   │ 🌐 urbancruise.in/delhi   (if any)     │
 *   │ [Directions] [  Call  ] [ Email  ]     │
 *   └────────────────────────────────────────┘
 *
 * TAPS:
 *   Directions → Google Maps search for `mapQuery` (the Maps app if
 *                installed, else the browser).
 *   Call       → one number: dials it. Two numbers: asks which one
 *                (Alert; Android shows at most 3 buttons, so 2
 *                numbers + Cancel).
 *   Email      → mail app with a ready subject.
 *   Website    → the office web page.
 * A button hides when its data is missing. If the phone cannot open
 * the app, a toast shows the number / address / link to use by hand.
 *
 * Analytics: re-uses 'plan_trip.contact' with
 * { channel: 'call' | 'email' | 'directions' | 'website', office }.
 * ------------------------------------------------------------------ */
import React, { useCallback } from 'react';
import {
  Alert,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  Building2,
  Globe,
  Mail,
  MapPin,
  Navigation,
  Phone,
} from 'lucide-react-native';

import { makePhoneCall, sendEmail } from '@services/contact';
import { logEvent } from '@services/telemetry';
import { toast } from '@services/toast';
import { Colors, Radius, Spacing, Typography } from '@theme';

import { cardSurface, iconTile } from '../cardStyle';

import type { CompanyOffice, CompanyProfile } from '../company';
import { toneColors } from './companyTones';
import { SectionHeading } from './SectionHeading';

type Props = {
  offices: CompanyProfile['offices'];
};

const ICON_TILE = 44;
const BUTTON_HEIGHT = 40;

const EMAIL_SUBJECT = 'Trip enquiry';
const EMAIL_BODY = "Hi Urban Cruise,\n\nI'd like to plan a trip.\n\nThanks.";

/** "https://www.urbancruise.in/delhi" → "urbancruise.in/delhi" */
function displayUrl(url: string): string {
  return url
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/$/, '');
}

function mapsUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    query,
  )}`;
}

function dial(office: CompanyOffice, phone: string) {
  logEvent('plan_trip.contact', { channel: 'call', office: office.id });
  makePhoneCall(phone).then(result => {
    if (!result.ok) {
      toast.error('Could not start the call', {
        description: `Please dial ${phone}.`,
      });
    }
  });
}

function openLink(url: string, failTitle: string, failText: string) {
  Linking.openURL(url).catch(() => {
    toast.error(failTitle, { description: failText });
  });
}

/* -----------------------------------------------------------------
 * One office card
 * ----------------------------------------------------------------- */

const OfficeCard: React.FC<{ office: CompanyOffice }> = ({ office }) => {
  const tone = toneColors(office.tone);
  const phones = office.phones.map(p => p.trim()).filter(Boolean);
  const email = office.email?.trim() || null;
  const website = office.website?.trim() || null;
  const mapQuery = office.mapQuery.trim() || office.address;

  const onDirections = useCallback(() => {
    logEvent('plan_trip.contact', { channel: 'directions', office: office.id });
    openLink(mapsUrl(mapQuery), 'Could not open Maps', office.address);
  }, [office.id, office.address, mapQuery]);

  const onCall = useCallback(() => {
    if (phones.length === 0) return;
    if (phones.length === 1) {
      dial(office, phones[0]);
      return;
    }
    Alert.alert(`Call ${office.city} office`, 'Choose a number', [
      ...phones.slice(0, 2).map(phone => ({
        text: phone,
        onPress: () => dial(office, phone),
      })),
      { text: 'Cancel', style: 'cancel' as const },
    ]);
  }, [office, phones]);

  const onEmail = useCallback(() => {
    if (!email) return;
    logEvent('plan_trip.contact', { channel: 'email', office: office.id });
    sendEmail({ to: email, subject: EMAIL_SUBJECT, body: EMAIL_BODY }).then(
      result => {
        if (!result.ok) {
          toast.error('Could not open your mail app', {
            description: `Write to us at ${email}.`,
          });
        }
      },
    );
  }, [email, office.id]);

  const onWebsite = useCallback(() => {
    if (!website) return;
    logEvent('plan_trip.contact', { channel: 'website', office: office.id });
    openLink(
      website,
      'Could not open the page',
      `Visit ${displayUrl(website)}`,
    );
  }, [website, office.id]);

  return (
    <View style={styles.card}>
      {/* Header: icon, city / area, Head office tag */}
      <View style={styles.headerRow}>
        <View style={[styles.iconTile, { backgroundColor: tone.bg }]}>
          <Building2 size={22} color={tone.fg} strokeWidth={2} />
        </View>
        <View style={styles.titleBox}>
          <Text
            style={styles.city}
            numberOfLines={1}
            accessibilityRole="header"
          >
            {office.city}
          </Text>
          <Text style={[styles.area, { color: tone.fg }]} numberOfLines={1}>
            {office.area}
          </Text>
        </View>
        {office.isHeadOffice ? (
          <View style={styles.hoTag}>
            <Text style={styles.hoText}>Head office</Text>
          </View>
        ) : null}
      </View>

      {/* Address and web page, in a soft inset panel */}
      <View style={styles.infoBox}>
        <View style={styles.infoRow}>
          <MapPin
            size={16}
            color={Colors.textSecondary}
            strokeWidth={2}
            style={styles.infoIcon}
          />
          <Text style={styles.address} selectable>
            {office.address}
          </Text>
        </View>

        {/* Website */}
        {website ? (
          <Pressable
            onPress={onWebsite}
            style={({ pressed }) => [styles.infoRow, pressed && styles.pressed]}
            hitSlop={6}
            accessibilityRole="link"
            accessibilityLabel={`${office.city} web page, ${displayUrl(
              website,
            )}`}
          >
            <Globe
              size={16}
              color={Colors.completed}
              strokeWidth={2}
              style={styles.infoIcon}
            />
            <Text style={styles.link} numberOfLines={1}>
              {displayUrl(website)}
            </Text>
          </Pressable>
        ) : null}
      </View>

      {/* Buttons */}
      <View style={styles.buttonRow}>
        <Pressable
          onPress={onDirections}
          style={({ pressed }) => [
            styles.button,
            styles.buttonSolid,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={`Directions to ${office.city} office`}
        >
          <Navigation
            size={15}
            color={Colors.textOnPrimary}
            strokeWidth={2.25}
          />
          <Text style={[styles.buttonText, styles.buttonTextSolid]}>
            Directions
          </Text>
        </Pressable>

        {phones.length > 0 ? (
          <Pressable
            onPress={onCall}
            style={({ pressed }) => [
              styles.button,
              styles.buttonGreen,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={`Call ${office.city} office`}
          >
            <Phone size={15} color={Colors.primaryDark} strokeWidth={2.25} />
            <Text style={[styles.buttonText, styles.buttonTextGreen]}>
              Call
            </Text>
          </Pressable>
        ) : null}

        {email ? (
          <Pressable
            onPress={onEmail}
            style={({ pressed }) => [
              styles.button,
              styles.buttonBlue,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={`Email ${office.city} office, ${email}`}
          >
            <Mail size={15} color={Colors.completed} strokeWidth={2.25} />
            <Text style={[styles.buttonText, styles.buttonTextBlue]}>
              Email
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
};

/* -----------------------------------------------------------------
 * Section
 * ----------------------------------------------------------------- */

export const OfficesSection: React.FC<Props> = ({ offices }) => {
  if (offices.items.length === 0) return null;

  return (
    <View>
      <SectionHeading title={offices.title} />
      {offices.subtitle ? (
        <Text style={styles.subtitle}>{offices.subtitle}</Text>
      ) : null}
      <View style={styles.list}>
        {offices.items.map(office => (
          <OfficeCard key={office.id} office={office} />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  subtitle: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    marginTop: -Spacing.sm,
    marginBottom: Spacing.md,
  },
  list: {
    gap: Spacing.md,
  },
  card: {
    ...cardSurface,
    padding: Spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  iconTile: {
    ...iconTile(ICON_TILE),
  },
  infoBox: {
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
    marginTop: Spacing.md,
  },
  titleBox: {
    flex: 1,
  },
  city: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '800',
  },
  area: {
    ...Typography.caption,
    fontWeight: '600',
  },
  hoTag: {
    backgroundColor: Colors.warningTint,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
  },
  hoText: {
    ...Typography.caption,
    fontSize: 11,
    color: Colors.pendingDark,
    fontWeight: '800',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  infoIcon: {
    marginTop: 2,
  },
  address: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    flex: 1,
  },
  link: {
    ...Typography.bodySmall,
    color: Colors.completed,
    fontWeight: '700',
    flex: 1,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  button: {
    flex: 1,
    height: BUTTON_HEIGHT,
    borderRadius: Radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  buttonSolid: {
    backgroundColor: Colors.primaryDark,
  },
  buttonGreen: {
    backgroundColor: Colors.primaryTint,
  },
  buttonBlue: {
    backgroundColor: Colors.completedTint,
  },
  buttonText: {
    ...Typography.bodySmall,
    fontWeight: '700',
  },
  buttonTextSolid: {
    color: Colors.textOnPrimary,
  },
  buttonTextGreen: {
    color: Colors.primaryDark,
  },
  buttonTextBlue: {
    color: Colors.completed,
  },
  pressed: {
    opacity: 0.7,
  },
});
