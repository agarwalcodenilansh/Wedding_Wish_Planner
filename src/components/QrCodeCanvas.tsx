"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

interface QrCodeCanvasProps {
  value: string;
  size?: number;
  alt?: string;
  className?: string;
}

export function QrCodeImage({
  value,
  size = 240,
  alt = "QR Code",
  className = "",
}: QrCodeCanvasProps) {
  const [dataUrl, setDataUrl] = useState<string>("");

  useEffect(() => {
    let active = true;
    if (!value) return;

    QRCode.toDataURL(value, {
      width: size * 2,
      margin: 2,
      color: {
        dark: "#5C0A1E",
        light: "#FAF7F2",
      },
      errorCorrectionLevel: "M",
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch((err) => {
        console.error("QR generation failed:", err);
      });

    return () => {
      active = false;
    };
  }, [value, size]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`flex items-center justify-center rounded-2xl border border-[#E3D9C8] bg-white text-xs text-[#5A5348] ${className}`}
      >
        Generating QR…
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt={alt}
      width={size}
      height={size}
      className={`rounded-2xl border border-[#E3D9C8] bg-white p-2 shadow-sm ${className}`}
    />
  );
}

/**
 * Generates a high-resolution printable wedding invitation QR PNG card
 * ready for printing on cards or sharing in WhatsApp groups.
 */
export async function downloadWeddingQrPng(options: {
  url: string;
  coupleName: string;
  weddingDate?: string;
  filename?: string;
}) {
  const canvas = document.createElement("canvas");
  const width = 900;
  const height = 1120;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Background ivory card
  ctx.fillStyle = "#FAF7F2";
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative border
  ctx.strokeStyle = "#C9A227";
  ctx.lineWidth = 4;
  ctx.strokeRect(36, 36, width - 72, height - 72);

  ctx.strokeStyle = "rgba(201,162,39,.45)";
  ctx.lineWidth = 2;
  ctx.strokeRect(52, 52, width - 104, height - 104);

  // Header label
  ctx.fillStyle = "#5C0A1E";
  ctx.font = "600 22px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("AREONE · SHAGUN WITH MEANING", width / 2, 125);

  // Couple name
  ctx.fillStyle = "#5C0A1E";
  ctx.font = "600 62px Georgia, serif";
  ctx.fillText(options.coupleName, width / 2, 205);

  if (options.weddingDate) {
    ctx.fillStyle = "#5A5348";
    ctx.font = "400 28px system-ui, sans-serif";
    ctx.fillText(options.weddingDate, width / 2, 255);
  }

  // Generate QR code onto offscreen canvas
  const qrDataUrl = await QRCode.toDataURL(options.url, {
    width: 520,
    margin: 2,
    color: {
      dark: "#5C0A1E",
      light: "#FAF7F2",
    },
    errorCorrectionLevel: "H",
  });

  const qrImg = new Image();
  await new Promise<void>((resolve, reject) => {
    qrImg.onload = () => resolve();
    qrImg.onerror = () => reject(new Error("QR image load error"));
    qrImg.src = qrDataUrl;
  });

  // White card behind QR
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(175, 305, 550, 550);
  ctx.strokeStyle = "rgba(201,162,39,.6)";
  ctx.lineWidth = 2;
  ctx.strokeRect(175, 305, 550, 550);

  ctx.drawImage(qrImg, 190, 320, 520, 520);

  // Warm invitation microcopy
  ctx.fillStyle = "#1A1714";
  ctx.font = "500 30px Georgia, serif";
  ctx.fillText("Scan to see what we’re dreaming of", width / 2, 925);

  ctx.fillStyle = "#5A5348";
  ctx.font = "400 22px system-ui, sans-serif";
  ctx.fillText("No app or login needed · Gifts go directly to the couple", width / 2, 975);

  // Clean URL footer
  ctx.fillStyle = "#5A5348";
  ctx.font = "400 20px system-ui, sans-serif";
  const displayUrl = options.url.replace(/^https?:\/\//, "");
  ctx.fillText(displayUrl.slice(0, 56), width / 2, 1030);

  const link = document.createElement("a");
  link.download = options.filename || "areone-qr.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
}
