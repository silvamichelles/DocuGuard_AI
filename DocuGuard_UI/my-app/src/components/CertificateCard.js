import { API_BASE } from "../api";

const CATEGORY_COLORS = {
  university_degree: { bg: "bg-brand-50", text: "text-brand-700", border: "border-brand-200", dot: "bg-brand-500" },
  government: { bg: "bg-trust-50", text: "text-trust-700", border: "border-trust-200", dot: "bg-trust-500" },
  medical: { bg: "bg-rose-50", text: "text-rose-700", border: "border-rose-200", dot: "bg-rose-500" },
  license: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200", dot: "bg-amber-500" },
};

export default function CertificateCard({ cert, onSelect }) {
  const col = CATEGORY_COLORS[cert.category] || { bg: "bg-surface-100", text: "text-surface-600", border: "border-surface-200", dot: "bg-surface-400" };

  return (
    <div className="group bg-white rounded-2xl border border-surface-200 overflow-hidden shadow-soft hover:shadow-lift hover:-translate-y-1 transition-all duration-300 flex flex-col">
      <div className="relative h-40 bg-surface-100 overflow-hidden">
        {cert.thumbnail_url ? (
          <img
            src={`${API_BASE}${cert.thumbnail_url}`}
            alt={cert.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <svg className="w-14 h-14 text-surface-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
        )}
        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm border border-surface-200 text-surface-600 text-xs font-bold px-2 py-1 rounded-lg shadow-sm">
          {cert.scan_count || 0} verified
        </div>
      </div>
      <div className="p-4 flex-1 flex flex-col gap-3">
        <div>
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${col.bg} ${col.text} ${col.border} mb-2`}>
            <span className={`w-1.5 h-1.5 rounded-full ${col.dot}`} />
            {(cert.category || "other").replace(/_/g, " ")}
          </span>
          <h3 className="font-bold text-surface-900 text-sm leading-snug line-clamp-2">{cert.name}</h3>
          {cert.issuer && <p className="text-surface-400 text-xs mt-1 font-medium truncate">{cert.issuer}</p>}
        </div>
        <button
          onClick={onSelect}
          className="mt-auto w-full py-2.5 bg-brand-600 hover:bg-brand-700 active:scale-[0.98] text-white text-sm font-bold rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
          Verify Against This
        </button>
      </div>
    </div>
  );
}
