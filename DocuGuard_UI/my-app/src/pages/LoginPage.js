import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';
import { useAuth } from '../context/AuthContext';
import GoogleLoginButton from '../components/GoogleLoginButton';

export default function LoginPage() {
  const [email, setEmail] = useState('superadmin@docuguard.local');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { currentUser, isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  // Redirect after auth resolves
  useEffect(() => {
    if (!authLoading && currentUser) {
      if (isAdmin) {
        navigate('/admin', { replace: true });
      } else {
        navigate('/admin/pending', { replace: true });
      }
    }
  }, [currentUser, isAdmin, authLoading, navigate]);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // Redirect handled by useEffect above
    } catch (err) {
      setError(err.message.replace('Firebase: ', '').replace(/\(auth.*\)/, '').trim());
      setLoading(false);
    }
  };
  
  if (authLoading) return (
    <div className="min-h-screen bg-surface-50 flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-surface-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-brand-200 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-blob"></div>
        <div className="absolute top-40 -left-40 w-96 h-96 bg-trust-200 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-blob animation-delay-2000"></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white border border-surface-200 rounded-2xl mb-5 shadow-soft">
            <svg className="w-8 h-8 text-brand-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <h1 className="text-3xl font-black text-surface-900 tracking-tight">DocuGuard <span className="text-brand-600">Admin</span></h1>
          <p className="text-surface-500 mt-2 text-sm font-medium">Authorized Personnel Only — Staff Access Portal</p>
        </div>
        
        <div className="bg-white rounded-2xl border border-surface-200 shadow-soft p-8 sm:p-10">
          <GoogleLoginButton onError={setError} />
          
          <div className="flex items-center my-6">
            <div className="flex-1 h-px bg-surface-200" />
            <span className="px-4 text-xs font-semibold text-surface-400 tracking-wider">OR EMAIL</span>
            <div className="flex-1 h-px bg-surface-200" />
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-surface-600 mb-1.5">Email Address</label>
              <input
                type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@institution.edu" required
                className="w-full px-4 py-3 bg-surface-50 border border-surface-200 rounded-xl text-surface-900 placeholder-surface-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-surface-600 mb-1.5">Password</label>
              <input
                type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••" required
                className="w-full px-4 py-3 bg-surface-50 border border-surface-200 rounded-xl text-surface-900 placeholder-surface-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all text-sm"
              />
            </div>
            {error && (
              <div className="bg-rose-50 text-rose-600 text-sm border border-rose-200 rounded-xl px-4 py-3 flex items-start gap-2">
                <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                <p>{error}</p>
              </div>
            )}
            <button
              type="submit" disabled={loading}
              className="w-full py-3.5 mt-1 bg-brand-600 hover:bg-brand-700 disabled:bg-surface-200 disabled:text-surface-400 text-white font-bold rounded-xl transition-all flex items-center justify-center"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : 'Sign In'}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-surface-400 mt-6">
          Not an admin?{' '}
          <a href="/" className="text-brand-600 font-semibold hover:underline">Go to Certificate Verification →</a>
        </p>
      </div>
    </div>
  );
}
