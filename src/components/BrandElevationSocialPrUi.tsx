"use client";
import { f360Label } from "../lib/fashion360Labels";
import React, { useEffect, useState } from "react";

interface Props {
  organizationId?: string;
  selectedWorkflow?: string;
}

interface SocialRow {
  id: string;
  campaign_title: string;
  channel_platform: string;
  fg_code: string;
  publish_status: string;
}

export default function BrandElevationSocialPrUi({ organizationId, selectedWorkflow }: Props) {
  const [campaignTitle, setCampaignTitle] = useState("30-Day Tiruppur-to-Myntra Drop");
  const [channelPlatform, setChannelPlatform] = useState("Instagram Reels");
  const [fgCode, setFgCode] = useState("FG-LW-2026-01");
  const [posts, setPosts] = useState<SocialRow[]>([]);
  const [statusMsg, setStatusMsg] = useState("");

  async function loadPosts() {
    try {
      const qs = organizationId ? `?organizationId=${encodeURIComponent(organizationId)}` : "";
      const res = await fetch(`/api/brand-elevation${qs}`);
      const data = await res.json();
      if (res.ok && Array.isArray(data.posts)) setPosts(data.posts);
    } catch {
      setStatusMsg("Unable to sync brand calendar right now.");
    }
  }

  useEffect(() => {
    loadPosts();
  }, [organizationId]);

  async function handleSchedule(e: React.FormEvent) {
    e.preventDefault();
    if (!organizationId) {
      setStatusMsg("Select an Organization ID in the top bar first.");
      return;
    }
    const res = await fetch("/api/brand-elevation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "SCHEDULE_SOCIAL",
        organizationId,
        campaignTitle,
        channelPlatform,
        fgCode
      })
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg("Error: " + (data?.error || "Could not schedule campaign"));
      return;
    }
    setStatusMsg(`Scheduled "${campaignTitle}" to Supabase.`);
    await loadPosts();
  }

  return (
    <section className="space-y-5 rounded-xl border border-slate-800 bg-slate-900/75 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-base font-bold">{selectedWorkflow || f360Label("SocialPrTitle")}</h3>
          <p className="text-xs text-slate-600">Live Supabase-backed editorial calendar, PR drops &amp; creator seeding tracker.</p>
        </div>
        <span className="rounded border border-slate-700 px-2.5 py-1 text-[11px] font-bold">Brand &amp; Creator Sync</span>
      </div>

      {statusMsg && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-950/30 px-3.5 py-2 text-xs text-amber-200">{statusMsg}</div>
      )}

      <form onSubmit={handleSchedule} className="grid gap-4 rounded-xl border border-slate-800 bg-slate-950 p-4 md:grid-cols-4">
        <div>
          <label className="block text-xs font-medium text-slate-300">Campaign Title</label>
          <input value={campaignTitle} onChange={(e) => setCampaignTitle(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">Channel</label>
          <input value={channelPlatform} onChange={(e) => setChannelPlatform(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">FG Code</label>
          <input value={fgCode} onChange={(e) => setFgCode(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
        </div>
        <div className="flex items-end">
          <button type="submit" className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500">
            + Save Campaign to DB
          </button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-stone-200 bg-stone-100 text-slate-700">
            <tr>
              <th className="px-3 py-2.5">Campaign</th>
              <th className="px-3 py-2.5">Channel</th>
              <th className="px-3 py-2.5">FG Code</th>
              <th className="px-3 py-2.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 bg-slate-900/50">
            {posts.length > 0 ? posts.map((p) => (
              <tr key={p.id}>
                <td className="px-3 py-2.5 font-bold">{p.campaign_title}</td>
                <td className="px-3 py-2.5">{p.channel_platform}</td>
                <td className="px-3 py-2.5 font-mono">{p.fg_code}</td>
                <td className="px-3 py-2.5 font-bold">{p.publish_status}</td>
              </tr>
            )) : (
              <tr><td colSpan={4} className="px-3 py-4 text-center text-slate-600">No Supabase campaigns scheduled yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}



