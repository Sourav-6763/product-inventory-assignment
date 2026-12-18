import { useState } from 'react';
import useFetch from '../hooks/useFetch';
import { inventory, errorText } from '../services/api';
import { useToast } from '../context/Toast';
import { Message, Table } from '../components/ui';
import { LOW_STOCK } from '../utils/format';

export default function Inventory() {
  const { data, loading, error, reload } = useFetch(inventory.get);
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('');
  const notify = useToast();

  async function adjust(type) {
    try {
      await inventory.adjust({ productId, type, quantity });
      notify('Stock updated');
      setQuantity('');
      reload();
    } catch (e) {
      notify(errorText(e), 'error');
    }
  }

  if (loading || error) return <Message loading={loading} error={error} />;

  const selected = data.products.find((p) => p.id === Number(productId));
  const lowStock = data.products.filter((p) => p.quantity <= LOW_STOCK);

  return (
    <>
      <h1>Inventory</h1>
      <div className="card">
        <div className="row">
          <select value={productId} onChange={(e) => setProductId(e.target.value)}>
            <option value="">Select product</option>
            {data.products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <input type="number" min="1" placeholder="Quantity" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
          <button onClick={() => adjust('IN')}>Add stock</button>
          <button className="danger" onClick={() => adjust('OUT')}>Reduce stock</button>
        </div>
        {selected && <p>SKU: {selected.sku} | Available: {selected.quantity}</p>}
      </div>

      <section className="card">
        <h2>Low stock</h2>
        {lowStock.length === 0 && <p>No low-stock products.</p>}
        {lowStock.map((p) => <p key={p.id}>{p.name}: {p.quantity} left</p>)}
      </section>

      <h2>Stock movement history</h2>
      {data.movements.length === 0 ? <p className="state">No stock movements yet.</p> : (
        <Table head={['Date', 'Product', 'Type', 'Qty', 'Balance']}>
          {data.movements.map((m) => (
            <tr key={m.id}>
              <td>{new Date(m.date).toLocaleString()}</td>
              <td>{m.name}</td>
              <td>{m.type}</td>
              <td>{m.quantity}</td>
              <td>{m.balance}</td>
            </tr>
          ))}
        </Table>
      )}
    </>
  );
}
