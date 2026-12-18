import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useFetch from '../hooks/useFetch';
import { products, categories, errorText } from '../services/api';
import { useToast } from '../context/Toast';
import { Message } from '../components/ui';

const blank = { name: '', sku: '', categoryId: '', description: '', price: '', quantity: 0, image: '', status: 'ACTIVE' };
const getBlank = async () => blank; 

export default function ProductForm() {
  const { id } = useParams(); 
  const product = useFetch(id ? products.one : getBlank, id);
  const cats = useFetch(categories.all);
  const [form, setForm] = useState(blank);
  const [problem, setProblem] = useState('');
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const notify = useToast();

  useEffect(() => {
    if (product.data) setForm(product.data);
  }, [product.data]);

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function pickImage(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2000000) {
      setProblem('Image must be under 2 MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setForm((old) => ({ ...old, image: reader.result }));
    reader.readAsDataURL(file);
  }

 
  function validate() {
    if (!form.name.trim()) return 'Product name is required';
    if (!form.sku.trim()) return 'SKU is required';
    if (!form.categoryId) return 'Select a category';
    if (!(Number(form.price) > 0)) return 'Price must be greater than zero';
    if (!Number.isInteger(Number(form.quantity)) || Number(form.quantity) < 0) return 'Quantity must be a whole number, 0 or more';
    return '';
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const issue = validate();
    setProblem(issue);
    if (issue) return;
    setSaving(true);
    try {
      await products.save(form);
      notify('Product saved');
      navigate('/products');
    } catch (err) {
      setProblem(errorText(err));
      setSaving(false);
    }
  }

  const loading = product.loading || cats.loading;
  const error = product.error || cats.error;
  if (loading || error) return <Message loading={loading} error={error} />;

  return (
    <>
      <h1>{id ? 'Edit product' : 'Add product'}</h1>
      <form className="card" onSubmit={handleSubmit} noValidate>
        {id && <p>Product ID: {id}</p>}
        <label className="field">Product name *
          <input name="name" value={form.name} onChange={change} />
        </label>
        <label className="field">SKU code *
          <input name="sku" value={form.sku} onChange={change} />
        </label>
        <label className="field">Category
          <select name="categoryId" value={form.categoryId} onChange={change}>
            <option value="">Select</option>
            {cats.data.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <label className="field">Description
          <textarea name="description" value={form.description} onChange={change} />
        </label>
        <label className="field">Price (₹)
          <input name="price" type="number" step="0.01" value={form.price} onChange={change} />
        </label>
        <label className="field">Available quantity
          <input name="quantity" type="number" value={form.quantity} onChange={change} />
        </label>
        <label className="field">Product image
          <input type="file" accept="image/*" onChange={pickImage} />
        </label>
        <label className="field">Status
          <select name="status" value={form.status} onChange={change}>
            <option>ACTIVE</option>
            <option>INACTIVE</option>
          </select>
        </label>
        {problem && <p className="error-text" role="alert">{problem}</p>}
        <button disabled={saving}>{saving ? 'Saving…' : 'Save product'}</button>
      </form>
    </>
  );
}
