/**
 * ------------------------------------------------------------------
 * useAdvisorCall — "Talk to a Travel Advisor" for the tour list
 * ------------------------------------------------------------------
 * Shared by the Spiritual Tours screen and the Spiritual Tours tab
 * on Customer Home, so both call the same number the same way.
 *
 * Returns `null` when app config has no support phone yet, so the
 * caller can pass it straight to AdvisorCallBar's `onPress` and the
 * bar hides itself (see AdvisorCallBar for why).
 * ------------------------------------------------------------------ */
import { useCallback } from 'react';

import { logEvent } from '@services/telemetry';
import { makePhoneCall } from '@services/contact';
import { toast } from '@services/toast';
import { useAppSelector } from '@store/hooks';

export function useAdvisorCall(): (() => void) | null {
  const phone = useAppSelector(s => s.app.appConfig?.support?.phone);

  const onCall = useCallback(() => {
    if (!phone) return;

    logEvent('spiritual_tours.advisor_called', { from: 'list' });
    makePhoneCall(phone).catch(() => {
      // The dialler refused to open. Give the customer the number so
      // the call is still possible by hand.
      toast.error('Could not start the call', {
        description: `Please dial ${phone}.`,
      });
    });
  }, [phone]);

  return phone ? onCall : null;
}
