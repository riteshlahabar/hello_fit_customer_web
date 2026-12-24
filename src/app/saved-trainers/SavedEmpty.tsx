// The design's `.empty` panel: everything this page says instead of cards.

import Link from 'next/link';

export function SavedEmpty({
  title,
  text,
  action,
}: {
  title: string;
  text?: string;
  action?: { label: string; href?: string; onClick?: () => void };
}) {
  return (
    <div className="empty" role="status">
      <div className="big">♡</div>
      <h3>{title}</h3>
      {text ? <p>{text}</p> : null}
      {action?.href ? (
        <Link className="btn primary" href={action.href}>
          {action.label}
        </Link>
      ) : null}
      {action?.onClick ? (
        <button type="button" className="btn primary" onClick={action.onClick}>
          {action.label}
        </button>
      ) : null}
    </div>
  );
}
