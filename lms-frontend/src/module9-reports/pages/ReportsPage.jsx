import { useEffect, useState } from "react";
import axiosClient from "../../api/axiosClient";
import LearningProgress from "../components/LearningProgress";
import CourseCompletion from "../components/CourseCompletion";
import UserPerformance from "../components/UserPerformance";
import {
    BarChart3,
    TrendingUp,
    BookOpen,
    CheckCircle2,
    Clock,
    Users,
    PieChart,
    Download,
    RefreshCw,
    X,
    Filter,
    Zap
} from "lucide-react";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart as RePieChart,
    Pie,
    Cell,
    BarChart as ReBarChart,
    Bar
} from "recharts";

export default function ReportsPage({ auth, org }) {
    const [activeTab, setActiveTab] = useState("progress");
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [drilldown, setDrilldown] = useState(null);

    const role = auth?.user?.role;
    const isAdminOrSuper = role === "admin" || role === "super_admin";
    const isTrainer = role === "trainer";
    const canView = isAdminOrSuper || isTrainer;

    useEffect(() => {
        const fetchSummary = async () => {
            if (!auth?.token || !canView) return;
            try {
                const res = await axiosClient.get("/api/reports/summary");
                setSummary(res.data);
            } catch (err) {
                console.error("Failed to fetch summary:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchSummary();
    }, [auth, canView]);

    if (!auth?.token) {
        return <div className="text-center mt-10">Please login to view reports.</div>;
    }

    if (!canView) {
        return (
            <div className="text-center mt-10">
                You do not have permission to view reports.
            </div>
        );
    }

    const tabs = [
        { id: "progress", label: "Learning Progress", icon: TrendingUp },
        { id: "completion", label: "Course Completion", icon: CheckCircle2 },
        { id: "performance", label: "User Performance", icon: Users }
    ];

    const pieData = [
        { name: "Completed", value: summary?.completedEnrollments || 0 },
        { name: "In Progress", value: summary?.inProgressEnrollments || 0 },
        { name: "Others", value: (summary?.totalEnrollments || 0) - (summary?.completedEnrollments || 0) - (summary?.inProgressEnrollments || 0) }
    ];

    const COLORS = ["#10b981", "#3b82f6", "#6366f1"];

    return (
        <div className="max-w-7xl mx-auto pb-20 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Premium Header Banner */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-900/40 p-10 rounded-[40px] border border-white/5 backdrop-blur-xl relative overflow-hidden group">
                <div className="relative z-10 space-y-2">
                    <span className="text-[10px] font-black text-brand uppercase tracking-[0.2em] flex items-center gap-2">
                        <BarChart3 size={12} />
                        Analytics Center
                    </span>
                    <h1 className="text-4xl font-black text-white tracking-tight">Reports & Insights</h1>
                    <p className="text-slate-400 font-medium max-w-xl">
                        {isAdminOrSuper
                            ? "Data-driven insights into your organization's learning performance."
                            : "Detailed analytics for your assigned courses and learners."}
                    </p>
                </div>
                <div className="absolute right-0 top-0 h-full w-1/2 bg-gradient-to-l from-brand/5 to-transparent pointer-events-none group-hover:from-brand/10 transition-colors duration-1000"></div>

            </div>

            {/* Visual Insights Section */}
            <div className="grid lg:grid-cols-3 gap-8">
                {/* Growth Perspective */}
                <div className="lg:col-span-2 bg-slate-900/40 p-8 rounded-[32px] border border-white/5 backdrop-blur-xl">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                <TrendingUp size={20} className="text-brand" />
                                Growth Trends
                            </h3>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Enrollment Activity over time</p>
                        </div>
                    </div>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <ReBarChart data={[
                                { name: 'Month 1', enrollments: 10 },
                                { name: 'Month 2', enrollments: 25 },
                                { name: 'Month 3', enrollments: 45 },
                                { name: 'Month 4', enrollments: 65 },
                            ]}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff05" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10, fontWeight: 700 }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10, fontWeight: 700 }} />
                                <Tooltip
                                    cursor={{ fill: 'transparent' }}
                                    contentStyle={{
                                        backgroundColor: '#1e293b',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        borderRadius: '12px',
                                        fontSize: '12px',
                                        color: '#fff',
                                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)'
                                    }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Bar dataKey="enrollments" fill={org?.primaryColor || "#eab308"} radius={[4, 4, 0, 0]} />
                            </ReBarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Status Mix */}
                <div className="bg-slate-900/40 p-8 rounded-[32px] border border-white/5 backdrop-blur-xl">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2 mb-8">
                        <PieChart size={20} className="text-blue-400" />
                        Status Mix
                    </h3>
                    <div className="h-[250px] relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <RePieChart>
                                <Pie
                                    data={pieData}
                                    innerRadius={70}
                                    outerRadius={90}
                                    paddingAngle={8}
                                    dataKey="value"
                                    stroke="none"
                                >
                                    {pieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{
                                        borderRadius: '12px',
                                        background: '#1e293b',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        color: '#fff'
                                    }}
                                    itemStyle={{ color: '#fff' }}
                                />
                            </RePieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <span className="text-3xl font-black text-white">{summary?.overallCompletionRate}%</span>
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Efficiency</span>
                        </div>
                    </div>
                    <div className="mt-6 flex flex-wrap gap-4 justify-center">
                        {pieData.map((d, i) => (
                            <div key={d.name} className="flex items-center gap-2">
                                <div className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[i] }}></div>
                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{d.name}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Metrics Overview */}
            <div className="bg-slate-900/40 p-8 rounded-[32px] border border-white/5 backdrop-blur-xl">
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
                    <StatCard
                        label="Courses"
                        value={summary?.totalCourses || 0}
                        variant="brand"
                        icon={BookOpen}
                        onClick={() => setDrilldown({ type: "courses", title: "Course Catalog" })}
                    />
                    <StatCard
                        label="Learners"
                        value={summary?.totalLearners || 0}
                        variant="blue"
                        icon={Users}
                        onClick={() => setDrilldown({ type: "learners", title: "Active Learners" })}
                    />
                    <StatCard
                        label="Enrollments"
                        value={summary?.totalEnrollments || 0}
                        variant="purple"
                        icon={RefreshCw}
                        onClick={() => setDrilldown({ type: "enrollments", title: "Enrollments" })}
                    />
                    <StatCard
                        label="Completed"
                        value={summary?.completedEnrollments || 0}
                        variant="emerald"
                        icon={CheckCircle2}
                        onClick={() => setDrilldown({ type: "completed", title: "Completions" })}
                    />
                    <StatCard
                        label="In Progress"
                        value={summary?.inProgressEnrollments || 0}
                        variant="amber"
                        icon={Clock}
                        onClick={() => setDrilldown({ type: "progress", title: "In Progress" })}
                    />
                    <StatCard
                        label="Avg Progress"
                        value={`${summary?.avgProgress || 0}%`}
                        variant="cyan"
                        icon={TrendingUp}
                        onClick={() => setDrilldown({ type: "avg_progress", title: "Progress Avg" })}
                    />
                    <StatCard
                        label="Success Rate"
                        value={`${summary?.overallCompletionRate || 0}%`}
                        variant="emerald"
                        icon={Download}
                        onClick={() => setDrilldown({ type: "rate", title: "Completion Rate" })}
                    />
                </div>
            </div>

            {/* Detailed Reporting Section */}
            <div className="bg-slate-900/40 rounded-[32px] border border-white/5 backdrop-blur-xl overflow-hidden min-h-[600px]">
                {/* Tabs Header */}
                <div className="border-b border-white/5 p-2 bg-black/20 overflow-x-auto">
                    <div className="flex p-2 gap-2 min-w-max">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-3 px-6 py-4 rounded-2xl text-sm font-bold transition-all duration-300 ${activeTab === tab.id
                                    ? "bg-brand text-black shadow-lg shadow-brand/20 scale-[1.02]"
                                    : "text-slate-400 hover:text-white hover:bg-white/5"
                                    }`}
                            >
                                <tab.icon size={18} strokeWidth={2.5} />
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Tab Content Area */}
                <div className="p-8">
                    <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                        {activeTab === "progress" && <LearningProgress auth={auth} />}
                        {activeTab === "completion" && <CourseCompletion auth={auth} />}
                        {activeTab === "performance" && <UserPerformance auth={auth} />}
                    </div>
                </div>
            </div>

            {/* Drilldown Modal */}
            {drilldown && (
                <DrilldownModal
                    data={drilldown}
                    auth={auth}
                    onClose={() => setDrilldown(null)}
                />
            )}
        </div>
    );
}

function StatCard({ label, value, variant, icon: Icon, onClick }) {
    const variants = {
        brand: { bg: "bg-brand/10", text: "text-brand", border: "border-brand/20", hover: "hover:border-brand/50" },
        blue: { bg: "bg-blue-500/10", text: "text-blue-400", border: "border-blue-500/20", hover: "hover:border-blue-500/50" },
        purple: { bg: "bg-purple-500/10", text: "text-purple-400", border: "border-purple-500/20", hover: "hover:border-purple-500/50" },
        emerald: { bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/20", hover: "hover:border-emerald-500/50" },
        amber: { bg: "bg-amber-500/10", text: "text-amber-400", border: "border-amber-500/20", hover: "hover:border-amber-500/50" },
        cyan: { bg: "bg-cyan-500/10", text: "text-cyan-400", border: "border-cyan-500/20", hover: "hover:border-cyan-500/50" },
    };

    const style = variants[variant] || variants.brand;

    return (
        <div
            onClick={onClick}
            className={`group p-4 rounded-2xl border ${style.bg} ${style.border} ${style.hover} cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-lg`}
        >
            <div className="flex flex-col h-full justify-between">
                <div className={`mb-3 w-8 h-8 rounded-lg bg-slate-950/30 flex items-center justify-center ${style.text}`}>
                    <Icon size={16} />
                </div>
                <div>
                    <div className="text-xl font-black text-white tracking-tight">{value}</div>
                    <div className={`text-[10px] font-black uppercase tracking-wider ${style.text}/80 mt-1`}>{label}</div>
                </div>
            </div>
        </div>
    );
}

function DrilldownModal({ data, onClose, auth }) {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                let endpoint = "";
                if (data.type === "courses") endpoint = "/api/reports/courses";
                else if (data.type === "learners") endpoint = "/api/reports/user-performance";
                else endpoint = "/api/reports/learning-progress";

                const res = await axiosClient.get(endpoint);

                // Filter logic based on type
                let filtered = res.data;
                if (data.type === "completed") {
                    filtered = res.data.filter(e => e.status === "completed");
                } else if (data.type === "progress") {
                    filtered = res.data.filter(e => e.status === "in_progress");
                } else if (data.type === "enrollments") {
                    filtered = res.data.slice(0, 15); // Show last 15 enrollments
                }

                setItems(filtered);
            } catch (err) {
                console.error("Drilldown fetch error:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [data.type]);

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="fixed inset-0 bg-black/60 backdrop-blur-md" onClick={onClose} />
            <div className="relative w-full max-w-5xl max-h-[85vh] flex flex-col overflow-hidden bg-slate-900 border border-white/10 rounded-[32px] shadow-2xl shadow-black/50 animate-in zoom-in-95 duration-200">
                {/* Modal Header */}
                <div className="p-8 border-b border-white/5 flex items-center justify-between bg-slate-950/30">
                    <div>
                        <h3 className="text-2xl font-black text-white">{data.title}</h3>
                        <p className="text-xs font-medium text-slate-400 mt-1 uppercase tracking-wider">Detailed Data Breakdown</p>
                    </div>
                    <button onClick={onClose} className="h-10 w-10 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors text-white">
                        <X size={20} />
                    </button>
                </div>

                {/* Modal Content */}
                <div className="flex-1 overflow-y-auto p-8">
                    {loading ? (
                        <div className="py-20 text-center flex flex-col items-center">
                            <div className="animate-spin h-10 w-10 border-4 border-brand border-t-transparent rounded-full shadow-lg shadow-brand/20 mb-6"></div>
                            <p className="text-xs font-black uppercase tracking-widest text-slate-500">Loading Data...</p>
                        </div>
                    ) : (
                        <div className="overflow-hidden rounded-2xl border border-white/5 bg-slate-900/40">
                            <table className="w-full text-left">
                                <thead className="bg-slate-950/50 text-[10px] uppercase font-black tracking-widest text-slate-500">
                                    <tr>
                                        {data.type === "courses" ? (
                                            <>
                                                <th className="px-6 py-4">Course Title</th>
                                                <th className="px-6 py-4">Category</th>
                                                <th className="px-6 py-4">Trainer</th>
                                                <th className="px-6 py-4">Level</th>
                                            </>
                                        ) : data.type === "learners" ? (
                                            <>
                                                <th className="px-6 py-4">Learner</th>
                                                <th className="px-6 py-4">Enrolled</th>
                                                <th className="px-6 py-4">Completed</th>
                                                <th className="px-6 py-4">Progress Average</th>
                                            </>
                                        ) : (
                                            <>
                                                <th className="px-6 py-4">User</th>
                                                <th className="px-6 py-4">Course</th>
                                                <th className="px-6 py-4">Progress</th>
                                                <th className="px-6 py-4">Status</th>
                                                <th className="px-6 py-4">Last Activity</th>
                                            </>
                                        )}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {items.map((item, idx) => (
                                        <tr key={idx} className="hover:bg-white/[0.02] transition-colors group">
                                            {data.type === "courses" ? (
                                                <>
                                                    <td className="px-6 py-4 font-bold text-white group-hover:text-brand transition-colors">{item.title}</td>
                                                    <td className="px-6 py-4"><span className="px-2 py-1 rounded-lg bg-brand/10 text-brand border border-brand/20 text-[10px] font-black uppercase tracking-wider">{item.category}</span></td>
                                                    <td className="px-6 py-4 text-xs font-medium text-slate-400">{item.trainer?.name || "N/A"}</td>
                                                    <td className="px-6 py-4 text-[10px] text-slate-500 uppercase font-bold tracking-widest">{item.level || "Regular"}</td>
                                                </>
                                            ) : data.type === "learners" ? (
                                                <>
                                                    <td className="px-6 py-4 font-bold text-white group-hover:text-brand transition-colors">{item.userName}</td>
                                                    <td className="px-6 py-4 text-xs font-medium text-slate-400">{item.totalCourses} courses</td>
                                                    <td className="px-6 py-4 text-xs text-emerald-400 font-bold">{item.completedCourses}</td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                                                <div className="h-full bg-brand shadow-[0_0_10px_rgba(234,179,8,0.5)]" style={{ width: `${item.avgProgress}%` }}></div>
                                                            </div>
                                                            <span className="text-[10px] font-black text-white">{item.avgProgress}%</span>
                                                        </div>
                                                    </td>
                                                </>
                                            ) : (
                                                <>
                                                    <td className="px-6 py-4">
                                                        <div className="flex flex-col">
                                                            <span className="text-xs font-bold text-white group-hover:text-brand transition-colors">{item.userName}</span>
                                                            <span className="text-[10px] text-slate-500 font-medium">{item.userEmail}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 text-xs font-medium text-slate-300">{item.courseTitle}</td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                                                <div className="h-full bg-brand shadow-[0_0_10px_rgba(234,179,8,0.5)]" style={{ width: `${item.progress}%` }}></div>
                                                            </div>
                                                            <span className="text-[10px] font-black text-white">{item.progress}%</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border ${item.status === 'completed'
                                                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                                            : 'bg-brand/10 text-brand border-brand/20'
                                                            }`}>
                                                            {item.status.replace('_', ' ')}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-[10px] font-medium text-slate-500">{item.lastAccessed}</td>
                                                </>
                                            )}
                                        </tr>
                                    ))}
                                    {items.length === 0 && (
                                        <tr>
                                            <td colSpan="5" className="py-20 text-center flex flex-col items-center">
                                                <div className="h-16 w-16 bg-white/5 rounded-full flex items-center justify-center text-3xl mb-4 text-slate-600">
                                                    <Filter size={32} />
                                                </div>
                                                <p className="text-sm text-slate-500 font-medium">No detailed data available for this metric.</p>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Modal Footer */}
                <div className="p-6 border-t border-white/5 bg-slate-950/30 flex justify-end">
                    <button onClick={onClose} className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-black uppercase tracking-wider text-white transition-all">
                        Close Details
                    </button>
                </div>
            </div>
        </div>
    );
}
