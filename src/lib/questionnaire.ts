'use client';

// The mandatory questionnaire's two routes. Both need a signed-in customer.

import { apiGetResult, apiSend } from './api';
import { tokenStore } from './auth';
import type { Question, QuestionAnswer } from './answer-rules';

export type QuestionStage = 'BEFORE_TRAINER' | 'AFTER_BOOKING';

/**
 * Active questions of one stage, in the administrator's order. Each carries
 * the customer's own answer from their last booking in `categoryId`.
 */
export async function listQuestions(
  stage: QuestionStage,
  categoryId: string,
): Promise<{ questions?: Question[]; error?: string }> {
  const token = tokenStore.access;
  if (!token) return { error: 'Please sign in to continue' };

  const result = await apiGetResult<Question[]>(
    `/app/questions?stage=${stage}&categoryId=${encodeURIComponent(categoryId)}`,
    { token },
  );
  return result.ok ? { questions: result.data ?? [] } : { error: result.error.message };
}

/** The AFTER_BOOKING set, for the customer's own booking. */
export async function submitAfterBooking(
  bookingId: string,
  answers: QuestionAnswer[],
): Promise<{ ok: boolean; error?: string }> {
  const token = tokenStore.access;
  if (!token) return { ok: false, error: 'Please sign in again' };

  const result = await apiSend(
    `/app/bookings/${encodeURIComponent(bookingId)}/answers`,
    'POST',
    { answers },
    token,
  );
  return result.ok ? { ok: true } : { ok: false, error: result.error.message };
}
