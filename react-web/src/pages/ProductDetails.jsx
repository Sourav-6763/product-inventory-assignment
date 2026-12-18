import { Link, useNavigate, useParams } from 'react-router-dom';
import useFetch from '../hooks/useFetch';
import { products, categories, errorText } from '../services/api';
import { useToast } from '../context/Toast';
import { Message, Badge } from '../components/ui';
import { money } from '../utils/format';

export default function ProductDetails() {
  const { id } = useParams();
  const prod = useFetch(products.one, id);
  const cats = useFetch(categories.all);
  const navigate = useNavigate();
  const notify = useToast();

  async function handleDelete() {
    if (!window.confirm('Delete this product?')) return;
    try {
      await products.remove(id);
      notify('Product deleted');
      navigate('/products');
    } catch (e) {
      notify(errorText(e), 'error');
    }
  }

  const loading = prod.loading || cats.loading;
  const error = prod.error || cats.error;
  if (loading || error) return <Message loading={loading} error={error} />;

  const p = prod.data;
  const category = cats.data.find((c) => c.id === p.categoryId);

  return (
    <article className="card">
      {p.image ? <img src={p.image} alt={p.name} /> : <p>No image</p>}
      <h1>{p.name}</h1>
      <Badge value={p.status} />
      <p>SKU: {p.sku}</p>
      <p>Category: {category ? category.name : ''}</p>
      <p>{p.description}</p>
      <p>Price: {money(p.price)}</p>
      <p>Available: {p.quantity}</p>
      <div className="row">
        <Link className="button" to="edit">Edit</Link>
        <button className="danger" onClick={handleDelete}>Delete</button>
      </div>
    </article>
  );
}
