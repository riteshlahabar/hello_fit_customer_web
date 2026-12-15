'use client';

// Reads one stage of the questionnaire, with a retry.

import { useCallback, useEffect, useState } from 'react';
import type { Question } from '@/lib/answer-rules';
import { listQuestions, type QuestionStage } from '@/lib/questionnaire';

export function useQuestions(stage: QuestionStage) {
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      const result = await listQuestions(stage);
      if (cancelled) return;
      setQuestions(result.questions ?? null);
      setError(result.error ?? null);
    })();

    return () => {
      cancelled = true;
    };
  }, [stage, attempt]);

  const retry = useCallback(() => {
    setError(null);
    setAttempt((n) => n + 1);
  }, []);

  return { questions, error, retry };
}
