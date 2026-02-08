// module9-reports/components/LearningProgress.jsx
import { useEffect, useState } from "react";
import axiosClient from "../../api/axiosClient";
import ExportButton from "./ExportButton";

export default function LearningProgress({ auth }) {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await axiosClient.get("/api/reports/learning-progress");
                setData(res.data);
            } catch (err) {
                console.error("Failed to fetch learning progress:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const filteredData = data.filter((row) => {
        const matchesSearch =
            !search ||
            row.userName.toLowerCase().includes(search.toLowerCase()) ||
            row.courseTitle.toLowerCase().includes(search.toLowerCase());

        const matchesStatus =
            statusFilter === "all" ||
            row.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    if (loading) {
        return <div className="text-center py-8 text-slate-300">Loading learning progress data...</div>;
    }

    return (
        <div className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <div>
                    <h2 className="text-lg font-semibold text-brand">Learning Progress Report</h2>
                    <p className="text-xs text-slate-300">Track individual learner progress across all courses</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <input
                        type="text"
                        placeholder="Search user or course..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="lms-input max-w-xs text-xs"
                    />

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="lms-input w-auto text-xs"
                    >
                        <option value="all">All Status</option>
                        <option value="enrolled">Enrolled</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="dropped">Dropped</option>
                    </select>

                    <ExportButton type="learning-progress" />
                </div>
            </div>

            {filteredData.length === 0 ? (
                <div className="text-center py-8 text-slate-400">
                    No learning progress data available.
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="lms-table">
                        <thead>
                            <tr>
                                <th>Learner</th>
                                <th>Course</th>
                                <th>Progress</th>
                                <th>Status</th>
                                <th>Started</th>
                                <th>Last Accessed</th>
                                <th>Completed</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredData.map((row, idx) => (
                                <tr key={idx}>
                                    <td>
                                        <div className="flex flex-col">
                                            <span className="text-sm">{row.userName}</span>
                                            <span className="text-[11px] text-slate-400">{row.userEmail}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="flex flex-col">
                                            <span className="text-sm">{row.courseTitle}</span>
                                            <span className="text-[10px] text-slate-400">{row.category}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="flex items-center gap-2">
                                            <div className="w-20 h-2 bg-slate-700 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full transition-all ${row.progress >= 100
                                                        ? "bg-emerald-500"
                                                        : row.progress >= 50
                                                            ? "bg-brand"
                                                            : "bg-brand/60"
                                                        }`}
                                                    style={{ width: `${row.progress}%` }}
                                                />
                                            </div>
                                            <span className="text-xs text-slate-300">{row.progress}%</span>
                                        </div>
                                    </td>
                                    <td>
                                        <StatusBadge status={row.status} />
                                    </td>
                                    <td className="text-xs text-slate-300">{row.startedAt || "-"}</td>
                                    <td className="text-xs text-slate-300">{row.lastAccessed || "-"}</td>
                                    <td className="text-xs text-slate-300">{row.completedAt || "-"}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <div className="text-xs text-slate-400 pt-2">
                Showing {filteredData.length} of {data.length} records
            </div>
        </div>
    );
}

function StatusBadge({ status }) {
    const colors = {
        enrolled: "bg-slate-500/20 text-slate-300 border-slate-500/40",
        in_progress: "bg-brand/20 text-brand border-brand/40",
        completed: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
        dropped: "bg-red-500/20 text-red-300 border-red-500/40"
    };

    return (
        <span className={`px-2 py-1 rounded-full text-[10px] border ${colors[status] || colors.enrolled}`}>
            {status.replace("_", " ")}
        </span>
    );
}
