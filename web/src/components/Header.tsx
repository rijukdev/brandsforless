import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { fetchCart } from '../api/cart';

export function Header() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const { data: cart } = useQuery({
    queryKey: ['cart'],
    queryFn: fetchCart,
    enabled: isAuthenticated,
  });

  const itemCount = cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="border-b border-gray-200">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link to="/" className="text-xl font-bold tracking-tight text-gray-900">
          brandsforless
        </Link>
        <nav className="flex items-center gap-6 text-sm font-medium text-gray-700">
          <Link to="/products" className="hover:text-gray-900">
            Shop
          </Link>
          <Link to="/cart" className="relative hover:text-gray-900">
            Cart
            {itemCount > 0 && (
              <span className="absolute -right-3 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-gray-900 text-xs text-white">
                {itemCount}
              </span>
            )}
          </Link>
          {isAuthenticated ? (
            <>
              <Link to="/orders" className="hover:text-gray-900">
                Orders
              </Link>
              <span className="text-gray-400">Hi, {user?.name}</span>
              <button onClick={handleLogout} className="hover:text-gray-900">
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="hover:text-gray-900">
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
