import React, { useState } from "react";
import { Link } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import { Mail, ArrowLeft, CheckCircle2, AlertCircle } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState({ type: "", message: "", debugLink: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: "", message: "", debugLink: "" });
    try {
      setLoading(true);
      const res = await axiosClient.post("/api/auth/forgot-password", { email });
      setStatus({
        type: "success",
        message: res.data.message,
        debugLink: res.data.debugLink
      });
      setEmail("");
    } catch {
      setStatus({
        type: "success",
        message: "If this email exists in our system, password reset instructions will be sent."
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="glass-card w-full max-w-md p-8 md:p-10 space-y-8 animate-in fade-in zoom-in duration-500">
        <div className="text-center space-y-2">
          <div className="h-16 w-16 bg-brand/10 border border-brand/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Mail className="text-brand" size={32} />
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Forgot Password</h1>
          <p className="text-slate-400 text-sm">No worries! Enter your email and we'll send you a recovery link.</p>
        </div>

        {status.message && (
          <div className="space-y-4 animate-in slide-in-from-top-2">
            <div className={`p-4 rounded-xl border flex items-center gap-3 ${status.type === 'success'
              ? 'bg-brand/10 border-brand/20 text-brand'
              : 'bg-red-500/10 border-red-500/20 text-red-400'
              }`}>
              {status.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
              <p className="text-sm font-bold leading-tight">{status.message}</p>
            </div>

            {status.debugLink && (
              <div className="p-4 bg-slate-900 border border-white/5 rounded-xl space-y-2">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Dev Mode: Reset URL</p>
                <a
                  href={status.debugLink}
                  className="text-xs text-brand hover:underline break-all font-mono"
                >
                  {status.debugLink}
                </a>
                <p className="text-[10px] text-slate-600 italic">This link is visible because SMTP is not configured.</p>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Registered Email Address</label>
            <div className="relative group">
              <input
                type="email"
                required
                className="lms-input w-full pl-12 py-3.5 bg-white/5 border-white/10 rounded-2xl text-white focus:border-brand/50 transition-all font-medium"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-hover:text-brand transition-colors" size={18} />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="lms-btn-primary w-full py-4 shadow-2xl shadow-brand/30 font-black tracking-tight disabled:opacity-50 flex items-center justify-center gap-2 uppercase"
          >
            {loading ? (
              <div className="h-5 w-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
            ) : "Send Reset Link"}
          </button>
        </form>

        <div className="text-center pt-2">
          <Link to="/login" className="inline-flex items-center gap-2 text-slate-500 hover:text-white transition-colors text-xs font-bold uppercase tracking-wider">
            <ArrowLeft size={14} /> Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
