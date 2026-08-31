import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../../firebase';
import { signOut } from 'firebase/auth';
import { useAuth } from '../../context/AuthContext';

export default function PendingApproval() {
  const navigate = useNavigate();
  const { currentUser, isAdmin, refreshAuth, loading } = useAuth();

  useEffect(() => {
    if (!loading && isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [isAdmin, loading, navigate]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  const handleCheckStatus = async () => {
    await refreshAuth();
  };

  return (
    <div className="min-h-screen bg-surface-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-amber-100 rounded-full mix-blend-multiply filter blur-3xl opacity-60"></div>
        <div className="absolute bottom-20 -left-40 w-96 h-96 bg-brand-100 rounded-full mix-blend-multiply filter blur-3xl opacity-60"></div>
      </div>

      <div className="w-full max-w-lg relative z-10">
        <div className="bg-white rounded-3xl border border-surface-200 shadow-soft p-10 text-center">
          {/* Icon */}
          <div className="inline-flex items-center justify-center w-20 h-20 bg-amber-50 border-2 border-amber-100 rounded-full mb-6">
            <svg className="w-10 h-10 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>

          <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-5">
            <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse" />
            Pending Approval
          </div>
          
          <h1 className="text-2xl font-black text-surface-900 mb-3">Account Created Successfully</h1>
          
          <div className="bg-surface-50 border border-surface-100 rounded-2xl p-4 mb-6 text-left">
            <div className="flex items-center gap-3">
              {currentUser?.photoURL ? (
                <img src={currentUser.photoURL} alt="" className="w-10 h-10 rounded-full border-2 border-surface-200" />
              ) : (
                <div className="w-10 h-10 bg-brand-100 rounded-full flex items-center justify-center text-brand-700 font-bold">
                  {currentUser?.email?.[0]?.toUpperCase()}
                </div>
              )}
              <div>
                <p className="text-sm font-bold text-surface-900">{currentUser?.displayName || 'New User'}</p>
                <p className="text-xs text-surface-500">{currentUser?.email}</p>
              </div>
            </div>
          </div>

          <p className="text-surface-500 text-sm leading-relaxed mb-8">
            Your account is ready, but you need administrator approval to access the dashboard. 
            Contact your system administrator or click <strong className="text-surface-900">Check Status</strong> after they approve you.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-3">
            <button 
              onClick={handleCheckStatus}
              disabled={loading}
              className="flex-1 py-3 bg-brand-600 hover:bg-brand-700 disabled:bg-surface-200 disabled:text-surface-400 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
              )}
              Check Status
            </button>
            <button 
              onClick={handleLogout}
              className="flex-1 py-3 bg-white border border-surface-200 hover:bg-surface-50 text-surface-700 font-bold rounded-xl transition-all"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
