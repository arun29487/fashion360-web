"use client";

import React, { useState, useCallback } from "react";

export type BusinessPortalType = "brand_portal" | "factory_erp";

interface ToffeeBriefResponse {
  department: string;
  persona: string;
  totalRecordsAnalyzed: number;
  summary: string;
  nextAction: string;
  chatReply: string;
  requiresHumanApprovalForDisposition?: boolean;
}

interface ChatMessage {
  sender: "user" | "toffee";
  text: string;
}

interface ToffeeDepartmentPopupProps {
  businessPortal: BusinessPortalType;
  departmentLabel: string;
  endpoint: string;
  organizationId?: string;
  userRole?: string;
  suggestedPrompts?: string[];
}

function ToffeePhotoMascot({
  className = "h-11 w-11",
  zoomClass = "scale-150",
}: {
  className?: string;
  zoomClass?: string;
}) {
  const cssText = `
    @keyframes toffeeFloat {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-2px); }
    }
    .toffee-photo-anim {
      animation: toffeeFloat 2.8s ease-in-out infinite;
    }
  `;
  return (
    <>
      <style>{cssText}</style>
      <span
        className={`toffee-photo-anim inline-flex overflow-hidden rounded-full ${className}`}
      >
        <img
          src="/images/toffee-source.jpeg"
          alt="Toffee"
          className={`h-full w-full -rotate-90 ${zoomClass} object-cover`}
        />
      </span>
    </>
  );
}

async function parseApiJsonSafely(res: Response) {
  const raw = await res.text();
  try {
    return JSON.parse(raw);
  } catch {
    throw new Error(
      `Endpoint returned non-JSON response (HTTP ${res.status}). Check server logs for this route.`
    );
  }
}

export default function ToffeeDepartmentPopup({
  businessPortal,
  departmentLabel,
  endpoint,
  organizationId,
  userRole = "owner_ceo",
  suggestedPrompts = [
    "Summarize current status",
    "Any HOLD, REJECT, or exception items?",
  ],
}: ToffeeDepartmentPopupProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [brief, setBrief] = useState<ToffeeBriefResponse | null>(null);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const loadBrief = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      params.set("businessPortal", businessPortal);
      params.set("userRole", userRole);
      if (organizationId) params.set("organizationId", organizationId);

      const res = await fetch(`${endpoint}?${params.toString()}`, {
        cache: "no-store",
      });
      const data = await parseApiJsonSafely(res);
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Could not load Toffee brief");
      }
      setBrief(data.brief);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error contacting Toffee");
    } finally {
      setLoading(false);
    }
  }, [businessPortal, endpoint, organizationId, userRole]);

  function handleToggle() {
    const nextState = !isOpen;
    setIsOpen(nextState);
    if (nextState && !brief && !loading) {
      loadBrief();
    }
  }

  async function askToffee(promptText: string) {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { sender: "user", text: trimmed }]);
    setQuestion("");
    setLoading(true);
    setError("");

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessPortal,
          organizationId,
          userRole,
          question: trimmed,
        }),
      });
      const data = await parseApiJsonSafely(res);
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Toffee could not answer");
      }
      setBrief(data.brief);
      setMessages((prev) => [
        ...prev,
        {
          sender: "toffee",
          text: data.brief?.chatReply || data.brief?.summary || "Checked.",
        },
      ]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to reach Toffee");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    askToffee(question);
  }

  const portalBadge =
    businessPortal === "factory_erp" ? "Factory ERP/MES" : "Brand Portal";

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end text-left">
      {isOpen && (
        <div className="mb-3 w-[360px] max-w-[92vw] rounded-2xl border border-stone-300 bg-[#FAF6F0] p-3.5 text-xs text-[#1C1917] shadow-xl">
          <div className="flex items-start justify-between gap-2 border-b border-stone-300/80 pb-2">
            <div className="flex items-center gap-2">
              <ToffeePhotoMascot className="h-10 w-10 shrink-0" zoomClass="scale-[1.45]" />
              <div>
                <div className="font-bold text-[#1C1917]">Toffee AI</div>
                <div className="text-[10px] text-stone-600">
                  {departmentLabel} • {portalBadge} • {userRole}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={loadBrief}
                disabled={loading}
                className="rounded border border-stone-300 bg-[#EFEAE1] px-2 py-0.5 text-[10px] text-[#1C1917] hover:bg-stone-200"
              >
                {loading ? "..." : "Refresh"}
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded border border-stone-300 bg-[#EFEAE1] px-2 py-0.5 text-[10px] text-[#1C1917] hover:bg-stone-200"
              >
                Close
              </button>
            </div>
          </div>

          {error && (
            <div className="mt-2 rounded-lg border border-rose-300 bg-rose-50 p-2 text-[11px] text-rose-800">
              {error}
            </div>
          )}

          {brief && (
            <div className="mt-2.5 space-y-1.5 rounded-lg border border-stone-300/80 bg-[#EFEAE1] p-2.5 text-[11px] text-[#1C1917]">
              <div className="font-semibold">
                Live Brief ({brief.totalRecordsAnalyzed} records checked)
              </div>
              <p className="leading-relaxed">{brief.summary}</p>
              <p className="font-medium text-stone-800">
                Next Step: {brief.nextAction}
              </p>
            </div>
          )}

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {suggestedPrompts.map((sp) => (
              <button
                key={sp}
                type="button"
                disabled={loading}
                onClick={() => askToffee(sp)}
                className="rounded-full border border-stone-300 bg-[#EFEAE1] px-2.5 py-0.5 text-[10px] text-[#1C1917] hover:bg-stone-200 disabled:opacity-50"
              >
                {sp}
              </button>
            ))}
          </div>

          {messages.length > 0 && (
            <div className="mt-2.5 max-h-36 space-y-1.5 overflow-y-auto rounded-lg border border-stone-300/80 bg-white/70 p-2 text-[11px] text-[#1C1917]">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={
                    m.sender === "user"
                      ? "font-semibold text-[#1C1917]"
                      : "leading-relaxed text-stone-700"
                  }
                >
                  {m.sender === "user" ? `You: ${m.text}` : `Toffee: ${m.text}`}
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-2.5 flex gap-1.5">
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask Toffee..."
              className="flex-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[11px] text-[#1C1917]"
            />
            <button
              type="submit"
              disabled={loading || !question.trim()}
              className="rounded-lg bg-[#2D4A3E] px-3 py-1 text-[11px] font-bold text-[#FAF6F0] hover:opacity-95 disabled:opacity-50"
            >
              Ask
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={handleToggle}
        title="Open Toffee AI"
        aria-label="Open Toffee AI"
        className="flex h-14 w-14 items-center justify-center rounded-full border border-stone-300 bg-[#FAF6F0] p-0.5 shadow-md transition hover:bg-[#EFEAE1]"
      >
        <ToffeePhotoMascot className="h-12 w-12 shrink-0" zoomClass="scale-150" />
      </button>
    </div>
  );
}
