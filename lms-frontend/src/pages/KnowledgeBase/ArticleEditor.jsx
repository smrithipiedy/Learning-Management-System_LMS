import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosClient from "../../api/axiosClient";
import { ArrowLeft, Save, Loader2 } from "lucide-react";

export default function ArticleEditor({ auth }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditing = !!id;

    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        title: "",
        category: "",
        tags: "",
        content: "",
        isPublished: false,
    });

    useEffect(() => {
        if (isEditing) {
            fetchArticle();
        }
    }, [id]);

    const fetchArticle = async () => {
        try {
            setLoading(true);
            const res = await axiosClient.get(`/api/kb/${id}`);
            const { title, category, tags, content, isPublished, headerImageUrl } = res.data;
            setFormData({
                title,
                category,
                tags: tags.join(", "),
                content,
                isPublished,
                headerImageUrl,
            });
        } catch (err) {
            console.error("Failed to fetch article", err);
            navigate("/kb");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.title || !formData.content || !formData.category) return;

        try {
            setLoading(true);
            const payload = {
                ...formData,
                // Split tags string into array
                tags: formData.tags.split(",").map(t => t.trim()).filter(Boolean)
            };

            if (isEditing) {
                await axiosClient.put(`/api/kb/${id}`, payload);
            } else {
                await axiosClient.post("/api/kb", payload);
            }
            navigate("/kb");
        } catch (err) {
            console.error("Failed to save article", err);
            alert("Failed to save article. Check console for details.");
        } finally {
            setLoading(false);
        }
    };

    if (loading && isEditing && !formData.title) {
        return (
            <div className="flex h-[50vh] items-center justify-center">
                <Loader2 className="animate-spin text-brand" size={40} />
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto pb-20">
            <button
                onClick={() => navigate("/kb")}
                className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors"
            >
                <ArrowLeft size={20} />
                Back to Knowledge Base
            </button>

            <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-xl">
                <h1 className="text-3xl font-black text-white mb-8">
                    {isEditing ? "Edit Article" : "Create New Article"}
                </h1>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Title */}
                    <div>
                        <label className="block text-sm font-bold text-slate-400 mb-2">
                            Article Title <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            required
                            className="w-full bg-slate-950 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-brand/50 focus:ring-1 focus:ring-brand/50 transition-all font-bold text-lg"
                            placeholder="e.g., How to configure user permissions"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Category */}
                        <div>
                            <label className="block text-sm font-bold text-slate-400 mb-2">
                                Category <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                required
                                className="w-full bg-slate-950 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-brand/50 focus:ring-1 focus:ring-brand/50 transition-all"
                                placeholder="e.g., User Management"
                            />
                        </div>

                        {/* Tags */}
                        <div>
                            <label className="block text-sm font-bold text-slate-400 mb-2">
                                Tags (comma separated)
                            </label>
                            <input
                                type="text"
                                name="tags"
                                value={formData.tags}
                                onChange={handleChange}
                                className="w-full bg-slate-950 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-brand/50 focus:ring-1 focus:ring-brand/50 transition-all"
                                placeholder="e.g., admin, settings, access"
                            />
                        </div>
                    </div>

                    {/* Header Image URL */}
                    <div>
                        <label className="block text-sm font-bold text-slate-400 mb-2">
                            Header Image URL
                        </label>
                        <input
                            type="text"
                            name="headerImageUrl"
                            value={formData.headerImageUrl || ""}
                            onChange={handleChange}
                            className="w-full bg-slate-950 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-brand/50 focus:ring-1 focus:ring-brand/50 transition-all"
                            placeholder="https://example.com/image.jpg"
                        />
                    </div>

                    {/* Content */}
                    <div>
                        <label className="block text-sm font-bold text-slate-400 mb-2">
                            Content (Markdown Supported) <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            name="content"
                            value={formData.content}
                            onChange={handleChange}
                            required
                            rows={15}
                            className="w-full bg-slate-950 border border-white/10 rounded-xl py-4 px-4 text-white focus:outline-none focus:border-brand/50 focus:ring-1 focus:ring-brand/50 transition-all font-mono text-sm leading-relaxed"
                            placeholder="# Heading&#10;&#10;Write your article content here..."
                        />
                    </div>

                    <div className="flex items-center justify-between pt-6 border-t border-white/10">
                        <label className="flex items-center gap-3 cursor-pointer group">
                            <input
                                type="checkbox"
                                name="isPublished"
                                checked={formData.isPublished}
                                onChange={handleChange}
                                className="w-5 h-5 rounded border-white/20 bg-slate-950 checked:bg-brand focus:ring-brand transition-all"
                            />
                            <span className="text-white font-semibold group-hover:text-brand transition-colors">Publish immediately</span>
                        </label>

                        <button
                            type="submit"
                            disabled={loading}
                            className="lms-btn-primary flex items-center gap-2 px-8 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                            <span>{isEditing ? "Update Article" : "Create Article"}</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
