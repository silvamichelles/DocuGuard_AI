import { useLocation, useNavigate, Link } from "react-router-dom";
import NavBar from "../components/NavBar";
import { API_BASE } from "../api";

function VerdictBadge({ verdict }) {
  const map = {
    Forged:    { bg: "bg-rose-100", text: "text-rose-700", dot: "bg-rose-500" },
    Authentic: { bg: "bg-trust-100", text: "text-trust-700", dot: "bg-trust-500" },
    Uncertain: { bg: "bg-amber-100", text: "text-amber-700", dot: "bg-amber-500" },
    Error:     { bg: "bg-surface-100", text: "text-surface-600", dot: "bg-surface-400" },
  };
  const s = map[verdict] || map.Error;
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${s.bg} ${s.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
      {verdict}
    </span>
  );
}

function ModelVoteCard({ model, confidence, verdict }) {
  const isForged = verdict === "Forged";
  const isError = verdict === "Error";
  const isUncertain = verdict === "Uncertain";
  const color = isForged ? "rose" : isError ? "surface" : isUncertain ? "amber" : "trust";
  return (
    <div className={`rounded-2xl border p-5 flex flex-col items-center gap-3 bg-${color}-50 border-${color}-200`}>
      <div className={`w-12 h-12 rounded-full bg-${color}-100 flex items-center justify-center shadow-sm`}>
        {isForged ? (
          <svg className="w-6 h-6 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
        ) : isError ? (
          <svg className="w-6 h-6 text-surface-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
        ) : isUncertain ? (
          <svg className="w-6 h-6 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
        ) : (
          <svg className="w-6 h-6 text-trust-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
        )}
      </div>
      <div className="text-center">
        <p className="text-xs font-black text-surface-400 uppercase tracking-widest">{model}</p>
        <VerdictBadge verdict={verdict} />
        {confidence != null && (
          <p className="text-xs text-surface-400 font-semibold mt-1">{(confidence * 100).toFixed(1)}% confidence</p>
        )}
      </div>
    </div>
  );
}

