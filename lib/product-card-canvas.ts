"use client";

/**
 * Canvas utility — renders lightweight PNG blobs for WhatsApp Status sharing [PRD Layer 1].
 */
export type ProductCardInput = {
  title: string;
  priceLabel: string;
  accentHex?: string;
};

export async function renderProductCardPng(
  input: ProductCardInput,
  width = 720,
  height = 1280
): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("canvas_unsupported");
  }

  ctx.fillStyle = "#002147";
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = input.accentHex ?? "#1EB53A";
  ctx.fillRect(0, 0, width, 18);

  ctx.fillStyle = "#ffffff";
  ctx.font = "600 42px Montserrat, Inter, system-ui, sans-serif";
  ctx.fillText("OpenTrust", 48, 120);

  ctx.font = "700 56px Montserrat, Inter, system-ui, sans-serif";
  wrapText(ctx, input.title, 48, 260, width - 96, 62);

  ctx.font = "600 40px Inter, system-ui, sans-serif";
  ctx.fillStyle = "#FFCC00";
  ctx.fillText(input.priceLabel, 48, height - 160);

  ctx.fillStyle = "rgba(255,255,255,0.78)";
  ctx.font = "400 28px Inter, system-ui, sans-serif";
  ctx.fillText("Tap Status · essentials reselling", 48, height - 96);

  return await new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("blob_failed"))), "image/png");
  });
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.split(/\s+/);
  let line = "";
  let yy = y;
  for (let n = 0; n < words.length; n++) {
    const test = line + words[n] + " ";
    if (ctx.measureText(test).width > maxWidth && n > 0) {
      ctx.fillText(line, x, yy);
      line = words[n] + " ";
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line.trim(), x, yy);
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
