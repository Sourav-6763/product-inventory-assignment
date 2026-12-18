import { useState } from 'react';
import useFetch from '../hooks/useFetch';
import { categories, errorText } from '../services/api';
import { useToast } from '../context/Toast';
import '../css/Categories.css';

export default function Categories() {
  const { data, loading, error, reload } = useFetch(categories.all);
  const notify = useToast();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('ACTIVE');
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');

  function clearForm() {
    setName('');
    setDescription('');
    setStatus('ACTIVE');
    setEditingId(null);
  }

  function startEdit(category) {
    setName(category.name);
    setDescription(category.description);
    setStatus(category.status);
    setEditingId(category.id);
  }

  async function handleSave(e) {
    e.preventDefault();
    if (name.trim() === '') {
      notify('Category name is required', 'error');
      return;
    }
    try {
      await categories.save({ id: editingId, name, description, status });
      notify('Category saved');
      clearForm();
      reload();
    } catch (err) {
      notify(errorText(err), 'error');
    }
  }

  async function handleDelete(category) {
    if (!window.confirm('Delete ' + category.name + '?')) return;
    try {
      await categories.remove(category.id);
      notify('Category deleted');
      reload();
    } catch (err) {
      notify(errorText(err), 'error');
    }
  }

  if (loading) return <p className="state">Loading…</p>;
  if (error) return <p className="state error-text">{error}</p>;

  const shown = data.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <h1>Categories</h1>

      <form className="card row" onSubmit={handleSave}>
        <input placeholder="Category name" value={name} onChange={(e) => setName(e.target.value)} />
        <input placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option>ACTIVE</option>
          <option>INACTIVE</option>
        </select>
        <button>{editingId ? 'Save changes' : 'Add category'}</button>
        {editingId && <button type="button" onClick={clearForm}>Cancel</button>}
      </form>

      <input placeholder="Search categories" value={search} onChange={(e) => setSearch(e.target.value)} />

      {shown.length === 0 ? (
        <p className="state">No categories found.</p>
      ) : (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Description</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((c) => (
                <tr key={c.id}>
                  <td>{c.id}</td>
                  <td>{c.name}</td>
                  <td>{c.description}</td>
                  <td>{c.status}</td>
                  <td>
                    <button onClick={() => startEdit(c)}>Edit</button>{' '}
                    <button className="danger" onClick={() => handleDelete(c)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}