import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import { ArrowLeft, Users, MessageSquare, CheckCircle2, Clock, Send, User } from "lucide-react";
import { format } from "date-fns";

export default function CourseMonitor({ auth }) {
    const { id: courseId } = useParams();
    const navigate = useNavigate();
    const [course, setCourse] = useState(null);
    const [enrollments, setEnrollments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedEnrollment, setSelectedEnrollment] = useState(null);
    const [commentText, setCommentText] = useState("");
    const [sending, setSending] = useState(false);

    useEffect(() => {
        fetchCourseData();
    }, [courseId]);

    const fetchCourseData = async () => {
        try {
            setLoading(true);
            const [courseRes, enrollRes] = await Promise.all([
                axiosClient.get(`/api/courses/${courseId}`),
                axiosClient.get(`/api/enrollments/course/${courseId}/all`)
            ]);
            setCourse(courseRes.data);
            setEnrollments(enrollRes.data);
            if (enrollRes.data.length > 0) {
                setSelectedEnrollment(enrollRes.data[0]);
            }
        } catch (err) {
            console.error("Failed to fetch monitor data", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSendComment = async (e) => {
        e.preventDefault();
        if (!commentText.trim() || !selectedEnrollment) return;

        try {
            setSending(true);
            const res = await axiosClient.post(`/api/enrollments/${selectedEnrollment._id}/comment`, {
                text: commentText
            });

            // Update the local state
            const updatedEnrollments = enrollments.map(e =>
                e._id === selectedEnrollment._id ? res.data : e
            );
            setEnrollments(updatedEnrollments);
            setSelectedEnrollment(res.data);
            setCommentText("");
        } catch (err) {
            console.error("Failed to send comment", err);
        } finally {
            setSending(false);
        }
    };

    if (loading) return (
        <div className="h-screen flex items-center justify-center bg-slate-950">
            <div className="w-12 h-12 border-4 border-brand border-t-transparent rounded-full animate-spin"></div>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto pb-20">
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="p-3 bg-slate-900 border border-white/10 rounded-2xl text-slate-400 hover:text-white transition-all shadow-xl"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h1 className="text-3xl font-black text-white tracking-tight">Monitor Learners</h1>
                        <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mt-1">
                            {course?.title}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2 bg-brand/10 px-4 py-2 rounded-full border border-brand/20">
                    <Users size={16} className="text-brand" />
                    <span className="text-brand font-black text-xs">{enrollments.length} Enrolled</span>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Learners List */}
                <div className="lg:col-span-1 space-y-4">
                    <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-[32px] overflow-hidden max-h-[70vh] flex flex-col">
                        <div className="p-6 border-b border-white/5 bg-slate-900/60 font-black text-xs uppercase tracking-[0.2em] text-slate-500">
                            Learners
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
                            {enrollments.map((enr) => (
                                <button
                                    key={enr._id}
                                    onClick={() => setSelectedEnrollment(enr)}
                                    className={`w-full flex items-center gap-4 p-4 rounded-2xl border transition-all ${selectedEnrollment?._id === enr._id
                                            ? "bg-brand border-brand text-slate-950 shadow-lg shadow-brand/20"
                                            : "bg-white/5 border-white/5 text-slate-400 hover:bg-white/10"
                                        }`}
                                >
                                    <div className={`h-10 w-10 rounded-xl flex items-center justify-center font-bold ${selectedEnrollment?._id === enr._id ? "bg-black/10" : "bg-slate-800"
                                        }`}>
                                        {enr.user?.name?.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="text-left flex-1 min-w-0">
                                        <p className="font-bold truncate">{enr.user?.name}</p>
                                        <p className={`text-[10px] font-black uppercase tracking-tighter ${selectedEnrollment?._id === enr._id ? "text-slate-900/60" : "text-slate-600"
                                            }`}>
                                            {enr.progress}% Complete
                                        </p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Interaction & Details */}
                <div className="lg:col-span-2 space-y-6">
                    {selectedEnrollment ? (
                        <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                            {/* Stats Card */}
                            <div className="grid grid-cols-3 gap-4 mb-6">
                                <MonitorStatCard
                                    icon={<CheckCircle2 size={20} />}
                                    label="Progress"
                                    value={`${selectedEnrollment.progress}%`}
                                    color="brand"
                                />
                                <MonitorStatCard
                                    icon={<Clock size={20} />}
                                    label="Joined"
                                    value={format(new Date(selectedEnrollment.createdAt), "MMM d")}
                                    color="blue"
                                />
                                <MonitorStatCard
                                    icon={<MessageSquare size={20} />}
                                    label="Comments"
                                    value={selectedEnrollment.trainerComments?.length || 0}
                                    color="emerald"
                                />
                            </div>

                            {/* Interaction Hub */}
                            <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-[40px] p-8 shadow-2xl">
                                <h3 className="text-xl font-black text-white mb-6 flex items-center gap-3">
                                    <MessageSquare size={24} className="text-brand" />
                                    Trainer-Learner Interaction
                                </h3>

                                <div className="space-y-6 mb-10 max-h-[400px] overflow-y-auto pr-4 custom-scrollbar">
                                    {selectedEnrollment.trainerComments?.length > 0 ? (
                                        selectedEnrollment.trainerComments.map((comment, idx) => (
                                            <div key={idx} className="flex flex-col gap-2">
                                                <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-500">
                                                    <span className="flex items-center gap-1">
                                                        <User size={10} /> {comment.trainer === auth.user.id ? "You" : "Trainer"}
                                                    </span>
                                                    <span>{format(new Date(comment.createdAt), "MMM d, h:mm a")}</span>
                                                </div>
                                                <div className="p-4 bg-slate-800/50 border border-white/5 rounded-2xl text-slate-300">
                                                    {comment.text}
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="text-center py-10 text-slate-600 italic">
                                            No comments left for this learner yet.
                                        </div>
                                    )}
                                </div>

                                <form onSubmit={handleSendComment} className="relative group">
                                    <textarea
                                        rows={3}
                                        value={commentText}
                                        onChange={(e) => setCommentText(e.target.value)}
                                        className="w-full bg-slate-950 border border-white/10 rounded-[24px] p-6 text-white text-sm focus:outline-none focus:border-brand/40 transition-all placeholder:text-slate-700"
                                        placeholder={`Leave a comment for ${selectedEnrollment.user?.name}...`}
                                    />
                                    <button
                                        type="submit"
                                        disabled={sending || !commentText.trim()}
                                        className="absolute bottom-4 right-4 lms-btn-primary !py-2.5 !px-6 flex items-center gap-2 text-xs font-black shadow-lg shadow-brand/20 disabled:opacity-50"
                                    >
                                        <Send size={14} /> {sending ? "Sending..." : "Send Comment"}
                                    </button>
                                </form>
                            </div>
                        </div>
                    ) : (
                        <div className="h-full flex items-center justify-center text-slate-600 font-bold uppercase tracking-widest text-xs">
                            Select a learner to view details
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function MonitorStatCard({ icon, label, value, color }) {
    const colors = {
        brand: "text-brand bg-brand/10 border-brand/20",
        blue: "text-blue-400 bg-blue-500/10 border-blue-500/20",
        emerald: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    };

    return (
        <div className="bg-slate-900/40 border border-white/5 p-6 rounded-[32px] flex flex-col items-center justify-center text-center">
            <div className={`h-12 w-12 rounded-2xl flex items-center justify-center mb-3 ${colors[color] || colors.brand}`}>
                {icon}
            </div>
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{label}</span>
            <span className="text-xl font-black text-white">{value}</span>
        </div>
    );
}
