// ============================================
// Admin — Client Logos CRUD & Upload
// ============================================
'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Loader2,
  Save,
  Upload,
  ExternalLink,
  Building2,
} from 'lucide-react';
import type { ClientLogo } from '@/types';
import {
  subscribeToClients,
  addClientLogo,
  updateClientLogo,
  deleteClientLogo,
} from '@/lib/firestore';
import { uploadToCloudinary } from '@/lib/cloudinary';

function getSafeWebsiteUrl(raw?: string): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

export default function AdminClientsPage() {
  const [clients, setClients] = useState<ClientLogo[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<ClientLogo | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [form, setForm] = useState({
    name: '',
    logoUrl: '',
    websiteUrl: '',
    order: 0,
  });

  useEffect(() => {
    const unsub = subscribeToClients((data) => {
      setClients(data);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving && !uploading) {
        setIsModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen, saving, uploading]);

  const openModal = (client?: ClientLogo) => {
    setFormError('');
    if (client) {
      setEditingClient(client);
      setForm({
        name: client.name,
        logoUrl: client.logoUrl,
        websiteUrl: client.websiteUrl || '',
        order: client.order ?? 0,
      });
    } else {
      setEditingClient(null);
      setForm({
        name: '',
        logoUrl: '',
        websiteUrl: '',
        order: clients.length + 1,
      });
    }
    setIsModalOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFormError('');
    setUploading(true);
    try {
      const url = await uploadToCloudinary(file);
      setForm((prev) => ({
        ...prev,
        logoUrl: url,
        name: prev.name || file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' '),
      }));
    } catch (err) {
      console.error('Logo upload failed:', err);
      setFormError('Could not upload logo to Cloudinary. Please check connection or paste a logo URL.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const trimmedName = form.name.trim();
    const trimmedLogo = form.logoUrl.trim();
    const trimmedWebsite = form.websiteUrl.trim();

    if (!trimmedName) {
      setFormError('Client name is required.');
      return;
    }
    if (!trimmedLogo) {
      setFormError('Please upload a logo image or provide a logo URL.');
      return;
    }
    if (trimmedWebsite && !getSafeWebsiteUrl(trimmedWebsite)) {
      setFormError('Website URL must start with https:// or http://.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: trimmedName,
        logoUrl: trimmedLogo,
        websiteUrl: trimmedWebsite || undefined,
        order: Number(form.order) || 0,
      };
      if (editingClient) {
        await updateClientLogo(editingClient.id, payload);
      } else {
        await addClientLogo(payload);
      }
      setIsModalOpen(false);
    } catch (err) {
      console.error('Could not save client logo:', err);
      setFormError('Failed to save client logo. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (client: ClientLogo) => {
    if (!confirm(`Delete client logo "${client.name}"?`)) return;
    try {
      await deleteClientLogo(client.id);
    } catch (err) {
      console.error('Could not delete client logo:', err);
      alert('Error deleting client logo.');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display">Manage Client Logos</h1>
          <p className="text-sm text-neutral-400 mt-1">
            {clients.length} {clients.length === 1 ? 'client logo' : 'client logos'} shown in homepage marquee
          </p>
        </div>
        <button
          type="button"
          onClick={() => openModal()}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 bg-white text-black hover:opacity-90 font-bold text-sm rounded-xl transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Client Logo
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-neutral-500" />
        </div>
      ) : clients.length === 0 ? (
        <div className="p-8 sm:p-12 rounded-2xl border border-dashed border-white/15 bg-[#111] text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto">
            <Building2 className="w-6 h-6 text-neutral-400" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h2 className="text-lg font-bold text-white">No client logos uploaded yet</h2>
            <p className="text-sm text-neutral-400">
              Upload client and organization logos here to showcase them in the vertical marquee before Tools &amp; Technologies.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openModal()}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-black font-bold text-sm rounded-xl hover:opacity-90 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Upload First Logo
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#111]">
          <table className="w-full text-left text-sm min-w-[640px]">
            <thead>
              <tr className="border-b border-white/10 text-neutral-400 text-xs uppercase tracking-wider">
                <th className="py-4 px-5">Order</th>
                <th className="py-4 px-5">Logo</th>
                <th className="py-4 px-5">Client Name</th>
                <th className="py-4 px-5">Website</th>
                <th className="py-4 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {clients.map((client) => {
                const safeWebsite = getSafeWebsiteUrl(client.websiteUrl);
                return (
                  <tr key={client.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-4 px-5 font-mono text-xs text-neutral-400">
                      #{client.order}
                    </td>
                    <td className="py-4 px-5">
                      <div className="w-28 h-12 rounded-xl bg-white/95 border border-white/15 px-3 py-1.5 flex items-center justify-center overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={client.logoUrl}
                          alt={client.name}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                    </td>
                    <td className="py-4 px-5 font-semibold text-white">
                      {client.name}
                    </td>
                    <td className="py-4 px-5 text-xs text-neutral-400">
                      {safeWebsite ? (
                        <a
                          href={safeWebsite}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-neutral-300 hover:text-white transition-colors"
                        >
                          <span className="max-w-[200px] truncate">{safeWebsite}</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        </a>
                      ) : (
                        <span className="text-neutral-600">—</span>
                      )}
                    </td>
                    <td className="py-4 px-5 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openModal(client)}
                          aria-label={`Edit ${client.name}`}
                          className="p-2 rounded-lg border border-white/10 hover:bg-white/10 text-neutral-300 hover:text-white transition-colors cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(client)}
                          aria-label={`Delete ${client.name}`}
                          className="p-2 rounded-lg border border-red-500/20 hover:bg-red-500/15 text-red-400 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !saving && !uploading && setIsModalOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
            />
            <div
              data-lenis-prevent
              className="fixed inset-0 z-50 overflow-y-auto overscroll-contain"
              onClick={() => !saving && !uploading && setIsModalOpen(false)}
            >
              <div className="min-h-full flex items-center justify-center p-3 sm:p-4">
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="client-modal-title"
                  initial={{ opacity: 0, scale: 0.96, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 12 }}
                  onClick={(e) => e.stopPropagation()}
                  className="bg-[#111] border border-white/10 rounded-3xl p-5 sm:p-8 w-full max-w-lg max-h-[90svh] overflow-y-auto overscroll-contain shadow-2xl space-y-6"
                >
                  <div className="flex items-center justify-between border-b border-white/5 pb-4">
                    <h2 id="client-modal-title" className="text-xl font-bold font-display">
                      {editingClient ? 'Edit Client Logo' : 'Add Client Logo'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => !saving && !uploading && setIsModalOpen(false)}
                      aria-label="Close modal"
                      className="p-2 rounded-lg text-neutral-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <form onSubmit={handleSave} className="space-y-5">
                    {formError && (
                      <div className="p-3 rounded-xl border border-red-500/30 bg-red-500/10 text-red-300 text-xs leading-relaxed">
                        {formError}
                      </div>
                    )}

                    {/* Logo Upload & Preview */}
                    <div className="space-y-2.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-neutral-400 block">
                        Client Logo Image
                      </label>

                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                        <div className="w-full sm:w-36 h-20 rounded-2xl bg-white/95 border border-white/15 px-3 py-2 flex items-center justify-center shrink-0 overflow-hidden">
                          {form.logoUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={form.logoUrl}
                              alt={form.name || 'Logo preview'}
                              className="max-h-full max-w-full object-contain"
                            />
                          ) : (
                            <span className="text-xs text-neutral-500 text-center">No logo selected</span>
                          )}
                        </div>

                        <div className="flex-1 space-y-2">
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/png,image/jpeg,image/webp,image/svg+xml"
                            onChange={handleFileUpload}
                            className="hidden"
                          />
                          <button
                            type="button"
                            disabled={uploading || saving}
                            onClick={() => fileInputRef.current?.click()}
                            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-sm font-semibold transition-all disabled:opacity-50 cursor-pointer"
                          >
                            {uploading ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" /> Uploading...
                              </>
                            ) : (
                              <>
                                <Upload className="w-4 h-4" /> Upload Logo Image
                              </>
                            )}
                          </button>
                          <p className="text-[11px] text-neutral-500">
                            PNG, SVG, JPG or WebP (transparent or light backgrounds work cleanly).
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="client-logo-url" className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                        Logo URL
                      </label>
                      <input
                        id="client-logo-url"
                        type="text"
                        required
                        value={form.logoUrl}
                        onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                        placeholder="https://... or /images/client-logo.png"
                        className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-sm focus:outline-none focus:border-white transition-all"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="sm:col-span-2 space-y-1.5">
                        <label htmlFor="client-name" className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                          Client / Organization Name
                        </label>
                        <input
                          id="client-name"
                          type="text"
                          required
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          placeholder="e.g., Hanumagiri Temple"
                          className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-sm focus:outline-none focus:border-white transition-all"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor="client-order" className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                          Order
                        </label>
                        <input
                          id="client-order"
                          type="number"
                          min={0}
                          value={form.order}
                          onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                          className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-sm focus:outline-none focus:border-white transition-all"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="client-website" className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                        Website URL <span className="text-neutral-500 normal-case font-normal">(optional)</span>
                      </label>
                      <input
                        id="client-website"
                        type="url"
                        value={form.websiteUrl}
                        onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
                        placeholder="https://example.com"
                        className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-sm focus:outline-none focus:border-white transition-all"
                      />
                    </div>

                    <div className="flex items-center justify-end gap-3 border-t border-white/5 pt-4">
                      <button
                        type="button"
                        disabled={saving || uploading}
                        onClick={() => setIsModalOpen(false)}
                        className="px-5 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-sm font-semibold transition-all disabled:opacity-50 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={saving || uploading}
                        className="flex items-center gap-2 px-5 py-2.5 bg-white text-black hover:opacity-90 rounded-xl text-sm font-bold transition-all disabled:opacity-50 cursor-pointer"
                      >
                        {saving ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Save className="w-4 h-4" />
                        )}
                        {editingClient ? 'Update' : 'Save Client'}
                      </button>
                    </div>
                  </form>
                </motion.div>
              </div>
            </div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
