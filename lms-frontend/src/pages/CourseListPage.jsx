import React, { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import { Link } from "react-router-dom";
import {
    BookOpen,
    Plus,
    Search,
    Filter,
    ChevronRight,
    Edit2,
    Trash2,
    Book,
    GraduationCap,
    Grid,
    List
} from "lucide-react";

const CourseListPage = ({ auth }) => {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [enrollments, setEnrollments] = useState([]);
    const [viewMode, setViewMode] = useState("grid"); // grid | list

    const [selectedCourse, setSelectedCourse] = useState(null);

    const isTrainer = auth?.user?.role === "trainer";
    const currentUserId = auth?.user?.id || auth?.user?._id;

    useEffect(() => {
        fetchCourses();
        if (auth?.user?.role === "learner") {
            fetchEnrollments();
        }
    }, [auth]);

    const fetchCourses = async () => {
        try {
            setLoading(true);
            const res = await axiosClient.get("/api/courses");
            setCourses(res.data);
        } catch (err) {
            console.error("Failed to fetch courses:", err);
        } finally {
            setLoading(false);
        }
    };

    const fetchEnrollments = async () => {
        try {
            const res = await axiosClient.get("/api/reports/learner-summary");
            setEnrollments(res.data.enrollments || []);
        } catch (err) {
            console.error("Failed to fetch enrollments", err);
        }
    };

    const isEnrolled = (courseId) => enrollments.some(e => (e.course?._id === courseId || e.course === courseId));

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this course?")) return;
        try {
            await axiosClient.delete(`/api/courses/${id}`);
            setCourses(courses.filter(c => c._id !== id));
        } catch (err) {
            alert("Failed to delete course");
        }
    };

    const filteredCourses = courses.filter(course =>
        course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="max-w-7xl mx-auto pb-20 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">

            {/* Premium Header Banner */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-900/40 p-10 rounded-[40px] border border-white/5 backdrop-blur-xl relative overflow-hidden group">
                <div className="relative z-10 space-y-2">
                    <span className="text-[10px] font-black text-brand uppercase tracking-[0.2em] flex items-center gap-2">
                        <GraduationCap size={12} />
                        Professional Development
                    </span>
                    <h1 className="text-4xl font-black text-white tracking-tight">Explore Courses</h1>
                    <p className="text-slate-400 font-medium max-w-xl">
                        Discover expert-led courses designed to elevate your skills and career.
                    </p>
                </div>
                <div className="absolute right-0 top-0 h-full w-1/2 bg-gradient-to-l from-brand/5 to-transparent pointer-events-none group-hover:from-brand/10 transition-colors duration-1000"></div>

                {isTrainer && (
                    <Link
                        to="/courses/create"
                        className="relative z-10 lms-btn-primary flex items-center gap-2 !py-3 !px-6 !rounded-2xl shadow-xl shadow-brand/20 hover:scale-[1.02] active:scale-95 transition-all"
                    >
                        <Plus size={18} strokeWidth={3} />
                        <span className="font-black">Create Course</span>
                    </Link>
                )}
            </div>

            {/* Search and Filters */}
            <div className="bg-slate-900/40 p-4 rounded-[32px] border border-white/5 backdrop-blur-xl flex flex-col md:flex-row gap-4 items-center">
                <div className="relative flex-1 w-full group">
                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand transition-colors" size={18} />
                    <input
                        type="text"
                        placeholder="Search courses by title or category..."
                        className="w-full bg-slate-950/50 border border-white/10 rounded-2xl py-3.5 pl-14 pr-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-brand/50 focus:bg-slate-950 transition-all font-medium"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex gap-2 w-full md:w-auto p-1.5 bg-slate-950/50 rounded-2xl border border-white/5">
                    <button
                        onClick={() => setViewMode("grid")}
                        className={`flex items-center justify-center p-2.5 rounded-xl transition-all ${viewMode === 'grid' ? 'bg-slate-800 text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}
                    >
                        <Grid size={18} />
                    </button>
                    <button
                        onClick={() => setViewMode("list")}
                        className={`flex items-center justify-center p-2.5 rounded-xl transition-all ${viewMode === 'list' ? 'bg-slate-800 text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}
                    >
                        <List size={18} />
                    </button>
                </div>
            </div>

            {/* Course Grid */}
            {loading ? (
                <div className={`grid ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'} gap-6`}>
                    {[...Array(6)].map((_, i) => (
                        <div key={i} className={`bg-slate-900/40 border border-white/5 rounded-[32px] animate-pulse ${viewMode === 'grid' ? 'h-96' : 'h-48'}`}></div>
                    ))}
                </div>
            ) : filteredCourses.length > 0 ? (
                <div className={`grid ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8' : 'grid-cols-1 gap-4'}`}>
                    {filteredCourses.map((course) => (
                        <div
                            key={course._id}
                            className={`group bg-slate-900/40 border border-white/5 rounded-[32px] hover:border-brand/30 hover:shadow-2xl hover:shadow-brand/5 transition-all duration-500 overflow-hidden flex ${viewMode === 'grid' ? 'flex-col' : 'flex-col md:flex-row items-center p-4 gap-6'}`}
                        >
                            <div className={`relative overflow-hidden ${viewMode === 'grid' ? 'h-52 w-full' : 'h-48 w-full md:w-64 md:h-40 rounded-2xl shrink-0'}`}>
                                <img
                                    src={course.thumbnail || `https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800&auto=format&fit=crop`}
                                    alt={course.title}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent"></div>
                                <div className="absolute top-4 right-4 flex gap-2">
                                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider backdrop-blur-md border ${course.status === 'published'
                                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                        : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                        }`}>
                                        {course.status}
                                    </span>
                                </div>
                                {viewMode === 'grid' && (
                                    <div className="absolute bottom-4 left-4">
                                        <span className="px-3 py-1 bg-brand text-black text-[10px] font-black rounded-lg uppercase tracking-tight shadow-xl shadow-black/50">
                                            {course.category}
                                        </span>
                                    </div>
                                )}
                            </div>

                            <div className={`${viewMode === 'grid' ? 'p-8 pt-6 flex flex-col flex-1' : 'flex-1 w-full'}`}>
                                <div className="mb-4">
                                    {viewMode === 'list' && (
                                        <span className="inline-block px-2 py-0.5 rounded-md bg-brand/10 text-brand text-[10px] font-black uppercase tracking-wider mb-2">
                                            {course.category}
                                        </span>
                                    )}
                                    <h3 className="text-xl font-black text-white group-hover:text-brand transition-colors line-clamp-1 leading-tight mb-2">
                                        {course.title}
                                    </h3>
                                    <p className="text-slate-500 text-xs line-clamp-2 font-medium leading-relaxed">
                                        {course.description || "Master new skills with comprehensive, hands-on lessons designed for professionals."}
                                    </p>
                                </div>

                                <div className={`flex items-center justify-between ${viewMode === 'grid' ? 'mt-auto pt-6 border-t border-white/5' : ''}`}>
                                    <div className="flex items-center gap-3">
                                        <div className="h-8 w-8 rounded-lg bg-slate-800 flex items-center justify-center text-[10px] font-black border border-white/5 text-slate-400 group-hover:text-white group-hover:bg-slate-700 transition-colors">
                                            {course.trainer?.name?.charAt(0) || "T"}
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Trainer</span>
                                            <span className="text-xs text-slate-300 font-bold">{course.trainer?.name || "Unknown"}</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4">
                                        <div className="flex items-center gap-1.5 text-slate-500">
                                            <BookOpen size={14} className="text-brand" />
                                            <span className="text-[10px] font-black">{course.modules?.length || 0} Modules</span>
                                        </div>
                                    </div>
                                </div>

                                <div className={`mt-6 flex gap-3 ${viewMode === 'list' ? 'md:max-w-xs' : ''}`}>
                                    {auth.user.role === 'learner' && (
                                        isEnrolled(course._id) ? (
                                            <Link
                                                to={`/courses/${course._id}`}
                                                className="flex-1 lms-btn-primary !py-3 !rounded-xl text-center text-xs font-black flex items-center justify-center gap-2 shadow-lg shadow-brand/10 active:scale-95 transition-all"
                                            >
                                                <span>Continue</span>
                                                <ChevronRight size={14} />
                                            </Link>
                                        ) : (
                                            <Link
                                                to={`/courses/${course._id}/preview`}
                                                className="flex-1 bg-white/5 hover:bg-white/10 text-white border border-white/10 !py-3 !rounded-xl text-center text-xs font-black transition-all uppercase tracking-wider flex items-center justify-center"
                                            >
                                                Details
                                            </Link>
                                        )
                                    )}

                                    {auth.user.role !== 'learner' && (
                                        <Link
                                            to={`/courses/${course._id}`}
                                            className="flex-1 bg-white/5 hover:bg-white/10 text-white border border-white/10 !py-3 !rounded-xl text-center text-xs font-black flex items-center justify-center gap-2 transition-all"
                                        >
                                            View
                                        </Link>
                                    )}

                                    {isTrainer && (
                                        (course.trainer?._id?.toString() === currentUserId?.toString()) ||
                                        (course.trainer === currentUserId?.toString())
                                    ) && (
                                            <>
                                                <Link to={`/courses/edit/${course._id}`} className="p-3 bg-slate-800 hover:bg-brand hover:text-black rounded-xl text-slate-400 transition-all border border-white/5">
                                                    <Edit2 size={16} />
                                                </Link>
                                                <button onClick={() => handleDelete(course._id)} className="p-3 bg-slate-800 hover:bg-red-500 hover:text-white rounded-xl text-red-500 transition-all border border-white/5">
                                                    <Trash2 size={16} />
                                                </button>
                                            </>
                                        )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="bg-slate-900/40 border border-white/5 rounded-[40px] p-20 text-center flex flex-col items-center justify-center">
                    <div className="h-20 w-20 bg-slate-800/50 rounded-full flex items-center justify-center mb-6">
                        <Book size={32} className="text-slate-600" />
                    </div>
                    <h2 className="text-2xl font-black text-white mb-2">No Courses Found</h2>
                    <p className="text-slate-400 max-w-sm mx-auto mb-8 font-medium">We couldn't find any courses matching your search criteria. Try adjusting your filters.</p>
                    <button onClick={() => setSearchTerm("")} className="lms-btn-secondary !px-8 !py-3">Clear Search</button>
                </div>
            )}


        </div>
    );
};

export default CourseListPage;
