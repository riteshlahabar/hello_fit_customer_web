'use client';

// One question: its text with the red *, the input its type calls for, and
// its own message.

import { toggleOption, type AnswerValue, type Question } from '@/lib/answer-rules';

export function QuestionField({
  number,
  question,
  value,
  error,
  onChange,
}: {
  number: number;
  question: Question;
  value: AnswerValue;
  error?: string;
  onChange: (value: AnswerValue) => void;
}) {
  const { id, answerType } = question;
  const errorId = `q-${id}-error`;
  const yesNo = answerType === 'YES_NO' || answerType === 'YES_NO_DETAILS';
  const needsText =
    answerType === 'TEXT' || (answerType === 'YES_NO_DETAILS' && value.choice === 'Yes');

  return (
    <fieldset
      id={`q-${id}`}
      className={error ? 'hfq-field invalid' : 'hfq-field'}
      aria-describedby={error ? errorId : undefined}
    >
      <legend>
        {`${number}. ${question.question} `}
        <span className="hfq-star">*</span>
      </legend>

      {yesNo ? (
        <div className="hfq-options">
          {(['Yes', 'No'] as const).map((choice) => (
            <label key={choice} className="hfq-option">
              <input
                type="radio"
                name={`q-${id}`}
                checked={value.choice === choice}
                onChange={() => onChange({ ...value, choice })}
              />
              {choice}
            </label>
          ))}
        </div>
      ) : null}

      {answerType === 'MULTI_CHOICE' ? (
        <div className="hfq-options">
          {question.options.map((option) => (
            <label key={option} className="hfq-option">
              <input
                type="checkbox"
                checked={value.picked.includes(option)}
                onChange={() =>
                  onChange({ ...value, picked: toggleOption(value.picked, option) })
                }
              />
              {option}
            </label>
          ))}
        </div>
      ) : null}

      {needsText ? (
        <textarea
          rows={3}
          maxLength={2000}
          aria-label={question.question}
          placeholder={yesNo ? 'Please give details *' : 'Your answer'}
          value={value.text}
          onChange={(event) => onChange({ ...value, text: event.target.value })}
        />
      ) : null}

      {error ? (
        <p className="hfq-error" id={errorId} role="alert">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
