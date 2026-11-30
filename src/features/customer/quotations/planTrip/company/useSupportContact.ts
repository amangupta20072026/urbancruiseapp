/**
 * ------------------------------------------------------------------
 * useSupportContact — Call / WhatsApp / Email for Plan a Trip
 * ------------------------------------------------------------------
 * For customers who would rather talk than fill the form. Uses the
 * support contacts the app already gets from /config/app
 * (appConfig.support), so changing them in the backend changes them
 * here with no app update.
 *
 * Each action is `null` when its contact is missing, so the caller
 * can hide that button. If the phone cannot open the app (no dialler,
 * no mail app), the customer gets a toast with the number / address
 * so they can still reach us by hand.
 * ------------------------------------------------------------------ */
import { useCallback } from 'react';

import { makePhoneCall, openWhatsApp, sendEmail } from '@services/contact';
import { logEvent } from '@services/telemetry';
import { toast } from '@services/toast';
import { useAppSelector } from '@store/hooks';

const WHATSAPP_MESSAGE = "Hi Urban Cruise, I'd like to plan a trip.";
const EMAIL_SUBJECT = 'Trip enquiry';
const EMAIL_BODY = "Hi Urban Cruise,\n\nI'd like to plan a trip.\n\nThanks.";

export type SupportContactActions = {
  onCall: (() => void) | null;
  onWhatsApp: (() => void) | null;
  onEmail: (() => void) | null;
};

export function useSupportContact(): SupportContactActions {
  const support = useAppSelector(s => s.app.appConfig?.support);
  const phone = support?.phone?.trim() || null;
  const whatsapp = support?.whatsapp?.trim() || null;
  const email = support?.email?.trim() || null;

  const onCall = useCallback(() => {
    if (!phone) return;
    logEvent('plan_trip.contact', { channel: 'call' });
    makePhoneCall(phone).then(result => {
      if (!result.ok) {
        toast.error('Could not start the call', {
          description: `Please dial ${phone}.`,
        });
      }
    });
  }, [phone]);

  const onWhatsApp = useCallback(() => {
    if (!whatsapp) return;
    logEvent('plan_trip.contact', { channel: 'whatsapp' });
    openWhatsApp(whatsapp, WHATSAPP_MESSAGE).then(result => {
      if (!result.ok) {
        toast.error('Could not open WhatsApp', {
          description: `Message us on ${whatsapp}.`,
        });
      }
    });
  }, [whatsapp]);

  const onEmail = useCallback(() => {
    if (!email) return;
    logEvent('plan_trip.contact', { channel: 'email' });
    sendEmail({ to: email, subject: EMAIL_SUBJECT, body: EMAIL_BODY }).then(
      result => {
        if (!result.ok) {
          toast.error('Could not open your mail app', {
            description: `Write to us at ${email}.`,
          });
        }
      },
    );
  }, [email]);

  return {
    onCall: phone ? onCall : null,
    onWhatsApp: whatsapp ? onWhatsApp : null,
    onEmail: email ? onEmail : null,
  };
}
