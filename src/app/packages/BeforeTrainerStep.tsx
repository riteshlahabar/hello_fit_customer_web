'use client';

// The BEFORE_TRAINER questions, between the category and its services.

import { useEffect } from 'react';
import { QuestionForm } from '@/components/questionnaire/QuestionForm';
import { useQuestions } from '@/components/questionnaire/useQuestions';
import {
  allowedTiers,
  previousValues,
  restricting,
  toAnswers,
  type AnswerValues,
} from '@/lib/answer-rules';
import { holdAnswers, type HeldAnswers } from '@/lib/booking-answers';

export function BeforeTrainerStep({
  categoryId,
  categoryName,
  held,
  onCancel,
  onDone,
}: {
  categoryId: string;
  categoryName: string;
  /** Earlier answers for this category, when they are being changed. */
  held: HeldAnswers | null;
  onCancel?: () => void;
  onDone: () => void;
}) {
  const { questions, error, retry } = useQuestions('BEFORE_TRAINER', categoryId);

  // The administrator has switched every question off: nothing to ask, and
  // an empty set is a complete one.
  useEffect(() => {
    if (questions?.length === 0) {
      holdAnswers({ categoryId, values: {}, answers: [], restrictIds: [], tiers: null });
    }
  }, [questions, categoryId]);

  if (error) {
    return (
      <div className="hfq-panel">
        <h3>We could not load the questions</h3>
        <p className="hfq-note">{error}</p>
        <button className="hfq-plain" type="button" onClick={retry}>
          Try again
        </button>
      </div>
    );
  }

  if (!questions?.length) return <p className="trial-note">Loading your questions…</p>;

  const save = (values: AnswerValues) => {
    const yes = restricting(questions, values);
    holdAnswers({
      categoryId,
      values,
      answers: toAnswers(questions, values),
      restrictIds: yes.map((question) => question.id),
      tiers: allowedTiers(yes),
    });
    onDone();
  };

  return (
    <section className="hfq-panel">
      <h3>Health questions for {categoryName}</h3>
      <p className="hfq-note">
        Your answers decide which services and trainers we show. All questions
        are required.
      </p>
      <QuestionForm
        questions={questions}
        initialValues={held?.values ?? previousValues(questions)}
        submitLabel="Show my services"
        onSubmit={save}
        secondary={
          onCancel ? (
            <button className="hfq-plain" type="button" onClick={onCancel}>
              Cancel
            </button>
          ) : null
        }
      />
    </section>
  );
}
