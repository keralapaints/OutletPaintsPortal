// The company logo lives in client/public/logo.png. Replace that file to change it.
const LOGO_SRC = `${import.meta.env.BASE_URL}logo.png`;

/** The company logo on a white plate. `height` is the logo's height in pixels. */
export default function BrandMark({ height = 60, alt = 'Kerala Paints' }) {
  return (
    <span className="brandplate">
      <img src={LOGO_SRC} alt={alt} style={{ height }} />
    </span>
  );
}
