import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import {
    BookOpen,
    Clock,
    Award,
    CheckCircle,
    User,
    ArrowLeft,
    Share2,
    Calendar,
    Globe
} from "lucide-react";

const CoursePreviewPage = ({ auth }) => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [enrollment, setEnrollment] = useState(null);

    useEffect(() => {
        const fetchCourse = async () => {
            try {
                setLoading(true);
                const res = await axiosClient.get(`/api/courses/${id}`);
                setCourse(res.data);

                // Check if enrolled
                if (auth?.user?.role === 'learner') {
                    try {
                        const enrRes = await axiosClient.get(`/api/enrollments/${id}`);
                        setEnrollment(enrRes.data);
                    } catch (e) {
                        // Not enrolled or error
                    }
                }
            } catch (err) {
                console.error("Failed to fetch course", err);
            } finally {
                setLoading(false);
            }
        };
        fetchCourse();
    }, [id, auth]);

    if (loading) return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-brand border-t-transparent rounded-full animate-spin"></div>
        </div>
    );

    if (!course) return (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-8 text-center">
            <h1 className="text-3xl font-black text-white mb-4">Course Not Found</h1>
            <Link to="/courses" className="text-brand hover:underline">Return to Courses</Link>
        </div>
    );

    return (
        <div className="min-h-screen pb-20 fade-in animate-in">
            {/* Hero Section */}
            <div className="relative h-[60vh] min-h-[500px] w-full overflow-hidden shadow-2xl">
                <img
                    src={course.thumbnail || `https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1200&auto=format&fit=crop`}
                    alt={course.title}
                    className="w-full h-full object-cover animate-pan-slow"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-[#020617]/60 to-transparent"></div>
                <div className="absolute inset-0 bg-black/20 backdrop-blur-[1px]"></div>

                <div className="absolute inset-0 flex flex-col justify-end p-8 md:p-16 max-w-7xl mx-auto z-10">
                    <Link to="/courses" className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors w-fit group">
                        <div className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-brand group-hover:text-black transition-all">
                            <ArrowLeft size={16} />
                        </div>
                        <span className="font-bold text-sm tracking-wide">Back to Courses</span>
                    </Link>

                    <div className="flex flex-wrap gap-4 mb-6">
                        <span className="px-5 py-2 rounded-full bg-brand text-black text-xs font-black uppercase tracking-widest shadow-xl shadow-brand/20">
                            {course.category}
                        </span>
                        <span className="px-5 py-2 rounded-full bg-white/10 backdrop-blur-md text-white border border-white/10 text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                            <Clock size={14} className="text-brand" /> {course.duration || 4} Weeks
                        </span>
                    </div>

                    <h1 className="text-5xl md:text-7xl font-black text-white mb-8 max-w-4xl leading-tight tracking-tight drop-shadow-2xl">
                        {course.title}
                    </h1>

                    <p className="text-lg md:text-xl text-slate-300 max-w-2xl font-medium leading-relaxed mb-10 line-clamp-3">
                        {course.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-8">
                        <div className="flex items-center gap-4">
                            <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center text-white font-black border border-white/10 shadow-lg backdrop-blur-sm">
                                {course.trainer?.name?.charAt(0) || "T"}
                            </div>
                            <div>
                                <p className="text-[10px] text-brand font-black uppercase tracking-widest mb-0.5">Instructor</p>
                                <p className="text-white font-bold text-lg">{course.trainer?.name || "Expert Instructor"}</p>
                            </div>
                        </div>

                        <div className="h-10 w-px bg-white/10 hidden md:block"></div>

                        <div className="flex items-center gap-2 text-slate-300">
                            <Globe size={18} className="text-brand" />
                            <span className="text-sm font-bold">100% Online</span>
                        </div>

                        <div className="flex items-center gap-2 text-slate-300">
                            <Award size={18} className="text-brand" />
                            <span className="text-sm font-bold">Certificate of Completion</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Section */}
            <div className="max-w-7xl mx-auto px-6 md:px-16 mt-16 grid grid-cols-1 lg:grid-cols-3 gap-12">

                {/* Main Column */}
                <div className="lg:col-span-2 space-y-16">

                    {/* About */}
                    <div className="space-y-8">
                        <h3 className="text-2xl font-black text-white flex items-center gap-3 uppercase tracking-wide">
                            <BookOpen className="text-brand" size={28} /> About This Course
                        </h3>
                        <div className="prose prose-invert prose-lg text-slate-300 leading-relaxed font-light">
                            <p>{course.description}</p>
                            <p>This comprehensive course is designed to take you from basics to advanced concepts. You will learn through a mix of video lectures, reading materials, and interactive quizzes.</p>
                        </div>
                    </div>

                    {/* Syllabus */}
                    <div className="space-y-8">
                        <h3 className="text-2xl font-black text-white flex items-center gap-3 uppercase tracking-wide">
                            <CheckCircle className="text-brand" size={28} /> Syllabus
                        </h3>
                        <div className="space-y-4">
                            {course.modules?.map((mod, idx) => (
                                <div key={idx} className="bg-slate-900/40 backdrop-blur-md border border-white/5 rounded-[24px] p-8 hover:border-brand/30 transition-all duration-300 group">
                                    <h4 className="text-xl font-black text-white mb-6 flex justify-between items-center">
                                        <span className="group-hover:text-brand transition-colors">Module {idx + 1}: {mod.title}</span>
                                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 bg-white/5 px-3 py-1.5 rounded-full border border-white/5 group-hover:bg-brand/10 group-hover:text-brand group-hover:border-brand/20 transition-all">
                                            {mod.lessons?.length || 0} Lessons
                                        </span>
                                    </h4>
                                    <ul className="space-y-3">
                                        {mod.lessons?.map((l, i) => (
                                            <li key={i} className="text-slate-400 text-sm flex items-center gap-4 group/lesson p-2 rounded-xl hover:bg-white/5 transition-colors">
                                                <div className="h-2 w-2 rounded-full bg-slate-700 group-hover/lesson:bg-brand transition-colors"></div>
                                                <span className="font-medium">{l.title}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Sidebar */}
                <div className="space-y-8">
                    <div className="bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-[40px] p-8 sticky top-32 shadow-2xl shadow-black/50">
                        <h3 className="text-2xl font-black text-white mb-8 tracking-tight">Start Learning</h3>

                        {enrollment ? (
                            <button
                                onClick={() => navigate(`/courses/${id}`)}
                                className="w-full bg-brand text-black hover:bg-brand/90 py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-2xl shadow-brand/20 mb-6 transition-all hover:scale-[1.02] active:scale-[0.98]"
                            >
                                Continue Course
                            </button>
                        ) : (
                            <div className="p-8 bg-brand/5 border border-brand/10 rounded-3xl mb-8 text-center backdrop-blur-sm">
                                <p className="text-brand font-black uppercase tracking-widest text-xs mb-2">Enrollment Restricted</p>
                                <p className="text-slate-400 text-sm font-medium leading-relaxed">Please contact your administrator to be enrolled in this course.</p>
                            </div>
                        )}

                        <div className="space-y-5 pt-8 border-t border-white/5">
                            <div className="flex items-center justify-between text-sm group">
                                <span className="text-slate-500 font-bold uppercase tracking-wider text-xs group-hover:text-slate-400 transition-colors">Duration</span>
                                <span className="text-white font-bold">{course.duration || 'Flexible'}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm group">
                                <span className="text-slate-500 font-bold uppercase tracking-wider text-xs group-hover:text-slate-400 transition-colors">Lectures</span>
                                <span className="text-white font-bold">{course.modules?.reduce((acc, m) => acc + m.lessons.length, 0)}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm group">
                                <span className="text-slate-500 font-bold uppercase tracking-wider text-xs group-hover:text-slate-400 transition-colors">Level</span>
                                <span className="text-white font-bold">All Levels</span>
                            </div>
                            <div className="flex items-center justify-between text-sm group">
                                <span className="text-slate-500 font-bold uppercase tracking-wider text-xs group-hover:text-slate-400 transition-colors">Language</span>
                                <span className="text-white font-bold">English</span>
                            </div>
                        </div>

                        <button className="w-full mt-8 py-4 border border-white/10 rounded-2xl text-slate-400 hover:text-white hover:bg-white/5 transition-all text-xs font-black uppercase tracking-widest flex items-center justify-center gap-3">
                            <Share2 size={16} /> Share Course
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default CoursePreviewPage;
