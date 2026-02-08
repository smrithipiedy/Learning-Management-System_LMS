import React, { useState, useEffect, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import { format } from "date-fns";
import {
    ChevronLeft,
    ChevronRight,
    Menu,
    X,
    CheckCircle2,
    PlayCircle,
    FileText,
    ExternalLink,
    BookOpen,
    ArrowLeft,
    Check,
    UserPlus,
    UserMinus,
    Search,
    Users,
    Award,
    Trophy,
    Send,
    MessageSquare
} from "lucide-react";

const LessonViewer = ({ auth }) => {
    const { id } = useParams();

    const [course, setCourse] = useState(null);
    const [enrollment, setEnrollment] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeLesson, setActiveLesson] = useState(null);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [completing, setCompleting] = useState(false);

    // Admin enrollment states
    const [showEnrollModal, setShowEnrollModal] = useState(false);
    const [allLearners, setAllLearners] = useState([]);
    const [enrolledLearners, setEnrolledLearners] = useState([]);
    const [learnerSearch, setLearnerSearch] = useState("");
    const [enrolling, setEnrolling] = useState(null);

    const userRole = auth?.user?.role;
    // isAdmin is for viewing hidden content (like mastery section hiding)
    const isAdmin = userRole === "admin" || userRole === "super_admin";

    // canEnroll is stricter - ONLY 'admin' role, explicitly excluding 'super_admin' as requested
    const canEnroll = userRole === "admin";
    const isLearner = userRole === "learner";
    const currentUserId = auth?.user?.id || auth?.user?._id;
    const isCourseTrainer = userRole === "trainer" && (course?.trainer?._id === currentUserId || course?.trainer === currentUserId);
    const isEnrolledLearner = isLearner && !!enrollment;

    // Flatten all lessons into a single array for easy navigation
    const allLessons = useMemo(() => {
        if (!course) return [];
        return course.modules?.flatMap(m => m.lessons) || [];
    }, [course]);

    const activeIndex = useMemo(() => {
        if (!activeLesson || !allLessons.length) return -1;
        return allLessons.findIndex(l => l._id === activeLesson._id);
    }, [activeLesson, allLessons]);

    useEffect(() => {
        fetchData();
    }, [id]);

    useEffect(() => {
        if (canEnroll) {
            fetchLearners();
            fetchEnrolledLearners();
        }
    }, [canEnroll, id]);

    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null);

            const courseRes = await axiosClient.get(`/api/courses/${id}`);
            if (!courseRes.data) throw new Error("Course data empty");

            setCourse(courseRes.data);

            const firstModule = courseRes.data.modules?.[0];
            const firstLesson = firstModule?.lessons?.[0];

            if (!activeLesson && firstLesson) {
                setActiveLesson(firstLesson);
            }

            // Fetch enrollment for learners only
            if (isLearner) {
                try {
                    const enrollmentRes = await axiosClient.get(`/api/enrollments/${id}`);
                    setEnrollment(enrollmentRes.data);
                } catch (enrErr) {
                    console.warn("Enrollment fetch skipped:", enrErr.message);
                }
            }
        } catch (err) {
            console.error("LessonViewer: Fetch failed:", err);
            setError(err.response?.data?.message || err.message || "Failed to load course");
        } finally {
            setLoading(false);
        }
    };

    const fetchLearners = async () => {
        try {
            const res = await axiosClient.get("/api/users");
            const learners = res.data.filter(u => u.role === "learner" && u.isActive);
            setAllLearners(learners);
        } catch (err) {
            console.error("Failed to fetch learners:", err);
        }
    };

    const fetchEnrolledLearners = async () => {
        try {
            const res = await axiosClient.get(`/api/reports/course/${id}`);
            setEnrolledLearners(res.data.enrollments?.map(e => e.user?._id) || []);
        } catch (err) {
            console.error("Failed to fetch enrolled learners:", err);
        }
    };

    const handleEnrollLearner = async (userId) => {
        try {
            setEnrolling(userId);
            await axiosClient.post("/api/enrollments/admin/enroll", {
                userId,
                courseId: id
            });
            await fetchEnrolledLearners();
            // alert("Learner enrolled successfully!"); 
        } catch (err) {
            alert(err.response?.data?.message || "Enrollment failed");
        } finally {
            setEnrolling(null);
        }
    };

    const handleUnenrollLearner = async (userId) => {
        if (!window.confirm("Are you sure you want to unenroll this learner? Progress will be lost.")) return;

        try {
            setEnrolling(userId);
            await axiosClient.post("/api/enrollments/admin/unenroll", {
                userId,
                courseId: id
            });
            await fetchEnrolledLearners();
        } catch (err) {
            console.error("Unenroll error:", err);
            alert(err.response?.data?.message ? `${err.response.data.message}${err.response.data.error ? ': ' + err.response.data.error : ''}` : "Unenrollment failed");
        } finally {
            setEnrolling(null);
        }
    };

    const handleMarkComplete = async () => {
        if (!activeLesson || completing) return;
        try {
            setCompleting(true);
            const res = await axiosClient.post(`/api/enrollments/${id}/complete-lesson`, {
                lessonId: activeLesson._id
            });
            setEnrollment(res.data);
        } catch (err) {
            console.error("Error marking lesson complete:", err);
        } finally {
            setCompleting(false);
        }
    };

    const handleNext = () => {
        if (activeIndex < allLessons.length - 1) {
            setActiveLesson(allLessons[activeIndex + 1]);
        }
    };

    const handlePrevious = () => {
        if (activeIndex > 0) {
            setActiveLesson(allLessons[activeIndex - 1]);
        }
    };

    const isCompleted = (lessonId) => {
        return enrollment?.completedLessons?.includes(lessonId);
    };

    const isLearnerEnrolled = (userId) => enrolledLearners.includes(userId);

    const filteredLearners = allLearners.filter(l =>
        l.name.toLowerCase().includes(learnerSearch.toLowerCase()) ||
        l.email.toLowerCase().includes(learnerSearch.toLowerCase())
    );

    if (loading) return (
        <div className="h-screen flex flex-col items-center justify-center bg-slate-950">
            <div className="h-12 w-12 border-4 border-brand border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Loading Course...</p>
        </div>
    );

    if (error || !course) return (
        <div className="h-screen flex flex-col items-center justify-center bg-slate-950 p-6">
            <div className="glass-card p-12 text-center space-y-6 max-w-md">
                <div className="h-20 w-20 bg-red-500/10 border border-red-500/20 rounded-3xl flex items-center justify-center mx-auto">
                    <X className="text-red-400" size={40} />
                </div>
                <div>
                    <h2 className="text-2xl font-black text-white mb-2">Access Denied / Not Found</h2>
                    <p className="text-slate-400 font-medium">{error || "Course not found."}</p>
                </div>
                <Link to="/courses" className="lms-btn-primary inline-block w-full py-4">
                    Return to Library
                </Link>
            </div>
        </div>
    );

    return (
        <>
            {/* Admin Enrollment Modal */}
            {canEnroll && showEnrollModal && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-slate-950/90 backdrop-blur-xl"
                        onClick={() => setShowEnrollModal(false)}
                    ></div>
                    <div className="relative glass-card max-w-2xl w-full max-h-[85vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-300 rounded-[40px] border-brand/30 shadow-2xl shadow-brand/10">
                        {/* Modal Header */}
                        <div className="p-8 border-b border-white/10 flex justify-between items-center bg-slate-900/60">
                            <div className="flex items-center gap-4">
                                <div className="h-14 w-14 rounded-2xl bg-brand/20 border border-brand/30 flex items-center justify-center">
                                    <Users className="text-brand" size={28} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-white">Enroll Learners</h2>
                                    <p className="text-sm text-slate-400 font-medium mt-1">
                                        Assign <span className="text-brand font-bold">{course.title}</span> to learners
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowEnrollModal(false)}
                                className="p-3 hover:bg-white/10 rounded-2xl transition-colors"
                            >
                                <X className="text-slate-400" size={24} />
                            </button>
                        </div>

                        {/* Search Bar */}
                        <div className="p-6 border-b border-white/5 bg-black/20">
                            <div className="relative">
                                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                                <input
                                    type="text"
                                    placeholder="Search learners by name or email..."
                                    value={learnerSearch}
                                    onChange={(e) => setLearnerSearch(e.target.value)}
                                    className="w-full bg-slate-900/60 border border-white/10 rounded-2xl py-4 pl-14 pr-4 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-brand/50 font-medium"
                                />
                            </div>
                            <div className="flex items-center justify-between mt-4 text-xs">
                                <span className="text-slate-500 font-medium">{filteredLearners.length} learners found</span>
                                <span className="text-brand font-black bg-brand/10 px-4 py-2 rounded-full border border-brand/20">
                                    {enrolledLearners.length} Already Enrolled
                                </span>
                            </div>
                        </div>

                        {/* Learner List */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-3 custom-scrollbar">
                            {filteredLearners.length > 0 ? filteredLearners.map(learner => (
                                <div
                                    key={learner._id}
                                    className={`flex items-center justify-between p-5 rounded-2xl border transition-all ${isLearnerEnrolled(learner._id)
                                        ? 'bg-emerald-500/5 border-emerald-500/20'
                                        : 'bg-white/5 border-white/5 hover:border-brand/30 hover:bg-white/10'
                                        }`}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`h-12 w-12 rounded-xl flex items-center justify-center text-sm font-black ${isLearnerEnrolled(learner._id)
                                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                            : 'bg-slate-800 text-slate-400 border border-white/5'
                                            }`}>
                                            {learner.name?.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="font-bold text-white">{learner.name}</p>
                                            <p className="text-xs text-slate-500">{learner.email}</p>
                                        </div>
                                    </div>
                                    {isLearnerEnrolled(learner._id) ? (
                                        <button
                                            onClick={() => handleUnenrollLearner(learner._id)}
                                            disabled={enrolling === learner._id}
                                            className="px-5 py-2.5 rounded-full border border-red-500/20 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-black flex items-center gap-2 transition-all"
                                        >
                                            {enrolling === learner._id ? (
                                                <div className="w-3 h-3 border-2 border-red-400/50 border-t-red-400 rounded-full animate-spin"></div>
                                            ) : (
                                                <UserMinus size={16} />
                                            )}
                                            {enrolling === learner._id ? "Removing..." : "Unenroll"}
                                        </button>
                                    ) : (
                                        <button
                                            onClick={() => handleEnrollLearner(learner._id)}
                                            disabled={enrolling === learner._id}
                                            className="lms-btn-primary !py-3 !px-6 text-xs font-black flex items-center gap-2 disabled:opacity-50 shadow-xl shadow-brand/20"
                                        >
                                            <UserPlus size={16} />
                                            {enrolling === learner._id ? "Enrolling..." : "Enroll"}
                                        </button>
                                    )}
                                </div>
                            )) : (
                                <div className="text-center py-16 text-slate-500">
                                    <Users size={48} className="mx-auto mb-4 opacity-20" />
                                    <p className="font-medium">No learners found matching your search.</p>
                                </div>
                            )}
                        </div>

                        {/* Modal Footer */}
                        <div className="p-6 border-t border-white/10 bg-slate-900/60">
                            <button
                                onClick={() => setShowEnrollModal(false)}
                                className="w-full lms-btn-secondary py-4 rounded-2xl font-black text-sm uppercase tracking-widest"
                            >
                                Done
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="flex h-[calc(100vh-80px)] overflow-hidden bg-slate-950/20 backdrop-blur-sm -m-4 md:-m-8">
                {/* Sidebar Navigation */}
                <div className={`
                    ${sidebarOpen ? 'w-80' : 'w-0'} 
                    transition-all duration-300 border-r border-white/5 bg-slate-900/60 flex flex-col overflow-hidden z-20
                `}>
                    <div className="p-6 border-b border-white/5">
                        <Link to="/courses" className="flex items-center gap-2 text-slate-500 hover:text-brand transition-colors text-[10px] font-black uppercase tracking-widest mb-4">
                            <ArrowLeft size={14} /> Back to Courses
                        </Link>
                        <h2 className="text-xl font-black text-white leading-tight line-clamp-2">{course.title}</h2>

                        {isLearner && (
                            <div className="mt-4 flex items-center gap-3">
                                <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-brand shadow-[0_0_10px_rgba(234,179,8,0.5)] transition-all duration-1000"
                                        style={{ width: `${enrollment?.progress || 0}%` }}
                                    ></div>
                                </div>
                                <span className="text-[10px] font-black text-brand tracking-tighter">{enrollment?.progress || 0}%</span>
                            </div>
                        )}

                        {canEnroll && (
                            <button
                                onClick={() => setShowEnrollModal(true)}
                                className="mt-4 w-full lms-btn-primary !py-4 flex items-center justify-center gap-3 text-sm font-black shadow-xl shadow-brand/20"
                            >
                                <UserPlus size={20} />
                                Enroll Learners
                            </button>
                        )}
                        {isCourseTrainer && (
                            <Link
                                to={`/courses/${id}/monitor`}
                                className="mt-2 w-full lms-btn-secondary !py-4 flex items-center justify-center gap-3 text-sm font-black border border-white/10"
                            >
                                <Users size={20} />
                                Monitor Learners
                            </Link>
                        )}
                        {enrollment?.status === 'completed' && (
                            <div className="mt-6 mb-4 animate-in fade-in slide-in-from-left-4 duration-700">
                                <h3 className="text-[9px] font-black text-brand uppercase tracking-[0.2em] mb-2 px-1 flex items-center gap-2">
                                    <Award size={12} /> Final Assessment
                                </h3>
                                <QuizListSidebar courseId={course._id} />
                            </div>
                        )}
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-8 custom-scrollbar">
                        {course.modules.map((module, mIndex) => (
                            <div key={mIndex} className="space-y-3">
                                <div className="flex items-center justify-between px-2">
                                    <h3 className="text-[9px] font-black text-slate-600 uppercase tracking-[0.2em]">
                                        Module {mIndex + 1}: {module.title}
                                    </h3>
                                </div>
                                <div className="space-y-1">
                                    {module.lessons.map((lesson, lIndex) => {
                                        const completed = isCompleted(lesson._id);
                                        const active = activeLesson?._id === lesson._id;
                                        return (
                                            <button
                                                key={lIndex}
                                                onClick={() => setActiveLesson(lesson)}
                                                className={`
                                                    w-full flex items-center gap-3 p-3.5 rounded-2xl transition-all duration-300 group relative
                                                    ${active
                                                        ? 'bg-brand text-black shadow-xl shadow-brand/20 scale-[1.02] z-10'
                                                        : 'text-slate-400 hover:bg-white/5 hover:text-white'}
                                                `}
                                            >
                                                <div className={`
                                                    h-8 w-8 rounded-xl flex items-center justify-center transition-colors
                                                    ${active ? 'bg-black/10' : completed ? 'bg-emerald-500/10 text-emerald-400' : 'bg-white/5 text-slate-500 group-hover:text-brand'}
                                                `}>
                                                    {completed && !active ? <Check size={16} /> : (
                                                        <>
                                                            {lesson.contentType === 'video' && <PlayCircle size={18} />}
                                                            {lesson.contentType === 'pdf' && <FileText size={18} />}
                                                            {lesson.contentType === 'link' && <ExternalLink size={18} />}
                                                            {lesson.contentType === 'text' && <BookOpen size={18} />}
                                                        </>
                                                    )}
                                                </div>
                                                <span className="text-xs font-bold truncate text-left flex-1">{lesson.title}</span>
                                                {active && <ChevronRight size={14} className="opacity-50" />}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>


                </div>

                {/* Main Content Area */}
                <div className="flex-1 flex flex-col min-w-0 bg-black/40 relative">
                    {/* Content Header Control Bar */}
                    <div className="h-20 flex items-center justify-between px-8 border-b border-white/5 bg-slate-900/40 backdrop-blur-xl z-10">
                        <div className="flex items-center gap-6">
                            <button
                                onClick={() => setSidebarOpen(!sidebarOpen)}
                                className="p-3 bg-white/5 hover:bg-white/10 border border-white/5 rounded-2xl text-slate-400 hover:text-white transition-all"
                            >
                                {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
                            </button>
                            <div className="hidden lg:block">
                                <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest block mb-1">Active Lesson</span>
                                <h3 className="text-sm font-black text-white">{activeLesson?.title || "Curriculum Overview"}</h3>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            {canEnroll && (
                                <button
                                    onClick={() => setShowEnrollModal(true)}
                                    className="hidden md:flex lms-btn-secondary !py-3 !px-5 items-center gap-2 text-xs font-black"
                                >
                                    <UserPlus size={16} />
                                    Manage Enrollments
                                </button>
                            )}
                            <button
                                onClick={handlePrevious}
                                disabled={activeIndex <= 0}
                                className="p-3 bg-white/5 disabled:opacity-20 border border-white/5 rounded-2xl text-slate-400 hover:text-white transition-all flex items-center gap-2 text-xs font-bold"
                            >
                                <ChevronLeft size={18} /> <span className="hidden sm:inline">Previous</span>
                            </button>
                            <button
                                onClick={handleNext}
                                disabled={activeIndex >= allLessons.length - 1}
                                className="lms-btn-primary !py-3 !px-6 flex items-center gap-2 text-xs font-black disabled:opacity-20 transition-all"
                            >
                                <span className="hidden sm:inline">Next Lesson</span> <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>

                    {/* Lesson Body */}
                    <div className="flex-1 overflow-y-auto p-4 md:p-12 custom-scrollbar">
                        {!activeLesson ? (
                            <div className="h-full flex flex-col items-center justify-center space-y-6 animate-in fade-in duration-1000">
                                <div className="h-24 w-24 bg-white/5 border border-white/5 rounded-[32px] flex items-center justify-center text-slate-800">
                                    <BookOpen size={48} />
                                </div>
                                <div className="text-center space-y-2">
                                    <h2 className="text-2xl font-black text-white">Course Curriculum</h2>
                                    <p className="text-slate-500 font-medium max-w-sm mx-auto">Select a lesson from the sidebar to begin.</p>
                                </div>
                            </div>
                        ) : (
                            <div className="max-w-5xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
                                {/* Content Renderers */}
                                {activeLesson.contentType === 'video' && (
                                    <div className="aspect-video w-full rounded-[32px] overflow-hidden bg-black border border-white/5 shadow-[0_32px_64px_-12px_rgba(0,0,0,0.8)]">
                                        {activeLesson.contentUrl.includes('youtube.com') || activeLesson.contentUrl.includes('youtu.be') ? (
                                            <iframe
                                                src={activeLesson.contentUrl.replace('watch?v=', 'embed/').split('&')[0]}
                                                className="w-full h-full"
                                                frameBorder="0"
                                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                allowFullScreen
                                            ></iframe>
                                        ) : (
                                            <video
                                                src={activeLesson.contentUrl}
                                                controls
                                                className="w-full h-full"
                                            />
                                        )}
                                    </div>
                                )}

                                {activeLesson.contentType === 'pdf' && (
                                    <div className="h-[800px] w-full rounded-[32px] overflow-hidden bg-slate-900 border border-white/5 shadow-2xl">
                                        <iframe src={activeLesson.contentUrl} className="w-full h-full"></iframe>
                                    </div>
                                )}

                                {activeLesson.contentType === 'text' && (
                                    <div className="glass-card !bg-slate-900/40 p-10 md:p-16 border-white/5 rounded-[40px] shadow-2xl">
                                        <div className="flex items-center gap-3 mb-8">
                                            <span className="h-px flex-1 bg-white/5"></span>
                                            <BookOpen size={20} className="text-brand opacity-50" />
                                            <span className="h-px flex-1 bg-white/5"></span>
                                        </div>
                                        <h1 className="text-4xl md:text-5xl font-black mb-10 text-white text-center leading-tight tracking-tight">{activeLesson.title}</h1>
                                        <div className="text-slate-300 text-lg leading-[1.8] whitespace-pre-wrap font-medium">
                                            {activeLesson.contentText}
                                        </div>
                                    </div>
                                )}

                                {activeLesson.contentType === 'link' && (
                                    <div className="glass-card !bg-white/5 p-20 text-center space-y-8 rounded-[48px] border-dashed border-white/10">
                                        <div className="h-24 w-24 bg-brand/10 border border-brand/20 rounded-full flex items-center justify-center mx-auto shadow-2xl shadow-brand/20">
                                            <ExternalLink size={40} className="text-brand" />
                                        </div>
                                        <div className="space-y-3">
                                            <h2 className="text-3xl font-black text-white">External Knowledge Hub</h2>
                                            <p className="text-slate-400 font-medium max-w-md mx-auto">This lesson utilizes interactive external resources. Access them via the secure link below.</p>
                                        </div>
                                        <a
                                            href={activeLesson.contentUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="lms-btn-primary inline-flex items-center gap-3 px-10 py-4 shadow-2xl shadow-brand/40 uppercase font-black tracking-widest text-sm"
                                        >
                                            Dive into Resource <ExternalLink size={20} />
                                        </a>
                                    </div>
                                )}

                                {/* Completion Action Hub - Only for Learners */}
                                {isLearner && (
                                    <div className="pt-16 pb-10 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-8">
                                        <div className="text-center md:text-left">
                                            <h4 className="text-2xl font-black text-white mb-2">Lesson Mastery</h4>
                                            <p className="text-slate-500 font-medium">Signal your achievement once you've absorbed the content.</p>
                                        </div>

                                        {isCompleted(activeLesson._id) ? (
                                            <div className="flex items-center gap-3 px-8 py-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-2xl font-black uppercase text-xs tracking-[0.2em]">
                                                <CheckCircle2 size={24} /> Lesson Achieved
                                            </div>
                                        ) : (
                                            <button
                                                onClick={handleMarkComplete}
                                                disabled={completing}
                                                className="lms-btn-secondary flex items-center gap-3 px-10 py-4 hover:!bg-brand hover:!text-black hover:!border-brand transition-all border-white/10 font-bold uppercase text-xs tracking-widest shadow-xl group/complete"
                                            >
                                                <CheckCircle2 size={20} className="group-hover/complete:scale-125 transition-transform" />
                                                {completing ? "Recording..." : "Mark as Complete"}
                                            </button>
                                        )}
                                    </div>
                                )}

                                {/* General Course Discussion - Only for Specific Trainer or Enrolled Learners */}
                                {(isCourseTrainer || isEnrolledLearner) && (
                                    <CourseComments courseId={id} auth={auth} enrollment={enrollment} isCourseTrainer={isCourseTrainer} />
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div >
        </>
    );
};

const QuizListSidebar = ({ courseId }) => {
    const [quizzes, setQuizzes] = useState([]);

    useEffect(() => {
        const fetchQuizzes = async () => {
            try {
                const res = await axiosClient.get(`/api/quizzes/course/${courseId}`);
                setQuizzes(res.data);
            } catch (err) {
                console.error("Failed to fetch quizzes", err);
            }
        };
        fetchQuizzes();
    }, [courseId]);

    if (!Array.isArray(quizzes) || quizzes.length === 0) return <div className="px-2 text-xs text-slate-600 italic">No assessments available.</div>;

    return (
        <div className="space-y-2">
            {quizzes.filter(q => q && q._id).map(quiz => (
                <Link
                    key={quiz._id}
                    to={`/quiz/${quiz._id}`}
                    className="w-full flex items-center gap-3 p-4 rounded-2xl bg-brand/10 border border-brand/50 text-brand hover:bg-brand hover:text-black transition-all duration-500 group animate-assessment-pulse scale-[1.02] shadow-xl shadow-brand/20"
                >
                    <div className="h-10 w-10 rounded-xl flex items-center justify-center bg-black/20 text-brand group-hover:bg-black/40 group-hover:text-black transition-colors">
                        <Trophy size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                        <span className="text-xs font-black uppercase tracking-widest block">Start Assessment</span>
                        <span className="text-[10px] font-bold opacity-80 truncate block">{quiz.title}</span>
                    </div>
                    <ChevronRight size={18} className="opacity-50 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </Link>
            ))}
        </div>
    );
};

const CourseComments = ({ courseId, auth, enrollment, isCourseTrainer }) => {
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState("");
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);

    useEffect(() => {
        fetchComments();
    }, [courseId]);

    const fetchComments = async () => {
        try {
            setLoading(true);
            const res = await axiosClient.get(`/api/comments/course/${courseId}`);
            setComments(res.data);
        } catch (err) {
            console.error("Failed to fetch comments", err);
        } finally {
            setLoading(false);
        }
    };

    const handlePostComment = async (e) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        try {
            setSending(true);
            const res = await axiosClient.post(`/api/comments/course/${courseId}`, {
                text: newComment
            });
            setComments([res.data, ...comments]);
            setNewComment("");
        } catch (err) {
            console.error("Failed to post comment", err);
            alert(err.response?.data?.message || "Comment failed");
        } finally {
            setSending(false);
        }
    };

    const isAuthorized = isCourseTrainer || !!enrollment;

    return (
        <div className="pt-16 border-t border-white/5">
            <h3 className="text-2xl font-black text-white mb-8 flex items-center gap-3">
                <MessageSquare size={24} className="text-brand" />
                Course Discussion
            </h3>

            {isAuthorized ? (
                <form onSubmit={handlePostComment} className="mb-12 relative group">
                    <textarea
                        rows={3}
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        className="w-full bg-slate-900/60 border border-white/10 rounded-[24px] p-6 text-white text-sm focus:outline-none focus:border-brand/40 transition-all placeholder:text-slate-600 shadow-inner"
                        placeholder="Share your thoughts, ask a question, or help others..."
                    />
                    <button
                        type="submit"
                        disabled={sending || !newComment.trim()}
                        className="absolute bottom-4 right-4 lms-btn-primary !py-2.5 !px-6 flex items-center gap-2 text-xs font-black shadow-lg shadow-brand/20 disabled:opacity-50"
                    >
                        <Send size={14} /> {sending ? "Posting..." : "Post Comment"}
                    </button>
                </form>
            ) : (
                <div className="p-8 bg-slate-900/40 border border-dashed border-white/10 rounded-3xl text-center mb-12">
                    <p className="text-slate-500 font-bold text-sm">Enroll in this course to join the conversation.</p>
                </div>
            )}

            <div className="space-y-6">
                {loading ? (
                    <div className="flex justify-center py-10">
                        <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : comments.length === 0 ? (
                    <div className="text-center py-10 text-slate-600 italic text-sm">
                        No comments yet. Be the first to start the discussion!
                    </div>
                ) : (
                    comments.map((comment) => (
                        <div key={comment._id} className="group flex gap-4 animate-in fade-in slide-in-from-left-2 duration-500">
                            <div className="h-10 w-10 rounded-xl bg-slate-800 flex items-center justify-center font-black text-xs text-brand border border-white/5 flex-shrink-0">
                                {comment.user?.name?.charAt(0).toUpperCase()}
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="font-bold text-white text-sm">{comment.user?.name}</span>
                                    <span className={`text-[9px] px-2 py-0.5 rounded-full font-black uppercase ${comment.user?.role === 'learner'
                                        ? 'bg-slate-800 text-slate-400'
                                        : 'bg-brand/10 text-brand border border-brand/20'
                                        }`}>
                                        {comment.user?.role === 'learner' ? 'Learner' : 'Trainer'}
                                    </span>
                                    <span className="text-[10px] text-slate-600 font-medium ml-auto">
                                        {format(new Date(comment.createdAt), "MMM d, h:mm a")}
                                    </span>
                                </div>
                                <div className="text-slate-400 text-sm leading-relaxed p-4 bg-white/5 rounded-2xl border border-white/5 group-hover:border-white/10 transition-colors">
                                    {comment.text}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default LessonViewer;
