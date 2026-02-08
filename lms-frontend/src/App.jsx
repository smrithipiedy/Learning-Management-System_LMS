import { BrowserRouter, Routes, Route, Link, useNavigate, NavLink as RouterNavLink } from "react-router-dom";
import { useEffect, useState } from "react";
import LoginPage from "./pages/LoginPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import AdminPage from "./pages/AdminPage";
import OrganizationSettings from "./pages/OrganizationSettings";
import ReportsPage from "./module9-reports/pages/ReportsPage";
import LandingPage from "./pages/LandingPage";
import Dashboard from "./pages/Dashboard";
import CourseListPage from "./pages/CourseListPage";
import CourseEditor from "./pages/CourseEditor";
import LessonViewer from "./pages/LessonViewer";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import KnowledgeBase from "./pages/KnowledgeBase/KnowledgeBase";
import ArticleEditor from "./pages/KnowledgeBase/ArticleEditor";
import ArticleViewer from "./pages/KnowledgeBase/ArticleViewer";
import LibraryItemEditor from "./pages/KnowledgeBase/LibraryItemEditor";
import QuizEditor from "./pages/QuizEditor";
import QuizPlayer from "./pages/QuizPlayer";
import CoursePreviewPage from "./pages/CoursePreviewPage";
import CertificatePage from "./pages/CertificatePage";
import Certifications from "./pages/Certifications";
import CourseMonitor from "./pages/CourseMonitor";
import AuditLogs from "./pages/AuditLogs";
import axiosClient from "./api/axiosClient";
import NotificationCenter from "./components/NotificationCenter";
import { Menu, X, LogOut, Layout, Book, Settings, Users, BarChart, BookOpen } from "lucide-react";

