import { useState } from "react";
import { Link } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import { Mail, Lock, LogIn, ShieldCheck, Zap, ArrowRight, Shield } from "lucide-react";

export default function LoginPage({ onLoginSuccess }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      setLoading(true);
      const res = await axiosClient.post("/api/auth/login", form);
      onLoginSuccess(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-brand/5 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="grid lg:grid-cols-2 gap-16 max-w-6xl w-full items-center relative z-10">
        {/* Left Side: Brand & Social Proof */}
        <div className="hidden lg:flex flex-col space-y-8 animate-in fade-in slide-in-from-left-8 duration-1000">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl mb-4">
              <span className="flex h-2 w-2 rounded-full bg-brand animate-pulse"></span>
              <span className="text-[10px] font-black text-brand uppercase tracking-widest">Enterprise Learning Environment</span>
            </div>
            <h1 className="text-6xl font-black text-white leading-[1.1] tracking-tighter">
              The <span className="text-brand">Future</span> of Learning Management.
            </h1>
            <p className="text-slate-400 text-lg font-medium max-w-lg leading-relaxed">
              Empower your team with our next-generation platform designed for high-performance organizations.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <FeatureItem
              icon={<ShieldCheck className="text-emerald-400" size={24} />}
              label="Secure Access"
              description="JWT-based authentication."
            />
            <FeatureItem
              icon={<Zap className="text-amber-400" size={24} />}
              label="Real-time Stats"
              description="Live analytics & tracking."
            />
          </div>

          <div className="pt-8 border-t border-white/5 flex items-center gap-6">
            <div className="flex -space-x-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-12 w-12 rounded-2xl border-2 border-slate-950 bg-slate-800 overflow-hidden shadow-2xl">
                  <img src={`https://i.pravatar.cc/150?u=${i + 10}`} alt="User" />
                </div>
              ))}
              <div className="h-12 w-12 rounded-2xl border-2 border-slate-950 bg-brand flex items-center justify-center text-xs font-black text-slate-950 shadow-2xl">
                +2k
              </div>
            </div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Trusted by 2,000+ professionals</p>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="relative animate-in fade-in slide-in-from-right-8 duration-1000">
          <div className="absolute -inset-0.5 bg-gradient-to-br from-brand/20 to-transparent blur-2xl opacity-50"></div>
          <div className="relative bg-slate-900/60 backdrop-blur-3xl border border-white/10 p-10 md:p-12 rounded-[48px] shadow-2xl">
            <div className="mb-10 space-y-2">
              <div className="h-14 w-14 rounded-3xl bg-brand/10 border border-brand/20 flex items-center justify-center text-brand mb-6 shadow-xl shadow-brand/5">
                <Shield size={28} />
              </div>
              <h2 className="text-3xl font-black text-white tracking-tight">System Login</h2>
              <p className="text-slate-400 font-medium">Please enter your workspace credentials.</p>
            </div>

            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Corporate Email</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-brand transition-colors" size={20} />
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    className="w-full bg-slate-950/50 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-brand/50 focus:ring-1 focus:ring-brand/50 transition-all font-medium"
                    placeholder="name@organization.com"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between ml-1">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Password</label>
                  <Link to="/forgot-password" size="sm" className="text-[10px] font-black text-brand uppercase tracking-wide hover:underline">
                    Reset Access?
                  </Link>
                </div>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-brand transition-colors" size={20} />
                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    className="w-full bg-slate-950/50 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-brand/50 focus:ring-1 focus:ring-brand/50 transition-all font-medium"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>

              {error && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 animate-in shake duration-500">
                  <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse"></div>
                  <p className="text-xs font-bold text-red-400 tracking-tight uppercase">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="lms-btn-primary w-full !py-5 !rounded-3xl shadow-2xl shadow-brand/30 flex items-center justify-center gap-3 group overflow-hidden"
              >
                {loading ? (
                  <div className="h-6 w-6 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <span className="text-sm font-black uppercase tracking-widest">Initialize Workspace</span>
                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-white/5">
              <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] text-center mb-4">Development Environment</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                  <p className="text-[9px] text-slate-500 font-bold uppercase mb-1">Super Admin</p>
                  <p className="text-[10px] text-white font-mono truncate">superadmin@lms.com</p>
                </div>
                <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                  <p className="text-[9px] text-slate-500 font-bold uppercase mb-1">Trainer</p>
                  <p className="text-[10px] text-white font-mono truncate">trainer1@lms.com</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FeatureItem({ icon, label, description }) {
  return (
    <div className="flex gap-4 p-4 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-sm group hover:bg-white/[0.08] transition-all">
      <div className="h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <div>
        <h4 className="text-sm font-black text-white uppercase tracking-tight mb-1">{label}</h4>
        <p className="text-[11px] text-slate-500 font-medium leading-tight">{description}</p>
      </div>
    </div>
  );
}

