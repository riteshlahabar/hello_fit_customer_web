// Said above the results when a link names something we no longer offer. It
// reuses the booking strip's look: the design has no notice of its own here.

export function SearchNotice({ notices }: { notices: string[] }) {
  if (notices.length === 0) return null;

  return (
    <section className="container booking-context" role="status">
      <div>
        {notices.map((notice) => (
          <strong key={notice}>{notice}</strong>
        ))}
      </div>
    </section>
  );
}
