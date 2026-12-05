import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  BookOpen,
  Award,
  User,
  PlusCircle,
  Users,
  CheckSquare,
  FolderTree,
  BarChart3,
  ChevronRight,
  Menu,
} from 'lucide-react';
import Badge from '../components/common/Badge';

const DashboardLayout = () => {
  const { user, isStudent, isInstructor, isAdmin } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const getLinks = () => {
    if (isAdmin) {
      return [
        { label: 'Platform Overview', path: '/admin', icon: LayoutDashboard },
        { label: 'Course Approvals', path: '/admin?tab=courses', icon: CheckSquare },
        { label: 'User Directory', path: '/admin?tab=users', icon: Users },
        { label: 'Category Manager', path: '/admin?tab=categories', icon: FolderTree },
        { label: 'Account Profile', path: '/profile', icon: User },
      ];
    }

    if (isInstructor) {
      return [
        { label: 'Instructor Studio', path: '/instructor', icon: LayoutDashboard },
        { label: 'My Courses', path: '/instructor?tab=courses', icon: BookOpen },
        { label: 'Create New Course', path: '/instructor?tab=create', icon: PlusCircle },
        { label: 'Enrolled Students', path: '/instructor?tab=students', icon: Users },
        { label: 'Account Profile', path: '/profile', icon: User },
      ];
    }

    // Student default
    return [
      { label: 'Learning Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { label: 'My Courses', path: '/dashboard?tab=courses', icon: BookOpen },
      { label: 'Certificates', path: '/dashboard?tab=certificates', icon: Award },
      { label: 'Explore Catalog', path: '/courses', icon: BookOpen },
      { label: 'Account Profile', path: '/profile', icon: User },
    ];
  };

  const links = getLinks();

  const isLinkActive = (path) => {
    if (path.includes('?tab=')) {
      const tabParam = path.split('?tab=')[1];
      const searchParams = new URLSearchParams(location.search);
      return location.pathname === path.split('?')[0] && searchParams.get('tab') === tabParam;
    }
    return location.pathname === path && !location.search;
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1 flex flex-col md:flex-row gap-8">
        {/* Mobile toggle button */}
        <div className="md:hidden flex items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold capitalize">{user?.role} Portal</span>
          </div>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>

        {/* Sidebar */}
        <aside
          className={`w-full md:w-64 shrink-0 space-y-6 ${
            sidebarOpen ? 'block' : 'hidden md:block'
          }`}
        >
          {/* User mini profile card */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm text-center">
            <img
              src={
                user?.avatar ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                  user?.name || 'User'
                )}&background=6366f1&color=fff`
              }
              alt={user?.name}
              className="w-16 h-16 rounded-full mx-auto object-cover ring-4 ring-indigo-500/20 mb-3"
            />
            <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
              {user?.name}
            </h3>
            <p className="text-xs text-slate-500 truncate mb-2">{user?.email}</p>
            <Badge
              variant={
                isAdmin ? 'danger' : isInstructor ? 'purple' : 'primary'
              }
              size="xs"
            >
              {user?.role?.toUpperCase()}
            </Badge>
          </div>

          {/* Navigation links */}
          <nav className="bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-1">
            {links.map((link) => {
              const active = isLinkActive(link.path);
              const Icon = link.icon;

              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    active
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{link.label}</span>
                  </div>
                  {active && <ChevronRight className="w-4 h-4 text-white/80" />}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Main Content Area */}
        <section className="flex-1 min-w-0">
          <Outlet />
        </section>
      </div>
    </div>
  );
};

export default DashboardLayout;
