import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axiosClient from "../../api/axiosClient";
import { Save, X, Book, Video, FileText, ExternalLink, Loader2, Trash2 } from "lucide-react";

export default function LibraryItemEditor() {
    const { id } = useParams();
    const isEditing = !!id;
    const [formData, setFormData] = useState({
        title: "",
        type: "book",
        description: "",
        url: "",
        category: "General",
        thumbnail: ""
    });
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(isEditing);
    const navigate = useNavigate();

    useEffect(() => {
        if (isEditing) {
            fetchItem();
        }
    }, [id]);

    const fetchItem = async () => {
        try {
            setFetching(true);
            const res = await axiosClient.get("/api/library");
            const item = res.data.find(i => i._id === id);
            if (item) {
                setFormData({
                    title: item.title,
                    type: item.type,
                    description: item.description || "",
                    url: item.url,
                    category: item.category || "General",
                    thumbnail: item.thumbnail || ""
                });
            }
        } catch (err) {
            console.error("Failed to fetch library item", err);
        } finally {
            setFetching(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            if (isEditing) {
                await axiosClient.put(`/api/library/${id}`, formData);
            } else {
                await axiosClient.post("/api/library", formData);
            }
            navigate("/kb");
        } catch (err) {
            console.error("Failed to save library item", err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm("Are you sure you want to remove this resource from the library?")) return;
        try {
            setLoading(true);
            await axiosClient.delete(`/api/library/${id}`);
            navigate("/kb");
        } catch (err) {
            console.error("Failed to delete library item", err);
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px]">
                <Loader2 className="animate-spin text-brand mb-4" size={40} />
                <p className="text-xs font-black uppercase tracking-widest text-slate-500">Retrieving Resource Data...</p>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto py-10 px-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight">
                        {isEditing ? "Modify Material" : "Add Learning Material"}
                    </h1>
                    <p className="text-slate-500 text-sm font-bold uppercase tracking-widest mt-1">
                        {isEditing ? "Update existing library resource" : "Add a new resource to the central library"}
                    </p>
                </div>
                <button
                    onClick={() => navigate(-1)}
                    className="p-3 bg-slate-900 border border-white/10 rounded-2xl text-slate-400 hover:text-white transition-all shadow-xl hover:shadow-white/5"
                >
                    <X size={24} />
                </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-[32px] p-8 md:p-10 shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-2 h-full bg-brand/30"></div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Title</label>
                            <input
                                required
                                type="text"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                className="w-full bg-slate-950/50 border border-white/5 rounded-2xl py-4 px-5 text-white focus:outline-none focus:border-brand/40 focus:bg-slate-950 transition-all font-bold placeholder:text-slate-700"
                                placeholder="E.g. Advanced React Guide"
                            />
                        </div>

                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Type</label>
                            <select
                                value={formData.type}
                                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                className="w-full bg-slate-950/50 border border-white/5 rounded-2xl py-4 px-5 text-white focus:outline-none focus:border-brand/40 focus:bg-slate-950 transition-all appearance-none cursor-pointer font-bold uppercase tracking-widest text-xs"
                            >
                                <option value="book">Book (PDF/Epub)</option>
                                <option value="video">Video (YouTube/Internal)</option>
                                <option value="guide">Guide/Instruction</option>
                                <option value="reference">Reference Material / Link</option>
                            </select>
                        </div>
                    </div>

                    <div className="space-y-3 mb-8">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Resource URL</label>
                        <input
                            required
                            type="url"
                            value={formData.url}
                            onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                            className="w-full bg-slate-950/50 border border-white/5 rounded-2xl py-4 px-5 text-white focus:outline-none focus:border-brand/40 focus:bg-slate-950 transition-all font-bold placeholder:text-slate-700"
                            placeholder="https://example.com/resource"
                        />
                    </div>

                    <div className="space-y-3 mb-8">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Thumbnail Image URL</label>
                        <input
                            type="url"
                            value={formData.thumbnail}
                            onChange={(e) => setFormData({ ...formData, thumbnail: e.target.value })}
                            className="w-full bg-slate-950/50 border border-white/5 rounded-2xl py-4 px-5 text-white focus:outline-none focus:border-brand/40 focus:bg-slate-950 transition-all font-bold placeholder:text-slate-700"
                            placeholder="https://images.unsplash.com/photo-..."
                        />
                    </div>

                    <div className="space-y-3 mb-8">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Category</label>
                        <input
                            type="text"
                            value={formData.category}
                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                            className="w-full bg-slate-950/50 border border-white/5 rounded-2xl py-4 px-5 text-white focus:outline-none focus:border-brand/40 focus:bg-slate-950 transition-all font-bold placeholder:text-slate-700"
                            placeholder="Engineering, Design, Soft Skills..."
                        />
                    </div>

                    <div className="space-y-3">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Description</label>
                        <textarea
                            rows={4}
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className="w-full bg-slate-950/50 border border-white/5 rounded-2xl py-4 px-5 text-white focus:outline-none focus:border-brand/40 focus:bg-slate-950 transition-all font-medium placeholder:text-slate-700"
                            placeholder="Brief description of the material..."
                        />
                    </div>
                </div>

                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                    {isEditing ? (
                        <button
                            type="button"
                            onClick={handleDelete}
                            className="w-full md:w-auto px-8 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500 hover:text-white transition-all flex items-center justify-center gap-2"
                        >
                            <Trash2 size={16} />
                            <span>Remove Item</span>
                        </button>
                    ) : <div />}

                    <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            className="px-10 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest bg-slate-900/50 text-slate-400 border border-white/5 hover:bg-white/5 transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-10 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest bg-brand text-black shadow-2xl shadow-brand/20 hover:shadow-brand/40 hover:scale-[1.02] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                        >
                            {loading ? (
                                <Loader2 className="animate-spin" size={18} />
                            ) : (
                                <Save size={18} strokeWidth={3} />
                            )}
                            <span>{isEditing ? "Save Changes" : "Confirm Addition"}</span>
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
}
