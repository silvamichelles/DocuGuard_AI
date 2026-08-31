import { useState, useEffect, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import api, { API_BASE } from "../../api";
import NavBar from "../../components/NavBar";

export default function CertificateManager() {
  const [certs, setCerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({ name: "", category: "", issuer: "", description: "" });
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);

  const fetchCerts = () => {
    setLoading(true);
    api.get("/api/admin/certificates").then(res => {
      setCerts(res.data.certificates || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { fetchCerts(); }, []);

  const onDrop = useCallback(acc => {
    if (acc?.length) {
      setFile(acc[0]);
      setFilePreview(URL.createObjectURL(acc[0]));
    }
  }, []);
  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, maxFiles: 1, accept: { "image/*": [] } });

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!file) return alert("Please upload an image of the original certificate");
    if (!formData.name.trim()) return alert("Certificate name is required");
    if (!formData.category.trim()) return alert("Category is required");
    setSubmitting(true);
    const data = new FormData();
    data.append("file", file);
    data.append("name", formData.name);
    data.append("category", formData.category);
    data.append("issuer", formData.issuer);
    data.append("description", formData.description);
    try {
      await api.post("/api/admin/certificates", data);
      setShowForm(false);
      setFile(null);
      setFilePreview(null);
      setFormData({ name: "", category: "", issuer: "", description: "" });
      fetchCerts();
    } catch (err) {
      alert("Failed to upload certificate: " + (err.response?.data?.error || err.message));
    }
    setSubmitting(false);
  };

  const toggleActive = async (id, current) => {
    try {
      await api.put(`/api/admin/certificates/${id}`, { is_active: !current });
      fetchCerts();
    } catch { alert("Failed to update"); }
  };

  const deleteCert = async (id) => {
    if (!window.confirm("Delete this certificate template?")) return;
    try {
      await api.delete(`/api/admin/certificates/${id}`);
      fetchCerts();
    } catch { alert("Failed to delete"); }
  };

  return (
    <div className="min-h-screen bg-surface-50">
      <NavBar />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black text-surface-900">Certificate Templates</h1>
            <p className="text-surface-500 font-medium mt-1">Upload original certificates that users will verify against</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className={`flex items-center gap-2 px-5 py-2.5 font-bold rounded-xl transition-all shadow-sm ${showForm ? "bg-surface-200 text-surface-700" : "bg-brand-600 hover:bg-brand-700 text-white"}`}
          >
            {showForm ? (
              <><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg> Cancel</>
            ) : (
              <><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg> Upload Original</>
            )}
          </button>
        </div>

        {/* Upload Form */}
        {showForm && (
          <form onSubmit={handleCreate} className="bg-white border border-surface-200 rounded-3xl p-8 mb-8 shadow-soft">
            <h2 className="text-xl font-bold text-surface-900 mb-6 flex items-center gap-2">
              <div className="w-8 h-8 bg-brand-50 border border-brand-200 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-brand-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              </div>
              Upload New Certificate Template
            </h2>
            <div className="grid md:grid-cols-2 gap-5 mb-6">
              <div>
                <label className="block text-sm font-bold text-surface-700 mb-1.5">Certificate Name *</label>
                <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                  placeholder="e.g. Bachelor of Computer Science"
                  className="w-full bg-surface-50 border border-surface-200 rounded-xl px-4 py-3 text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all" />
              </div>
              <div>
                <label className="block text-sm font-bold text-surface-700 mb-1.5">Category * <span className="text-surface-400 font-normal">(any text)</span></label>
                <input required type="text" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}
                  placeholder="e.g. university_degree, government, medical"
                  className="w-full bg-surface-50 border border-surface-200 rounded-xl px-4 py-3 text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all" />
              </div>
              <div>
                <label className="block text-sm font-bold text-surface-700 mb-1.5">Issuing Institution</label>
                <input type="text" value={formData.issuer} onChange={e => setFormData({...formData, issuer: e.target.value})}
                  placeholder="e.g. University of Colombo"
                  className="w-full bg-surface-50 border border-surface-200 rounded-xl px-4 py-3 text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all" />
              </div>
              <div>
                <label className="block text-sm font-bold text-surface-700 mb-1.5">Description</label>
                <input type="text" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
                  placeholder="Optional description"
                  className="w-full bg-surface-50 border border-surface-200 rounded-xl px-4 py-3 text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all" />
              </div>
            </div>
            
            <div {...getRootProps()} className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${isDragActive ? "border-brand-500 bg-brand-50" : "border-surface-300 bg-surface-50 hover:border-brand-400"}`}>
              <input {...getInputProps()} />
              {filePreview ? (
                <div className="space-y-3">
                  <img src={filePreview} alt="Preview" className="max-h-48 mx-auto rounded-xl border border-surface-200 shadow-sm" />
                  <p className="text-brand-600 font-semibold text-sm">{file.name} — Click to replace</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="w-14 h-14 bg-brand-50 border border-brand-100 rounded-full flex items-center justify-center mx-auto">
                    <svg className="w-7 h-7 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
                  </div>
                  <p className="text-surface-700 font-semibold">Drag & drop the original certificate image</p>
                  <p className="text-surface-400 text-sm">JPG or PNG — this will be the reference for user verification</p>
                </div>
              )}
            </div>

            <button type="submit" disabled={submitting} className="mt-6 w-full py-3.5 bg-brand-600 hover:bg-brand-700 disabled:bg-surface-200 disabled:text-surface-400 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2">
              {submitting ? (
                <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Uploading...</>
              ) : "Upload & Save Template"}
            </button>
          </form>
        )}

        {/* Certificate Table */}
        {loading ? (
          <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div></div>
        ) : certs.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-3xl border border-dashed border-surface-300">
            <div className="w-16 h-16 bg-surface-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-surface-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            </div>
            <h3 className="text-lg font-bold text-surface-900 mb-1">No certificates yet</h3>
            <p className="text-surface-500">Click "Upload Original" to add the first template.</p>
          </div>
        ) : (
          <div className="bg-white border border-surface-200 rounded-3xl shadow-soft overflow-hidden">
            <div className="px-6 py-4 border-b border-surface-100 flex items-center justify-between">
              <h3 className="font-bold text-surface-900">{certs.length} Certificate Template{certs.length !== 1 ? "s" : ""}</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface-50 text-surface-400 uppercase text-xs font-black tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Certificate</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Verifications</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-100">
                  {certs.map(c => (
                    <tr key={c.id} className="hover:bg-surface-50 transition-colors">
                      <td className="px-6 py-4 flex items-center gap-4">
                        {c.thumbnail_url ? (
                          <img src={`${API_BASE}${c.thumbnail_url}`} className="w-14 h-14 rounded-xl object-cover border border-surface-200 shadow-sm flex-shrink-0" alt="" />
                        ) : (
                          <div className="w-14 h-14 bg-surface-100 rounded-xl flex-shrink-0 flex items-center justify-center border border-surface-200">
                            <svg className="w-6 h-6 text-surface-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-surface-900">{c.name}</p>
                          {c.issuer && <p className="text-xs text-surface-400 font-medium mt-0.5">{c.issuer}</p>}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-block bg-surface-100 border border-surface-200 text-surface-600 text-xs font-bold px-3 py-1 rounded-full capitalize">
                          {(c.category || "").replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${c.is_active ? "bg-trust-50 text-trust-700 border-trust-200" : "bg-rose-50 text-rose-700 border-rose-200"}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${c.is_active ? "bg-trust-500" : "bg-rose-500"}`} />
                          {c.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-bold text-surface-700">{c.scan_count || 0}</td>
                      <td className="px-6 py-4 text-right space-x-3">
                        <button onClick={() => toggleActive(c.id, c.is_active)} className="text-brand-600 hover:text-brand-700 font-bold text-xs uppercase tracking-wide hover:underline">
                          {c.is_active ? "Deactivate" : "Activate"}
                        </button>
                        <button onClick={() => deleteCert(c.id)} className="text-rose-500 hover:text-rose-700 font-bold text-xs uppercase tracking-wide hover:underline">
                          Delete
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
