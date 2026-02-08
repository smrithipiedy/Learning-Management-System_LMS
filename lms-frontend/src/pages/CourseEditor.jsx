import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import {
    ChevronLeft,
    Save,
    Plus,
    Trash2,
    Video,
    FileText,
    Link as LinkIcon,
    Type,
    GripVertical,
    Image as ImageIcon,
    FolderOpen,
    Layout,
    Globe,
    Tag,
    BookOpen,
    CheckCircle
} from "lucide-react";

const CourseEditor = ({ auth }) => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEdit = !!id;

    const [loading, setLoading] = useState(isEdit);
    const [saving, setSaving] = useState(false);

    const [course, setCourse] = useState({
        title: "",
        description: "",
        thumbnail: "",
        category: "General",
        status: "draft",
        modules: []
    });

    // Role Protection: Only Trainers and Admins can access (NOT Super Admin as requested)
    useEffect(() => {
        if (auth?.user?.role === 'super_admin' || (auth?.user?.role !== 'admin' && auth?.user?.role !== 'trainer')) {
            alert("Access Denied: Course editing is restricted to Trainers and Admins.");
            navigate("/courses");
        }
    }, [auth]);

    useEffect(() => {
        if (isEdit) {
            fetchCourse();
        }
    }, [id]);

    const fetchCourse = async () => {
        try {
            const res = await axiosClient.get(`/api/courses/${id}`);
            setCourse(res.data);
        } catch (err) {
            console.error("Failed to fetch course:", err);
            alert("Error loading course details. Please try again.");
            navigate("/courses");
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!course.title) return alert("Please enter course title");

        try {
            setSaving(true);
            if (isEdit) {
                await axiosClient.put(`/api/courses/${id}`, course);
            } else {
                await axiosClient.post("/api/courses", course);
            }
            navigate("/courses");
        } catch (err) {
            console.error("Save error:", err);
            alert(err.response?.data?.message || "Failed to save course content. Check backend connection.");
        } finally {
            setSaving(false);
        }
    };

    const addModule = () => {
        setCourse({
            ...course,
            modules: [...course.modules, { title: `Module ${course.modules.length + 1}`, lessons: [] }]
        });
    };

    const removeModule = (mIndex) => {
        const newModules = [...course.modules];
        newModules.splice(mIndex, 1);
        setCourse({ ...course, modules: newModules });
    };

    const updateModuleTitle = (mIndex, title) => {
        const newModules = [...course.modules];
        newModules[mIndex].title = title;
        setCourse({ ...course, modules: newModules });
    };

    const addLesson = (mIndex, type) => {
        const newModules = [...course.modules];
        newModules[mIndex].lessons.push({
            title: "New Lesson Content",
            contentType: type,
            contentUrl: "",
            contentText: "",
            duration: 0
        });
        setCourse({ ...course, modules: newModules });
    };

    const removeLesson = (mIndex, lIndex) => {
        const newModules = [...course.modules];
        newModules[mIndex].lessons.splice(lIndex, 1);
        setCourse({ ...course, modules: newModules });
    };

    const updateLesson = (mIndex, lIndex, field, value) => {
        const newModules = [...course.modules];
        newModules[mIndex].lessons[lIndex][field] = value;
        setCourse({ ...course, modules: newModules });
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center py-40 animate-pulse">
            <div className="h-12 w-12 border-4 border-brand border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-slate-400 font-bold tracking-widest uppercase text-xs">Initializing Course Editor...</p>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto pb-40 space-y-8 animate-in fade-in duration-700">
            {/* Dynamic Header Overlay for Preview */}
            <div className="relative h-64 w-full rounded-3xl overflow-hidden border border-white/5 shadow-2xl group">
                <img
                    src={course.thumbnail || "https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&w=1600&q=80"}
                    alt="Preview"
                    className="w-full h-full object-cover brightness-[0.3] transition-all duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 flex flex-col justify-end p-10 bg-gradient-to-t from-slate-950 to-transparent">
                    <div className="flex items-center gap-3 mb-2">
                        <span className="px-3 py-1 bg-brand text-black text-[10px] font-black rounded-full uppercase tracking-tighter">
                            {course.category || "General"}
                        </span>
                        <span className={`px-3 py-1 bg-white/10 backdrop-blur-md text-white text-[10px] font-bold rounded-full border border-white/10 uppercase tracking-widest`}>
                            {course.status}
                        </span>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight drop-shadow-2xl">
                        {course.title || "Untitled Course Masterpiece"}
                    </h1>
                </div>
            </div>

            {/* Editor Main Actions */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-900/40 p-6 rounded-2xl border border-white/5 backdrop-blur-md sticky top-24 z-50">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate("/courses")}
                        className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-slate-300 transition-all group"
                    >
                        <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                    </button>
                    <div>
                        <h2 className="text-lg font-bold text-white leading-none">Course Architect</h2>
                        <p className="text-xs text-slate-500 font-medium mt-1">Design, Build, and Publish your knowledge.</p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex items-center bg-black/40 p-1 rounded-xl border border-white/5">
                        <button
                            onClick={() => setCourse({ ...course, status: 'draft' })}
                            className={`px-4 py-2 text-[10px] font-black uppercase rounded-lg transition-all ${course.status === 'draft' ? 'bg-slate-700 text-white shadow-xl' : 'text-slate-500 hover:text-white'}`}
                        >
                            Draft
                        </button>
                        <button
                            onClick={() => setCourse({ ...course, status: 'published' })}
                            className={`px-4 py-2 text-[10px] font-black uppercase rounded-lg transition-all ${course.status === 'published' ? 'bg-brand text-black shadow-xl shadow-brand/20' : 'text-slate-500 hover:text-white'}`}
                        >
                            Publish
                        </button>
                    </div>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="lms-btn-primary flex items-center gap-2 px-10 py-3 shadow-2xl shadow-brand/30 disabled:opacity-50 font-black tracking-tight"
                    >
                        {saving ? "Deploying..." : <><Save size={18} /> SAVE CHANGES</>}
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Basic Configuration */}
                <div className="lg:col-span-5 space-y-8">
                    <div className="glass-card p-8 space-y-8 border-brand/10">
                        <h2 className="text-xl font-black text-white flex items-center gap-3">
                            <Layout size={20} className="text-brand" />
                            Core Configuration
                        </h2>

                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
                                    <Tag size={12} className="text-brand" /> Designation
                                </label>
                                <input
                                    className="lms-input w-full !bg-white/5 !border-white/10 !text-xl !font-bold py-4 px-5 focus:!border-brand/50 transition-all rounded-2xl"
                                    placeholder="e.g. Master React in 30 Days"
                                    value={course.title}
                                    onChange={(e) => setCourse({ ...course, title: e.target.value })}
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
                                        <Globe size={12} className="text-brand" /> Specialized Category
                                    </label>
                                    <select
                                        className="lms-input w-full !bg-white/5 !border-white/10 font-bold py-4 px-5 rounded-2xl appearance-none"
                                        value={course.category}
                                        onChange={(e) => setCourse({ ...course, category: e.target.value })}
                                    >
                                        <option value="General">General</option>
                                        <option value="Programming">Programming</option>
                                        <option value="Design">Design</option>
                                        <option value="Management">Management</option>
                                        <option value="Marketing">Marketing</option>
                                        <option value="Engineering">Engineering</option>
                                        <option value="Soft Skills">Soft Skills</option>
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
                                    <Type size={12} className="text-brand" /> Course Narrative
                                </label>
                                <textarea
                                    className="lms-input w-full min-h-[160px] !bg-white/5 !border-white/10 resize-none py-4 px-5 font-medium leading-relaxed rounded-2xl"
                                    placeholder="Explain the transformative journey your learners will take..."
                                    value={course.description}
                                    onChange={(e) => setCourse({ ...course, description: e.target.value })}
                                ></textarea>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
                                    <ImageIcon size={12} className="text-brand" /> Aesthetic Header Identity (URL)
                                </label>
                                <div className="relative group">
                                    <input
                                        className="lms-input w-full pl-12 !bg-white/5 !border-white/10 py-4 font-mono text-sm rounded-2xl"
                                        placeholder="Provide a high-resolution image URL..."
                                        value={course.thumbnail}
                                        onChange={(e) => setCourse({ ...course, thumbnail: e.target.value })}
                                    />
                                    <FolderOpen className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-hover:text-brand transition-colors" size={18} />
                                </div>
                                <p className="text-[10px] text-slate-500 font-medium italic mt-2 ml-1">Recommend aspect ratio: 16:9 for optimal visual impact.</p>
                            </div>
                        </div>
                    </div>
                </div>



                {/* Curriculum Architecture */}
                <div className="lg:col-span-7 space-y-8">
                    <div className="flex items-center justify-between pb-2 border-b border-white/5">
                        <div>
                            <h2 className="text-2xl font-black text-white flex items-center gap-3">
                                <Layout size={24} className="text-brand" />
                                Curriculum Architecture
                            </h2>
                            <p className="text-xs font-medium text-slate-500 mt-1">Organize your lessons into logical, structured modules.</p>
                        </div>
                        <button
                            onClick={addModule}
                            className="px-6 py-2.5 bg-brand/10 hover:bg-brand text-brand hover:text-black font-black text-[11px] uppercase rounded-xl border border-brand/20 transition-all flex items-center gap-2"
                        >
                            <Plus size={16} /> Construct Module
                        </button>
                    </div>

                    <div className="space-y-8">
                        {course.modules.length > 0 ? course.modules.map((module, mIndex) => (
                            <div key={mIndex} className="bg-white/[0.02] border border-white/5 rounded-[32px] overflow-hidden group/module hover:border-brand/20 transition-all duration-500">
                                {/* Module Header */}
                                <div className="bg-white/5 p-6 flex items-center gap-4">
                                    <div className="h-10 w-10 bg-slate-800 rounded-xl flex items-center justify-center text-slate-500 font-black">
                                        {mIndex + 1}
                                    </div>
                                    <input
                                        className="bg-transparent border-none text-white font-black text-xl focus:ring-0 p-0 flex-1 placeholder:text-slate-800"
                                        placeholder="Define Section Title..."
                                        value={module.title}
                                        onChange={(e) => updateModuleTitle(mIndex, e.target.value)}
                                    />
                                    <button
                                        onClick={() => removeModule(mIndex)}
                                        className="p-3 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white rounded-xl transition-all opacity-0 group-hover/module:opacity-100"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>

                                {/* Lessons */}
                                <div className="p-8 space-y-6">
                                    {module.lessons.map((lesson, lIndex) => (
                                        <div key={lIndex} className="bg-slate-900/40 border border-white/5 rounded-2xl p-6 space-y-6 hover:bg-slate-900/60 transition-colors">
                                            <div className="flex items-center gap-4">
                                                <div className="h-12 w-12 rounded-xl bg-black/40 border border-white/5 flex items-center justify-center text-brand">
                                                    {lesson.contentType === 'video' && <Video size={20} />}
                                                    {lesson.contentType === 'pdf' && <FileText size={20} />}
                                                    {lesson.contentType === 'link' && <LinkIcon size={20} />}
                                                    {lesson.contentType === 'text' && <Type size={20} />}
                                                </div>
                                                <div className="flex-1">
                                                    <input
                                                        className="bg-transparent border-none text-slate-200 font-bold text-lg focus:ring-0 p-0 w-full placeholder:text-slate-700"
                                                        placeholder="Component Title..."
                                                        value={lesson.title}
                                                        onChange={(e) => updateLesson(mIndex, lIndex, "title", e.target.value)}
                                                    />
                                                    <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest mt-1">Resource Type: {lesson.contentType}</p>
                                                </div>
                                                <button
                                                    onClick={() => removeLesson(mIndex, lIndex)}
                                                    className="text-slate-600 hover:text-red-400 p-2"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                                {lesson.contentType !== 'text' ? (
                                                    <div className="md:col-span-2 relative group-input">
                                                        <input
                                                            className="lms-input !bg-black/20 !py-3 !px-4 text-sm font-mono rounded-xl w-full"
                                                            placeholder={`Input ${lesson.contentType} link address...`}
                                                            value={lesson.contentUrl}
                                                            onChange={(e) => updateLesson(mIndex, lIndex, "contentUrl", e.target.value)}
                                                        />
                                                    </div>
                                                ) : (
                                                    <div className="md:col-span-3">
                                                        <textarea
                                                            className="lms-input !bg-black/20 !py-4 !px-4 text-sm font-medium md:col-span-3 resize-none rounded-xl"
                                                            placeholder="Draft your detailed learning content here..."
                                                            rows={4}
                                                            value={lesson.contentText}
                                                            onChange={(e) => updateLesson(mIndex, lIndex, "contentText", e.target.value)}
                                                        ></textarea>
                                                    </div>
                                                )}
                                                {lesson.contentType !== 'text' && (
                                                    <div className="relative">
                                                        <input
                                                            type="number"
                                                            className="lms-input !bg-black/20 !py-3 !px-4 text-sm font-bold rounded-xl w-full"
                                                            placeholder="Estimated Min"
                                                            value={lesson.duration}
                                                            onChange={(e) => updateLesson(mIndex, lIndex, "duration", parseInt(e.target.value))}
                                                        />
                                                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] text-slate-600 font-black uppercase">Min</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}

                                    {/* Add Content Injection Hub */}
                                    <div className="flex flex-col items-center justify-center p-8 bg-black/20 rounded-[24px] border border-dashed border-white/10 space-y-4">
                                        <p className="text-[10px] text-slate-600 font-black uppercase tracking-[0.2em]">Augment Course Content</p>
                                        <div className="flex flex-wrap items-center justify-center gap-3">
                                            <button
                                                onClick={() => addLesson(mIndex, "video")}
                                                className="flex items-center gap-2 px-5 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-bold transition-all border border-white/5"
                                            >
                                                <Video size={14} className="text-brand" /> + Cinematic Video
                                            </button>
                                            <button
                                                onClick={() => addLesson(mIndex, "pdf")}
                                                className="flex items-center gap-2 px-5 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-bold transition-all border border-white/5"
                                            >
                                                <FileText size={14} className="text-brand" /> + Document PDF
                                            </button>
                                            <button
                                                onClick={() => addLesson(mIndex, "link")}
                                                className="flex items-center gap-2 px-5 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-bold transition-all border border-white/5"
                                            >
                                                <LinkIcon size={14} className="text-brand" /> + Web Reference
                                            </button>
                                            <button
                                                onClick={() => addLesson(mIndex, "text")}
                                                className="flex items-center gap-2 px-5 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-bold transition-all border border-white/5"
                                            >
                                                <Type size={14} className="text-brand" /> + Narrative Text
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )) : (
                            <div className="bg-white/[0.02] border border-dashed border-white/10 rounded-[40px] p-24 text-center space-y-6">
                                <div className="h-24 w-24 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 border border-white/5 shadow-2xl">
                                    <Layout size={40} className="text-slate-800" />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="text-2xl font-black text-white">Empty Curriculum Canvas</h3>
                                    <p className="text-sm text-slate-500 font-medium">Your course structure is waiting to be defined.</p>
                                </div>
                                <button
                                    onClick={addModule}
                                    className="px-10 py-3 bg-brand text-black font-black uppercase text-[11px] rounded-2xl shadow-2xl shadow-brand/40 transition-all hover:scale-105"
                                >
                                    Create Initial Core Module
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Quiz Manager Section (Moved to bottom) */}
                <div className="lg:col-span-12 space-y-8 glass-card p-8 border-brand/10">
                    <div className="flex items-center justify-between pb-2 border-b border-white/5">
                        <h2 className="text-xl font-black text-white flex items-center gap-3">
                            <Type size={20} className="text-brand" />
                            Quizzes & Assessments
                        </h2>
                        {isEdit && (
                            <button
                                onClick={() => navigate(`/courses/${id}/quiz/create`)}
                                className="px-6 py-2.5 bg-brand/10 hover:bg-brand text-brand hover:text-black font-black text-[11px] uppercase rounded-xl border border-brand/20 transition-all flex items-center gap-2"
                            >
                                <Plus size={16} /> Create Quiz
                            </button>
                        )}
                        {!isEdit && (
                            <span className="text-slate-500 text-xs font-bold">Save course to add quizzes</span>
                        )}
                    </div>
                    {isEdit && <QuizList courseId={id} />}
                </div>
            </div>
        </div>
    );
};

const QuizList = ({ courseId }) => {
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

    const handleDelete = async (quizId) => {
        if (!window.confirm("Delete this quiz?")) return;
        try {
            await axiosClient.delete(`/api/quizzes/${quizId}`);
            setQuizzes(prev => prev.filter(q => q._id !== quizId));
        } catch (err) {
            console.error("Failed to delete quiz", err);
        }
    };

    if (quizzes.length === 0) return <div className="text-slate-500 italic text-sm">No quizzes added yet.</div>;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {quizzes.map(quiz => (
                <div key={quiz._id} className="bg-slate-900/40 border border-white/5 rounded-2xl p-6 relative group hover:border-brand/20 transition-all">
                    <div className="absolute top-4 right-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                        <Link
                            to={`/courses/${courseId}/quiz/edit/${quiz._id}`}
                            className="p-2 bg-white/5 hover:bg-brand text-slate-400 hover:text-black rounded-lg transition-all"
                            title="Edit Quiz"
                        >
                            <Plus size={14} className="rotate-45" />
                        </Link>
                        <button
                            onClick={() => handleDelete(quiz._id)}
                            className="p-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-lg transition-all"
                            title="Delete Quiz"
                        >
                            <Trash2 size={14} />
                        </button>
                    </div>
                    <h3 className="font-bold text-white mb-2 pr-12">{quiz.title}</h3>
                    <p className="text-xs text-slate-500 line-clamp-2 mb-4">{quiz.description}</p>
                    <div className="flex items-center gap-4 text-xs text-slate-400">
                        <span className="flex items-center gap-1"><BookOpen size={10} /> {quiz.questions.length} Questions</span>
                        <span className="flex items-center gap-1"><CheckCircle size={10} /> Pass: {quiz.passingPercentage}%</span>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default CourseEditor;
