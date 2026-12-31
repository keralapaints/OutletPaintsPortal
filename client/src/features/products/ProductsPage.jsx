import { useState } from 'react';
import { productsApi } from '../../api/index.js';
import PageHeader from '../../components/layout/PageHeader.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Panel from '../../components/ui/Panel.jsx';
import { EmptyState, ErrorNotice, Loading } from '../../components/ui/States.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { cx, formatPoints } from '../../utils/format.js';
import ProductFormModal from './ProductFormModal.jsx';

export default function ProductsPage() {
  const products = useFetch(() => productsApi.list({ includeInactive: true }), []);
  // null: closed, 'new': adding, otherwise the product being edited
  const [editing, setEditing] = useState(null);

  const closeAndReload = () => {
    setEditing(null);
    products.reload();
  };

  const list = products.data || [];
  const nextSortOrder = list.reduce((highest, product) => Math.max(highest, product.sortOrder || 0), 0) + 10;

  return (
    <>
      <PageHeader
        title="Products and points"
        description="The points each pack earns. Changes apply to points entered from now on; submitted entries keep the points they were saved with."
      >
        <Button variant="primary" icon="plus" onClick={() => setEditing('new')}>
          Add product
        </Button>
      </PageHeader>

      {products.error && <ErrorNotice message={products.error} onRetry={products.reload} />}
      {!products.error && !products.ready && <Loading />}

      {products.ready && list.length === 0 && (
        <Panel>
          <EmptyState
            title="No products yet"
            action={
              <Button variant="primary" icon="plus" onClick={() => setEditing('new')}>
                Add your first product
              </Button>
            }
          >
            Add each product with its pack sizes and the points a pack earns.
          </EmptyState>
        </Panel>
      )}

      {products.ready && list.length > 0 && (
        <div className="chipgrid">
          {list.map((product) => (
            <article key={product._id} className={cx('chip chip--static', !product.isActive && 'chip--retired')}>
              <div className="chip__band" style={{ backgroundColor: product.color }} />
              <div className="chip__head">
                <h2 className="chip__name">{product.name}</h2>
                {!product.isActive && <Badge>Deactivated</Badge>}
              </div>
              <dl className="chip__rates">
                {product.packs.map((pack) => (
                  <div key={pack._id} className="chip__rate">
                    <dt>{pack.label}</dt>
                    <dd>
                      {formatPoints(pack.points)} <span className="muted">{pack.points === 1 ? 'point' : 'points'}</span>
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="chip__foot">
                <Button size="sm" icon="edit" onClick={() => setEditing(product)}>
                  Edit points
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}

      {editing && (
        <ProductFormModal
          product={editing === 'new' ? null : editing}
          nextSortOrder={nextSortOrder}
          onClose={() => setEditing(null)}
          onSaved={closeAndReload}
        />
      )}
    </>
  );
}
