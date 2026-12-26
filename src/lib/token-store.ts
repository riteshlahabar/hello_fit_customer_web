'use client';

// Where the customer's tokens are kept, and what goes with them.
//
// Split out of `auth.ts` under the 200-line rule; import it from there.

import { clearAnswers, keepAnswersFor } from './booking-answers';
import { ACCESS_KEY, ownerOf, rememberOwner, signedInOwner } from './session-owner';
import { forgetUnpaid, keepUnpaidFor } from './unpaid-booking';

const REFRESH_KEY = 'hf_customer_refresh_token';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

function dropTokens() {
  try {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
  } catch {
    /* nothing to clear */
  }
}

/**
 * `localStorage` throws in a few real situations — Safari private mode, a
 * browser set to block site data — and an auth helper that throws takes the
 * whole page with it. Every access is guarded.
 */
export const tokenStore = {
  get access(): string | null {
    try {
      return localStorage.getItem(ACCESS_KEY);
    } catch {
      return null;
    }
  },

  get refresh(): string | null {
    try {
      return localStorage.getItem(REFRESH_KEY);
    } catch {
      return null;
    }
  },

  save(tokens: TokenPair) {
    // Whatever an earlier customer left behind goes before this one reads it.
    const owner = ownerOf(tokens.accessToken);
    keepAnswersFor(owner);
    keepUnpaidFor(owner);
    try {
      localStorage.setItem(ACCESS_KEY, tokens.accessToken);
      localStorage.setItem(REFRESH_KEY, tokens.refreshToken);
    } catch {
      // Signed in for this page view only. Better than failing the login.
    }
  },

  /** A logout: the health answers and the booking go with the customer. */
  clear() {
    clearAnswers();
    forgetUnpaid();
    rememberOwner(null);
    dropTokens();
  },

  /**
   * The session ended by itself, usually in the middle of a booking. The
   * answers stay for the same customer to come back to; `owned-storage`
   * shows them to nobody else.
   */
  expire() {
    rememberOwner(signedInOwner());
    dropTokens();
  },
};
