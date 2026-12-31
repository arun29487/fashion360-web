"use client";

import React from "react";

interface BrandDnaPanelProps {
  brandName: string;
  clusterTier: string;
  coreFabricSpec: string;
  pantonePalette: string;
  brands: Record<string, unknown>[];
  onBrandNameChange: (val: string) => void;
  onClusterTierChange: (val: string) => void;
  onCoreFabricSpecChange: (val: string) => void;
  onPantonePaletteChange: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function BrandDnaPanel({
  brandName,
  clusterTier,
  coreFabricSpec,
  pantonePalette,
  brands,
  onBrandNameChange,
  onClusterTierChange,
  onCoreFabricSpecChange,
  onPantonePaletteChange,
  onSubmit,
}: BrandDnaPanelProps) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <form
        onSubmit={onSubmit}
        className="space-y-3 rounded-lg border border-slate-800 bg-slate-950 p-4 lg:col-span-5"
      >
        <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400">
          Define Brand DNA Profile
        </h3>
        <div>
          <label className="block text-[11px] text-slate-600 mb-1">
            Brand / Label Name
          </label>
          <input
            type="text"
            value={brandName}
            onChange={(e) => onBrandNameChange(e.target.value)}
            className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
            required
          />
        </div>
        <div>
          <label className="block text-[11px] text-slate-600 mb-1">
            Target Marketplace Cluster
          </label>
          <input
            type="text"
            value={clusterTier}
            onChange={(e) => onClusterTierChange(e.target.value)}
            className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
          />
        </div>
        <div>
          <label className="block text-[11px] text-slate-600 mb-1">
            Core Fabric &amp; GSM Signature
          </label>
          <input
            type="text"
            value={coreFabricSpec}
            onChange={(e) => onCoreFabricSpecChange(e.target.value)}
            className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
          />
        </div>
        <div>
          <label className="block text-[11px] text-slate-600 mb-1">
            Seasonal Pantone Palette
          </label>
          <input
            type="text"
            value={pantonePalette}
            onChange={(e) => onPantonePaletteChange(e.target.value)}
            className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-lg bg-indigo-600 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
        >
          + Save Brand DNA Profile
        </button>
      </form>

      <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-950 p-4 lg:col-span-7">
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-300">
          Saved Brand DNA Profiles ({brands.length})
        </h3>
        {brands.length === 0 ? (
          <p className="text-xs text-slate-500">
            No Brand DNA profiles saved yet.
          </p>
        ) : (
          brands.map((b, i) => (
            <div
              key={String(b.id ?? i)}
              className="rounded-lg border border-slate-800 bg-slate-900/70 p-3 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">
                  {String(b.brand_name ?? b.name ?? "Brand Profile")}
                </span>
                <span className="rounded bg-indigo-950 px-2 py-0.5 text-[10px] text-indigo-300">
                  {String(b.target_cluster ?? "Omnichannel")}
                </span>
              </div>
              <p className="mt-1 text-slate-300">
                {String(b.core_fabric_dna ?? "")}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-600">
                {String(b.pantone_palette ?? "")}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}