import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axiosClient from "../../api/axiosClient";
import { ArrowLeft, Edit, Clock, User, Calendar, Tag, History, ChevronDown, ChevronUp } from "lucide-react";
import { format } from "date-fns";

export default function ArticleViewer({ auth }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const [article, setArticle] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showHistory, setShowHistory] = useState(false);

    const canEdit = ["admin", "super_admin", "trainer"].includes(auth.user?.role);

    useEffect(() => {
        fetchArticle();
    }, [id]);

    const fetchArticle = async () => {
        try {
            setLoading(true);
            const res = await axiosClient.get(`/api/kb/${id}`);
            setArticle(res.data);
        } catch (err) {
            console.error("Failed to fetch article", err);
            navigate("/kb");
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="p-20 text-center"><div className="w-10 h-10 border-4 border-brand border-t-transparent rounded-full animate-spin mx-auto"></div></div>;
    if (!article) return null;

    return (
        <div className="max-w-5xl mx-auto pb-20">
            <button
                onClick={() => navigate("/kb")}
                className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors"
            >
                <ArrowLeft size={20} />
                Back to Knowledge Base
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Main Content */}
                <div className="lg:col-span-3">
                    {/* Header Image */}
                    {article.headerImageUrl && (
                        <div className="mb-8 rounded-3xl overflow-hidden h-64 md:h-80 shadow-2xl">
                            <img src={article.headerImageUrl} alt={article.title} className="w-full h-full object-cover" />
                        </div>
                    )}

                    <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-3xl p-8 mb-8 shadow-xl relative overflow-hidden">
                        {/* Decorative background glow */}
                        <div className="absolute -top-20 -right-20 w-64 h-64 bg-brand/10 rounded-full blur-3xl pointer-events-none"></div>

                        <div className="flex flex-wrap items-center gap-3 mb-6">
                            <span className="px-3 py-1 rounded-full text-xs font-bold bg-brand/10 text-brand border border-brand/20">
                                {article.category}
                            </span>
                            {article.tags.map(tag => (
                                <span key={tag} className="px-2 py-1 rounded-full text-xs font-medium bg-white/5 text-slate-400 border border-white/5 flex items-center gap-1">
                                    <Tag size={10} /> {tag}
                                </span>
                            ))}
                            {!article.isPublished && (
                                <span className="px-2 py-1 rounded-full text-xs font-bold bg-yellow-500/10 text-yellow-500 border border-yellow-500/20">
                                    DRAFT
                                </span>
                            )}
                        </div>

                        <h1 className="text-3xl md:text-5xl font-black text-white mb-8 leading-tight">
                            {article.title}
                        </h1>

                        {/* Article Metadata Bar */}
                        <div className="flex items-center gap-6 text-sm text-slate-400 pb-8 border-b border-white/10 mb-8">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-brand/20 flex items-center justify-center text-brand font-bold">
                                    {article.author?.name?.charAt(0) || "U"}
                                </div>
                                <span className="font-semibold text-white">{article.author?.name}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Calendar size={16} />
                                <span>{format(new Date(article.updatedAt || article.createdAt), "MMMM d, yyyy")}</span>
                            </div>
                            <div className="flex items-center gap-2 ml-auto">
                                <span className="bg-white/5 px-2 py-1 rounded text-xs font-mono">v{article.version}</span>
                            </div>
                        </div>

                        {/* Content Body - Ideally use a markdown renderer, but whitespace-pre-wrap works for simple text */}
                        <div className="prose prose-invert prose-lg max-w-none text-slate-300">
                            <div className="whitespace-pre-wrap font-sans leading-relaxed">
                                {article.content}
                            </div>
                        </div>
                    </div>

                    {/* Version History Toggle */}
                    {article.history && article.history.length > 0 && (
                        <div className="bg-slate-900/30 border border-white/5 rounded-2xl overflow-hidden animate-in slide-in-from-top-2 duration-500">
                            <button
                                onClick={() => setShowHistory(!showHistory)}
                                className="w-full flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 transition-all border-b border-white/5"
                            >
                                <div className="flex items-center gap-3 text-white font-bold">
                                    <div className="bg-brand/10 p-1.5 rounded-lg border border-brand/20 text-brand">
                                        <History size={16} />
                                    </div>
                                    <span>Revision History ({article.history.length})</span>
                                </div>
                                {showHistory ? <ChevronUp size={20} className="text-slate-400" /> : <ChevronDown size={20} className="text-slate-400" />}
                            </button>

                            {showHistory && (
                                <div className="bg-slate-950/30">
                                    {article.history.slice().reverse().map((ver) => (
                                        <div key={ver.version} className="p-4 border-b border-white/5 last:border-0 hover:bg-white/5 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 group">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-3">
                                                    <span className="text-[10px] font-black tabular-nums text-white bg-slate-800 border border-white/10 px-2 py-0.5 rounded uppercase tracking-widest">Version {ver.version}</span>
                                                    <span className="text-white text-sm font-bold truncate max-w-[200px] md:max-w-xs">{ver.title}</span>
                                                </div>
                                                <div className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.1em] flex flex-wrap items-center gap-2">
                                                    <span className="flex items-center gap-1"><User size={10} className="text-slate-600" /> {ver.updatedBy?.name || "Original Author"}</span>
                                                    <span className="text-slate-800">•</span>
                                                    <span className="flex items-center gap-1"><Clock size={10} className="text-slate-600" /> {format(new Date(ver.updatedAt), "MMM d, yyyy · HH:mm")}</span>
                                                </div>
                                            </div>

                                            {/* Restore Button - Only for Author/Admins */}
                                            {((article.author?._id === auth.user?._id || article.author?._id === auth.user?.id) || ["admin", "super_admin"].includes(auth.user?.role)) && (
                                                <button
                                                    onClick={async () => {
                                                        if (window.confirm(`Are you sure you want to restore Version ${ver.version}? The current state will be saved as a new version.`)) {
                                                            try {
                                                                await axiosClient.post(`/api/kb/articles/${article._id}/restore/${ver.version}`);
                                                                setShowHistory(false);
                                                                fetchArticle();
                                                            } catch (err) {
                                                                console.error("Restore failed", err);
                                                                alert("Failed to restore version");
                                                            }
                                                        }
                                                    }}
                                                    className="px-4 py-2 bg-brand/5 border border-brand/20 text-brand text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-brand hover:text-black transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 flex items-center justify-center gap-2"
                                                >
                                                    Restore
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Sidebar */}
                <div className="lg:col-span-1 space-y-6">
                    {/* User requirement: "only admins and trainers should be able to create an article and edit the articles that they create" */}
                    {/* So: Must be (Admin OR Trainer) AND (Author is Me) */}
                    {/* User requirement: "only admins and trainers should be able to create an article and edit the articles that they create" */}
                    {canEdit && (
                        (article.author?._id && (article.author._id === auth.user?._id || article.author._id === auth.user?.id)) ||
                        (article.author === auth.user?._id || article.author === auth.user?.id)
                    ) && (
                            <div className="bg-slate-900/50 backdrop-blur border border-white/10 p-6 rounded-3xl shadow-xl">
                                <h3 className="text-white font-bold mb-4">Actions</h3>
                                <Link
                                    to={`/kb/edit/${article._id}`}
                                    className="lms-btn-secondary w-full flex items-center justify-center gap-2 mb-3"
                                >
                                    <Edit size={18} />
                                    Edit Article
                                </Link>
                            </div>
                        )}

                    <div className="bg-slate-900/50 backdrop-blur border border-white/10 p-6 rounded-3xl shadow-xl">
                        <h3 className="text-white font-bold mb-4">About the Author</h3>
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand to-purple-600 flex items-center justify-center text-white text-xl font-black shadow-lg shadow-brand/20">
                                {article.author?.name?.charAt(0) || "U"}
                            </div>
                            <div>
                                <div className="text-white font-bold">{article.author?.name}</div>
                                <div className="text-slate-400 text-xs">{article.author?.role?.replace('_', ' ')}</div>
                            </div>
                        </div>
                        <div className="text-sm text-slate-400">
                            <a href={`mailto:${article.author?.email}`} className="text-brand hover:underline">{article.author?.email}</a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
