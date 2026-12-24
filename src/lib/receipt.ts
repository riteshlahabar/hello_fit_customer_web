// The PDF receipt of one booking, `GET /app/customer/invoices/:bookingId/pdf`
// (client, 24-12-2026).
//
// Fetched as a file with the login token in the header, never opened by its
// address: a plain link cannot send the token, and a token in the address
// ends up in history and server logs. `api.ts` reads JSON only, so the same
// one-retry rule for an expired login is repeated here.

import { BASE_URL } from './api-base-url';
import { tokenStore } from './auth';
import { recoverSession } from './session-expiry';

/** Longer than a JSON read: the file is drawn on request. */
const TIMEOUT_MS = 20_000;

interface ReceiptFile {
  blob: Blob;
  name: string;
}

/** What to tell the customer, when there is no file to give them. */
class ReceiptError extends Error {}

const request = (bookingId: string, token: string) =>
  fetch(`${BASE_URL}/app/customer/invoices/${encodeURIComponent(bookingId)}/pdf`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

function refusal(status: number): string {
  if (status === 401) return 'Please log in again to open your receipt.';
  if (status === 404) return 'There is no receipt for this booking.';
  if (status === 429) return 'Too many downloads. Please try again in a minute.';
  return 'Your receipt could not be opened. Please try again.';
}

async function fetchReceipt(bookingId: string): Promise<ReceiptFile> {
  // `recoverSession` renews the login, or sends the customer to `/login`.
  const token = tokenStore.access ?? (await recoverSession());
  if (!token) throw new ReceiptError(refusal(401));

  let response = await request(bookingId, token);
  if (response.status === 401) {
    const fresh = await recoverSession();
    if (fresh) response = await request(bookingId, fresh);
  }
  if (!response.ok) throw new ReceiptError(refusal(response.status));

  const named = /filename="([^"]+)"/.exec(response.headers.get('content-disposition') ?? '');
  return { blob: await response.blob(), name: named?.[1] ?? 'HelloFit-receipt.pdf' };
}

/** The address of the file in this browser's memory, gone after a minute. */
function objectUrl(blob: Blob): string {
  const url = URL.createObjectURL(blob);
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return url;
}

function save({ blob, name }: ReceiptFile): void {
  const link = document.createElement('a');
  link.href = objectUrl(blob);
  link.download = name;
  link.click();
}

/** Runs `job`; answers the message to show, or `null` when all went well. */
async function messageOf(job: () => Promise<void>): Promise<string | null> {
  try {
    await job();
    return null;
  } catch (cause) {
    // Anything else is the network or the timeout.
    return cause instanceof ReceiptError
      ? cause.message
      : 'Could not reach HelloFit. Please check your connection and try again.';
  }
}

export const downloadReceipt = (bookingId: string) =>
  messageOf(async () => save(await fetchReceipt(bookingId)));

/**
 * Opens the receipt in a new tab, or downloads it where the browser has no
 * PDF viewer (most Android phones) or blocks the tab.
 *
 * The tab is opened before the request: opened after it, the browser no longer
 * counts it as the customer's own click.
 */
export async function viewReceipt(bookingId: string): Promise<string | null> {
  const tab = navigator.pdfViewerEnabled ? window.open('', '_blank') : null;

  const message = await messageOf(async () => {
    const file = await fetchReceipt(bookingId);
    if (tab && !tab.closed) tab.location.href = objectUrl(file.blob);
    else save(file);
  });

  if (message) tab?.close();
  return message;
}
