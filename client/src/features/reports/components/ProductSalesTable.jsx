import { Fragment } from 'react';
import Swatch from '../../../components/ui/Swatch.jsx';
import { formatPercent, formatPoints } from '../../../utils/format.js';

/** Product-wise sales: quantity and points for each pack size, with each product's share. */
export default function ProductSalesTable({ products, totalPoints }) {
  const sold = products.filter((product) => product.quantity > 0);

  if (sold.length === 0) {
    return <p className="muted">No sales have been entered for this period.</p>;
  }

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Pack</th>
            <th className="num">Quantity</th>
            <th className="num">Points</th>
            <th className="num">Share of points</th>
          </tr>
        </thead>
        <tbody>
          {sold.map((product) => (
            <Fragment key={product.productId}>
              {product.packs.map((pack, index) => (
                <tr key={pack.packId} className={index === 0 ? 'table__group-start' : undefined}>
                  {index === 0 && (
                    <th scope="rowgroup" rowSpan={product.packs.length} className="table__product">
                      <Swatch color={product.color} />
                      {product.name}
                    </th>
                  )}
                  <td>{pack.label}</td>
                  <td className="num">{formatPoints(pack.quantity)}</td>
                  <td className="num">{formatPoints(pack.points)}</td>
                  {index === 0 && (
                    <td className="num" rowSpan={product.packs.length}>
                      {formatPercent(totalPoints > 0 ? (product.points / totalPoints) * 100 : null)}
                    </td>
                  )}
                </tr>
              ))}
            </Fragment>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colSpan={2}>
              All products
            </th>
            <td className="num">{formatPoints(sold.reduce((sum, product) => sum + product.quantity, 0))}</td>
            <td className="num">{formatPoints(totalPoints)}</td>
            <td className="num">{totalPoints > 0 ? '100%' : '–'}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
