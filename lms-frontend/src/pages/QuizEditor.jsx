import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import { ArrowLeft, Plus, Save, Trash2, CheckCircle, XCircle } from "lucide-react";

export default function QuizEditor({ auth }) {
    const { courseId, quizId } = useParams();
    const navigate = useNavigate();
    const isEdit = !!quizId;

    const [loading, setLoading] = useState(isEdit);
    const [saving, setSaving] = useState(false);
    const [quizData, setQuizData] = useState({
        title: "",
        description: "",
        passingPercentage: 80,
        timeLimit: 15,
        questions: [],
    });

    useEffect(() => {
        if (isEdit) {
            fetchQuiz();
        }
    }, [quizId]);

    const fetchQuiz = async () => {
        try {
            const res = await axiosClient.get(`/api/quizzes/${quizId}`);
            setQuizData(res.data);
        } catch (err) {
            console.error("Failed to fetch quiz", err);
            alert("Error loading quiz.");
            navigate(`/courses/edit/${courseId}`);
        } finally {
            setLoading(false);
        }
    };

    const addQuestion = (type) => {
        setQuizData(prev => ({
            ...prev,
            questions: [
                ...prev.questions,
                {
                    questionText: "",
                    type,
                    options: type === "MCQ" ? ["", "", "", ""] : ["True", "False"],
                    correctAnswer: "",
                    points: 1
                }
            ]
        }));
    };

    const updateQuestion = (index, field, value) => {
        const updatedQuestions = [...quizData.questions];
        updatedQuestions[index][field] = value;
        setQuizData(prev => ({ ...prev, questions: updatedQuestions }));
    };

    const updateOption = (qIndex, oIndex, value) => {
        const updatedQuestions = [...quizData.questions];
        updatedQuestions[qIndex].options[oIndex] = value;
        setQuizData(prev => ({ ...prev, questions: updatedQuestions }));
    };

    const removeQuestion = (index) => {
        const updatedQuestions = [...quizData.questions];
        updatedQuestions.splice(index, 1);
        setQuizData(prev => ({ ...prev, questions: updatedQuestions }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!quizData.title || quizData.questions.length === 0) {
            alert("Please provide a title and at least one question.");
            return;
        }

        // Validate correct answers
        for (let i = 0; i < quizData.questions.length; i++) {
            if (!quizData.questions[i].correctAnswer) {
                alert(`Question ${i + 1} is missing a correct answer.`);
                return;
            }
        }

        try {
            setSaving(true);
            if (isEdit) {
                await axiosClient.put(`/api/quizzes/${quizId}`, quizData);
                alert("Quiz updated successfully!");
            } else {
                await axiosClient.post("/api/quizzes", {
                    ...quizData,
                    courseId
                });
                alert("Quiz created successfully!");
            }
            navigate(`/courses/edit/${courseId}`);
        } catch (err) {
            console.error("Failed to save quiz", err);
            alert("Failed to save quiz.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center py-40">
            <div className="h-12 w-12 border-4 border-brand border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Loading Quiz Data...</p>
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto pb-20 animate-in fade-in duration-500">
            <button
                onClick={() => navigate(`/courses/edit/${courseId}`)}
                className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors font-bold text-sm uppercase tracking-widest"
            >
                <ArrowLeft size={18} />
                Back to Course Architect
            </button>

            <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 p-10 rounded-[40px] shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-5 text-brand">
                    <CheckCircle size={120} />
                </div>

                <h1 className="text-4xl font-black text-white mb-2">{isEdit ? "Edit Assessment" : "Create Assessment"}</h1>
                <p className="text-slate-500 font-medium mb-10">Define the benchmark for course mastery and certification.</p>

                <div className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-2">
                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Assessment Designation</label>
                            <input
                                type="text"
                                value={quizData.title}
                                onChange={(e) => setQuizData({ ...quizData, title: e.target.value })}
                                className="w-full bg-slate-950 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:border-brand/50 transition-all font-bold text-xl"
                                placeholder="e.g., Final Certification Exam"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Brief Description</label>
                            <input
                                type="text"
                                value={quizData.description}
                                onChange={(e) => setQuizData({ ...quizData, description: e.target.value })}
                                className="w-full bg-slate-950 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:border-brand/50 transition-all font-medium"
                                placeholder="Instructions for the learner..."
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
                        <div className="space-y-2">
                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Passing Threshold (%)</label>
                            <div className="relative">
                                <input
                                    type="number"
                                    min="1"
                                    max="100"
                                    value={quizData.passingPercentage}
                                    onChange={(e) => setQuizData({ ...quizData, passingPercentage: parseInt(e.target.value) })}
                                    className="w-full bg-slate-950 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:border-brand/50 transition-all font-black text-lg"
                                />
                                <span className="absolute right-6 top-1/2 -translate-y-1/2 font-black text-slate-700">%</span>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Time Limit (Minutes)</label>
                            <div className="relative">
                                <input
                                    type="number"
                                    min="1"
                                    value={quizData.timeLimit}
                                    onChange={(e) => setQuizData({ ...quizData, timeLimit: parseInt(e.target.value) })}
                                    className="w-full bg-slate-950 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:border-brand/50 transition-all font-black text-lg"
                                />
                                <span className="absolute right-6 top-1/2 -translate-y-1/2 font-black text-slate-700">MIN</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-16 mb-8 flex items-center justify-between border-b border-white/5 pb-6">
                    <div>
                        <h2 className="text-2xl font-black text-white">Curriculum Questions</h2>
                        <p className="text-xs font-medium text-slate-500 mt-1">Populate your assessment with challenging questions.</p>
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={() => addQuestion("MCQ")}
                            className="px-6 py-3 bg-white/5 hover:bg-brand text-slate-300 hover:text-black rounded-2xl text-xs font-black transition-all flex items-center gap-2 border border-white/5 uppercase tracking-widest"
                        >
                            <Plus size={16} /> MCQ
                        </button>
                        <button
                            onClick={() => addQuestion("True/False")}
                            className="px-6 py-3 bg-white/5 hover:bg-brand text-slate-300 hover:text-black rounded-2xl text-xs font-black transition-all flex items-center gap-2 border border-white/5 uppercase tracking-widest"
                        >
                            <Plus size={16} /> True/False
                        </button>
                    </div>
                </div>

                <div className="space-y-10">
                    {quizData.questions.length === 0 ? (
                        <div className="py-20 text-center bg-black/20 rounded-[32px] border border-dashed border-white/5">
                            <p className="text-slate-700 font-black uppercase tracking-[0.3em] text-xs">Awaiting Question Input</p>
                        </div>
                    ) : (
                        quizData.questions.map((q, qIndex) => (
                            <div key={qIndex} className="bg-slate-950/40 border border-white/5 p-8 rounded-[32px] relative group hover:border-brand/20 transition-all">
                                <button
                                    onClick={() => removeQuestion(qIndex)}
                                    className="absolute top-6 right-6 p-3 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-xl transition-all opacity-0 group-hover:opacity-100"
                                >
                                    <Trash2 size={18} />
                                </button>

                                <div className="mb-8 flex items-center gap-4">
                                    <span className="h-10 w-10 flex items-center justify-center bg-brand text-black font-black text-xs rounded-xl">Q{qIndex + 1}</span>
                                    <div className="flex-1">
                                        <input
                                            type="text"
                                            value={q.questionText}
                                            onChange={(e) => updateQuestion(qIndex, "questionText", e.target.value)}
                                            className="w-full bg-transparent border-none text-xl font-bold text-white focus:ring-0 p-0 placeholder:text-slate-800"
                                            placeholder="Compose your question here..."
                                        />
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1 mb-2">Options & Verification</p>
                                    {q.type === "MCQ" ? (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {q.options.map((opt, oIndex) => (
                                                <div key={oIndex} className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${q.correctAnswer === opt && opt !== "" ? 'bg-brand/10 border-brand/40' : 'bg-black/20 border-white/5'}`}>
                                                    <input
                                                        type="radio"
                                                        name={`correct-${qIndex}`}
                                                        checked={q.correctAnswer === opt && opt !== ""}
                                                        onChange={() => updateQuestion(qIndex, "correctAnswer", opt)}
                                                        disabled={opt === ""}
                                                        className="w-5 h-5 text-brand bg-slate-900 border-white/10 focus:ring-brand"
                                                    />
                                                    <input
                                                        type="text"
                                                        value={opt}
                                                        onChange={(e) => updateOption(qIndex, oIndex, e.target.value)}
                                                        className="flex-1 bg-transparent border-none text-sm text-white focus:ring-0 p-0 font-bold"
                                                        placeholder={`Option ${oIndex + 1}`}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="flex gap-4">
                                            {["True", "False"].map(opt => (
                                                <button
                                                    key={opt}
                                                    onClick={() => updateQuestion(qIndex, "correctAnswer", opt)}
                                                    className={`flex-1 py-4 rounded-2xl border font-black uppercase text-xs tracking-widest transition-all ${q.correctAnswer === opt ? 'bg-brand text-black border-brand shadow-xl shadow-brand/20' : 'bg-black/20 border-white/5 text-slate-500'}`}
                                                >
                                                    {opt}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {quizData.questions.length > 0 && (
                    <div className="mt-16 pt-10 border-t border-white/5 flex justify-end">
                        <button
                            onClick={handleSubmit}
                            disabled={saving}
                            className="lms-btn-primary flex items-center gap-3 px-12 py-4 disabled:opacity-50 font-black text-sm uppercase tracking-widest shadow-2xl shadow-brand/20"
                        >
                            {saving ? "Deploying..." : <><Save size={20} /> Deploy Assessment</>}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
