import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import { formatDistanceToNow } from "date-fns";
import {
    LayoutDashboard,
    TrendingUp,
    Users,
    BookOpen,
    CheckCircle2,
    Clock,
    ArrowRight,
    MoreHorizontal,
    Zap,
    Trophy,
    Target,
    PieChart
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
    BarChart,
    Bar,
    Legend
} from "recharts";

export default function Dashboard({ auth, org }) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const role = auth?.user?.role;

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                if (!data) setLoading(true);
                if (role === "learner") {
                    const res = await axiosClient.get("/api/reports/learner-summary");
                    setData(res.data);
                } else {
                    const res = await axiosClient.get("/api/reports/summary");
                    setData(res.data);
                }
            } catch (err) {
                console.error("Dashboard fetch error", err);
            } finally {
                setLoading(false);
            }
        };

        if (auth?.token) {
            fetchDashboardData();
            const interval = setInterval(fetchDashboardData, 10000);
            return () => clearInterval(interval);
        }
    }, [auth, role]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[600px]">
                <div className="flex flex-col items-center gap-4">
                    <div className="animate-spin h-12 w-12 border-4 border-brand border-t-transparent rounded-full shadow-2xl shadow-brand/20"></div>
                    <p className="text-xs font-black uppercase tracking-widest text-slate-500 animate-pulse">Loading Analytics...</p>
                </div>
            </div>
        );
    }

    const renderAdminTrainerDashboard = () => (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Premium Header Banner */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-900/40 p-10 rounded-[40px] border border-white/5 backdrop-blur-xl relative overflow-hidden group">
                <div className="relative z-10 space-y-2">
                    <span className="text-[10px] font-black text-brand uppercase tracking-[0.2em] flex items-center gap-2">
                        <LayoutDashboard size={12} />
                        {role === "super_admin" ? "Super Admin" : role === "admin" ? "Administrator" : "Trainer"} Console
                    </span>
                    <h1 className="text-4xl font-black text-white tracking-tight">Overview & Performance</h1>
                    <p className="text-slate-400 font-medium max-w-xl">Welcome back, <span className="text-white">{auth?.user?.name || "User"}</span>. Review your organization's key performance metrics and recent activities.</p>
                </div>
                <div className="absolute right-0 top-0 h-full w-1/2 bg-gradient-to-l from-brand/5 to-transparent pointer-events-none group-hover:from-brand/10 transition-colors duration-1000"></div>

                <div className="relative z-10 flex flex-wrap gap-3">
                    <button
                        onClick={async () => {
                            if (window.confirm("Send assessment reminders to all learners who completed course content but haven't taken the quiz?")) {
                                try {
                                    const res = await axiosClient.post("/api/reminders/assessments");
                                    alert(res.data.message);
                                } catch (err) {
                                    console.error("Failed to send reminders", err);
                                    alert("Failed to send reminders.");
                                }
                            }
                        }}
                        className="lms-btn-secondary !px-6 !py-3 !rounded-2xl shadow-xl backdrop-blur-md flex items-center gap-2 border-brand/20 hover:border-brand/50 text-brand"
                    >
                        <Zap size={16} />
                        Trigger Reminders
                    </button>
                    <Link to="/reports" className="lms-btn-secondary !px-6 !py-3 !rounded-2xl shadow-xl backdrop-blur-md">
                        View Detailed Reports
                    </Link>
                    {role !== "trainer" && (
                        <Link to="/admin" className="lms-btn-primary !px-6 !py-3 !rounded-2xl shadow-xl shadow-brand/20">
                            Manage Users
                        </Link>
                    )}
                </div>
            </div>

            {/* Primary Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <DashboardStatCard
                    label="Total Courses"
                    value={data?.totalSystemCourses || data?.totalCourses || 0}
                    icon={BookOpen}
                    change="Available library"
                    variant="brand"
                />
                <DashboardStatCard
                    label="Active Learners"
                    value={data?.totalLearners || 0}
                    icon={Users}
                    change="Current learners"
                    variant="blue"
                />
                <DashboardStatCard
                    label="Completion Rate"
                    value={`${data?.overallCompletionRate || 0}%`}
                    icon={CheckCircle2}
                    change="Weighted average"
                    variant="emerald"
                />
                <DashboardStatCard
                    label="Avg. Progress"
                    value={`${data?.avgProgress || 0}%`}
                    icon={TrendingUp}
                    change="Across all courses"
                    variant="purple"
                />
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Advanced Charts Section */}
                <div className="lg:col-span-2 bg-slate-900/40 p-8 rounded-[32px] border border-white/5 backdrop-blur-xl">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-xl font-bold text-white flex items-center gap-3">
                                <TrendingUp size={20} className="text-brand" />
                                Engagement Analytics
                            </h3>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Growth & Participation Trends</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="flex items-center gap-1.5 px-3 py-1 bg-brand/10 rounded-lg border border-brand/20">
                                <div className="h-2 w-2 rounded-full bg-brand animate-pulse"></div>
                                <span className="text-[10px] font-black text-brand uppercase">Live Data</span>
                            </div>
                        </div>
                    </div>

                    <div className="h-[300px] w-full mt-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={[
                                { name: "Week 1", students: 12, courses: 2 },
                                { name: "Week 2", students: 45, courses: 4 },
                                { name: "Week 3", students: 38, courses: 5 },
                                { name: "Week 4", students: 72, courses: 7 },
                            ]}>
                                <defs>
                                    <linearGradient id="colorStudents" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor={org?.primaryColor || "#eab308"} stopOpacity={0.3} />
                                        <stop offset="95%" stopColor={org?.primaryColor || "#eab308"} stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff05" />
                                <XAxis
                                    dataKey="name"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#64748b', fontSize: 10, fontWeight: 700 }}
                                    dy={10}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#64748b', fontSize: 10, fontWeight: 700 }}
                                />
                                <Tooltip
                                    cursor={{ stroke: org?.primaryColor || '#eab308', strokeWidth: 1 }}
                                    contentStyle={{
                                        backgroundColor: '#1e293b',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        borderRadius: '12px',
                                        fontSize: '12px',
                                        fontWeight: 'bold',
                                        color: '#fff',
                                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)'
                                    }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="students"
                                    stroke={org?.primaryColor || "#eab308"}
                                    strokeWidth={3}
                                    fillOpacity={1}
                                    fill="url(#colorStudents)"
                                    animationDuration={2000}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Progress Distribution Chart */}
                <div className="bg-slate-900/40 p-8 rounded-[32px] border border-white/5 backdrop-blur-xl" >
                    <h3 className="text-xl font-bold text-white flex items-center gap-3 mb-8">
                        <PieChart size={20} className="text-blue-400" />
                        Completion Mix
                    </h3>
                    <div className="h-[250px] relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <RePieChart>
                                <Pie
                                    data={[
                                        { name: "Completed", value: data?.completedEnrollments || 0 },
                                        { name: "In Progress", value: data?.inProgressEnrollments || 0 },
                                        { name: "Started", value: (data?.totalEnrollments || 0) - (data?.completedEnrollments || 0) - (data?.inProgressEnrollments || 0) }
                                    ]}
                                    innerRadius={70}
                                    outerRadius={90}
                                    paddingAngle={8}
                                    dataKey="value"
                                    stroke="none"
                                >
                                    <Cell fill="#10b981" />
                                    <Cell fill="#3b82f6" />
                                    <Cell fill="#6366f1" />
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
                        {/* Center Text */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <span className="text-3xl font-black text-white">{data?.overallCompletionRate}%</span>
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Global Rate</span>
                        </div>
                    </div>
                    {/* Legend */}
                    <div className="mt-6 grid grid-cols-2 gap-3">
                        <div className="flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]"></div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Completed</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.4)]"></div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">In Progress</span>
                        </div>
                    </div>
                </div >
            </div >

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Recent Activity / Left Column */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="bg-slate-900/40 p-8 rounded-[32px] border border-white/5 backdrop-blur-xl">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-xl font-bold text-white flex items-center gap-3">
                                <Clock size={20} className="text-brand" />
                                Recent Enrollments
                            </h3>
                            <button className="p-2 hover:bg-white/5 rounded-xl transition-colors text-slate-400 hover:text-white">
                                <MoreHorizontal size={20} />
                            </button>
                        </div>

                        <div className="space-y-4">
                            {(data?.recentEnrollments && data.recentEnrollments.length > 0) ? data.recentEnrollments.map((enrollment) => (
                                <div key={enrollment.id} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 transition-all group cursor-default">
                                    <div className="flex items-center gap-4">
                                        <div className="h-12 w-12 rounded-xl bg-slate-800 border border-white/10 flex items-center justify-center text-xl shadow-inner font-bold text-slate-500 group-hover:text-brand group-hover:scale-110 transition-all">
                                            {enrollment.userName?.charAt(0).toUpperCase() || "U"}
                                        </div>
                                        <div>
                                            <div className="text-sm font-bold text-white">
                                                {enrollment.userName} enrolled in <span className="text-brand">{enrollment.courseTitle}</span>
                                                <span className="text-slate-500 font-normal ml-1 hidden sm:inline">
                                                    by {enrollment.enrolledBy && enrollment.enrolledBy !== "Self" ? enrollment.enrolledBy : "Administrator"}
                                                </span>
                                            </div>
                                            <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1">
                                                {enrollment.createdAt ? formatDistanceToNow(new Date(enrollment.createdAt)) : "Some time"} ago
                                            </div>
                                        </div>
                                    </div>
                                    <div className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-black uppercase tracking-widest shadow-[0_0_10px_rgba(16,185,129,0.1)]">
                                        Success
                                    </div>
                                </div>
                            )) : (
                                <div className="text-center py-10 text-slate-500 italic text-sm">No recent enrollments to show.</div>
                            )}
                        </div>
                        <Link to="/reports" className="w-full block mt-6 text-center py-4 rounded-xl text-xs font-black uppercase tracking-[0.2em] text-slate-500 hover:text-white hover:bg-white/5 transition-all">
                            View All Activity
                        </Link>
                    </div>
                </div>

                <div className="space-y-8">
                    {/* Compliance Card */}
                    <div className="bg-gradient-to-br from-brand/20 to-slate-900/40 p-8 rounded-[32px] border border-brand/20 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-6 opacity-10 text-brand group-hover:scale-110 transition-transform duration-700">
                            <Target size={120} />
                        </div>
                        <div className="relative z-10">
                            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-brand mb-2">Compliance Score</h3>
                            <div className="text-5xl font-black text-white mb-2">{data?.overallCompletionRate}%</div>
                            <p className="text-xs text-slate-400 mb-6 font-medium leading-relaxed">System-wide completion is meeting safety benchmarks for the current quarter.</p>
                            <div className="w-full h-3 bg-black/40 rounded-full overflow-hidden border border-white/5 p-0.5">
                                <div className="h-full bg-brand rounded-full shadow-[0_0_15px_rgba(234,179,8,0.5)] transition-all duration-1000" style={{ width: `${data?.overallCompletionRate}%` }}></div>
                            </div>
                        </div>
                    </div>

                    {/* Quick Insight Card */}
                    <div className="bg-slate-900/40 p-6 rounded-[32px] border border-white/5 backdrop-blur-xl">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="h-8 w-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400">
                                <Zap size={16} />
                            </div>
                            <span className="text-[10px] font-black text-white uppercase tracking-widest">Active Insight</span>
                        </div>
                        <p className="text-xs text-slate-400 font-medium leading-relaxed italic">
                            "Completion rate is up <span className="text-emerald-400 font-bold">2.4%</span> since last week. Trainer feedback indicates high satisfaction in IT modules."
                        </p>
                    </div>
                </div>
            </div>
        </div >
    );

    const renderLearnerDashboard = () => (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Learner Welcome Banner */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-900/40 p-10 rounded-[40px] border border-white/5 backdrop-blur-xl relative overflow-hidden group">
                <div className="relative z-10 space-y-2">
                    <span className="text-[10px] font-black text-brand uppercase tracking-[0.2em] flex items-center gap-2">
                        <BookOpen size={12} />
                        Learner Hub
                    </span>
                    <h1 className="text-4xl font-black text-white tracking-tight">My Journey</h1>
                    <p className="text-slate-400 font-medium">Welcome back, <span className="text-white">{auth?.user?.name || "User"}</span>. Continue your path to mastery.</p>
                </div>
                <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-brand/5 to-transparent pointer-events-none group-hover:from-brand/10 transition-colors duration-1000"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <DashboardStatCard
                    label="My Enrollments"
                    value={data?.stats?.totalEnrolled || 0}
                    icon={BookOpen}
                    variant="blue"
                />
                <DashboardStatCard
                    label="Certificates"
                    value={data?.stats?.completed || 0}
                    icon={Trophy}
                    variant="emerald"
                />
                <DashboardStatCard
                    label="Overall Progress"
                    value={`${data?.stats?.avgProgress || 0}%`}
                    icon={TrendingUp}
                    variant="purple"
                />
            </div>

            <div className="space-y-8">
                <div className="flex items-center justify-between px-2">
                    <h3 className="text-xl font-bold text-white flex items-center gap-3">
                        <Target size={20} className="text-brand" />
                        Active Enrollments
                    </h3>
                    {data?.enrollments?.length > 0 && (
                        <span className="px-4 py-2 bg-white/5 rounded-full border border-white/5 text-[10px] uppercase font-black text-slate-400 tracking-widest">
                            {data.enrollments.length} Assigned
                        </span>
                    )}
                </div>

                {(data?.enrollments && Array.isArray(data.enrollments) && data.enrollments.length > 0) ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {data.enrollments.map(enr => (
                            <div key={enr._id} className="bg-slate-900/40 backdrop-blur-lg rounded-[32px] border border-white/5 overflow-hidden group hover:border-brand/30 hover:shadow-2xl hover:shadow-brand/5 transition-all duration-500 hover:-translate-y-2">
                                <div className="h-48 bg-slate-800 relative overflow-hidden">
                                    <img
                                        src={enr.course?.thumbnail || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=60"}
                                        alt={enr.course?.title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent flex flex-col justify-end p-6">
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className="text-[10px] uppercase font-black text-brand tracking-widest bg-brand/10 backdrop-blur-md px-3 py-1 rounded-full border border-brand/20">
                                                {enr.course?.category || "Technology"}
                                            </span>
                                        </div>
                                        <h4 className="font-bold text-lg text-white line-clamp-1">{enr.course?.title}</h4>
                                    </div>
                                </div>
                                <div className="p-6 space-y-6">
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between text-xs font-bold">
                                            <span className={enr.status === 'completed' ? 'text-emerald-400' : 'text-slate-400'}>
                                                {enr.status === 'completed' ? 'Mission Accomplished' : 'In Progress'}
                                            </span>
                                            <span className="text-white">{enr.progress ?? 0}%</span>
                                        </div>
                                        <div className="w-full h-1.5 bg-black/40 rounded-full overflow-hidden border border-white/5">
                                            <div
                                                className={`h-full transition-all duration-1000 ${enr.status === 'completed' ? 'bg-emerald-400' : 'bg-brand'}`}
                                                style={{ width: `${enr.progress}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        {(enr.status === 'completed' && enr.hasQuiz && !enr.quizPassed) ? (
                                            <Link to={`/quiz/${enr.quizId}`} className="block w-full">
                                                <button className="w-full lms-btn-primary !py-3 !rounded-[18px] text-xs font-black uppercase tracking-widest shadow-lg shadow-brand/20 animate-pulse">
                                                    Take Final Exam
                                                </button>
                                            </Link>
                                        ) : (enr.status === 'completed' && enr.hasQuiz && enr.quizPassed) ? (
                                            <Link to={`/courses/${enr.course?._id || enr.course}/certificate`} className="block w-full">
                                                <button className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-3 rounded-[18px] text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20">
                                                    <Trophy size={14} /> View Certificate
                                                </button>
                                            </Link>
                                        ) : (
                                            <Link to={`/courses/${enr.course?._id || enr.course}`} className="block w-full">
                                                <button className="w-full lms-btn-secondary !py-3 !rounded-[18px] text-xs font-black uppercase tracking-widest group-hover:bg-brand group-hover:text-black group-hover:border-brand transition-all">
                                                    {enr.status === 'completed' ? 'Review Content' : 'Continue Learning'}
                                                </button>
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="glass-card p-20 text-center space-y-6 border-dashed border-white/10 rounded-[40px]">
                        <div className="h-24 w-24 bg-white/5 rounded-full flex items-center justify-center mx-auto text-4xl shadow-xl">📬</div>
                        <div className="space-y-2">
                            <h4 className="text-2xl font-black text-white">No Active Enrollments</h4>
                            <p className="text-sm text-slate-500 max-w-sm mx-auto font-medium">
                                It looks quiet here. Check back soon for new assignments or explore our catalog.
                            </p>
                        </div>
                        <Link to="/courses" className="inline-block">
                            <button className="lms-btn-primary px-8 py-3 rounded-2xl shadow-xl shadow-brand/20">Browse Course Catalog</button>
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto pb-20">
            {role === "learner" ? renderLearnerDashboard() : renderAdminTrainerDashboard()}
        </div>
    );
}

function DashboardStatCard({ label, value, icon: Icon, change, variant }) {
    const colors = {
        brand: "text-brand",
        blue: "text-blue-400",
        emerald: "text-emerald-400",
        purple: "text-purple-400"
    };

    const bgColors = {
        brand: "bg-brand/10",
        blue: "bg-blue-400/10",
        emerald: "bg-emerald-400/10",
        purple: "bg-purple-400/10"
    };

    const textColors = colors[variant] || colors.brand;
    const bg = bgColors[variant] || bgColors.brand;

    return (
        <div className="bg-slate-900/40 p-6 rounded-[32px] border border-white/5 backdrop-blur-xl relative overflow-hidden group hover:-translate-y-1 transition-all duration-300 hover:shadow-2xl hover:shadow-brand/5">
            <div className="relative z-10 flex flex-col justify-between h-full">
                <div>
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">{label}</span>
                        <div className={`h-8 w-8 rounded-full ${bg} flex items-center justify-center ${textColors}`}>
                            <Icon size={14} />
                        </div>
                    </div>
                    <div className="text-3xl font-black text-white mb-2 tracking-tight">{value !== undefined ? value : "0"}</div>
                </div>
                {change && (
                    <div className="text-[10px] font-bold text-emerald-400 flex items-center gap-1 bg-emerald-400/5 w-fit px-2 py-1 rounded-full border border-emerald-400/10">
                        <span>↑</span> {change}
                    </div>
                )}
            </div>
            <div className="absolute -bottom-4 -right-4 opacity-[0.03] text-white pointer-events-none transform rotate-12 group-hover:scale-110 transition-transform duration-700">
                <Icon size={120} />
            </div>
        </div>
    );
}
