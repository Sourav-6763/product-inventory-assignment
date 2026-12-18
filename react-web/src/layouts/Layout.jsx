import { NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
export default function Layout() {
  const navigate = useNavigate();
  if (!sessionStorage.getItem('user')) return <Navigate to="/login" />;
  const logout = () => { sessionStorage.clear(); navigate('/login'); };
  return (
    <div className="shell">
      <nav>
        <strong>📦 Stockroom</strong>
        {[['/', '📊 Dashboard'], ['/products', '🏷️ Products'], ['/categories', '🗂️ Categories'], ['/inventory', '🔄 Inventory']]
          .map(([to, label]) => <NavLink key={to} to={to} end={to === '/'}>{label}</NavLink>)}
        <button onClick={logout}>Log out</button>
      </nav>
      <main><Outlet /></main>
    </div>
  );
}
