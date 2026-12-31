"use client";

import React from "react";
import { CloudRenderResponse } from "../../../services/creative-studio/CloudStudioClient";

interface CloudStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  renderResponse: CloudRenderResponse | null;
  isLoading: boolean;
}

export default function CloudStudioModal({
  isOpen,
  onClose,
  renderResponse,
  isLoading,
}: CloudStudioModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      style={{ backgroundColor: "rgba(15, 23, 42, 0.75)" }}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl shadow-2xl"
        style={{ backgroundColor: "#ffffff", border: "1px solid #d6d3cd" }}
      >
        <div
          className="flex items-center justify-between px-5 py-3"
          style={{ backgroundColor: "#f7f5f0", borderBottom: "1px solid #ded8cc" }}
        >
          <span style={{ color: "#1d211e", fontSize: "14px", fontWeight: 700 }}>
            {renderResponse?.designSpec?.blockName || "3D Cloud Studio Render"}
          </span>
          <button
            type="button"
            onClick={onClose}
            style={{
              backgroundColor: "#2f4538",
              color: "#f7f5f0",
              borderRadius: "8px",
              padding: "6px 14px",
              fontSize: "12px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Close
          </button>
        </div>

        <div
          className="flex flex-1 items-center justify-center p-6"
          style={{ backgroundColor: "#e8e7e4" }}
        >
          {isLoading ? (
            <p style={{ color: "#1d211e", fontSize: "14px", fontWeight: 600 }}>
              Rendering 3D ghost-mannequin garment...
            </p>
          ) : renderResponse?.status === "complete" && renderResponse.imageUrl ? (
            <div className="relative overflow-hidden rounded-xl shadow-md">
              <img
                src={renderResponse.imageUrl}
                alt={renderResponse?.designSpec?.blockName || "3D Garment Render"}
                className="max-h-[72vh] w-auto object-contain"
                style={{ display: "block", marginBottom: "-28px" }}
              />
            </div>
          ) : (
            <p style={{ color: "#991b1b", fontSize: "14px", fontWeight: 600 }}>
              {renderResponse?.error || "Unable to render 3D image."}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}