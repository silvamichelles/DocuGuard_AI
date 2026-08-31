import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api";
import NavBar from "../components/NavBar";
import CertificateCard from "../components/CertificateCard";

export default function Dashboard() {
  const [certs, setCerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/api/certificates")
      .then(res => { setCerts(res.data.certificates || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const categories = ["all", ...Array.from(new Set(certs.map(c => c.category).filter(Boolean)))];

  const filteredCerts = certs.filter(c => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.issuer || "").toLowerCase().includes(search.toLowerCase());
    const matchCat = category === "all" || c.category === category;
    return matchSearch && matchCat;
  });

  const handleSelect = (cert) => {
    const params = new URLSearchParams({
      cert_id: cert.id,
      cert_name: cert.name,
      cert_thumb: cert.thumbnail_url || "",
      cert_orig: cert.original_url || "",
    });
    navigate(`/scan?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-surface-50 font-sans">
      <NavBar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white border-b border-surface-200">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-32 -right-32 w-96 h-96 bg-brand-100 rounded-full mix-blend-multiply filter blur-3xl opacity-60" />
          <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-trust-100 rounded-full mix-blend-multiply filter blur-3xl opacity-60" />
        </div>
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <div className="inline-flex items-center gap-2 bg-brand-50 border border-brand-200 text-brand-700 text-xs font-bold uppercase tracking-widest px-4 py-2 rounded-full mb-6">
            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            AI-Powered Certificate Verification
          </div>
          <h1 className="text-5xl md:text-6xl font-black text-surface-900 leading-tight tracking-tight mb-6">
            Is Your Certificate<br />
            <span className="text-brand-600">Real or Forged?</span>
          </h1>
          <p className="text-xl text-surface-500 max-w-2xl mx-auto mb-8 font-medium">
            Select a certificate type below, upload your copy, and our 3-model AI ensemble will verify it against the original in seconds.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm font-semibold text-surface-400">
            <span className="flex items-center gap-2">
              <svg className="w-5 h-5 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
              3 AI Models Vote
            </span>
            <span className="flex items-center gap-2">
              <svg className="w-5 h-5 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
              No Login Required
            </span>
            <span className="flex items-center gap-2">
              <svg className="w-5 h-5 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              Instant Results
            </span>
          </div>
        </div>
      </section>

      {/* Certificate Library */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-surface-900">Certificate Library</h2>
            <p className="text-surface-500 mt-1">Select the type of certificate you want to verify</p>
          </div>
          <div className="text-sm font-semibold text-surface-400">
            {filteredCerts.length} template{filteredCerts.length !== 1 ? "s" : ""} available
          </div>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <svg className="w-5 h-5 absolute left-4 top-3.5 text-surface-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search by name or institution..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-white border border-surface-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all text-sm text-surface-900 placeholder-surface-400"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold capitalize border transition-all ${
                  category === cat
                    ? "bg-brand-600 text-white border-brand-600 shadow-sm"
                    : "bg-white text-surface-600 border-surface-200 hover:border-brand-300 hover:text-brand-600"
                }`}
              >
                {cat === "all" ? "All Types" : cat.replace(/_/g, " ")}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-surface-200 overflow-hidden animate-pulse">
                <div className="h-40 bg-surface-100" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-surface-200 rounded w-3/4" />
                  <div className="h-3 bg-surface-100 rounded w-1/2" />
                  <div className="h-8 bg-surface-100 rounded-lg w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredCerts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredCerts.map(cert => (
              <CertificateCard key={cert.id} cert={cert} onSelect={() => handleSelect(cert)} />
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-white rounded-3xl border border-dashed border-surface-300">
            <div className="w-16 h-16 bg-surface-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-surface-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-surface-900 mb-1">No certificates found</h3>
            <p className="text-surface-500">Try a different search or ask your institution to add certificates.</p>
          </div>
        )}
      </section>

      {/* How It Works */}
      <section className="bg-white border-t border-surface-200 py-16">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-black text-surface-900 mb-12">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: "1", icon: "M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10", title: "Pick Certificate Type", desc: "Browse the library and select the type of certificate you want to verify." },
              { step: "2", icon: "M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12", title: "Upload Your Copy", desc: "Drag and drop or browse to upload your certificate photo (JPG/PNG)." },
              { step: "3", icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z", title: "Get AI Verdict", desc: "3 independent AI models vote. 2/3 majority determines authentic or forged." },
            ].map(item => (
              <div key={item.step} className="flex flex-col items-center">
                <div className="w-14 h-14 bg-brand-50 border border-brand-200 rounded-2xl flex items-center justify-center mb-4 shadow-sm">
                  <svg className="w-7 h-7 text-brand-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                  </svg>
                </div>
                <div className="text-xs font-black text-brand-500 uppercase tracking-widest mb-2">Step {item.step}</div>
                <h3 className="text-lg font-bold text-surface-900 mb-2">{item.title}</h3>
                <p className="text-surface-500 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-surface-200 bg-white py-8">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link to="/login" className="flex items-center gap-2.5 group" title="Staff Portal">
            <div className="w-6 h-6 bg-brand-600 rounded-lg flex items-center justify-center group-hover:bg-brand-700 transition-colors">
              <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <span className="text-sm font-bold text-surface-500 group-hover:text-surface-700 transition-colors">DocuGuard AI</span>
          </Link>
          <p className="text-xs text-surface-400 font-medium text-center">
            AI-powered certificate verification. Results are indicative and should be confirmed by an authorized officer.
          </p>
          {/* Empty spacer to maintain layout since we moved the login link to the logo */}
          <div className="w-20 hidden sm:block"></div>
        </div>
      </footer>
    </div>
  );
}
