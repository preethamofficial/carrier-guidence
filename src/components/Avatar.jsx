/** Small CFT mark used in the header, hero badge and footer. */
export default function BrandMark({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill="#0f172a" />
      <path d="M16 6l2.6 7.4L26 16l-7.4 2.6L16 26l-2.6-7.4L6 16l7.4-2.6z" fill="#93c5fd" />
      <circle cx="16" cy="16" r="2.4" fill="#fff" />
    </svg>
  );
}
