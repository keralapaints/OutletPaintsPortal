import { formatPoints } from '../../utils/format.js';

/** Points earned by each product this month, as bars in the product's own colour. */
export default function ProductMix({ products }) {
  const sold = products.filter((product) => product.points > 0).sort((a, b) => b.points - a.points);
  const peak = sold[0]?.points || 1;

  if (sold.length === 0) {
    return <p className="muted">Nothing has been entered this month yet.</p>;
  }

  return (
    <ul className="mix">
      {sold.map((product) => (
        <li key={product.productId} className="mix__row">
          <span className="mix__name">{product.name}</span>
          <span className="mix__track">
            <span className="mix__bar" style={{ width: `${Math.max((product.points / peak) * 100, 2)}%`, backgroundColor: product.color }} />
          </span>
          <span className="mix__value">{formatPoints(product.points)}</span>
        </li>
      ))}
    </ul>
  );
}
