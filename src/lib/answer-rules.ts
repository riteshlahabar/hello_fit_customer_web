// What a questionnaire answer is, and when it is complete. Pure.
//
// The same rules as the API's `answer.rules.ts` and the customer app's
// `answer_rules.dart`. The server runs them again on every write; checking
// here is what puts the message under the right question.

export type AnswerType = 'YES_NO' | 'YES_NO_DETAILS' | 'TEXT' | 'MULTI_CHOICE';

/** What the customer answered the last time they booked in the category. */
export interface PreviousAnswer {
  /** `Yes` / `No`, or TEXT's answer. */
  answer: string;
  /** MULTI_CHOICE's options, null on every other type. */
  choices: string[] | null;
  details: string | null;
}

/** One row of `GET /app/questions?stage=`. */
export interface Question {
  id: string;
  question: string;
  answerType: AnswerType;
  options: string[];
  /** Trainer tiers a "Yes" narrows to. Empty = the question restricts nobody. */
  allowedExperienceOptions: string[];
  /** Null on a first booking, and when the old answer no longer fits. */
  previousAnswer?: PreviousAnswer | null;
}

/** One element of `answers: [...]` — `AnswerDto` on the server. */
export interface QuestionAnswer {
  questionId: string;
  answer: string | string[];
  details?: string;
}

/** What the customer has entered for one question so far. */
export interface AnswerValue {
  choice?: 'Yes' | 'No';
  /** TEXT's answer, or YES_NO_DETAILS's details. */
  text: string;
  /** MULTI_CHOICE's ticked options. */
  picked: string[];
}

export type AnswerValues = Record<string, AnswerValue>;

export const BLANK: AnswerValue = { text: '', picked: [] };

/**
 * What the form opens with: the previous answers, for the customer to check
 * and edit. A question without one stays blank and must be answered.
 */
export function previousValues(questions: Question[]): AnswerValues {
  const values: AnswerValues = {};
  for (const { id, answerType, previousAnswer: previous } of questions) {
    if (!previous) continue;
    const { answer, choices, details } = previous;

    if (answerType === 'MULTI_CHOICE') values[id] = { text: '', picked: choices ?? [] };
    else if (answerType === 'TEXT') values[id] = { text: answer, picked: [] };
    else if (answer === 'Yes' || answer === 'No') {
      values[id] = { choice: answer, text: details ?? '', picked: [] };
    }
  }
  return values;
}

const isNone = (option: string) => option.trim().toLowerCase().startsWith('none');

/** "None of the above" clears the rest, and any other option clears it. */
export function toggleOption(picked: string[], option: string): string[] {
  if (picked.includes(option)) return picked.filter((row) => row !== option);
  if (isNone(option)) return [option];
  return [...picked.filter((row) => !isNone(row)), option];
}

function problemWith(question: Question, value: AnswerValue): string | null {
  switch (question.answerType) {
    case 'YES_NO':
      return value.choice ? null : 'Please answer Yes or No';
    case 'YES_NO_DETAILS':
      if (!value.choice) return 'Please answer Yes or No';
      return value.choice === 'Yes' && !value.text.trim()
        ? 'Please describe, since you answered Yes'
        : null;
    case 'MULTI_CHOICE':
      return value.picked.length ? null : 'Please choose at least one option';
    default:
      return value.text.trim() ? null : 'This answer is required';
  }
}

/** The message per question id. Empty means every answer is complete. */
export function validateAnswers(
  questions: Question[],
  values: AnswerValues,
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const question of questions) {
    const problem = problemWith(question, values[question.id] ?? BLANK);
    if (problem) errors[question.id] = problem;
  }
  return errors;
}

/** The wire form, in question order. Call once `validateAnswers` is empty. */
export function toAnswers(questions: Question[], values: AnswerValues): QuestionAnswer[] {
  return questions.map((question) => {
    const value = values[question.id] ?? BLANK;
    const text = value.text.trim();

    switch (question.answerType) {
      case 'YES_NO':
        return { questionId: question.id, answer: value.choice ?? '' };
      case 'YES_NO_DETAILS':
        return {
          questionId: question.id,
          answer: value.choice ?? '',
          ...(value.choice === 'Yes' ? { details: text } : {}),
        };
      case 'MULTI_CHOICE':
        // The form's order, not the order they were ticked in.
        return {
          questionId: question.id,
          answer: question.options.filter((option) => value.picked.includes(option)),
        };
      default:
        return { questionId: question.id, answer: text };
    }
  });
}

/** The questions answered Yes that narrow which trainers may be offered. */
export const restricting = (questions: Question[], values: AnswerValues): Question[] =>
  questions.filter(
    (question) =>
      question.allowedExperienceOptions.length > 0 && values[question.id]?.choice === 'Yes',
  );

/** The tiers every restricting question allows; null when none restricts. */
export function allowedTiers(yes: Question[]): string[] | null {
  if (yes.length === 0) return null;
  const [first, ...rest] = yes.map((question) => question.allowedExperienceOptions);
  return first.filter((tier) => rest.every((list) => list.includes(tier)));
}
