// ============================================
// Admin Dashboard — Overview & Seeding Tool
// ============================================
'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Settings,
  FolderKanban,
  MessageSquareQuote,
  Inbox,
  TrendingUp,
  Bell,
  ArrowUpRight,
  Briefcase,
  Eye,
  MousePointerClick,
} from 'lucide-react';
import Link from 'next/link';
import type { AnalyticsSummary } from '@/lib/firestore';

interface DashboardStats {
  totalServices: number;
  totalWorks: number;
  totalExperience: number;
  totalTestimonials: number;
  totalInquiries: number;
  newInquiries: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalServices: 0,
    totalWorks: 0,
    totalExperience: 0,
    totalTestimonials: 0,
    totalInquiries: 0,
    newInquiries: 0,
  });
  const [analytics, setAnalytics] = useState<AnalyticsSummary>({
    pageVisits: 0,
    ctaClicks: 0,
    ctas: {},
    pages: {},
  });
  const [resumeUrl, setResumeUrl] = useState('/havyasU_Resume.pdf');
  const [uploadingResume, setUploadingResume] = useState(false);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const { getDashboardStats } = await import('@/lib/firestore');
        const data = await getDashboardStats();
        setStats(data);
      } catch (err) {
        console.error("Could not load admin stats", err);
      }
    };
    loadStats();

    let unsubResume: (() => void) | undefined;
    let unsubAnalytics: (() => void) | undefined;
    import('@/lib/firestore').then(({ subscribeToResumeUrl, subscribeToAnalytics }) => {
      unsubResume = subscribeToResumeUrl(setResumeUrl);
      unsubAnalytics = subscribeToAnalytics(setAnalytics);
    });

    return () => {
      if (unsubResume) unsubResume();
      if (unsubAnalytics) unsubAnalytics();
    };
  }, []);

  const cards = [
    {
      title: 'Total Services',
      value: stats.totalServices,
      icon: Settings,
      color: 'from-white/10 to-white/5',
      iconColor: 'text-white',
      href: '/admin/services',
    },
    {
      title: 'Active Projects',
      value: stats.totalWorks,
      icon: FolderKanban,
      color: 'from-green-500/20 to-green-600/10',
      iconColor: 'text-green-400',
      href: '/admin/works',
    },
    {
      title: 'Experiences',
      value: stats.totalExperience,
      icon: Briefcase,
      color: 'from-amber-500/20 to-amber-600/10',
      iconColor: 'text-amber-400',
      href: '/admin/experience',
    },
    {
      title: 'Testimonials',
      value: stats.totalTestimonials,
      icon: MessageSquareQuote,
      color: 'from-purple-500/20 to-purple-600/10',
      iconColor: 'text-purple-400',
      href: '/admin/testimonials',
    },
    {
      title: 'Total Inquiries',
      value: stats.totalInquiries,
      icon: Inbox,
      color: 'from-pink-500/20 to-pink-600/10',
      iconColor: 'text-pink-400',
      href: '/admin/inquiries',
      badge: stats.newInquiries > 0 ? `${stats.newInquiries} new` : undefined,
    },
    {
      title: 'Page Visits',
      value: analytics.pageVisits,
      icon: Eye,
      color: 'from-blue-500/20 to-cyan-600/10',
      iconColor: 'text-sky-400',
      href: '#analytics-breakdown',
    },
    {
      title: 'CTA Clicks',
      value: analytics.ctaClicks,
      icon: MousePointerClick,
      color: 'from-indigo-500/20 to-violet-600/10',
      iconColor: 'text-indigo-400',
      href: '#analytics-breakdown',
    },
  ];

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight">
            Dashboard
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Overview of your portfolio management metrics
          </p>
        </div>
        <div className="flex items-center gap-3 self-start sm:self-auto">
          <Link
            href="/admin/inquiries"
            aria-label="View inquiries"
            className="relative w-10 h-10 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors"
          >
            <Bell className="w-5 h-5 text-slate-300" />
            {stats.newInquiries > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 rounded-full text-[10px] font-bold text-white flex items-center justify-center animate-pulse">
                {stats.newInquiries}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {cards.map((card, i) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.05 }}
          >
            <Link
              href={card.href}
              className={`block p-5 sm:p-6 rounded-2xl sm:rounded-3xl bg-gradient-to-br ${card.color} border border-white/10 hover:border-white/25 transition-all duration-300 group shadow-sm`}
            >
              <div className="flex items-center justify-between mb-4">
                <card.icon className={`w-6 h-6 ${card.iconColor}`} />
                {card.badge && (
                  <span className="px-2.5 py-1 text-[10px] font-bold bg-rose-500 text-white rounded-full">
                    {card.badge}
                  </span>
                )}
                <ArrowUpRight className="w-4 h-4 text-slate-400 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>
              <p className="text-3xl sm:text-4xl font-extrabold text-white mb-1">{card.value}</p>
              <p className="text-xs font-medium text-slate-300">{card.title}</p>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions and Database Utils */}
      <div className="rounded-2xl sm:rounded-3xl border border-white/10 bg-[#0F172A]/60 p-5 sm:p-8 space-y-8">
        <div>
          <h2 className="text-xl font-bold font-display text-white flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-neutral-400" />
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Link
              href="/admin/works"
              className="px-5 py-4 rounded-2xl bg-white/5 hover:bg-white/10 text-sm font-semibold text-neutral-300 hover:text-white transition-all border border-white/5 text-center"
            >
              + Add New Project
            </Link>
            <Link
              href="/admin/experience"
              className="px-5 py-4 rounded-2xl bg-white/5 hover:bg-white/10 text-sm font-semibold text-neutral-300 hover:text-white transition-all border border-white/5 text-center"
            >
              + Add Experience Timeline
            </Link>
            <Link
              href="/admin/inquiries"
              className="px-5 py-4 rounded-2xl bg-white/5 hover:bg-white/10 text-sm font-semibold text-neutral-300 hover:text-white transition-all border border-white/5 text-center"
            >
              Review Direct Inquiries
            </Link>
          </div>
        </div>

        {/* Dynamic Resume Management Card */}
        <div className="border-t border-white/5 pt-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <i className="fa-solid fa-file-pdf text-amber-400"></i> Dynamic Resume Management
              </h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                Upload a new PDF resume or update your Download CV link on the live homepage.
              </p>
            </div>
            <label className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer transition-all border border-white/10 inline-flex items-center gap-2 self-start sm:self-auto">
              <i className="fa-solid fa-cloud-arrow-up"></i> {uploadingResume ? 'Uploading PDF...' : 'Upload New PDF'}
              <input
                type="file"
                accept=".pdf,.doc,.docx,image/*"
                className="hidden"
                disabled={uploadingResume}
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setUploadingResume(true);
                  try {
                    const { uploadToCloudinary } = await import('@/lib/cloudinary');
                    const { updateResumeUrl } = await import('@/lib/firestore');
                    const url = await uploadToCloudinary(file);
                    setResumeUrl(url);
                    await updateResumeUrl(url);
                    alert('Resume PDF uploaded and saved live!');
                  } catch (err: unknown) {
                    console.error('Resume upload failed', err);
                    alert('Upload failed: ' + (err instanceof Error ? err.message : 'Unknown error'));
                  } finally {
                    setUploadingResume(false);
                  }
                }}
              />
            </label>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={resumeUrl}
              onChange={(e) => setResumeUrl(e.target.value)}
              placeholder="e.g. /havyasU_Resume.pdf or Cloudinary URL"
              className="flex-grow px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-xs text-white focus:outline-none focus:border-white transition-all font-mono"
            />
            <button
              onClick={async () => {
                if (!resumeUrl) return;
                try {
                  const { updateResumeUrl } = await import('@/lib/firestore');
                  await updateResumeUrl(resumeUrl);
                  alert('Resume URL updated successfully!');
                } catch (err) {
                  console.error(err);
                  alert('Could not update resume URL.');
                }
              }}
              className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition-all border border-white/10"
            >
              Save URL
            </button>
          </div>
        </div>

        {/* Cloud Analytics Breakdown */}
        <div id="analytics-breakdown" className="border-t border-white/10 pt-8 space-y-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <MousePointerClick className="w-4 h-4 text-sky-400" />
              Cloud Analytics Breakdown
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Live page visits and CTA interactions synced to Firestore.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Top Pages
              </p>
              {Object.keys(analytics.pages || {}).length === 0 ? (
                <p className="text-xs text-slate-500">No page visits recorded yet.</p>
              ) : (
                <div className="space-y-1.5">
                  {Object.entries(analytics.pages)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 5)
                    .map(([pageKey, count]) => (
                      <div key={pageKey} className="flex items-center justify-between text-xs">
                        <span className="text-slate-300 font-mono truncate">{pageKey}</span>
                        <span className="font-bold text-white">{count}</span>
                      </div>
                    ))}
                </div>
              )}
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                CTA Interactions
              </p>
              {Object.keys(analytics.ctas || {}).length === 0 ? (
                <p className="text-xs text-slate-500">No CTA clicks recorded yet.</p>
              ) : (
                <div className="space-y-1.5">
                  {Object.entries(analytics.ctas)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 5)
                    .map(([ctaKey, count]) => (
                      <div key={ctaKey} className="flex items-center justify-between text-xs">
                        <span className="text-slate-300 font-mono truncate">{ctaKey}</span>
                        <span className="font-bold text-white">{count}</span>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
