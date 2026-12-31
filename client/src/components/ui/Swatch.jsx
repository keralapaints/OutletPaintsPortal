/** A small paint chip in the product's colour. */
export default function Swatch({ color, size = 'md' }) {
  return <span className={`swatch swatch--${size}`} style={{ backgroundColor: color }} aria-hidden="true" />;
}
