"use client";
import { useState } from "react";
import { Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";

interface Creator { id: string; name: string; }
interface Chatter { id: string; name: string | null; }

const PLATFORMS = ["PASSES", "FANFIX", "SNAPCHAT", "INSTAGRAM", "TIKTOK", "OTHER"];
const PLATFORM_LABELS: Record<string, string> = { PASSES: "Passes", FANFIX: "FanFix", SNAPCHAT: "Snapchat", INSTAGRAM: "Instagram", TIKTOK: "TikTok", OTHER: "Other" };
const MESSAGE_TYPES = ["MASS_MESSAGE", "PPV_OFFER", "PERSONAL_REPLY", "PROMO"];
const MESSAGE_TYPE_LABELS: Record<string, string> = { MASS_MESSAGE: "Mass Message", PPV_OFFER: "PPV Offer", PERSONAL_REPLY: "Personal Reply", PROMO: "Promo" };

export function AddMessageButton({ creators, chatters, currentUserId }: { creators: Creator[]; chatters: Chatter[]; currentUserId: string }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ creatorId: "", chatterId: currentUserId, platform: "PASSES", messageType: "MASS_MESSAGE", subject: "", notes: "", revenue: "", sentAt: new Date().toISOString().slice(0, 16) });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/messaging", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, revenue: parseFloat(form.revenue) || 0 }),
    });
    setLoading(false);
    setOpen(false);
    router.refresh();
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
        <Plus className="w-4 h-4" /> Log Message
      </button>

      {open && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h3 className="font-semibold text-gray-900">Log Messaging Activity</h3>
              <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={submit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Creator</label>
                <select required value={form.creatorId} onChange={e => setForm({...form, creatorId: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500">
                  <option value="">Select creator</option>
                  {creators.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Platform</label>
                  <select value={form.platform} onChange={e => setForm({...form, platform: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500">
                    {PLATFORMS.map(p => <option key={p} value={p}>{PLATFORM_LABELS[p]}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Message Type</label>
                  <select value={form.messageType} onChange={e => setForm({...form, messageType: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500">
                    {MESSAGE_TYPES.map(t => <option key={t} value={t}>{MESSAGE_TYPE_LABELS[t]}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Subject / Campaign</label>
                <input type="text" value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} placeholder="e.g. Spring sale PPV $15" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Revenue ($)</label>
                  <input type="number" step="0.01" min="0" value={form.revenue} onChange={e => setForm({...form, revenue: e.target.value})} placeholder="0.00" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sent At</label>
                  <input type="datetime-local" value={form.sentAt} onChange={e => setForm({...form, sentAt: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setOpen(false)} className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-lg text-sm hover:bg-gray-50">Cancel</button>
                <button type="submit" disabled={loading} className="flex-1 bg-violet-600 hover:bg-violet-700 text-white py-2 rounded-lg text-sm font-medium disabled:opacity-60">
                  {loading ? "Saving..." : "Log Message"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
