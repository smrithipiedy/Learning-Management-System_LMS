import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axiosClient from "../../api/axiosClient";
import { Search, Plus, BookOpen, Tag, Filter, Clock, User as UserIcon, Video, FileText, ExternalLink, Book, Sparkles, GraduationCap } from "lucide-react";
import { format } from "date-fns";

export default function KnowledgeBase({ auth }) {
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("");
    const [categories, setCategories] = useState([]);
    const [activeTab, setActiveTab] = useState("articles");
    const [libraryItems, setLibraryItems] = useState([]);
    const [libLoading, setLibLoading] = useState(false);
    const [libraryTypeFilter, setLibraryTypeFilter] = useState("");

    const libraryTypes = ["book", "guide", "video", "reference"];

    const canCreate = ["admin", "trainer", "super_admin"].includes(auth.user?.role);

    useEffect(() => {
        if (activeTab === "articles") {
            fetchArticles();
            fetchCategories();
        } else {
            fetchLibrary();
        }
    }, [search, categoryFilter, activeTab, libraryTypeFilter]);

    const fetchArticles = async () => {
        try {
            setLoading(true);
            const params = {};
            if (search) params.search = search;
            if (categoryFilter) params.category = categoryFilter;
            if (canCreate) params.showDrafts = true;

            const res = await axiosClient.get("/api/kb", { params });
            setArticles(res.data);
        } catch (err) {
            console.error("Failed to fetch articles", err);
        } finally {
            setLoading(false);
        }
    };

    const fetchLibrary = async () => {
        try {
            setLibLoading(true);
            const params = {};
            if (search) params.search = search;
            if (categoryFilter) params.category = categoryFilter;
            if (libraryTypeFilter) params.type = libraryTypeFilter;
            const res = await axiosClient.get("/api/library", { params });
            setLibraryItems(res.data);
        } catch (err) {
            console.error("Failed to fetch library items", err);
        } finally {
            setLibLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const res = await axiosClient.get("/api/kb/categories/all");
            setCategories(res.data);
        } catch (err) {
            console.error("Failed to fetch categories", err);
        }
    };

    return (
        <div className="max-w-7xl mx-auto pb-20 space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Premium Header Banner */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-900/40 p-10 rounded-[40px] border border-white/5 backdrop-blur-xl relative overflow-hidden group">
                <div className="relative z-10 space-y-3">
                    <span className="text-[10px] font-black text-brand uppercase tracking-[0.2em] flex items-center gap-2">
                        <Sparkles size={12} className="animate-pulse" />
                        Resource Hub
                    </span>
                    <h1 className="text-5xl font-black text-white tracking-tighter">Knowledge & Insights</h1>
                    <p className="text-slate-400 font-medium max-w-xl text-lg">
                        Explore our curated collection of technical guides, documentation, and learning resources.
                    </p>
                </div>
                <div className="absolute right-0 top-0 h-full w-1/2 bg-gradient-to-l from-brand/5 to-transparent pointer-events-none group-hover:from-brand/10 transition-colors duration-1000"></div>

                <div className="relative z-10">
                    {canCreate && (
                        <Link
                            to={activeTab === "articles" ? "/kb/create" : "/kb/library/add"}
                            className="lms-btn-primary flex items-center gap-3 px-8 py-4 shadow-2xl shadow-brand/20 hover:scale-105 transition-all text-sm font-black uppercase tracking-widest"
                        >
                            <Plus size={20} strokeWidth={3} />
                            <span>{activeTab === "articles" ? "New Article" : "Add Material"}</span>
                        </Link>
                    )}
                </div>
            </div>

            <div className="grid lg:grid-cols-[1fr_300px] gap-8 items-start">
                <div className="space-y-8">
                    {/* Search & Filter Bar */}
                    <div className="bg-slate-900/40 backdrop-blur-xl border border-white/5 p-4 rounded-[32px] shadow-xl">
                        <div className="flex flex-col md:flex-row gap-3">
                            <div className="flex-1 relative group">
                                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand transition-colors" size={20} />
                                <input
                                    type="text"
                                    placeholder={`Search ${activeTab === 'articles' ? 'knowledge base' : 'library items'}...`}
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-full bg-slate-950/50 border border-white/5 rounded-2xl py-4 pl-14 pr-4 text-white focus:outline-none focus:border-brand/30 focus:bg-slate-950 transition-all font-medium placeholder:text-slate-600"
                                />
                            </div>

                            {activeTab === "articles" && (
                                <div className="md:w-64 relative group">
                                    <Filter className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand transition-colors" size={18} />
                                    <select
                                        value={categoryFilter}
                                        onChange={(e) => setCategoryFilter(e.target.value)}
                                        className="w-full bg-slate-950/50 border border-white/5 rounded-2xl py-4 pl-14 pr-10 text-slate-300 appearance-none focus:outline-none focus:border-brand/30 focus:bg-slate-950 transition-all cursor-pointer font-bold text-xs uppercase tracking-widest"
                                    >
                                        <option value="">All Categories</option>
                                        {categories.map(cat => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {activeTab === "library" && (
                                <div className="md:w-64 relative group">
                                    <Filter className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={18} />
                                    <select
                                        value={libraryTypeFilter}
                                        onChange={(e) => setLibraryTypeFilter(e.target.value)}
                                        className="w-full bg-slate-950/50 border border-white/5 rounded-2xl py-4 pl-14 pr-10 text-slate-300 appearance-none focus:outline-none focus:border-blue-500/30 focus:bg-slate-950 transition-all cursor-pointer font-bold text-xs uppercase tracking-widest"
                                    >
                                        <option value="">All Types</option>
                                        {libraryTypes.map(type => (
                                            <option key={type} value={type}>{type.charAt(0).toUpperCase() + type.slice(1)}</option>
                                        ))}
                                    </select>
                                </div>
                            )}
                        </div>
                    </div>

                    {activeTab === "articles" ? (
                        /* Articles Grid */
                        loading ? (
                            <div className="flex flex-col items-center justify-center py-20 bg-slate-900/20 rounded-[40px] border border-white/5">
                                <div className="w-12 h-12 border-4 border-brand border-t-transparent rounded-full animate-spin mb-6"></div>
                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Accessing Knowledge Base...</p>
                            </div>
                        ) : articles.length === 0 ? (
                            <div className="text-center py-32 bg-slate-900/20 rounded-[40px] border border-white/5">
                                <div className="h-20 w-20 bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-6 text-slate-700">
                                    <BookOpen size={40} />
                                </div>
                                <h3 className="text-2xl font-black text-white mb-2 tracking-tight">Archives empty</h3>
                                <p className="text-slate-500 font-medium">Try broadening your search criteria.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {articles.map((article) => (
                                    <ArticleCard key={article._id} article={article} />
                                ))}
                            </div>
                        )
                    ) : (
                        /* Library Grid */
                        libLoading ? (
                            <div className="flex flex-col items-center justify-center py-20 bg-slate-900/20 rounded-[40px] border border-white/5">
                                <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-6"></div>
                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Loading Resources...</p>
                            </div>
                        ) : libraryItems.length === 0 ? (
                            <div className="text-center py-32 bg-slate-900/20 rounded-[40px] border border-white/5">
                                <div className="h-20 w-20 bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-6 text-slate-700">
                                    <Book size={40} />
                                </div>
                                <h3 className="text-2xl font-black text-white mb-2 tracking-tight">Library is quiet</h3>
                                <p className="text-slate-500 font-medium">No materials have been added yet.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {libraryItems.map((item) => (
                                    <LibraryCard key={item._id} item={item} canEdit={canCreate} />
                                ))}
                            </div>
                        )
                    )}
                </div>

                {/* Sidebar Navigation */}
                <div className="space-y-6 sticky top-24">
                    <div className="bg-slate-900/40 backdrop-blur-xl border border-white/5 p-6 rounded-[32px] space-y-2">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-2 mb-4">Workspace</p>
                        <TabButton
                            active={activeTab === 'articles'}
                            onClick={() => setActiveTab('articles')}
                            icon={<FileText size={18} />}
                            label="Articles"
                            count={articles.length}
                        />
                        <TabButton
                            active={activeTab === 'library'}
                            onClick={() => setActiveTab('library')}
                            icon={<Book size={18} />}
                            label="Resource Library"
                            count={libraryItems.length}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

function TabButton({ active, onClick, icon, label, count }) {
    return (
        <button
            onClick={onClick}
            className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all duration-300 ${active
                ? "bg-brand text-black shadow-xl shadow-brand/20 translate-x-2"
                : "text-slate-400 hover:text-white hover:bg-white/5"}`}
        >
            <div className="flex items-center gap-4">
                {icon}
                <span className="text-sm font-black tracking-tight">{label}</span>
            </div>
            {active && <span className="h-6 px-2 bg-black/20 rounded-lg flex items-center justify-center text-[10px] font-black">{count}</span>}
        </button>
    );
}

function ArticleCard({ article }) {
    return (
        <Link
            to={`/kb/${article._id}`}
            className="group bg-slate-900/40 hover:bg-slate-900/80 backdrop-blur-sm border border-white/5 hover:border-brand/30 rounded-[32px] overflow-hidden transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-brand/5 flex flex-col h-full"
        >
            <div className="h-56 w-full relative overflow-hidden bg-slate-950/50">
                {article.headerImageUrl ? (
                    <img
                        src={article.headerImageUrl}
                        alt={article.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                ) : (
                    <div className="w-full h-full bg-gradient-to-br from-brand/10 to-transparent flex items-center justify-center">
                        <BookOpen size={64} className="text-brand/10 group-hover:scale-110 transition-transform duration-700" />
                    </div>
                )}
                <div className="absolute top-6 left-6 flex gap-2">
                    <span className="px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest bg-black/60 text-brand border border-white/10 backdrop-blur-md">
                        {article.category}
                    </span>
                    {!article.isPublished && (
                        <span className="px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest bg-amber-500 text-black shadow-lg shadow-amber-500/20">
                            DRAFT
                        </span>
                    )}
                </div>
            </div>

            <div className="p-8 flex flex-col flex-1 relative">
                <h3 className="text-2xl font-black text-white mb-4 line-clamp-2 leading-tight group-hover:text-brand transition-colors">
                    {article.title}
                </h3>

                <p className="text-slate-500 text-sm mb-8 line-clamp-3 flex-1 font-medium leading-relaxed">
                    {article.content.substring(0, 160).replace(/[#*`_]/g, '')}...
                </p>

                <div className="pt-6 border-t border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-xl bg-slate-800 border border-white/10 flex items-center justify-center text-xs font-black text-slate-500 group-hover:text-brand group-hover:border-brand/30 transition-all">
                            {article.author?.name?.charAt(0) || "U"}
                        </div>
                        <span className="text-xs font-bold text-slate-400">{article.author?.name || "John Trainer"}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600">
                        <Clock size={12} />
                        <span className="text-[10px] font-black uppercase tracking-widest">
                            {format(new Date(article.updatedAt), "MMM d, yyyy")}
                        </span>
                    </div>
                </div>
            </div>
        </Link>
    );
}

function LibraryCard({ item, canEdit }) {
    const Icon = {
        video: Video,
        book: Book,
        guide: FileText,
        reference: ExternalLink
    }[item.type] || BookOpen;

    const navigate = useNavigate();

    return (
        <div className="group bg-slate-900/40 hover:bg-slate-900/80 backdrop-blur-sm border border-white/5 hover:border-blue-500/30 rounded-[32px] overflow-hidden transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-blue-500/5 flex flex-col h-full">
            <div className="h-56 w-full relative overflow-hidden bg-slate-950/50">
                {item.thumbnail ? (
                    <img
                        src={item.thumbnail}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                ) : (
                    <div className="w-full h-full bg-gradient-to-br from-blue-500/10 to-transparent flex items-center justify-center">
                        <Icon size={64} className="text-blue-400/10 group-hover:scale-110 transition-transform duration-700" />
                    </div>
                )}
                <div className="absolute top-6 left-6 flex gap-2">
                    <span className="px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest bg-black/60 text-blue-400 border border-white/10 backdrop-blur-md">
                        {item.type}
                    </span>
                </div>

                <div className="absolute right-6 bottom-6 flex gap-2">
                    {canEdit && (
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                e.preventDefault();
                                navigate(`/kb/library/edit/${item._id}`);
                            }}
                            className="h-12 w-12 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-md flex items-center justify-center text-white opacity-0 group-hover:opacity-100 group-hover:translate-y-0 translate-y-4 transition-all duration-500 hover:bg-brand hover:text-black hover:border-brand"
                        >
                            <Sparkles size={20} />
                        </button>
                    )}
                    <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="h-12 w-12 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-md flex items-center justify-center text-white opacity-0 group-hover:opacity-100 group-hover:translate-y-0 translate-y-4 transition-all duration-500 hover:bg-blue-500"
                    >
                        <ExternalLink size={20} />
                    </a>
                </div>
            </div>

            <div className="p-8 flex flex-col flex-1">
                <h3 className="text-2xl font-black text-white mb-4 line-clamp-2 leading-tight group-hover:text-blue-400 transition-colors">
                    {item.title}
                </h3>

                <p className="text-slate-500 text-sm mb-8 line-clamp-3 flex-1 font-medium leading-relaxed">
                    {item.description}
                </p>

                <div className="pt-6 border-t border-white/5 flex items-center">
                    <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-xl bg-slate-800 border border-white/10 flex items-center justify-center text-xs font-black text-slate-500 group-hover:text-blue-400 group-hover:border-blue-400/30 transition-all">
                            {item.addedBy?.name?.charAt(0) || "U"}
                        </div>
                        <span className="text-xs font-bold text-slate-400">{item.addedBy?.name || "System Curator"}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

