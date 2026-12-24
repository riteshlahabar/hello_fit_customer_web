'use client';

// The message form (PDF 3.11, US-C16). A visitor may send it too; a signed-in
// customer gets their details filled in and picks from their own bookings.

import { useRef, useState } from 'react';
import { tokenStore } from '@/lib/auth';
import { sendSupportMessage, SUPPORT_TOPICS } from '@/lib/support';
import { BookingField } from './BookingField';
import { FieldRow } from './FieldRow';
import { MessageReceived } from './MessageReceived';
import { useMyDetails } from './useMyDetails';
import {
  check, EMPTY, failureText, FIELDS, LIMITS, refusedFields, toInput,
  type ContactValues, type Errors, type Field,
} from './contact-form.rules';

export function ContactForm() {
  const me = useMyDetails();
  // What was typed. A field not touched yet shows the customer's own detail.
  const [typed, setTyped] = useState<Partial<ContactValues>>({});
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [number, setNumber] = useState<string | null>(null);
  const form = useRef<HTMLFormElement>(null);

  const values: ContactValues = {
    ...EMPTY,
    ...(me ? { name: me.name, mobile: me.mobile, email: me.email } : {}),
    ...typed,
  };

  const change = (part: Partial<ContactValues>, ...fields: Field[]) => {
    setTyped((was) => ({ ...was, ...part }));
    setErrors((was) => {
      const next = { ...was };
      fields.forEach((field) => delete next[field]);
      return next;
    });
  };

  const show = (found: Errors) => {
    setErrors(found);
    const first = FIELDS.find((field) => found[field]);
    const input = first && form.current?.querySelector<HTMLElement>(`#${first}`);
    input?.focus({ preventScroll: true });
    input?.scrollIntoView({ block: 'center' });
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (sending) return;
    setFailure(null);

    const found = check(values);
    if (Object.keys(found).length > 0) return show(found);

    setSending(true);
    const result = await sendSupportMessage(toInput(values), tokenStore.access);
    setSending(false);

    if (result.ok) {
      setErrors({});
      return setNumber(result.number);
    }
    const refused = refusedFields(result.error);
    if (Object.keys(refused).length > 0) return show(refused);
    setFailure(failureText(result.error));
  };

  const again = () => {
    setNumber(null);
    setTyped(({ name, mobile, email }) => ({
      ...(name === undefined ? {} : { name }),
      ...(mobile === undefined ? {} : { mobile }),
      ...(email === undefined ? {} : { email }),
    }));
  };

  if (number) return <MessageReceived number={number} onAgain={again} />;

  return (
    <section className="card">
      <div className="card-head">
        <div>
          <h2>Send us a message</h2>
          <div className="sub">You get a message number when we receive it.</div>
        </div>
      </div>

      <form className="body" id="ticketForm" ref={form} noValidate onSubmit={(event) => void submit(event)}>
        <FieldRow id="name" label="Full name" required error={errors.name}>
          {(aria) => (
            <input {...aria} value={values.name} maxLength={LIMITS.name} autoComplete="name" required
              onChange={(event) => change({ name: event.target.value }, 'name')} placeholder="Your name" />
          )}
        </FieldRow>

        <div className="two">
          <FieldRow id="mobile" label="Mobile number" error={errors.mobile}
            hint="Give your mobile number, your email or both.">
            {(aria) => (
              <input {...aria} type="tel" inputMode="tel" value={values.mobile} maxLength={20} autoComplete="tel"
                onChange={(event) => change({ mobile: event.target.value }, 'mobile')} placeholder="10-digit mobile number" />
            )}
          </FieldRow>
          <FieldRow id="email" label="Email address" error={errors.email}>
            {(aria) => (
              <input {...aria} type="email" value={values.email} maxLength={LIMITS.email} autoComplete="email"
                onChange={(event) => change({ email: event.target.value }, 'email', 'mobile')} placeholder="you@example.com" />
            )}
          </FieldRow>
        </div>

        <div className="two">
          <FieldRow id="topic" label="Topic" required error={errors.topic}>
            {(aria) => (
              <select {...aria} value={values.topic} required
                onChange={(event) => change({ topic: event.target.value }, 'topic')}>
                <option value="">Select a topic</option>
                {SUPPORT_TOPICS.map((topic) => (
                  <option key={topic.value} value={topic.value}>{topic.label}</option>
                ))}
              </select>
            )}
          </FieldRow>
          <BookingField bookings={me?.bookings ?? null} loading={me === undefined} values={values}
            error={errors.booking} onChange={(part) => change(part, 'booking')} />
        </div>

        <FieldRow id="message" label="How can we help?" required error={errors.message}
          hint="Do not include passwords, full card numbers or other sensitive information.">
          {(aria) => (
            <textarea {...aria} value={values.message} maxLength={LIMITS.message} required
              onChange={(event) => change({ message: event.target.value }, 'message')}
              placeholder="Describe the issue and any steps you've already tried…" />
          )}
        </FieldRow>

        {/* Off screen for people; a robot that fills every box is refused. */}
        <div className="hf-check" aria-hidden="true">
          <input name="hfCheck" tabIndex={-1} autoComplete="off" aria-label="Leave empty" value={values.hfCheck}
            onChange={(event) => change({ hfCheck: event.target.value })} />
        </div>

        <p className="consent">By sending, you agree that the details above may be used to handle this support request.</p>
        {failure && <div className="send-failure" role="alert">{failure}</div>}
        <button className="primary full" type="submit" disabled={sending}>
          {sending ? 'Sending…' : 'Send message →'}
        </button>
      </form>
    </section>
  );
}
