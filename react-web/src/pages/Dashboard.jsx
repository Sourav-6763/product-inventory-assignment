import { Link } from 'react-router-dom';
import useFetch from '../hooks/useFetch';
import { products, categories } from '../services/api';
import { Message, Table } from '../components/ui';
import { LOW_STOCK, money } from '../utils/format';

function ProductList({ title, rows }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      {rows.length === 0 ? <p>Nothing to show.</p> : (
        <Table head={['Name', 'SKU', 'Quantity']}>
          {rows.map((p) => (
            <tr key={p.id}>
              <td><Link to={`/products/${p.id}`}>{p.name}</Link></td>
              <td>{p.sku}</td>
              <td>{p.quantity}</td>
            </tr>
          ))}
        </Table>
      )}
    </section>
  );
}

export default function Dashboard() {
  const prods = useFetch(products.all);
  const cats = useFetch(categories.all);

  if (prods.loading || cats.loading || prods.error || cats.error) {
    return <Message loading={prods.loading || cats.loading} error={prods.error || cats.error} />;
  }

  const items = prods.data;
  const lowStock = items.filter((p) => p.quantity <= LOW_STOCK);
  const totalItems = items.reduce((sum, p) => sum + p.quantity, 0);
  const totalValue = items.reduce((sum, p) => sum + p.price * p.quantity, 0);
  const recent = items.slice(-5).reverse();

  return (
    <>
      <h1>Dashboard</h1>
      <div className="grid">
        <div className="card">🏷️ Total products<h2>{items.length}</h2></div>
        <div className="card">🗂️ Categories<h2>{cats.data.length}</h2></div>
        <div className="card">📦 Inventory items<h2>{totalItems}</h2></div>
        <div className="card">⚠️ Low stock<h2>{lowStock.length}</h2></div>
        <div className="card">💰 Inventory value<h2>{money(totalValue)}</h2></div>
      </div>
      <ProductList title="Recent products" rows={recent} />
      <ProductList title="Low stock products" rows={lowStock} />
    </>
  );
}
