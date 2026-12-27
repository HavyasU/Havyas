// ============================================
// Admin — Inquiries Management Page (with Openable Modal)
// ============================================
'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Loader2, Mail, Eye, X, Calendar } from 'lucide-react';
import type { Inquiry } from '@/types';
import { subscribeToInquiries, updateInquiryStatus, deleteInquiry } from '@/lib/firestore';

export default function AdminInquiriesPage() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);

  useEffect(() => {
    const unsub = subscribeToInquiries((data) => {
      setInquiries(data);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!selectedInquiry) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedInquiry(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedInquiry]);

  const handleStatusChange = async (id: string, status: Inquiry['status']) => {
    try {
      await updateInquiryStatus(id, status);
      setSelectedInquiry((prev) => (prev && prev.id === id ? { ...prev, status } : prev));
    } catch (err) {
      console.error('Could not update status', err);
      alert('Error updating status.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this contact submission?')) return;
    try {
      await deleteInquiry(id);
      setSelectedInquiry((prev) => (prev && prev.id === id ? null : prev));
    } catch (err) {
      console.error('Could not delete inquiry', err);
      alert('Error deleting submission.');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display">User Inquiries</h1>
          <p className="text-sm text-slate-400 mt-1">
            {inquiries.filter((i) => i.status === 'new').length} new message submissions
          </p>
        </div>
      </div>

      {/* Inquiries Table */}
      <div className="rounded-2xl sm:rounded-3xl border border-white/10 bg-[#0F172A]/50 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-white/[0.03] border-b border-white/5">
              <th className="text-left px-4 sm:px-6 py-4 text-neutral-400 font-semibold uppercase tracking-wider text-xs">Date</th>
              <th className="text-left px-4 sm:px-6 py-4 text-neutral-400 font-semibold uppercase tracking-wider text-xs">Name</th>
              <th className="text-left px-4 sm:px-6 py-4 text-neutral-400 font-semibold uppercase tracking-wider text-xs hidden md:table-cell">Email</th>
              <th className="text-left px-4 sm:px-6 py-4 text-neutral-400 font-semibold uppercase tracking-wider text-xs hidden lg:table-cell">Message</th>
              <th className="text-left px-4 sm:px-6 py-4 text-neutral-400 font-semibold uppercase tracking-wider text-xs">Status</th>
              <th className="text-right px-4 sm:px-6 py-4 text-neutral-400 font-semibold uppercase tracking-wider text-xs">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="px-6 py-20 text-center">
                  <Loader2 className="w-8 h-8 text-white animate-spin mx-auto" />
                </td>
              </tr>
            ) : inquiries.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-neutral-400">
                  No message submissions received yet.
                </td>
              </tr>
            ) : (
              inquiries.map((inq, idx) => {
                const dateText = inq.createdAt
                  ? new Date(inq.createdAt).toLocaleDateString()
                  : 'N/A';

                return (
                  <motion.tr
                    key={inq.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: idx * 0.03 }}
                    onClick={() => setSelectedInquiry(inq)}
                    className="border-b border-white/5 hover:bg-white/[0.04] transition-colors align-middle cursor-pointer"
                  >
                    <td className="px-4 sm:px-6 py-4 text-neutral-400 whitespace-nowrap text-xs">
                      {dateText}
                    </td>
                    <td className="px-4 sm:px-6 py-4 font-bold text-white whitespace-nowrap">
                      {inq.name}
                    </td>
                    <td className="px-4 sm:px-6 py-4 hidden md:table-cell text-neutral-300 text-xs">
                      {inq.email}
                    </td>
                    <td className="px-4 sm:px-6 py-4 hidden lg:table-cell text-neutral-300 text-xs max-w-xs truncate">
                      {inq.message}
                    </td>
                    <td
                      className="px-4 sm:px-6 py-4"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <select
                        value={inq.status}
                        onChange={(e) => handleStatusChange(inq.id, e.target.value as Inquiry['status'])}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-semibold focus:outline-none transition-all [&>option]:bg-[#0F172A] ${
                          inq.status === 'new'
                            ? 'bg-blue-500/10 border-blue-500/20 text-blue-400'
                            : inq.status === 'contacted'
                            ? 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                            : 'bg-green-500/10 border-green-500/20 text-green-400'
                        }`}
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="closed">Closed</option>
                      </select>
                    </td>
                    <td
                      className="px-4 sm:px-6 py-4 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedInquiry(inq)}
                          className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white transition-colors cursor-pointer"
                          title="Open Inquiry"
                          aria-label={`Open inquiry from ${inq.name}`}
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(inq.id)}
                          className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 transition-colors cursor-pointer"
                          title="Delete Inquiry"
                          aria-label={`Delete inquiry from ${inq.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Openable Inquiry Details Modal */}
      <AnimatePresence>
        {selectedInquiry && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedInquiry(null)}
              className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm"
            />
            <div
              data-lenis-prevent
              className="fixed inset-0 z-50 overflow-y-auto overscroll-contain flex items-start sm:items-center justify-center p-3 sm:p-4"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                role="dialog"
                aria-modal="true"
                aria-label="Inquiry details"
                className="w-full max-w-xl max-h-[90svh] overflow-y-auto overscroll-contain bg-[#0F172A] border border-white/10 rounded-2xl sm:rounded-3xl p-5 sm:p-6 md:p-8 text-white space-y-6 shadow-2xl my-auto"
              >
                <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
                  <div className="min-w-0">
                    <h3 className="text-xl font-bold font-display truncate">
                      {selectedInquiry.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-slate-400">
                      <a
                        href={`mailto:${selectedInquiry.email}`}
                        className="inline-flex items-center gap-1.5 text-blue-400 hover:underline"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        {selectedInquiry.email}
                      </a>
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        {selectedInquiry.createdAt
                          ? new Date(selectedInquiry.createdAt).toLocaleString()
                          : 'N/A'}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedInquiry(null)}
                    aria-label="Close inquiry modal"
                    className="p-2 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer shrink-0"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Message
                  </p>
                  <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 text-sm text-slate-200 leading-relaxed whitespace-pre-wrap break-words">
                    {selectedInquiry.message}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-white/10">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Status
                    </span>
                    <select
                      value={selectedInquiry.status}
                      onChange={(e) =>
                        handleStatusChange(
                          selectedInquiry.id,
                          e.target.value as Inquiry['status']
                        )
                      }
                      className="px-3 py-2 rounded-xl border border-white/15 bg-white/5 text-xs font-semibold text-white focus:outline-none [&>option]:bg-[#0F172A]"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleDelete(selectedInquiry.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 text-red-400 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedInquiry(null)}
                      className="px-4 py-2 rounded-xl bg-white text-black text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
