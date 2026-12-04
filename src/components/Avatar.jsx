import { LogoMark } from './Logo.jsx';

/** Backwards-compatible alias: the brand mark used in header, hero and footer. */
export default function BrandMark({ size = 24 }) {
  return <LogoMark size={size} />;
}
