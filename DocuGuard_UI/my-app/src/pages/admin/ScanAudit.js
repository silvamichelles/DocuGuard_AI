import { useState, useEffect } from 'react';
import api from '../../api';
import NavBar from '../../components/NavBar';

export default function ScanAudit() {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/admin/scans').then(res => {
      setScans(res.data);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  const getVerdictStyle = (v) => {
    if (v === 'Authentic') return 'bg-emerald-500/20 text-emerald-400';
    if (v === 'Forged') return 'bg-rose-500/20 text-rose-400';
    return 'bg-amber-500/20 text-amber-400';
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <NavBar />
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-white mb-6">Scan Audit Log</h1>
        
        {loading ? (
          <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div></div>
        ) : (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-800/50 text-slate-400 uppercase text-xs">
                  <tr>
                    <th className="px-6 py-4">User</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">File / Template</th>
                    <th className="px-6 py-4">Verdict</th>
                    <th className="px-6 py-4">CNN Conf</th>
                    <th className="px-6 py-4">SSIM Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {scans.map(s => (
                    <tr key={s.id} className="hover:bg-slate-800/30">
                      <td className="px-6 py-4">
                        <p className="font-medium text-white">{s.user_email}</p>
                      </td>
                      <td className="px-6 py-4 text-slate-400">
                        {new Date(s.created_at).toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-slate-300 font-medium truncate max-w-[150px]" title={s.filename}>{s.filename}</p>
                        <p className="text-xs text-slate-500">{s.certificate_name || 'General Scan'}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${getVerdictStyle(s.final_verdict)}`}>
                          {s.final_verdict}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-300">
                        {(s.cnn_confidence * 100).toFixed(1)}%
                      </td>
                      <td className="px-6 py-4 text-slate-300">
                        {s.ssim_score !== null ? `${(s.ssim_score * 100).toFixed(1)}%` : 'N/A'}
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
