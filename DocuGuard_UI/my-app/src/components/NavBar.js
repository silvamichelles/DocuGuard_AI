import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
  const { currentUser, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-surface-200 shadow-[0_1px_0_rgba(0,0,0,0.05)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-brand-600 rounded-xl flex items-center justify-center shadow-sm">
            <svg className="w-4.5 h-4.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <span className="font-black text-surface-900 text-lg tracking-tight">DocuGuard <span className="text-brand-600">AI</span></span>
        </Link>

        {/* Nav Links */}
        <nav className="hidden md:flex items-center gap-1">
          <Link to="/" className="px-4 py-2 text-sm font-semibold text-surface-600 hover:text-brand-600 hover:bg-brand-50 rounded-xl transition-all">
            Certificate Library
          </Link>
          {isAdmin && (
            <>
              <Link to="/admin" className="px-4 py-2 text-sm font-semibold text-surface-600 hover:text-brand-600 hover:bg-brand-50 rounded-xl transition-all">
                Dashboard
              </Link>
              <Link to="/admin/certificates" className="px-4 py-2 text-sm font-semibold text-surface-600 hover:text-brand-600 hover:bg-brand-50 rounded-xl transition-all">
                Manage Certs
              </Link>
              <Link to="/admin/users" className="px-4 py-2 text-sm font-semibold text-surface-600 hover:text-brand-600 hover:bg-brand-50 rounded-xl transition-all">
                Admins
              </Link>
            </>
          )}
        </nav>

        {/* Auth */}
        <div className="flex items-center gap-3">
          {currentUser ? (
            <div className="flex items-center gap-3">
              {isAdmin && (
                <span className="hidden sm:flex items-center gap-1.5 bg-brand-50 border border-brand-200 text-brand-700 text-xs font-black uppercase tracking-wider px-3 py-1.5 rounded-full">
                  <span className="w-1.5 h-1.5 bg-brand-500 rounded-full" />
                  Admin
                </span>
              )}
              <div className="flex items-center gap-2">
                {currentUser.photoURL ? (
                  <img src={currentUser.photoURL} alt="" className="w-8 h-8 rounded-full border-2 border-surface-200 shadow-sm" />
                ) : (
                  <div className="w-8 h-8 bg-brand-100 rounded-full flex items-center justify-center text-brand-700 font-bold text-sm">
                    {currentUser.email?.[0]?.toUpperCase()}
                  </div>
                )}
                <span className="hidden sm:block text-sm font-semibold text-surface-700 max-w-[120px] truncate">
                  {currentUser.displayName || currentUser.email}
                </span>
              </div>
              <button onClick={handleLogout} className="text-sm text-surface-400 hover:text-surface-700 font-semibold transition-all hover:bg-surface-100 px-3 py-1.5 rounded-xl">
                Sign Out
              </button>
            </div>
          ) : null}
          {/* No visible login button for public users — admin login is in footer */}
        </div>
      </div>
    </header>
  );
}
