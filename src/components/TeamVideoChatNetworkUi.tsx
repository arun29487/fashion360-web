"use client";
import { f360Label } from "../lib/fashion360Labels";
import React, { useState } from "react";

interface Props {
  organizationId?: string;
  portalMode?: "BRAND_ORG" | "FACTORY_ORG";
}

interface VideoRoomItem {
  id: string;
  roomName: string;
  channelTag: string;
  roomUrl: string;
  hostRole: string;
  status: "LIVE_NOW" | "SCHEDULED";
}

interface ChatMessageItem {
  id: string;
  sender: string;
  workspaceBadge: string;
  channel: string;
  text: string;
  sentAt: string;
}

export default function TeamVideoChatNetworkUi({ organizationId, portalMode = "BRAND_ORG" }: Props) {
  const [roomName, setRoomName] = useState("BLR Design & Tiruppur Production Daily Standup");
  const [channelTag, setChannelTag] = useState("#ops-general");
  const [activeChannel, setActiveChannel] = useState("#ops-general");
  const [senderName, setSenderName] = useState(portalMode === "BRAND_ORG" ? "AK (Brand HQ)" : "Tiruppur Floor Lead");
  const [chatInput, setChatInput] = useState("");

  const [rooms, setRooms] = useState<VideoRoomItem[]>([
    {
      id: "VID-101",
      roomName: "BLR HQ & Tiruppur Hub Daily Sync",
      channelTag: "#ops-general",
      roomUrl: "https://meet.jit.si/Fashion360-Algowear-Daily-Sync",
      hostRole: "Brand + Factory Network",
      status: "LIVE_NOW"
    },
    {
      id: "VID-102",
      roomName: "Sourcing, Costing & Line Readiness Call",
      channelTag: "#sourcing-floor",
      roomUrl: "https://meet.jit.si/Fashion360-Algowear-Sourcing-Line",
      hostRole: "Merchandising & IE Team",
      status: "SCHEDULED"
    }
  ]);

  const [messages, setMessages] = useState<ChatMessageItem[]>([
    {
      id: "MSG-1",
      sender: "Akshay (COO)",
      workspaceBadge: "Brand Portal",
      channel: "#ops-general",
      text: "Line-01 in Tiruppur confirmed 24 machines active for the 300-pc loungewear drop.",
      sentAt: "04:10 IST"
    },
    {
      id: "MSG-2",
      sender: "Niranch (CTO)",
      workspaceBadge: "SW Network",
      channel: "#ops-general",
      text: "Warehouse Pick-to-Light & CCTV logs synced with Bengaluru dispatch bay.",
      sentAt: "04:18 IST"
    },
    {
      id: "MSG-3",
      sender: "Tiruppur QA Lead",
      workspaceBadge: "Factory ERP/MES",
      channel: "#sourcing-floor",
      text: "240 GSM compact cotton roll 4-point QC passed at 14 penalty points.",
      sentAt: "04:22 IST"
    }
  ]);

  function handleStartRoom(e: React.FormEvent) {
    e.preventDefault();
    const slug = (roomName.trim() || "Team-Room").replace(/[^a-zA-Z0-9-]+/g, "-").replace(/^-|-$/g, "");
    const nextRoom: VideoRoomItem = {
      id: "VID-" + String(Date.now()).slice(-4),
      roomName: roomName.trim() || "Internal Team Video Room",
      channelTag,
      roomUrl: "https://meet.jit.si/Fashion360-" + slug + "-" + String(Date.now()).slice(-3),
      hostRole: portalMode === "BRAND_ORG" ? "Brand Portal Host" : "Factory ERP/MES Host",
      status: "LIVE_NOW"
    };
    setRooms((prev) => [nextRoom, ...prev]);
  }

  function handleSendChat(e: React.FormEvent) {
    e.preventDefault();
    const clean = chatInput.trim();
    if (!clean) return;
    const nowTime = new Date().toTimeString().slice(0, 5) + " IST";
    const nextMsg: ChatMessageItem = {
      id: "MSG-" + String(Date.now()).slice(-5),
      sender: senderName.trim() || "Team Member",
      workspaceBadge: portalMode === "BRAND_ORG" ? "Brand Portal" : "Factory ERP/MES",
      channel: activeChannel,
      text: clean,
      sentAt: nowTime
    };
    setMessages((prev) => [...prev, nextMsg]);
    setChatInput("");
  }

  const channels = ["#ops-general", "#sourcing-floor", "#design-studio", "#warehouse-dispatch"];
  const channelMessages = messages.filter((m) => m.channel === activeChannel);

  return (
    <section className="space-y-5 rounded-xl border border-slate-800 bg-slate-900/75 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-base font-bold">{f360Label("TeamVideoChatTitle")}</h3>
          <p className="text-xs text-slate-600">Real-time video rooms and internal team messaging across Brand Portal and Factory ERP/MES workspaces.</p>
        </div>
        <span className="rounded border border-slate-700 px-2.5 py-1 text-[11px] font-medium">Network: {organizationId || "Algowear SW Network"}</span>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-950 p-4">
          <div className="text-xs font-bold uppercase text-slate-300">{f360Label("TeamVideoRoomsHeading")}</div>
          <form onSubmit={handleStartRoom} className="space-y-3">
            <div>
              <label className="block text-xs text-slate-600">Meeting Room Topic</label>
              <input value={roomName} onChange={(e) => setRoomName(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
            </div>
            <div className="flex gap-2">
              <select value={channelTag} onChange={(e) => setChannelTag(e.target.value)} className="w-1/2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs">
                {channels.map((ch) => (<option key={ch} value={ch}>{ch}</option>))}
              </select>
              <button type="submit" className="w-1/2 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-500">
                + Launch Video Room
              </button>
            </div>
          </form>

          <div className="space-y-2.5">
            {rooms.map((room) => (
              <div key={room.id} className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-xs">
                <div>
                  <div className="font-bold">{room.roomName}</div>
                  <div className="text-[11px] text-slate-600">{room.channelTag} &middot; {room.hostRole} &middot; {room.status}</div>
                </div>
                <a href={room.roomUrl} target="_blank" rel="noreferrer" className="rounded-lg bg-sky-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-sky-500">
                  Join Video
                </a>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold uppercase text-slate-300">{f360Label("InternalTeamChatHeading")}</div>
              <div className="flex flex-wrap gap-1">
                {channels.map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setActiveChannel(ch)}
                    className={`rounded px-2 py-0.5 text-[11px] font-semibold border border-slate-700 ${activeChannel === ch ? "bg-emerald-700 text-white" : "text-slate-600"}`}
                  >
                    {ch}
                  </button>
                ))}
              </div>
            </div>

            <div className="max-h-56 space-y-2 overflow-y-auto rounded-lg border border-slate-800 bg-slate-900/50 p-3">
              {channelMessages.length > 0 ? channelMessages.map((m) => (
                <div key={m.id} className="rounded-lg border border-slate-800 bg-slate-950 p-2.5 text-xs">
                  <div className="flex items-center justify-between text-[11px] text-slate-600">
                    <span className="font-bold text-slate-200">{m.sender} ({m.workspaceBadge})</span>
                    <span>{m.sentAt}</span>
                  </div>
                  <p className="mt-1 leading-relaxed">{m.text}</p>
                </div>
              )) : (
                <div className="text-xs text-slate-600">No messages in {activeChannel} yet. Start the thread below.</div>
              )}
            </div>
          </div>

          <form onSubmit={handleSendChat} className="space-y-2 pt-1">
            <div className="flex gap-2">
              <input value={senderName} onChange={(e) => setSenderName(e.target.value)} placeholder="Your Name / Role" className="w-1/3 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs" />
              <input value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder={`Message ${activeChannel}...`} className="w-2/3 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
            </div>
            <div className="flex justify-end">
              <button type="submit" className="rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-emerald-500">
                Send Message
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}


