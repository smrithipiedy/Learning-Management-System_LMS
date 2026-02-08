import { useState, useEffect } from "react";
import axiosClient from "../api/axiosClient";
import { Award, Download, ExternalLink, Calendar, BookOpen } from "lucide-react";
import { format } from "date-fns";

export default function Certifications({ auth }) {
    const [certifications, setCertifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCertifications();
    }, []);

    const fetchCertifications = async () => {
        try {
            setLoading(true);
            const res = await axiosClient.get("/api/certificates/my-certificates");
            setCertifications(res.data);
        } catch (err) {
            console.error("Failed to fetch certifications", err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto pb-20">
            <div className="mb-10">
                <h1 className="text-4xl font-black text-white tracking-tight mb-2">My Certifications</h1>
                <p className="text-slate-400 text-lg">Celebrate your achievements and showcase your expertise.</p>
            </div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <div className="w-12 h-12 border-4 border-brand border-t-transparent rounded-full animate-spin"></div>
                </div>
            ) : certifications.length === 0 ? (
                <div className="text-center py-20 bg-slate-900/30 rounded-3xl border border-white/5">
                    <Award size={64} className="mx-auto text-slate-600 mb-6" />
                    <h3 className="text-2xl font-bold text-white mb-2">No certificates yet</h3>
                    <p className="text-slate-400">Complete courses to earn certifications and advance your career.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {certifications.map((cert) => (
                        <div
                            key={cert._id}
                            className="group bg-slate-900/40 hover:bg-slate-900/80 backdrop-blur-xl border border-white/5 hover:border-brand/30 rounded-3xl overflow-hidden transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-brand/20"
                        >
                            <div className="aspect-[1.4/1] relative bg-brand/5 flex items-center justify-center p-8">
                                <Award className="w-24 h-24 text-brand/20 group-hover:text-brand/40 transition-all duration-500 group-hover:scale-110" />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent opacity-60"></div>
                                <div className="absolute bottom-6 left-6 right-6">
                                    <span className="inline-block px-3 py-1 rounded-full text-[10px] font-bold bg-brand text-slate-950 mb-2 uppercase tracking-tighter shadow-lg">Official Certificate</span>
                                    <h3 className="text-xl font-bold text-white line-clamp-1">{cert.course?.title}</h3>
                                </div>
                            </div>

                            <div className="p-6">
                                <div className="flex items-center gap-4 mb-6 text-sm text-slate-400">
                                    <div className="flex items-center gap-2">
                                        <Calendar size={14} className="text-brand" />
                                        <span>Completed: {format(new Date(cert.issuedAt), "MMM d, yyyy")}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Award size={14} className="text-brand" />
                                        <span>ID: {cert.certificateId}</span>
                                    </div>
                                </div>

                                <div className="flex gap-3">
                                    <button
                                        onClick={() => window.open(`/courses/${cert.course?._id}/certificate`, '_blank')}
                                        className="flex-1 flex items-center justify-center gap-2 py-3 bg-brand hover:brightness-110 text-slate-950 rounded-xl font-bold transition-all shadow-lg shadow-brand/20"
                                    >
                                        <Download size={18} />
                                        <span>Open Certificate</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
