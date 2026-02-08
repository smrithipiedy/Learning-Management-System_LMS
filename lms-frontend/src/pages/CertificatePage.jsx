import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import {
    Award,
    Download,
    ChevronLeft,
    Palette,
    Check,
    Printer,
    Share2,
    ShieldCheck,
    Trophy,
    Star,
    CheckCircle
} from "lucide-react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

const CertificatePage = ({ auth, org }) => {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const certificateRef = useRef(null);

    const [loading, setLoading] = useState(true);
    const [certificate, setCertificate] = useState(null);
    const [enrollment, setEnrollment] = useState(null);
    const [selectedTheme, setSelectedTheme] = useState("theme1");
    const [generating, setGenerating] = useState(false);

    useEffect(() => {
        fetchData();
    }, [courseId]);

    const fetchData = async () => {
        try {
            setLoading(true);
            // Check enrollment first
            const enrRes = await axiosClient.get(`/api/enrollments/${courseId}`);
            setEnrollment(enrRes.data);

            // Try to get existing certificate
            try {
                const certRes = await axiosClient.get(`/api/certificates/${courseId}`);
                if (certRes.data) {
                    setCertificate(certRes.data);
                    setSelectedTheme(certRes.data.theme);
                }
            } catch (err) {
                // Not generated yet - this is fine for now
                console.log("Certificate not yet generated for this enrollment.");
            }
        } catch (err) {
            console.error("Failed to fetch certificate data", err);
        } finally {
            setLoading(false);
        }
    };

    const handleGenerate = async (theme) => {
        try {
            setGenerating(true);
            const res = await axiosClient.post(`/api/certificates/${courseId}/generate`, { theme });
            setCertificate(res.data);
            setSelectedTheme(theme);
        } catch (err) {
            alert(`Server error: ${err.response?.data?.message || "Internal Server Error"}`);
            // console.error("Generation error:", err);
        } finally {
            setGenerating(false);
        }
    };

    const downloadPDF = async () => {
        if (!certificateRef.current || !certificate) {
            alert("Certificate data not ready.");
            return;
        }

        try {
            setGenerating(true); // Reuse generating state for UI feedback
            const element = certificateRef.current;

            // Wait a bit for any images to render if possible
            await new Promise(r => setTimeout(r, 500));

            const canvas = await html2canvas(element, {
                scale: 3, // Higher scale for better quality
                useCORS: true,
                backgroundColor: null,
                logging: false,
                allowTaint: true
            });

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'landscape',
                unit: 'px',
                format: [canvas.width, canvas.height]
            });

            pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);

            // Clean filename: Course_Name_Learner_Name.pdf
            const cleanCourse = (certificate?.course?.title || 'Course').replace(/[^a-z0-9]/gi, '_');
            const cleanUser = (certificate?.user?.name || 'Learner').replace(/[^a-z0-9]/gi, '_');
            pdf.save(`Certificate_${cleanCourse}_${cleanUser}.pdf`);
        } catch (err) {
            console.error("PDF generation failed", err);
            alert("Failed to download PDF. This can happen due to browser restrictions or graphics acceleration issues.");
        } finally {
            setGenerating(false);
        }
    };

    if (loading) return (
        <div className="h-screen flex flex-col items-center justify-center bg-slate-950">
            <div className="h-12 w-12 border-4 border-brand border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Fetching Achievement Data...</p>
        </div>
    );

    if (enrollment?.status !== 'completed' && !certificate) {
        return (
            <div className="min-h-screen bg-slate-950 p-12 flex flex-col items-center justify-center text-center">
                <div className="glass-card p-12 max-w-lg space-y-6">
                    <div className="h-24 w-24 bg-brand/10 rounded-[32px] flex items-center justify-center text-brand mx-auto">
                        <ShieldCheck size={48} />
                    </div>
                    <h2 className="text-3xl font-black text-white">Achievement Locked</h2>
                    <p className="text-slate-400 font-medium leading-relaxed">
                        To unlock your official certificate for <span className="text-white font-bold">{enrollment?.course?.title || "this course"}</span>, you must complete all curriculum modules and pass the final assessment.
                    </p>
                    <Link to={`/learn/${courseId}`} className="lms-btn-primary inline-flex items-center gap-2 px-8 py-3 mt-4">
                        <ChevronLeft size={18} /> BACK TO COURSE
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen p-4 md:p-8 animate-in fade-in duration-700">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header Actions - Uniform with Dashboard/KB */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-1">
                        <Link to={`/learn/${courseId}`} className="flex items-center gap-2 text-slate-500 hover:text-brand transition-colors text-[10px] font-black uppercase tracking-widest">
                            <ChevronLeft size={14} /> Back to Learning Space
                        </Link>
                        <h1 className="text-4xl font-black text-white tracking-tight">Course Certification</h1>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={downloadPDF}
                            disabled={!certificate || generating || !certificate.user?.name}
                            className="bg-brand hover:brightness-110 text-black px-8 py-4 rounded-2xl disabled:opacity-50 shadow-2xl shadow-brand/20 font-black uppercase tracking-widest text-xs flex items-center gap-2 transition-all active:scale-95 transition-all duration-300"
                        >
                            {generating ? (
                                <div className="h-4 w-4 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                            ) : <Download size={18} />}
                            {certificate?.user?.name ? "Download Document" : "Processing Name..."}
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Theme Selector - Glass Card styling */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-slate-900/40 backdrop-blur-xl border border-white/5 p-6 rounded-[32px] space-y-6">
                            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
                                <Palette size={14} className="text-brand" /> Personalize Theme
                            </h3>
                            <div className="space-y-3">
                                {[
                                    { id: 'theme1', name: 'Executive Blue', color: 'bg-blue-600' },
                                    { id: 'theme2', name: 'Cyber Premium', color: 'bg-slate-800' },
                                    { id: 'theme3', name: 'Presidential Gold', color: 'bg-amber-500' }
                                ].map(theme => (
                                    <button
                                        key={theme.id}
                                        onClick={() => handleGenerate(theme.id)}
                                        className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${selectedTheme === theme.id
                                            ? 'bg-brand/10 border-brand/30 text-white shadow-lg shadow-brand/5'
                                            : 'bg-white/5 border-white/5 text-slate-500 hover:bg-white/10 hover:border-white/10'
                                            }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={`h-4 w-4 rounded-full ${theme.color} ring-4 ring-white/5`}></div>
                                            <span className="text-sm font-bold">{theme.name}</span>
                                        </div>
                                        {selectedTheme === theme.id && <CheckCircle size={16} className="text-brand" />}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="bg-slate-900/40 backdrop-blur-xl border border-white/5 p-6 rounded-[32px] space-y-4">
                            <div className="flex items-center gap-3 text-emerald-400">
                                <ShieldCheck size={20} />
                                <span className="text-[10px] font-black uppercase tracking-widest">Verified Credential</span>
                            </div>
                            <p className="text-xs text-slate-500 font-medium leading-relaxed">
                                This secure credential confirms that <span className="text-slate-300 font-bold">{certificate?.user?.name || "the learner"}</span> has attained professional proficiency.
                            </p>
                            <div className="pt-2">
                                <span className="text-[9px] font-black text-slate-600 uppercase tracking-[0.2em] block mb-1">Unique ID</span>
                                <code className="text-[10px] text-brand font-bold bg-brand/5 px-2 py-1 rounded border border-brand/10">{certificate?.certificateId || 'PENDING GENERATION'}</code>
                            </div>
                        </div>
                    </div>

                    {/* Certificate Preview */}
                    <div className="lg:col-span-3 space-y-4">
                        <div className="flex items-center justify-between px-2">
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
                                <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                                Digital Credential Preview
                            </span>
                            <div className="flex items-center gap-4">
                                <span className="flex items-center gap-1.5 text-[10px] font-bold text-slate-600 uppercase tracking-widest"><Star size={12} /> Secure</span>
                                <span className="flex items-center gap-1.5 text-[10px] font-bold text-slate-600 uppercase tracking-widest"><Trophy size={12} /> Recognized</span>
                            </div>
                        </div>

                        <div className="overflow-hidden rounded-[40px] shadow-[0_24px_48px_-12px_rgba(0,0,0,0.5)] bg-slate-900 border border-white/10 ring-1 ring-white/10 relative">
                            {/* Subtle scanline effect for preview */}
                            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/[0.02] to-transparent pointer-events-none z-20"></div>
                            <CertificateTemplate
                                innerRef={certificateRef}
                                theme={selectedTheme}
                                org={org}
                                data={{
                                    userName: certificate?.user?.name || "Learner Name",
                                    courseName: certificate?.course?.title || "Course Title",
                                    date: certificate?.issuedAt ? new Date(certificate.issuedAt).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' }) : "Date Issued",
                                    certId: certificate?.certificateId || "CERT-XXXXXXXX"
                                }}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const CertificateTemplate = ({ innerRef, theme, data, org }) => {
    const orgName = org?.name || "Aurora LMS";
    const config = {
        theme1: {
            bg: "#ffffff",
            primary: "#1e3a5f",
            secondary: "#4a5568",
            accent: "#1e3a5f",
            light: "#e8eef4",
            seal: "#1e3a5f"
        },
        theme2: {
            bg: "#0f172a",
            primary: "#f4d03f",
            secondary: "#94a3b8",
            accent: "#f4d03f",
            light: "#1e293b",
            seal: "#f4d03f"
        },
        theme3: {
            bg: "#fffdf5",
            primary: "#8b4513",
            secondary: "#a0522d",
            accent: "#d4a574",
            light: "#f5ebe0",
            seal: "#8b4513"
        }
    }[theme] || {
        bg: "#ffffff",
        primary: "#1e3a5f",
        secondary: "#4a5568",
        accent: "#1e3a5f",
        light: "#e8eef4",
        seal: "#1e3a5f"
    };

    return (
        <div
            ref={innerRef}
            style={{ backgroundColor: config.bg }}
            className="aspect-[1.414/1] w-full relative flex flex-col items-center justify-between overflow-hidden"
        >
            {/* Outer Border Frame */}
            <div
                className="absolute inset-6 md:inset-10 border-2 pointer-events-none"
                style={{ borderColor: config.primary }}
            ></div>

            {/* Inner Border Frame */}
            <div
                className="absolute inset-8 md:inset-12 border pointer-events-none"
                style={{ borderColor: config.primary, opacity: 0.4 }}
            ></div>

            {/* Decorative Corner Elements - Top Left */}
            <div className="absolute top-6 left-6 md:top-10 md:left-10 w-16 h-16 md:w-24 md:h-24 pointer-events-none">
                <svg viewBox="0 0 100 100" fill="none" style={{ color: config.primary }}>
                    <path d="M0 50 Q0 0 50 0 L50 8 Q10 8 10 50 L0 50" fill="currentColor" opacity="0.6" />
                    <path d="M50 0 L50 20 Q25 20 25 50 L15 50 L15 15 Q15 10 20 10 L50 10 L50 0" fill="currentColor" opacity="0.3" />
                    <circle cx="8" cy="8" r="3" fill="currentColor" opacity="0.8" />
                </svg>
            </div>

            {/* Decorative Corner Elements - Top Right */}
            <div className="absolute top-6 right-6 md:top-10 md:right-10 w-16 h-16 md:w-24 md:h-24 pointer-events-none rotate-90">
                <svg viewBox="0 0 100 100" fill="none" style={{ color: config.primary }}>
                    <path d="M0 50 Q0 0 50 0 L50 8 Q10 8 10 50 L0 50" fill="currentColor" opacity="0.6" />
                    <path d="M50 0 L50 20 Q25 20 25 50 L15 50 L15 15 Q15 10 20 10 L50 10 L50 0" fill="currentColor" opacity="0.3" />
                    <circle cx="8" cy="8" r="3" fill="currentColor" opacity="0.8" />
                </svg>
            </div>

            {/* Decorative Corner Elements - Bottom Left */}
            <div className="absolute bottom-6 left-6 md:bottom-10 md:left-10 w-16 h-16 md:w-24 md:h-24 pointer-events-none -rotate-90">
                <svg viewBox="0 0 100 100" fill="none" style={{ color: config.primary }}>
                    <path d="M0 50 Q0 0 50 0 L50 8 Q10 8 10 50 L0 50" fill="currentColor" opacity="0.6" />
                    <path d="M50 0 L50 20 Q25 20 25 50 L15 50 L15 15 Q15 10 20 10 L50 10 L50 0" fill="currentColor" opacity="0.3" />
                    <circle cx="8" cy="8" r="3" fill="currentColor" opacity="0.8" />
                </svg>
            </div>

            {/* Decorative Corner Elements - Bottom Right */}
            <div className="absolute bottom-6 right-6 md:bottom-10 md:right-10 w-16 h-16 md:w-24 md:h-24 pointer-events-none rotate-180">
                <svg viewBox="0 0 100 100" fill="none" style={{ color: config.primary }}>
                    <path d="M0 50 Q0 0 50 0 L50 8 Q10 8 10 50 L0 50" fill="currentColor" opacity="0.6" />
                    <path d="M50 0 L50 20 Q25 20 25 50 L15 50 L15 15 Q15 10 20 10 L50 10 L50 0" fill="currentColor" opacity="0.3" />
                    <circle cx="8" cy="8" r="3" fill="currentColor" opacity="0.8" />
                </svg>
            </div>

            {/* Main Content Container */}
            <div className="relative z-10 w-full h-full flex flex-col items-center justify-between py-12 md:py-20 px-16 md:px-24">

                {/* Header - Institute Name */}
                <div className="text-center space-y-4">
                    <p
                        className="text-sm md:text-lg tracking-[0.3em] uppercase font-medium"
                        style={{ color: config.secondary }}
                    >
                        {orgName}
                    </p>

                    {/* Main Title */}
                    <h1
                        className="text-3xl md:text-5xl lg:text-6xl font-bold tracking-[0.15em] uppercase"
                        style={{ color: config.primary }}
                    >
                        Certificate <span className="font-light">of</span> Completion
                    </h1>

                    {/* Decorative Line */}
                    <div className="flex items-center justify-center gap-4 pt-4">
                        <div className="h-[1px] w-16 md:w-24" style={{ backgroundColor: config.primary, opacity: 0.3 }}></div>
                        <div className="h-2 w-2 rotate-45" style={{ backgroundColor: config.primary, opacity: 0.5 }}></div>
                        <div className="h-[1px] w-16 md:w-24" style={{ backgroundColor: config.primary, opacity: 0.3 }}></div>
                    </div>
                </div>

                {/* Body Content */}
                <div className="text-center space-y-4 md:space-y-6 flex-1 flex flex-col items-center justify-center max-w-2xl px-12">
                    <p
                        className="text-base md:text-xl italic"
                        style={{ color: config.secondary }}
                    >
                        is hereby awarded to
                    </p>

                    {/* Recipient Name - Script Style */}
                    <div className="relative">
                        <h2
                            className="text-4xl md:text-6xl lg:text-7xl font-serif italic font-normal tracking-wide"
                            style={{
                                color: config.primary,
                                fontFamily: "'Times New Roman', Georgia, serif",
                                textDecoration: 'underline',
                                textDecorationColor: config.accent,
                                textUnderlineOffset: '8px',
                                textDecorationThickness: '1px'
                            }}
                        >
                            {data.userName}
                        </h2>
                    </div>

                    <p
                        className="text-sm md:text-lg"
                        style={{ color: config.secondary }}
                    >
                        for successfully completing the
                    </p>

                    {/* Course Name */}
                    <h3
                        className="text-xl md:text-2xl font-bold tracking-wide"
                        style={{ color: config.primary }}
                    >
                        {data.courseName}
                    </h3>


                </div>

                {/* Footer Section - Absolute Placements for absolute safety */}

                {/* Completion Date - Bottom Left INSIDE the frame */}
                <div className="absolute bottom-14 left-14 md:bottom-20 md:left-20 text-left z-20">
                    <p
                        className="text-[8px] md:text-[10px] font-black uppercase tracking-[0.2em]"
                        style={{ color: config.secondary, opacity: 0.6 }}
                    >
                        Completion Date
                    </p>
                    <p
                        className="text-xs md:text-sm font-bold"
                        style={{ color: config.primary }}
                    >
                        {data.date}
                    </p>
                </div>

                {/* Credential ID - Bottom Center INSIDE the frame */}
                <div className="absolute bottom-16 left-1/2 -translate-x-1/2 text-center z-20">
                    <p
                        className="text-[8px] tracking-[0.3em] font-black uppercase opacity-20 mb-1"
                        style={{ color: config.secondary }}
                    >
                        Verified Document
                    </p>
                    <p
                        className="text-[8px] md:text-[10px] font-bold tracking-widest"
                        style={{ color: config.secondary, opacity: 0.5 }}
                    >
                        ID: {data.certId}
                    </p>
                </div>

                {/* Signature - Bottom Right INSIDE the frame */}
                <div className="absolute bottom-14 right-14 md:bottom-20 md:right-20 text-right z-20">
                    <div className="flex justify-end mb-1">
                        <svg width="100" height="25" viewBox="0 0 120 30" fill="none">
                            <path
                                d="M5 20 Q15 5, 30 15 T50 12 Q60 10, 70 18 Q80 25, 90 15 T110 20"
                                stroke={config.primary}
                                strokeWidth="2"
                                fill="none"
                                opacity="0.8"
                            />
                        </svg>
                    </div>
                    <div className="h-[1px] w-24 md:w-32 ml-auto mb-1" style={{ backgroundColor: config.primary, opacity: 0.5 }}></div>
                    <p
                        className="text-[10px] md:text-xs italic font-medium"
                        style={{ color: config.secondary }}
                    >
                        Program Director
                    </p>
                    <p
                        className="text-[8px] md:text-[10px] font-bold uppercase tracking-tighter opacity-60"
                        style={{ color: config.secondary }}
                    >
                        {orgName}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default CertificatePage;
