import { useState, useEffect } from "react";
import api from "../../api";
import NavBar from "../../components/NavBar";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviting, setInviting] = useState(false);

  const fetchUsers = () => {
    setLoading(true);
    api.get("/api/admin/users").then(res => {
      setUsers(res.data.users || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setInviting(true);
    try {
      const res = await api.post("/api/admin/users/invite", { email: inviteEmail.trim() });
      alert(res.data.message);
      setInviteEmail("");
      fetchUsers();
    } catch (err) {
      alert("Failed to invite: " + (err.response?.data?.error || err.message));
    }
    setInviting(false);
  };

  const toggleAdmin = async (uid) => {
    if (!window.confirm("Change this user's admin privileges?")) return;
    try {
      await api.put(`/api/admin/users/${uid}/toggle-admin`);
      fetchUsers();
    } catch (err) {
      alert("Failed to update status: " + (err.response?.data?.error || err.message));
    }
  };

  return (
    <div className="min-h-screen bg-surface-50">
      <NavBar />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-black text-surface-900">Manage Admins</h1>
            <p className="text-surface-500 font-medium mt-1">Invite new administrators or manage existing users</p>
          </div>
          
          <form onSubmit={handleInvite} className="flex gap-2 w-full md:w-auto">
            <input 
              type="email" 
              required
              placeholder="admin@institution.edu" 
              value={inviteEmail}
              onChange={e => setInviteEmail(e.target.value)}
              className="bg-white border border-surface-200 rounded-xl px-4 py-2.5 text-sm text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 shadow-sm flex-1 md:w-64"
            />
            <button 
              type="submit" 
              disabled={inviting}
              className="bg-brand-600 hover:bg-brand-700 disabled:bg-surface-200 disabled:text-surface-400 text-white font-bold px-5 py-2.5 rounded-xl shadow-sm transition-all whitespace-nowrap flex items-center gap-2"
            >
              {inviting ? "Inviting..." : <><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg> Add Admin</>}
            </button>
          </form>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div></div>
        ) : (
          <div className="bg-white border border-surface-200 rounded-3xl shadow-soft overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface-50 text-surface-400 uppercase text-xs font-black tracking-wider border-b border-surface-200">
                  <tr>
                    <th className="px-6 py-4">User</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Joined / Last Seen</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-100">
                  {users.map(u => (
                    <tr key={u.id} className="hover:bg-surface-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-bold text-surface-900">{u.display_name || "Unknown"}</div>
                        <div className="text-xs text-surface-500">{u.email}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold border ${u.is_admin ? "bg-trust-50 text-trust-700 border-trust-200" : "bg-surface-100 text-surface-600 border-surface-200"}`}>
                          {u.is_admin ? "Admin" : "User"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-surface-500">
                        <div><span className="font-semibold text-surface-700">Joined:</span> {new Date(u.created_at).toLocaleDateString()}</div>
                        <div><span className="font-semibold text-surface-700">Seen:</span> {new Date(u.last_seen).toLocaleDateString()}</div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => toggleAdmin(u.id)} 
                          className={`font-bold text-xs uppercase tracking-wide hover:underline ${u.is_admin ? "text-rose-500 hover:text-rose-700" : "text-brand-600 hover:text-brand-700"}`}
                        >
                          {u.is_admin ? "Revoke Admin" : "Make Admin"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