function AppShell() {
  const [auth, setAuth] = useState(() => {
    const stored = localStorage.getItem("auth");
    return stored ? JSON.parse(stored) : { token: null, user: null };
  });
  const [org, setOrg] = useState(null);
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isLoggedIn = !!auth.token;
  const role = auth.user?.role;

  useEffect(() => {
    const fetchMe = async () => {
      if (!auth.token) return;
      try {
        const res = await axiosClient.get("/api/auth/me");
        setAuth((prev) => ({ ...prev, user: res.data }));
      } catch {
        localStorage.removeItem("auth");
        setAuth({ token: null, user: null });
      }
    };
    fetchMe();
  }, [auth.token]);

  const fetchOrg = async () => {
    try {
      const res = await axiosClient.get("/api/organization/current");
      setOrg(res.data);
      if (res.data?.primaryColor) {
        document.documentElement.style.setProperty(
          "--primary-color",
          res.data.primaryColor
        );

        // Helper to convert hex to rgb for tailwind opacity support
        const hex = res.data.primaryColor.replace('#', '');
        const r = parseInt(hex.substring(0, 2), 16);
        const g = parseInt(hex.substring(2, 4), 16);
        const b = parseInt(hex.substring(4, 6), 16);
        document.documentElement.style.setProperty("--primary-color-rgb", `${r}, ${g}, ${b}`);

        // Set glow to a transparent version of primary color (22% opacity)
        document.documentElement.style.setProperty(
          "--primary-glow",
          `rgba(${r}, ${g}, ${b}, 0.22)`
        );
      }
    } catch (err) {
      console.error("Failed to fetch organization settings", err);
      setOrg(null);
    }
  };

  useEffect(() => {
    fetchOrg();
  }, []);

  const handleLoginSuccess = (data) => {
    const authData = { token: data.token, user: data.user };
    setAuth(authData);
    localStorage.setItem("auth", JSON.stringify(authData));
    navigate("/dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("auth");
    setAuth({ token: null, user: null });
    navigate("/login");
  };

  return (
    <div className="min-h-screen text-gray-100">
      {/* Background container for the whole app */}
      <div className="lms-bg-animated"></div>
      <div className="lms-bg-image"></div>
      <div className="lms-bg-overlay"></div>

      {/* Top nav - Premium Fixed Glassmorphism */}
      <header className="fixed top-0 left-0 right-0 z-[100] w-full bg-slate-950/90 backdrop-blur-2xl transition-all duration-300 border-b border-white/5 shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-4 group transition-all duration-300">
            <div className="relative">
              {org?.logoUrl ? (
                <div className="h-12 w-12 rounded-2xl overflow-hidden border border-brand/30 group-hover:border-brand/60 transition-colors bg-black/40 p-0.5">
                  <img
                    src={org.logoUrl}
                    alt="Org logo"
                    className="h-full w-full rounded-[14px] object-cover"
                  />
                </div>
              ) : (
                <div className="h-12 w-12 rounded-2xl bg-brand/10 border border-brand/30 flex items-center justify-center text-brand font-bold text-xl">
                  A
                </div>
              )}
              <div className="absolute -inset-1 bg-brand/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity -z-10"></div>
            </div>

            <div className="flex flex-col">
              <span className="text-xl font-bold tracking-tight text-white group-hover:lms-text-brand transition-colors">
                {org?.name || "Aurora LMS"}
              </span>
              <span className="text-[10px] uppercase font-semibold tracking-widest text-slate-400 group-hover:text-slate-300 transition-colors">
                {org?.learningPolicy ? "Organization Dashboard" : "Learning Management"}
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-1">
            {!isLoggedIn ? (
              <div className="flex items-center gap-4">
                <Link to="/login" className="lms-btn-primary px-8 py-2.5">
                  Sign In
                </Link>
              </div>
            ) : (
              <>
                <div className={`hidden lg:flex items-center mr-4 bg-slate-900/40 p-1.5 rounded-full border border-white/5 shadow-inner ${role === "super_admin" || role === "admin" ? "gap-4 px-3" : "gap-1.5"
                  }`}>
                  <CustomNavLink to="/dashboard" label="Dashboard" />

                  {(role === "admin" || role === "super_admin") && (
                    <CustomNavLink to="/admin" label="Users" />
                  )}

                  {(role === "admin" || role === "super_admin") && (
                    <CustomNavLink to="/organization" label="Settings" />
                  )}

                  {(role === "admin" || role === "super_admin") && (
                    <CustomNavLink to="/audit" label="Audit" />
                  )}

                  <CustomNavLink to="/courses" label="Courses" />

                  {role !== "learner" && (
                    <CustomNavLink to="/reports" label="Reports" />
                  )}

                  <CustomNavLink to="/kb" label="Knowledge Base" />

                  {role === "learner" && (
                    <CustomNavLink to="/certifications" label="Certifications" />
                  )}
                </div>

                <div className="lg:hidden flex items-center mr-2">
                  <button
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="p-2.5 bg-white/5 rounded-xl border border-white/10 text-slate-400 hover:text-white transition-all shadow-xl"
                  >
                    {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
                  </button>
                </div>

                <div className="flex items-center gap-4 pl-4 border-l border-white/10">
                  <div className="hidden sm:flex flex-col items-end">
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      {auth.user?.name}
                    </span>
                    <span className="text-[10px] text-brand font-semibold">
                      {auth.user?.role?.replace("_", " ")}
                    </span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="lms-btn-secondary !px-4 !py-2 !rounded-full text-xs"
                    title="Logout"
                  >
                    Logout
                  </button>
                  <NotificationCenter />
                </div>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {isLoggedIn && mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-2xl animate-in fade-in slide-in-from-top-4 duration-300 overflow-y-auto">
          <div className="p-6 h-full flex flex-col min-h-screen">
            <div className="flex items-center justify-between mb-12">
              <span className="text-xl font-black text-white uppercase tracking-widest">Menu</span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 bg-white/5 rounded-xl border border-white/10 text-slate-400"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex flex-col gap-4">
              <MobileNavLink to="/dashboard" label="Dashboard" icon={<Layout size={20} />} onClick={() => setMobileMenuOpen(false)} />
              <MobileNavLink to="/courses" label="Courses" icon={<Book size={20} />} onClick={() => setMobileMenuOpen(false)} />

              {(role === "admin" || role === "super_admin") && (
                <MobileNavLink to="/admin" label="Users" icon={<Users size={20} />} onClick={() => setMobileMenuOpen(false)} />
              )}

              {(role === "admin" || role === "super_admin") && (
                <MobileNavLink to="/organization" label="Settings" icon={<Settings size={20} />} onClick={() => setMobileMenuOpen(false)} />
              )}

              {role !== "learner" && (
                <MobileNavLink to="/reports" label="Reports" icon={<BarChart size={20} />} onClick={() => setMobileMenuOpen(false)} />
              )}

              <MobileNavLink to="/kb" label="Knowledge Base" icon={<BookOpen size={20} />} onClick={() => setMobileMenuOpen(false)} />
            </div>

            <div className="mt-auto pt-8 pb-10">
              <button
                onClick={() => { handleLogout(); setMobileMenuOpen(false); }}
                className="w-full flex items-center justify-center gap-3 py-4 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-2xl border border-red-500/20 font-black transition-all"
              >
                <LogOut size={20} /> Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main content - margin top for fixed header */}
      <main className="flex-1 w-full overflow-x-hidden pt-20">
        <Routes>
          <Route path="/" element={<LandingPage org={org} />} />
          <Route
            path="/dashboard"
            element={
              <div className="p-4 md:p-8">
                <Dashboard auth={auth} org={org} />
              </div>
            }
          />
          <Route
            path="/login"
            element={
              <div className="p-4 md:p-8">
                <LoginPage onLoginSuccess={handleLoginSuccess} />
              </div>
            }
          />
          <Route
            path="/forgot-password"
            element={
              <div className="p-4 md:p-8">
                <ForgotPasswordPage />
              </div>
            }
          />
          <Route
            path="/reset-password/:token"
            element={
              <div className="p-4 md:p-8">
                <ResetPasswordPage />
              </div>
            }
          />
          <Route
            path="/admin"
            element={
              <div className="p-4 md:p-8">
                <AdminPage auth={auth} />
              </div>
            }
          />
          <Route
            path="/organization"
            element={
              <div className="p-4 md:p-8">
                <OrganizationSettings auth={auth} onUpdate={fetchOrg} />
              </div>
            }
          />
          <Route
            path="/reports"
            element={
              <div className="p-4 md:p-8">
                <ReportsPage auth={auth} org={org} />
              </div>
            }
          />
          <Route
            path="/courses"
            element={
              <div className="p-4 md:p-8">
                <CourseListPage auth={auth} />
              </div>
            }
          />
          <Route
            path="/courses/create"
            element={
              <div className="p-4 md:p-8">
                {(role === 'trainer' || role === 'super_admin') ? (
                  <CourseEditor auth={auth} />
                ) : (
                  <div className="text-center py-20">
                    <h2 className="text-2xl font-bold text-red-400">Restricted Access</h2>
                    <p className="text-slate-400">Course management is reserved for Trainers and System Administrators.</p>
                  </div>
                )}
              </div>
            }
          />
          <Route
            path="/courses/edit/:id"
            element={
              <div className="p-4 md:p-8">
                {(role === 'trainer' || role === 'super_admin') ? (
                  <CourseEditor auth={auth} />
                ) : (
                  <div className="text-center py-20">
                    <h2 className="text-2xl font-bold text-red-400">Restricted Access</h2>
                    <p className="text-slate-400">Course editing is reserved for Trainers and System Administrators.</p>
                  </div>
                )}
              </div>
            }
          />
          <Route
            path="/courses/:id/preview"
            element={
              <div className="p-0">
                <CoursePreviewPage auth={auth} />
              </div>
            }
          />
          <Route
            path="/courses/:id"
            element={
              <div className="p-4 md:p-8 h-full">
                <LessonViewer auth={auth} />
              </div>
            }
          />

          {/* Knowledge Base Routes */}
          <Route
            path="/kb"
            element={
              <div className="p-4 md:p-8">
                <KnowledgeBase auth={auth} />
              </div>
            }
          />
          <Route
            path="/kb/create"
            element={
              <div className="p-4 md:p-8">
                {(role === 'trainer' || role === 'super_admin' || role === 'admin') ? (
                  <ArticleEditor auth={auth} />
                ) : (
                  <div className="p-20 text-center text-red-400 font-bold">Unauthorized</div>
                )}
              </div>
            }
          />
          <Route
            path="/kb/edit/:id"
            element={
              <div className="p-4 md:p-8">
                {(role === 'trainer' || role === 'super_admin' || role === 'admin') ? (
                  <ArticleEditor auth={auth} />
                ) : (
                  <div className="p-20 text-center text-red-400 font-bold">Unauthorized</div>
                )}
              </div>
            }
          />
          <Route
            path="/kb/:id"
            element={
              <div className="p-4 md:p-8">
                <ArticleViewer auth={auth} />
              </div>
            }
          />

          {/* Quiz Routes */}
          <Route
            path="/courses/:courseId/quiz/create"
            element={
              <div className="p-4 md:p-8">
                {(role === 'trainer' || role === 'super_admin' || role === 'admin') ? (
                  <QuizEditor auth={auth} />
                ) : (
                  <div className="p-20 text-center text-red-400 font-bold">Unauthorized</div>
                )}
              </div>
            }
          />
          <Route
            path="/courses/:courseId/quiz/edit/:quizId"
            element={
              <div className="p-4 md:p-8">
                {(role === 'trainer' || role === 'super_admin' || role === 'admin') ? (
                  <QuizEditor auth={auth} />
                ) : (
                  <div className="p-20 text-center text-red-400 font-bold">Unauthorized</div>
                )}
              </div>
            }
          />
          <Route
            path="/quiz/:quizId"
            element={
              <div className="p-4 md:p-8">
                <QuizPlayer auth={auth} />
              </div>
            }
          />

          {/* Certificate Routes */}
          <Route
            path="/courses/:courseId/certificate"
            element={
              <div className="p-0">
                <CertificatePage auth={auth} org={org} />
              </div>
            }
          />
          <Route
            path="/certifications"
            element={
              <div className="p-4 md:p-8">
                {role === 'learner' ? (
                  <Certifications auth={auth} />
                ) : (
                  <div className="p-20 text-center text-red-400 font-bold">Only learners can view their certifications.</div>
                )}
              </div>
            }
          />

          <Route
            path="/kb/library/add"
            element={
              <div className="p-4 md:p-8">
                {(role === 'trainer' || role === 'super_admin' || role === 'admin') ? (
                  <LibraryItemEditor auth={auth} />
                ) : (
                  <div className="p-20 text-center text-red-400 font-bold">Unauthorized</div>
                )}
              </div>
            }
          />
          <Route
            path="/kb/library/edit/:id"
            element={
              <div className="p-4 md:p-8">
                {(role === 'trainer' || role === 'super_admin' || role === 'admin') ? (
                  <LibraryItemEditor auth={auth} />
                ) : (
                  <div className="p-20 text-center text-red-400 font-bold">Unauthorized</div>
                )}
              </div>
            }
          />

          <Route
            path="/audit"
            element={
              <div className="p-4 md:p-8">
                {(role === 'admin' || role === 'super_admin') ? (
                  <AuditLogs />
                ) : (
                  <div className="p-20 text-center text-red-400 font-bold">Unauthorized</div>
                )}
              </div>
            }
          />

          <Route
            path="/courses/:id/monitor"
            element={
              <div className="p-4 md:p-8">
                {(role === 'trainer' || role === 'super_admin' || role === 'admin') ? (
                  <CourseMonitor auth={auth} />
                ) : (
                  <div className="p-20 text-center text-red-400 font-bold">Unauthorized</div>
                )}
              </div>
            }
          />

          <Route
            path="*"
            element={
              isLoggedIn ? (
                <div className="p-4 md:p-8">
                  <Dashboard auth={auth} />
                </div>
              ) : (
                <LandingPage org={org} />
              )
            }
          />
        </Routes>
      </main>
    </div>
  );
}


// Helper Component for Nav Links
function CustomNavLink({ to, label }) {
  return (
    <RouterNavLink
      to={to}
      className={({ isActive }) =>
        `px-6 py-2 rounded-full text-sm font-bold transition-all duration-300 ${isActive
          ? "bg-brand text-black shadow-lg shadow-brand/40 scale-105"
          : "text-slate-400 hover:text-white hover:bg-white/5"
        }`
      }
    >
      {label}
    </RouterNavLink>
  );
}

function MobileNavLink({ to, label, icon, onClick }) {
  return (
    <RouterNavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        `flex items-center gap-4 p-5 rounded-2xl border transition-all duration-300 ${isActive
          ? "bg-brand/10 border-brand/40 text-brand shadow-2xl shadow-brand/10"
          : "bg-white/5 border-white/5 text-slate-400"
        }`
      }
    >
      <span className="opacity-70">{icon}</span>
      <span className="text-lg font-black uppercase tracking-widest">{label}</span>
    </RouterNavLink>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
