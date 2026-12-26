'use client';

// The live booking workflow (PDF §5.7), reworked on 21 Nov 2026.
//
// **The four steps are now real tabs.** They were a decorative strip with
// `step active` hard-coded on the first one while all four panels rendered
// stacked down the page — which is what the client reported as the
// date-and-time screen appearing inside the choose-service tab. One panel
// shows at a time, a step opens only once the ones before it are answered,
// and the strip marks what is done.
//
// **The service and the package arrive decided.** `/packages` → trainer list
// → here, carrying `?service=` and `?package=`, so step 1 states them with
// the way back to change either rather than asking for a service a second
// time. The package is what prices the booking: it rides on the quote and on
// `POST /bookings`, which is the whole of "do not show the base price".
//
// **The customer picks a start, not a range** — the end is the service's own
// length. See `WhenPanel`.
//
// **Location is step 2 and the time is step 3** (client, 23 Nov 2026). The
// other way round, the start-time grid was empty for anyone with no saved
// address, because `GET /slots` is computed against the session address.
//
// `useWizard` is behind this one: `useBookingDraft` holds the raw choices,
// `useBookingData` does the reading, `resolveDraft` turns the two into what
// the panels render. This file is the panels.

import { useRouter } from 'next/navigation';
import { packagesHref } from '@/lib/category-flow';
import { ServiceStep } from './ServiceStep';
import { WhenPanel } from './WhenPanel';
import { WherePanel } from './WherePanel';
import { ReviewPanel } from './ReviewPanel';
import { SummaryCard } from './SummaryCard';
import { StepStrip } from './StepStrip';
import { useWizard } from './useWizard';
import type { StepNumber } from './steps';

const ICONS: Record<StepNumber, string> = { 1: '✳', 2: '⌖', 3: '▦', 4: '✓' };

const HEADS: Record<StepNumber, { title: string; blurb: string }> = {
  1: { title: '01. Your trainer & service', blurb: 'Who you chose, and what you are booking.' },
  2: { title: '02. Choose session location', blurb: 'Where your trainer should come.' },
  3: { title: '03. Pick a date & start time', blurb: 'The session ends after the service length.' },
  4: { title: '04. Review your booking', blurb: 'Double-check before moving to payment.' },
};

export function BookingWizard() {
  const router = useRouter();
  const { raw, draft, data, resolved, top, go, toCheckout, onAdded } = useWizard();

  return (
    <>
      <StepStrip ref={top} step={raw.step} draft={resolved.draft} onPick={go} />

      <div className="layout">
        <div className="booking-main">
          <section className="panel">
            <div className="panel-head">
              <span className="panel-icon">{ICONS[raw.step]}</span>
              <div>
                <h2>{HEADS[raw.step].title}</h2>
                <p>{HEADS[raw.step].blurb}</p>
              </div>
            </div>

            {raw.step === 1 ? (
              <ServiceStep
                trainerId={raw.trainerId}
                categoryId={raw.categoryId}
                changeTrainerHref={resolved.changeTrainerHref}
                loading={data.services === null}
                service={resolved.service}
                packages={data.packages}
                packageId={resolved.livePackageId}
                onPackage={draft.choosePackage}
              />
            ) : null}

            {raw.step === 2 ? (
              <WherePanel
                addresses={data.addresses}
                addressId={resolved.addressId}
                onAddress={draft.chooseAddress}
                onAdded={onAdded}
                notes={raw.notes}
                onNotes={draft.setNotes}
              />
            ) : null}

            {raw.step === 3 ? (
              <WhenPanel
                days={raw.days}
                openDays={data.openDays}
                date={raw.date}
                onDate={draft.chooseDate}
                slots={data.slots}
                slot={raw.slot}
                onSlot={(slot) => draft.chooseSlot(raw.date, slot)}
                loading={data.slotsLoading}
                note={data.slotsNote}
              />
            ) : null}

            {raw.step === 4 ? (
              <ReviewPanel
                who={data.who}
                service={resolved.service}
                pack={resolved.pack}
                date={raw.date}
                slot={raw.slot}
                address={resolved.address}
              />
            ) : null}
          </section>

          {raw.error ? (
            <p className="step-error" role="alert">{raw.error}</p>
          ) : null}

          <div className="bottom-actions">
            <button
              className="back-link"
              onClick={() =>
                raw.step === 1
                  ? router.push(
                      packagesHref(
                        raw.categoryId,
                        undefined,
                        // Chosen first, from the profile: still theirs.
                        raw.serviceId ? undefined : raw.trainerId,
                      ),
                    )
                  : go((raw.step - 1) as StepNumber)
              }
            >
              ← {raw.step === 1 ? 'Back to packages' : 'Back'}
            </button>

            {raw.step < 4 ? (
              <button className="btn primary" onClick={() => go((raw.step + 1) as StepNumber)}>
                Next ↗
              </button>
            ) : (
              <button
                className="btn primary"
                disabled={!resolved.complete}
                onClick={toCheckout}
              >
                Continue to Payment ↗
              </button>
            )}
          </div>
        </div>

        <SummaryCard
          service={resolved.service}
          pack={resolved.pack}
          date={raw.date}
          slot={raw.slot}
          address={resolved.address}
          quote={data.quote}
          showTerms={raw.step === 4}
        />
      </div>
    </>
  );
}
