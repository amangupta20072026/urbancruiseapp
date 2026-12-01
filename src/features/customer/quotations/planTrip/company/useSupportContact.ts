/**
 * ------------------------------------------------------------------
 * useSupportContact — Call / WhatsApp / Email instead of a form
 * ------------------------------------------------------------------
 * For customers who would rather talk than fill a form. Used by Plan
 * a Trip and by the Events and Spiritual Tours tabs on Home (exported
 * from the quotations
 * feature). Uses the support contacts the app already gets from
 * /config/app (appConfig.support), so changing them in the backend
 * changes them here with no app update.
 *
 * Options let each place send its own ready-made WhatsApp / email
 * text and its own analytics event. Defaults are Plan a Trip's.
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

export type SupportContactActions = {
  onCall: (() => void) | null;
  onWhatsApp: (() => void) | null;
  onEmail: (() => void) | null;
};

export type SupportContactOptions = {
  /** Analytics event sent with { channel }. */
  analyticsEvent?:
    | 'plan_trip.contact'
    | 'events.contact'
    | 'spiritual_tours.contact';
  whatsappMessage?: string;
  emailSubject?: string;
  emailBody?: string;
};

const DEFAULTS: Required<SupportContactOptions> = {
  analyticsEvent: 'plan_trip.contact',
  whatsappMessage: "Hi Urban Cruise, I'd like to plan a trip.",
  emailSubject: 'Trip enquiry',
  emailBody: "Hi Urban Cruise,\n\nI'd like to plan a trip.\n\nThanks.",
};

export function useSupportContact(
  options: SupportContactOptions = {},
): SupportContactActions {
  const support = useAppSelector(s => s.app.appConfig?.support);
  const phone = support?.phone?.trim() || null;
  const whatsapp = support?.whatsapp?.trim() || null;
  const email = support?.email?.trim() || null;

  const analyticsEvent = options.analyticsEvent ?? DEFAULTS.analyticsEvent;
  const whatsappMessage = options.whatsappMessage ?? DEFAULTS.whatsappMessage;
  const emailSubject = options.emailSubject ?? DEFAULTS.emailSubject;
  const emailBody = options.emailBody ?? DEFAULTS.emailBody;

  const onCall = useCallback(() => {
    if (!phone) return;
    logEvent(analyticsEvent, { channel: 'call' });
    makePhoneCall(phone).then(result => {
      if (!result.ok) {
        toast.error('Could not start the call', {
          description: `Please dial ${phone}.`,
        });
      }
    });
  }, [phone, analyticsEvent]);

  const onWhatsApp = useCallback(() => {
    if (!whatsapp) return;
    logEvent(analyticsEvent, { channel: 'whatsapp' });
    openWhatsApp(whatsapp, whatsappMessage).then(result => {
      if (!result.ok) {
        toast.error('Could not open WhatsApp', {
          description: `Message us on ${whatsapp}.`,
        });
      }
    });
  }, [whatsapp, whatsappMessage, analyticsEvent]);

  const onEmail = useCallback(() => {
    if (!email) return;
    logEvent(analyticsEvent, { channel: 'email' });
    sendEmail({ to: email, subject: emailSubject, body: emailBody }).then(
      result => {
        if (!result.ok) {
          toast.error('Could not open your mail app', {
            description: `Write to us at ${email}.`,
          });
        }
      },
    );
  }, [email, emailSubject, emailBody, analyticsEvent]);

  return {
    onCall: phone ? onCall : null,
    onWhatsApp: whatsapp ? onWhatsApp : null,
    onEmail: email ? onEmail : null,
  };
}
