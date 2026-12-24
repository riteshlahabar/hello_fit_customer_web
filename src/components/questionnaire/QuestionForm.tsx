'use client';

// A stage of the questionnaire as one form. Used before the services on
// `/packages` and after the booking on `/booking-confirmed`.

import { useState, type ReactNode } from 'react';
import {
  BLANK,
  validateAnswers,
  type AnswerValue,
  type AnswerValues,
  type Question,
} from '@/lib/answer-rules';
import { QuestionField } from './QuestionField';
import './questionnaire.css';

export function QuestionForm({
  questions,
  initialValues = {},
  submitLabel,
  busy = false,
  onChange,
  onSubmit,
  secondary,
}: {
  questions: Question[];
  initialValues?: AnswerValues;
  submitLabel: string;
  busy?: boolean;
  /** Every edit, for a page that shows how far the customer has got. */
  onChange?: (values: AnswerValues) => void;
  /** Called only when every question is answered. */
  onSubmit: (values: AnswerValues) => void;
  /** A second button beside submit — Skip, or Cancel. */
  secondary?: ReactNode;
}) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const change = (id: string, value: AnswerValue) => {
    const next = { ...values, [id]: value };
    setValues(next);
    onChange?.(next);
    // Answering a question clears its own message and no other.
    setErrors((current) => {
      const rest = { ...current };
      delete rest[id];
      return rest;
    });
  };

  const submit = () => {
    const found = validateAnswers(questions, values);
    setErrors(found);

    const first = questions.find((question) => found[question.id]);
    if (!first) return onSubmit(values);

    const field = document.getElementById(`q-${first.id}`);
    field?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    // An unfinished Yes needs its details box, not the Yes it already has.
    const input =
      field?.querySelector<HTMLElement>('textarea') ??
      field?.querySelector<HTMLElement>('input');
    input?.focus({ preventScroll: true });
  };

  return (
    <form
      className="hfq-form"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      {questions.map((question, index) => (
        <QuestionField
          key={question.id}
          number={index + 1}
          question={question}
          value={values[question.id] ?? BLANK}
          error={errors[question.id]}
          onChange={(value) => change(question.id, value)}
        />
      ))}

      <div className="hfq-actions">
        {secondary}
        <button className="hfq-submit" type="submit" disabled={busy}>
          {busy ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  );
}
