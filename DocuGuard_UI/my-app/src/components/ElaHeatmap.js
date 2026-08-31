export default function ElaHeatmap({ originalPreview, elaB64, title = 'ELA Analysis' }) {
  return (
    <div className="space-y-4 pt-2">
      <h4 className="text-sm font-bold text-surface-900 uppercase tracking-wider">{title}</h4>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-surface-500 text-center uppercase tracking-wider">Original</p>
          {originalPreview ? (
            <img src={originalPreview} alt="Original" className="w-full h-40 object-cover rounded-xl border border-surface-200 shadow-sm" />
          ) : (
            <div className="w-full h-40 rounded-xl border border-surface-200 bg-surface-50 flex items-center justify-center text-surface-400 text-sm font-medium">No preview</div>
          )}
        </div>
        <div className="space-y-2">
          <p className="text-xs font-semibold text-surface-500 text-center uppercase tracking-wider">Heatmap</p>
          {elaB64 ? (
            <img src={elaB64} alt="ELA Heatmap" className="w-full h-40 object-cover rounded-xl border border-surface-200 shadow-sm" />
          ) : (
            <div className="w-full h-40 rounded-xl border border-surface-200 bg-surface-50 flex items-center justify-center text-surface-400 text-sm font-medium flex-col gap-2">
              <svg className="w-6 h-6 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              Processing...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
