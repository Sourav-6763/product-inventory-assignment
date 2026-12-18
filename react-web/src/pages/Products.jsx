import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import useFetch from '../hooks/useFetch';
import { products, categories } from '../services/api';
import { Message, Table, Badge } from '../components/ui';
import { money } from '../utils/format';

export default function Products() {
  const prods = useFetch(products.all);
  const cats = useFetch(categories.all);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  const items = prods.data || [];
  const categoryList = cats.data || [];


  const shown = useMemo(() => {
    return items.filter((p) => {
      const nameMatches = p.name.toLowerCase().includes(search.toLowerCase());
      const categoryMatches = category === '' || p.categoryId === Number(category);
      return nameMatches && categoryMatches;
    });
  }, [items, search, category]);

  function categoryName(id) {
    const found = categoryList.find((c) => c.id === id);
    return found ? found.name : '';
  }

  return (
    <>
      <header>
        <h1>Products</h1>
        <Link className="button" to="new">Add product</Link>
      </header>
      <div className="row">
        <input placeholder="Search by name" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {categoryList.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <Message loading={prods.loading} error={prods.error} empty={!prods.loading && !prods.error && shown.length === 0 && 'No products found.'} />
      {shown.length > 0 && (
        <Table head={['Name', 'SKU', 'Category', 'Price', 'Qty', 'Status']}>
          {shown.map((p) => (
            <tr key={p.id}>
              <td><Link to={String(p.id)}>{p.name}</Link></td>
              <td>{p.sku}</td>
              <td>{categoryName(p.categoryId)}</td>
              <td>{money(p.price)}</td>
              <td>{p.quantity}</td>
              <td><Badge value={p.status} /></td>
            </tr>
          ))}
        </Table>
      )}
    </>
  );
}
