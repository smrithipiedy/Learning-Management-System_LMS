import React, { useState, useEffect } from "react";
import axiosClient from "../api/axiosClient";
import {
    Bell,
    X,
    CheckCircle2,
    Info,
    AlertCircle,
    BookOpen,
    Award,
    Trash2,
    Check,
    Shield,
    Settings,
    BarChart,
    UserPlus,
    UserMinus,
    FileText,
    MessageSquare,
    GraduationCap,
    Trophy,
    BookMarked,
    AlertTriangle,
    Server,
    Clock
} from "lucide-react";

import { useNavigate } from "react-router-dom";

export default function NotificationCenter() {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isOpen, setIsOpen] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, []);

    const fetchNotifications = async () => {
        try {
            const res = await axiosClient.get("/api/notifications");
            setNotifications(res.data);
            setUnreadCount(res.data.filter(n => !n.isRead).length);
        } catch (err) {
            console.error("Failed to fetch notifications", err);
        }
    };

    const handleNotificationClick = async (n) => {
        if (!n.isRead) {
            try {
                await axiosClient.patch(`/api/notifications/${n._id}/read`);
                setNotifications(prev => prev.map(item => item._id === n._id ? { ...item, isRead: true } : item));
                setUnreadCount(prev => Math.max(0, prev - 1));
            } catch (err) {
                console.error("Failed to mark as read", err);
            }
        }

        if (n.link) {
            navigate(n.link);
            setIsOpen(false);
        }
    };

    const markAsRead = async (id) => {
        try {
            await axiosClient.patch(`/api/notifications/${id}/read`);
            setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (err) {
            console.error("Failed to mark as read", err);
        }
    };

    const markAllRead = async () => {
        try {
            await axiosClient.patch("/api/notifications/read-all");
            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
            setUnreadCount(0);
        } catch (err) {
            console.error("Failed to mark all as read", err);
        }
    };

    const deleteNotification = async (id, e) => {
        e.stopPropagation();
        try {
            await axiosClient.delete(`/api/notifications/${id}`);
            setNotifications(prev => prev.filter(n => n._id !== id));
            setUnreadCount(prev => {
                const notification = notifications.find(n => n._id === id);
                return notification && !notification.isRead ? Math.max(0, prev - 1) : prev;
            });
        } catch (err) {
            console.error("Failed to delete notification", err);
        }
    };

    const getIcon = (type, priority) => {
        const iconProps = { size: 18 };

        switch (type) {
            // Learner notifications
            case 'enrollment': return <BookOpen className="text-brand" {...iconProps} />;
            case 'assessment': return <Award className="text-emerald-400" {...iconProps} />;
            case 'lesson_progress': return <CheckCircle2 className="text-green-400" {...iconProps} />;
            case 'certificate': return <Trophy className="text-yellow-400" {...iconProps} />;
            case 'completion': return <GraduationCap className="text-purple-400" {...iconProps} />;
            case 'kb_update': return <BookMarked className="text-cyan-400" {...iconProps} />;

            // Trainer notifications
            case 'course_publish': return <FileText className="text-indigo-400" {...iconProps} />;
            case 'learner_progress': return <BarChart className="text-teal-400" {...iconProps} />;
            case 'feedback': return <MessageSquare className="text-pink-400" {...iconProps} />;

            // Admin notifications
            case 'user_activity': return <UserPlus className="text-sky-400" {...iconProps} />;
            case 'course_assignment': return <BookOpen className="text-violet-400" {...iconProps} />;
            case 'report': return <BarChart className="text-orange-400" {...iconProps} />;

            // Super Admin notifications
            case 'system_health': return <Server className="text-red-400" {...iconProps} />;
            case 'security': return <Shield className="text-red-500" {...iconProps} />;
            case 'config_change': return <Settings className="text-slate-400" {...iconProps} />;
            case 'analytics': return <BarChart className="text-blue-400" {...iconProps} />;

            // General
            case 'reminder': return <Clock className="text-amber-400" {...iconProps} />;

            default: return <Info className="text-blue-400" {...iconProps} />;
        }
    };

    const getPriorityClass = (priority) => {
        switch (priority) {
            case 'critical': return 'border-red-500/30 bg-red-500/10';
            case 'high': return 'border-orange-500/20 bg-orange-500/5';
            case 'low': return 'border-slate-500/10 bg-slate-500/5';
            default: return 'border-white/10 bg-white/5';
        }
    };

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2.5 bg-white/5 rounded-xl border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-all group"
            >
                <Bell size={20} className={unreadCount > 0 ? "animate-wiggle" : ""} />
                {unreadCount > 0 && (
                    <span className="absolute top-2 right-2 h-2.5 w-2.5 bg-brand rounded-full border-2 border-slate-950 animate-pulse shadow-[0_0_10px_rgba(var(--primary-color-rgb),0.5)]"></span>
                )}
            </button>

            {isOpen && (
                <>
                    <div
                        className="fixed inset-0 z-[110]"
                        onClick={() => setIsOpen(false)}
                    ></div>
                    <div className="absolute right-0 mt-4 w-80 md:w-96 bg-slate-900/90 backdrop-blur-2xl border border-white/10 rounded-[32px] shadow-2xl z-[120] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/5">
                            <div>
                                <h3 className="text-sm font-black text-white uppercase tracking-widest">Notifications</h3>
                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">
                                    {unreadCount} Unread Messages
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                {unreadCount > 0 && (
                                    <button
                                        onClick={markAllRead}
                                        className="p-2 text-slate-500 hover:text-brand transition-colors"
                                        title="Mark all as read"
                                    >
                                        <Check size={18} />
                                    </button>
                                )}
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="p-2 text-slate-500 hover:text-white"
                                >
                                    <X size={18} />
                                </button>
                            </div>
                        </div>

                        <div className="max-h-[70vh] overflow-y-auto lms-scrollbar">
                            {notifications.length === 0 ? (
                                <div className="py-20 flex flex-col items-center justify-center text-center px-8">
                                    <div className="h-16 w-16 bg-white/5 rounded-full flex items-center justify-center text-slate-700 mb-4">
                                        <Bell size={32} />
                                    </div>
                                    <p className="text-slate-500 font-bold text-sm">All caught up!</p>
                                    <p className="text-xs text-slate-600 mt-1">Check back later for updates</p>
                                </div>
                            ) : (
                                <div className="divide-y divide-white/5">
                                    {notifications.map((n) => (
                                        <div
                                            key={n._id}
                                            onClick={() => handleNotificationClick(n)}
                                            className={`p-5 flex gap-4 hover:bg-white/5 transition-all cursor-pointer relative group ${!n.isRead ? 'bg-brand/5' : ''} ${n.priority === 'critical' ? 'border-l-2 border-l-red-500' : n.priority === 'high' ? 'border-l-2 border-l-orange-500' : ''}`}
                                        >
                                            <div className={`h-10 w-10 flex-shrink-0 rounded-2xl flex items-center justify-center border ${!n.isRead ? 'bg-brand/10 border-brand/20' : getPriorityClass(n.priority)}`}>
                                                {getIcon(n.type, n.priority)}
                                            </div>
                                            <div className="flex-1 space-y-1">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <h4 className={`text-sm font-black ${!n.isRead ? 'text-white' : 'text-slate-400'}`}>
                                                            {n.title}
                                                        </h4>
                                                        {n.priority === 'critical' && (
                                                            <span className="text-[8px] font-black text-red-400 bg-red-500/20 px-1.5 py-0.5 rounded uppercase">Critical</span>
                                                        )}
                                                        {n.priority === 'high' && (
                                                            <span className="text-[8px] font-black text-orange-400 bg-orange-500/20 px-1.5 py-0.5 rounded uppercase">High</span>
                                                        )}
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-[9px] font-bold text-slate-600 uppercase">
                                                            {new Date(n.createdAt).toLocaleDateString()}
                                                        </span>
                                                        <button
                                                            onClick={(e) => deleteNotification(n._id, e)}
                                                            className="opacity-0 group-hover:opacity-100 p-1 text-slate-600 hover:text-red-400 transition-all"
                                                            title="Delete notification"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </div>
                                                </div>
                                                <p className={`text-xs leading-relaxed ${!n.isRead ? 'text-slate-300' : 'text-slate-500'}`}>
                                                    {n.message}
                                                </p>
                                                {n.category && n.category !== 'general' && (
                                                    <span className="inline-block text-[8px] font-bold text-slate-500 bg-white/5 px-2 py-0.5 rounded-full uppercase mt-1">
                                                        {n.category.replace('_', ' ')}
                                                    </span>
                                                )}
                                            </div>
                                            {!n.isRead && (
                                                <div className="absolute left-1 top-1/2 -translate-y-1/2 h-1.5 w-1.5 bg-brand rounded-full"></div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="p-4 bg-white/5 border-t border-white/5 text-center">
                            <button
                                className="text-[10px] font-black text-slate-500 hover:text-brand uppercase tracking-widest transition-colors"
                                onClick={() => setIsOpen(false)}
                            >
                                Close Notification Center
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
