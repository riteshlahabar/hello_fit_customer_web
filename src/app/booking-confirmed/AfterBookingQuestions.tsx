'use client';

// The AFTER_BOOKING questions, beside the confirmation (under its message on a
// phone). They can be skipped.
//
// Only for a booking made through the category flow (`?category=`): the
// other ways to book ask no health questions, on the client's word.

import { useEffect, useState, type ReactNode } from 'react';
import { useSearchParams } from 'next/navigation';
import { QuestionForm } from '@/components/questionnaire/QuestionForm';
import { useQuestions } from '@/components/questionnaire/useQuestions';
import {
  previousValues,
  toAnswers,
  validateAnswers,
  type AnswerValues,
} from '@/lib/answer-rules';
import { getBookingDetail } from '@/lib/booking';
import { submitAfterBooking } from '@/lib/questionnaire';
import { stayAt } from '@/lib/stay-at';
import './health-panel.css';

export function AfterBookingQuestions() {
  const params = useSearchParams();
  const bookingId = params.get('booking') ?? '';
  const categoryId = params.get('category') ?? '';

  return bookingId && categoryId ? (
    <Questions bookingId={bookingId} categoryId={categoryId} />
  ) : null;
}

/** The orange panel. `brief` = no form in it, so the next steps fit beneath. */
function Panel({
  title,
  progress,
  children,
}: {
  title: string;
  progress?: { done: number; of: number };
  children: ReactNode;
}) {
  return (
    <section className={progress ? 'ask' : 'ask brief'} id="health-questions">
      <div className="band">
        <div className="band-row">
          <h3>{title}</h3>
          {progress ? (
            <span className="count">{`${progress.done} of ${progress.of} answered`}</span>
          ) : null}
        </div>
        {progress ? (
          <div className="meter" aria-hidden="true">
            <i style={{ width: `${(progress.done / progress.of) * 100}%` }} />
          </div>
        ) : null}
      </div>
      <div className="ask-body">{children}</div>
    </section>
  );
}

function Questions({ bookingId, categoryId }: { bookingId: string; categoryId: string }) {
  const { questions, error, retry } = useQuestions('AFTER_BOOKING', categoryId);
  const [due, setDue] = useState(false);
  const [state, setState] = useState<'asking' | 'saving' | 'saved' | 'skipped'>('asking');
  const [problem, setProblem] = useState<string | null>(null);
  // Null until the first edit: the form still holds what it opened with.
  const [edited, setEdited] = useState<AnswerValues | null>(null);

  // A reload after answering must not ask again.
  useEffect(() => {
    let cancelled = false;

    void (async () => {
      const { booking } = await getBookingDetail(bookingId);
      if (!cancelled) setDue(booking?.afterBookingAnswered === false);
    })();

    return () => {
      cancelled = true;
    };
  }, [bookingId]);

  // My Bookings' "Answer now" links to `#health-questions`, which the browser
  // cannot scroll to by itself: the section is not there until it has loaded.
  const ready = due && Boolean(questions?.length);
  useEffect(() => {
    const section = document.getElementById('health-questions');
    if (ready && section && window.location.hash === '#health-questions') return stayAt(section);
  }, [ready]);

  // The long form has just gone, so the page is far shorter than where it was scrolled to.
  useEffect(() => {
    if (state === 'saved' || state === 'skipped') window.scrollTo({ top: 0 });
  }, [state]);

  if (!due || state === 'skipped') return null;

  if (state === 'saved') {
    return (
      <Panel title="Thank you">
        <p className="hfq-note">Your answers are saved with this booking.</p>
      </Panel>
    );
  }

  const skip = (
    <button className="hfq-plain" type="button" onClick={() => setState('skipped')}>
      Skip for now
    </button>
  );

  if (error) {
    return (
      <Panel title="We could not load the health questions">
        <p className="hfq-note">{error}</p>
        <div className="hfq-actions">
          {skip}
          <button className="hfq-submit" type="button" onClick={retry}>
            Try again
          </button>
        </div>
      </Panel>
    );
  }

  if (!questions?.length) return null;

  const save = async (values: AnswerValues) => {
    setProblem(null);
    setState('saving');
    const result = await submitAfterBooking(bookingId, toAnswers(questions, values));
    setState(result.ok ? 'saved' : 'asking');
    if (!result.ok) setProblem(result.error ?? 'Could not save your answers. Try again.');
  };

  const opened = previousValues(questions);
  const missing = Object.keys(validateAnswers(questions, edited ?? opened)).length;

  return (
    <Panel
      title="A few more health questions"
      progress={{ done: questions.length - missing, of: questions.length }}
    >
      <p className="hfq-note">These help your trainer prepare for your session.</p>
      <QuestionForm
        questions={questions}
        initialValues={opened}
        submitLabel="Save my answers"
        busy={state === 'saving'}
        onChange={setEdited}
        onSubmit={(values) => void save(values)}
        secondary={skip}
      />
      {problem ? (
        <p className="hfq-error" role="alert">
          {problem}
        </p>
      ) : null}
    </Panel>
  );
}
