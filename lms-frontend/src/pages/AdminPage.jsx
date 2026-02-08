import { useEffect, useMemo, useState } from "react";
import axiosClient from "../api/axiosClient";
import {
  Users,
  UserPlus,
  Search,
  Shield,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  UserCircle,
  Mail,
  Lock,
  Filter,
  MoreHorizontal,
  BookOpen
} from "lucide-react";

export default function AdminPage({ auth }) {
  const [users, setUsers] = useState([]);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "learner"
  });
  const [message, setMessage] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all"); // all | active | inactive
  const [search, setSearch] = useState("");

  // Delete confirm modal state
  const [confirmDelete, setConfirmDelete] = useState({
    open: false,
    userId: null,
    userName: ""
  });

  const role = auth?.user?.role;
  const isAdminOrSuper = role === "admin" || role === "super_admin";

  useEffect(() => {
    const fetchUsers = async () => {
      if (!auth?.token || !isAdminOrSuper) return;
      try {
        const res = await axiosClient.get("/api/users");
        setUsers(res.data);
      } catch {
        setUsers([]);
      }
    };
    fetchUsers();
  }, [auth, isAdminOrSuper]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      setCreating(true);
      const res = await axiosClient.post("/api/users", form);
      setUsers((prev) => [res.data, ...prev]);
      setForm({
        name: "",
        email: "",
        password: "",
        role: "learner"
      });
      setMessage("User created successfully.");
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to create user.");
    } finally {
      setCreating(false);
    }
  };

  const toggleActive = async (id, current) => {
    try {
      const res = await axiosClient.patch(`/api/users/${id}/status`, {
        isActive: !current
      });
      setUsers((prev) =>
        prev.map((u) =>
          u._id === id || u.id === id
            ? { ...u, isActive: res.data.isActive }
            : u
        )
      );
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update status.");
    }
  };

  // Open delete confirm modal
  const askDelete = (id, name) => {
    setConfirmDelete({ open: true, userId: id, userName: name || "" });
  };

  // Confirm delete
  const handleConfirmDelete = async () => {
    if (!confirmDelete.userId) return;
    try {
      await axiosClient.delete(`/api/users/${confirmDelete.userId}`);
      setUsers((prev) =>
        prev.filter(
          (u) =>
            u._id !== confirmDelete.userId && u.id !== confirmDelete.userId
        )
      );
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete user.");
    } finally {
      setConfirmDelete({ open: false, userId: null, userName: "" });
    }
  };

  // Close modal
  const closeConfirm = () => {
    setConfirmDelete({ open: false, userId: null, userName: "" });
  };

  const [globalStats, setGlobalStats] = useState({ courses: 0 });

  useEffect(() => {
    const fetchGlobalStats = async () => {
      try {
        const res = await axiosClient.get("/api/reports/summary");
        setGlobalStats({ courses: res.data.totalSystemCourses || res.data.totalCourses });
      } catch (err) {
        console.error("Failed to fetch global stats", err);
      }
    };
    if (isAdminOrSuper) fetchGlobalStats();
  }, [isAdminOrSuper]);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      // Role-based visibility enforcement
      if (role === "admin") {
        if (u.role === "admin" || u.role === "super_admin") {
          if (u._id !== auth?.user?.id) return false;
        }
      }

      const matchesRole = filterRole === "all" ? true : u.role === filterRole;

      const matchesStatus =
        statusFilter === "all"
          ? true
          : statusFilter === "active"
            ? u.isActive
            : !u.isActive;

      const term = search.toLowerCase().trim();
      const matchesSearch =
        !term ||
        u.name?.toLowerCase().includes(term) ||
        u.email?.toLowerCase().includes(term);

      return matchesRole && matchesStatus && matchesSearch;
    });
  }, [users, filterRole, statusFilter, search]);

  if (!auth?.token) {
    return <div className="text-center mt-10">Please login to view users.</div>;
  }
  if (!isAdminOrSuper) {
    return (
      <div className="text-center mt-10">
        You do not have permission to view this page.
      </div>
    );
  }

  const superAdminCount = (users || []).filter((u) => u.role === "super_admin").length;
  const adminCount = (users || []).filter((u) => u.role === "admin").length;
  const trainerCount = (users || []).filter((u) => u.role === "trainer").length;
  const learnerCount = (users || []).filter((u) => u.role === "learner").length;

  return (
    <div className="max-w-7xl mx-auto pb-20 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">

      {/* Premium Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-900/40 p-10 rounded-[40px] border border-white/5 backdrop-blur-xl relative overflow-hidden group">
        <div className="relative z-10 space-y-2">
          <span className="text-[10px] font-black text-brand uppercase tracking-[0.2em] flex items-center gap-2">
            <Shield size={12} />
            User Management Console
          </span>
          <h1 className="text-4xl font-black text-white tracking-tight">Organization Users</h1>
          <p className="text-slate-400 font-medium max-w-xl">
            Manage accounts, permissions, and access levels for your organization.
          </p>
        </div>
        <div className="absolute right-0 top-0 h-full w-1/2 bg-gradient-to-l from-brand/5 to-transparent pointer-events-none group-hover:from-brand/10 transition-colors duration-1000"></div>
      </div>

      <div className="flex flex-col lg:grid lg:grid-cols-12 gap-8 items-start">
        {/* Create user card - Fixed to 4 columns on large screens */}
        <div className="lg:col-span-4 w-full">
          <div className="bg-slate-900/40 p-8 rounded-[32px] border border-white/5 backdrop-blur-xl sticky top-24">
            <div className="flex items-center gap-3 mb-6">
              <div className="h-10 w-10 rounded-xl bg-brand/10 flex items-center justify-center text-brand">
                <UserPlus size={20} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Create User</h2>
                <p className="text-xs text-slate-500 font-medium">Add new member to organization</p>
              </div>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Full Name</label>
                <div className="relative group">
                  <UserCircle className="absolute left-4 top-3.5 text-slate-500 group-focus-within:text-brand transition-colors" size={18} />
                  <input
                    name="name"
                    placeholder="John Doe"
                    className="w-full bg-slate-800/50 border border-white/10 rounded-2xl py-3 pl-12 pr-4 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-brand/50 focus:bg-slate-800 transition-all font-medium"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Email Address</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-3.5 text-slate-500 group-focus-within:text-brand transition-colors" size={18} />
                  <input
                    name="email"
                    type="email"
                    placeholder="john@example.com"
                    className="w-full bg-slate-800/50 border border-white/10 rounded-2xl py-3 pl-12 pr-4 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-brand/50 focus:bg-slate-800 transition-all font-medium"
                    value={form.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Password</label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-3.5 text-slate-500 group-focus-within:text-brand transition-colors" size={18} />
                  <input
                    name="password"
                    type="password"
                    placeholder="••••••••"
                    className="w-full bg-slate-800/50 border border-white/10 rounded-2xl py-3 pl-12 pr-4 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-brand/50 focus:bg-slate-800 transition-all font-medium"
                    value={form.password}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Assign Role</label>
                <div className="relative">
                  <Shield className="absolute left-4 top-3.5 text-slate-500 pointer-events-none" size={18} />
                  <select
                    name="role"
                    className="w-full bg-slate-800/50 border border-white/10 rounded-2xl py-3 pl-12 pr-4 text-sm text-white focus:outline-none focus:border-brand/50 focus:bg-slate-800 transition-all font-medium appearance-none cursor-pointer"
                    value={form.role}
                    onChange={handleChange}
                  >
                    <option value="learner">Learner</option>
                    <option value="trainer">Trainer</option>
                    {role === "super_admin" && <option value="admin">Admin</option>}
                    {role === "super_admin" && (
                      <option value="super_admin">Super Admin</option>
                    )}
                  </select>
                </div>
              </div>

              {message && (
                <div className={`text-xs font-bold px-4 py-3 rounded-xl flex items-center gap-2 ${message.includes('success') ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                  {message.includes('success') ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
                  {message}
                </div>
              )}

              <button type="submit" disabled={creating} className="lms-btn-primary w-full !py-3 !rounded-2xl shadow-xl shadow-brand/20 mt-4">
                {creating ? "Creating Account..." : "Create Account"}
              </button>
            </form>

            <div className="mt-6 p-4 rounded-2xl bg-slate-950/30 border border-white/5 text-[10px] text-slate-400 leading-relaxed">
              <span className="text-brand font-black mr-1 uppercase">Note:</span>
              Super Admin can create any role. Admin can create only Trainer and Learner accounts. Secure credentials are required.
            </div>
          </div>
        </div>

        {/* Users Overview Section - Fixed to 8 columns on large screens */}
        <div className="lg:col-span-8 w-full space-y-6">
          <div className="bg-slate-900/40 p-8 rounded-[32px] border border-white/5 backdrop-blur-xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
              <div>
                <h2 className="text-2xl font-black text-white flex items-center gap-3">
                  <Users size={24} className="text-brand" />
                  Users Overview
                </h2>
                <p className="text-sm text-slate-400 font-medium mt-1">Manage and monitor all accounts in your organization.</p>
              </div>

              <div className="flex flex-wrap gap-2">
                {["all", "super_admin", "admin", "trainer", "learner"].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setFilterRole(r)}
                    className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all duration-300 border ${filterRole === r
                      ? "bg-brand text-black border-brand shadow-lg shadow-brand/20"
                      : "bg-white/5 text-slate-400 border-white/5 hover:border-white/10 hover:text-white"
                      }`}
                  >
                    {r === "all" ? "All Roles" : r.replace("_", " ")}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
              <QuickStat label="Total Users" value={users.length} variant="brand" icon={Users} />
              <QuickStat label="Admins" value={adminCount + superAdminCount} variant="blue" icon={Shield} />
              <QuickStat label="Trainers" value={trainerCount} variant="emerald" icon={UserPlus} />
              <QuickStat label="Learners" value={learnerCount} variant="purple" icon={UserCircle} />
              <QuickStat label="Total Courses" value={globalStats.courses} variant="brand" icon={BookOpen} />
            </div>

            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between mb-6 bg-slate-950/30 p-2 rounded-2xl border border-white/5">
              <div className="flex items-center gap-1">
                {["all", "active", "inactive"].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatusFilter(s)}
                    className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all duration-300 ${statusFilter === s
                      ? "bg-brand/10 text-brand border border-brand/20 shadow-lg shadow-brand/5"
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                      }`}
                  >
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3.5 top-3 text-slate-500" size={16} />
                <input
                  type="text"
                  placeholder="Search name or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl pl-10 h-10 text-xs font-medium text-white placeholder-slate-500 focus:outline-none focus:border-brand/40 focus:ring-1 focus:ring-brand/40 transition-all"
                />
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-white/5 bg-slate-900/40 lms-scrollbar">
              <table className="w-full text-left min-w-[700px]">
                <thead className="bg-slate-950/50 text-[10px] uppercase font-black tracking-widest text-slate-500">
                  <tr>
                    <th className="px-4 py-4">User Details</th>
                    <th className="px-4 py-4">Role</th>
                    <th className="px-4 py-4">Status</th>
                    <th className="px-4 py-4 border-l border-white/5 text-center">Last Login</th>
                    <th className="px-4 py-4 text-center">Access Control</th>
                    <th className="px-4 py-4 text-right pr-6">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredUsers.map((u) => {
                    const id = u._id || u.id;
                    const canDelete = auth.user?.role === "super_admin" && u.role !== "super_admin";
                    const canToggle = auth.user?.role === "super_admin" || (auth.user?.role === "admin" && u.role !== "admin" && u.role !== "super_admin");

                    return (
                      <tr key={id} className="hover:bg-white/[0.02] transition-colors group">
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center text-sm font-bold text-slate-400 group-hover:text-brand group-hover:border-brand/30 transition-all">
                              {u.name?.charAt(0) || "U"}
                            </div>
                            <div className="flex flex-col">
                              <span className="text-sm font-bold text-white group-hover:text-brand transition-colors line-clamp-1">{u.name}</span>
                              <span className="text-[11px] text-slate-500 font-medium line-clamp-1">{u.email}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <RoleBadge role={u.role} />
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <div className={`h-2 w-2 rounded-full ${u.isActive ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]'}`}></div>
                            <span className={`text-[10px] font-bold uppercase tracking-wider ${u.isActive ? 'text-emerald-400' : 'text-red-400'}`}>
                              {u.isActive ? "Active" : "Inactive"}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-xs font-semibold text-slate-400 text-center border-l border-white/5">
                          {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleDateString() : "Never"}
                        </td>
                        <td className="px-4 py-4 text-center">
                          {canToggle && (
                            <button
                              onClick={() => toggleActive(id, u.isActive)}
                              className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all border ${u.isActive
                                ? "bg-slate-900/60 text-slate-400 border-white/10 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20"
                                : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20 hover:border-emerald-500/40"
                                }`}
                            >
                              {u.isActive ? "Deactivate" : "Activate"}
                            </button>
                          )}
                        </td>
                        <td className="px-4 py-4 text-right pr-6">
                          {canDelete && (
                            <button
                              onClick={() => askDelete(id, u.name)}
                              className="h-8 w-8 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white flex items-center justify-center transition-all ml-auto hover:shadow-lg hover:shadow-red-500/20"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {filteredUsers.length === 0 && (
                <div className="py-20 text-center flex flex-col items-center">
                  <div className="h-16 w-16 bg-white/5 rounded-full flex items-center justify-center text-3xl mb-4 text-slate-600">
                    <Filter size={32} />
                  </div>
                  <h3 className="text-lg font-bold text-white">No users found</h3>
                  <p className="text-sm text-slate-500 mt-1 max-w-xs mx-auto">Try adjusting your filters or search query to find who you're looking for.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {confirmDelete.open && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center px-4 animate-in fade-in duration-200">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md" onClick={closeConfirm} />
          <div className="relative bg-slate-900 border border-white/10 rounded-[32px] max-w-sm w-full p-8 shadow-2xl shadow-black/50 animate-in zoom-in-95 duration-200">
            <div className="h-16 w-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500 mb-6 mx-auto">
              <AlertTriangle size={32} />
            </div>
            <div className="text-center mb-8">
              <h3 className="text-xl font-black text-white mb-2">Delete User?</h3>
              <p className="text-sm text-slate-400 font-medium leading-relaxed">
                Are you sure you want to delete <span className="text-white font-bold">{confirmDelete.userName}</span>? This action is permanent and cannot be reversed.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={closeConfirm}
                className="py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider text-slate-400 hover:text-white hover:bg-white/5 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-500/20 transition-all"
              >
                Delete User
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function RoleBadge({ role }) {
  const styles = {
    super_admin: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    admin: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    trainer: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    learner: "bg-slate-500/10 text-slate-400 border-slate-500/20"
  };
  return (
    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border ${styles[role] || styles.learner}`}>
      {role?.replace("_", " ") || "User"}
    </span>
  );
}

function QuickStat({ label, value, variant, icon: Icon }) {
  const colors = {
    brand: "text-brand",
    blue: "text-blue-400",
    emerald: "text-emerald-400",
    purple: "text-purple-400"
  };

  const bgColors = {
    brand: "bg-brand/10",
    blue: "bg-blue-400/10",
    emerald: "bg-emerald-400/10",
    purple: "bg-purple-400/10"
  };

  return (
    <div className="p-4 rounded-2xl bg-slate-950/30 border border-white/5 group hover:border-white/10 transition-all">
      <div className="flex items-center justify-between mb-3">
        <div className={`h-8 w-8 rounded-lg ${bgColors[variant]} flex items-center justify-center ${colors[variant]}`}>
          <Icon size={16} />
        </div>
      </div>
      <div className={`text-2xl font-black text-white`}>{value}</div>
      <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1">{label}</div>
    </div>
  );
}
