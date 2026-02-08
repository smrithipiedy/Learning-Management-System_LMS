import { useState, useEffect } from "react";
import axiosClient from "../api/axiosClient";
import { format } from "date-fns";
import {
    Activity,
    Search,
    Filter,
    User,
    Shield,
    Database,
    Clock,
    ExternalLink,
    ChevronLeft,
    ChevronRight,
    AlertCircle
} from "lucide-react";

export default function AuditLogs() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(0);
    const [filter, setFilter] = useState("");
    const [targetType, setTargetType] = useState("");
    const limit = 20;

    useEffect(() => {
        const fetchLogs = async () => {
            setLoading(true);
            try {
                const res = await axiosClient.get(`/api/audit?limit=${limit}&skip=${page * limit}&action=${filter}&targetType=${targetType}`);
                setLogs(res.data.logs);
                setTotal(res.data.total);
            } catch (err) {
                console.error("Failed to fetch audit logs", err);
            } finally {
                setLoading(false);
            }
        };
        fetchLogs();
    }, [page, filter, targetType]);

    const getActionColor = (action) => {
        if (action.includes("CREATE")) return "text-emerald-400 bg-emerald-400/10 border-emerald-400/20";
        if (action.includes("UPDATE")) return "text-blue-400 bg-blue-400/10 border-blue-400/20";
        if (action.includes("DELETE")) return "text-rose-400 bg-rose-400/10 border-rose-400/20";
        if (action.includes("LOGIN")) return "text-purple-400 bg-purple-400/10 border-purple-400/20";
        return "text-slate-400 bg-slate-400/10 border-slate-400/20";
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-white tracking-tight flex items-center gap-4">
                        <Activity className="text-brand" size={40} />
                        System Audit Logs
                    </h1>
                    <p className="text-slate-400 mt-2 font-medium">Track and monitor all administrative actions across the platform.</p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                        <input
                            type="text"
                            placeholder="Filter by action..."
                            value={filter}
                            onChange={(e) => { setFilter(e.target.value); setPage(0); }}
                            className="bg-slate-900/50 border border-white/5 rounded-2xl py-3 pl-12 pr-6 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-brand/50 transition-all w-64"
                        />
                    </div>
                    <select
                        value={targetType}
                        onChange={(e) => { setTargetType(e.target.value); setPage(0); }}
                        className="bg-slate-900/50 border border-white/5 rounded-2xl py-3 px-6 text-sm text-white focus:outline-none focus:border-brand/50 transition-all"
                    >
                        <option value="">All Targets</option>
                        <option value="User">User</option>
                        <option value="Course">Course</option>
                        <option value="Organization">Organization</option>
                        <option value="Article">Article</option>
                        <option value="Enrollment">Enrollment</option>
                    </select>
                </div>
            </div>

            {/* Logs Table */}
            <div className="bg-slate-900/40 rounded-[32px] border border-white/5 backdrop-blur-xl overflow-hidden shadow-2xl">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-white/5">
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">User</th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Action</th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Target</th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Details</th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 text-right">Timestamp</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading ? (
                                Array(5).fill(0).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan="5" className="px-8 py-8 h-16 bg-white/5"></td>
                                    </tr>
                                ))
                            ) : logs.length > 0 ? (
                                logs.map((log) => (
                                    <tr key={log._id} className="hover:bg-white/[0.02] transition-colors group">
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-3">
                                                <div className="h-9 w-9 rounded-xl bg-slate-800 border border-white/10 flex items-center justify-center text-slate-400 group-hover:text-brand transition-colors">
                                                    <User size={16} />
                                                </div>
                                                <div>
                                                    <div className="text-sm font-bold text-white">{log.user?.name || "System"}</div>
                                                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{log.user?.role?.replace('_', ' ')}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${getActionColor(log.action)}`}>
                                                {log.action.replace(/_/g, " ")}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col">
                                                <span className="text-sm font-bold text-slate-300">{log.targetType}</span>
                                                <span className="text-[10px] font-mono text-slate-600">{log.targetId}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="max-w-xs overflow-hidden">
                                                <p className="text-xs text-slate-400 line-clamp-2 italic">
                                                    {log.details ? JSON.stringify(log.details) : "No extra details recorded."}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <div className="flex flex-col items-end">
                                                <div className="text-sm font-bold text-white tracking-tight">
                                                    {format(new Date(log.timestamp), "MMM d, yyyy")}
                                                </div>
                                                <div className="text-[10px] font-bold text-slate-500 tabular-nums uppercase tracking-widest">
                                                    {format(new Date(log.timestamp), "HH:mm:ss")}
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="px-8 py-20 text-center">
                                        <div className="flex flex-col items-center gap-4">
                                            <div className="h-16 w-16 rounded-full bg-slate-900 border border-white/5 flex items-center justify-center text-slate-700">
                                                <AlertCircle size={32} />
                                            </div>
                                            <p className="text-slate-500 font-medium">No activity logs found matching your criteria.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="px-8 py-6 border-t border-white/5 flex items-center justify-between bg-slate-900/20">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                        Showing {logs.length} of {total} entries
                    </span>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setPage(Math.max(0, page - 1))}
                            disabled={page === 0}
                            className="p-2.5 bg-slate-800 rounded-xl border border-white/10 text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                        >
                            <ChevronLeft size={20} />
                        </button>
                        <span className="px-4 text-sm font-black text-brand">
                            {page + 1}
                        </span>
                        <button
                            onClick={() => setPage(page + 1)}
                            disabled={(page + 1) * limit >= total}
                            className="p-2.5 bg-slate-800 rounded-xl border border-white/10 text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                        >
                            <ChevronRight size={20} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
