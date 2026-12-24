'use client';

// One field of the hero search: the design's free-text input, the live
// suggestions under it, and the line that says when the text matched nothing.

import type { RefObject } from 'react';

export function HeroSearchField({
  id,
  listId,
  icon,
  label,
  placeholder,
  value,
  options,
  error,
  inputRef,
  onChange,
  onEnter,
}: {
  id: string;
  listId: string;
  icon: string;
  label: string;
  placeholder: string;
  value: string;
  options: { id: string; label: string }[];
  error?: string;
  inputRef: RefObject<HTMLInputElement | null>;
  onChange: (value: string) => void;
  onEnter: () => void;
}) {
  return (
    <div className={error ? 'search-field invalid' : 'search-field'}>
      <span className="field-icon">{icon}</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <label htmlFor={id}>{label}</label>
        <input
          id={id}
          ref={inputRef}
          type="text"
          list={listId}
          placeholder={placeholder}
          value={value}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}Error` : undefined}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') onEnter();
          }}
        />
        {/* A datalist, not a select: the design ships a free-text field, and
            this adds the live options without changing it. */}
        <datalist id={listId}>
          {options.map((option) => (
            <option key={option.id} value={option.label} />
          ))}
        </datalist>
        {error ? (
          <small className="search-error" id={`${id}Error`} role="alert">
            {error}
          </small>
        ) : null}
      </div>
    </div>
  );
}
