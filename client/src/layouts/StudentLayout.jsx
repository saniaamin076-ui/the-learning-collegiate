import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Users,
  FileText,
  Calendar,
  Megaphone,
  UserCircle,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';

const studentNav = [
  { label: 'Dashboard', to: '/student', icon: LayoutDashboard, end: true },
  { label: 'My Courses', to: '/student/courses', icon: BookOpen },
  { label: 'My Classes', to: '/student/classes', icon: Users },
  { label: 'Learning Resources', to: '/student/resources', icon: FileText },
  { label: 'Schedule', to: '/student/schedule', icon: Calendar },
  { label: 'Announcements', to: '/student/announcements', icon: Megaphone },
  { label: 'My Profile', to: '/student/profile', icon: UserCircle },
];

export default function StudentLayout() {
  const { user, studentProfile, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-[#F7F9FC]">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform bg-[#142B4A] text-white transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <Link to="/student">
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
              Student Portal
            </p>
            <p className="mt-1 font-semibold text-sm truncate">{user?.fullName}</p>
            {studentProfile?.studentCode && (
              <p className="text-xs text-blue-200 font-mono mt-0.5">
                ID: {studentProfile.studentCode}
              </p>
            )}
          </div>

          <nav className="flex-1 space-y-1 px-3 py-4">
            {studentNav.map((item) => {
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

      {/* Main */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex items-center justify-between border-b border-[#E4EAF1] bg-white px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-[#E4EAF1] p-2 text-[#142B4A] lg:hidden"
              aria-label="Open student menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-semibold text-[#142B4A]">
              Enrolled Student Learning Space
            </span>
          </div>
          <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#21845A]">
            Active Student
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
