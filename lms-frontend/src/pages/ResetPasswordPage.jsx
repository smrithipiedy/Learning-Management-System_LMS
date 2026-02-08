import React, { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import { Lock, CheckCircle2, AlertCircle, ArrowLeft } from "lucide-react";

const ResetPasswordPage = () => {
    const { token } = useParams();
    const navigate = useNavigate();
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [status, setStatus] = useState({ type: "", message: "" });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            return setStatus({ type: "error", message: "Passwords do not match." });
        }
        if (password.length < 6) {
            return setStatus({ type: "error", message: "Password must be at least 6 characters long." });
        }

        try {
            setLoading(true);
            const res = await axiosClient.post("/api/auth/reset-password", { token, password });
            setStatus({ type: "success", message: res.data.message });
            setTimeout(() => navigate("/login"), 3000);
        } catch (err) {
            setStatus({
                type: "error",
                message: err.response?.data?.message || "Failed to reset password. The link may be invalid or expired."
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
                        <Lock className="text-brand" size={32} />
                    </div>
                    <h1 className="text-3xl font-black text-white tracking-tight">Set New Password</h1>
                    <p className="text-slate-400 text-sm">Please choose a strong password to secure your account.</p>
                </div>

                {status.message && (
                    <div className={`p-4 rounded-xl border flex items-center gap-3 animate-in slide-in-from-top-2 ${status.type === 'success'
                            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                            : 'bg-red-500/10 border-red-500/20 text-red-400'
                        }`}>
                        {status.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
                        <p className="text-sm font-bold">{status.message}</p>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">New Password</label>
                        <div className="relative group">
                            <input
                                type="password"
                                required
                                className="lms-input w-full pl-12 py-3.5 bg-white/5 border-white/10 rounded-2xl text-white focus:border-brand/50 transition-all font-medium"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-hover:text-brand transition-colors" size={18} />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Confirm New Password</label>
                        <div className="relative group">
                            <input
                                type="password"
                                required
                                className="lms-input w-full pl-12 py-3.5 bg-white/5 border-white/10 rounded-2xl text-white focus:border-brand/50 transition-all font-medium"
                                placeholder="••••••••"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                            />
                            <CheckCircle2 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-hover:text-brand transition-colors" size={18} />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading || status.type === 'success'}
                        className="lms-btn-primary w-full py-4 shadow-2xl shadow-brand/30 font-black tracking-tight disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                        {loading ? (
                            <div className="h-5 w-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                        ) : "RESET PASSWORD"}
                    </button>
                </form>

                <div className="text-center">
                    <Link to="/login" className="inline-flex items-center gap-2 text-slate-500 hover:text-white transition-colors text-xs font-bold uppercase tracking-wider">
                        <ArrowLeft size={14} /> Back to Sign In
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default ResetPasswordPage;
