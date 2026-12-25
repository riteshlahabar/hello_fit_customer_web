'use client';

// In-app notifications — `/app/notifications`, the same list the mobile apps
// read. The design's seven sample notices are gone; these are the rows the
// backend's outbox actually wrote for this account.

import { apiGetResult, apiSend } from './api';
import { tokenStore } from './auth';
import { toNotice } from './notice-view';
import type { ApiNotice, Notice } from './notice-view';

export { relativeTime } from './notice-view';
export type { Notice, NoticeCategory } from './notice-view';
export { PREF_CHANNELS, getChannelPrefs, setChannelPref } from './channel-prefs';
export type { PrefChannel } from './channel-prefs';

export interface NoticesResult {
  notices: Notice[];
  unread: number;
  unauthorised?: boolean;
  error?: string;
}

export async function getNotices(): Promise<NoticesResult> {
  const token = tokenStore.access;
  if (!token) return { notices: [], unread: 0, unauthorised: true };

  const result = await apiGetResult<ApiNotice[]>('/app/notifications?limit=50', { token });

  if (!result.ok) {
    return {
      notices: [],
      unread: 0,
      unauthorised: result.error.status === 401,
      error: result.error.message,
    };
  }

  const meta = result.meta as { unread?: number } | undefined;

  return { notices: result.data.map(toNotice), unread: meta?.unread ?? 0 };
}

/** Returns the server's new unread count, so the header badge stays honest. */
export async function markNoticeRead(id: string): Promise<number | null> {
  const token = tokenStore.access;
  if (!token) return null;

  const result = await apiSend<{ unread: number }>(
    `/app/notifications/${id}/read`,
    'POST',
    undefined,
    token,
  );

  return result.ok ? result.data.unread : null;
}

export async function markAllNoticesRead(): Promise<boolean> {
  const token = tokenStore.access;
  if (!token) return false;

  const result = await apiSend('/app/notifications/read-all', 'POST', undefined, token);
  return result.ok;
}
