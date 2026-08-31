import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../api";
import NavBar from "../../components/NavBar";
import { useAuth } from "../../context/AuthContext";

function StatCard({ title, value, icon, colorClass, loading }) {
  return (
    <div className="bg-white border border-surface-200 rounded-2xl p-6 shadow-soft hover:shadow-lift transition-all">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${colorClass}`}>
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={icon} />
        </svg>
      </div>
      {loading ? (
        <div className="h-9 w-16 bg-surface-100 rounded animate-pulse mb-2" />
      ) : (
        <p className="text-3xl font-black text-surface-900 mb-1">{value ?? 0}</p>
      )}
      <p className="text-xs font-bold text-surface-400 uppercase tracking-wider">{title}</p>
    </div>
  );
}

function VerdictBadge({ verdict }) {
  const map = {
    Forged:    "bg-rose-100 text-rose-700",
    Authentic: "bg-trust-100 text-trust-700",
    Uncertain: "bg-amber-100 text-amber-700",
  };
  return (
    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-black ${map[verdict] || "bg-surface-100 text-surface-600"}`}>
      {verdict}
    </span>
  );
}

export default function AdminDashboard() {
  const { currentUser } = useAuth();
  const [stats, setStats] = useState({ certs: 0, scans: 0, forgeries: 0, users: 0 });
  const [recentScans, setRecentScans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/api/admin/users"),
      api.get("/api/admin/certificates"),
      api.get("/api/admin/scans?per_page=5"),
    ]).then(([u, c, s]) => {
      const users = u.data?.users || [];
      const certs = c.data?.certificates || [];
      const scansData = s.data?.scans || [];
      const total = s.data?.total || scansData.length;
      const forgeries = scansData.filter(sc => sc.final_verdict === "Forged").length;
      setStats({ users: users.length, certs: certs.length, scans: total, forgeries });
      setRecentScans(scansData.slice(0, 5));
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const firstName = currentUser?.displayName?.split(" ")[0] || "Admin";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="min-h-screen bg-surface-50">
      <NavBar />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="mb-8">
          <p className="text-sm font-semibold text-surface-400 mb-1">{greeting},</p>
          <h1 className="text-3xl font-black text-surface-900">{firstName} 👋</h1>
          <p className="text-surface-500 font-medium mt-1">Here's your DocuGuard overview</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard loading={loading} title="Certificates" value={stats.certs} icon="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" colorClass="bg-brand-50 text-brand-600" />
          <StatCard loading={loading} title="Total Verifications" value={stats.scans} icon="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" colorClass="bg-trust-50 text-trust-600" />
          <StatCard loading={loading} title="Forgeries Detected" value={stats.forgeries} icon="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" colorClass="bg-rose-50 text-rose-600" />
          <StatCard loading={loading} title="Registered Users" value={stats.users} icon="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" colorClass="bg-amber-50 text-amber-600" />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          
          {/* Quick Actions */}
          <div className="lg:col-span-1 space-y-3">
            <h2 className="text-sm font-black text-surface-400 uppercase tracking-wider mb-4">Quick Actions</h2>
            {[
              { to: "/admin/certificates", icon: "M12 4v16m8-8H4", iconBg: "bg-brand-50 text-brand-600", hoverBorder: "hover:border-brand-300", title: "Upload Certificate", desc: "Add original templates" },
              { to: "/admin/scans", icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2", iconBg: "bg-trust-50 text-trust-600", hoverBorder: "hover:border-trust-300", title: "Scan Audit Log", desc: "Review verifications" },
              { to: "/admin/users", icon: "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z", iconBg: "bg-amber-50 text-amber-600", hoverBorder: "hover:border-amber-300", title: "Manage Admins", desc: "Approve & invite staff" },
            ].map(item => (
              <Link
                key={item.to}
                to={item.to}
                className={`group bg-white border border-surface-200 ${item.hoverBorder} hover:shadow-lift rounded-2xl p-4 transition-all flex items-center gap-4 shadow-soft`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${item.iconBg}`}>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-surface-900 text-sm">{item.title}</p>
                  <p className="text-xs text-surface-400 font-medium">{item.desc}</p>
                </div>
                <svg className="w-4 h-4 text-surface-300 group-hover:translate-x-1 group-hover:text-brand-500 transition-all flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              </Link>
            ))}
          </div>

          {/* Recent Scans */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-black text-surface-400 uppercase tracking-wider">Recent Verifications</h2>
              <Link to="/admin/scans" className="text-xs font-bold text-brand-600 hover:text-brand-700 transition-colors">View all &rarr;</Link>
            </div>
            <div className="bg-white border border-surface-200 rounded-2xl shadow-soft overflow-hidden">
              {loading ? (
                <div className="divide-y divide-surface-100">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="flex items-center gap-4 p-4 animate-pulse">
                      <div className="w-8 h-8 bg-surface-100 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3 bg-surface-100 rounded w-3/4" />
                        <div className="h-2 bg-surface-100 rounded w-1/2" />
                      </div>
                      <div className="h-5 w-16 bg-surface-100 rounded-full" />
                    </div>
                  ))}
                </div>
              ) : recentScans.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-12 h-12 bg-surface-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <svg className="w-6 h-6 text-surface-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                  </div>
                  <p className="text-sm font-bold text-surface-900 mb-1">No verifications yet</p>
                  <p className="text-xs text-surface-400 font-medium">Scans will appear here once users start verifying</p>
                </div>
              ) : (
                <div className="divide-y divide-surface-100">
                  {recentScans.map(scan => (
                    <div key={scan.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-surface-50 transition-colors">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${scan.final_verdict === "Forged" ? "bg-rose-100" : scan.final_verdict === "Uncertain" ? "bg-amber-100" : "bg-trust-100"}`}>
                        {scan.final_verdict === "Forged" ? (
                          <svg className="w-4 h-4 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
                        ) : scan.final_verdict === "Uncertain" ? (
                          <svg className="w-4 h-4 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        ) : (
                          <svg className="w-4 h-4 text-trust-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-surface-900 truncate">{scan.certificate_name || scan.filename}</p>
                        <p className="text-xs text-surface-400 font-medium">{scan.email || "Public user"} &bull; {new Date(scan.timestamp).toLocaleString()}</p>
                      </div>
                      <VerdictBadge verdict={scan.final_verdict} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}