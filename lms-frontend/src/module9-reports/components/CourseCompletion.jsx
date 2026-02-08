// module9-reports/components/CourseCompletion.jsx
import { useEffect, useState } from "react";
import axiosClient from "../../api/axiosClient";
import ExportButton from "./ExportButton";

export default function CourseCompletion({ auth }) {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sortBy, setSortBy] = useState("completionRate");
    const [sortOrder, setSortOrder] = useState("desc");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await axiosClient.get("/api/reports/course-completion");
                setData(res.data);
            } catch (err) {
                console.error("Failed to fetch course completion:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const sortedData = [...data].sort((a, b) => {
        const aVal = a[sortBy];
        const bVal = b[sortBy];
        if (sortOrder === "asc") return aVal > bVal ? 1 : -1;
        return aVal < bVal ? 1 : -1;
    });

    const handleSort = (field) => {
        if (sortBy === field) {
            setSortOrder(sortOrder === "asc" ? "desc" : "asc");
        } else {
            setSortBy(field);
            setSortOrder("desc");
        }
    };

    if (loading) {
        return <div className="text-center py-8 text-slate-300">Loading course completion data...</div>;
    }

    // Calculate totals
    const totals = data.reduce(
        (acc, row) => ({
            enrolled: acc.enrolled + row.totalEnrolled,
            completed: acc.completed + row.completed,
            inProgress: acc.inProgress + row.inProgress
        }),
        { enrolled: 0, completed: 0, inProgress: 0 }
    );

    return (
        <div className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <div>
                    <h2 className="text-lg font-semibold text-brand">Course Completion Analytics</h2>
                    <p className="text-xs text-slate-300">Analyze completion rates and enrollment statistics per course</p>
                </div>

                <ExportButton type="course-completion" />
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-3 gap-3">
                <div className="bg-gradient-to-br from-purple-500/20 to-violet-500/10 border border-purple-500/40 rounded-xl p-4 text-center">
                    <div className="text-2xl font-bold text-purple-300">{totals.enrolled}</div>
                    <div className="text-xs text-slate-300">Total Enrollments</div>
                </div>
                <div className="bg-gradient-to-br from-emerald-500/20 to-green-500/10 border border-emerald-500/40 rounded-xl p-4 text-center">
                    <div className="text-2xl font-bold text-emerald-300">{totals.completed}</div>
                    <div className="text-xs text-slate-300">Completions</div>
                </div>
                <div className="bg-gradient-to-br from-brand/20 to-brand/10 border border-brand/40 rounded-xl p-4 text-center">
                    <div className="text-2xl font-bold text-brand">{totals.inProgress}</div>
                    <div className="text-xs text-slate-300">In Progress</div>
                </div>
            </div>

            {sortedData.length === 0 ? (
                <div className="text-center py-8 text-slate-400">
                    No course data available.
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="lms-table">
                        <thead>
                            <tr>
                                <th>Course</th>
                                <th>Trainer</th>
                                <th
                                    className="cursor-pointer hover:text-brand"
                                    onClick={() => handleSort("totalEnrolled")}
                                >
                                    Enrolled {sortBy === "totalEnrolled" && (sortOrder === "asc" ? "↑" : "↓")}
                                </th>
                                <th
                                    className="cursor-pointer hover:text-brand"
                                    onClick={() => handleSort("completed")}
                                >
                                    Completed {sortBy === "completed" && (sortOrder === "asc" ? "↑" : "↓")}
                                </th>
                                <th>In Progress</th>
                                <th
                                    className="cursor-pointer hover:text-brand"
                                    onClick={() => handleSort("avgProgress")}
                                >
                                    Avg Progress {sortBy === "avgProgress" && (sortOrder === "asc" ? "↑" : "↓")}
                                </th>
                                <th
                                    className="cursor-pointer hover:text-brand"
                                    onClick={() => handleSort("completionRate")}
                                >
                                    Completion Rate {sortBy === "completionRate" && (sortOrder === "asc" ? "↑" : "↓")}
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {sortedData.map((row) => (
                                <tr key={row.courseId}>
                                    <td>
                                        <div className="flex flex-col">
                                            <span className="text-sm font-medium">{row.courseTitle}</span>
                                            <span className="text-[10px] text-slate-400">{row.category} • {row.duration}h</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="flex flex-col">
                                            <span className="text-sm">{row.trainer}</span>
                                            <span className="text-[10px] text-slate-400">{row.trainerEmail}</span>
                                        </div>
                                    </td>
                                    <td className="text-center">
                                        <span className="px-2 py-1 bg-purple-500/20 text-purple-300 rounded-full text-xs">
                                            {row.totalEnrolled}
                                        </span>
                                    </td>
                                    <td className="text-center">
                                        <span className="px-2 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs">
                                            {row.completed}
                                        </span>
                                    </td>
                                    <td className="text-center">
                                        <span className="px-2 py-1 bg-brand/20 text-brand rounded-full text-xs">
                                            {row.inProgress}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="flex items-center gap-2">
                                            <div className="w-16 h-2 bg-slate-700 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-brand rounded-full"
                                                    style={{ width: `${row.avgProgress}%` }}
                                                />
                                            </div>
                                            <span className="text-xs text-slate-300">{row.avgProgress}%</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="flex items-center gap-2">
                                            <div className="w-16 h-2 bg-slate-700 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full ${row.completionRate >= 70
                                                        ? "bg-emerald-500"
                                                        : row.completionRate >= 40
                                                            ? "bg-brand"
                                                            : "bg-red-500"
                                                        }`}
                                                    style={{ width: `${row.completionRate}%` }}
                                                />
                                            </div>
                                            <span className="text-xs text-slate-300 font-medium">{row.completionRate}%</span>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <div className="text-xs text-slate-400 pt-2">
                {data.length} courses total
            </div>
        </div>
    );
}
