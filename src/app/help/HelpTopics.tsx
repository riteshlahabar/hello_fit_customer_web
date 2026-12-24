'use client';

// The hero's search box and the questions it filters. One component because
// they share the search text; the topic cards sit between them as `children`.

import { useRef, useState } from 'react';
import Link from 'next/link';
import { searchFaq } from '@/data/help-faq';
import { FaqItem } from './FaqItem';

export function HelpTopics({ children }: { children: React.ReactNode }) {
  const [query, setQuery] = useState('');
  const results = useRef<HTMLDivElement>(null);

  const groups = searchFaq(query);
  const count = groups.reduce((total, group) => total + group.items.length, 0);

  // The questions are below the fold, so Search takes the reader to them.
  const onSearch = (event: React.FormEvent) => {
    event.preventDefault();
    results.current?.scrollIntoView({ block: 'start' });
  };

  return (
    <>
      <section className="hero">
        <div>
          <div className="eyebrow">We&apos;re here to help</div>
          <h1>HOW CAN WE<br />HELP YOU<span style={{ color: '#ff7d68' }}>?</span></h1>
          <p>Questions about your bookings, payments or sessions? Find quick answers below or reach out to our support team.</p>
          <form className="search" role="search" onSubmit={onSearch}>
            <input
              id="faqSearch"
              type="search"
              value={query}
              maxLength={80}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search help topics, e.g. booking, refund, trainer..."
              aria-label="Search help topics"
              aria-controls="faqGrid"
            />
            <button id="searchBtn" type="submit" aria-label="Search">⌕</button>
          </form>
        </div>
        <div className="heroart"><div className="helpbubble"><span>?</span></div></div>
      </section>

      {children}

      <div className="sectiontitle" ref={results}>
        <div>
          <h2>Frequently asked questions</h2>
          <p>Quick answers to the most common questions.</p>
        </div>
        <span className="status" role="status">
          {count === 1 ? '1 question' : `${count} questions`}
        </span>
      </div>

      <section className="faqgrid" id="faqGrid">
        {groups.map((group) => (
          <div className="faqgroup" key={group.title}>
            <h3><span className="faqicon">{group.icon}</span> {group.title}</h3>
            {group.items.map((faq) => <FaqItem faq={faq} key={faq.id} />)}
          </div>
        ))}
        {count === 0 && (
          <div className="faqgroup faqnone">
            <h3>Nothing found for “{query.trim()}”</h3>
            <p>Try another word, or <Link href="/support-tickets">send us a message</Link>.</p>
            <button className="btn light" type="button" onClick={() => setQuery('')}>
              Show all questions
            </button>
          </div>
        )}
      </section>
    </>
  );
}
