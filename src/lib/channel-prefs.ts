'use client';

import { apiGetResult, apiSend } from './api';
import { tokenStore } from './auth';

/**
 * The three channel switches the design offers are exactly the API's
 * `NotificationChannel` values, at the `*` ("every event") sentinel — so they
 * map one to one and are wired. Its fourth switch, "Offers & fitness tips",
 * is a topic rather than a channel and has no counterpart: preferences are
 * stored per (channel, event), and there is no "offers" grouping to flip.
 */
export type PrefChannel = 'EMAIL' | 'SMS' | 'PUSH';

export const PREF_CHANNELS: PrefChannel[] = ['EMAIL', 'SMS', 'PUSH'];

interface ApiPreferences {
  defaultEnabled: boolean;
  overrides: { channel: string; eventKey: string; enabled: boolean }[];
}

/** A channel with no stored row means "send everything" — hence the default. */
export async function getChannelPrefs(): Promise<Record<PrefChannel, boolean> | null> {
  const token = tokenStore.access;
  if (!token) return null;

  const result = await apiGetResult<ApiPreferences>('/app/notifications/preferences', { token });
  if (!result.ok) return null;

  const prefs = {} as Record<PrefChannel, boolean>;

  for (const channel of PREF_CHANNELS) {
    const row = result.data.overrides.find((o) => o.channel === channel && o.eventKey === '*');
    prefs[channel] = row ? row.enabled : result.data.defaultEnabled;
  }

  return prefs;
}

export async function setChannelPref(channel: PrefChannel, enabled: boolean): Promise<boolean> {
  const token = tokenStore.access;
  if (!token) return false;

  const result = await apiSend(
    '/app/notifications/preferences',
    'PUT',
    { channel, eventKey: '*', enabled },
    token,
  );

  return result.ok;
}
