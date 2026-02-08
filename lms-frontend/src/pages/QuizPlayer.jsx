import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import {
    ArrowLeft,
    CheckCircle,
    XCircle,
    Award,
    Clock,
    ChevronLeft,
    ChevronRight,
    Flag,
    AlertCircle,
    CheckCircle2,
    RotateCcw,
    LayoutGrid,
    Trophy,
    Send
} from "lucide-react";

export default function QuizPlayer({ auth }) {
    const { quizId } = useParams();
    const navigate = useNavigate();

    const [quiz, setQuiz] = useState(null);
    const [loading, setLoading] = useState(true);
    const [answers, setAnswers] = useState({});
    const [markedForReview, setMarkedForReview] = useState({});
    const [visited, setVisited] = useState({});
    const [submitted, setSubmitted] = useState(false);
    const [result, setResult] = useState(null);

    // CBT Specific State
    const [currentIndex, setCurrentIndex] = useState(0);
    const [timeLeft, setTimeLeft] = useState(0); // in seconds
    const [timerActive, setTimerActive] = useState(false);
    const [showSummary, setShowSummary] = useState(false);
    const [autoSubmitted, setAutoSubmitted] = useState(false);

    useEffect(() => {
        fetchQuiz();
    }, [quizId]);

    const fetchQuiz = async () => {
        try {
            setLoading(true);
            const res = await axiosClient.get(`/api/quizzes/${quizId}`);
            setQuiz(res.data);
            // Set default time limit if not in DB (e.g. 15 mins = 900s)
            const limit = res.data.timeLimit ? res.data.timeLimit * 60 : 15 * 60;
            setTimeLeft(limit);
            setTimerActive(true);
            setVisited({ [0]: true }); // Mark first question as visited
        } catch (err) {
            console.error("Failed to fetch quiz", err);
        } finally {
            setLoading(false);
        }
    };

    // Timer Logic
    useEffect(() => {
        let timer;
        if (timerActive && timeLeft > 0 && !submitted) {
            timer = setInterval(() => {
                setTimeLeft(prev => prev - 1);
            }, 1000);
        } else if (timeLeft === 0 && timerActive && !submitted) {
            setTimerActive(false);
            handleSubmit(true); // Auto-submit
        }
        return () => clearInterval(timer);
    }, [timeLeft, timerActive, submitted]);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const handleOptionSelect = (questionId, option) => {
        if (submitted) return;
        setAnswers(prev => ({
            ...prev,
            [questionId]: option
        }));
    };

    const toggleMarkForReview = (idx) => {
        setMarkedForReview(prev => ({
            ...prev,
            [idx]: !prev[idx]
        }));
    };

    const handleNavigate = (idx) => {
        if (idx >= 0 && idx < quiz.questions.length) {
            setCurrentIndex(idx);
            setVisited(prev => ({ ...prev, [idx]: true }));
        }
    };

    const handleSubmit = async (isAuto = false) => {
        if (submitted) return;

        try {
            const res = await axiosClient.post(`/api/quizzes/${quizId}/submit`, { answers });
            setResult(res.data);
            setSubmitted(true);
            setTimerActive(false);
            setShowSummary(false);
            if (isAuto) setAutoSubmitted(true);
        } catch (err) {
            console.error("Failed to submit quiz", err);
            alert("Submission failed. Please check your connection.");
        }
    };


    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[600px]">
                <div className="flex flex-col items-center gap-4">
                    <div className="animate-spin h-12 w-12 border-4 border-brand border-t-transparent rounded-full shadow-2xl shadow-brand/20"></div>
                    <p className="text-xs font-black uppercase tracking-widest text-slate-500">Preparing Assessment...</p>
                </div>
            </div>
        );
    }

    if (!quiz) return null;

    if (submitted && result) {
        return (
            <div className="min-h-screen p-4 md:p-8 animate-in zoom-in-95 duration-500">
                <div className="max-w-4xl mx-auto pt-10">
                    <div className="bg-slate-900/40 backdrop-blur-2xl border border-white/10 rounded-[48px] overflow-hidden shadow-2xl relative">
                        <div className={`absolute top-0 inset-x-0 h-64 bg-gradient-to-b ${result.passed ? 'from-emerald-500/10' : 'from-red-500/10'} to-transparent -z-10`}></div>

                        <div className="p-8 md:p-16 text-center space-y-10">
                            <div className="flex flex-col items-center space-y-4">
                                <div className={`h-24 w-24 rounded-[32px] flex items-center justify-center ${result.passed ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'} border shadow-2xl transition-transform hover:scale-110 duration-500`}>
                                    {result.passed ? <Trophy size={48} /> : <AlertCircle size={48} />}
                                </div>
                                <div className="space-y-2">
                                    <h2 className="text-4xl font-black text-white tracking-tight italic">
                                        {result.passed ? "CONGRATULATIONS! YOU PASSED" : "ASSESSMENT FAILED"}
                                    </h2>
                                    <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-[10px]">
                                        {result.passed ? "You've successfully mastered this module" : "Don't worry, you can try again"}
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
                                <div className="bg-white/5 backdrop-blur-lg rounded-3xl p-8 border border-white/5 group hover:border-white/10 transition-all">
                                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 block mb-2">Final Score</span>
                                    <p className="text-4xl font-black text-white">{result.score}<span className="text-sm text-slate-600 font-bold ml-1">/{result.totalPoints}</span></p>
                                </div>
                                <div className="bg-white/5 backdrop-blur-lg rounded-3xl p-8 border border-white/5 group hover:border-white/10 transition-all">
                                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 block mb-2">Efficiency</span>
                                    <p className={`text-4xl font-black ${result.passed ? 'text-emerald-400' : 'text-red-400'}`}>{result.percentage.toFixed(0)}%</p>
                                </div>
                            </div>

                            <div className="space-y-4 max-w-sm mx-auto pt-4">
                                {result.passed && (
                                    <button
                                        onClick={() => navigate('/certifications')}
                                        className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-5 rounded-2xl text-sm font-black uppercase tracking-widest shadow-2xl shadow-emerald-500/20 flex items-center justify-center gap-3 transition-all hover:-translate-y-1 active:scale-95"
                                    >
                                        <Trophy size={18} /> GENERATE CERTIFICATE
                                    </button>
                                )}
                                <button
                                    onClick={() => navigate(-1)}
                                    className="w-full bg-white/5 hover:bg-white/10 text-white py-5 rounded-2xl text-sm font-black uppercase tracking-widest border border-white/10 transition-all active:scale-95"
                                >
                                    Return to Course
                                </button>
                                {!result.passed && (
                                    <button
                                        onClick={() => window.location.reload()}
                                        className="w-full bg-red-500/10 hover:bg-red-500/20 text-red-500 py-5 rounded-2xl text-sm font-black uppercase tracking-widest border border-red-500/20 flex items-center justify-center gap-3 transition-all active:scale-95"
                                    >
                                        <RotateCcw size={16} /> Re-attempt Assessment
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const currentQuestion = quiz.questions[currentIndex];
    const isFirst = currentIndex === 0;
    const isLast = currentIndex === quiz.questions.length - 1;

    // Statistics for summary
    const stats = {
        answered: Object.keys(answers).length,
        notAnswered: quiz.questions.length - Object.keys(answers).length,
        marked: Object.keys(markedForReview).filter(k => markedForReview[k]).length,
        total: quiz.questions.length
    };

    const getQuestionStatus = (idx) => {
        if (answers[quiz.questions[idx]._id]) return 'answered';
        if (markedForReview[idx]) return 'marked';
        if (visited[idx]) return 'not-answered';
        return 'not-visited';
    };

    return (
        <div className="min-h-screen flex flex-col">
            {/* CBT Header - Uniform with App Header */}
            <header className="h-24 bg-slate-900/60 backdrop-blur-2xl border-b border-white/10 px-8 flex items-center justify-between sticky top-0 z-[60]">
                <div className="flex items-center gap-6">
                    <div className="h-12 w-12 rounded-2xl bg-brand/10 border border-brand/20 flex items-center justify-center shadow-lg shadow-brand/5">
                        <LayoutGrid className="text-brand" size={24} />
                    </div>
                    <div>
                        <h1 className="text-white font-black text-lg uppercase tracking-tight italic">{quiz.title}</h1>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Module Validation • Question {currentIndex + 1} of {quiz.questions.length}</span>
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    <div className={`flex items-center gap-3 px-5 py-2.5 rounded-2xl border ${timeLeft < 60 ? 'bg-red-500/10 border-red-500/30 text-red-500' : 'bg-brand/10 border-brand/30 text-brand'} transition-colors duration-300`}>
                        <Clock size={16} className={timeLeft < 60 ? 'animate-pulse' : ''} />
                        <span className="font-black text-sm tabular-nums tracking-wider">{formatTime(timeLeft)}</span>
                    </div>
                    <button
                        onClick={() => setShowSummary(true)}
                        className="hidden md:flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white px-5 py-2.5 rounded-2xl text-xs font-black transition-all uppercase tracking-widest"
                    >
                        <Send size={14} /> Finish
                    </button>
                </div>
            </header>

            <div className="flex-1 flex overflow-hidden">
                {/* Sidebar: Question Palette */}
                <aside className="hidden lg:flex w-80 border-r border-white/5 bg-slate-900/40 p-6 flex-col overflow-y-auto custom-scrollbar">
                    <h3 className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                        <LayoutGrid size={12} /> Question Palette
                    </h3>

                    <div className="grid grid-cols-4 gap-3">
                        {quiz.questions.map((_, idx) => (
                            <button
                                key={idx}
                                onClick={() => handleNavigate(idx)}
                                className={`h-12 w-full rounded-xl text-sm font-black transition-all border
                                    ${currentIndex === idx ? 'ring-2 ring-brand ring-offset-2 ring-offset-slate-950 scale-110 z-10' : ''}
                                    ${getQuestionStatus(idx) === 'answered' ? 'bg-emerald-500 text-white border-emerald-400' :
                                        getQuestionStatus(idx) === 'marked' ? 'bg-indigo-500 text-white border-indigo-400' :
                                            getQuestionStatus(idx) === 'not-answered' ? 'bg-red-500 text-white border-red-400' :
                                                'bg-slate-800 text-slate-400 border-white/5 hover:bg-slate-700'}
                                `}
                            >
                                {idx + 1}
                            </button>
                        ))}
                    </div>

                    <div className="mt-auto pt-8 border-t border-white/5 space-y-3">
                        <StatusIndicator color="bg-emerald-500" label="Answered" />
                        <StatusIndicator color="bg-red-500" label="Not Answered" />
                        <StatusIndicator color="bg-indigo-500" label="Marked Review" />
                        <StatusIndicator color="bg-slate-800" label="Not Visited" />
                    </div>
                </aside>

                {/* Main Playground */}
                <main className="flex-1 overflow-y-auto p-4 md:p-12 bg-black/40 relative custom-scrollbar">
                    <div className="max-w-3xl mx-auto py-8">
                        <div className="bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-[40px] p-8 md:p-12 shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="flex items-center gap-4 mb-8">
                                <span className="flex items-center justify-center h-10 w-10 rounded-2xl bg-brand text-black font-black text-sm">
                                    Q{currentIndex + 1}
                                </span>
                                <div className="h-px flex-1 bg-white/5"></div>
                            </div>

                            <h2 className="text-2xl md:text-3xl font-black text-white mb-10 leading-tight">
                                {currentQuestion.questionText}
                            </h2>

                            <div className="space-y-4 mb-12">
                                {currentQuestion.options.map((opt, i) => (
                                    <button
                                        key={i}
                                        onClick={() => handleOptionSelect(currentQuestion._id, opt)}
                                        className={`w-full flex items-center gap-4 p-6 rounded-3xl border transition-all duration-300 text-left group
                                            ${answers[currentQuestion._id] === opt
                                                ? 'bg-brand text-black border-brand shadow-xl shadow-brand/20 translate-x-2'
                                                : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10 hover:border-white/10'}
                                        `}
                                    >
                                        <div className={`h-8 w-8 rounded-xl flex items-center justify-center font-black text-sm border
                                            ${answers[currentQuestion._id] === opt ? 'bg-black text-brand border-black' : 'bg-white/5 border-white/10 group-hover:bg-brand/10 group-hover:text-brand'}
                                        `}>
                                            {String.fromCharCode(65 + i)}
                                        </div>
                                        <span className="text-lg font-bold flex-1">{opt}</span>
                                        {answers[currentQuestion._id] === opt && <CheckCircle size={20} className="text-black" />}
                                    </button>
                                ))}
                            </div>

                            <div className="flex flex-wrap items-center gap-3 pt-8 border-t border-white/5">
                                <button
                                    onClick={() => handleNavigate(currentIndex - 1)}
                                    disabled={isFirst}
                                    className="flex-1 min-w-[140px] flex items-center justify-center gap-2 p-4 rounded-2xl border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 disabled:opacity-20 transition-all font-bold"
                                >
                                    <ChevronLeft size={20} /> Previous
                                </button>
                                <button
                                    onClick={() => toggleMarkForReview(currentIndex)}
                                    className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 p-4 rounded-2xl border transition-all font-bold ${markedForReview[currentIndex] ? 'bg-indigo-500/10 border-indigo-500/50 text-indigo-400' : 'border-white/10 text-slate-400 hover:bg-white/5'}`}
                                >
                                    <Flag size={20} /> {markedForReview[currentIndex] ? 'Marked' : 'Mark Review'}
                                </button>
                                <button
                                    onClick={isLast ? () => setShowSummary(true) : () => handleNavigate(currentIndex + 1)}
                                    className="flex-1 min-w-[140px] bg-brand text-black py-4 rounded-2xl flex items-center justify-center gap-2 font-black shadow-xl shadow-brand/10 uppercase tracking-widest text-xs transition-all hover:-translate-y-1 active:scale-95"
                                >
                                    {isLast ? "Review & Finish" : "Next Question"} <ChevronRight size={20} />
                                </button>
                            </div>
                        </div>
                    </div>
                </main>
            </div>

            {/* Summary Modal */}
            {showSummary && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-xl" onClick={() => setShowSummary(false)}></div>
                    <div className="relative bg-slate-900 border border-white/10 max-w-lg w-full p-10 text-center animate-in zoom-in-95 duration-300 rounded-[40px]">
                        <div className="w-20 h-20 rounded-[28px] bg-brand/10 border border-brand/20 flex items-center justify-center mx-auto mb-6 text-brand">
                            <AlertCircle size={40} />
                        </div>
                        <h2 className="text-3xl font-black text-white mb-2 italic tracking-tight">FINAL REVIEW</h2>
                        <p className="text-slate-400 font-medium mb-8">Are you sure you want to end the assessment? All answers will be finalized.</p>

                        <div className="grid grid-cols-2 gap-4 mb-10">
                            <div className="bg-white/5 border border-white/5 p-5 rounded-3xl">
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Answered</span>
                                <p className="text-2xl font-black text-emerald-400">{stats.answered}</p>
                            </div>
                            <div className="bg-white/5 border border-white/5 p-5 rounded-3xl">
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Unanswered</span>
                                <p className="text-2xl font-black text-red-500">{stats.notAnswered}</p>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <button
                                onClick={() => setShowSummary(false)}
                                className="flex-1 bg-white/5 hover:bg-white/10 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all"
                            >
                                Back to Test
                            </button>
                            <button
                                onClick={() => handleSubmit()}
                                className="flex-1 bg-brand text-black py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-brand/20 flex items-center justify-center gap-2 transition-all hover:-translate-y-1 active:scale-95"
                            >
                                Submit Now <CheckCircle2 size={18} />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function StatusIndicator({ color, label }) {
    return (
        <div className="flex items-center gap-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
            <div className={`w-3 h-3 rounded ${color}`}></div> {label}
        </div>
    );
}