export default function ResultPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { result, preview, certName, certThumb } = location.state || {};

  if (!result) {
    return (
      <div className="min-h-screen bg-surface-50 flex flex-col items-center justify-center gap-4">
        <div className="w-16 h-16 bg-surface-100 rounded-full flex items-center justify-center">
          <svg className="w-8 h-8 text-surface-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
        </div>
        <p className="text-surface-600 font-semibold">No result data found.</p>
        <button onClick={() => navigate("/")} className="px-6 py-3 bg-brand-600 text-white font-bold rounded-xl">Back to Home</button>
      </div>
    );
  }

  const { final_verdict, verdict_reason, ensemble, ssim_score, cnn_ela_heatmap, certificate_checked, processing_time } = result;
  const isForged = final_verdict === "Forged";
  const isAuthentic = final_verdict === "Authentic";

  const verdictConfig = {
    Forged:    { bg: "bg-rose-50", border: "border-rose-200", iconBg: "bg-rose-100", iconColor: "text-rose-500", textColor: "text-rose-700", headline: "Document Appears FORGED" },
    Authentic: { bg: "bg-trust-50", border: "border-trust-200", iconBg: "bg-trust-100", iconColor: "text-trust-500", textColor: "text-trust-700", headline: "Document Appears AUTHENTIC" },
    Uncertain: { bg: "bg-amber-50", border: "border-amber-200", iconBg: "bg-amber-100", iconColor: "text-amber-500", textColor: "text-amber-700", headline: "Result is UNCERTAIN" },
  };
  const vc = verdictConfig[final_verdict] || verdictConfig.Uncertain;

  return (
    <div className="min-h-screen bg-surface-50">
      <NavBar />
      
      {/* Breadcrumb */}
      <div className="bg-white border-b border-surface-200">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-2 text-sm">
          <Link to="/" className="text-surface-400 hover:text-brand-600 font-medium transition-colors">Certificate Library</Link>
          <svg className="w-4 h-4 text-surface-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          <Link to={-1} className="text-surface-400 hover:text-brand-600 font-medium transition-colors">Upload & Verify</Link>
          <svg className="w-4 h-4 text-surface-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          <span className="text-brand-600 font-bold">Results</span>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">

        {/* MAIN VERDICT CARD */}
        <div className={`rounded-3xl border-2 p-8 text-center ${vc.bg} ${vc.border}`}>
          <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-5 ${vc.iconBg} shadow-soft`}>
            {isForged ? (
              <svg className={`w-12 h-12 ${vc.iconColor}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
            ) : isAuthentic ? (
              <svg className={`w-12 h-12 ${vc.iconColor}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
            ) : (
              <svg className={`w-12 h-12 ${vc.iconColor}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            )}
          </div>
          <h1 className={`text-4xl font-black tracking-tight mb-3 ${vc.textColor}`}>{vc.headline}</h1>
          <p className="text-surface-600 text-base font-medium max-w-2xl mx-auto mb-5">{verdict_reason}</p>
          <div className="flex flex-wrap items-center justify-center gap-4 text-sm font-semibold text-surface-500">
            <span className="flex items-center gap-1.5">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
              Checked against: <strong className="text-surface-800">{certificate_checked || certName}</strong>
            </span>
            <span className="flex items-center gap-1.5">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              Analysis time: <strong className="text-surface-800">{processing_time}s</strong>
            </span>
          </div>
          {!isAuthentic && (
            <div className={`mt-5 inline-flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-xl border ${isForged ? "bg-rose-100 text-rose-700 border-rose-200" : "bg-amber-100 text-amber-700 border-amber-200"}`}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              {isForged ? "This result should be reported to the issuing institution." : "Manual review by an authorized officer is recommended."}
            </div>
          )}
        </div>

        {/* 3-MODEL VOTING BREAKDOWN */}
        {ensemble && (
          <div className="bg-white rounded-3xl border border-surface-200 shadow-soft p-6 sm:p-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-surface-900">AI Voting Breakdown</h2>
                <p className="text-sm text-surface-500 font-medium mt-0.5">3 independent models — 2/3 majority wins</p>
              </div>
              <span className={`px-4 py-1.5 rounded-full text-sm font-black border ${
                ensemble.votes_forged >= 2 ? "bg-rose-50 text-rose-600 border-rose-200" : "bg-trust-50 text-trust-600 border-trust-200"
              }`}>
                {ensemble.vote_summary}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-4 mb-6">
              {ensemble.model_results.map(m => (
                <ModelVoteCard key={m.model} model={m.model} confidence={m.confidence} verdict={m.verdict} />
              ))}
            </div>
            <div className="space-y-2 bg-surface-50 rounded-2xl p-4">
              <div className="flex justify-between text-sm font-bold">
                <span className="text-surface-700">Average Forgery Probability</span>
                <span className="text-surface-900">{ensemble.avg_confidence_percent}</span>
              </div>
              <div className="h-3 bg-surface-200 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-1000 ${ensemble.votes_forged >= 2 ? "bg-gradient-to-r from-rose-400 to-rose-600" : "bg-gradient-to-r from-trust-400 to-trust-600"}`}
                  style={{ width: `${(ensemble.avg_confidence * 100).toFixed(1)}%` }}
                />
              </div>
              <p className="text-xs text-surface-400 font-medium">Score above 50% = Forged. Score below 50% = Authentic.</p>
            </div>
          </div>
        )}

        {/* VISUAL ANALYSIS */}
        <div className="bg-white rounded-3xl border border-surface-200 shadow-soft p-6 sm:p-8">
          <h2 className="text-xl font-bold text-surface-900 mb-6">Visual Analysis</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {certThumb && (
              <div className="space-y-3">
                <p className="text-xs font-black text-surface-400 uppercase tracking-widest flex items-center gap-2">
                  <span className="w-2 h-2 bg-trust-500 rounded-full" />
                  Original Template
                </p>
                <img src={`${API_BASE}${certThumb}`} alt="Original" className="w-full h-52 object-contain rounded-2xl border border-surface-200 bg-surface-50 p-2" />
              </div>
            )}
            {preview && (
              <div className="space-y-3">
                <p className="text-xs font-black text-surface-400 uppercase tracking-widest flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${isForged ? "bg-rose-500" : "bg-trust-500"}`} />
                  Your Submitted Document
                </p>
                <img src={preview} alt="Uploaded" className="w-full h-52 object-contain rounded-2xl border border-surface-200 bg-surface-50 p-2" />
              </div>
            )}
          </div>

          {/* ELA Heatmap */}
          {cnn_ela_heatmap && (
            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-black text-surface-400 uppercase tracking-widest flex items-center gap-2">
                  <span className="w-2 h-2 bg-amber-500 rounded-full" />
                  Error Level Analysis (ELA) Heatmap
                </p>
                <span className="text-xs text-surface-400 font-medium">Bright areas = potential tampering</span>
              </div>
              <img
                src={`data:image/png;base64,${cnn_ela_heatmap}`}
                alt="ELA Heatmap"
                className="w-full h-52 object-contain rounded-2xl border border-amber-200 bg-amber-50 p-2"
              />
            </div>
          )}

          {/* SSIM Score */}
          {ssim_score != null && (
            <div className="mt-6 bg-surface-50 rounded-2xl border border-surface-200 p-5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-sm font-bold text-surface-900">Structural Similarity Index (SSIM)</p>
                  <p className="text-xs text-surface-500 font-medium mt-0.5">Measures how closely your document matches the original structure</p>
                </div>
                <span className={`text-lg font-black ${ssim_score >= 0.8 ? "text-trust-600" : ssim_score >= 0.6 ? "text-amber-600" : "text-rose-600"}`}>
                  {(ssim_score * 100).toFixed(1)}%
                </span>
              </div>
              <div className="h-3 bg-surface-200 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-1000 ${ssim_score >= 0.8 ? "bg-trust-500" : ssim_score >= 0.6 ? "bg-amber-500" : "bg-rose-500"}`}
                  style={{ width: `${(ssim_score * 100).toFixed(1)}%` }}
                />
              </div>
              <p className="text-xs text-surface-400 font-medium mt-2">
                {ssim_score >= 0.8 ? "✓ High structural match with original template" : ssim_score >= 0.6 ? "⚠ Moderate match — some differences detected" : "✗ Low structural match — document differs significantly from original"}
              </p>
            </div>
          )}
        </div>

        {/* ACTIONS */}
        <div className="flex flex-col sm:flex-row justify-center gap-4 pb-4">
          <button
            onClick={() => navigate("/")}
            className="px-8 py-3.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-2xl transition-all shadow-sm flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
            Verify Another Certificate
          </button>
          <button
            onClick={() => window.print()}
            className="px-8 py-3.5 bg-white border border-surface-200 hover:bg-surface-50 text-surface-700 font-bold rounded-2xl transition-all shadow-sm flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
            Print / Save Report
          </button>
        </div>
      </div>
    </div>
  );
}