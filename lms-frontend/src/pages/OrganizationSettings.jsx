import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import {
  Building2,
  ShieldCheck,
  ShieldAlert,
  Save,
  CheckCircle2
} from "lucide-react";

export default function OrganizationSettings({ auth, onUpdate }) {
  const [form, setForm] = useState({
    name: "",
    logoUrl: "",
    primaryColor: "#eab308",
    learningPolicy: "",
    compliancePolicies: "",
    authConfig: {},
    integrations: {},
    billing: {},
    subscription: { plan: "enterprise", status: "active" }
  });

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [activeTab, setActiveTab] = useState("identity");

  const isSuper = auth?.user?.role === "super_admin";
  const isAdmin = auth?.user?.role === "admin";
  const canEdit = isSuper || isAdmin;

  useEffect(() => {
    const fetchOrg = async () => {
      if (!auth?.token) return;
      try {
        setLoading(true);
        const res = await axiosClient.get("/api/organization/current");
        if (res.data) {
          setForm({
            ...form,
            ...res.data
          });
        }
      } catch (err) {
        console.error("Fetch org error", err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrg();
  }, [auth]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canEdit) return;
    setStatus({ type: "", message: "" });
    try {
      setSaving(true);
      const res = await axiosClient.post("/api/organization", form);
      setStatus({ type: "success", message: "Environment updated successfully." });
      setForm({ ...form, ...res.data });

      // Apply branding changes immediately
      if (res.data.primaryColor) {
        document.documentElement.style.setProperty("--primary-color", res.data.primaryColor);

        // Helper to convert hex to rgb for tailwind opacity support
        const hex = res.data.primaryColor.replace('#', '');
        const r = parseInt(hex.substring(0, 2), 16);
        const g = parseInt(hex.substring(2, 4), 16);
        const b = parseInt(hex.substring(4, 6), 16);

        document.documentElement.style.setProperty("--primary-color-rgb", `${r}, ${g}, ${b} `);
        document.documentElement.style.setProperty("--primary-glow", `rgba(${r}, ${g}, ${b}, 0.22)`);
      }

      if (onUpdate) {
        onUpdate();
      }
    } catch (err) {
      setStatus({
        type: "error",
        message: err.response?.data?.message || "Permission mismatch or server error."
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-24">
      <div className="h-10 w-10 border-4 border-brand border-t-transparent rounded-full animate-spin mb-4"></div>
      <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Accessing System Core...</p>
    </div>
  );

  const tabs = [
    { id: "identity", label: "Identity & Branding", icon: Building2, allowed: true },
    { id: "compliance", label: "Policies & Compliance", icon: ShieldCheck, allowed: true },
  ].filter(t => t.allowed);

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-900/40 p-10 rounded-[40px] border border-white/5 backdrop-blur-xl relative overflow-hidden">
        <div className="relative z-10 space-y-2">
          <h1 className="text-4xl font-black text-white tracking-tight">Organization Settings</h1>
          <p className="text-slate-400 font-medium">Manage your organization's core configuration and global standards.</p>
        </div>
        <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-brand/5 to-transparent pointer-events-none"></div>
        {canEdit && (
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="lms-btn-primary !px-10 !py-4 shadow-2xl shadow-brand/30 flex items-center gap-2 group"
          >
            {saving ? "SAVING..." : (
              <>
                <Save size={18} className="group-hover:rotate-12 transition-transform" />
                PUBLISH CHANGES
              </>
            )}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8">
        {/* Navigation Tabs */}
        <div className="space-y-2">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-300 text-sm font-bold
                    ${activeTab === tab.id
                  ? 'bg-brand text-black shadow-xl shadow-brand/20 translate-x-2'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
                }
`}
            >
              <tab.icon size={20} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Form Content */}
        <div className="glass-card !bg-slate-900/60 p-8 md:p-12 relative overflow-hidden border-white/5 min-h-[500px]">
          {status.message && (
            <div className={`mb-8 p-4 rounded-2xl border flex items-center gap-3 animate-in fade-in zoom-in ${status.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-100'
              } `}>
              {status.type === 'success' ? <CheckCircle2 size={20} /> : <ShieldAlert size={20} />}
              <span className="text-sm font-black uppercase tracking-tight">{status.message}</span>
            </div>
          )}

          <form className="space-y-10">
            {activeTab === "identity" && (
              <div className="space-y-8 animate-in fade-in duration-500">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Brand Name</label>
                    <input
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      disabled={!isSuper}
                      className="lms-input w-full bg-white/5 disabled:opacity-50"
                      placeholder="Aurora Learning"
                    />
                    {!isSuper && <p className="text-[9px] text-slate-600 italic">Locked: Global branding name requires Super Admin.</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Visual Identity Color</label>
                    <div className="flex gap-4">
                      <input
                        type="color"
                        name="primaryColor"
                        value={form.primaryColor}
                        onChange={handleChange}
                        disabled={!isSuper}
                        className="h-12 w-20 bg-transparent border-none cursor-pointer"
                      />
                      <input
                        type="text"
                        name="primaryColor"
                        value={form.primaryColor}
                        onChange={handleChange}
                        disabled={!isSuper}
                        className="lms-input flex-1 uppercase font-mono"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Organization Logo</label>
                  <div className="flex flex-col md:flex-row gap-8 items-start">
                    <div className="h-32 w-32 rounded-3xl bg-black/40 border-2 border-dashed border-white/10 flex items-center justify-center overflow-hidden group">
                      {form.logoUrl ? (
                        <img src={form.logoUrl} alt="Logo" className="h-full w-full object-contain" />
                      ) : (
                        <Building2 size={40} className="text-slate-800" />
                      )}
                    </div>
                    <div className="flex-1 space-y-4 w-full">
                      <input
                        type="text"
                        name="logoUrl"
                        value={form.logoUrl}
                        onChange={handleChange}
                        className="lms-input w-full"
                        placeholder="https://cloud.assets/logo.png"
                      />
                      <p className="text-xs text-slate-500 leading-relaxed font-medium">Recommended: Square SVG or PNG with transparent background. This logo will appear on the navigation bar and completion certificates.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "compliance" && (
              <div className="space-y-8 animate-in fade-in duration-500">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Learning Policy</label>
                  <textarea
                    name="learningPolicy"
                    value={form.learningPolicy}
                    onChange={handleChange}
                    className="lms-input w-full min-h-[150px] !py-4"
                    placeholder="Define the rules for course access and completion timelines..."
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-2">
                    Compliance & Safety Manual
                    {!isSuper && <ShieldAlert size={12} className="text-orange-500" />}
                  </label>
                  <textarea
                    name="compliancePolicies"
                    value={form.compliancePolicies}
                    onChange={handleChange}
                    disabled={!isSuper}
                    className="lms-input w-full min-h-[150px] !py-4 bg-white/5"
                    placeholder="Global compliance mandates (Super Admin only)..."
                  />
                </div>
              </div>
            )}


          </form>
        </div>
      </div>
    </div>
  );
}
