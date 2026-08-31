export default function VerdictBadge({ verdict, size = 'large' }) {
  const config = {
    Authentic: { bg: 'bg-trust-50', border: 'border-trust-200', text: 'text-trust-600', icon: '✅', label: 'AUTHENTIC' },
    Uncertain: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-600', icon: '⚠️', label: 'UNCERTAIN' },
    Forged: { bg: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-600', icon: '❌', label: 'FORGED' },
  };
  const c = config[verdict] || config.Uncertain;
  return (
    <div className={`${c.bg} border ${c.border} rounded-2xl p-6 text-center shadow-sm`}>
      <div className="text-4xl mb-2">{c.icon}</div>
      <div className={`text-2xl font-black tracking-widest ${c.text}`}>{c.label}</div>
    </div>
  );
}
