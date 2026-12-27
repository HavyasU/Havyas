// ============================================
// Admin Layout — Responsive Sidebar, Mobile Drawer & Auth Guard
// ============================================
'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Settings,
  FolderKanban,
  MessageSquareQuote,
  Building2,
  Inbox,
  LogOut,
  ChevronRight,
  Briefcase,
  GraduationCap,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import { AuthProvider, useAuth, signOut } from '@/lib/auth';

const sidebarLinks = [
  { href: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/admin/services', icon: Settings, label: 'Services' },
  { href: '/admin/works', icon: FolderKanban, label: 'Projects' },
  { href: '/admin/education', icon: GraduationCap, label: 'Education' },
  { href: '/admin/experience', icon: Briefcase, label: 'Experience' },
  { href: '/admin/testimonials', icon: MessageSquareQuote, label: 'Testimonials' },
  { href: '/admin/clients', icon: Building2, label: 'Clients' },
  { href: '/admin/inquiries', icon: Inbox, label: 'Inquiries' },
];

function AdminGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user && pathname !== '/admin/login') {
      router.push('/admin/login');
    }
  }, [user, loading, pathname, router]);

  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070B14] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  return <AdminShell>{children}</AdminShell>;
}

function SidebarContent({
  pathname,
  onNavigate,
  onLogout,
}: {
  pathname: string;
  onNavigate?: () => void;
  onLogout: () => void;
}) {
  return (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
        <Link href="/admin" onClick={onNavigate} className="flex flex-col gap-0.5">
          <span className="font-display text-xl font-extrabold tracking-tight text-white">
            Havyas U<span className="text-blue-400">.</span>
          </span>
          <span className="text-[10px] text-slate-400 uppercase tracking-[0.14em] font-semibold">
            Admin Control Panel
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3.5 space-y-1 overflow-y-auto">
        {sidebarLinks.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={onNavigate}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-blue-500/15 text-white border border-blue-400/25 shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.05] border border-transparent'
              }`}
            >
              <link.icon
                className={`w-[18px] h-[18px] shrink-0 ${
                  isActive ? 'text-blue-400' : 'text-slate-400'
                }`}
              />
              <span className="truncate">{link.label}</span>
              {isActive && (
                <ChevronRight className="w-4 h-4 ml-auto text-blue-400 shrink-0" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="p-3.5 border-t border-white/10 space-y-1.5">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-white/[0.05] transition-all"
        >
          <ExternalLink className="w-[18px] h-[18px] shrink-0 text-slate-400" />
          <span>View Live Site</span>
        </Link>
        <button
          type="button"
          onClick={onLogout}
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all w-full text-left cursor-pointer"
        >
          <LogOut className="w-[18px] h-[18px] shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}

function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setMobileOpen(false));
    return () => cancelAnimationFrame(raf);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleLogout = async () => {
    await signOut();
    router.push('/admin/login');
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-white flex flex-col lg:flex-row admin-shell">
      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 h-16 px-4 bg-[#0B1120]/95 backdrop-blur-xl border-b border-white/10 flex items-center justify-between gap-4">
        <Link href="/admin" className="flex items-center gap-2">
          <span className="font-display text-lg font-extrabold tracking-tight text-white">
            Havyas U<span className="text-blue-400">.</span>
          </span>
          <span className="px-2 py-0.5 rounded-md bg-white/10 text-[10px] font-semibold uppercase tracking-wider text-slate-300">
            Admin
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle admin menu"
          aria-expanded={mobileOpen}
          aria-controls="admin-mobile-drawer"
          className="w-10 h-10 rounded-xl border border-white/15 bg-white/5 flex items-center justify-center text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Slide-Over Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="lg:hidden fixed inset-0 z-40 bg-black/70 backdrop-blur-sm"
            />
            <motion.aside
              id="admin-mobile-drawer"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="lg:hidden fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-[#0B1120] border-r border-white/10 shadow-2xl"
            >
              <SidebarContent
                pathname={pathname || '/admin'}
                onNavigate={() => setMobileOpen(false)}
                onLogout={handleLogout}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 sticky top-0 h-screen bg-[#0B1120]/95 border-r border-white/10 flex-col shrink-0">
        <SidebarContent
          pathname={pathname || '/admin'}
          onLogout={handleLogout}
        />
      </aside>

      {/* Admin Content Area */}
      <main className="flex-1 min-w-0">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="p-4 sm:p-6 md:p-10 lg:p-12 max-w-7xl mx-auto"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}

export default function AdminLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <AdminGuard>{children}</AdminGuard>
    </AuthProvider>
  );
}
