import { useState, useCallback } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { useDropzone } from "react-dropzone";
import api, { API_BASE } from "../api";
import NavBar from "../components/NavBar";

export default function ScanPage() {
  const [searchParams] = useSearchParams();
  const certId = searchParams.get("cert_id");
  const certName = searchParams.get("cert_name");
  const certThumb = searchParams.get("cert_thumb");

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const onDrop = useCallback(acceptedFiles => {
    if (acceptedFiles?.length) {
      const f = acceptedFiles[0];
      setFile(f);
      setPreview(URL.createObjectURL(f));
      setError(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { "image/*": [".jpeg", ".jpg", ".png"] }, maxFiles: 1
  });

  const handleScan = async () => {
    if (!file || !certId) return;
    setLoading(true);
    setError(null);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("certificate_id", certId);

    // Simulated progress messages for non-IT users
    const steps = [
      "Uploading document securely...",
      "Running Error Level Analysis...",
      "Model 1 of 3 analysing...",
      "Model 2 of 3 analysing...",
      "Model 3 of 3 analysing...",
      "Comparing with original...",
      "Finalizing verdict...",
    ];
    let stepIdx = 0;
    setStatusMsg(steps[0]);
    const interval = setInterval(() => {
      stepIdx = Math.min(stepIdx + 1, steps.length - 1);
      setStatusMsg(steps[stepIdx]);
    }, 1200);

    try {
      const res = await api.post("/api/predict", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      clearInterval(interval);
      navigate("/result", { state: { result: res.data, preview, certName, certThumb } });
    } catch (err) {
      clearInterval(interval);
      const msg = err.response?.data?.error || "Analysis failed. Please try again.";
      setError(msg);
      setStatusMsg("");
      setLoading(false);
    }
  };

  // Guard: no cert selected
  if (!certId) {
    return (
      <div className="min-h-screen bg-surface-50">
        <NavBar />
        <div className="max-w-2xl mx-auto px-4 py-20 text-center">
          <div className="w-16 h-16 bg-amber-50 border border-amber-200 rounded-full flex items-center justify-center mx-auto mb-5">
            <svg className="w-8 h-8 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h1 className="text-2xl font-black text-surface-900 mb-3">No Certificate Selected</h1>
          <p className="text-surface-500 mb-8 font-medium">Please go back and select a certificate type to verify against.</p>
          <Link to="/" className="px-8 py-3.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl transition-all inline-flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            Choose a Certificate
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-50">
      <NavBar />
      
      {/* Progress Breadcrumb */}
      <div className="bg-white border-b border-surface-200">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-2 text-sm">
          <Link to="/" className="text-surface-400 hover:text-brand-600 font-medium transition-colors">Certificate Library</Link>
          <svg className="w-4 h-4 text-surface-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          <span className="text-brand-600 font-bold">Upload & Verify</span>
          <svg className="w-4 h-4 text-surface-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          <span className="text-surface-300 font-medium">Results</span>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Selected Certificate Banner */}
        <div className="mb-6 bg-white border border-brand-200 rounded-2xl p-5 flex items-center gap-4 shadow-soft">
          {certThumb ? (
            <img src={`${API_BASE}${certThumb}`} alt={certName} className="w-16 h-16 rounded-xl object-cover border border-surface-200 shadow-sm flex-shrink-0" />
          ) : (
            <div className="w-16 h-16 bg-brand-50 rounded-xl flex items-center justify-center flex-shrink-0 border border-brand-100">
              <svg className="w-8 h-8 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-xs font-black text-brand-600 uppercase tracking-widest mb-0.5">Verifying Against</p>
            <p className="text-lg font-bold text-surface-900 truncate">{certName}</p>
            <p className="text-xs text-surface-400 font-medium">Upload your copy — our 3 AI models will compare it</p>
          </div>
          <Link to="/" className="flex-shrink-0 text-sm text-surface-400 hover:text-surface-700 font-semibold flex items-center gap-1 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            Change
          </Link>
        </div>

        <div className="bg-white rounded-3xl border border-surface-200 shadow-soft p-8 sm:p-10">
          <h2 className="text-2xl font-bold text-surface-900 mb-1">Upload Your Document</h2>
          <p className="text-surface-500 mb-8 font-medium text-sm">Take a clear, flat photo of your certificate. Avoid shadows, glare, or cropping.</p>

          {/* Dropzone */}
          <div
            {...getRootProps()}
            className={`relative border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-300 ${
              isDragActive ? "border-brand-500 bg-brand-50 scale-[1.01]" : "border-surface-300 hover:border-brand-400 hover:bg-surface-50 bg-white"
            }`}
          >
            <input {...getInputProps()} />
            {preview ? (
              <div className="space-y-4">
                <img src={preview} alt="Preview" className="max-h-64 mx-auto rounded-xl shadow-md border border-surface-200" />
                <p className="text-brand-600 font-semibold text-sm flex items-center justify-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                  Click or drag to replace image
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="w-20 h-20 bg-brand-50 border border-brand-100 rounded-full flex items-center justify-center mx-auto shadow-sm">
                  <svg className="w-10 h-10 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
                </div>
                <div>
                  <p className="text-lg font-semibold text-surface-800">Drag & drop your certificate here</p>
                  <p className="text-sm text-surface-400 mt-1">Supports JPG, PNG — up to 10MB</p>
                </div>
                <span className="inline-block bg-white border border-surface-200 text-surface-600 text-sm font-semibold px-5 py-2 rounded-xl shadow-sm hover:border-brand-300 transition-all">Browse Files</span>
              </div>
            )}
          </div>

          {error && (
            <div className="mt-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl px-5 py-4 text-sm font-medium flex items-start gap-2">
              <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              {error}
            </div>
          )}

          <button
            onClick={handleScan}
            disabled={!file || loading}
            className="w-full mt-6 py-4 bg-brand-600 hover:bg-brand-700 disabled:bg-surface-100 disabled:text-surface-400 disabled:cursor-not-allowed text-white text-base font-bold rounded-2xl transition-all flex items-center justify-center gap-3 shadow-sm disabled:shadow-none"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin flex-shrink-0" />
                <span className="truncate">{statusMsg || "Analyzing..."}</span>
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                Verify Certificate Now
              </>
            )}
          </button>

          {!file && (
            <p className="text-center text-xs text-surface-400 mt-3 font-medium">Please upload your certificate image to continue</p>
          )}
        </div>
      </div>
    </div>
  );
}