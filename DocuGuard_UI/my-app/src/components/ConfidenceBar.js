export default function ConfidenceBar({ value, label, type = 'cnn' }) {
  // type: 'cnn' (high = bad) or 'ssim' (high = good)
  const pct = Math.round((value || 0) * 100);
  const getColor = () => {
    if (type === 'ssim') {
      if (pct >= 80) return 'bg-gradient-to-r from-trust-500 to-green-400';
      if (pct >= 60) return 'bg-gradient-to-r from-amber-500 to-yellow-400';
      return 'bg-gradient-to-r from-rose-500 to-red-400';
    } else {
      if (pct <= 40) return 'bg-gradient-to-r from-trust-500 to-green-400';
      if (pct <= 60) return 'bg-gradient-to-r from-amber-500 to-yellow-400';
      return 'bg-gradient-to-r from-rose-500 to-red-400';
    }
  };
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="text-surface-600 font-medium">{label}</span>
        <span className="font-bold text-surface-900">{pct}%</span>
      </div>
      <div className="h-2.5 bg-surface-200 rounded-full overflow-hidden shadow-inner">
        <div
          className={`h-full rounded-full transition-all duration-1000 ease-out ${getColor()}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
