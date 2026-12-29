import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  GraduationCap,
  BookOpen,
  Users,
  FolderOpen,
  Megaphone,
  FileEdit,
  Settings,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';

const adminNav = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Enquiries & Admissions', to: '/admin/admissions', icon: ClipboardList },
  { label: 'Students', to: '/admin/students', icon: GraduationCap },
  { label: 'Courses', to: '/admin/courses', icon: BookOpen },
  { label: 'Classes', to: '/admin/classes', icon: Users },
  { label: 'Learning Resources', to: '/admin/resources', icon: FolderOpen },
  { label: 'Announcements & Events', to: '/admin/announcements', icon: Megaphone },
  { label: 'Website Content', to: '/admin/content', icon: FileEdit },
  { label: 'Settings & AI', to: '/admin/settings', icon: Settings },
  { label: 'Audit Log', to: '/admin/audit-logs', icon: ShieldCheck },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-[#F7F9FC]">
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform bg-[#0E1F36] text-white transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <Link to="/admin">
              <BrandLogo darkText={false} size="sm" />
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-1 text-blue-200 lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="border-b border-white/10 px-5 py-4">
            <p className="text-xs uppercase tracking-wider text-[#E7B64A] font-semibold">
              {user?.role === 'super_admin' ? 'Super Admin Panel' : 'Admin Panel'}
            </p>
            <p className="mt-1 font-semibold text-sm truncate">{user?.fullName}</p>
            <p className="text-xs text-blue-200 truncate">{user?.email}</p>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
            {adminNav.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? 'bg-[#2463A6] text-white shadow-sm'
                        : 'text-blue-100 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="border-t border-white/10 p-3 space-y-1">
            <Link
              to="/"
              className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm text-blue-200 hover:bg-white/10 hover:text-white"
            >
              <ExternalLink className="h-4 w-4" />
              <span>Public Website</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-200 hover:bg-rose-500/20"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex items-center justify-between border-b border-[#E4EAF1] bg-white px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-[#E4EAF1] p-2 text-[#142B4A] lg:hidden"
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-semibold text-[#142B4A]">
              Institute Management Console
            </span>
          </div>
          <span className="rounded-full bg-[#142B4A]/10 px-3 py-1 text-xs font-semibold text-[#142B4A]">
            {user?.role === 'super_admin' ? 'Super Admin' : 'Administrator'}
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
