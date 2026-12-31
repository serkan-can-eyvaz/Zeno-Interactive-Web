/** First focusable element on the page — lets keyboard users jump over the header. */
export function SkipLink({
  label,
  targetId = 'main-content',
}: {
  label: string;
  targetId?: string;
}) {
  return (
    <a href={`#${targetId}`} className="skip-link">
      {label}
    </a>
  );
}
