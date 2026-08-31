import { useState, useEffect } from 'react';
import api from '../api';
import NavBar from '../components/NavBar';

export default function HistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/history').then(res => {
      setHistory(res.data);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  const getVerdictStyle = (v) => {
    if (v === 'Authentic') return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
    if (v === 'Forged') return 'bg-rose-500/20 text-rose-400 border-rose-500/30';
    return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <NavBar />
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-white mb-6">Scan History</h1>
        
        {loading ? (
          <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div></div>
        ) : history.length > 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-800/50 text-slate-400 uppercase text-xs">
                  <tr>
                    <th className="px-6 py-4 font-medium">Date</th>
                    <th className="px-6 py-4 font-medium">Filename</th>
                    <th className="px-6 py-4 font-medium">Template</th>
                    <th className="px-6 py-4 font-medium">Verdict</th>
                    <th className="px-6 py-4 font-medium">CNN Conf.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {history.map(item => (
                    <tr key={item.id} className="hover:bg-slate-800/30 transition">
                      <td className="px-6 py-4 text-slate-300">{new Date(item.created_at).toLocaleDateString()} {new Date(item.created_at).toLocaleTimeString()}</td>
                      <td className="px-6 py-4 font-medium text-white">{item.filename}</td>
                      <td className="px-6 py-4 text-slate-400">{item.certificate_name || 'General Scan'}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getVerdictStyle(item.final_verdict)}`}>
                          {item.final_verdict}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-300">{(item.cnn_confidence * 100).toFixed(1)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
           <div className="text-center py-20 bg-slate-900/50 rounded-3xl border border-slate-800">
             <p className="text-slate-400">No scan history found.</p>
           </div>
        )}
      </div>
    </div>
  );
}
