'use client';

import React from 'react';
import { TrendRow } from '@/components/VerifiedTrendsPanel';
import { ThemeStyleTokens } from './homeThemeStyles';

interface MoodboardModalProps {
  isOpen: boolean;
  pinnedItems: TrendRow[];
  activeBoardTitle: string;
  t: ThemeStyleTokens;
  onClose: () => void;
  onRemoveItem: (item: TrendRow) => void;
  onClearAll: () => void;
  onSendToToffee: () => void;
}

export default function MoodboardModal({
  isOpen,
  pinnedItems,
  activeBoardTitle,
  t,
  onClose,
  onRemoveItem,
  onClearAll,
  onSendToToffee,
}: MoodboardModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className={`w-full max-w-2xl rounded-2xl border p-5 space-y-4 shadow-2xl ${t.card}`}>
        <div className={`flex items-center justify-between border-b pb-3 ${t.border}`}>
          <div>
            <h3 className={`text-sm font-bold ${t.heading}`}>
              Capsule Moodboard ({pinnedItems.length} Pinned)
            </h3>
            <p className={`text-xs ${t.muted}`}>{activeBoardTitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${t.subCard}`}
          >
            Close
          </button>
        </div>

        {pinnedItems.length === 0 ? (
          <p className={`py-10 text-center text-xs ${t.muted}`}>
            No garments pinned yet. Open Trend Radar and click &ldquo;+ Pin&rdquo; on any garment to add it here.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-80 overflow-y-auto">
            {pinnedItems.map((item, idx) => (
              <div key={item.id ?? idx} className={`rounded-lg border p-2 space-y-1.5 ${t.subCard}`}>
                {item.image_url && (
                  <img
                    src={item.image_url}
                    alt={item.trend_title || item.title || 'Pinned'}
                    className="h-28 w-full object-cover rounded"
                  />
                )}
                <p className={`text-xs font-semibold truncate ${t.heading}`}>
                  {item.trend_title || item.title}
                </p>
                <button
                  type="button"
                  onClick={() => onRemoveItem(item)}
                  className="text-[11px] font-semibold text-red-500 hover:underline"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={onClearAll}
            disabled={pinnedItems.length === 0}
            className={`text-xs font-semibold disabled:opacity-40 ${t.muted}`}
          >
            Clear All
          </button>
          <button
            type="button"
            onClick={onSendToToffee}
            disabled={pinnedItems.length === 0}
            className="rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 px-4 py-2 text-xs font-semibold text-white"
          >
            Send Moodboard to Toffee AI
          </button>
        </div>
      </div>
    </div>
  );
}