'use client';

// The AFTER_BOOKING questions, under the confirmation. They can be skipped.
//
// Only for a booking made through the category flow (`?category=`): the
// other ways to book ask no health questions, on the client's word.

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { QuestionForm } from '@/components/questionnaire/QuestionForm';
import { useQuestions } from '@/components/questionnaire/useQuestions';
import { previousValues, toAnswers, type AnswerValues } from '@/lib/answer-rules';
import { getBookingDetail } from '@/lib/booking';
import { submitAfterBooking } from '@/lib/questionnaire';
import { stayAt } from '@/lib/stay-at';

export function AfterBookingQuestions() {
  const params = useSearchParams();
  const bookingId = params.get('booking') ?? '';
  const categoryId = params.get('category') ?? '';

  return bookingId && categoryId ? (
    <Questions bookingId={bookingId} categoryId={categoryId} />
  ) : null;
}

function Questions({ bookingId, categoryId }: { bookingId: string; categoryId: string }) {
  const { questions, error, retry } = useQuestions('AFTER_BOOKING', categoryId);
  const [due, setDue] = useState(false);
  const [state, setState] = useState<'asking' | 'saving' | 'saved' | 'skipped'>('asking');
  const [problem, setProblem] = useState<string | null>(null);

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

  if (!due || state === 'skipped') return null;

  if (state === 'saved') {
    return (
      <section className="hfq-panel hfq-after">
        <h3>Thank you</h3>
        <p className="hfq-note">Your answers are saved with this booking.</p>
      </section>
    );
  }

  const skip = (
    <button className="hfq-plain" type="button" onClick={() => setState('skipped')}>
      Skip for now
    </button>
  );

  if (error) {
    return (
      <section className="hfq-panel hfq-after">
        <h3>We could not load the health questions</h3>
        <p className="hfq-note">{error}</p>
        <div className="hfq-actions">
          {skip}
          <button className="hfq-submit" type="button" onClick={retry}>
            Try again
          </button>
        </div>
      </section>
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

  return (
    <section className="hfq-panel hfq-after" id="health-questions">
      <h3>A few more health questions</h3>
      <p className="hfq-note">These help your trainer prepare for your session.</p>
      <QuestionForm
        questions={questions}
        initialValues={previousValues(questions)}
        submitLabel="Save my answers"
        busy={state === 'saving'}
        onSubmit={(values) => void save(values)}
        secondary={skip}
      />
      {problem ? (
        <p className="hfq-error" role="alert">
          {problem}
        </p>
      ) : null}
    </section>
  );
}
